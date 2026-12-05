import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { describeError } from "../../lib/firebaseErrors";

/**
 * Confirm-style dialog using the existing .modal-* styles.
 * onConfirm may be async; return `false` from it to keep the dialog open (e.g. failed validation).
 * If it throws, the error is shown as a toast and the dialog stays open.
 */
export default function Modal({
  title,
  children,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmClass = "btn-primary",
  onConfirm,
  onClose
}) {
  const showToast = useToast();
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
    };
  }, [busy, onClose]);

  async function handleConfirm() {
    if (!onConfirm) return onClose();
    setBusy(true);
    try {
      const result = await onConfirm();
      if (result !== false) onClose();
    } catch (err) {
      console.error(err);
      showToast(describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`modal-overlay${visible ? " active" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button type="button" className="modal-close" aria-label="Close" onClick={onClose} disabled={busy}>&times;</button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>{cancelText}</button>
          <button type="button" className={`btn ${confirmClass}`} onClick={handleConfirm} disabled={busy}>
            {busy ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
