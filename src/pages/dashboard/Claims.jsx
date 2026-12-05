import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import { ClaimStatusBadge } from "../../components/ui/Badges";
import { TableMessageRow } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate } from "../../lib/format";
import { itemPath } from "../../lib/links";
import { getUserClaims, getAllClaims, withdrawClaim, CLAIM_STATUS } from "../../services/claims";
import { isAdmin } from "../../services/auth";
import { describeError } from "../../lib/firebaseErrors";

const TABS = [
  ["all", "All", () => true],
  ["review", "In Review", c => c.status === CLAIM_STATUS.PENDING || c.status === CLAIM_STATUS.UNDER_REVIEW],
  ["pickup", "Ready for Pickup", c => c.status === CLAIM_STATUS.APPROVED],
  ["returned", "Returned to Me", c => c.status === CLAIM_STATUS.COMPLETED],
  ["rejected", "Rejected", c => c.status === CLAIM_STATUS.REJECTED]
];

export default function Claims() {
  useDocumentTitle("Ownership Claims");
  const { user, profile } = useAuth();
  const admin = isAdmin(profile); // admins see every student's claims here
  const showToast = useToast();
  const { data: claims, loading, error, reload } = useLoader(() => (admin ? getAllClaims() : getUserClaims(user.uid)), [user.uid, admin], []);
  const [toWithdraw, setToWithdraw] = useState(null);
  const [tab, setTab] = useState("all");
  const tabFilter = TABS.find(t => t[0] === tab)[2];
  const shown = claims.filter(tabFilter);
  const readyForPickup = claims.filter(c => c.status === CLAIM_STATUS.APPROVED);

  async function confirmWithdraw() {
    try {
      await withdrawClaim(toWithdraw.id);
      showToast("Ownership claim withdrawn.", "info");
      reload();
    } catch (err) {
      showToast("Could not withdraw claim: " + describeError(err), "danger");
    }
  }

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>{admin ? "All Ownership Claims" : "My Ownership Claims"}</h1>
          <p>{admin
            ? "Every claim submitted by every student, with its status and staff notes."
            : "Track verification status and administrator notes for found items you have claimed."}</p>
        </div>
        <Link to="/browse?type=found" className="btn btn-primary btn-sm"><i className="fa-solid fa-magnifying-glass" /> Browse Found Items</Link>
      </div>

      {readyForPickup.length > 0 && (
        <div className="my-claim-panel" style={{ background: "#f0fdf4", marginBottom: "1.5rem" }}>
          <strong style={{ display: "block", marginBottom: "0.5rem" }}>
            <i className="fa-solid fa-circle-check" style={{ color: "var(--success)" }} /> {admin ? "Awaiting handover" : "Ready for pickup"} ({readyForPickup.length})
            {admin && <Link to="/admin/returned" className="btn btn-outline btn-sm" style={{ marginLeft: "0.75rem" }}>Manage handovers</Link>}
          </strong>
          {readyForPickup.map(c => (
            <div key={c.id} style={{ fontSize: "0.9rem", marginTop: "0.35rem" }}>
              <Link to={itemPath(c.reportId)} style={{ fontWeight: 700 }}>{c.reportTitle}</Link>
              {admin && <span style={{ color: "var(--text-muted)" }}> · {c.claimantName}</span>}
              {" — "}<span style={{ color: "var(--text-sub)" }}>{c.adminNote || "Campus staff will contact you about the handover."}</span>
            </div>
          ))}
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Claims History</h3>
          <div className="filter-tabs" role="tablist">
            {TABS.map(([key, label, fn]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline"}`}
                onClick={() => setTab(key)}
              >
                {admin && key === "returned" ? "Returned" : label} <span style={{ opacity: 0.75 }}>({claims.filter(fn).length})</span>
              </button>
            ))}
          </div>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Claimed</th>
                {admin && <th>Claimant</th>}
                <th>Submitted On</th>
                <th>Identifying Info</th>
                <th>Status</th>
                <th>Admin / Pickup Note</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={admin ? 7 : 6} loading />}
              {!loading && error && <TableMessageRow colSpan={admin ? 7 : 6} error={error} />}
              {!loading && !error && claims.length === 0 && (
                <TableMessageRow colSpan={admin ? 7 : 6}>
                  {admin ? "No one has filed an ownership claim yet." : "You haven't filed any ownership claims yet."}
                  <div style={{ marginTop: "0.75rem" }}>
                    <Link to="/browse?type=found" className="btn btn-outline btn-sm">Browse Found Belongings</Link>
                  </div>
                </TableMessageRow>
              )}
              {!loading && !error && claims.length > 0 && shown.length === 0 && (
                <TableMessageRow colSpan={admin ? 7 : 6}>No claims in this list.</TableMessageRow>
              )}
              {!loading && shown.map(c => (
                <tr key={c.id}>
                  <td><Link to={itemPath(c.reportId)} style={{ fontWeight: 700 }}>{c.reportTitle || "Found Item"}</Link></td>
                  {admin && (
                    <td>
                      <strong>{c.claimantId === user.uid ? "You" : c.claimantName}</strong><br />
                      <small style={{ color: "var(--text-muted)" }}>{c.claimantEmail}</small>
                    </td>
                  )}
                  <td>{formatDate(c.createdAt)}</td>
                  <td><small style={{ color: "var(--text-muted)" }}>{c.privateDescription}</small></td>
                  <td><ClaimStatusBadge status={c.status} /></td>
                  <td>
                    <span style={{ fontSize: "0.85rem", color: c.adminNote ? "var(--primary)" : "var(--text-muted)" }}>
                      {c.adminNote || "Pending staff review"}
                    </span>
                  </td>
                  <td className="actions">
                    {admin && c.claimantId !== user.uid ? (
                      <Link to={`/admin/claims?item=${encodeURIComponent(c.reportId)}`} className="btn btn-outline btn-sm">Review</Link>
                    ) : c.status === CLAIM_STATUS.PENDING ? (
                      <button type="button" className="btn btn-outline btn-sm" style={{ color: "var(--danger)", borderColor: "#fca5a5" }} onClick={() => setToWithdraw(c)}>
                        Cancel
                      </button>
                    ) : (
                      <Link to={itemPath(c.reportId)} className="btn btn-outline btn-sm">View Item</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toWithdraw && (
        <Modal title="Cancel Claim" confirmText="Withdraw Claim" confirmClass="btn-danger" onConfirm={confirmWithdraw} onClose={() => setToWithdraw(null)}>
          <p>Are you sure you want to withdraw your ownership claim for <strong>{toWithdraw.reportTitle}</strong>?</p>
        </Modal>
      )}
    </div>
  );
}
