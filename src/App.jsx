import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import UserMenu from "./components/UserMenu.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import TasksScreen from "./pages/TasksScreen.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";

function Placeholder({ title }) {
  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <p style={{ color: "var(--text-muted)" }}>Coming next.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout topBarRight={<UserMenu />} />
              </ProtectedRoute>
            }
          >
            <Route path="/tasks" element={<TasksScreen />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/categories" element={<Placeholder title="Categories" />} />
            <Route path="/tags" element={<Placeholder title="Tags" />} />
          </Route>
          <Route path="*" element={<Navigate to="/tasks" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
