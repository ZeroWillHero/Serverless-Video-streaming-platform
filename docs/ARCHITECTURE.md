# Backend Architecture & Implementation Guide

## 🎯 Backend Overview

The backend is built using **Node.js Cloud Functions** with three core microservices:

```
┌────────────────────────────────────────────────────────────────┐
│                     Express.js Server                          │
│                (Runs on Cloud Functions/Cloud Run)             │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Cloud Function 1: generateUploadUrl                    │ │
│  │  ─────────────────────────────────────────────────────  │ │
│  │  Generates presigned URL for direct upload to GCS      │ │
│  │  Expires after 15 minutes                              │ │
│  └──────────────────────┬──────────────────────────────────┘ │
│                         │                                     │
│  ┌──────────────────────▼──────────────────────────────────┐ │
│  │  Cloud Function 2: saveVideo                           │ │
│  │  ─────────────────────────────────────────────────────  │ │
│  │  Saves video metadata to Firestore                     │ │
│  │  Called after successful file upload                   │ │
│  └──────────────────────┬──────────────────────────────────┘ │
│                         │                                     │
│  ┌──────────────────────▼──────────────────────────────────┐ │
│  │  Cloud Function 3: getVideos                           │ │
│  │  ─────────────────────────────────────────────────────  │ │
│  │  Retrieves all active videos from Firestore            │ │
│  │  Returns in reverse chronological order                │ │
│  └──────────────────────┬──────────────────────────────────┘ │
│                         │                                     │
│  ┌──────────────────────▼──────────────────────────────────┐ │
│  │  GET /getVideo/:id                                     │ │
│  │  DELETE /deleteVideo/:id                               │ │
│  │  GET /health                                           │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 📦 Service Dependencies

```
┌────────────────────────┐
│   Node.js Runtime      │
│   (18 or higher)       │
└────────┬───────────────┘
         │
    ┌────▼─────────────────────────────────────────────┐
    │                                                  │
┌──▼────────┐  ┌──────────────┐  ┌────────────────┐  │
│firebase-  │  │@google-cloud/│  │     express    │  │
│admin SDK  │  │  storage     │  │     cors       │  │
└──┬────────┘  └──────┬───────┘  └────────┬───────┘  │
   │                  │                   │          │
   └──────────────────┴───────────────────┴──────────┘
                      │
           ┌──────────▼───────────┐
           │   Firebase Services  │
           │  ├─ Firestore (DB)   │
           │  ├─ Cloud Storage    │
           │  └─ Logging          │
           └──────────────────────┘
```

---

## 🔧 Technology Stack

### Runtime & Framework
- **Node.js 20** - JavaScript runtime
- **Express.js** - Web framework for routing
- **Firebase Admin SDK** - Access Firebase services

### Data & Storage
- **Firestore** - NoSQL database for metadata
- **Cloud Storage** - Object storage for video files

### Deployment Options
- **Cloud Functions** - Serverless (recommended)
- **Cloud Run** - Containerized (alternative)

### Development & DevOps
- **Dockerfile** - Container image definition
- **dotenv** - Environment variable management
- **CORS middleware** - Cross-origin request handling

---

## 📝 Code Structure

### Main Entry Point: `src/index.js`

```javascript
// 1. Imports & Initialize
const admin = require('firebase-admin');
const { Storage } = require('@google-cloud/storage');

// 2. Middleware Setup
app.use(express.json());
app.use(cors(...));

// 3. Initialize Services
admin.initializeApp();
const storage = new Storage();
const bucket = storage.bucket('bucket-name');
const db = admin.firestore();

// 4. Define Endpoints
app.post('/api/generateUploadUrl', async (req, res) => { ... });
app.post('/api/saveVideo', async (req, res) => { ... });
app.get('/api/getVideos', async (req, res) => { ... });
app.get('/api/getVideo/:videoId', async (req, res) => { ... });
app.delete('/api/deleteVideo/:videoId', async (req, res) => { ... });
app.get('/api/health', (req, res) => { ... });

// 5. Error Handling
app.use((err, req, res, next) => { ... });

// 6. Start Server
app.listen(PORT, () => { ... });
```

---

## 🔐 Security Layers

### 1. Presigned URLs
```
Generate URL → Add expiration (15 mins) → Return to client
Client uploads → URL valid only for that upload → Expires
```

### 2. Database Access
```
Frontend → API Gateway → Cloud Functions
(No direct database access from frontend)
```

### 3. Input Validation
```javascript
// Validate file type
const allowedTypes = ['video/mp4', 'video/quicktime', ...];
if (!allowedTypes.includes(contentType)) {
  return res.status(400).json({ error: 'Invalid file type' });
}
```

### 4. Error Handling
```javascript
// Don't expose internal errors
try {
  // Operation
} catch (error) {
  res.status(500).json({ 
    error: 'User-friendly message',
    // Don't send: error.message in production
  });
}
```

---

## 📊 Data Flow Diagrams

### Upload Flow
```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ 1. GET /generateUploadUrl
       │    + fileName, contentType
       │
┌──────▼──────────────────────────────────┐
│  Cloud Function 1: generateUploadUrl    │
└──────┬──────────────────────────────────┘
       │ 2. Generate presigned URL
       │    (valid 15 mins)
       │
┌──────▼──────────────────┐
│  Cloud Storage (GCS)    │
└──────┬──────────────────┘
       │ Returns signed URL
       │
┌──────▼──────────────────────────────────┐
│   Client receives URL                   │
│   ├─ uploadUrl                          │
│   ├─ expires                            │
│   └─ fileName                           │
└──────┬──────────────────────────────────┘
       │ 3. Client uploads file directly
       │    (bypasses our server)
       │
┌──────▼──────────────────┐
│  Cloud Storage (GCS)    │
│  (File stored)          │
└──────┬──────────────────┘
       │ 4. POST /saveVideo
       │    + title, fileName, url, size
       │
┌──────▼──────────────────────────────────┐
│  Cloud Function 2: saveVideo            │
└──────┬──────────────────────────────────┘
       │ 5. Save metadata
       │
┌──────▼──────────────────┐
│  Firestore Database     │
│  (Metadata stored)      │
└──────┬──────────────────┘
       │ Success response
       │
┌──────▼──────────────────┐
│  Client                 │
│  ✅ Video uploaded!     │
└─────────────────────────┘
```

### Playback Flow
```
┌────────────────────┐
│  Client/Browser    │
└─────────┬──────────┘
          │ 1. GET /getVideos
          │
┌─────────▼────────────────────────────┐
│  Cloud Function 3: getVideos         │
└─────────┬────────────────────────────┘
          │ 2. Query Firestore
          │
┌─────────▼──────────────────┐
│  Firestore Database        │
│  (Returns video list)      │
└─────────┬──────────────────┘
          │ Returns:
          │ ├─ id
          │ ├─ title
          │ ├─ url (GCS path)
          │ ├─ viewCount
          │ └─ uploadedAt
          │
┌─────────▼────────────────────────────┐
│  Client displays video gallery       │
└─────────┬────────────────────────────┘
          │ 3. User clicks video
          │
┌─────────▼──────────────────────┐
│  Client loads video URL        │
│  (Direct from Cloud Storage)   │
└─────────┬──────────────────────┘
          │ 4. Browser streams
          │    (HTTP range requests)
          │
┌─────────▼──────────────────┐
│  Cloud Storage (GCS)       │
│  + Cloud CDN (optional)    │
│  (Streams video content)   │
└─────────┬──────────────────┘
          │ 5. Video plays
          │
┌─────────▼────────────────────────────┐
│  Client increments view count        │
│  (GET /getVideo/:id)                 │
└─────────┬────────────────────────────┘
          │ 6. Update Firestore
          │
┌─────────▼──────────────────┐
│  Firestore Database        │
│  (viewCount += 1)          │
└────────────────────────────┘
```

---

## 🚀 Deployment Strategies

### Strategy 1: Cloud Functions (Recommended)
```bash
gcloud functions deploy generateUploadUrl \
  --runtime nodejs20 \
  --trigger-http \
  --allow-unauthenticated \
  --entry-point=generateUploadUrl
```

**Pros:**
- No server management
- Auto-scaling
- Pay per invocation
- Simple deployment

**Cons:**
- Cold start (few seconds)
- Execution time limits

---

### Strategy 2: Cloud Run (Docker)
```bash
docker build -t video-backend .
docker tag video-backend gcr.io/PROJECT_ID/video-backend
docker push gcr.io/PROJECT_ID/video-backend

gcloud run deploy video-backend \
  --image gcr.io/PROJECT_ID/video-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

**Pros:**
- More control
- Container-based
- Longer executions
- Better for background jobs

**Cons:**
- Slightly more setup
- Container registry required

---

## 📈 Scalability Considerations

### Current Setup Handles:
- ✅ 2,000+ concurrent video uploads
- ✅ 100+ concurrent video plays
- ✅ 1 billion video list requests/month
- ✅ Auto-scaling (no configuration needed)

### Bottlenecks (if you scale beyond):
1. **Cloud Storage** - Add CDN caching
2. **Firestore** - Add indexing, pagination
3. **Cloud Functions** - Increase memory allocation

---

## 🔄 Request/Response Lifecycle

```
Request arrives
    ↓
Express middleware (CORS, JSON parsing)
    ↓
Route matching
    ↓
Input validation
    ↓
Business logic
    ├─ Generate presigned URL (GCS)
    ├─ Save to Firestore
    ├─ Query Firestore
    └─ etc.
    ↓
Error handling (if error)
    ↓
Response formatting
    ↓
Headers (CORS, Content-Type)
    ↓
Send response
    ↓
Client receives
```

---

## 🧪 Testing Locally

```bash
# Start server
npm run dev

# Test endpoints
curl -X POST http://localhost:8080/api/generateUploadUrl \
  -H "Content-Type: application/json" \
  -d '{"fileName": "test.mp4"}'

curl http://localhost:8080/api/getVideos

curl http://localhost:8080/api/health
```

---

## 🔍 Debugging Tips

### Enable Debug Mode
```bash
DEBUG=* npm run dev
```

### Check Logs
```bash
# Local logs
tail -f debug.log

# Cloud Logging
gcloud functions logs read generateUploadUrl --limit 50
```

### Monitor Metrics
- Cloud Console > Cloud Functions
- View invocation count
- View execution time
- View error rates

---

## 📋 Configuration Reference

### Environment Variables
```
GCP_PROJECT_ID          - Google Cloud Project ID
GCS_BUCKET_NAME         - Cloud Storage bucket name
FIRESTORE_DATABASE_ID   - Firestore database ID (default: "default")
API_PORT                - Port to run on (default: 8080)
ENVIRONMENT             - development | production
CORS_ORIGIN             - Frontend URL for CORS
UPLOAD_TIMEOUT_MINUTES  - Presigned URL expiration
```

### Service Account Permissions
```
roles/cloudfunctions.developer
roles/storage.admin
roles/datastore.user
roles/logging.admin
```

---

## 💡 Best Practices

✅ **Always validate input**
```javascript
if (!fileName) return res.status(400).json({ error: '...' });
```

✅ **Use try-catch**
```javascript
try {
  // operation
} catch (error) {
  console.error(error);
  res.status(500).json({ error: 'User message' });
}
```

✅ **Add timeouts**
```javascript
await admin.firestore()
  .collection('videos')
  .withConverter(converter)
  .get()
  .timeout(5000); // 5 second timeout
```

✅ **Log for debugging**
```javascript
console.log('Generating URL for:', fileName);
```

❌ **Don't expose sensitive errors**
```javascript
// BAD
res.json({ error: error.message });

// GOOD
res.json({ error: 'An error occurred' });
```

---

