# Serverless Video Streaming - Backend

This is the Cloud Functions backend for the serverless video streaming platform built on Google Cloud Platform.

## 📋 Quick Start

### Prerequisites
- Node.js 18+
- GCP Account with billing enabled
- Firebase CLI installed
- Service Account credentials JSON file

### Installation

1. **Clone and setup**
```bash
cd backend
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your GCP project details
```

3. **Get Firebase credentials**
```bash
# Go to Firebase Console > Project Settings > Service Accounts
# Download the JSON key and save as firebase-credentials.json
```

4. **Start development server**
```bash
npm run dev
```

Server will run on http://localhost:8080

## 🚀 Deployment

### Deploy to Cloud Functions

```bash
# Deploy individual function
gcloud functions deploy generateUploadUrl \
  --runtime nodejs20 \
  --trigger-http \
  --allow-unauthenticated \
  --entry-point=generateUploadUrl

# Or use firebase-tools
firebase deploy --only functions
```

### Deploy to Cloud Run (Alternative)

```bash
# Build Docker image
docker build -t video-backend .

# Push to Container Registry
docker tag video-backend gcr.io/YOUR_PROJECT_ID/video-backend
docker push gcr.io/YOUR_PROJECT_ID/video-backend

# Deploy
gcloud run deploy video-backend \
  --image gcr.io/YOUR_PROJECT_ID/video-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 📚 API Endpoints

### 1. Generate Upload URL
**POST** `/api/generateUploadUrl`

Request:
```json
{
  "fileName": "my-video.mp4",
  "contentType": "video/mp4"
}
```

Response:
```json
{
  "success": true,
  "uploadUrl": "https://storage.googleapis.com/...",
  "expires": "2026-01-15T10:45:00Z",
  "fileName": "my-video.mp4"
}
```

### 2. Save Video Metadata
**POST** `/api/saveVideo`

Request:
```json
{
  "title": "My Video Title",
  "description": "Video description",
  "fileName": "my-video.mp4",
  "url": "https://storage.googleapis.com/...",
  "size": 104857600,
  "duration": 3600
}
```

Response:
```json
{
  "success": true,
  "videoId": "document-id-from-firestore",
  "message": "Video metadata saved successfully"
}
```

### 3. Get All Videos
**GET** `/api/getVideos`

Response:
```json
{
  "success": true,
  "count": 5,
  "videos": [
    {
      "id": "doc-id",
      "title": "Video Title",
      "description": "Description",
      "url": "https://...",
      "uploadedAt": "2026-01-15T10:30:00Z",
      "viewCount": 42,
      "duration": 3600,
      "size": 104857600
    }
  ]
}
```

### 4. Get Single Video
**GET** `/api/getVideo/:videoId`

Response: Single video object (view count incremented)

### 5. Delete Video
**DELETE** `/api/deleteVideo/:videoId`

Response:
```json
{
  "success": true,
  "message": "Video deleted successfully"
}
```

### 6. Health Check
**GET** `/api/health`

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-15T10:30:00Z"
}
```

## 🧪 Testing

### Local Testing with cURL

```bash
# Generate upload URL
curl -X POST http://localhost:8080/api/generateUploadUrl \
  -H "Content-Type: application/json" \
  -d '{"fileName": "test.mp4", "contentType": "video/mp4"}'

# Get all videos
curl http://localhost:8080/api/getVideos

# Health check
curl http://localhost:8080/api/health
```

### Testing with Postman

Import the provided `postman-collection.json` for pre-configured requests.

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.js          # Main application file
│   ├── config.js         # Configuration settings
│   └── middleware/       # Express middleware
├── functions/            # Individual Cloud Functions
│   ├── generateUploadUrl.js
│   ├── saveVideo.js
│   └── getVideos.js
├── tests/                # Test files
├── .env.example          # Environment variables template
├── package.json          # Dependencies
├── firebase.json         # Firebase configuration
└── README.md             # This file
```

## 🔐 Security Best Practices

1. **Presigned URLs**
   - Expire after 15 minutes
   - Can be used only once for writing

2. **CORS Configuration**
   - Restrict to frontend domain only
   - Use environment variable

3. **Input Validation**
   - File types validated
   - Size limits enforced
   - SQL injection protection via Firestore

4. **Error Handling**
   - No sensitive info in error messages
   - Proper HTTP status codes

5. **Rate Limiting** (Optional)
   - Implement Firebase Cloud Armor
   - Or use dedicated API Gateway

## 🐛 Debugging

Enable debug mode:
```bash
DEBUG=* npm run dev
```

Check logs in Cloud Logging:
```bash
gcloud functions logs read generateUploadUrl --limit 50
```

## 📊 Monitoring

### View Metrics
```bash
gcloud functions describe generateUploadUrl
```

### Cloud Logging
```bash
gcloud logging read "resource.type=cloud_function" --limit 100
```

### Set Up Alerts
- Go to Cloud Console > Monitoring > Alerting
- Create uptime check for `/api/health`

## 🤝 Contributing

1. Create a feature branch
2. Make changes with tests
3. Submit pull request

## 📄 License

MIT

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| 403 Firestore error | Check Firebase credentials path |
| CORS error | Verify CORS_ORIGIN in .env |
| File not found | Check GCS_BUCKET_NAME is correct |
| Timeout error | Increase function timeout in Cloud Console |

## 📞 Support

For issues:
1. Check error logs in Cloud Logging
2. Verify environment variables
3. Test with health check endpoint
