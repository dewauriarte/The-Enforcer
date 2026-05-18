import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAYqaa_kCDdDbxrAd_bdx2RcxNz-E4U0Ic",
  authDomain: "theenforcer-482216.firebaseapp.com",
  projectId: "theenforcer-482216",
  storageBucket: "theenforcer-482216.firebasestorage.app",
  messagingSenderId: "923139653714",
  appId: "1:923139653714:web:8ebbb320cd515a942a9f8b",
  measurementId: "G-V2NEQ27KRR",
};

// Initialize Firebase (singleton pattern for Next.js)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore with settings to prevent watch stream internal assertion errors
// Using initializeFirestore instead of getFirestore to configure settings
export const db = (() => {
  try {
    return initializeFirestore(app, {
      // Use long polling to avoid WebSocket connection issues
      // This is more stable for real-time listeners
      experimentalAutoDetectLongPolling: true,
      // Local cache for offline support and reduced listener issues
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    // If Firestore is already initialized (e.g., during HMR), get the existing instance
    return getFirestore(app);
  }
})();

// Storage
export const storage = getStorage(app);

export default app;
