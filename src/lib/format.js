/** Convert a Firestore Timestamp, Date, ISO string or epoch number into a Date (or null). */
export function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") return new Date(value);
  return null;
}

export function toMillis(value) {
  const d = toDate(value);
  return d && !isNaN(d.getTime()) ? d.getTime() : 0;
}

export function formatDate(value) {
  if (!value) return "Date not provided";
  const date = toDate(value);
  if (!date || isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatRelativeTime(value) {
  const date = toDate(value);
  if (!date) return "";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return formatDate(date);
}

/** Today as YYYY-MM-DD in local time (used as default and max for incident dates). */
export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export const initial = (name, fallback = "U") => (name || fallback).charAt(0).toUpperCase();
