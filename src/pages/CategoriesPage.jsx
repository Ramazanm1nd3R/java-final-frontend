import { useEffect, useState } from "react";
import Modal from "../components/Modal.jsx";
import { categoryApi } from "../api/endpoints.js";
import "../components/ui.css";
import "../components/Table.css";

export default function CategoriesPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", color: "" });
  const [saving, setSaving] = useState(false);

  const refresh = () => {
    setLoading(true);
    categoryApi.list()
      .then(setList)
      .catch((e) => setError(e.response?.data?.message || "Failed to load categories"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", color: "" });
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, color: c.color || "" });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, color: form.color || null };
      if (editing) await categoryApi.update(editing.id, payload);
      else await categoryApi.create(payload);
      setOpen(false);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    try {
      await categoryApi.remove(c.id);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category");
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Categories</h2>
          <span className="page__subtitle">Top-level labels for tasks.</span>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>+ New category</button>
      </div>

      {error && <div className="auth__error">{error}</div>}

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Color</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={3} className="empty">Loading…</td></tr>}
            {!loading && list.length === 0 && (
              <tr><td colSpan={3} className="empty">No categories yet.</td></tr>
            )}
            {!loading && list.map((c) => (
              <tr key={c.id} onClick={() => openEdit(c)}>
                <td><strong>{c.name}</strong></td>
                <td>
                  {c.color
                    ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <span style={{
                          width: 12, height: 12, borderRadius: 3, background: c.color,
                          border: "1px solid var(--border)",
                        }} />
                        <code>{c.color}</code>
                      </span>
                    : <span style={{ color: "var(--text-faint)" }}>—</span>}
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="btn" onClick={() => openEdit(c)}>Edit</button>{" "}
                  <button type="button" className="btn btn--danger" onClick={() => remove(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        title={editing ? `Edit category #${editing.id}` : "New category"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" form="category-form" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={submit} className="auth__form">
          <div className="field">
            <label className="field__label">Name</label>
            <input className="input" required maxLength={80} value={form.name}
                   onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field__label">Color (hex)</label>
            <input className="input" maxLength={16} placeholder="#ff6c37" value={form.color}
                   onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
