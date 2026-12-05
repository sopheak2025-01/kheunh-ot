import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Full-screen photo viewer. Closes with the × button, the Escape key, or a click outside the photo.
 */
export default function ImageLightbox({ src, alt = "", onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden"; // stop the page scrolling behind the viewer
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt ? `Photo: ${alt}` : "Photo preview"}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="lightbox-toolbar">
        <a className="lightbox-btn" href={src} target="_blank" rel="noopener noreferrer" title="Open original in new tab">
          <i className="fa-solid fa-up-right-from-square" />
        </a>
        <button ref={closeRef} type="button" className="lightbox-btn" onClick={onClose} aria-label="Close preview" title="Close (Esc)">
          <i className="fa-solid fa-xmark" />
        </button>
      </div>
      <img className="lightbox-img" src={src} alt={alt} />
      {alt && <p className="lightbox-caption">{alt}</p>}
    </div>,
    document.body
  );
}
