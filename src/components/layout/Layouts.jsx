import { Outlet } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import BrandLogo from "./BrandLogo";
import Sidebar from "./Sidebar";
import BackButton from "../ui/BackButton";

/** Public pages: header, content, footer. */
export function PublicLayout() {
  return (
    <>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </>
  );
}

/** Login / register: brand only, centred card. */
export function AuthLayout() {
  return (
    <div style={{ backgroundColor: "var(--bg-alt)", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <header className="auth-header">
        <BackButton fallback="/" className="auth-back" />
        <BrandLogo style={{ justifyContent: "center" }} />
      </header>
      <main style={{ flex: 1, display: "grid", placeItems: "center", padding: "1.5rem" }}>
        <Outlet />
      </main>
    </div>
  );
}

/** Signed-in area: header plus the student or admin sidebar. */
export function DashboardLayout({ variant = "user" }) {
  return (
    <>
      <SiteHeader />
      <div className="dashboard-layout">
        <Sidebar variant={variant} />
        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </>
  );
}
