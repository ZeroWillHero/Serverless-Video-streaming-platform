# 📖 Quick Start Guide - 30 Minute Setup

> Get up and running in 30 minutes with step-by-step screenshots and commands

## ⏱️ Timeline
- **5 mins**: Read this guide
- **10 mins**: GCP setup
- **5 mins**: Clone & configure
- **10 mins**: First test run

---

## 🎯 What You'll Do

1. Create a Google Cloud Project
2. Enable necessary APIs
3. Create Cloud Storage bucket
4. Set up Firestore database
5. Download service account key
6. Configure backend
7. Run locally and test

---

## 📋 Prerequisites

Before starting, make sure you have:
- [ ] Google account (free tier available)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] This project cloned/downloaded
- [ ] A web browser

---

## 🚀 Step-by-Step Setup

### 1️⃣ Create GCP Project (2 mins)

Go to: https://console.cloud.google.com/

```
1. Click "Select a Project"
2. Click "New Project"
3. Name: serverless-video-streaming
4. Click "Create"
5. Wait for creation (1-2 mins)
6. Select the new project
```

**Copy your Project ID** (you'll need it later)

### 2️⃣ Enable APIs (3 mins)

In Cloud Console:

```
1. Go to "APIs & Services" > "Enable APIs and Services"
2. Search and enable:
   ✓ Cloud Functions API
   ✓ Cloud Build API
   ✓ Cloud Logging API
   ✓ Cloud Storage API
   ✓ Firestore API
3. Wait for each to complete
```

### 3️⃣ Create Storage Bucket (2 mins)

In Cloud Console:

```
1. Go to "Cloud Storage" > "Buckets"
2. Click "Create"
3. Bucket name: video-streaming-YOUR_PROJECT_ID
4. Region: asia-south1
5. Storage class: Standard
6. Click "Create"
```

**Copy your bucket name**

### 4️⃣ Create Firestore Database (2 mins)

In Cloud Console:

```
1. Go to "Firestore"
2. Click "Create Database"
3. Start in: Native Mode
4. Location: asia-south1
5. Click "Create Database"
6. Wait for creation
```

### 5️⃣ Create Service Account (2 mins)

In Cloud Console:

```
1. Go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Service account name: video-backend
4. Click "Create and Continue"
5. Grant these roles:
   ✓ Cloud Functions Developer
   ✓ Cloud Storage Admin
   ✓ Cloud Datastore User
6. Click "Continue" then "Done"
```

### 6️⃣ Download Service Account Key (2 mins)

In Cloud Console:

```
1. Click the service account you just created
2. Go to "Keys" tab
3. Click "Add Key" > "Create new key"
4. Format: JSON
5. Click "Create"
6. File downloads automatically
7. Rename to: firebase-credentials.json
8. Move to: backend/ folder
```

### 7️⃣ Configure Backend (2 mins)

In your terminal:

```bash
cd backend

# Copy template
cp .env.example .env

# Edit .env with your values:
# GCP_PROJECT_ID=your-project-id
# GCS_BUCKET_NAME=video-streaming-your-project-id
```

Open `.env` and fill in:
```
GCP_PROJECT_ID=serverless-video-streaming
GCS_BUCKET_NAME=video-streaming-serverless-video-streaming
CORS_ORIGIN=http://localhost:3000
```

### 8️⃣ Install & Run (2 mins)

```bash
# In backend folder
npm install

# Start server
npm run dev
```

You should see:
```
✅ Server running on port 8080
📍 Environment: development
🎥 Project: serverless-video-streaming
```

---

## ✅ Test Your Setup

### Test 1: Health Check
```bash
curl http://localhost:8080/api/health
```

**Expected response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-15T10:30:00Z"
}
```

### Test 2: Generate Upload URL
```bash
curl -X POST http://localhost:8080/api/generateUploadUrl \
  -H "Content-Type: application/json" \
  -d '{"fileName": "test.mp4", "contentType": "video/mp4"}'
```

**Expected response:**
```json
{
  "success": true,
  "uploadUrl": "https://storage.googleapis.com/...",
  "expires": "2026-01-15T10:45:00Z",
  "fileName": "test.mp4"
}
```

### Test 3: Get Videos
```bash
curl http://localhost:8080/api/getVideos
```

**Expected response:**
```json
{
  "success": true,
  "count": 0,
  "videos": []
}
```

✅ **If all tests pass, your backend is working!**

---

## 🎨 Next: Frontend Setup (Optional)

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on: http://localhost:5173

---

## 🐛 Troubleshooting

### Error: "Firebase credentials not found"
```
Solution: Ensure firebase-credentials.json is in backend/ folder
```

### Error: "Cannot find module 'firebase-admin'"
```
Solution: Run npm install in backend folder
npm install
```

### Error: "ECONNREFUSED" when testing
```
Solution: Make sure server is running (npm run dev)
```

### Error: "Invalid project ID"
```
Solution: Check .env has correct GCP_PROJECT_ID
```

### Port 8080 already in use?
```
Solution: Kill process or use different port
# macOS/Linux
lsof -i :8080
kill -9 <PID>

# Or set PORT env var
PORT=8081 npm run dev
```

---

## 📚 Next Steps

After successful setup:

1. **Read the workflow** → [WORKFLOW.md](../WORKFLOW.md)
2. **Follow the checklist** → [IMPLEMENTATION_CHECKLIST.md](../IMPLEMENTATION_CHECKLIST.md)
3. **Build the frontend** → [frontend/README.md](../frontend/README.md)
4. **Deploy to production** → [docs/DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

---

## 🎯 Success Checklist

- [ ] Google Cloud project created
- [ ] All APIs enabled
- [ ] Cloud Storage bucket created
- [ ] Firestore database created
- [ ] Service account created
- [ ] Credentials JSON downloaded
- [ ] Backend configured (.env filled)
- [ ] npm install completed
- [ ] Server running (npm run dev)
- [ ] All 3 tests passing

**If all checked ✅ - You're ready to build!**

---

## 💡 Quick Reference

| Item | Value |
|------|-------|
| Project ID | `serverless-video-streaming` |
| Bucket Name | `video-streaming-{PROJECT_ID}` |
| Region | `asia-south1` |
| Database | `Firestore (Native Mode)` |
| Runtime | `Node.js 20` |
| Backend Port | `8080` |
| Frontend Port | `5173` |

---

## 📞 Need Help?

1. Check error message carefully
2. Review the Troubleshooting section above
3. Check [docs/TROUBLESHOOTING.md](TROUBLESHOOTING.md)
4. Review [backend/README.md](../backend/README.md)

---

## ⏭️ What's Next?

You now have a working backend API! 🎉

Next, follow [IMPLEMENTATION_CHECKLIST.md](../IMPLEMENTATION_CHECKLIST.md) to:
- Build the React frontend
- Test end-to-end
- Deploy to production

---
