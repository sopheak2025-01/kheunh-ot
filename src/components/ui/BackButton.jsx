import { useLocation, useNavigate } from "react-router-dom";

/**
 * Large, clearly labelled in-app Back button.
 * Goes to the previous page in the app when there is one; if the page was opened directly
 * (shared link, new tab), it goes to `fallback` instead of leaving the site.
 */
export default function BackButton({ fallback = "/", label = "Back", className = "", style }) {
  const navigate = useNavigate();
  const location = useLocation();
  // React Router gives the very first page of a visit the key "default"
  const hasAppHistory = location.key !== "default";

  return (
    <button
      type="button"
      className={`back-button ${className}`}
      style={style}
      onClick={() => (hasAppHistory ? navigate(-1) : navigate(fallback))}
    >
      <span className="back-button-icon" aria-hidden="true"><i className="fa-solid fa-arrow-left" /></span>
      <span>{label}</span>
    </button>
  );
}
