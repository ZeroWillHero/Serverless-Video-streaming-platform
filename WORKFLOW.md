# Serverless Video Streaming Platform - Workflow & Development Plan

## 📋 Project Overview
A serverless video streaming platform where users can upload, list, and stream videos using Google Cloud Platform (GCP) with zero infrastructure management.

---

## 🎯 Core User Workflows

### Workflow 1: Upload Video
```
User selects video file
    ↓
Frontend requests upload URL from backend
    ↓
Backend generates presigned URL (GCS)
    ↓
Frontend uploads directly to Cloud Storage
    ↓
Frontend saves metadata to backend
    ↓
Backend stores metadata in Firestore
    ↓
✅ Video available for streaming
```

### Workflow 2: View Videos
```
User navigates to videos page
    ↓
Frontend calls /getVideos endpoint
    ↓
Backend fetches all videos from Firestore
    ↓
Backend returns video list with metadata
    ↓
Frontend displays video gallery
    ↓
✅ User sees available videos
```

### Workflow 3: Stream Video
```
User clicks on a video
    ↓
Frontend renders React Player
    ↓
React Player streams from Cloud Storage URL
    ↓
Cloud CDN caches content (optional)
    ↓
✅ Video plays in browser
```

---

## 🏗️ Architecture Layers

```
┌─────────────────────────────────────────┐
│          Frontend (React)                │
│   - Upload Component                    │
│   - Video Gallery                       │
│   - Video Player                        │
└────────────┬────────────────────────────┘
             │ HTTPS REST API
┌────────────▼────────────────────────────┐
│        API Gateway / Cloud Run           │
│   - Route requests                      │
│   - CORS handling                       │
└────────────┬────────────────────────────┘
             │
    ┌────────┴────────┬──────────────┐
    │                 │              │
┌───▼───────┐  ┌──────▼────┐  ┌─────▼─────┐
│ Function 1│  │ Function 2│  │ Function 3│
│Generate   │  │Save Video │  │Get Videos │
│Upload URL │  │Metadata   │  │           │
└───┬───────┘  └──────┬────┘  └─────┬─────┘
    │                 │             │
    ├─────────────────┼─────────────┤
    │                 │             │
┌───▼─────────┐  ┌───▼──────┐  ┌──▼──────────┐
│Cloud Storage│  │Firestore │  │Firestore    │
│(Video files)│  │(Metadata)│  │(Query)      │
└─────────────┘  └──────────┘  └─────────────┘
```

---

## 🔄 Development Phase Timeline

### Phase 1: GCP Setup (Day 1)
- [ ] Create GCP Project
- [ ] Enable required APIs (Cloud Functions, Storage, Firestore)
- [ ] Set up Firebase project
- [ ] Create Cloud Storage bucket
- [ ] Create Firestore database and collection

### Phase 2: Backend Development (Day 2-3)
- [ ] Initialize Cloud Functions project
- [ ] Function 1: Generate Upload URL
- [ ] Function 2: Save Video Metadata
- [ ] Function 3: Get Videos List
- [ ] Test all endpoints locally
- [ ] Deploy to production

### Phase 3: Frontend Development (Day 4-5)
- [ ] Create React app
- [ ] Build upload component
- [ ] Build video gallery component
- [ ] Build video player component
- [ ] Integrate with backend APIs

### Phase 4: Testing & Optimization (Day 6)
- [ ] End-to-end testing
- [ ] Performance optimization
- [ ] Error handling
- [ ] Security review

### Phase 5: Deployment (Day 7)
- [ ] Deploy frontend to Firebase Hosting
- [ ] Final testing on production
- [ ] Documentation

---

## 📊 Data Model

### Firestore Collection: `videos`

```json
{
  "docId": "auto-generated",
  "title": "string",
  "description": "string",
  "fileName": "string",
  "url": "string (GCS URL)",
  "size": "number (bytes)",
  "duration": "number (seconds) - optional",
  "uploadedAt": "timestamp",
  "uploadedBy": "string (user ID)",
  "viewCount": "number",
  "status": "string (uploading/completed/failed)"
}
```

---

## 🔌 API Endpoints

### 1. Generate Upload URL
- **Endpoint**: `POST /api/generateUploadUrl`
- **Request**:
  ```json
  {
    "fileName": "my-video.mp4",
    "contentType": "video/mp4"
  }
  ```
- **Response**:
  ```json
  {
    "uploadUrl": "https://storage.googleapis.com/...",
    "expires": "2026-01-15T10:30:00Z"
  }
  ```

### 2. Save Video Metadata
- **Endpoint**: `POST /api/saveVideo`
- **Request**:
  ```json
  {
    "title": "Cloud Computing Lecture",
    "description": "Introduction to serverless",
    "fileName": "my-video.mp4",
    "url": "https://storage.googleapis.com/...",
    "size": 1024000,
    "duration": 3600
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "videoId": "doc-id-from-firestore"
  }
  ```

### 3. Get All Videos
- **Endpoint**: `GET /api/getVideos`
- **Response**:
  ```json
  {
    "videos": [
      {
        "id": "doc-id",
        "title": "Cloud Computing Lecture",
        "url": "https://...",
        "uploadedAt": "2026-01-15T10:30:00Z",
        "viewCount": 42
      }
    ]
  }
  ```

### 4. Get Single Video (Optional)
- **Endpoint**: `GET /api/getVideo/:videoId`
- **Response**: Single video object

### 5. Delete Video (Admin)
- **Endpoint**: `DELETE /api/deleteVideo/:videoId`
- **Response**: Success status

---

## 🔐 Security Considerations

1. **Presigned URLs**: Expire after 15 minutes
2. **CORS**: Configure only for your frontend domain
3. **Authentication**: Optional - Firebase Auth recommended
4. **Authorization**: Implement role-based access for uploads
5. **Input Validation**: Validate file types and sizes
6. **Rate Limiting**: Prevent API abuse

---

## 💰 Cost Estimation (Monthly)

| Service | Usage | Cost |
|---------|-------|------|
| Cloud Functions | 2M invocations | $0 (free tier) |
| Firestore | <1GB storage | $0 (free tier) |
| Cloud Storage | <5GB | $0 (free tier) |
| Cloud CDN (optional) | Varies | $0.085/GB |
| Firebase Hosting | <10GB/month | $0 (free tier) |
| **Total** | - | **$0-5 (depending on CDN)** |

---

## 📦 Dependencies & Libraries

### Backend (Cloud Functions)
- `firebase-admin` - Firestore & Firebase services
- `@google-cloud/storage` - Cloud Storage operations
- `express` - HTTP framework (for Cloud Run alternative)
- `dotenv` - Environment variables

### Frontend (React)
- `react` - UI library
- `react-router-dom` - Navigation
- `axios` - HTTP client
- `react-player` - Video player
- `tailwindcss` - Styling (optional)

---

## 🚀 Next Steps (Detailed)

### Immediate Actions
1. **Create GCP Project** → Save project ID
2. **Set up Firebase** → Get credentials
3. **Create Storage Bucket** → Note bucket name
4. **Create Firestore** → Design collection structure

### Backend Setup
1. Initialize Cloud Functions locally
2. Implement three core functions
3. Test with sample data
4. Deploy to GCP

### Frontend Setup
1. Create React app
2. Build UI components
3. Integrate API calls
4. Test end-to-end

### Deployment
1. Build production frontend
2. Deploy to Firebase Hosting
3. Verify all features
4. Gather metrics

---

## 📝 Testing Checklist

- [ ] Upload video successfully
- [ ] Video appears in list
- [ ] Video plays without errors
- [ ] Metadata stores correctly
- [ ] Presigned URL expires
- [ ] Error handling works
- [ ] CORS configured correctly
- [ ] Performance acceptable (<2s response)

---

## 🎓 Report Keywords

Include in your assignment report:
- Serverless architecture
- Infrastructure as Code (IaC)
- Event-driven design
- Microservices pattern
- Cost optimization
- Scalability
- Zero downtime deployment
- Cloud-native development
- API-first approach
- Database normalization

---

## 📚 Resources

- [Google Cloud Functions Docs](https://cloud.google.com/functions/docs)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Cloud Storage Signed URLs](https://cloud.google.com/storage/docs/access-control/signed-urls)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [React Player Library](https://github.com/cookpete/react-player)
