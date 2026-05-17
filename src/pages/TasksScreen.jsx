import { useState } from "react";
import TasksPage from "./TasksPage.jsx";
import TaskFormModal from "./TaskFormModal.jsx";

export default function TasksScreen() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setFormOpen(true);
  };

  return (
    <>
      <TasksPage
        refreshKey={refreshKey}
        onCreateClick={openCreate}
        onSelectTask={openEdit}
      />
      <TaskFormModal
        open={formOpen}
        task={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </>
  );
}
