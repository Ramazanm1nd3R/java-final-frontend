import client from "./client.js";

export const authApi = {
  login: (body) => client.post("/api/auth/login", body).then((r) => r.data),
  register: (body) => client.post("/api/auth/register", body).then((r) => r.data),
  me: () => client.get("/api/users/me").then((r) => r.data),
};

export const projectApi = {
  list: (params = {}) => client.get("/api/projects", { params }).then((r) => r.data),
  get: (id) => client.get(`/api/projects/${id}`).then((r) => r.data),
  create: (body) => client.post("/api/projects", body).then((r) => r.data),
  update: (id, body) => client.put(`/api/projects/${id}`, body).then((r) => r.data),
  remove: (id) => client.delete(`/api/projects/${id}`).then((r) => r.data),
};

export const taskApi = {
  search: (params = {}) => client.get("/api/tasks", { params }).then((r) => r.data),
  get: (id) => client.get(`/api/tasks/${id}`).then((r) => r.data),
  create: (body) => client.post("/api/tasks", body).then((r) => r.data),
  update: (id, body) => client.put(`/api/tasks/${id}`, body).then((r) => r.data),
  remove: (id) => client.delete(`/api/tasks/${id}`).then((r) => r.data),
};

export const categoryApi = {
  list: () => client.get("/api/categories").then((r) => r.data),
  create: (body) => client.post("/api/categories", body).then((r) => r.data),
  update: (id, body) => client.put(`/api/categories/${id}`, body).then((r) => r.data),
  remove: (id) => client.delete(`/api/categories/${id}`).then((r) => r.data),
};

export const tagApi = {
  list: () => client.get("/api/tags").then((r) => r.data),
  create: (body) => client.post("/api/tags", body).then((r) => r.data),
  update: (id, body) => client.put(`/api/tags/${id}`, body).then((r) => r.data),
  remove: (id) => client.delete(`/api/tags/${id}`).then((r) => r.data),
};

export const commentApi = {
  byTask: (taskId) => client.get("/api/comments", { params: { taskId } }).then((r) => r.data),
  create: (body) => client.post("/api/comments", body).then((r) => r.data),
  remove: (id) => client.delete(`/api/comments/${id}`).then((r) => r.data),
};

export const attachmentApi = {
  byTask: (taskId) => client.get("/api/attachments", { params: { taskId } }).then((r) => r.data),
  upload: (taskId, file) => {
    const form = new FormData();
    form.append("file", file);
    return client
      .post("/api/attachments/upload", form, {
        params: { taskId },
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  downloadUrl: (id) => `${client.defaults.baseURL}/api/attachments/${id}/download`,
};
