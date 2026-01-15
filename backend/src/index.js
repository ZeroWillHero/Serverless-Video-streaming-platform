const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const { Storage } = require('@google-cloud/storage');
const path = require('path');
require('dotenv').config();

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  credentials: true
}));

// ============================================================================
// GCP AUTHENTICATION SETUP
// ============================================================================
const credentialsPath = process.env.FIREBASE_CREDENTIALS_PATH 
  ? path.resolve(__dirname, '..', process.env.FIREBASE_CREDENTIALS_PATH)
  : path.resolve(__dirname, '..', 'firebase-credentials.json');

let serviceAccount = null;
let credentialsExist = false;

try {
  serviceAccount = require(credentialsPath);
  credentialsExist = true;
  console.log('✅ Service account credentials loaded successfully');
} catch (err) {
  console.warn('⚠️  No credentials file found at:', credentialsPath);
  console.warn('⚠️  Running without credentials - some features will not work');
  console.warn('📋 To fix: Download a service account key from GCP Console and save as firebase-credentials.json');
}

// Initialize Firebase Admin
if (credentialsExist && serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.GCP_PROJECT_ID,
  });
} else {
  // Initialize without credentials (will use ADC if available)
  admin.initializeApp({
    projectId: process.env.GCP_PROJECT_ID,
  });
}

// Initialize Cloud Storage
const storageConfig = {
  projectId: process.env.GCP_PROJECT_ID,
};

if (credentialsExist) {
  storageConfig.keyFilename = credentialsPath;
}

const storage = new Storage(storageConfig);

const bucket = storage.bucket(process.env.GCS_BUCKET_NAME);

// Use custom Firestore database ID if specified
const firestoreSettings = {};
if (process.env.FIRESTORE_DATABASE_ID && process.env.FIRESTORE_DATABASE_ID !== '(default)') {
  firestoreSettings.databaseId = process.env.FIRESTORE_DATABASE_ID;
}
const db = admin.firestore();
if (firestoreSettings.databaseId) {
  db.settings(firestoreSettings);
}

// ============================================================================
// CLOUD FUNCTION 1: Generate Upload URL (Presigned URL)
// ============================================================================
app.post('/api/generateUploadUrl', async (req, res) => {
  try {
    const { fileName, contentType = 'video/mp4' } = req.body;

    if (!fileName) {
      return res.status(400).json({ error: 'fileName is required' });
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo'];
    if (!allowedTypes.includes(contentType)) {
      return res.status(400).json({ error: 'Invalid video type' });
    }

    const file = bucket.file(fileName);

    // Generate presigned URL valid for 15 minutes
    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: 'write',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType: contentType,
    });

    res.json({
      success: true,
      uploadUrl: url,
      expires: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      fileName: fileName,
    });
  } catch (error) {
    console.error('Error generating upload URL:', error);
    res.status(500).json({ error: 'Failed to generate upload URL' });
  }
});

// ============================================================================
// CLOUD FUNCTION 2: Save Video Metadata
// ============================================================================
app.post('/api/saveVideo', async (req, res) => {
  try {
    const {
      title,
      description,
      fileName,
      url,
      size,
      duration,
    } = req.body;

    // Validate required fields
    if (!title || !fileName || !url) {
      return res.status(400).json({
        error: 'title, fileName, and url are required',
      });
    }

    // Save to Firestore (No authentication - prototype mode)
    const docRef = await db.collection('videos').add({
      title: title.trim(),
      description: description?.trim() || '',
      fileName: fileName,
      url: url,
      size: size || 0,
      duration: duration || 0,
      uploadedAt: admin.firestore.Timestamp.now(),
      viewCount: 0,
      status: 'completed',
      isActive: true,
    });

    res.json({
      success: true,
      videoId: docRef.id,
      message: 'Video metadata saved successfully',
    });
  } catch (error) {
    console.error('Error saving video metadata:', error);
    res.status(500).json({ error: 'Failed to save video metadata' });
  }
});

// ============================================================================
// CLOUD FUNCTION 3: Get All Videos
// ============================================================================
app.get('/api/getVideos', async (req, res) => {
  try {
    // Simple query - just order by uploadedAt (no composite index needed)
    const snapshot = await db
      .collection('videos')
      .orderBy('uploadedAt', 'desc')
      .limit(50)
      .get();

    const videos = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Filter active videos in code (avoids composite index requirement)
      if (data.isActive !== false) {
        videos.push({
          id: doc.id,
          ...data,
          uploadedAt: data.uploadedAt?.toDate?.().toISOString() || new Date().toISOString(),
        });
      }
    });

    res.json({
      success: true,
      count: videos.length,
      videos: videos,
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
});

// ============================================================================
// Get Single Video by ID (with signed URL for playback)
// ============================================================================
app.get('/api/getVideo/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    const doc = await db.collection('videos').doc(videoId).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const data = doc.data();
    
    // Generate signed URL for video playback (valid for 2 hours)
    let signedUrl = data.url;
    try {
      const file = bucket.file(data.fileName);
      const [url] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 2 * 60 * 60 * 1000, // 2 hours for longer videos
        responseType: data.contentType || 'video/mp4',
      });
      signedUrl = url;
    } catch (signError) {
      console.warn('Could not generate signed URL, using original:', signError.message);
    }

    const videoData = {
      id: doc.id,
      ...data,
      url: signedUrl, // Use signed URL instead of public URL
      uploadedAt: data.uploadedAt?.toDate?.().toISOString(),
    };

    // Increment view count
    await doc.ref.update({
      viewCount: admin.firestore.FieldValue.increment(1),
    });

    res.json({
      success: true,
      video: videoData,
    });
  } catch (error) {
    console.error('Error fetching video:', error);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
});

// ============================================================================
// Delete Video (No authentication - prototype mode)
// ============================================================================
app.delete('/api/deleteVideo/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    const doc = await db.collection('videos').doc(videoId).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const { fileName } = doc.data();

    // Delete from Cloud Storage
    await bucket.file(fileName).delete();

    // Mark as inactive in Firestore (soft delete)
    await doc.ref.update({
      isActive: false,
      deletedAt: admin.firestore.Timestamp.now(),
    });

    res.json({
      success: true,
      message: 'Video deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ error: 'Failed to delete video' });
  }
});

// ============================================================================
// Health Check
// ============================================================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.ENVIRONMENT === 'development' ? err.message : undefined,
  });
});

// ============================================================================
// Start Server
// ============================================================================
const PORT = process.env.API_PORT || 8080;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📍 Environment: ${process.env.ENVIRONMENT}`);
    console.log(`🎥 Project: ${process.env.GCP_PROJECT_ID}`);
  });
}

module.exports = app;
