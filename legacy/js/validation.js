/**
 * CampusFind - Form Validation Module
 */

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

export function validatePassword(password) {
  return typeof password === "string" && password.length >= 8;
}

export function validateImageFile(file, maxSizeMB = 5) {
  if (!file) return { valid: true };
  const validExtensions = [".jpg", ".jpeg", ".png", ".webp"];
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const fileName = (file.name || "").toLowerCase();
  const hasValidExt = validExtensions.some(ext => fileName.endsWith(ext));
  const isImageType = allowedTypes.includes(file.type) || (!file.type && hasValidExt);

  if (!isImageType) {
    return {
      valid: false,
      error: "Please upload a valid image file (JPG, PNG, or WebP)."
    };
  }
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `Image size must be smaller than ${maxSizeMB} MB. (Selected file is ${(file.size / (1024 * 1024)).toFixed(1)} MB)`
    };
  }
  return { valid: true };
}

export function showFieldError(inputElement, errorMessage) {
  if (!inputElement) return;
  inputElement.classList.add("is-invalid");
  
  let feedback = inputElement.parentElement.querySelector(".invalid-feedback");
  if (!feedback) {
    feedback = document.createElement("div");
    feedback.className = "invalid-feedback";
    inputElement.parentElement.appendChild(feedback);
  }
  feedback.textContent = errorMessage;
}

export function clearFieldError(inputElement) {
  if (!inputElement) return;
  inputElement.classList.remove("is-invalid");
  const feedback = inputElement.parentElement.querySelector(".invalid-feedback");
  if (feedback) feedback.textContent = "";
}

export function clearAllErrors(formElement) {
  if (!formElement) return;
  formElement.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
  formElement.querySelectorAll(".invalid-feedback").forEach(el => el.textContent = "");
}
