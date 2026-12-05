import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Modal from "../components/ui/Modal";
import ImageLightbox from "../components/ui/ImageLightbox";
import { TypeBadge, ClaimStatusBadge } from "../components/ui/Badges";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../hooks/useLoader";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatDate } from "../lib/format";
import { safeImageURL } from "../lib/links";
import { isAdmin } from "../services/auth";
import { categoryImage } from "../services/categories";
import { getReportById, setReportStatus, deleteReport } from "../services/reports";
import { submitClaim, getMyClaimForReport, getClaimsForReport, CLAIM_STATUS } from "../services/claims";
import { flagReport, FLAG_REASONS } from "../services/contentReports";
import { describeError, isPermissionError } from "../lib/firebaseErrors";

const META_LABEL = { color: "var(--text-muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 };
const META_VALUE = { fontSize: "0.95rem", color: "var(--text-main)" };

function Meta({ label, children }) {
  return (
    <div>
      <small style={META_LABEL}>{label}</small>
      <strong style={META_VALUE}>{children}</strong>
    </div>
  );
}

function ClaimModal({ report, user, onClose, onSubmitted }) {
  const showToast = useToast();
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");

  async function handleSubmit() {
    if (!description.trim()) {
      showToast("Please describe identifying details.", "danger");
      return false;
    }
    try {
      await submitClaim({ report, privateDescription: description, contactPreference: contact.trim(), user });
      showToast("Claim submitted! An administrator will review it. Track it under My Claims.", "success");
      onSubmitted?.();
    } catch (err) {
      showToast("Could not submit claim: " + describeError(err), "danger");
      return false;
    }
  }

  return (
    <Modal title={`Submit Claim for "${report.itemName}"`} confirmText="Submit Claim" onConfirm={handleSubmit} onClose={onClose}>
      <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
        To protect belongings, please describe identifying features not visible in the public report (e.g. unique scratches, serial numbers, wallpaper, or internal contents).
      </p>
      <div className="form-group">
        <label htmlFor="claim-desc">Confidential Identifying Details <span className="required">*</span></label>
        <textarea id="claim-desc" className="form-control" rows={4} placeholder="Describe confidential proof of ownership..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="form-group">
        <label htmlFor="claim-contact">Preferred Contact Method</label>
        <input id="claim-contact" type="text" className="form-control" placeholder="e.g. Student email or phone" value={contact} onChange={(e) => setContact(e.target.value)} />
      </div>
    </Modal>
  );
}

const CLAIM_MESSAGES = {
  [CLAIM_STATUS.PENDING]: "Your claim is waiting for an administrator to review your proof of ownership.",
  [CLAIM_STATUS.UNDER_REVIEW]: "An administrator is reviewing your claim and may need more information.",
  [CLAIM_STATUS.APPROVED]: "Your claim was approved! Follow the pickup instructions below.",
  [CLAIM_STATUS.REJECTED]: "Your claim was not approved. You can submit a new claim with more identifying details.",
  [CLAIM_STATUS.COMPLETED]: "This item has been returned to you."
};

function MyClaimPanel({ claim }) {
  const tone = claim.status === CLAIM_STATUS.REJECTED ? "#fef2f2" : claim.status === CLAIM_STATUS.PENDING || claim.status === CLAIM_STATUS.UNDER_REVIEW ? "#fffbeb" : "#f0fdf4";
  return (
    <div className="my-claim-panel" style={{ background: tone }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
        <strong><i className="fa-solid fa-handshake" /> Your claim</strong>
        <ClaimStatusBadge status={claim.status} />
      </div>
      <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-sub)" }}>
        Submitted {formatDate(claim.createdAt)}. {CLAIM_MESSAGES[claim.status]}
      </p>
      {claim.adminNote && (
        <p style={{ margin: "0.5rem 0 0", fontSize: "0.9rem", color: "var(--primary)" }}>
          <strong>Staff note:</strong> {claim.adminNote}
        </p>
      )}
      <Link to="/claims" className="btn btn-outline btn-sm" style={{ marginTop: "0.75rem" }}>View My Claims</Link>
    </div>
  );
}

/** Admins: every claim on this item, with a shortcut to review them. */
function ItemClaimsPanel({ reportId, claims, loading }) {
  const waiting = claims.filter(c => [CLAIM_STATUS.PENDING, CLAIM_STATUS.UNDER_REVIEW].includes(c.status)).length;
  return (
    <section className="table-card" style={{ marginTop: "1.5rem" }}>
      <div className="table-header">
        <h3 className="table-title"><i className="fa-solid fa-handshake" /> Ownership Claims ({claims.length})</h3>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
          {waiting > 0 && <span className="badge badge-pending">{waiting} waiting for review</span>}
          <Link to={`/admin/claims?item=${encodeURIComponent(reportId)}`} className="btn btn-primary btn-sm">
            <i className="fa-solid fa-gavel" /> Review Claims
          </Link>
        </div>
      </div>
      {loading ? (
        <p style={{ padding: "1.25rem 1.5rem", margin: 0, color: "var(--text-muted)" }}>Loading claims...</p>
      ) : claims.length === 0 ? (
        <p style={{ padding: "1.25rem 1.5rem", margin: 0, color: "var(--text-muted)" }}>No one has claimed this item yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead><tr><th>Claimant</th><th>Submitted</th><th>Status</th><th>Admin Note</th></tr></thead>
            <tbody>
              {claims.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.claimantName}</strong><br /><small style={{ color: "var(--text-muted)" }}>{c.claimantEmail}</small></td>
                  <td>{formatDate(c.createdAt)}</td>
                  <td><ClaimStatusBadge status={c.status} /></td>
                  <td><small style={{ color: "var(--text-muted)" }}>{c.adminNote || "None"}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Finder (not admin): claim details are private, so explain where things stand. */
function FinderClaimNote({ status }) {
  const text = {
    claimed: "An administrator has verified the owner of this item. Campus staff will arrange the handover.",
    resolved: "This item has been returned to its owner. Thank you for reporting it!"
  }[status] || "When someone claims this item, a campus administrator checks their proof of ownership privately. You'll get a notification when the owner is verified.";
  return (
    <div className="my-claim-panel" style={{ background: status === "active" ? "var(--bg-main)" : "#f0fdf4" }}>
      <strong style={{ display: "block", marginBottom: "0.25rem" }}><i className="fa-solid fa-handshake" /> Ownership claims</strong>
      <span style={{ fontSize: "0.9rem", color: "var(--text-sub)" }}>{text}</span>
    </div>
  );
}

function FlagModal({ report, user, onClose }) {
  const showToast = useToast();
  const [reason, setReason] = useState(FLAG_REASONS[0]);

  async function handleSubmit() {
    try {
      await flagReport(report.id, user.uid, reason);
      showToast("Report submitted to Campus Moderation Team.", "info");
    } catch (err) {
      showToast("Could not submit flag: " + describeError(err), "danger");
      return false;
    }
  }

  return (
    <Modal title="Report Inappropriate Content" confirmText="Submit Flag" onConfirm={handleSubmit} onClose={onClose}>
      <p style={{ fontSize: "0.9rem", color: "var(--text-sub)", marginBottom: "1rem" }}>
        Campus administrators will review this post according to university safety guidelines.
      </p>
      <div className="form-group">
        <label htmlFor="flag-reason">Reason for report</label>
        <select id="flag-reason" className="form-control" value={reason} onChange={(e) => setReason(e.target.value)}>
          {FLAG_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </Modal>
  );
}

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { user, profile } = useAuth();
  const { data: report, loading, error, reload } = useLoader(() => getReportById(id), [id]);
  const [modal, setModal] = useState(null); // "claim" | "flag" | "delete" | null
  const [previewOpen, setPreviewOpen] = useState(false);
  const { data: myClaim, reload: reloadMyClaim } = useLoader(
    () => (user ? getMyClaimForReport(user.uid, id).catch(() => null) : null),
    [user?.uid, id],
    null
  );
  const staff = isAdmin(profile);
  const { data: itemClaims, loading: claimsLoading } = useLoader(
    () => (staff ? getClaimsForReport(id).catch(() => []) : []),
    [staff, id],
    []
  );
  useDocumentTitle(report?.itemName || "Item Details");

  if (loading && !report) {
    return <main className="page-wrapper"><LoadingState message="Fetching report details from Firestore..." /></main>;
  }

  // A report that is not public (pending/hidden) is refused by the rules: treat it as not found
  if (error && !isPermissionError(error)) {
    return (
      <main className="page-wrapper">
        <ErrorState error={error} title="Could not load this report" onRetry={reload} />
      </main>
    );
  }

  if (!report) {
    return (
      <main className="page-wrapper">
        <EmptyState icon="fa-solid fa-triangle-exclamation" title="Report Not Found">
          <p>This report may have been returned to its owner and archived, or removed by an administrator.</p>
          <Link to="/browse" className="btn btn-primary">Back to Browse</Link>
        </EmptyState>
      </main>
    );
  }

  const photoSrc = safeImageURL(report.imageURL) || categoryImage(report.category);
  const canManage = !!user && (user.uid === report.userId || isAdmin(profile));
  const resolved = report.status === "resolved";
  const ownerVerified = report.status === "claimed"; // a claim was approved
  // Someone can (re)claim unless they already have a live claim; rejected claims may try again
  const hasLiveClaim = !!myClaim && myClaim.status !== CLAIM_STATUS.REJECTED;
  const canClaim = !canManage && report.reportType === "found" && !resolved && !ownerVerified && !hasLiveClaim;
  const requireLogin = (action, kind) => {
    if (!user) {
      showToast(`Please log in to ${action}.`, "warning");
      navigate("/login", { state: { from: { pathname: `/items/${id}` } } });
      return;
    }
    setModal(kind);
  };

  async function toggleResolved() {
    try {
      await setReportStatus(report.id, resolved ? "active" : "resolved");
      showToast(resolved ? "Report reopened!" : "Marked as returned to its owner!", "success");
      reload();
    } catch (err) {
      showToast("Could not update report: " + describeError(err), "danger");
    }
  }

  async function handleDelete() {
    try {
      await deleteReport(report.id, report.imagePath);
    } catch (err) {
      showToast("Could not delete report: " + describeError(err), "danger");
      return false;
    }
    showToast("Report deleted.", "info");
    navigate("/my-reports");
  }

  return (
    <main className="page-wrapper">
      <div style={{ marginBottom: "1.5rem" }}>
        <Link to="/browse" className="btn btn-outline btn-sm">&larr; Back to Browse</Link>
      </div>

      <div className="details-card-wrap">
        <div>
          <button
            type="button"
            className="details-photo"
            onClick={() => setPreviewOpen(true)}
            aria-label={`View full photo of ${report.itemName}`}
            style={{ "--photo": `url("${photoSrc}")` }}
          >
            <img src={photoSrc} alt={report.itemName} />
            <span className="details-photo-hint"><i className="fa-solid fa-magnifying-glass-plus" /> Click to enlarge</span>
          </button>
          {report.photoCredit?.source?.startsWith("https://commons.wikimedia.org/") && (
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
              Sample photo: {report.photoCredit.author}, {report.photoCredit.license},{" "}
              <a href={report.photoCredit.source} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>
            </p>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginBottom: "0.75rem" }}>
            <TypeBadge type={report.reportType} withIcon long />
            <span className="badge badge-approved">{report.category}</span>
            {resolved
              ? <span className="badge badge-resolved">Returned</span>
              : report.status === "claimed"
                ? <span className="badge badge-pending">Owner Verified</span>
                : <span className="badge badge-approved">Active</span>}
          </div>

          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.75rem", lineHeight: 1.25 }}>{report.itemName}</h1>

          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
            <i className="fa-regular fa-clock" /> Reported on <strong>{formatDate(report.createdAt)}</strong>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "0.5rem" }}>Description</h3>
            <p style={{ color: "var(--text-main)", lineHeight: 1.7, fontSize: "1rem" }}>{report.description}</p>
          </div>

          <div style={{ background: "var(--bg-main)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "1.25rem", marginBottom: "2rem" }} className="details-meta">
            <Meta label="Location">{report.location}</Meta>
            <Meta label="Date of Incident">{formatDate(report.incidentDate || report.createdAt)}</Meta>
            <Meta label="Reported By">{report.userName || "Campus Member"}</Meta>
            <Meta label="Contact Channel">{report.contactPreference || "In-App Channel"}</Meta>
          </div>

          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {myClaim && <MyClaimPanel claim={myClaim} />}

            {user && user.uid === report.userId && !staff && report.reportType === "found" && <FinderClaimNote status={report.status} />}

            {!canManage && !hasLiveClaim && report.reportType === "found" && ownerVerified && (
              <div className="my-claim-panel" style={{ background: "#f0fdf4" }}>
                <i className="fa-solid fa-circle-check" style={{ color: "var(--success)" }} /> The owner of this item has been verified and it is being returned.
              </div>
            )}

            {canClaim && (
              <button type="button" className="btn btn-accent btn-lg" style={{ width: "100%" }} onClick={() => requireLogin("submit an ownership claim", "claim")}>
                <i className="fa-solid fa-handshake" /> Submit Ownership Claim
              </button>
            )}

            {canManage && (
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={toggleResolved}>
                  <i className="fa-solid fa-circle-check" /> {resolved ? "Reopen Report" : "Mark as Returned"}
                </button>
                <button type="button" className="btn btn-danger" style={{ flex: 1 }} onClick={() => setModal("delete")}>
                  <i className="fa-solid fa-trash" /> Delete Report
                </button>
              </div>
            )}

            <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "center", border: "none", color: "var(--text-muted)", fontSize: "0.8rem" }} onClick={() => requireLogin("flag a report", "flag")}>
              <i className="fa-regular fa-flag" /> Report Inappropriate Content
            </button>
          </div>
        </div>
      </div>

      {staff && report.reportType === "found" && <ItemClaimsPanel reportId={report.id} claims={itemClaims} loading={claimsLoading} />}

      {previewOpen && <ImageLightbox src={photoSrc} alt={report.itemName} onClose={() => setPreviewOpen(false)} />}

      {modal === "claim" && <ClaimModal report={report} user={user} onClose={() => setModal(null)} onSubmitted={reloadMyClaim} />}
      {modal === "flag" && <FlagModal report={report} user={user} onClose={() => setModal(null)} />}
      {modal === "delete" && (
        <Modal title="Delete Report" confirmText="Delete Permanently" confirmClass="btn-danger" onConfirm={handleDelete} onClose={() => setModal(null)}>
          <p>Are you sure you want to permanently delete this report? This cannot be undone.</p>
        </Modal>
      )}
    </main>
  );
}
