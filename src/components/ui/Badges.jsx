export function TypeBadge({ type, withIcon = false, long = false }) {
  if (type === "lost") {
    return (
      <span className="badge badge-lost">
        {withIcon && <><i className="fa-solid fa-arrow-trend-down" />{" "}</>}
        {long ? "Lost Item" : "Lost"}
      </span>
    );
  }
  return (
    <span className="badge badge-found">
      {withIcon && <><i className={`fa-solid ${long ? "fa-hand-holding-hand" : "fa-check"}`} />{" "}</>}
      {long ? "Found Item" : "Found"}
    </span>
  );
}

const REPORT_STATUS = {
  active: ["badge-pending", "Active"],
  claimed: ["badge-pending", "Owner Verified"],
  resolved: ["badge-resolved", "Returned"]
};

export function ReportStatusBadge({ status = "active" }) {
  const [cls, label] = REPORT_STATUS[status] || REPORT_STATUS.active;
  return <span className={`badge ${cls}`}>{label}</span>;
}

const CLAIM_STATUS = {
  pending: ["badge-pending", "Pending Review"],
  under_review: ["badge-pending", "Under Review"],
  approved: ["badge-approved", "Approved ✓"],
  rejected: ["badge-lost", "Rejected"],
  completed: ["badge-resolved", "Completed"]
};

export function ClaimStatusBadge({ status = "pending" }) {
  const [cls, label] = CLAIM_STATUS[status] || CLAIM_STATUS.pending;
  return <span className={`badge ${cls}`}>{label}</span>;
}

const ROLE_LABELS = { admin: "Admin", moderator: "Moderator", student: "Student" };

export function RoleBadge({ role = "student", long = false }) {
  const cls = role === "student" ? "badge-approved" : "badge-admin";
  const label = long
    ? { admin: "Administrator", moderator: "Moderator", student: "Student / Campus Member" }[role]
    : ROLE_LABELS[role];
  return <span className={`badge ${cls}`}>{label || role}</span>;
}
