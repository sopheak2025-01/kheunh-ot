/**
 * CampusFind - Ownership Claims Workflow Module
 * Protects private identifying features while enabling verified item return.
 */

import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
  query,
  where,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { createNotification } from "./notifications.js";

const CLAIMS_COLLECTION = "claims";

/**
 * Submit an ownership claim for a found item.
 */
export async function submitClaim({ reportId, reportTitle, ownerId, privateDescription, contactPreference, user }) {
  if (!user) throw new Error("Authentication required to submit an ownership claim.");

  const claimData = {
    reportId,
    reportTitle: reportTitle || "Found Item",
    claimantId: user.uid,
    claimantName: user.displayName || "Student",
    claimantEmail: user.email,
    ownerId, // User who found and reported the item
    privateDescription: privateDescription.trim(),
    contactPreference: contactPreference || "Email",
    status: "pending", // 'pending', 'under_review', 'approved', 'rejected', 'completed'
    adminNote: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, CLAIMS_COLLECTION), claimData);

  // Notify the found-item reporter if they are a registered user
  if (ownerId && ownerId !== user.uid) {
    await createNotification({
      recipientId: ownerId,
      title: "New Ownership Claim Submitted",
      message: `Someone submitted an ownership claim for "${reportTitle}". An administrator will review it.`,
      linkUrl: `claims.html`
    });
  }

  return { id: docRef.id, ...claimData };
}

/**
 * Fetch all claims submitted by a specific user.
 */
export async function getUserClaims(userId) {
  try {
    const q = query(
      collection(db, CLAIMS_COLLECTION),
      where("claimantId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching user claims:", error);
    return [];
  }
}

/**
 * Fetch all claims for admin review.
 */
export async function getAllClaims() {
  try {
    const q = query(
      collection(db, CLAIMS_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching all claims:", error);
    return [];
  }
}

/**
 * Update claim status and notify claimant.
 */
export async function updateClaimStatus(claimId, newStatus, adminNote = "", claimantId, reportTitle) {
  const docRef = doc(db, CLAIMS_COLLECTION, claimId);
  const claimSnap = await getDoc(docRef);

  // Update the claim and the item together, so they can never disagree
  const batch = writeBatch(db);
  batch.update(docRef, {
    status: newStatus,
    adminNote: adminNote.trim(),
    updatedAt: serverTimestamp()
  });
  const reportId = claimSnap.exists() ? claimSnap.data().reportId : null;
  const reportStatusForClaim = { approved: "claimed", completed: "resolved" };
  if (reportId && reportStatusForClaim[newStatus]) {
    batch.update(doc(db, "reports", reportId), {
      status: reportStatusForClaim[newStatus],
      updatedAt: serverTimestamp()
    });
  }
  await batch.commit();

  // Notify claimant
  if (claimantId) {
    let message = `Your ownership claim for "${reportTitle}" was updated to: ${newStatus.toUpperCase()}.`;
    if (adminNote) message += ` Note: ${adminNote}`;

    await createNotification({
      recipientId: claimantId,
      title: `Claim ${newStatus === "approved" ? "Approved" : "Update"}`,
      message,
      linkUrl: "claims.html"
    });
  }
}
