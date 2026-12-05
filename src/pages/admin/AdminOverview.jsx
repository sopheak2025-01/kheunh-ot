import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import { BusyButton } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { describeError } from "../../lib/firebaseErrors";
import { countSampleReports, loadSampleReports, removeSampleReports } from "../../services/sampleData";
import StatCard from "../../components/ui/StatCard";
import { ReportStatusBadge } from "../../components/ui/Badges";
import { TableMessageRow } from "../../components/ui/States";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { itemPath } from "../../lib/links";
import { getAdminPlatformStats } from "../../services/admin";
import { getAllReports } from "../../services/reports";

/** Load or remove the 20 test reports (2 per category, real photos). */
function SampleDataCard({ onChange }) {
  const { user } = useAuth();
  const showToast = useToast();
  const { data: count, reload } = useLoader(countSampleReports, [], 0);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  async function load() {
    setBusy(true);
    try {
      const n = await loadSampleReports(user);
      showToast(`Loaded ${n} sample reports.`, "success");
      reload();
      onChange();
    } catch (err) {
      showToast("Could not load sample data: " + describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const n = await removeSampleReports();
    showToast(`Removed ${n} sample reports.`, "info");
    reload();
    onChange();
  }

  return (
    <div className="table-card" style={{ marginBottom: "1.5rem" }}>
      <div className="table-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h3 className="table-title"><i className="fa-solid fa-flask" /> Test Data</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
            20 sample reports (one lost and one found per category) with real photos. Currently loaded: <strong>{count ?? 0}</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <BusyButton className="btn btn-primary btn-sm" busy={busy} busyText="Loading..." onClick={load} disabled={count > 0}>
            <i className="fa-solid fa-download" /> Load Sample Data
          </BusyButton>
          <button type="button" className="btn btn-outline btn-sm" disabled={!count} onClick={() => setConfirmRemove(true)}>
            <i className="fa-solid fa-trash" /> Remove Sample Data
          </button>
        </div>
      </div>
      {confirmRemove && (
        <Modal title="Remove Sample Data" confirmText="Remove" confirmClass="btn-danger" onConfirm={remove} onClose={() => setConfirmRemove(false)}>
          <p>Delete all {count} sample reports and any claims made on them? Real reports are not affected.</p>
        </Modal>
      )}
    </div>
  );
}

export default function AdminOverview() {
  useDocumentTitle("Admin Console");
  const { data: stats, reload: reloadStats } = useLoader(getAdminPlatformStats, []);
  // Staff see every report, including pending/hidden ones awaiting moderation
  const { data: recent, loading, error, reload: reloadRecent } = useLoader(() => getAllReports(6), [], []);

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>KHEUNH-OT Administration Console</h1>
          <p>University staff control panel for content moderation, claims approval, and user roles.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/admin/claims" className="btn btn-primary btn-sm"><i className="fa-solid fa-handshake" /> Review Claims</Link>
          <Link to="/admin/reports" className="btn btn-outline btn-sm"><i className="fa-solid fa-list-check" /> Moderate Posts</Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="fa-solid fa-users" tone="primary" value={stats?.totalUsers} label="Registered Users" />
        <StatCard icon="fa-solid fa-arrow-trend-down" tone="danger" value={stats?.lostCount} label="Lost Reports" />
        <StatCard icon="fa-solid fa-hand-holding-hand" tone="success" value={stats?.foundCount} label="Found Reports" />
        <StatCard icon="fa-solid fa-handshake" tone="warning" value={stats?.pendingClaims} label="Pending Claims" />
      </div>

      <SampleDataCard onChange={() => { reloadStats(); reloadRecent(); }} />

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Recent Campus Reports</h3>
          <Link to="/admin/reports" className="btn btn-outline btn-sm">Full Management Table &rarr;</Link>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th><th>Type</th><th>Reporter</th><th>Location</th><th>Status</th><th>Moderation</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={7} loading />}
              {!loading && error && <TableMessageRow colSpan={7} error={error} />}
              {!loading && !error && recent.length === 0 && <TableMessageRow colSpan={7}>No reports logged yet.</TableMessageRow>}
              {!loading && recent.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.itemName}</strong></td>
                  <td><span className={`badge ${r.reportType === "lost" ? "badge-lost" : "badge-found"}`}>{String(r.reportType).toUpperCase()}</span></td>
                  <td>{r.userName || r.userEmail || "Anonymous"}</td>
                  <td>{r.location}</td>
                  <td><ReportStatusBadge status={r.status} /></td>
                  <td><span className="badge badge-admin">{r.moderationStatus || "approved"}</span></td>
                  <td className="actions"><Link to={itemPath(r.id)} className="btn btn-outline btn-sm">Inspect</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
