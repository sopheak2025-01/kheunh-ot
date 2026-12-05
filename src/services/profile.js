import {
  updateProfile, updatePassword, deleteUser, reauthenticateWithCredential, EmailAuthProvider
} from "firebase/auth";
import { doc, updateDoc, deleteDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { deleteReportPhoto, uploadProfilePhoto } from "./photos";

function currentUserOrThrow() {
  const user = auth.currentUser;
  if (!user) throw new Error("No authenticated user.");
  return user;
}

/** Update only the given fields, e.g. { displayName } or { photoURL } ("" removes the photo). */
export async function updateAccountProfile(fields) {
  const user = currentUserOrThrow();
  const changes = {};
  if (fields.displayName !== undefined) changes.displayName = fields.displayName;
  if (fields.photoURL !== undefined) changes.photoURL = fields.photoURL;
  // Firebase Auth uses null (not "") to clear a photo
  await updateProfile(user, { ...changes, ...("photoURL" in changes && { photoURL: changes.photoURL || null }) });
  await updateDoc(doc(db, "users", user.uid), { ...changes, updatedAt: serverTimestamp() });
}

/** Upload a new profile picture and save it on the account. Returns the new URL. */
export async function changeProfilePhoto(file) {
  const { imageURL } = await uploadProfilePhoto(file);
  await updateAccountProfile({ photoURL: imageURL });
  return imageURL;
}

export const changePassword = (newPassword) => updatePassword(currentUserOrThrow(), newPassword);

export async function fetchUserStats(userId) {
  const stats = { totalReports: 0, lostCount: 0, foundCount: 0, resolvedCount: 0, pendingClaims: 0 };
  const [reports, claims] = await Promise.all([
    getDocs(query(collection(db, "reports"), where("userId", "==", userId))),
    getDocs(query(collection(db, "claims"), where("claimantId", "==", userId)))
  ]);
  reports.forEach(d => {
    const r = d.data();
    stats.totalReports++;
    if (r.reportType === "lost") stats.lostCount++;
    if (r.reportType === "found") stats.foundCount++;
    if (r.status === "resolved") stats.resolvedCount++;
  });
  claims.forEach(d => {
    const { status } = d.data();
    if (status === "pending" || status === "under_review") stats.pendingClaims++;
  });
  return stats;
}

/**
 * Re-authenticate first so nothing is removed on a wrong password, then delete the user's
 * reports (and photos), notifications and pending claims, then the profile, then the Auth
 * account last so a failure never leaves a signed-in user without a profile.
 */
export async function deleteAccount(password) {
  const user = currentUserOrThrow();
  if (!password) throw new Error("Please enter your password to confirm.");
  const uid = user.uid;

  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));

  const reports = await getDocs(query(collection(db, "reports"), where("userId", "==", uid)));
  for (const d of reports.docs) {
    const { imagePath } = d.data();
    await deleteReportPhoto(imagePath);
    await deleteDoc(d.ref);
  }

  const notifications = await getDocs(query(collection(db, "notifications"), where("recipientId", "==", uid)));
  for (const d of notifications.docs) await deleteDoc(d.ref);

  const claims = await getDocs(query(collection(db, "claims"), where("claimantId", "==", uid)));
  for (const d of claims.docs) {
    if (d.data().status === "pending") await deleteDoc(d.ref);
  }

  await deleteDoc(doc(db, "users", uid));
  await deleteUser(user);
}
