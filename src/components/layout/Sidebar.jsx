import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLogout } from "../../hooks/useLogout";
import { isAdmin } from "../../services/auth";
import { initial } from "../../lib/format";
import { useLoader } from "../../hooks/useLoader";
import { countClaimsAwaitingReview } from "../../services/claims";

const ADMIN_COLOR = "#9333ea";

const USER_SECTIONS = (profile) => [
  {
    title: "Menu",
    links: [
      ["/dashboard", "fa-solid fa-gauge-high", "Dashboard"],
      ["/my-reports", "fa-solid fa-folder-open", "My Reports"],
      ["/claims", "fa-solid fa-handshake", "Ownership Claims"],
      ["/notifications", "fa-regular fa-bell", "Notifications"],
      ["/profile", "fa-regular fa-user", "Profile Settings"]
    ]
  },
  {
    title: "Actions",
    links: [
      ["/report/lost", "fa-solid fa-arrow-trend-down", "Report Lost Item"],
      ["/report/found", "fa-solid fa-hand-holding-hand", "Report Found Item"],
      ["/browse", "fa-solid fa-compass", "Browse Board"]
    ]
  },
  ...(isAdmin(profile)
    ? [{ title: "Administration", color: ADMIN_COLOR, links: [["/admin", "fa-solid fa-shield-halved", "Admin Console"]] }]
    : [])
];

// Moderators may only open report moderation; everything else is admin-only.
const ADMIN_SECTIONS = (profile) => [
  {
    title: "Admin Management",
    links: isAdmin(profile)
      ? [
          ["/admin", "fa-solid fa-chart-pie", "Platform Overview"],
          ["/admin/reports", "fa-solid fa-list-check", "Manage Reports"],
          ["/admin/claims", "fa-solid fa-handshake", "Review Claims"],
          ["/admin/returned", "fa-solid fa-box-archive", "Claimed & Returned"],
          ["/admin/users", "fa-solid fa-users-gear", "User Accounts"],
          ["/admin/categories", "fa-solid fa-tags", "Item Categories"]
        ]
      : [["/admin/reports", "fa-solid fa-list-check", "Manage Reports"]]
  },
  {
    title: "Quick Portals",
    links: [
      ["/dashboard", "fa-solid fa-user", "Student Dashboard"],
      ["/browse", "fa-solid fa-compass", "Public Board"]
    ]
  }
];

const ROLE_LABEL = { admin: "Administrator", moderator: "Moderator", student: "Student" };

export default function Sidebar({ variant = "user" }) {
  const { profile } = useAuth();
  const logout = useLogout();
  const adminView = variant === "admin";
  const sections = adminView ? ADMIN_SECTIONS(profile) : USER_SECTIONS(profile);
  const name = profile?.displayName || (adminView ? "Admin Staff" : "Student");
  const { pathname } = useLocation();

  // Admins see how many claims are waiting; refreshed whenever they change page
  const { data: waitingClaims } = useLoader(
    () => (isAdmin(profile) ? countClaimsAwaitingReview().catch(() => 0) : 0),
    [profile?.role, pathname],
    0
  );
  const badgeFor = (to) => (waitingClaims > 0 && (to === "/admin/claims" || (!adminView && to === "/admin")) ? waitingClaims : 0);

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-user">
        <div className="sidebar-avatar" style={adminView ? { background: ADMIN_COLOR } : undefined}>
          {initial(profile?.displayName, adminView ? "A" : "U")}
        </div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{name}</div>
          <div className="sidebar-user-role" style={adminView ? { color: ADMIN_COLOR } : undefined}>
            {ROLE_LABEL[profile?.role] || "Student"}
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map(section => (
          <div key={section.title}>
            <span className="sidebar-section-title">{section.title}</span>
            {section.links.map(([to, icon, label]) => (
              <NavLink
                key={to}
                to={to}
                end
                className="sidebar-link"
                style={section.color ? { color: section.color } : undefined}
              >
                <i className={icon} style={section.color ? { color: section.color } : undefined} /> {label}
                {badgeFor(to) > 0 && <span className="sidebar-badge" title="Claims waiting for review">{badgeFor(to)}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button type="button" onClick={logout} className="btn btn-outline btn-sm" style={{ width: "100%" }}>
          <i className="fa-solid fa-arrow-right-from-bracket" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
