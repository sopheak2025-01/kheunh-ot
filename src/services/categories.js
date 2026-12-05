/**
 * Item categories: one source for the Browse filter, report forms and the admin page.
 * Reads the "categories" collection and falls back to DEFAULT_CATEGORIES.
 */
import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export const DEFAULT_CATEGORIES = [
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

// Picture shown when the reporter did not upload a photo
const CATEGORY_IMAGES = {
  "electronics": "electronics.svg",
  "phones and tablets": "phones-tablets.svg",
  "wallets and purses": "wallets-purses.svg",
  "bags and backpacks": "bags-backpacks.svg",
  "books and documents": "books-documents.svg",
  "keys": "keys.svg",
  "clothing": "clothing.svg",
  "jewelry": "jewelry.svg",
  "student id cards": "student-id.svg"
};

export const normalizeCategory = (value) => String(value || "").trim().replace(/\s+/g, " ").toLowerCase();

export function categoryImage(name = "") {
  return `/assets/images/${CATEGORY_IMAGES[normalizeCategory(name)] || "other.svg"}`;
}

/** "Phones and tablets" -> "phones-and-tablets". Used as the document id so names are never duplicated. */
export function categorySlug(name = "") {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "category";
}

function sortCategories(names) {
  const seen = new Set();
  return names
    .filter(n => {
      const key = n.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => {
      const aOther = a.toLowerCase() === "other";
      const bOther = b.toLowerCase() === "other";
      if (aOther !== bOther) return aOther ? 1 : -1;
      return a.localeCompare(b);
    });
}

let cache = null;

/** Active category names: unique, alphabetical, "Other" last. Cached per page load. */
export async function getActiveCategories(forceRefresh = false) {
  if (cache && !forceRefresh) return cache;
  let names = [...DEFAULT_CATEGORIES];
  try {
    const snap = await getDocs(collection(db, "categories"));
    if (!snap.empty) {
      names = snap.docs
        .map(d => d.data())
        .filter(c => c && c.name && c.isActive !== false)
        .map(c => String(c.name).trim());
      if (names.length === 0) names = ["Other"];
    }
  } catch (err) {
    console.warn("Could not load categories, using defaults:", err);
  }
  cache = sortCategories(names);
  return cache;
}

// ---------------------------------------------------------------- admin

/** All categories including hidden ones. Seeds the defaults on first use (idempotent ids). */
export async function listAllCategories() {
  let snap = await getDocs(collection(db, "categories"));
  if (snap.empty) {
    await Promise.all(DEFAULT_CATEGORIES.map(name =>
      setDoc(doc(db, "categories", categorySlug(name)), { name, isActive: true, createdAt: serverTimestamp() })
    ));
    snap = await getDocs(collection(db, "categories"));
  }
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

export async function addCategory(name) {
  await setDoc(doc(db, "categories", categorySlug(name)), { name, isActive: true, createdAt: serverTimestamp() });
  cache = null;
}

export async function setCategoryActive(id, isActive) {
  await updateDoc(doc(db, "categories", id), { isActive });
  cache = null;
}

export async function removeCategory(id) {
  await deleteDoc(doc(db, "categories", id));
  cache = null;
}
