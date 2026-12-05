/**
 * CampusFind - Categories Module
 * One shared source for item categories, used by Browse filters, report forms and the admin page.
 * Reads the "categories" collection (managed on the admin page) and falls back to the defaults.
 */

import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { escapeHTML } from "./utils.js";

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

// Picture shown on an item card when the reporter did not upload a photo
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

export function categoryImage(name = "") {
  const file = CATEGORY_IMAGES[String(name).trim().toLowerCase()] || "other.svg";
  return `assets/images/${file}`;
}

/** "Phones and tablets" -> "phones-and-tablets" (used as the Firestore document id, so a category is never duplicated). */
export function categorySlug(name = "") {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "category";
}

let cachedCategories = null;

/**
 * Active category names: unique, alphabetical, with "Other" last.
 */
export async function getActiveCategories(forceRefresh = false) {
  if (cachedCategories && !forceRefresh) return cachedCategories;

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

  const seen = new Set();
  const unique = names.filter(n => {
    const key = n.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort((a, b) => {
    const aOther = a.toLowerCase() === "other";
    const bOther = b.toLowerCase() === "other";
    if (aOther !== bOther) return aOther ? 1 : -1;
    return a.localeCompare(b);
  });

  cachedCategories = unique;
  return unique;
}

/**
 * Fill a <select> with the active categories.
 * includeAll: first option is "All Categories" (value "all"); otherwise a "Select a category" placeholder.
 */
export async function populateCategorySelect(select, { includeAll = false, placeholder = "Select a category" } = {}) {
  if (!select) return;
  const previous = select.value;
  const names = await getActiveCategories();
  const first = includeAll
    ? '<option value="all">All Categories</option>'
    : `<option value="">${escapeHTML(placeholder)}</option>`;
  select.innerHTML = first + names.map(n => `<option value="${escapeHTML(n)}">${escapeHTML(n)}</option>`).join("");
  if (previous) {
    const prevNorm = previous.trim().toLowerCase();
    const matched = names.find(n => n.trim().toLowerCase() === prevNorm);
    if (matched) select.value = matched;
  }
}
