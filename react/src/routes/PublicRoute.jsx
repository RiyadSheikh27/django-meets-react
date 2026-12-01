import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";

import { ROUTES } from "@/constants/routes";
import { selectIsAuthenticated } from "@/features/auth/authSlice";

function PublicRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (isAuthenticated) {
    // ProtectedRoute যে "from" রেখে গিয়েছিল তা থাকলে সেখানে, না থাকলে /tasks-এ
    const from = location.state?.from;
    const target = from
      ? `${from.pathname}${from.search}${from.hash}`
      : ROUTES.TASKS;
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;