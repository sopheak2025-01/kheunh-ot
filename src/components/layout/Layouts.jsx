import { Outlet } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import BrandLogo from "./BrandLogo";
import Sidebar from "./Sidebar";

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
      <header style={{ padding: "1.5rem", textAlign: "center" }}>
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
