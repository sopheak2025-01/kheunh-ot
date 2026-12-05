import { useState } from "react";
import Modal from "../../components/ui/Modal";
import { TableMessageRow } from "../../components/ui/States";
import { useToast } from "../../context/ToastContext";
import { useLoader } from "../../hooks/useLoader";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { listAllCategories, addCategory, setCategoryActive, removeCategory } from "../../services/categories";
import { describeError } from "../../lib/firebaseErrors";

const MAX_NAME_LENGTH = 40;

export default function AdminCategories() {
  useDocumentTitle("Item Categories");
  const showToast = useToast();
  const { data: categories, loading, error, reload } = useLoader(listAllCategories, [], []);
  const [newName, setNewName] = useState("");
  const [toRemove, setToRemove] = useState(null);

  async function handleAdd(e) {
    e.preventDefault();
    const name = newName.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (name.length > MAX_NAME_LENGTH) return showToast(`Category names can be at most ${MAX_NAME_LENGTH} characters.`, "danger");
    if (categories.some(c => String(c.name).toLowerCase() === name.toLowerCase())) return showToast("That category already exists.", "danger");
    try {
      await addCategory(name);
      setNewName("");
      showToast("Category added. It now appears on the report forms and Browse filter.", "success");
      reload();
    } catch (err) {
      showToast("Could not add category: " + describeError(err), "danger");
    }
  }

  async function toggle(cat) {
    const nowActive = cat.isActive === false;
    try {
      await setCategoryActive(cat.id, nowActive);
      showToast(nowActive ? "Category is visible again." : "Category hidden from the forms and filters.", "success");
      reload();
    } catch (err) {
      showToast("Could not update category: " + describeError(err), "danger");
    }
  }

  async function confirmRemove() {
    try {
      await removeCategory(toRemove.id);
      showToast("Category removed.", "info");
      reload();
    } catch (err) {
      showToast("Could not remove category: " + describeError(err), "danger");
    }
  }

  return (
    <div className="dashboard-container" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Campus Item Categories</h1>
          <p>Define classification categories used for reporting lost and found belongings.</p>
        </div>
      </div>

      <div className="form-card" style={{ marginBottom: "2rem" }}>
        <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1rem" }}>Add New Category</h3>
        <form onSubmit={handleAdd} style={{ display: "flex", gap: "0.75rem" }}>
          <input type="text" className="form-control" required aria-label="New category name" placeholder="e.g. Sports Equipment / Musical Instruments" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}><i className="fa-solid fa-plus" /> Add Category</button>
        </form>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="table-title">Categories</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr><th>Category Name</th><th>Status</th><th style={{ textAlign: "right" }}>Action</th></tr>
            </thead>
            <tbody>
              {loading && <TableMessageRow colSpan={3} loading />}
              {!loading && error && <TableMessageRow colSpan={3} error={error} />}
              {!loading && !error && categories.length === 0 && <TableMessageRow colSpan={3}>No categories yet. Add one above.</TableMessageRow>}
              {!loading && categories.map(c => {
                const active = c.isActive !== false;
                return (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td><span className={`badge ${active ? "badge-approved" : "badge-pending"}`}>{active ? "Active" : "Hidden"}</span></td>
                    <td className="actions">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggle(c)}>{active ? "Hide" : "Show"}</button>{" "}
                      <button type="button" className="btn btn-outline btn-sm" style={{ color: "var(--danger)", borderColor: "#fca5a5" }} onClick={() => setToRemove(c)}>
                        <i className="fa-solid fa-trash" /> Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {toRemove && (
        <Modal title="Remove category" confirmText="Remove" confirmClass="btn-danger" onConfirm={confirmRemove} onClose={() => setToRemove(null)}>
          <p>Remove <strong>{toRemove.name}</strong>? Existing reports keep their category name. To keep it available but out of the forms, use <strong>Hide</strong> instead.</p>
        </Modal>
      )}
    </div>
  );
}
