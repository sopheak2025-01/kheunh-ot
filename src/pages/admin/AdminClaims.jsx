import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import { ClaimStatusBadge } from "../../components/ui/Badges";
import { TableMessageRow } from "../../components/ui/States";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate } from "../../lib/format";
import { itemPath } from "../../lib/links";
import { getAllClaims, decideClaim, CLAIM_STATUS } from "../../services/claims";
import { describeError } from "../../lib/firebaseErrors";

const DECISIONS = [
  [CLAIM_STATUS.APPROVED, "Approve Claim & Authorize Pickup"],
  [CLAIM_STATUS.REJECTED, "Reject Claim (Insufficient Proof)"],
  [CLAIM_STATUS.UNDER_REVIEW, "Mark Under Review (Request more info)"],
  [CLAIM_STATUS.COMPLETED, "Completed / Belonging Returned"]
];

function DecisionModal({ claim, onClose, onDone }) {
  const showToast = useToast();
  const [status, setStatus] = useState(DECISIONS[0][0]);
  const [note, setNote] = useState(claim.adminNote || "");

  async function handleSubmit() {
    try {
      // decideClaim updates the claim and the item in one batch, then notifies the claimant
      await decideClaim(claim, status, note);
      showToast("Decision saved. The claimant and finder have been notified.", "success");
      onDone();
    } catch (err) {
      showToast("Could not record decision: " + describeError(err), "danger");
      return false;
    }
  }

  return (
    <Modal title={`Review Claim: ${claim.reportTitle}`} confirmText="Submit Decision" onConfirm={handleSubmit} onClose={onClose}>
      <div className="form-group">
        <label htmlFor="adm-decision-status">Decision</label>
        <select id="adm-decision-status" className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
          {DECISIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="adm-decision-note">Instructions / Note for Claimant</label>
        <textarea id="adm-decision-note" className="form-control" rows={3} placeholder="e.g. Proof verified. Please visit Campus Security Desk Room 104 with Student ID to pick up." value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Modal>
  );
}

export default function AdminClaims() {
  useDocumentTitle("Claims Review");
  const { data: allClaims, loading, error, reload } = useLoader(getAllClaims, [], []);
  // Claims still needing a decision go first
  const WAITING = [CLAIM_STATUS.PENDING, CLAIM_STATUS.UNDER_REVIEW];
  // ?item=<reportId> (from an item page) shows only that item's claims
  const [params] = useSearchParams();
  const itemFilter = params.get("item");
  const claims = allClaims
    .filter(c => !itemFilter || c.reportId === itemFilter)
    .sort((a, b) => WAITING.includes(b.status) - WAITING.includes(a.status));
  const waitingCount = allClaims.filter(c => WAITING.includes(c.status)).length;
  const [reviewing, setReviewing] = useState(null);

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Ownership Claims Review</h1>
          <p>Verify confidential ownership proof submitted by claimants.</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Submitted Claims</h3>
          {waitingCount > 0 && <span className="badge badge-pending">{waitingCount} waiting for review</span>}
          {itemFilter && (
            <span style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Showing claims for {claims[0]?.reportTitle ? <strong>{claims[0].reportTitle}</strong> : "one item"}
              <Link to="/admin/claims" className="btn btn-outline btn-sm">Show all</Link>
            </span>
          )}
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Claimant</th><th>Item Claimed</th><th>Confidential Identifying Proof</th><th>Date</th><th>Status</th><th>Admin Note</th>
                <th style={{ textAlign: "right" }}>Review Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={7} loading />}
              {!loading && error && <TableMessageRow colSpan={7} error={error} />}
              {!loading && !error && claims.length === 0 && <TableMessageRow colSpan={7}>No claims have been submitted yet.</TableMessageRow>}
              {!loading && claims.map(c => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.claimantName}</strong><br />
                    <small style={{ color: "var(--text-muted)" }}>{c.claimantEmail}</small>
                  </td>
                  <td><Link to={itemPath(c.reportId)} style={{ fontWeight: 700 }}>{c.reportTitle}</Link></td>
                  <td>
                    <div style={{ maxWidth: 280, fontSize: "0.85rem", color: "var(--text-main)", background: "var(--bg-main)", padding: "0.5rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                      {c.privateDescription}
                    </div>
                  </td>
                  <td>{formatDate(c.createdAt)}</td>
                  <td><ClaimStatusBadge status={c.status} /></td>
                  <td><small style={{ color: "var(--text-muted)" }}>{c.adminNote || "None"}</small></td>
                  <td className="actions">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setReviewing(c)}>Decide</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {reviewing && <DecisionModal claim={reviewing} onClose={() => setReviewing(null)} onDone={reload} />}
    </div>
  );
}
