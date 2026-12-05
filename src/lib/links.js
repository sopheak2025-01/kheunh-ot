/**
 * URL safety helpers and the mapping from the old "*.html" page names to app routes.
 * Notifications still store links like "claims.html" because firestore.rules validates that
 * format, so they are translated here when rendered.
 */

const CLOUDINARY_PREFIX = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\//;

// Cloudinary resizes on the fly: small, auto-format thumbnails for cards save bandwidth
const PHOTO_SIZES = {
  card: "c_fill,w_600,h_400,g_auto,f_auto,q_auto",
  full: "c_limit,w_1200,h_1200,f_auto,q_auto",
  avatar: "c_fill,w_160,h_160,g_face,f_auto,q_auto"
};

/**
 * Only Cloudinary photos, older Firebase Storage photos, or bundled category images
 * may be rendered as <img src>. `size` ("card" | "full" | "avatar") picks a resized Cloudinary version.
 */
export function safeImageURL(url = "", size = "full") {
  const u = String(url || "");
  if (CLOUDINARY_PREFIX.test(u)) {
    return u.replace("/image/upload/", `/image/upload/${PHOTO_SIZES[size] || PHOTO_SIZES.full}/`);
  }
  if (u.startsWith("https://firebasestorage.googleapis.com/")) return u;
  const local = u.match(/^\/?(assets\/images\/[\w-]+\.(svg|png|jpe?g|webp))$/);
  return local ? `/${local[1]}` : "";
}

const LEGACY_PAGES = {
  "index": "/",
  "browse": "/browse",
  "login": "/login",
  "register": "/register",
  "dashboard": "/dashboard",
  "report-lost": "/report/lost",
  "report-found": "/report/found",
  "my-reports": "/my-reports",
  "claims": "/claims",
  "notifications": "/notifications",
  "profile": "/profile",
  "about": "/about",
  "contact": "/contact",
  "admin": "/admin",
  "admin-reports": "/admin/reports",
  "admin-claims": "/admin/claims",
  "admin-users": "/admin/users",
  "admin-categories": "/admin/categories"
};

/**
 * "claims.html" -> "/claims", "item-details.html?id=abc" -> "/items/abc".
 * Returns "" for anything that is not a known same-site page.
 */
export function legacyLinkToRoute(link = "") {
  const m = String(link || "").match(/^\/?([a-z-]+)\.html(\?[A-Za-z0-9=&_-]*)?$/);
  if (!m) return "";
  const [, page, search = ""] = m;
  const params = new URLSearchParams(search);
  if (page === "item-details") {
    const id = params.get("id");
    return id ? `/items/${encodeURIComponent(id)}` : "/browse";
  }
  const path = LEGACY_PAGES[page];
  if (!path) return "";
  return search ? `${path}${search}` : path;
}

export const itemPath = (id) => `/items/${encodeURIComponent(id)}`;
