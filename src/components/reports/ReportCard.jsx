import { Link } from "react-router-dom";
import { TypeBadge } from "../ui/Badges";
import { formatDate } from "../../lib/format";
import { safeImageURL, itemPath } from "../../lib/links";
import { categoryImage } from "../../services/categories";

export default function ReportCard({ report }) {
  const imgSrc = safeImageURL(report.imageURL, "card") || categoryImage(report.category);
  const statusBadge = report.status === "resolved"
    ? <span className="badge badge-resolved">Returned</span>
    : report.status === "claimed" ? <span className="badge badge-pending">Owner Verified</span> : null;

  return (
    <article className="item-card">
      <Link to={itemPath(report.id)} className="item-card-media" tabIndex={-1} aria-hidden="true">
        <img src={imgSrc} alt="" loading="lazy" />
        <div className="item-card-type-badge"><TypeBadge type={report.reportType} withIcon /></div>
        {statusBadge && <div className="item-card-status-badge">{statusBadge}</div>}
      </Link>
      <div className="item-card-body">
        <span className="item-card-category">{report.category}</span>
        <h3 className="item-card-title">{report.itemName}</h3>
        <p className="item-card-desc">{report.description}</p>
        <div className="item-card-meta">
          <div className="item-card-meta-row">
            <i className="fa-solid fa-location-dot" />
            <span>{report.location}</span>
          </div>
          <div className="item-card-meta-row">
            <i className="fa-regular fa-calendar" />
            <span>{formatDate(report.incidentDate || report.createdAt)}</span>
          </div>
        </div>
        <Link to={itemPath(report.id)} className="btn btn-outline btn-sm" style={{ marginTop: "auto", width: "100%" }}>
          View Details &rarr;
        </Link>
      </div>
    </article>
  );
}

export function ReportGrid({ reports, emptyText }) {
  if (reports.length === 0) {
    return (
      <div className="item-grid">
        <div className="empty-state" style={{ gridColumn: "1/-1" }}>
          <i className="fa-solid fa-box-open empty-state-icon" />
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="item-grid">
      {reports.map(r => <ReportCard key={r.id} report={r} />)}
    </div>
  );
}
