/**
 * Report photos, stored in Cloudinary (free plan, no card needed).
 *
 * Uploads go straight from the browser using an *unsigned upload preset*. The preset decides
 * what is accepted (formats, size, folder), so no secret key ever reaches the website.
 * Settings come from .env: VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.
 */
import { auth } from "../lib/firebase";
import { compressImage } from "../lib/image";

const CLOUD_NAME = String(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "").trim();
const UPLOAD_PRESET = String(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "").trim();
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export const isPhotoServiceConfigured = () => Boolean(CLOUD_NAME && UPLOAD_PRESET);

function photoError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

/** Compress and upload a photo. Returns { imageURL, imagePath } ("" for both when no file). */
export const uploadReportPhoto = (file) => uploadImage(file, "report");

/** Profile pictures are small, so they are shrunk harder before upload. */
export const uploadProfilePhoto = (file) => uploadImage(file, "avatar", 512);

async function uploadImage(file, kind, maxSide = 1280) {
  if (!file) return { imageURL: "", imagePath: "" };
  if (!isPhotoServiceConfigured()) {
    throw photoError("photos/not-configured", "Photo uploads are not set up yet.");
  }
  const user = auth.currentUser;
  if (!user) throw photoError("photos/unauthenticated", "Please log in again to upload photos.");

  const ready = await compressImage(file, maxSide, maxSide);
  if (!ALLOWED_TYPES.includes(ready.type)) throw photoError("photos/bad-type", "Only JPEG, PNG or WebP photos are allowed.");
  if (ready.size > MAX_BYTES) throw photoError("photos/too-large", "Photo must be smaller than 5 MB.");

  const form = new FormData();
  form.append("file", ready);
  form.append("upload_preset", UPLOAD_PRESET);
  // Tags let an admin find a user's photos in the Cloudinary Media Library
  form.append("tags", `campusfind,${kind},user_${user.uid}`);

  let res;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/image/upload`, {
      method: "POST",
      body: form
    });
  } catch {
    throw photoError("photos/network", "Could not reach the photo service. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    const reason = data?.error?.message || `HTTP ${res.status}`;
    throw photoError("photos/upload-failed", `Photo upload failed: ${reason}`);
  }
  return { imageURL: data.secure_url, imagePath: data.public_id };
}

/**
 * Deleting from Cloudinary needs the API secret, which must never be in a website,
 * so photos are left in place when a report is deleted. Remove them from the
 * Cloudinary Media Library if needed (search by the "campusfind" tag).
 */
export async function deleteReportPhoto() {}
