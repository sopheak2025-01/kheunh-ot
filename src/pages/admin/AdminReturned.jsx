import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import { TableMessageRow } from "../../components/ui/States";
import { TypeBadge } from "../../components/ui/Badges";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate, toMillis } from "../../lib/format";
import { itemPath } from "../../lib/links";
import { describeError } from "../../lib/firebaseErrors";
import { logAudit } from "../../services/admin";
import { getReturnedReports, purgeReport, setReportStatus } from "../../services/reports";

const DAY = 24 * 60 * 60 * 1000;
const RETENTION_OPTIONS = [30, 90, 180];

const returnedAt = (r) => r.resolvedAt || r.updatedAt || r.createdAt;
const daysSince = (r) => Math.floor((Date.now() - toMillis(returnedAt(r))) / DAY);

/**
 * Archive of items that went back to their owners. Returned items are hidden from Browse
 * but kept as history; admins can reopen one, delete one, or purge everything older than
 * a retention period (removing the private claim details too).
 */
export default function AdminReturned() {
  useDocumentTitle("Returned Items");
  const { user } = useAuth();
  const showToast = useToast();
  const { data: reports, loading, error, reload } = useLoader(getReturnedReports, [], []);
  const [retention, setRetention] = useState(90);
  const [toDelete, setToDelete] = useState(null);
  const [purging, setPurging] = useState(false);

  const expired = reports.filter(r => daysSince(r) >= retention);

  async function reopen(report) {
    try {
      await setReportStatus(report.id, "active");
      await logAudit(user, "REOPEN_REPORT", "report", report.id, "Moved back from Returned to Active");
      showToast(`"${report.itemName}" is active again.`, "success");
      reload();
    } catch (err) {
      showToast("Could not reopen: " + describeError(err), "danger");
    }
  }

  async function confirmDelete() {
    await purgeReport(toDelete);
    await logAudit(user, "PURGE_REPORT", "report", toDelete.id, "Deleted returned item and its claims");
    showToast("Returned item deleted.", "info");
    reload();
  }

  async function confirmPurge() {
    let done = 0;
    for (const report of expired) {
      await purgeReport(report);
      done++;
    }
    await logAudit(user, "PURGE_RETURNED", "report", "-", `Deleted ${done} returned items older than ${retention} days`);
    showToast(`Deleted ${done} returned item${done === 1 ? "" : "s"}.`, "info");
    reload();
  }

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Returned Items</h1>
          <p>Items that went back to their owners. They are hidden from the public board and kept here as history.</p>
        </div>
      </div>

      <div className="table-card" style={{ marginBottom: "1.5rem" }}>
        <div className="table-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h3 className="table-title">Clean up old records</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
              Deletes the report and its claims (which contain private identifying details). Photos stay in Cloudinary.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <label htmlFor="retention" style={{ fontSize: "0.85rem" }}>Older than</label>
            <select id="retention" className="form-control" style={{ width: "auto", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }} value={retention} onChange={(e) => setRetention(Number(e.target.value))}>
              {RETENTION_OPTIONS.map(d => <option key={d} value={d}>{d} days</option>)}
            </select>
            <button type="button" className="btn btn-danger btn-sm" disabled={loading || expired.length === 0} onClick={() => setPurging(true)}>
              <i className="fa-solid fa-broom" /> Delete {expired.length}
            </button>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Archive ({reports.length})</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th><th>Type</th><th>Category</th><th>Reported By</th><th>Returned On</th><th>Age</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={7} loading />}
              {!loading && error && <TableMessageRow colSpan={7} error={error} />}
              {!loading && !error && reports.length === 0 && (
                <TableMessageRow colSpan={7}>No returned items yet. Items appear here once marked as returned.</TableMessageRow>
              )}
              {!loading && reports.map(r => (
                <tr key={r.id}>
                  <td><Link to={itemPath(r.id)}><strong>{r.itemName}</strong></Link></td>
                  <td><TypeBadge type={r.reportType} /></td>
                  <td>{r.category}</td>
                  <td>{r.userName || r.userEmail || "Anonymous"}</td>
                  <td>{formatDate(returnedAt(r))}</td>
                  <td>
                    <span className={`badge ${daysSince(r) >= retention ? "badge-lost" : "badge-approved"}`}>
                      {daysSince(r)} days
                    </span>
                  </td>
                  <td className="actions" style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => reopen(r)}>
                      <i className="fa-solid fa-rotate-left" /> Reopen
                    </button>{" "}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setToDelete(r)}>
                      <i className="fa-solid fa-trash" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toDelete && (
        <Modal title="Delete Returned Item" confirmText="Delete" confirmClass="btn-danger" onConfirm={confirmDelete} onClose={() => setToDelete(null)}>
          <p>Permanently delete <strong>{toDelete.itemName}</strong> and its ownership claims? This cannot be undone.</p>
        </Modal>
      )}

      {purging && (
        <Modal title="Clean Up Returned Items" confirmText={`Delete ${expired.length}`} confirmClass="btn-danger" onConfirm={confirmPurge} onClose={() => setPurging(false)}>
          <p>Permanently delete <strong>{expired.length}</strong> returned item{expired.length === 1 ? "" : "s"} older than {retention} days, including their ownership claims? This cannot be undone.</p>
        </Modal>
      )}
    </div>
  );
}
