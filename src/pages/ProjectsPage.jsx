import { useEffect, useState } from "react";
import Modal from "../components/Modal.jsx";
import { projectApi } from "../api/endpoints.js";
import "../components/ui.css";
import "../components/Table.css";

export default function ProjectsPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  const refresh = () => {
    setLoading(true);
    projectApi.list()
      .then(setList)
      .catch((e) => setError(e.response?.data?.message || "Failed to load projects"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description || "" });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, description: form.description || null };
      if (editing) await projectApi.update(editing.id, payload);
      else await projectApi.create(payload);
      setOpen(false);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!confirm(`Delete project "${p.name}"? This removes its tasks too.`)) return;
    try {
      await projectApi.remove(p.id);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project");
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Projects</h2>
          <span className="page__subtitle">Group your tasks under projects.</span>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>+ New project</button>
      </div>

      {error && <div className="auth__error">{error}</div>}

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Owner</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="empty">Loading…</td></tr>}
            {!loading && list.length === 0 && (
              <tr><td colSpan={4} className="empty">No projects yet.</td></tr>
            )}
            {!loading && list.map((p) => (
              <tr key={p.id} onClick={() => openEdit(p)}>
                <td><strong>{p.name}</strong></td>
                <td style={{ color: "var(--text-muted)" }}>{p.description || "—"}</td>
                <td>{p.ownerUsername}</td>
                <td onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="btn" onClick={() => openEdit(p)}>Edit</button>{" "}
                  <button type="button" className="btn btn--danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        title={editing ? `Edit project #${editing.id}` : "New project"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" form="project-form" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </>
        }
      >
        <form id="project-form" onSubmit={submit} className="auth__form">
          <div className="field">
            <label className="field__label">Name</label>
            <input className="input" value={form.name} required maxLength={120}
                   onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field__label">Description</label>
            <textarea className="textarea" maxLength={1000} value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
