# Backend Strategy: Cloud Persistence

To enable users to access their progress (bookmarks, solved problems) from any device without manual export/import, we will integrate **Firebase** (Auth + Firestore).

## 1. Architecture

*   **Frontend**: React (Vite)
*   **Authentication**: Firebase Authentication (Google Sign-In)
*   **Database**: Cloud Firestore (NoSQL)

## 2. Data Model & Schema

We store user data in a `users` collection in Firestore. This is the **Source of Truth** for user progress.

**Path**: `users/{uid}`

**Schema Definition**:
```typescript
interface UserDocument {
  email: string;
  name: string;
  lastLogin: string; // ISO Date
  
  // List of Question IDs marked as favorites
  bookmarks: string[]; // e.g., ["2023_amc8_01", "2019_amc8_25"]

  // Map of Question ID to Status
  status: {
    [questionId: string]: QuestionStatus
  };
}

// Allowed Status Values
type QuestionStatus = 
  | "Untested"      // Default (implied if missing)
  | "Got It Wrong"  // Attempted but incorrect
  | "Resolved"      // Correctly answered, but maybe struggled
  | "Mastered";     // Solved confidently/quickly
```

**Example Document**:
```json
{
  "email": "student@example.com",
  "name": "Alex Student",
  "bookmarks": [
    "2023_amc8_25"
  ],
  "status": {
    "2023_amc8_01": "Mastered",
    "2023_amc8_02": "Got It Wrong",
    "2023_amc8_03": "Resolved"
  }
}
```

## 3. Implementation Plan

### Step 1: Install Firebase
```bash
npm install firebase
```

### Step 2: Configure Firebase
Create `src/firebase.js` with your project credentials:
```javascript
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
```

### Step 3: Update `UserDataContext`
Modify `App.jsx` to:
1.  Listen for auth state changes (`onAuthStateChanged`).
2.  On login, subscribe to the user's Firestore document (`onSnapshot`).
3.  On data change (bookmark/status), write to Firestore (`setDoc` / `updateDoc`).
4.  **Fallback**: If Firebase is not configured, fall back to `localStorage`.

## 5. Firestore Setup Guide

You do not need to manually create "tables" or "columns". Firestore is schema-less (NoSQL), meaning documents are created automatically when code writes to them. However, you **MUST** enable the database and set rules.

### Step 1: Create Database
1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Select your project.
3.  In the left menu, click **Build** -> **Firestore Database**.
4.  Click **Create Database**.
5.  Select a **Location** (e.g., `nam5 (us-central)`).
6.  Start in **Test Mode** (or Production, we will update rules anyway).

### Step 2: Set Security Rules
1.  Click the **Rules** tab in Firestore.
2.  Delete the default rules and paste this:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users Collection: Users can only read/write their OWN document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
  }
}
```
3.  Click **Publish**.

### Step 3: Verify
1.  Go to your app and log in.
2.  Bookmark a question or change a status.
3.  Go back to Firebase Console -> **Data** tab.
4.  You should see a `users` collection appear automatically, with a document ID matching your User UID.

## 6. Admin Strategy

We support a lightweight Admin role for maintenance and debugging.

### A. Identification
Admins are identified by their Firebase User UID.
- **Frontend**: Defined in `src/firebase.js` (`ADMIN_UIDS` array).
- **Backend**: Can be enforced via Security Rules.

### B. Capabilities
1.  **Debug Page Access**: Only admins see the "Debug Page" link in the UI (Client-side check).
2.  **Global Data Access**: Admins can be granted permission to read/write *any* user's data for support purposes.

### C. Updated Security Rules (with Admin)
To allow admins to access all data, update your rules to:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // 1. Define Admin UIDs (Hardcoded for simplicity)
    function isAdmin() {
      return request.auth.uid in ["ieyk5wssyXfB2P5pvomEUMNnzy03"]; 
    }

    // 2. Users Collection
    match /users/{userId} {
      // User can access their own data OR Admin can access it
      allow read, write: if (request.auth != null && request.auth.uid == userId) || isAdmin();
    }
    
  }
}
```

## 7. Troubleshooting

### Can localhost write to Firebase?
**Yes.** Firebase allows `localhost` to connect to your production database.

### Common Issues
1.  **Auth Fails**: If "Sign in with Google" doesn't work:
    *   Go to Firebase Console -> **Authentication** -> **Settings** -> **Authorized Domains**.
    *   Ensure `localhost` is listed (it is by default).
2.  **Permission Denied**:
    *   This means your **Security Rules** are blocking the write.
    *   Ensure you pasted the rules from Section 6.
3.  **Data Not Showing**:
    *   Refresh the Firebase Console page.
    *   Ensure you are looking at the correct Project ID.

