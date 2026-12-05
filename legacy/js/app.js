/**
 * CampusFind - Main Frontend Application Script
 * Initializes public pages, hero search, live stats, and recent items showcase.
 */

import { initAuthListener } from "./auth.js";
import { getRecentReports, renderReportCard } from "./reports.js";
import { db, isFirebaseConfigured } from "./firebase-config.js";
import { collection, query, where, getCountFromServer } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { qs, qsa } from "./utils.js";

document.addEventListener("DOMContentLoaded", async () => {
  // Initialize global auth listener across public pages
  initAuthListener();

  // Mobile navigation drawer toggle
  const toggleBtn = qs(".mobile-nav-toggle");
  const mainNav = qs(".main-nav");
  if (toggleBtn && mainNav) {
    toggleBtn.addEventListener("click", () => {
      mainNav.classList.toggle("active");
    });
  }

  // Home Page hero search redirect
  const heroSearchForm = qs("#hero-search-form");
  if (heroSearchForm) {
    heroSearchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = qs("#hero-search-input");
      const query = input ? input.value.trim() : "";
      window.location.href = `browse.html?q=${encodeURIComponent(query)}`;
    });
  }

  // Populate Home Page Recent Reports
  const recentLostContainer = qs("#recent-lost-grid");
  const recentFoundContainer = qs("#recent-found-grid");

  if (recentLostContainer) {
    const lostReports = await getRecentReports("lost", 3);
    if (lostReports.length > 0) {
      recentLostContainer.innerHTML = lostReports.map(r => renderReportCard(r)).join("");
    } else {
      recentLostContainer.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <i class="fa-solid fa-box-open empty-state-icon"></i>
          <p>No recent lost items reported.</p>
        </div>
      `;
    }
  }

  if (recentFoundContainer) {
    const foundReports = await getRecentReports("found", 3);
    if (foundReports.length > 0) {
      recentFoundContainer.innerHTML = foundReports.map(r => renderReportCard(r)).join("");
    } else {
      recentFoundContainer.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <i class="fa-solid fa-box-open empty-state-icon"></i>
          <p>No recent found items reported.</p>
        </div>
      `;
    }
  }

  // Live Stats Banner on Home Page
  const statTotal = qs("#stat-total-reports");
  const statResolved = qs("#stat-resolved-reports");
  const statActive = qs("#stat-active-reports");

  if (statTotal) {
    if (!isFirebaseConfigured()) {
      statTotal.textContent = "20";
      if (statResolved) statResolved.textContent = "6";
      if (statActive) statActive.textContent = "14";
    } else if (db) {
      try {
        const reportsRef = collection(db, "reports");
        const approved = where("moderationStatus", "==", "approved");
        const [totalSnap, resolvedSnap] = await Promise.all([
          getCountFromServer(query(reportsRef, approved)),
          getCountFromServer(query(reportsRef, approved, where("status", "==", "resolved")))
        ]);
        const total = totalSnap.data().count;
        const resolved = resolvedSnap.data().count;
        const active = total - resolved;
        statTotal.textContent = total;
        if (statResolved) statResolved.textContent = resolved;
        if (statActive) statActive.textContent = active;
      } catch (e) {
        console.warn("Could not load stats:", e);
      }
    }
  }
});
