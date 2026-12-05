/**
 * CampusFind - Profile & Account Management Module
 */

import { auth, db, storage } from "./firebase-config.js";
import {
  updateProfile,
  updatePassword,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, deleteObject } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import {
  doc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/**
 * Update user display name and profile image in Auth & Firestore.
 */
export async function updateAccountProfile(displayName, photoURL = "") {
  const user = auth.currentUser;
  if (!user) throw new Error("No authenticated user.");

  await updateProfile(user, { displayName, photoURL });
  const userDocRef = doc(db, "users", user.uid);
  await updateDoc(userDocRef, {
    displayName,
    photoURL,
    updatedAt: serverTimestamp()
  });
}

/**
 * Change current user password.
 */
export async function changePassword(newPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error("No authenticated user.");
  await updatePassword(user, newPassword);
}

/**
 * Calculate user dashboard statistics.
 */
export async function fetchUserStats(userId) {
  const stats = {
    totalReports: 0,
    lostCount: 0,
    foundCount: 0,
    resolvedCount: 0,
    pendingClaims: 0
  };

  try {
    // Reports stats
    const reportsQuery = query(collection(db, "reports"), where("userId", "==", userId));
    const reportsSnapshot = await getDocs(reportsQuery);
    reportsSnapshot.forEach(doc => {
      const data = doc.data();
      stats.totalReports++;
      if (data.reportType === "lost") stats.lostCount++;
      if (data.reportType === "found") stats.foundCount++;
      if (data.status === "resolved") stats.resolvedCount++;
    });

    // Claims stats
    const claimsQuery = query(collection(db, "claims"), where("claimantId", "==", userId));
    const claimsSnapshot = await getDocs(claimsQuery);
    claimsSnapshot.forEach(doc => {
      const data = doc.data();
      if (data.status === "pending" || data.status === "under_review") {
        stats.pendingClaims++;
      }
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
  }

  return stats;
}

/**
 * Delete account workflow.
 * Re-authenticates first, so nothing is removed if the password is wrong or the session is old.
 * The Auth account is deleted last, so a failure never leaves a signed-in user without a profile.
 */
export async function deleteAccount(password) {
  const user = auth.currentUser;
  if (!user) return;
  if (!password) throw new Error("Please enter your password to confirm.");
  const uid = user.uid;

  // 1. Confirm identity
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));

  // 2. Remove the user's reports and their photos
  const reports = await getDocs(query(collection(db, "reports"), where("userId", "==", uid)));
  for (const d of reports.docs) {
    const imagePath = d.data().imagePath;
    if (imagePath) {
      try { await deleteObject(ref(storage, imagePath)); } catch (e) { console.warn("Could not delete image:", e); }
    }
    await deleteDoc(d.ref);
  }

  // 3. Remove notifications and still-pending claims
  const notifications = await getDocs(query(collection(db, "notifications"), where("recipientId", "==", uid)));
  for (const d of notifications.docs) await deleteDoc(d.ref);

  const claims = await getDocs(query(collection(db, "claims"), where("claimantId", "==", uid)));
  for (const d of claims.docs) {
    if (d.data().status === "pending") await deleteDoc(d.ref);
  }

  // 4. Remove the profile, then the login account
  await deleteDoc(doc(db, "users", uid));
  await deleteUser(user);
}
