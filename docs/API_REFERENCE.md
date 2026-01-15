# API Reference - Serverless Video Streaming

## 📌 Base URL

```
Development: http://localhost:8080/api
Production: https://your-project.cloudfunctions.net/api
```

## 🔐 Authentication

Currently, all endpoints are public. To add authentication:
- Implement Firebase Authentication
- Use ID tokens in Authorization header
- Validate on backend

---

## 📤 POST /generateUploadUrl

Generate a presigned URL for uploading a video to Cloud Storage.

### Request

```bash
curl -X POST http://localhost:8080/api/generateUploadUrl \
  -H "Content-Type: application/json" \
  -d '{
    "fileName": "my-video.mp4",
    "contentType": "video/mp4"
  }'
```

### Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `fileName` | string | ✅ | Unique filename for the video |
| `contentType` | string | ❌ | MIME type (default: `video/mp4`) |

### Response (Success: 200)

```json
{
  "success": true,
  "uploadUrl": "https://storage.googleapis.com/video-streaming-bucket/my-video.mp4?X-Goog-Algorithm=GOOG4-RSA-SHA256&...",
  "expires": "2026-01-15T10:45:00Z",
  "fileName": "my-video.mp4"
}
```

### Response (Error: 400)

```json
{
  "error": "fileName is required"
}
```

### Response (Error: 500)

```json
{
  "error": "Failed to generate upload URL"
}
```

### Usage in Frontend

```javascript
// Step 1: Get presigned URL
const response = await generateUploadUrl("my-video.mp4", "video/mp4");

// Step 2: Upload file
await fetch(response.uploadUrl, {
  method: "PUT",
  headers: { "Content-Type": "video/mp4" },
  body: file
});
```

---

## 💾 POST /saveVideo

Save video metadata to Firestore after successful upload.

### Request

```bash
curl -X POST http://localhost:8080/api/saveVideo \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cloud Computing Lecture 01",
    "description": "Introduction to serverless architecture",
    "fileName": "my-video.mp4",
    "url": "https://storage.googleapis.com/video-streaming-bucket/my-video.mp4",
    "size": 104857600,
    "duration": 3600
  }'
```

### Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `title` | string | ✅ | Video title |
| `description` | string | ❌ | Video description |
| `fileName` | string | ✅ | Original filename |
| `url` | string | ✅ | Cloud Storage URL |
| `size` | number | ❌ | File size in bytes |
| `duration` | number | ❌ | Duration in seconds |

### Response (Success: 200)

```json
{
  "success": true,
  "videoId": "abc123def456",
  "message": "Video metadata saved successfully"
}
```

### Response (Error: 400)

```json
{
  "error": "title, fileName, and url are required"
}
```

### Response (Error: 500)

```json
{
  "error": "Failed to save video metadata"
}
```

---

## 📹 GET /getVideos

Retrieve all uploaded videos with metadata.

### Request

```bash
curl http://localhost:8080/api/getVideos
```

### Query Parameters

None. Optionally add in the future:
- `limit` - Max results per page
- `offset` - Pagination offset
- `sort` - Sort by field

### Response (Success: 200)

```json
{
  "success": true,
  "count": 3,
  "videos": [
    {
      "id": "abc123def456",
      "title": "Cloud Computing Lecture 01",
      "description": "Introduction to serverless architecture",
      "url": "https://storage.googleapis.com/...",
      "size": 104857600,
      "duration": 3600,
      "uploadedAt": "2026-01-15T10:30:00Z",
      "uploadedBy": "anonymous",
      "viewCount": 42,
      "status": "completed",
      "isActive": true
    },
    {
      "id": "xyz789uvw012",
      "title": "Database Design Best Practices",
      "description": "Learn optimal database schema design",
      "url": "https://storage.googleapis.com/...",
      "size": 234567890,
      "duration": 5400,
      "uploadedAt": "2026-01-14T15:20:00Z",
      "uploadedBy": "anonymous",
      "viewCount": 15,
      "status": "completed",
      "isActive": true
    }
  ]
}
```

### Response (Error: 500)

```json
{
  "error": "Failed to fetch videos"
}
```

---

## 🎬 GET /getVideo/:videoId

Get details of a single video (view count is incremented).

### Request

```bash
curl http://localhost:8080/api/getVideo/abc123def456
```

### URL Parameters

| Name | Type | Description |
|------|------|-------------|
| `videoId` | string | Firestore document ID |

### Response (Success: 200)

```json
{
  "success": true,
  "video": {
    "id": "abc123def456",
    "title": "Cloud Computing Lecture 01",
    "description": "Introduction to serverless architecture",
    "url": "https://storage.googleapis.com/...",
    "size": 104857600,
    "duration": 3600,
    "uploadedAt": "2026-01-15T10:30:00Z",
    "uploadedBy": "anonymous",
    "viewCount": 43,
    "status": "completed",
    "isActive": true
  }
}
```

### Response (Error: 404)

```json
{
  "error": "Video not found"
}
```

---

## 🗑️ DELETE /deleteVideo/:videoId

Delete a video (soft delete - marks as inactive).

### Request

```bash
curl -X DELETE http://localhost:8080/api/deleteVideo/abc123def456
```

### URL Parameters

| Name | Type | Description |
|------|------|-------------|
| `videoId` | string | Firestore document ID |

### Response (Success: 200)

```json
{
  "success": true,
  "message": "Video deleted successfully"
}
```

### Response (Error: 404)

```json
{
  "error": "Video not found"
}
```

### Response (Error: 500)

```json
{
  "error": "Failed to delete video"
}
```

---

## 🏥 GET /health

Health check endpoint for monitoring.

### Request

```bash
curl http://localhost:8080/api/health
```

### Response (Success: 200)

```json
{
  "status": "ok",
  "timestamp": "2026-01-15T10:30:00Z"
}
```

---

## 📊 Response Format

All responses follow this pattern:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "statusCode": 400,
  "timestamp": "2026-01-15T10:30:00Z"
}
```

---

## ⏱️ Rate Limiting

Currently no rate limiting implemented. To add:
1. Use Cloud Armor in Cloud Load Balancing
2. Or implement in Cloud Functions
3. Recommended: 100 requests per minute per IP

---

## 🔄 Workflow Example

Complete upload and streaming flow:

```javascript
// 1. Get upload URL
const { uploadUrl } = await api.generateUploadUrl("video.mp4", "video/mp4");

// 2. Upload file directly to Cloud Storage
await fetch(uploadUrl, {
  method: "PUT",
  body: fileContent,
  headers: { "Content-Type": "video/mp4" }
});

// 3. Save metadata to database
await api.saveVideo({
  title: "My Video",
  fileName: "video.mp4",
  url: "https://storage.googleapis.com/bucket/video.mp4",
  size: 1024000
});

// 4. List all videos
const { videos } = await api.getVideos();

// 5. Get single video (triggers view count increment)
const { video } = await api.getVideo(videoId);

// 6. Delete video when needed
await api.deleteVideo(videoId);
```

---

## 📈 Monitoring & Logging

### View API Logs

```bash
gcloud functions logs read generateUploadUrl --limit 50
gcloud functions logs read saveVideo --limit 50
gcloud functions logs read getVideos --limit 50
```

### Check Function Metrics

```bash
gcloud functions describe generateUploadUrl
```

---

## 🚀 Testing with Postman

Import this collection:

```json
{
  "info": {
    "name": "Serverless Video API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Generate Upload URL",
      "request": {
        "method": "POST",
        "url": "http://localhost:8080/api/generateUploadUrl",
        "body": {
          "mode": "raw",
          "raw": "{\"fileName\": \"test.mp4\", \"contentType\": \"video/mp4\"}"
        }
      }
    },
    {
      "name": "Get Videos",
      "request": {
        "method": "GET",
        "url": "http://localhost:8080/api/getVideos"
      }
    },
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:8080/api/health"
      }
    }
  ]
}
```

---

## 🔐 CORS Headers

All responses include:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

Customize in `src/index.js`:
```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  credentials: true
}));
```

---

## 🆘 Common Issues

### 403 Error - Firebase Credentials
```
Solution: Check GOOGLE_APPLICATION_CREDENTIALS environment variable
```

### 409 Conflict - File Already Exists
```
Solution: Use unique filenames with timestamps
Example: `video-${Date.now()}.mp4`
```

### 413 Payload Too Large
```
Solution: Increase Cloud Function memory to 2GB in Cloud Console
```

### CORS Error from Frontend
```
Solution: Update CORS_ORIGIN in .env to match frontend URL
```

---

## 📝 Future Enhancements

- [ ] Pagination for video list
- [ ] Search/filtering by title
- [ ] Video categories/tags
- [ ] User authentication
- [ ] Comments/ratings
- [ ] Video transcoding
- [ ] Thumbnail generation
- [ ] View analytics

