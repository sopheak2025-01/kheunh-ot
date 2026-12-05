import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { isAdmin, isStaff } from "../../services/auth";
import { ErrorState, LoadingState } from "../ui/States";

const ROLE_CHECKS = {
  any: () => true,
  staff: isStaff,
  admin: isAdmin
};

/**
 * Route guard. Wrap protected routes:
 *   <Route element={<RequireAuth role="admin" />}> ... </Route>
 * UI convenience only; firestore.rules is what actually enforces access.
 */
export default function RequireAuth({ role = "any" }) {
  const { user, profile, profileError, loading, suspended, reloadProfile } = useAuth();
  const location = useLocation();
  const showToast = useToast();
  const allowed = !!user && !!profile && ROLE_CHECKS[role](profile);
  const denied = !!user && !!profile && !allowed;

  useEffect(() => {
    if (denied) showToast("Access denied. You do not have permission to open this page.", "danger");
  }, [denied, showToast]);

  if (loading) return <LoadingState message="Checking your session..." />;
  if (!user) {
    const to = suspended ? "/login?suspended=1" : "/login";
    return <Navigate to={to} replace state={{ from: location }} />;
  }
  if (!profile) {
    return profileError
      ? <main className="page-wrapper"><ErrorState error={profileError} title="Could not load your profile" onRetry={reloadProfile} /></main>
      : <LoadingState message="Loading your profile..." />;
  }
  if (denied) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
