import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export const FLAG_REASONS = [
  "Inappropriate language or photos",
  "Spam or fraudulent post",
  "Sensitive personal data exposed",
  "Other"
];

/** Flag a public report for the moderation team. */
export function flagReport(reportId, reporterId, reason) {
  return addDoc(collection(db, "contentReports"), {
    targetReportId: reportId,
    reporterId,
    reason,
    status: "pending",
    createdAt: serverTimestamp()
  });
}
