import { useTheme } from "../theme/ThemeContext.jsx";
import "./TopBar.css";

export default function TopBar({ rightSlot }) {
  const { theme, toggle } = useTheme();

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__logo" />
        <span className="topbar__title">OspanRamazan ToDo</span>
      </div>

      <div className="topbar__right">
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={toggle}
          title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
        {rightSlot}
      </div>
    </header>
  );
}
