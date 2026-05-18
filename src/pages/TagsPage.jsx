import { useEffect, useState } from "react";
import Modal from "../components/Modal.jsx";
import { tagApi } from "../api/endpoints.js";
import "../components/ui.css";
import "../components/Table.css";

export default function TagsPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = () => {
    setLoading(true);
    tagApi.list()
      .then(setList)
      .catch((e) => setError(e.response?.data?.message || "Failed to load tags"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setName(t.name);
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name };
      if (editing) await tagApi.update(editing.id, payload);
      else await tagApi.create(payload);
      setOpen(false);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save tag");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (t) => {
    if (!confirm(`Delete tag "${t.name}"?`)) return;
    try {
      await tagApi.remove(t.id);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete tag");
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Tags</h2>
          <span className="page__subtitle">Lightweight labels you can attach to tasks.</span>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>+ New tag</button>
      </div>

      {error && <div className="auth__error">{error}</div>}

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={2} className="empty">Loading…</td></tr>}
            {!loading && list.length === 0 && (
              <tr><td colSpan={2} className="empty">No tags yet.</td></tr>
            )}
            {!loading && list.map((t) => (
              <tr key={t.id} onClick={() => openEdit(t)}>
                <td><span className="tag-pill">{t.name}</span></td>
                <td onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="btn" onClick={() => openEdit(t)}>Edit</button>{" "}
                  <button type="button" className="btn btn--danger" onClick={() => remove(t)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        title={editing ? `Edit tag #${editing.id}` : "New tag"}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" form="tag-form" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </>
        }
      >
        <form id="tag-form" onSubmit={submit} className="auth__form">
          <div className="field">
            <label className="field__label">Name</label>
            <input className="input" required maxLength={60} value={name}
                   onChange={(e) => setName(e.target.value)} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
