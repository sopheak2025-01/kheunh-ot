import { describeError } from "../../lib/firebaseErrors";

export function Spinner({ light = false }) {
  return <div className={`spinner${light ? " spinner-light" : ""}`} />;
}

export function LoadingState({ message = "Loading..." }) {
  return (
    <div className="loading-state">
      <Spinner />
      <p>{message}</p>
    </div>
  );
}

export function EmptyState({ icon = "fa-solid fa-box-open", title, children, style }) {
  return (
    <div className="empty-state" style={style}>
      <i className={`${icon} empty-state-icon`} />
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}

/** Shown in place of content when a load fails. */
export function ErrorState({ error, title = "Could not load data", onRetry, style }) {
  return (
    <EmptyState icon="fa-solid fa-triangle-exclamation" title={title} style={style}>
      <p>{describeError(error)}</p>
      {onRetry && <button type="button" className="btn btn-outline" onClick={onRetry}>Try Again</button>}
    </EmptyState>
  );
}

/** Full-width row for table loading / error / empty messages. Pass `error` to show it instead of children. */
export function TableMessageRow({ colSpan, loading = false, error = null, children }) {
  return (
    <tr>
      <td colSpan={colSpan} style={{ textAlign: "center", padding: "2.5rem", color: error ? "var(--danger)" : "var(--text-muted)" }}>
        {loading
          ? <Spinner />
          : error
            ? <><i className="fa-solid fa-triangle-exclamation" /> {describeError(error)}</>
            : children}
      </td>
    </tr>
  );
}

/** Button that shows a spinner and disables itself while `busy`. */
export function BusyButton({ busy, busyText, children, className = "btn btn-primary", ...props }) {
  return (
    <button className={className} {...props} disabled={busy || props.disabled}>
      {busy ? <><Spinner light /> {busyText}</> : children}
    </button>
  );
}
