import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../../shared/context/AuthContext";
import Spinner from "../../../shared/ui/Spinner";

export default function ProtectedRoute() {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  // AuthContext masih membaca sesi dari storage
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div role="status" className="text-accent-dark">
          <Spinner size={28} />
          <span className="sr-only">Memeriksa sesi...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace state={{ from: location }} />;

  // Lapisan kedua setelah pengecekan saat login: hanya mentor
  if (user?.role !== "mentor") return <Navigate to="/" replace />;

  return <Outlet />;
}
