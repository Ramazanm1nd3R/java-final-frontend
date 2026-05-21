# OspanRamazan ToDo — Frontend

React + Vite frontend for the Spring Boot ToDo backend. Postman-like UI
(white + orange light theme, dark gray + orange dark theme) covering exactly
what the backend exposes: auth, projects, tasks, categories, tags, comments
and file attachments.

## Stack

- React 19 + Vite 8
- React Router 7
- axios
- Plain CSS with theme tokens (`[data-theme="dark"]`)

## Run

The backend must be reachable at `http://localhost:8080` (default for
`docker compose up` in the sibling `ToDo/` project).

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` and
`/actuator` to the backend, so there is no CORS dance.

Override the backend target if needed:

```bash
VITE_API_PROXY=http://localhost:9090 npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Project layout

```
src/
├── api/            axios client + per-resource endpoint helpers
├── auth/           AuthContext, ProtectedRoute
├── components/     TopBar, Sidebar, Layout, Modal, UserMenu, ui.css, Table.css
├── pages/          LoginPage, RegisterPage, TasksScreen, TasksPage,
│                   TaskFormModal, ProjectsPage, CategoriesPage, TagsPage
├── theme/          ThemeContext (light/dark, persisted to localStorage)
├── App.jsx         Route tree
├── index.css       CSS variables and global reset
└── main.jsx        ReactDOM root
```

## What is covered

| Backend feature | Where it lives in the UI |
| --- | --- |
| `POST /api/auth/register` | `RegisterPage` |
| `POST /api/auth/login` | `LoginPage` |
| `GET /api/users/me` | bootstrap in `AuthContext` + `UserMenu` |
| `GET /api/tasks` with paging/sort/search/filter | `TasksPage` toolbar + table |
| `POST/PUT/DELETE /api/tasks` | `TaskFormModal` Details tab + Delete button |
| `GET/POST/DELETE /api/comments` | `TaskFormModal` Comments tab |
| `GET/POST /api/attachments` | `TaskFormModal` Attachments tab |
| `/api/attachments/{id}/download` | Download link per attachment |
| `GET/POST/PUT/DELETE /api/projects` | `ProjectsPage` |
| `GET/POST/PUT/DELETE /api/categories` | `CategoriesPage` |
| `GET/POST/PUT/DELETE /api/tags` | `TagsPage` |

## Theming

CSS variables defined in `src/index.css`. `ThemeContext` toggles
`data-theme="dark"` on `<html>` and persists the choice. The orange accent
is shared by both themes — the surrounding surfaces flip between
white and dark gray.
