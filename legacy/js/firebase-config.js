/**
 * CampusFind - Modular Firebase Configuration
 * Imports Firebase v10 Modular SDK via official Google CDN.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// Active Firebase Project Configuration
export const firebaseConfig = {
  apiKey: "AIzaSyCbEpfv8cwQjDrPGJ3y_-BSSkwE8LUD9tA",
  authDomain: "com-example-myapplicatio-88c23.firebaseapp.com",
  projectId: "com-example-myapplicatio-88c23",
  storageBucket: "com-example-myapplicatio-88c23.firebasestorage.app",
  messagingSenderId: "223518440084",
  appId: "1:223518440084:web:9ad532882b454322f19281"
};

export function isFirebaseConfigured() {
  return (
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes("YOUR_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.includes("YOUR_")
  );
}

let app = null;
let auth = null;
let db = null;
let storage = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  // Prevent long 2-minute hangs on failed/blocked storage uploads
  storage.maxUploadRetryTime = 10000;
  storage.maxOperationRetryTime = 10000;
  if (isFirebaseConfigured()) {
    console.log("Firebase Modular SDK connected successfully!");
  } else {
    console.warn("CampusFind: Please update js/firebase-config.js with your Firebase Project credentials.");
  }
} catch (error) {
  console.error("Firebase initialization failed:", error);
}

export { app, auth, db, storage };
