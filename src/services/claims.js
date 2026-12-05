import {
  collection, doc, addDoc, getDoc, getDocs, deleteDoc, writeBatch,
  query, where, orderBy, serverTimestamp
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { createNotification } from "./notifications";

const CLAIMS = "claims";

export const CLAIM_STATUS = {
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  COMPLETED: "completed"
};

// A claim decision moves the item's status with it, in the same batch
const REPORT_STATUS_FOR_CLAIM = {
  [CLAIM_STATUS.APPROVED]: "claimed",
  [CLAIM_STATUS.COMPLETED]: "resolved"
};

export async function submitClaim({ report, privateDescription, contactPreference, user }) {
  if (!user) throw new Error("Authentication required to submit an ownership claim.");

  const claim = {
    reportId: report.id,
    reportTitle: report.itemName || "Found Item",
    claimantId: user.uid,
    claimantName: user.displayName || "Student",
    claimantEmail: user.email,
    ownerId: report.userId, // the finder; firestore.rules checks this against the report
    privateDescription: privateDescription.trim(),
    contactPreference: contactPreference || "Email",
    status: CLAIM_STATUS.PENDING,
    adminNote: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  const docRef = await addDoc(collection(db, CLAIMS), claim);

  if (report.userId && report.userId !== user.uid) {
    await createNotification({
      recipientId: report.userId,
      title: "New Ownership Claim Submitted",
      message: `Someone submitted an ownership claim for "${claim.reportTitle}". An administrator will review it.`,
      linkUrl: "claims.html"
    });
  }
  return { id: docRef.id, ...claim };
}

export async function getUserClaims(userId) {
  const q = query(collection(db, CLAIMS), where("claimantId", "==", userId), orderBy("createdAt", "desc"));
  return (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllClaims() {
  const q = query(collection(db, CLAIMS), orderBy("createdAt", "desc"));
  return (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Claimants may withdraw their own claim while it is still pending (enforced by rules). */
export const withdrawClaim = (claimId) => deleteDoc(doc(db, CLAIMS, claimId));

/** Record a staff decision, update the linked item, and notify the claimant. */
export async function decideClaim(claim, newStatus, adminNote = "") {
  const claimRef = doc(db, CLAIMS, claim.id);
  const snap = await getDoc(claimRef);
  const reportId = snap.exists() ? snap.data().reportId : claim.reportId;

  const batch = writeBatch(db);
  batch.update(claimRef, { status: newStatus, adminNote: adminNote.trim(), updatedAt: serverTimestamp() });
  if (reportId && REPORT_STATUS_FOR_CLAIM[newStatus]) {
    const reportStatus = REPORT_STATUS_FOR_CLAIM[newStatus];
    batch.update(doc(db, "reports", reportId), {
      status: reportStatus,
      resolvedAt: reportStatus === "resolved" ? serverTimestamp() : null,
      resolvedClaimId: reportStatus === "resolved" ? claim.id : null,
      updatedAt: serverTimestamp()
    });
  }
  await batch.commit();

  if (claim.claimantId) {
    let message = `Your ownership claim for "${claim.reportTitle}" was updated to: ${newStatus.replace("_", " ").toUpperCase()}.`;
    if (adminNote.trim()) message += ` Note: ${adminNote.trim()}`;
    await createNotification({
      recipientId: claim.claimantId,
      title: `Claim ${newStatus === CLAIM_STATUS.APPROVED ? "Approved" : "Update"}`,
      message,
      linkUrl: "claims.html"
    });
  }
}
