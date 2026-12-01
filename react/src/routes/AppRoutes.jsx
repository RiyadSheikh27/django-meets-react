import { Navigate, Route, Routes } from "react-router";

import AuthLayout from "@/components/layout/AuthLayout";
import MainLayout from "@/components/layout/MainLayout";
import { ROUTES } from "@/constants/routes";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import TaskDetailsPage from "@/pages/TaskDetailsPage";
import TaskListPage from "@/pages/TaskListPage";
import ProtectedRoute from "@/routes/ProtectedRoute";
import PublicRoute from "@/routes/PublicRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route
        path={ROUTES.HOME}
        element={<Navigate to={ROUTES.TASKS} replace />}
      />

      {/* শুধু লগইন-না-করা ব্যবহারকারীর জন্য। layout route-এর ভেতরে layout route */}
      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        </Route>
      </Route>

      {/* শুধু লগইন-করা ব্যবহারকারীর জন্য */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path={ROUTES.TASKS} element={<TaskListPage />} />
          <Route path={ROUTES.TASK_DETAILS} element={<TaskDetailsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;