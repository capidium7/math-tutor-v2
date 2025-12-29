# 🚀 Deployment Pipeline & Strategy

**Status:** Pending Setup 🟡
**Last Updated:** December 29, 2025

This document defines the **strict release process** for the Math Atlas application. All changes must follow this pipeline to ensure stability.

---

## 🔄 The Release Pipeline

We follow a strict **Staging → Production** promotion workflow.

| Environment | Branch | URL | Purpose | Auto-Deploy? |
|-------------|--------|-----|---------|--------------|
| **1. Development** | `feature/*` | `localhost:5173` | Local development and testing. | N/A |
| **2. Staging** | `staging` | `TBD` | Integration testing in a prod-like environment. | **YES** (On Push) |
| **3. Production** | `main` | `TBD` | Live user traffic. | **NO** (Manual Promote) |

---

## 📝 Workflow Instructions

### Step 1: Development
1.  Create a new feature branch:
    ```bash
    git checkout -b feature/my-new-feature
    ```
2.  Make changes and test locally (`npm run dev`).
3.  Commit your changes.

### Step 2: Deploy to Staging
1.  Switch to the `staging` branch and merge your feature:
    ```bash
    git checkout staging
    git pull origin staging
    git merge feature/my-new-feature
    ```
2.  Push to GitHub:
    ```bash
    git push origin staging
    ```
3.  **Vercel Action:** This will automatically trigger a deployment to the **Staging URL**.
4.  **Verify:** Go to your staging URL and verify your changes work correctly.

### Step 3: Promote to Production
Once Staging is verified:
1.  Switch to `main` and merge `staging`:
    ```bash
    git checkout main
    git pull origin main
    git merge staging
    ```
2.  Push to GitHub:
    ```bash
    git push origin main
    ```
3.  **Vercel Action:** Go to Vercel Dashboard → Deployments.
    *   Find the latest commit on `main`.
    *   Click **...** → **Redeploy** (or "Promote to Production").
    *   *Note: We keep Production manual for safety.*

---

## ⚙️ One-Time Setup (Required)

### 1. Create New GitHub Repository
```bash
cd /Users/sydai/Documents/mathTutorV2
git init
git add .
git commit -m "Initial commit: Math Atlas V2"
git branch -M main
git remote add origin <YOUR_NEW_GITHUB_REPO_URL>
git push -u origin main
```

### 2. Create New Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (e.g., `math-atlas-v2`)
3. Enable **Authentication** (Google Sign-In)
4. Enable **Firestore Database**
5. Update `math_web/src/firebase.js` with new config

### 3. Create New Vercel Project
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Import your new GitHub repository
3. Set the root directory to `math_web`
4. Configure environment variables

### 4. Create New Render Service (Backend)
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Create a new Web Service
3. Connect your new GitHub repository
4. Set the root directory to `backend`
5. Configure environment variables

---

## 🔑 Environment Variables

### Frontend (Vercel)
*   `VITE_API_URL`: `<YOUR_NEW_BACKEND_URL>` (e.g., `https://math-atlas-backend.onrender.com`)

### Backend (Render)
*   `GEMINI_API_KEY`: Your Google Gemini API key
*   `ALLOWED_ORIGINS`: Your frontend URLs (comma-separated)
*   `PORT`: `3001`
*   `NODE_ENV`: `production`

---

## 🛠️ Troubleshooting

*   **Staging not updating?** Check Vercel "Deployments" tab. Ensure the filter is set to "All Branches" or "staging".
*   **CORS Errors on Staging?** You likely forgot to add your staging URL to `ALLOWED_ORIGINS` in Render.
