import {
  collection, doc, addDoc, updateDoc, getDocs, writeBatch,
  query, where, orderBy, onSnapshot, serverTimestamp
} from "firebase/firestore";
import { db } from "../lib/firebase";

const NOTIFICATIONS = "notifications";

/**
 * linkUrl must stay in the "page.html" form: firestore.rules validates it, and
 * lib/links.js#legacyLinkToRoute converts it to an app route when rendered.
 */
export async function createNotification({ recipientId, title, message, linkUrl = "" }) {
  if (!recipientId) return;
  try {
    await addDoc(collection(db, NOTIFICATIONS), {
      recipientId,
      title: title.slice(0, 120),
      message: message.slice(0, 1000),
      linkUrl,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error creating notification:", error);
  }
}

/** Live subscription to a user's notifications. Returns the unsubscribe function. */
export function subscribeToNotifications(userId, onChange, onError = () => {}) {
  if (!userId) return () => {};
  const q = query(
    collection(db, NOTIFICATIONS),
    where("recipientId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => onChange(snapshot.docs.map(d => ({ id: d.id, ...d.data() }))),
    (err) => {
      console.warn("Notifications listener error:", err);
      onError(err);
    }
  );
}

export const markNotificationAsRead = (id) =>
  updateDoc(doc(db, NOTIFICATIONS, id), { isRead: true });

export async function markAllNotificationsAsRead(userId) {
  const q = query(
    collection(db, NOTIFICATIONS),
    where("recipientId", "==", userId),
    where("isRead", "==", false)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return;
  const batch = writeBatch(db);
  snapshot.docs.forEach(d => batch.update(d.ref, { isRead: true }));
  await batch.commit();
}
