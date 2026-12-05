import { createContext, useCallback, useContext, useEffect, useState } from "react";

const ToastContext = createContext(() => {});

const ICONS = {
  success: "fa-circle-check",
  danger: "fa-triangle-exclamation",
  warning: "fa-triangle-exclamation",
  info: "fa-circle-info"
};

const VISIBLE_MS = 3500;
const FADE_MS = 300;

function Toast({ toast, onRemove }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = requestAnimationFrame(() => setShown(true));
    const hide = setTimeout(() => setShown(false), VISIBLE_MS);
    const remove = setTimeout(() => onRemove(toast.id), VISIBLE_MS + FADE_MS);
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, [toast.id, onRemove]);

  return (
    <div className={`toast toast-${toast.type}${shown ? " show" : ""}`} role="status">
      <i className={`fa-solid ${ICONS[toast.type] || ICONS.info}`} />
      <span>{toast.message}</span>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    setToasts(list => [...list, { id: crypto.randomUUID(), message, type }]);
  }, []);

  const remove = useCallback((id) => setToasts(list => list.filter(t => t.id !== id)), []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div id="toast-container">
        {toasts.map(t => <Toast key={t.id} toast={t} onRemove={remove} />)}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns showToast(message, "success" | "danger" | "warning" | "info"). */
export const useToast = () => useContext(ToastContext);
