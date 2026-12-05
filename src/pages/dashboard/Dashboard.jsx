import { Link } from "react-router-dom";
import StatCard from "../../components/ui/StatCard";
import UserReportsTable from "../../components/reports/UserReportsTable";
import { useAuth } from "../../context/AuthContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { fetchUserStats } from "../../services/profile";
import { getUserReports } from "../../services/reports";

export default function Dashboard() {
  useDocumentTitle("Dashboard");
  const { user, profile } = useAuth();
  const { data: stats } = useLoader(() => fetchUserStats(user.uid), [user.uid]);
  const { data: reports, loading, error } = useLoader(() => getUserReports(user.uid), [user.uid], []);

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Welcome back, {profile.displayName || "Student"}!</h1>
          <p>Track your reported items, review ownership claims, and view updates.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/report/lost" className="btn btn-danger"><i className="fa-solid fa-plus" /> Report Lost</Link>
          <Link to="/report/found" className="btn btn-accent"><i className="fa-solid fa-plus" /> Report Found</Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="fa-solid fa-boxes-stacked" tone="primary" value={stats?.totalReports} label="Total Reports" />
        <StatCard icon="fa-solid fa-arrow-trend-down" tone="danger" value={stats?.lostCount} label="Lost Items" />
        <StatCard icon="fa-solid fa-hand-holding-hand" tone="success" value={stats?.foundCount} label="Found Items" />
        <StatCard icon="fa-solid fa-circle-check" tone="info" value={stats?.resolvedCount} label="Returned" />
        <StatCard icon="fa-solid fa-handshake" tone="warning" value={stats?.pendingClaims} label="Pending Claims" />
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">My Recent Activity</h3>
          <Link to="/my-reports" className="btn btn-outline btn-sm">Manage All Reports &rarr;</Link>
        </div>
        <UserReportsTable
          error={error}
          reports={reports.slice(0, 5)}
          loading={loading}
          emptyMessage={
            <>
              You haven't submitted any lost or found reports yet.
              <div style={{ marginTop: "1rem" }}>
                <Link to="/report/lost" className="btn btn-primary btn-sm">Report Lost Item</Link>
              </div>
            </>
          }
        />
      </div>
    </div>
  );
}
