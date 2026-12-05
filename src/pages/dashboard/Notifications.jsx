import { useNavigate } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationsContext";
import { useToast } from "../../context/ToastContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatRelativeTime } from "../../lib/format";
import { legacyLinkToRoute } from "../../lib/links";
import { markNotificationAsRead, markAllNotificationsAsRead } from "../../services/notifications";
import { describeError } from "../../lib/firebaseErrors";

function NotificationItem({ notification: n, onOpen }) {
  const route = legacyLinkToRoute(n.linkUrl);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(n, route)}
      onKeyDown={(e) => { if (e.key === "Enter") onOpen(n, route); }}
      style={{
        background: n.isRead ? "#ffffff" : "#f0f7ff",
        border: `1px solid ${n.isRead ? "var(--border)" : "#bfdbfe"}`,
        borderRadius: "var(--radius-md)",
        padding: "1.25rem",
        display: "flex",
        gap: "1rem",
        alignItems: "flex-start",
        cursor: "pointer",
        transition: "var(--transition)"
      }}
    >
      <div style={{ width: 36, height: 36, borderRadius: "50%", background: n.isRead ? "var(--bg-alt)" : "var(--primary-light)", color: n.isRead ? "var(--text-muted)" : "var(--primary)", display: "grid", placeItems: "center", fontSize: "1rem", flexShrink: 0 }}>
        <i className="fa-solid fa-bell" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.25rem" }}>
          <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-main)" }}>{n.title}</h4>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{formatRelativeTime(n.createdAt)}</span>
        </div>
        <p style={{ fontSize: "0.9rem", color: "var(--text-sub)", marginBottom: "0.4rem", lineHeight: 1.5 }}>{n.message}</p>
        {route && <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--secondary)" }}>Open related page &rarr;</span>}
      </div>
    </div>
  );
}

export default function Notifications() {
  useDocumentTitle("Notifications");
  const { user } = useAuth();
  const { notifications, loading, error } = useNotifications();
  const showToast = useToast();
  const navigate = useNavigate();

  async function markAll() {
    try {
      await markAllNotificationsAsRead(user.uid);
      showToast("All notifications marked as read.", "info");
    } catch (err) {
      showToast("Could not update notifications: " + describeError(err), "danger");
    }
  }

  async function open(n, route) {
    if (!n.isRead) await markNotificationAsRead(n.id).catch(console.warn);
    if (route) navigate(route);
  }

  return (
    <div className="dashboard-container" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Notifications</h1>
          <p>Important updates on your reports, ownership claims, and staff approvals.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={markAll}>
          <i className="fa-solid fa-check-double" /> Mark All as Read
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {loading && <LoadingState message="Listening for notification events..." />}
        {!loading && error && <ErrorState error={error} title="Could not load notifications" />}
        {!loading && !error && notifications.length === 0 && (
          <EmptyState icon="fa-regular fa-bell-slash" title="No Notifications">
            <p>You have no messages or claim updates at this time.</p>
          </EmptyState>
        )}
        {!loading && notifications.map(n => <NotificationItem key={n.id} notification={n} onOpen={open} />)}
      </div>
    </div>
  );
}
