/**
 * CampusFind - In-App Notification System
 * Delivers real-time status updates, claim reviews, and admin announcements.
 */

import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const NOTIFICATIONS_COLLECTION = "notifications";

/**
 * Dispatch a notification to a specific user.
 */
export async function createNotification({ recipientId, title, message, linkUrl = "" }) {
  if (!recipientId) return;
  try {
    await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
      recipientId,
      title,
      message,
      linkUrl,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error creating notification:", error);
  }
}

/**
 * Real-time listener for user's notifications.
 */
export function listenToUserNotifications(userId, callback) {
  if (!userId) return () => {};

  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where("recipientId", "==", userId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const unreadCount = notifications.filter(n => !n.isRead).length;

    // Update global badge if it exists
    const badge = document.getElementById("nav-unread-badge");
    if (badge) {
      badge.style.display = unreadCount > 0 ? "block" : "none";
    }

    if (callback) callback(notifications, unreadCount);
  }, (err) => {
    console.warn("Notifications listener error:", err);
  });
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationAsRead(notificationId) {
  const docRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
  await updateDoc(docRef, { isRead: true });
}

/**
 * Mark all notifications for a user as read.
 */
export async function markAllNotificationsAsRead(userId) {
  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where("recipientId", "==", userId),
    where("isRead", "==", false)
  );
  const snapshot = await getDocs(q);
  const promises = snapshot.docs.map(d => updateDoc(doc(db, NOTIFICATIONS_COLLECTION, d.id), { isRead: true }));
  await Promise.all(promises);
}
