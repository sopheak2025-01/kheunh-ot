import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export const ROLES = { STUDENT: "student", MODERATOR: "moderator", ADMIN: "admin" };

export const isSuspended = (profile) => !!profile && profile.accountStatus === "suspended";
export const isAdmin = (profile) => !!profile && profile.role === ROLES.ADMIN;
export const isStaff = (profile) => !!profile && (profile.role === ROLES.ADMIN || profile.role === ROLES.MODERATOR);

function suspendedError() {
  const err = new Error("This account has been suspended. Please contact Campus Security.");
  err.code = "auth/user-disabled";
  return err;
}

function defaultProfile(user, displayName) {
  return {
    uid: user.uid,
    displayName: displayName || user.displayName || "Campus User",
    email: user.email,
    photoURL: user.photoURL || "",
    role: ROLES.STUDENT, // firestore.rules only allows self-registration as a student
    accountStatus: "active",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
}

/** Creates the Auth account and its Firestore profile. Returns { user, profile }. */
export async function registerUser(email, password, displayName) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName });
  const profile = defaultProfile(user, displayName);
  await setDoc(doc(db, "users", user.uid), profile);
  return { user, profile: { id: user.uid, ...profile } };
}

export async function loginUser(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  // A profile read failure is reported by AuthContext; it should not block signing in
  const profile = await fetchUserProfile(user).catch(() => null);
  if (isSuspended(profile)) {
    await signOut(auth);
    throw suspendedError();
  }
  return user;
}

export const logoutUser = () => signOut(auth);

export const sendPasswordReset = (email) => sendPasswordResetEmail(auth, email);

/**
 * Load the Firestore profile for a signed-in user. If it is missing (e.g. registration was
 * interrupted after the Auth account was created) a default student profile is recreated.
 * Throws if Firestore refuses the read or write.
 */
export async function fetchUserProfile(user) {
  if (!user) return null;
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return { id: snap.id, ...snap.data() };
  const data = defaultProfile(user);
  await setDoc(ref, data);
  return { id: user.uid, ...data };
}
