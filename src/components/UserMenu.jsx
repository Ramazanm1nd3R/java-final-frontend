import { useAuth } from "../auth/AuthContext.jsx";
import "./UserMenu.css";

export default function UserMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <div className="user-menu">
      <div className="user-menu__info">
        <span className="user-menu__name">{user.username}</span>
        <span className="user-menu__role">{user.role}</span>
      </div>
      <button type="button" className="btn btn--ghost" onClick={logout}>
        Log out
      </button>
    </div>
  );
}
