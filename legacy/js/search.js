/**
 * CampusFind - Search & Discovery Engine
 * Handles query filtering, keyword search, categorization, and sorting for Browse page.
 */

import { db, isFirebaseConfigured } from "./firebase-config.js";
import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { renderReportCard, SAMPLE_DEMO_REPORTS } from "./reports.js";

function normalizeFilterValue(value = "") {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export class SearchEngine {
  constructor({ containerId, emptyId, countId }) {
    this.container = document.getElementById(containerId);
    this.emptyElement = document.getElementById(emptyId);
    this.countElement = document.getElementById(countId);
    this.allReports = [];
    this.filteredReports = [];
    this.itemsPerPage = 30;
    this.currentPage = 1;
    this.currentFilters = {
      keyword: "",
      type: "all",
      category: "all",
      status: "all",
      sortBy: "newest"
    };
  }

  async loadInitialData() {
    if (!isFirebaseConfigured()) {
      // Load all sample demo reports so page is fully functional across all categories!
      this.allReports = [...SAMPLE_DEMO_REPORTS];
      this.applyFilters(this.currentFilters);
      return;
    }

    try {
      const q = query(
        collection(db, "reports"),
        where("moderationStatus", "==", "approved")
      );
      const snapshot = await getDocs(q);
      this.allReports = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      this.applyFilters(this.currentFilters);
    } catch (error) {
      console.error("Error loading reports for search:", error);
      if (this.container) {
        this.container.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <p>Could not load reports from Firestore. Please check your Firebase rules and connection.</p>
          </div>
        `;
      }
    }
  }

  applyFilters(filters = {}) {
    const merged = { ...this.currentFilters, ...filters };
    this.currentFilters = merged;

    const {
      keyword = "",
      type = "all",
      category = "all",
      status = "all",
      sortBy = "newest"
    } = merged;

    const term = normalizeFilterValue(keyword);
    const selectedType = normalizeFilterValue(type) || "all";
    const selectedCategory = normalizeFilterValue(category) || "all";
    const selectedStatus = normalizeFilterValue(status) || "all";

    this.filteredReports = this.allReports.filter(item => {
      // Keyword matching across multiple fields
      const matchesKeyword = !term || (
        (item.itemName && item.itemName.toLowerCase().includes(term)) ||
        (item.description && item.description.toLowerCase().includes(term)) ||
        (item.location && item.location.toLowerCase().includes(term)) ||
        (item.category && item.category.toLowerCase().includes(term))
      );

      // Type Filter
      const matchesType = selectedType === "all" ||
        normalizeFilterValue(item.reportType) === selectedType;

      // Category Filter (case-insensitive & whitespace-normalized)
      const matchesCategory =
        selectedCategory === "all" ||
        selectedCategory === "all categories" ||
        normalizeFilterValue(item.category) === selectedCategory;

      // Status Filter
      const itemStatus = normalizeFilterValue(item.status || "active");
      const matchesStatus = selectedStatus === "all" || itemStatus === selectedStatus;

      return matchesKeyword && matchesType && matchesCategory && matchesStatus;
    });

    // Sorting
    this.filteredReports.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });

    this.currentPage = 1;
    this.render();
  }

  render() {
    if (!this.container) return;

    if (this.countElement) {
      this.countElement.textContent = `${this.filteredReports.length} reports found`;
    }

    if (this.filteredReports.length === 0) {
      this.container.innerHTML = "";
      if (this.emptyElement) this.emptyElement.style.display = "block";
      return;
    }

    if (this.emptyElement) this.emptyElement.style.display = "none";

    const visibleItems = this.filteredReports.slice(0, this.currentPage * this.itemsPerPage);
    this.container.innerHTML = visibleItems.map(report => renderReportCard(report)).join("");
  }
}
