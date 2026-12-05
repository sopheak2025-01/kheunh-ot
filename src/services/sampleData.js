/**
 * Load / remove the test reports in data/sampleReports.js (Admin Console).
 * Sample reports are owned by the admin who loads them and marked `isSample: true`,
 * so they can be removed in one click without touching real reports.
 */
import { collection, doc, getDocs, query, setDoc, updateDoc, where, Timestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { SAMPLE_REPORTS } from "../data/sampleReports";
import { purgeReport } from "./reports";

const DAY = 24 * 60 * 60 * 1000;

const sampleQuery = () => query(collection(db, "reports"), where("isSample", "==", true));

export async function countSampleReports() {
  return (await getDocs(sampleQuery())).size;
}

/** Writes each report separately: rules run a profile lookup per write, and batches cap those. */
export async function loadSampleReports(user) {
  const now = Date.now();

  await Promise.all(SAMPLE_REPORTS.map(async (sample, i) => {
    const { daysAgo, status, ...fields } = sample;
    const ref = doc(collection(db, "reports"));
    const createdAt = Timestamp.fromMillis(now - daysAgo * DAY - i * 60 * 1000);

    await setDoc(ref, {
      ...fields,
      userId: user.uid,
      userEmail: user.email,
      userName: user.displayName || "Campus Admin",
      incidentDate: new Date(now - daysAgo * DAY).toISOString().slice(0, 10),
      additionalNotes: "",
      imagePath: "",
      status: "active", // firestore.rules: new reports always start active
      moderationStatus: "approved",
      isSample: true,
      createdAt,
      updatedAt: createdAt
    });

    // Some start as claimed / returned so every screen, including the archive, has data
    if (status !== "active") {
      await updateDoc(ref, {
        status,
        resolvedAt: status === "resolved" ? Timestamp.fromMillis(now - Math.max(daysAgo - 1, 0) * DAY) : null
      });
    }
  }));
  return SAMPLE_REPORTS.length;
}

/** Deletes every sample report and any claims testers made on them. */
export async function removeSampleReports() {
  const snap = await getDocs(sampleQuery());
  for (const d of snap.docs) await purgeReport({ id: d.id, ...d.data() });
  return snap.size;
}
