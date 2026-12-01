import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";

import { ROUTES } from "@/constants/routes";
import { selectIsAuthenticated } from "@/features/auth/authSlice";

function ProtectedRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  // useLocation: বর্তমান URL-এর তথ্য (pathname, search, hash)
  const location = useLocation();

  if (!isAuthenticated) {
    // replace: history-তে এই "বন্ধ" পেজ জমা হয় না, তাই Back চাপলে লুপে পড়ি না
    // state.from: যেখানে যেতে চাইছিল, লগইনের পর ঠিক সেখানে ফেরানোর জন্য
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  // লগইন আছে: ভেতরের route-গুলো দেখাও
  return <Outlet />;
}

export default ProtectedRoute;