import { useEffect, useState } from "react";
import { projectApi, taskApi } from "../api/endpoints.js";
import "../components/ui.css";
import "../components/Table.css";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"];

export default function TasksPage({ onSelectTask, onCreateClick, refreshKey = 0 }) {
  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [sort, setSort] = useState("createdAt,desc");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projects, setProjects] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    projectApi.list().then(setProjects).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    taskApi
      .search({
        page,
        size,
        sort,
        search: search || undefined,
        status: status || undefined,
        projectId: projectId || undefined,
      })
      .then(setData)
      .catch((e) => setError(e.response?.data?.message || "Failed to load tasks"))
      .finally(() => setLoading(false));
  }, [page, size, sort, search, status, projectId, refreshKey]);

  const projectName = (id) => projects.find((p) => p.id === id)?.name || `#${id}`;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Tasks</h2>
          <span className="page__subtitle">Paginated, searchable, filterable.</span>
        </div>
        <button type="button" className="btn btn--primary" onClick={onCreateClick}>
          + New task
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => {
            setPage(0);
            setSearch(e.target.value);
          }}
          style={{ width: 240 }}
        />
        <select
          className="select"
          value={status}
          onChange={(e) => {
            setPage(0);
            setStatus(e.target.value);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="select"
          value={projectId}
          onChange={(e) => {
            setPage(0);
            setProjectId(e.target.value);
          }}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select
          className="select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="createdAt,desc">Newest first</option>
          <option value="createdAt,asc">Oldest first</option>
          <option value="title,asc">Title A→Z</option>
          <option value="priority,desc">Priority high→low</option>
        </select>
      </div>

      {error && <div className="auth__error">{error}</div>}

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Project</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="empty">Loading…</td></tr>
            )}
            {!loading && data?.content?.length === 0 && (
              <tr><td colSpan={5} className="empty">No tasks match the filters.</td></tr>
            )}
            {!loading && data?.content?.map((t) => (
              <tr key={t.id} onClick={() => onSelectTask?.(t)}>
                <td>{t.title}</td>
                <td>
                  <span className={`tag-pill tag-pill--status-${t.status}`}>{t.status}</span>
                </td>
                <td>
                  <span className={`tag-pill tag-pill--priority-${t.priority}`}>{t.priority}</span>
                </td>
                <td>{t.projectId ? projectName(t.projectId) : "—"}</td>
                <td>{t.dueDate || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: "auto" }}>
        <button
          type="button"
          className="btn"
          disabled={page === 0 || loading}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
        >
          ← Prev
        </button>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Page {(data?.number ?? 0) + 1} of {data?.totalPages ?? 1} · {data?.totalElements ?? 0} total
        </span>
        <button
          type="button"
          className="btn"
          disabled={loading || (data && page + 1 >= (data.totalPages || 1))}
          onClick={() => setPage((p) => p + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
