import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { NotificationsProvider } from "./context/NotificationsContext";
import { AuthLayout, DashboardLayout, PublicLayout } from "./components/layout/Layouts";
import RequireAuth from "./components/routing/RequireAuth";
import LegacyRedirect from "./components/routing/LegacyRedirect";
import ScrollToTop from "./components/routing/ScrollToTop";
import { LoadingState } from "./components/ui/States";

import Home from "./pages/Home";
import Browse from "./pages/Browse";
import ItemDetails from "./pages/ItemDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportItem from "./pages/ReportItem";
import Dashboard from "./pages/dashboard/Dashboard";
import MyReports from "./pages/dashboard/MyReports";
import Claims from "./pages/dashboard/Claims";
import Notifications from "./pages/dashboard/Notifications";
import Profile from "./pages/dashboard/Profile";

// Staff pages are split into their own chunk; most visitors never load them
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminClaims = lazy(() => import("./pages/admin/AdminClaims"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminReturned = lazy(() => import("./pages/admin/AdminReturned"));

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <NotificationsProvider>
            <Suspense fallback={<LoadingState />}>
              <Routes>
                {/* Public */}
                <Route element={<PublicLayout />}>
                  <Route index element={<Home />} />
                  <Route path="browse" element={<Browse />} />
                  <Route path="items/:id" element={<ItemDetails />} />
                  <Route path="about" element={<About />} />
                  <Route path="contact" element={<Contact />} />
                </Route>

                <Route element={<AuthLayout />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                </Route>

                {/* Any signed-in user */}
                <Route element={<RequireAuth />}>
                  <Route element={<PublicLayout />}>
                    <Route path="report/lost" element={<ReportItem key="lost" type="lost" />} />
                    <Route path="report/found" element={<ReportItem key="found" type="found" />} />
                  </Route>
                  <Route element={<DashboardLayout variant="user" />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="my-reports" element={<MyReports />} />
                    <Route path="claims" element={<Claims />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="profile" element={<Profile />} />
                  </Route>
                </Route>

                {/* Moderators and admins */}
                <Route element={<RequireAuth role="staff" />}>
                  <Route element={<DashboardLayout variant="admin" />}>
                    <Route path="admin/reports" element={<AdminReports />} />
                  </Route>
                </Route>

                {/* Admins only */}
                <Route element={<RequireAuth role="admin" />}>
                  <Route element={<DashboardLayout variant="admin" />}>
                    <Route path="admin" element={<AdminOverview />} />
                    <Route path="admin/claims" element={<AdminClaims />} />
                    <Route path="admin/users" element={<AdminUsers />} />
                    <Route path="admin/categories" element={<AdminCategories />} />
                    <Route path="admin/returned" element={<AdminReturned />} />
                  </Route>
                </Route>

                {/* Old *.html bookmarks, then 404 */}
                <Route path="*" element={<LegacyRedirect />} />
              </Routes>
            </Suspense>
          </NotificationsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
