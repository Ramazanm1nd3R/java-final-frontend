import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import TopBar from "./TopBar.jsx";
import "./Layout.css";

export default function Layout({ topBarRight }) {
  return (
    <div className="layout">
      <TopBar rightSlot={topBarRight} />
      <div className="layout__body">
        <Sidebar />
        <main className="layout__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
