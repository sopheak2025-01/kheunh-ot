/**
 * Firebase initialisation. Every service imports `auth` and `db` from here.
 * Web API keys are public identifiers; access is enforced by firebase/*.rules.
 */
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyCbEpfv8cwQjDrPGJ3y_-BSSkwE8LUD9tA",
  authDomain: "com-example-myapplicatio-88c23.firebaseapp.com",
  projectId: "com-example-myapplicatio-88c23",
  storageBucket: "com-example-myapplicatio-88c23.firebasestorage.app",
  messagingSenderId: "223518440084",
  appId: "1:223518440084:web:9ad532882b454322f19281"
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_") &&
    firebaseConfig.projectId && !firebaseConfig.projectId.includes("YOUR_")
  );
}

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
// Photos are stored in Cloudinary (see services/photos.js), not Firebase Storage.
