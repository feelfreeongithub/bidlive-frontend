import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still checking the saved token after a refresh
  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-stone-500">
        Loading…
      </div>
    );
  }

  // Not logged in: go to login, and remember where they wanted to go
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Logged in, but the wrong role
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm font-semibold text-brand">403</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Access denied
        </h1>
        <p className="text-sm text-stone-600">
          This page is only for {roles.join(" or ")} accounts. You're logged in
          as a {user.role}.
        </p>
        <Link
          to="/"
          className="mt-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Back to live auctions
        </Link>
      </div>
    );
  }

  return <Outlet />;
}
