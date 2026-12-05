/**
 * CampusFind - Reports Management Module
 * Handles Lost and Found items reporting, Firestore storage, image uploads, and queries.
 */

import { db, storage, isFirebaseConfigured } from "./firebase-config.js";
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { escapeHTML, formatDate, compressImage, safeImageURL } from "./utils.js";
import { categoryImage } from "./categories.js";

const REPORTS_COLLECTION = "reports";

// Set to true to hold every new "found" report for admin approval before it is public.
const REQUIRE_REVIEW_FOR_FOUND = false;

// Demo items now live in js/demo-data.js
import { SAMPLE_DEMO_REPORTS } from "./demo-data.js";
export { SAMPLE_DEMO_REPORTS };

/**
 * Upload an image file to Firebase Storage.
 * Automatically optimizes and compresses large images before upload.
 */
export async function uploadReportImage(file, userId) {
  if (!file) return { imageURL: "", imagePath: "" };
  
  // Compress large camera photos down to lightweight web size (<200KB)
  const readyFile = await compressImage(file);

  const fileExt = readyFile.name.split(".").pop();
  const safeName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
  const imagePath = `reports/${userId}/${safeName}`;
  const storageRef = ref(storage, imagePath);

  const snapshot = await uploadBytes(storageRef, readyFile);
  const imageURL = await getDownloadURL(snapshot.ref);

  return { imageURL, imagePath };
}

/**
 * Create a new Lost or Found Report.
 */
export async function createReport(data, imageFile, user) {
  let imageDetails = { imageURL: "", imagePath: "" };
  if (imageFile) {
    imageDetails = await uploadReportImage(imageFile, user.uid);
  }

  const reportPayload = {
    userId: user.uid,
    userEmail: user.email,
    userName: user.displayName || "Anonymous User",
    itemName: data.itemName.trim(),
    category: data.category,
    description: data.description.trim(),
    reportType: data.reportType, // 'lost' or 'found'
    location: data.location.trim(),
    incidentDate: data.incidentDate,
    contactPreference: data.contactPreference || "Email",
    additionalNotes: data.additionalNotes ? data.additionalNotes.trim() : "",
    imageURL: imageDetails.imageURL,
    imagePath: imageDetails.imagePath,
    status: "active", // 'active', 'claimed', 'resolved'
    moderationStatus: (REQUIRE_REVIEW_FOR_FOUND && data.reportType === "found") ? "pending" : "approved", // 'approved', 'pending', 'rejected', 'hidden'
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, REPORTS_COLLECTION), reportPayload);
  return { id: docRef.id, ...reportPayload };
}

/**
 * Fetch a single report by ID.
 */
export async function getReportById(reportId) {
  if (!isFirebaseConfigured()) {
    const demo = SAMPLE_DEMO_REPORTS.find(d => d.id === reportId);
    if (demo) return demo;
  }
  const docRef = doc(db, REPORTS_COLLECTION, reportId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() };
}

/**
 * Fetch recent reports for home page or browse.
 */
export async function getRecentReports(type = null, maxItems = 6) {
  if (!isFirebaseConfigured()) {
    return SAMPLE_DEMO_REPORTS
      .filter(r => !type || r.reportType === type)
      .slice(0, maxItems);
  }
  try {
    let q;
    if (type) {
      q = query(
        collection(db, REPORTS_COLLECTION),
        where("reportType", "==", type),
        where("moderationStatus", "==", "approved"),
        orderBy("createdAt", "desc"),
        limit(maxItems)
      );
    } else {
      q = query(
        collection(db, REPORTS_COLLECTION),
        where("moderationStatus", "==", "approved"),
        orderBy("createdAt", "desc"),
        limit(maxItems)
      );
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching reports from Firestore:", error);
    return [];
  }
}

/**
 * Fetch all reports submitted by a specific user.
 */
export async function getUserReports(userId) {
  try {
    const q = query(
      collection(db, REPORTS_COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching user reports:", error);
    return [];
  }
}

/**
 * Update an existing report.
 */
export async function updateReport(reportId, updateData, newImageFile = null, userId = null) {
  const docRef = doc(db, REPORTS_COLLECTION, reportId);
  const payload = { ...updateData, updatedAt: serverTimestamp() };

  if (newImageFile && userId) {
    const { imageURL, imagePath } = await uploadReportImage(newImageFile, userId);
    payload.imageURL = imageURL;
    payload.imagePath = imagePath;
  }

  await updateDoc(docRef, payload);
}

/**
 * Delete a report and its storage image.
 */
export async function deleteReport(reportId, imagePath = null) {
  if (imagePath) {
    try {
      const storageRef = ref(storage, imagePath);
      await deleteObject(storageRef);
    } catch (err) {
      console.warn("Could not delete image from Storage:", err);
    }
  }
  await deleteDoc(doc(db, REPORTS_COLLECTION, reportId));
}

/**
 * Render standard responsive Item Card HTML.
 */
export function renderReportCard(report) {
  const typeBadge = report.reportType === "lost"
    ? '<span class="badge badge-lost"><i class="fa-solid fa-arrow-trend-down"></i> Lost</span>'
    : '<span class="badge badge-found"><i class="fa-solid fa-check"></i> Found</span>';

  const statusBadge = report.status === "resolved"
    ? '<span class="badge badge-resolved">Resolved</span>'
    : (report.status === "claimed" ? '<span class="badge badge-pending">Claimed</span>' : '');

  const imgSrc = safeImageURL(report.imageURL) || categoryImage(report.category);
  const mediaContent = imgSrc
    ? `<img src="${imgSrc}" alt="${escapeHTML(report.itemName)}" loading="lazy">`
    : `<i class="fa-regular fa-image item-card-placeholder"></i>`;

  return `
    <article class="item-card">
      <div class="item-card-media">
        ${mediaContent}
        <div class="item-card-type-badge">${typeBadge}</div>
        ${statusBadge ? `<div class="item-card-status-badge">${statusBadge}</div>` : ""}
      </div>
      <div class="item-card-body">
        <span class="item-card-category">${escapeHTML(report.category)}</span>
        <h3 class="item-card-title">${escapeHTML(report.itemName)}</h3>
        <p class="item-card-desc">${escapeHTML(report.description)}</p>
        <div class="item-card-meta">
          <div class="item-card-meta-row">
            <i class="fa-solid fa-location-dot"></i>
            <span>${escapeHTML(report.location)}</span>
          </div>
          <div class="item-card-meta-row">
            <i class="fa-regular fa-calendar"></i>
            <span>${formatDate(report.incidentDate || report.createdAt)}</span>
          </div>
        </div>
        <a href="item-details.html?id=${encodeURIComponent(report.id)}" class="btn btn-outline btn-sm" style="margin-top:auto;width:100%;">
          View Details &rarr;
        </a>
      </div>
    </article>
  `;
}
