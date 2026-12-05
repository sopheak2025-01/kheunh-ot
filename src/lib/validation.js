export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
}

export function validatePassword(password) {
  return typeof password === "string" && password.length >= 8;
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export function validateImageFile(file, maxSizeMB = 5) {
  if (!file) return { valid: true };
  const name = (file.name || "").toLowerCase();
  const isImage = IMAGE_TYPES.includes(file.type) ||
    (!file.type && IMAGE_EXTENSIONS.some(ext => name.endsWith(ext)));
  if (!isImage) {
    return { valid: false, error: "Please upload a valid image file (JPG, PNG, or WebP)." };
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return { valid: false, error: `Image size must be smaller than ${maxSizeMB} MB. (Selected file is ${mb} MB)` };
  }
  return { valid: true };
}
