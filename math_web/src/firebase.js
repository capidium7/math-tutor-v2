import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// ⚠️ REPLACE WITH YOUR FIREBASE CONFIGURATION
// Get this from the Firebase Console -> Project Settings
// 1. Create a new Firebase project
// 2. Enable Authentication with Google Sign-In
// 3. Enable Cloud Firestore
// 4. Copy your config here
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID",
    measurementId: "YOUR_MEASUREMENT_ID"
};

// Initialize Firebase (only if configured)
let app = null;
let analytics = null;
let auth = null;
let googleProvider = null;
let db = null;

if (firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
    app = initializeApp(firebaseConfig);
    analytics = getAnalytics(app);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    db = getFirestore(app);
}

// Export services
export { auth, googleProvider, db };

// Helper to check if configured
export const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey !== "YOUR_API_KEY_HERE";
};

// Admin User IDs (Replace with your actual Firebase UID after setting up)
export const ADMIN_UIDS = [
    // Add your admin UIDs here after Firebase is set up
];

export const isAdmin = (uid) => ADMIN_UIDS.includes(uid);
