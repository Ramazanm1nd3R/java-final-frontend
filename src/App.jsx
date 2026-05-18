import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import UserMenu from "./components/UserMenu.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import TasksScreen from "./pages/TasksScreen.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import TagsPage from "./pages/TagsPage.jsx";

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
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/tags" element={<TagsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/tasks" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
