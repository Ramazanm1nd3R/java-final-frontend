import { useState } from "react";
import TasksPage from "./TasksPage.jsx";

export default function TasksScreen() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <TasksPage
      refreshKey={refreshKey}
      onCreateClick={() => alert("Create dialog: coming next")}
      onSelectTask={(t) => alert(`Selected task #${t.id} — detail view coming next`)}
    />
  );
}
