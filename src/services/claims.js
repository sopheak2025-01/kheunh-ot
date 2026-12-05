import {
  collection, doc, addDoc, getDoc, getDocs, deleteDoc, writeBatch,
  query, where, orderBy, serverTimestamp, getCountFromServer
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

/** Claims that are still being handled (a claimant can only have one of these per item). */
export const OPEN_CLAIM_STATUSES = [CLAIM_STATUS.PENDING, CLAIM_STATUS.UNDER_REVIEW, CLAIM_STATUS.APPROVED];

const itemLink = (reportId) => `item-details.html?id=${reportId}`;
const statusLabel = (status) => status.replace("_", " ").toUpperCase();

// A claim decision moves the item's status with it, in the same batch
const REPORT_STATUS_FOR_CLAIM = {
  [CLAIM_STATUS.APPROVED]: "claimed",
  [CLAIM_STATUS.COMPLETED]: "resolved"
};

export async function submitClaim({ report, privateDescription, contactPreference, user }) {
  if (!user) throw new Error("Authentication required to submit an ownership claim.");

  const existing = await getMyClaimForReport(user.uid, report.id);
  if (existing && (OPEN_CLAIM_STATUSES.includes(existing.status) || existing.status === CLAIM_STATUS.COMPLETED)) {
    throw new Error("You have already claimed this item. Check its status under My Claims.");
  }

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
      message: `Someone submitted an ownership claim for "${claim.reportTitle}". An administrator will review it and contact you about the handover.`,
      linkUrl: itemLink(report.id)
    });
  }
  return { id: docRef.id, ...claim };
}

export async function getUserClaims(userId) {
  const q = query(collection(db, CLAIMS), where("claimantId", "==", userId), orderBy("createdAt", "desc"));
  return (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
}

/** The signed-in user's most recent claim on one item, or null. */
export async function getMyClaimForReport(userId, reportId) {
  if (!userId || !reportId) return null;
  const q = query(collection(db, CLAIMS), where("claimantId", "==", userId), where("reportId", "==", reportId));
  const claims = (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
  claims.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  return claims[0] || null;
}

/** Every claim on one item, newest first. Admin only (claims hold private proof). */
export async function getClaimsForReport(reportId) {
  const q = query(collection(db, CLAIMS), where("reportId", "==", reportId));
  const claims = (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
  return claims.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

/** Number of claims waiting for staff (pending or under review). Admin only. */
export async function countClaimsAwaitingReview() {
  const q = query(collection(db, CLAIMS), where("status", "in", [CLAIM_STATUS.PENDING, CLAIM_STATUS.UNDER_REVIEW]));
  return (await getCountFromServer(q)).data().count;
}

export async function getAllClaims() {
  const q = query(collection(db, CLAIMS), orderBy("createdAt", "desc"));
  return (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Claimants may withdraw their own claim while it is still pending (enforced by rules). */
export const withdrawClaim = (claimId) => deleteDoc(doc(db, CLAIMS, claimId));

/**
 * Record a staff decision and keep everything around it in step:
 * - the item moves to "claimed" (approved) or "resolved" (completed), or back to "active"
 *   if a previously approved claim is rejected / sent back for review;
 * - when one claim is approved or completed, the other open claims on that item are rejected;
 * - the claimant, the finder, and any other claimants are notified.
 */
export async function decideClaim(claim, newStatus, adminNote = "") {
  const note = adminNote.trim();
  const claimRef = doc(db, CLAIMS, claim.id);
  const snap = await getDoc(claimRef);
  const current = snap.exists() ? { ...claim, ...snap.data(), id: claim.id } : claim;
  const reportId = current.reportId;
  const wasApproved = [CLAIM_STATUS.APPROVED, CLAIM_STATUS.COMPLETED].includes(current.status);
  const isWinning = [CLAIM_STATUS.APPROVED, CLAIM_STATUS.COMPLETED].includes(newStatus);

  const batch = writeBatch(db);
  batch.update(claimRef, { status: newStatus, adminNote: note, updatedAt: serverTimestamp() });

  // Item status follows the decision
  let reportStatus = REPORT_STATUS_FOR_CLAIM[newStatus];
  if (!reportStatus && wasApproved) reportStatus = "active"; // approval was undone
  if (reportId && reportStatus) {
    batch.update(doc(db, "reports", reportId), {
      status: reportStatus,
      resolvedAt: reportStatus === "resolved" ? serverTimestamp() : null,
      resolvedClaimId: reportStatus === "resolved" ? claim.id : null,
      updatedAt: serverTimestamp()
    });
  }

  // Only one person can own the item: close the competing claims
  let competing = [];
  if (reportId && isWinning) {
    const others = await getDocs(query(collection(db, CLAIMS), where("reportId", "==", reportId)));
    competing = others.docs
      .filter(d => d.id !== claim.id && [CLAIM_STATUS.PENDING, CLAIM_STATUS.UNDER_REVIEW].includes(d.data().status))
      .map(d => ({ id: d.id, ...d.data() }));
    competing.forEach(c => batch.update(doc(db, CLAIMS, c.id), {
      status: CLAIM_STATUS.REJECTED,
      adminNote: "Another ownership claim for this item was verified.",
      updatedAt: serverTimestamp()
    }));
  }

  await batch.commit();

  const title = current.reportTitle || "Found Item";
  const notes = [];

  if (current.claimantId) {
    const headline = {
      [CLAIM_STATUS.APPROVED]: "Claim Approved",
      [CLAIM_STATUS.REJECTED]: "Claim Rejected",
      [CLAIM_STATUS.UNDER_REVIEW]: "Claim Under Review",
      [CLAIM_STATUS.COMPLETED]: "Item Returned"
    }[newStatus] || "Claim Update";
    let message = `Your ownership claim for "${title}" is now: ${statusLabel(newStatus)}.`;
    if (note) message += ` Note: ${note}`;
    notes.push({ recipientId: current.claimantId, title: headline, message, linkUrl: "claims.html" });
  }

  if (current.ownerId && current.ownerId !== current.claimantId && isWinning) {
    notes.push({
      recipientId: current.ownerId,
      title: newStatus === CLAIM_STATUS.COMPLETED ? "Item Returned to Owner" : "Owner Verified for Your Item",
      message: newStatus === CLAIM_STATUS.COMPLETED
        ? `"${title}" has been returned to its owner. Thank you for reporting it!`
        : `An administrator verified the owner of "${title}". Campus staff will arrange the handover.`,
      linkUrl: itemLink(reportId)
    });
  }

  competing.forEach(c => notes.push({
    recipientId: c.claimantId,
    title: "Claim Rejected",
    message: `Your ownership claim for "${c.reportTitle || title}" was closed because another claim was verified.`,
    linkUrl: "claims.html"
  }));

  await Promise.all(notes.map(createNotification));
}
