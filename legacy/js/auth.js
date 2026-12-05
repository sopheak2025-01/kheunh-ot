/**
 * CampusFind - Authentication & Authorization Engine
 * Handles user sign-up, sign-in, profile synchronization with Firestore, and role-based checks.
 */

import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { showToast, qs, escapeHTML } from "./utils.js";

// Cached user profile
let cachedUserProfile = null;

/**
 * Register a new user account with default 'student' role.
 */
export async function registerUser(email, password, displayName) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Update Auth Profile
  await updateProfile(user, { displayName });

  // Create User Document in Firestore
  const userDocRef = doc(db, "users", user.uid);
  const userData = {
    uid: user.uid,
    displayName: displayName || "Campus User",
    email: user.email,
    photoURL: user.photoURL || "",
    role: "student", // Safe default role
    accountStatus: "active",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(userDocRef, userData);
  cachedUserProfile = userData;
  return user;
}

/**
 * True when an administrator has suspended the account.
 */
export function isSuspended(profile) {
  return !!profile && profile.accountStatus === "suspended";
}

/**
 * Log in an existing user.
 */
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  cachedUserProfile = await fetchUserProfile(user.uid);
  if (isSuspended(cachedUserProfile)) {
    await signOut(auth);
    cachedUserProfile = null;
    const err = new Error("This account has been suspended. Please contact Campus Security.");
    err.code = "auth/user-disabled";
    throw err;
  }
  return user;
}

/**
 * Sign out current user.
 */
export async function logoutUser() {
  await signOut(auth);
  cachedUserProfile = null;
  window.location.href = "login.html";
}

/**
 * Send password reset email.
 */
export async function sendPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Fetch user profile from Firestore `users` collection.
 */
export async function fetchUserProfile(uid) {
  if (!uid) return null;
  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    // Profile missing (for example registration was interrupted): rebuild a default student profile
    const current = auth.currentUser;
    if (current && current.uid === uid) {
      const data = {
        uid,
        displayName: current.displayName || "Campus User",
        email: current.email,
        photoURL: current.photoURL || "",
        role: "student",
        accountStatus: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await setDoc(doc(db, "users", uid), data);
      return { id: uid, ...data };
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
  }
  return null;
}

/**
 * Listen to auth changes and manage global UI.
 */
export function initAuthListener(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      if (!cachedUserProfile || cachedUserProfile.uid !== user.uid) {
        cachedUserProfile = await fetchUserProfile(user.uid);
      }
    } else {
      cachedUserProfile = null;
    }
    updateGlobalNavAuth(user, cachedUserProfile);
    if (callback) callback(user, cachedUserProfile);
  });
}

/**
 * Wait for the signed-in user and profile once, then stop listening.
 * Redirects to the login page when signed out or suspended, and to deniedUrl when the role check fails.
 */
function resolveSignedIn({ roleCheck = null, deniedUrl = "dashboard.html", loginUrl = "login.html" } = {}) {
  return new Promise((resolve) => {
    let unsubscribe = null;
    unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (unsubscribe) unsubscribe();
      if (!user) {
        window.location.href = loginUrl;
        return;
      }
      let profile = cachedUserProfile && cachedUserProfile.uid === user.uid
        ? cachedUserProfile
        : await fetchUserProfile(user.uid);
      cachedUserProfile = profile;

      if (isSuspended(profile)) {
        await signOut(auth);
        cachedUserProfile = null;
        window.location.href = "login.html?suspended=1";
        return;
      }
      if (roleCheck && !roleCheck(profile)) {
        showToast("Access denied. You do not have permission to open this page.", "danger");
        window.location.href = deniedUrl;
        return;
      }
      resolve({ user, profile });
    });
  });
}

/**
 * Enforce authentication for protected pages.
 */
export function requireAuth(redirectUrl = "login.html") {
  return resolveSignedIn({ loginUrl: redirectUrl });
}

/**
 * Enforce Administrator role for admin pages.
 */
export function requireAdmin(redirectUrl = "dashboard.html") {
  return resolveSignedIn({
    roleCheck: (p) => !!p && p.role === "admin",
    deniedUrl: redirectUrl
  });
}

/**
 * Enforce staff role (administrator or moderator), for moderation pages.
 */
export function requireStaff(redirectUrl = "dashboard.html") {
  return resolveSignedIn({
    roleCheck: (p) => !!p && (p.role === "admin" || p.role === "moderator"),
    deniedUrl: redirectUrl
  });
}

/**
 * Automatically update Navigation Bar based on user authentication state.
 */
export function updateGlobalNavAuth(user, profile) {
  const navActions = qs(".nav-actions");
  if (!navActions) return;

  if (user && profile) {
    const roleBadge = profile.role === "admin"
      ? '<span class="badge badge-admin">Admin</span>'
      : (profile.role === "moderator"
        ? '<span class="badge badge-admin">Moderator</span>'
        : '<span class="badge badge-approved">Student</span>');

    const isStaff = profile.role === "admin" || profile.role === "moderator";
    const staffLink = isStaff
      ? `<a href="${profile.role === "admin" ? "admin.html" : "admin-reports.html"}" class="btn btn-primary btn-sm"><i class="fa-solid fa-shield-halved"></i> ${profile.role === "admin" ? "Admin" : "Moderate"}</a>`
      : "";

    navActions.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <a href="notifications.html" class="btn btn-outline btn-icon" title="Notifications" style="position:relative;">
          <i class="fa-regular fa-bell"></i>
          <span id="nav-unread-badge" style="display:none;position:absolute;top:-4px;right:-4px;width:10px;height:10px;border-radius:50%;background:var(--danger);"></span>
        </a>
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <a href="dashboard.html" class="btn btn-outline" style="gap:0.4rem;">
            <i class="fa-regular fa-user"></i>
            <span>${escapeHTML(profile.displayName || "Dashboard")}</span>
            ${roleBadge}
          </a>
        </div>
        ${staffLink}
        <button id="global-logout-btn" class="btn btn-outline btn-sm" title="Log Out"><i class="fa-solid fa-arrow-right-from-bracket"></i></button>
      </div>
    `;

    const logoutBtn = qs("#global-logout-btn");
    if (logoutBtn) {
      logoutBtn.onclick = () => logoutUser();
    }
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="btn btn-outline">Log in</a>
      <a href="register.html" class="btn btn-primary">Sign up</a>
    `;
  }
}
