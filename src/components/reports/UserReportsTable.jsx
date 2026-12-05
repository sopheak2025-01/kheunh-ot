import { Link } from "react-router-dom";
import { TypeBadge, ReportStatusBadge } from "../ui/Badges";
import { TableMessageRow } from "../ui/States";
import { formatDate } from "../../lib/format";
import { itemPath } from "../../lib/links";

const COLUMNS = ["Item Name", "Type", "Category", "Location", "Date", "Status"];

/** Table of a user's own reports. `renderActions(report)` fills the last column. */
export default function UserReportsTable({ reports, loading, error = null, emptyMessage, renderActions, actionsLabel = "Action" }) {
  const colSpan = COLUMNS.length + 1;
  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            {COLUMNS.map(c => <th key={c}>{c}</th>)}
            <th style={{ textAlign: "right" }}>{actionsLabel}</th>
          </tr>
        </thead>
        <tbody>
          {loading && <TableMessageRow colSpan={colSpan} loading />}
          {!loading && error && <TableMessageRow colSpan={colSpan} error={error} />}
          {!loading && !error && reports.length === 0 && <TableMessageRow colSpan={colSpan}>{emptyMessage}</TableMessageRow>}
          {!loading && reports.map(r => (
            <tr key={r.id}>
              <td><strong>{r.itemName}</strong></td>
              <td><TypeBadge type={r.reportType} /></td>
              <td>{r.category}</td>
              <td>{r.location}</td>
              <td>{formatDate(r.incidentDate || r.createdAt)}</td>
              <td><ReportStatusBadge status={r.status} /></td>
              <td className="actions">
                {renderActions
                  ? renderActions(r)
                  : <Link to={itemPath(r.id)} className="btn btn-outline btn-sm">View</Link>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
