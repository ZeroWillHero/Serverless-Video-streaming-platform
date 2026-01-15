/**
 * Configuration management for the serverless video streaming backend
 */

require('dotenv').config();

const config = {
  // GCP Settings
  gcp: {
    projectId: process.env.GCP_PROJECT_ID || 'your-project-id',
    bucketName: process.env.GCS_BUCKET_NAME || 'video-streaming-bucket',
    databaseId: process.env.FIRESTORE_DATABASE_ID || 'default',
  },

  // API Settings
  api: {
    port: parseInt(process.env.API_PORT) || 8080,
    environment: process.env.ENVIRONMENT || 'development',
    corsOrigin: process.env.CORS_ORIGIN || '*',
  },

  // Storage Settings
  storage: {
    uploadTimeoutMinutes: parseInt(process.env.UPLOAD_TIMEOUT_MINUTES) || 15,
    maxVideoSizeMB: parseInt(process.env.MAX_VIDEO_SIZE_MB) || 500,
    allowedMimeTypes: [
      'video/mp4',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-matroska',
    ],
  },

  // Firestore Collections
  firestore: {
    videosCollection: 'videos',
    usersCollection: 'users',
    categoriesCollection: 'categories',
  },
};

module.exports = config;
