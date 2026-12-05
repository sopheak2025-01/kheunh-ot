import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import { TableMessageRow } from "../../components/ui/States";
import { ReportStatusBadge } from "../../components/ui/Badges";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate } from "../../lib/format";
import { itemPath } from "../../lib/links";
import { updateReportModeration } from "../../services/admin";
import { getAllReports, deleteReport, MODERATION_STATUS } from "../../services/reports";
import { isAdmin } from "../../services/auth";
import { describeError } from "../../lib/firebaseErrors";

export default function AdminReports() {
  useDocumentTitle("Reports Moderation");
  const { user, profile } = useAuth();
  const showToast = useToast();
  const { data: reports, loading, error, reload } = useLoader(getAllReports, [], []);
  const [filter, setFilter] = useState("all");
  const [toDelete, setToDelete] = useState(null);

  const visible = reports.filter(r => filter === "all" || (r.moderationStatus || "approved") === filter);

  async function moderate(report, status, message, tone) {
    try {
      await updateReportModeration(user, report.id, status);
      showToast(message, tone);
      reload();
    } catch (err) {
      showToast("Could not update report: " + describeError(err), "danger");
    }
  }

  async function confirmDelete() {
    await deleteReport(toDelete.id, toDelete.imagePath);
    showToast("Report deleted permanently.", "danger");
    reload();
  }

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Campus Reports Moderation</h1>
          <p>Review, approve, hide, or delete community posts.</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">All Reports</h3>
          <select className="form-control" aria-label="Moderation filter" style={{ width: "auto", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Moderation Status</option>
            {MODERATION_STATUS.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Title</th><th>Type</th><th>Category</th><th>Reporter</th><th>Date</th><th>Moderation</th><th>Item Status</th>
                <th style={{ textAlign: "right" }}>Moderate</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={8} loading />}
              {!loading && error && <TableMessageRow colSpan={8} error={error} />}
              {!loading && !error && visible.length === 0 && <TableMessageRow colSpan={8}>No reports match this filter.</TableMessageRow>}
              {!loading && visible.map(r => (
                <tr key={r.id}>
                  <td><Link to={itemPath(r.id)} style={{ fontWeight: 700 }}>{r.itemName}</Link></td>
                  <td><span className={`badge ${r.reportType === "lost" ? "badge-lost" : "badge-found"}`}>{r.reportType}</span></td>
                  <td>{r.category}</td>
                  <td>{r.userName || r.userEmail || "Student"}</td>
                  <td>{formatDate(r.incidentDate || r.createdAt)}</td>
                  <td><span className="badge badge-admin">{r.moderationStatus || "approved"}</span></td>
                  <td><ReportStatusBadge status={r.status} /></td>
                  <td className="actions">
                    <div className="action-btn-group">
                      <button type="button" className="btn btn-outline btn-sm" title="Approve" onClick={() => moderate(r, "approved", "Report approved.", "success")}>
                        <i className="fa-solid fa-check" style={{ color: "var(--success)" }} />
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" title="Hide" onClick={() => moderate(r, "hidden", "Report hidden from public browse.", "info")}>
                        <i className="fa-solid fa-eye-slash" style={{ color: "var(--warning)" }} />
                      </button>
                      {/* firestore.rules only lets authors and admins delete reports */}
                      {isAdmin(profile) && (
                        <button type="button" className="btn btn-danger btn-sm" title="Delete" onClick={() => setToDelete(r)}>
                          <i className="fa-solid fa-trash" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toDelete && (
        <Modal title="Permanent Removal" confirmText="Delete" confirmClass="btn-danger" onConfirm={confirmDelete} onClose={() => setToDelete(null)}>
          <p>Permanently remove <strong>{toDelete.itemName}</strong> and its photo?</p>
        </Modal>
      )}
    </div>
  );
}
