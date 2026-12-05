/**
 * CampusFind - Administrator Operations Module
 * Secure dashboard analytics, moderation workflows, user management, and audit logging.
 */

import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/**
 * Record an administrative action into the audit trail.
 */
export async function logAudit(adminUser, action, targetType, targetId, details = "") {
  try {
    await addDoc(collection(db, "auditLogs"), {
      adminId: adminUser.uid,
      adminEmail: adminUser.email,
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

/**
 * Fetch platform-wide statistics for the Admin Dashboard.
 */
export async function getAdminPlatformStats() {
  const stats = {
    totalUsers: 0,
    totalReports: 0,
    lostCount: 0,
    foundCount: 0,
    resolvedCount: 0,
    pendingClaims: 0,
    moderationPending: 0
  };

  try {
    // Users
    const usersSnap = await getDocs(collection(db, "users"));
    stats.totalUsers = usersSnap.size;

    // Reports
    const reportsSnap = await getDocs(collection(db, "reports"));
    stats.totalReports = reportsSnap.size;
    reportsSnap.forEach(d => {
      const data = d.data();
      if (data.reportType === "lost") stats.lostCount++;
      if (data.reportType === "found") stats.foundCount++;
      if (data.status === "resolved") stats.resolvedCount++;
      if (data.moderationStatus === "pending") stats.moderationPending++;
    });

    // Claims
    const claimsSnap = await getDocs(collection(db, "claims"));
    claimsSnap.forEach(d => {
      const data = d.data();
      if (data.status === "pending" || data.status === "under_review") {
        stats.pendingClaims++;
      }
    });
  } catch (error) {
    console.error("Error gathering admin stats:", error);
  }

  return stats;
}

/**
 * Fetch all users for user management.
 */
export async function getAllUsers() {
  const usersSnap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
  return usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Update user role (e.g. promote to admin or moderator).
 */
export async function updateUserRole(adminUser, targetUserId, newRole) {
  const docRef = doc(db, "users", targetUserId);
  await updateDoc(docRef, {
    role: newRole,
    updatedAt: serverTimestamp()
  });
  await logAudit(adminUser, "UPDATE_USER_ROLE", "user", targetUserId, `Changed role to ${newRole}`);
}

/**
 * Suspend or reactivate a user account ("suspended" or "active").
 */
export async function updateUserStatus(adminUser, targetUserId, newStatus) {
  const docRef = doc(db, "users", targetUserId);
  await updateDoc(docRef, {
    accountStatus: newStatus,
    updatedAt: serverTimestamp()
  });
  await logAudit(adminUser, "UPDATE_USER_STATUS", "user", targetUserId, `Set account status to ${newStatus}`);
}

/**
 * Update report moderation status.
 */
export async function updateReportModeration(adminUser, reportId, moderationStatus) {
  const docRef = doc(db, "reports", reportId);
  await updateDoc(docRef, {
    moderationStatus,
    updatedAt: serverTimestamp()
  });
  await logAudit(adminUser, "MODERATE_REPORT", "report", reportId, `Set status to ${moderationStatus}`);
}

/**
 * Category management helpers.
 */
export async function getCategories() {
  try {
    const snap = await getDocs(collection(db, "categories"));
    if (snap.empty) {
      // Return default list if not yet populated in Firestore
      return [
        "Electronics",
        "Phones and tablets",
        "Wallets and purses",
        "Bags and backpacks",
        "Books and documents",
        "Keys",
        "Clothing",
        "Jewelry",
        "Student ID cards",
        "Other"
      ];
    }
    return snap.docs.map(d => d.data().name);
  } catch (err) {
    return [
      "Electronics",
      "Phones and tablets",
      "Wallets and purses",
      "Bags and backpacks",
      "Books and documents",
      "Keys",
      "Clothing",
      "Jewelry",
      "Student ID cards",
      "Other"
    ];
  }
}
