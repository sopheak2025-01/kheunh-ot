import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import UserReportsTable from "../../components/reports/UserReportsTable";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { itemPath } from "../../lib/links";
import { getUserReports, setReportStatus, deleteReport } from "../../services/reports";
import { describeError } from "../../lib/firebaseErrors";

const FILTERS = {
  all: () => true,
  lost: r => r.reportType === "lost",
  found: r => r.reportType === "found",
  claimed: r => r.status === "claimed",
  resolved: r => r.status === "resolved"
};

export default function MyReports() {
  useDocumentTitle("My Reports");
  const { user } = useAuth();
  const showToast = useToast();
  const { data: reports, loading, error, reload } = useLoader(() => getUserReports(user.uid), [user.uid], []);
  const [filter, setFilter] = useState("all");
  const [toDelete, setToDelete] = useState(null);

  async function toggleStatus(report) {
    const newStatus = report.status === "resolved" ? "active" : "resolved";
    try {
      await setReportStatus(report.id, newStatus);
      showToast(`Report status updated to ${newStatus}.`, "success");
      reload();
    } catch (err) {
      showToast("Could not update report: " + describeError(err), "danger");
    }
  }

  async function confirmDelete() {
    await deleteReport(toDelete.id, toDelete.imagePath);
    showToast("Report deleted successfully.", "info");
    reload();
  }

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Manage My Reports</h1>
          <p>Review and update all lost and found reports submitted by your account.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/report/lost" className="btn btn-danger btn-sm"><i className="fa-solid fa-plus" /> Lost</Link>
          <Link to="/report/found" className="btn btn-accent btn-sm"><i className="fa-solid fa-plus" /> Found</Link>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">My Reports History</h3>
          <select className="form-control" aria-label="Filter reports" style={{ width: "auto", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Reports</option>
            <option value="lost">Lost Only</option>
            <option value="found">Found Only</option>
            <option value="claimed">Owner Verified</option>
            <option value="resolved">Returned</option>
          </select>
        </div>

        <UserReportsTable
          error={error}
          reports={reports.filter(FILTERS[filter])}
          loading={loading}
          emptyMessage="No reports found matching this filter."
          actionsLabel="Actions"
          renderActions={(r) => (
            <div className="action-btn-group">
              <Link to={itemPath(r.id)} className="btn btn-outline btn-sm">View</Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleStatus(r)}>
                {r.status === "resolved" ? "Reopen" : "Mark Returned"}
              </button>
              <button type="button" className="btn btn-danger btn-sm" aria-label="Delete" onClick={() => setToDelete(r)}>
                <i className="fa-solid fa-trash" />
              </button>
            </div>
          )}
        />
      </div>

      {toDelete && (
        <Modal title="Delete Report" confirmText="Delete" confirmClass="btn-danger" onConfirm={confirmDelete} onClose={() => setToDelete(null)}>
          <p>Are you sure you want to delete <strong>{toDelete.itemName}</strong>? This cannot be undone.</p>
        </Modal>
      )}
    </div>
  );
}
