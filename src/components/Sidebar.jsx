import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const NAV = [
  { to: "/tasks", label: "Tasks" },
  { to: "/projects", label: "Projects" },
  { to: "/categories", label: "Categories" },
  { to: "/tags", label: "Tags" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__section-label">Workspace</div>
      <nav className="sidebar__nav">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__link${isActive ? " sidebar__link--active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
