import { safeImageURL } from "../../lib/links";

const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join("") || "?";

/** Round profile picture; falls back to the person's initials. */
export default function Avatar({ name, photoURL, size = 40, className = "" }) {
  const src = safeImageURL(photoURL, "avatar");
  return (
    <span
      className={`avatar ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" /> : initials(name)}
    </span>
  );
}
