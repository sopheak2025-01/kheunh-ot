import {
  collection, doc, getDocs, addDoc, updateDoc, query, where, orderBy,
  serverTimestamp, getCountFromServer
} from "firebase/firestore";
import { db } from "../lib/firebase";

/** Append an entry to the immutable audit trail. Never throws. */
export async function logAudit(staffUser, action, targetType, targetId, details = "") {
  try {
    await addDoc(collection(db, "auditLogs"), {
      adminId: staffUser.uid,
      adminEmail: staffUser.email,
      action,
      targetType,
      targetId,
      details,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.warn("Could not write audit log:", err);
  }
}

/** Platform totals, using server-side counts instead of downloading whole collections. */
export async function getAdminPlatformStats() {
  const count = async (...constraints) =>
    (await getCountFromServer(query(...constraints))).data().count;
  const reports = collection(db, "reports");
  const claims = collection(db, "claims");

  const [totalUsers, lostCount, foundCount, pendingClaims] = await Promise.all([
    count(collection(db, "users")),
    count(reports, where("reportType", "==", "lost")),
    count(reports, where("reportType", "==", "found")),
    count(claims, where("status", "in", ["pending", "under_review"]))
  ]);
  return { totalUsers, lostCount, foundCount, pendingClaims };
}

export async function getAllUsers() {
  const snap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateUserRole(staffUser, targetUserId, newRole) {
  await updateDoc(doc(db, "users", targetUserId), { role: newRole, updatedAt: serverTimestamp() });
  await logAudit(staffUser, "UPDATE_USER_ROLE", "user", targetUserId, `Changed role to ${newRole}`);
}

/** newStatus: "active" | "suspended" */
export async function updateUserStatus(staffUser, targetUserId, newStatus) {
  await updateDoc(doc(db, "users", targetUserId), { accountStatus: newStatus, updatedAt: serverTimestamp() });
  await logAudit(staffUser, "UPDATE_USER_STATUS", "user", targetUserId, `Set account status to ${newStatus}`);
}

export async function updateReportModeration(staffUser, reportId, moderationStatus) {
  await updateDoc(doc(db, "reports", reportId), { moderationStatus, updatedAt: serverTimestamp() });
  await logAudit(staffUser, "MODERATE_REPORT", "report", reportId, `Set status to ${moderationStatus}`);
}
