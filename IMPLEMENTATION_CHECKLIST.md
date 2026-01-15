# Implementation Checklist

## 🔷 Phase 1: GCP Setup (Estimated: 30 mins)

### Create GCP Project
- [ ] Go to [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Create new project: `serverless-video-platform`
- [ ] Enable billing for the project
- [ ] Copy project ID for later use

### Enable Required APIs
- [ ] Navigate to APIs & Services > Enable APIs and Services
- [ ] Search and enable:
  - [ ] Cloud Functions API
  - [ ] Cloud Build API
  - [ ] Cloud Logging API
  - [ ] Cloud Storage API
  - [ ] Firestore API

### Create Cloud Storage Bucket
- [ ] Go to Cloud Storage > Buckets
- [ ] Create new bucket: `video-streaming-{PROJECT_ID}`
- [ ] Select region: asia-south1 (closest to Sri Lanka)
- [ ] Storage class: Standard
- [ ] Enable uniform access

### Set Up Firestore
- [ ] Go to Firestore > Create Database
- [ ] Start in Native Mode
- [ ] Select region: asia-south1
- [ ] Create collection: `videos`
  - Document structure: auto-generated IDs
  - Fields as per data model

### Create Service Account
- [ ] Go to IAM & Admin > Service Accounts
- [ ] Create new service account: `video-backend`
- [ ] Grant roles:
  - [ ] Cloud Functions Developer
  - [ ] Cloud Storage Admin
  - [ ] Cloud Datastore User
  - [ ] Logging Admin
- [ ] Create key (JSON format)
- [ ] Download and save as `firebase-credentials.json`

---

## 🔷 Phase 2: Backend Development (Estimated: 1-2 hours)

### Initialize Project
- [ ] Clone/setup backend directory
- [ ] Run: `npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Fill in GCP project details
- [ ] Place `firebase-credentials.json` in backend root

### Implement Cloud Functions
- [ ] Review and test `src/index.js`
- [ ] Verify all 3 endpoints:
  - [ ] POST /api/generateUploadUrl
  - [ ] POST /api/saveVideo
  - [ ] GET /api/getVideos
- [ ] Add error handling
- [ ] Test locally:
  ```bash
  npm run dev
  ```

### Test Endpoints Locally
- [ ] Use cURL or Postman
- [ ] Test presigned URL generation
- [ ] Test metadata saving
- [ ] Test video retrieval
- [ ] Verify CORS headers

### Deploy to Cloud Functions
- [ ] Set up gcloud CLI
- [ ] Run: `gcloud auth login`
- [ ] Set project: `gcloud config set project PROJECT_ID`
- [ ] Deploy function 1:
  ```bash
  gcloud functions deploy generateUploadUrl \
    --runtime nodejs20 \
    --trigger-http \
    --allow-unauthenticated
  ```
- [ ] Deploy remaining functions
- [ ] Copy function URLs

---

## 🔷 Phase 3: Frontend Development (Estimated: 2-3 hours)

### Initialize React App
- [ ] Create React project: `npm create vite@latest frontend -- --template react`
- [ ] Navigate to frontend: `cd frontend`
- [ ] Install dependencies: `npm install`

### Build Components
- [ ] UploadComponent
  - [ ] File input
  - [ ] Title & description fields
  - [ ] Upload progress bar
  - [ ] Error handling
  - [ ] Success message

- [ ] VideoGallery
  - [ ] Fetch videos from API
  - [ ] Display grid layout
  - [ ] Loading state
  - [ ] Error handling

- [ ] VideoCard
  - [ ] Display thumbnail
  - [ ] Show title & description
  - [ ] Display metadata (views, date, size)
  - [ ] Click handler

- [ ] VideoPlayer
  - [ ] ReactPlayer integration
  - [ ] Metadata display
  - [ ] Delete button
  - [ ] Modal layout

### Implement API Client
- [ ] Create `src/api/client.js`
- [ ] All CRUD operations
- [ ] Error handling
- [ ] Request/response formatting

### Configure Environment
- [ ] Create `.env.example`
- [ ] Set `REACT_APP_API_URL` to backend function URL
- [ ] Set `REACT_APP_BUCKET` to storage bucket name

### Test Components
- [ ] Test upload flow
- [ ] Test video listing
- [ ] Test video playback
- [ ] Test delete functionality
- [ ] Check error messages

---

## 🔷 Phase 4: End-to-End Testing (Estimated: 1 hour)

### Full Workflow Testing
- [ ] Upload a test video
- [ ] Verify it appears in gallery
- [ ] Click and play video
- [ ] Check view count increases
- [ ] Delete video
- [ ] Verify deletion

### Performance Testing
- [ ] Measure upload speed
- [ ] Measure playback load time
- [ ] Check API response times
- [ ] Monitor function executions

### Error Testing
- [ ] Test invalid file types
- [ ] Test oversized files
- [ ] Test network errors
- [ ] Test invalid metadata
- [ ] Verify error messages

### Browser Testing
- [ ] Test on Chrome
- [ ] Test on Firefox
- [ ] Test on Safari
- [ ] Test on Mobile Safari
- [ ] Check responsive design

---

## 🔷 Phase 5: Deployment (Estimated: 1-2 hours)

### Frontend Deployment
- [ ] Build React app: `npm run build`
- [ ] Install Firebase CLI: `npm install -g firebase-tools`
- [ ] Initialize Firebase: `firebase init hosting`
- [ ] Deploy: `firebase deploy --only hosting`
- [ ] Get hosting URL
- [ ] Update API CORS to allow frontend domain

### Backend Configuration
- [ ] Add frontend URL to CORS
- [ ] Configure environment variables in Cloud Console
- [ ] Set function timeout (if needed)
- [ ] Enable function logging

### Post-Deployment Testing
- [ ] Test on live URLs
- [ ] Verify CORS headers
- [ ] Check error logging
- [ ] Monitor function metrics

---

## 🔷 Phase 6: Documentation & Report (Estimated: 1-2 hours)

### Code Documentation
- [ ] Add JSDoc comments
- [ ] Document API endpoints
- [ ] Create architecture diagram
- [ ] Create sequence diagrams

### User Documentation
- [ ] Usage guide
- [ ] Troubleshooting section
- [ ] FAQ

### Assignment Report
- [ ] System overview
- [ ] Architecture explanation
- [ ] Technology choices & justification
- [ ] Workflow diagrams
- [ ] Cost analysis
- [ ] Security considerations
- [ ] Future improvements
- [ ] Screenshots

---

## ✅ Final Verification

- [ ] All endpoints working
- [ ] Database properly populated
- [ ] Videos streaming correctly
- [ ] No console errors
- [ ] Response times acceptable
- [ ] Mobile responsive
- [ ] Error handling comprehensive
- [ ] Documentation complete
- [ ] Code is clean and commented
- [ ] No hardcoded secrets in code

---

## 📊 Estimated Total Time: 7-10 hours

| Phase | Tasks | Time |
|-------|-------|------|
| 1. GCP Setup | 8 tasks | 30 mins |
| 2. Backend | 10 tasks | 1-2 hrs |
| 3. Frontend | 12 tasks | 2-3 hrs |
| 4. Testing | 12 tasks | 1 hr |
| 5. Deployment | 8 tasks | 1-2 hrs |
| 6. Documentation | 8 tasks | 1-2 hrs |
| **Total** | **58 tasks** | **7-10 hrs** |

---

## 🚀 Quick Reference Commands

```bash
# Backend
cd backend
npm install
npm run dev              # Local testing
npm run build           # Build for production
npm run deploy          # Deploy to Cloud Functions

# Frontend
cd frontend
npm install
npm run dev             # Start dev server
npm run build           # Build for production
firebase deploy         # Deploy to Firebase Hosting

# GCP
gcloud auth login
gcloud config set project PROJECT_ID
gcloud functions deploy FUNCTION_NAME --runtime nodejs20 --trigger-http --allow-unauthenticated
```

---

## 💡 Tips & Best Practices

1. **Start with GCP setup** - Don't skip this; it's crucial
2. **Test locally first** - Use emulators before deploying
3. **Use Postman** - Makes API testing easier
4. **Monitor logs** - Check Cloud Logging for errors
5. **Incremental deployment** - Deploy one function at a time
6. **Security first** - Never commit credentials
7. **Error messages** - Make them user-friendly
8. **Documentation** - Write as you code, not after

---

