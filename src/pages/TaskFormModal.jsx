import { useEffect, useState } from "react";
import Modal from "../components/Modal.jsx";
import { attachmentApi, categoryApi, commentApi, projectApi, tagApi, taskApi } from "../api/endpoints.js";
import "../components/ui.css";
import "./TaskFormModal.css";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const TABS = ["details", "comments", "attachments"];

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
  const [tab, setTab] = useState("details");
  const [form, setForm] = useState(EMPTY);
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);

  const [attachments, setAttachments] = useState([]);
  const [uploadBusy, setUploadBusy] = useState(false);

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
      setTab("details");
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
      setNewComment("");
    }
  }, [open, task]);

  useEffect(() => {
    if (open && isEdit && tab === "comments") {
      commentApi.byTask(task.id).then(setComments).catch(() => setComments([]));
    }
    if (open && isEdit && tab === "attachments") {
      attachmentApi.byTask(task.id).then(setAttachments).catch(() => setAttachments([]));
    }
  }, [open, isEdit, tab, task]);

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

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentBusy(true);
    try {
      const created = await commentApi.create({ taskId: task.id, content: newComment.trim() });
      setComments((cs) => [...cs, created]);
      setNewComment("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment");
    } finally {
      setCommentBusy(false);
    }
  };

  const removeComment = async (c) => {
    if (!confirm("Delete this comment?")) return;
    try {
      await commentApi.remove(c.id);
      setComments((cs) => cs.filter((x) => x.id !== c.id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete comment");
    }
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadBusy(true);
    try {
      const uploaded = await attachmentApi.upload(task.id, file);
      setAttachments((a) => [...a, uploaded]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload file");
    } finally {
      setUploadBusy(false);
    }
  };

  const formatSize = (b) => {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / 1024 / 1024).toFixed(1)} MB`;
  };

  const removeTask = async () => {
    if (!isEdit) return;
    if (!confirm(`Delete task "${task.title}"? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await taskApi.remove(task.id);
      onSaved?.(null);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? `Task #${task.id}` : "New task"}
      onClose={onClose}
      width={560}
      footer={
        tab === "details" ? (
          <>
            {isEdit && (
              <button type="button" className="btn btn--danger" onClick={removeTask}
                      disabled={saving} style={{ marginRight: "auto" }}>
                Delete
              </button>
            )}
            <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" form="task-form" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create task"}
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={onClose}>Close</button>
        )
      }
    >
      {isEdit && (
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`tabs__btn${tab === t ? " tabs__btn--active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      )}

      {error && <div className="auth__error">{error}</div>}

      {tab === "details" && (
        <form id="task-form" onSubmit={submit} className="auth__form">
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
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleTag(t.id)}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      )}

      {tab === "attachments" && isEdit && (
        <div className="attachments">
          <label className="btn btn--primary" style={{ alignSelf: "flex-start", cursor: "pointer" }}>
            {uploadBusy ? "Uploading…" : "Upload file"}
            <input
              type="file"
              style={{ display: "none" }}
              onChange={onUpload}
              disabled={uploadBusy}
            />
          </label>
          <div className="attachments__list">
            {attachments.length === 0 && <div className="empty">No files attached.</div>}
            {attachments.map((a) => (
              <div key={a.id} className="attachment">
                <div className="attachment__main">
                  <strong>{a.filename}</strong>
                  <span className="attachment__meta">
                    {a.contentType || "unknown"} · {formatSize(a.sizeBytes)} · {new Date(a.uploadedAt).toLocaleString()}
                  </span>
                </div>
                <a
                  href={attachmentApi.downloadUrl(a.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "comments" && isEdit && (
        <div className="comments">
          <div className="comments__list">
            {comments.length === 0 && <div className="empty">No comments yet.</div>}
            {comments.map((c) => (
              <div key={c.id} className="comment">
                <div className="comment__head">
                  <strong>{c.authorUsername}</strong>
                  <span className="comment__time">{new Date(c.createdAt).toLocaleString()}</span>
                  <button type="button" className="btn btn--ghost" onClick={() => removeComment(c)}>×</button>
                </div>
                <div className="comment__body">{c.content}</div>
              </div>
            ))}
          </div>
          <form onSubmit={addComment} className="comments__form">
            <textarea
              className="textarea"
              placeholder="Write a comment…"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              maxLength={2000}
            />
            <button type="submit" className="btn btn--primary" disabled={commentBusy || !newComment.trim()}>
              {commentBusy ? "Sending…" : "Post comment"}
            </button>
          </form>
        </div>
      )}
    </Modal>
  );
}
