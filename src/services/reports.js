import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, writeBatch,
  query, where, orderBy, limit, serverTimestamp, getCountFromServer
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";
import { deleteReportPhoto, uploadReportPhoto } from "./photos";
import { SAMPLE_DEMO_REPORTS } from "../data/demoReports";

const REPORTS = "reports";

// Set to true to hold every new "found" report for staff approval before it is public.
const REQUIRE_REVIEW_FOR_FOUND = false;

export const REPORT_STATUS = { ACTIVE: "active", CLAIMED: "claimed", RESOLVED: "resolved" };
export const MODERATION_STATUS = ["approved", "pending", "rejected", "hidden"];

const withId = (snap) => ({ id: snap.id, ...snap.data() });

/**
 * Publish a report. If the photo upload fails (e.g. the photo service is down) the report is still
 * saved without a photo, and the upload error is returned as `photoError` so the UI can warn.
 */
export async function createReport(data, imageFile, user) {
  let imageURL = "", imagePath = "", photoError = null;
  try {
    ({ imageURL, imagePath } = await uploadReportPhoto(imageFile));
  } catch (err) {
    console.warn("Photo upload failed, saving report without a photo:", err);
    photoError = err;
  }
  const payload = {
    userId: user.uid,
    userEmail: user.email,
    userName: user.displayName || "Anonymous User",
    itemName: data.itemName.trim(),
    category: data.category,
    description: data.description.trim(),
    reportType: data.reportType, // "lost" | "found"
    location: data.location.trim(),
    incidentDate: data.incidentDate,
    contactPreference: data.contactPreference || "Email",
    additionalNotes: (data.additionalNotes || "").trim(),
    imageURL,
    imagePath,
    status: REPORT_STATUS.ACTIVE,
    moderationStatus: REQUIRE_REVIEW_FOR_FOUND && data.reportType === "found" ? "pending" : "approved",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  const docRef = await addDoc(collection(db, REPORTS), payload);
  return { id: docRef.id, ...payload, photoError };
}

export async function getReportById(reportId) {
  if (!isFirebaseConfigured()) {
    return SAMPLE_DEMO_REPORTS.find(d => d.id === reportId) || null;
  }
  if (reportId.startsWith("demo_")) {
    return SAMPLE_DEMO_REPORTS.find(d => d.id === reportId) || null;
  }
  const snap = await getDoc(doc(db, REPORTS, reportId));
  return snap.exists() ? withId(snap) : null;
}

/** Newest approved, not-yet-returned reports, optionally of one type ("lost" | "found"). */
export async function getRecentReports(type = null, maxItems = 6) {
  if (!isFirebaseConfigured()) {
    return SAMPLE_DEMO_REPORTS.filter(r => !type || r.reportType === type).slice(0, maxItems);
  }
  const filters = [where("moderationStatus", "==", "approved")];
  if (type) filters.unshift(where("reportType", "==", type));
  // Over-fetch, then drop returned items (they live in the archive, not on the front page)
  const q = query(collection(db, REPORTS), ...filters, orderBy("createdAt", "desc"), limit(maxItems * 4));
  return (await getDocs(q)).docs.map(withId)
    .filter(r => r.status !== REPORT_STATUS.RESOLVED)
    .slice(0, maxItems);
}

/** Every approved report (used by Browse, which filters client-side). */
export async function getApprovedReports() {
  if (!isFirebaseConfigured()) return [...SAMPLE_DEMO_REPORTS];
  const q = query(collection(db, REPORTS), where("moderationStatus", "==", "approved"));
  return (await getDocs(q)).docs.map(withId);
}

/** Every report regardless of moderation status (staff only, enforced by rules). */
export async function getAllReports(maxItems = null) {
  const constraints = [orderBy("createdAt", "desc")];
  if (maxItems) constraints.push(limit(maxItems));
  return (await getDocs(query(collection(db, REPORTS), ...constraints))).docs.map(withId);
}

export async function getUserReports(userId) {
  const q = query(collection(db, REPORTS), where("userId", "==", userId), orderBy("createdAt", "desc"));
  return (await getDocs(q)).docs.map(withId);
}

export async function getPublicStats() {
  if (!isFirebaseConfigured()) return { total: 20, resolved: 6, active: 14 };
  const reportsRef = collection(db, REPORTS);
  const approved = where("moderationStatus", "==", "approved");
  const [totalSnap, resolvedSnap] = await Promise.all([
    getCountFromServer(query(reportsRef, approved)),
    getCountFromServer(query(reportsRef, approved, where("status", "==", REPORT_STATUS.RESOLVED)))
  ]);
  const total = totalSnap.data().count;
  const resolved = resolvedSnap.data().count;
  return { total, resolved, active: total - resolved };
}

export async function updateReport(reportId, updateData, newImageFile = null, userId = null) {
  const payload = { ...updateData, updatedAt: serverTimestamp() };
  if (newImageFile && userId) {
    Object.assign(payload, await uploadReportPhoto(newImageFile));
  }
  await updateDoc(doc(db, REPORTS, reportId), payload);
}

/** Change an item's status. "resolved" (shown as Returned) records when it happened. */
export const setReportStatus = (reportId, status) =>
  updateReport(reportId, {
    status,
    resolvedAt: status === REPORT_STATUS.RESOLVED ? serverTimestamp() : null
  });

export async function deleteReport(reportId, imagePath = null) {
  await deleteDoc(doc(db, REPORTS, reportId));
  await deleteReportPhoto(imagePath);
}

// ------------------------------------------------------- returned-items archive (admin)

/** Every returned item, most recently returned first. */
export async function getReturnedReports() {
  const q = query(collection(db, REPORTS), where("status", "==", REPORT_STATUS.RESOLVED));
  const when = (r) => (r.resolvedAt || r.updatedAt || r.createdAt)?.toMillis?.() || 0;
  return (await getDocs(q)).docs.map(withId).sort((a, b) => when(b) - when(a));
}

/**
 * Permanently remove a report together with its claims, which hold the claimant's
 * private identifying details. Admin only (enforced by firestore.rules).
 */
export async function purgeReport(report) {
  const claims = await getDocs(query(collection(db, "claims"), where("reportId", "==", report.id)));
  const batch = writeBatch(db);
  claims.docs.forEach(d => batch.delete(d.ref));
  batch.delete(doc(db, REPORTS, report.id));
  await batch.commit();
  await deleteReportPhoto(report.imagePath);
}
