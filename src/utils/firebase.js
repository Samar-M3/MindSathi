// Firebase is optional — used for client-side mood persistence fallback
// The backend handles Firestore writes directly
// This file is a placeholder for optional client-side Firebase usage

export const FIREBASE_ENABLED = false

// To enable Firebase on the client side, fill in your config below
// and set FIREBASE_ENABLED = true
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}
