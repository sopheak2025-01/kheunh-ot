import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import Avatar from "../ui/Avatar";
import { RoleBadge } from "../ui/Badges";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationsContext";
import { useLogout } from "../../hooks/useLogout";
import { isAdmin, isStaff } from "../../services/auth";

const NAV_LINKS = [
  { to: "/", icon: "fa-solid fa-house", label: "Home", end: true },
  { to: "/browse", icon: "fa-solid fa-compass", label: "Browse Items" },
  { to: "/report/lost", icon: "fa-solid fa-circle-question", label: "Report Lost" },
  { to: "/report/found", icon: "fa-solid fa-hand-holding-hand", label: "Report Found" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" }
];

// Drop focus after picking an item so the focus-opened menu closes
const blurActive = () => document.activeElement?.blur();

/** Compact avatar; the details card opens on hover (or tap/keyboard focus). */
function UserMenu({ profile, email, onLogout }) {
  const name = profile.displayName || "Campus Member";
  return (
    <div className="user-menu">
      <button type="button" className="user-avatar-btn" aria-label={`Account: ${name}`} aria-haspopup="true">
        <Avatar name={profile.displayName} photoURL={profile.photoURL} size={40} />
      </button>
      <div className="user-menu-card" role="menu">
        <div className="user-menu-head">
          <Avatar name={profile.displayName} photoURL={profile.photoURL} size={46} />
          <div style={{ minWidth: 0 }}>
            <strong className="user-menu-name">{name}</strong>
            <small className="user-menu-email">{email}</small>
            <RoleBadge role={profile.role} />
          </div>
        </div>
        <Link to="/dashboard" className="user-menu-item" role="menuitem" onClick={blurActive}><i className="fa-solid fa-gauge" /> Dashboard</Link>
        <Link to="/my-reports" className="user-menu-item" role="menuitem" onClick={blurActive}><i className="fa-solid fa-list" /> My Reports</Link>
        <Link to="/claims" className="user-menu-item" role="menuitem" onClick={blurActive}><i className="fa-solid fa-handshake" /> My Claims</Link>
        <Link to="/profile" className="user-menu-item" role="menuitem" onClick={blurActive}><i className="fa-regular fa-user" /> Profile Settings</Link>
        <button type="button" className="user-menu-item user-menu-logout" role="menuitem" onClick={() => { blurActive(); onLogout(); }}>
          <i className="fa-solid fa-arrow-right-from-bracket" /> Log Out
        </button>
      </div>
    </div>
  );
}

function AccountActions() {
  const { user, profile, loading } = useAuth();
  const { unreadCount } = useNotifications();
  const logout = useLogout();

  if (loading) return null;

  if (!user || !profile) {
    return (
      <>
        <Link to="/login" className="btn btn-outline">Log in</Link>
        <Link to="/register" className="btn btn-primary">Sign up</Link>
      </>
    );
  }

  return (
    <>
      <Link to="/notifications" className="btn btn-outline btn-icon" title="Notifications" style={{ position: "relative" }}>
        <i className="fa-regular fa-bell" />
        {unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} unread`}
            style={{ position: "absolute", top: -4, right: -4, width: 10, height: 10, borderRadius: "50%", background: "var(--danger)" }}
          />
        )}
      </Link>
      {isStaff(profile) && (
        <Link to={isAdmin(profile) ? "/admin" : "/admin/reports"} className="btn btn-primary btn-sm" title={isAdmin(profile) ? "Admin Console" : "Moderation"}>
          <i className="fa-solid fa-shield-halved" /> <span className="btn-label">{isAdmin(profile) ? "Admin" : "Moderate"}</span>
        </Link>
      )}
      <UserMenu profile={profile} email={user.email} onLogout={logout} />
    </>
  );
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile drawer after navigating
  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-container">
        <BrandLogo />
        <nav className={`main-nav${menuOpen ? " active" : ""}`}>
          {NAV_LINKS.map(link => (
            <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">
              {link.icon && <i className={link.icon} />}<span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions"><AccountActions /></div>
        <button className="mobile-nav-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(o => !o)}>
          <i className="fa-solid fa-bars" />
        </button>
      </div>
    </header>
  );
}
