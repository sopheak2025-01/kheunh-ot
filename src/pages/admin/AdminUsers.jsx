import { TableMessageRow } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate, initial } from "../../lib/format";
import { getAllUsers, updateUserRole, updateUserStatus } from "../../services/admin";
import { describeError } from "../../lib/firebaseErrors";

const ROLE_OPTIONS = [["student", "Student"], ["moderator", "Moderator"], ["admin", "Administrator"]];

export default function AdminUsers() {
  useDocumentTitle("User Accounts");
  const { user: currentAdmin } = useAuth();
  const showToast = useToast();
  const { data: users, loading, error, reload } = useLoader(getAllUsers, [], []);

  async function changeRole(target, role) {
    try {
      await updateUserRole(currentAdmin, target.id, role);
      showToast(`Role updated to ${role.toUpperCase()}.`, "success");
      reload();
    } catch (err) {
      showToast("Could not update role: " + describeError(err), "danger");
    }
  }

  async function toggleStatus(target) {
    const newStatus = (target.accountStatus || "active") === "suspended" ? "active" : "suspended";
    try {
      await updateUserStatus(currentAdmin, target.id, newStatus);
      showToast(newStatus === "suspended" ? "Account suspended." : "Account reactivated.", "success");
      reload();
    } catch (err) {
      showToast("Could not update account: " + describeError(err), "danger");
    }
  }

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>User Accounts &amp; Permissions</h1>
          <p>Assign administrative privileges and manage campus community member statuses.</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Registered Campus Accounts</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th><th>Email</th><th>Current Role</th><th>Status</th><th>Joined</th>
                <th style={{ textAlign: "right" }}>Manage Role</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={6} loading />}
              {!loading && error && <TableMessageRow colSpan={6} error={error} />}
              {!loading && !error && users.length === 0 && <TableMessageRow colSpan={6}>No user accounts found.</TableMessageRow>}
              {!loading && users.map(u => {
                const status = u.accountStatus || "active";
                const isSelf = u.id === currentAdmin.uid;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="table-user">
                        <div className="table-user-img">{initial(u.displayName)}</div>
                        <strong>{u.displayName || "User"}</strong>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === "admin" ? "badge-admin" : "badge-approved"}`}>{u.role || "student"}</span></td>
                    <td><span className={`badge ${status === "suspended" ? "badge-lost" : "badge-found"}`}>{status}</span></td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="actions">
                      <select
                        className="form-control"
                        aria-label={`Role for ${u.displayName || u.email}`}
                        style={{ width: "auto", display: "inline-block", padding: "0.3rem 0.6rem", fontSize: "0.8rem" }}
                        value={u.role || "student"}
                        disabled={isSelf}
                        title={isSelf ? "You cannot change your own role" : undefined}
                        onChange={(e) => changeRole(u, e.target.value)}
                      >
                        {ROLE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                      {!isSelf && (
                        <button type="button" className="btn btn-outline btn-sm" style={{ marginLeft: "0.4rem" }} onClick={() => toggleStatus(u)}>
                          {status === "suspended" ? "Reactivate" : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
