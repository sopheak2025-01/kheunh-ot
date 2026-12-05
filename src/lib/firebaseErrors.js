/**
 * Turn Firebase errors into messages people can act on.
 * Firestore codes look like "permission-denied"; Auth uses "auth/..." and the photo service "photos/...".
 */
const MESSAGES = {
  // Firestore
  "permission-denied": "Access denied by the database security rules. If you are the site owner, deploy the rules in firebase/firestore.rules (see README).",
  "failed-precondition": "The database needs an index for this list. If you are the site owner, run: firebase deploy --only firestore:indexes",
  unavailable: "Cannot reach the database. Check your internet connection and try again.",
  unauthenticated: "Your session has expired. Please log in again.",
  "not-found": "That record no longer exists.",
  "resource-exhausted": "The database quota has been exceeded. Please try again later.",
  "deadline-exceeded": "The database took too long to respond. Please try again.",

  // Photo service (Cloudinary, see services/photos.js)
  "photos/not-configured": "Photo uploads are not set up yet. Your report was saved without a photo.",

  // Auth
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/invalid-login-credentials": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "No account found with this email.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password is too weak. Please use at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Network error. Check your internet connection and try again.",
  "auth/requires-recent-login": "For security, please log out and log in again before doing this.",
  "auth/user-disabled": "This account has been suspended. Please contact Campus Security.",
  "auth/operation-not-allowed": "Email/password sign-in is not enabled for this Firebase project."
};

export function errorCode(error) {
  if (!error) return "";
  const code = String(error.code || "");
  // The modular SDK sometimes prefixes Firestore codes, e.g. "firestore/permission-denied"
  return code.startsWith("firestore/") ? code.slice("firestore/".length) : code;
}

export const isPermissionError = (error) => errorCode(error) === "permission-denied";

/** Human-readable message for any thrown value. */
export function describeError(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  const code = errorCode(error);
  if (MESSAGES[code]) return MESSAGES[code];
  // Missing-index errors carry a console link that creates the index in one click
  if (/requires an index/i.test(error.message || "")) return MESSAGES["failed-precondition"];
  // Other photo errors already carry a readable message
  if (code.startsWith("photos/")) return error.message;
  if (!code) return error.message || fallback;
  return `${fallback} (${code})`;
}
