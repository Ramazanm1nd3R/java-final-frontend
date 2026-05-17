import { useEffect, useState } from "react";
import Modal from "../components/Modal.jsx";
import { categoryApi, projectApi, tagApi, taskApi } from "../api/endpoints.js";
import "../components/ui.css";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

const EMPTY = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: "",
  projectId: "",
  categoryId: "",
  tagIds: [],
};

export default function TaskFormModal({ open, task, onClose, onSaved }) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState(EMPTY);
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    Promise.all([projectApi.list(), categoryApi.list(), tagApi.list()])
      .then(([p, c, t]) => {
        setProjects(p);
        setCategories(c);
        setTags(t);
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (open) {
      setForm(task
        ? {
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            dueDate: task.dueDate || "",
            projectId: task.projectId ? String(task.projectId) : "",
            categoryId: task.categoryId ? String(task.categoryId) : "",
            tagIds: task.tagIds ? Array.from(task.tagIds).map(String) : [],
          }
        : EMPTY);
      setError(null);
    }
  }, [open, task]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleTag = (id) => {
    const sid = String(id);
    setForm((f) => ({
      ...f,
      tagIds: f.tagIds.includes(sid) ? f.tagIds.filter((x) => x !== sid) : [...f.tagIds, sid],
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description || null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || null,
      projectId: Number(form.projectId),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      tagIds: form.tagIds.map(Number),
    };
    try {
      const saved = isEdit
        ? await taskApi.update(task.id, payload)
        : await taskApi.create(payload);
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? `Edit task #${task.id}` : "New task"}
      onClose={onClose}
      width={520}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="task-form" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create task"}
          </button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="auth__form">
        {error && <div className="auth__error">{error}</div>}

        <div className="field">
          <label className="field__label">Title</label>
          <input className="input" value={form.title} onChange={set("title")} required maxLength={200} />
        </div>

        <div className="field">
          <label className="field__label">Description</label>
          <textarea className="textarea" value={form.description} onChange={set("description")} maxLength={2000} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field">
            <label className="field__label">Status</label>
            <select className="select" value={form.status} onChange={set("status")}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field__label">Priority</label>
            <select className="select" value={form.priority} onChange={set("priority")}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field">
            <label className="field__label">Due date</label>
            <input type="date" className="input" value={form.dueDate} onChange={set("dueDate")} />
          </div>
          <div className="field">
            <label className="field__label">Project</label>
            <select className="select" value={form.projectId} onChange={set("projectId")} required>
              <option value="" disabled>Select project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field__label">Category</label>
          <select className="select" value={form.categoryId} onChange={set("categoryId")}>
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="field">
          <label className="field__label">Tags</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {tags.length === 0 && <span className="page__subtitle">No tags yet.</span>}
            {tags.map((t) => {
              const active = form.tagIds.includes(String(t.id));
              return (
                <button
                  type="button"
                  key={t.id}
                  className={`tag-pill${active ? " tag-pill--status-IN_PROGRESS" : ""}`}
                  style={{ cursor: "pointer", border: "1px solid var(--border)" }}
                  onClick={() => toggleTag(t.id)}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
