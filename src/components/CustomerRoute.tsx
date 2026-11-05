import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRole } from "../lib/rbac";

/** Halaman khusus customer; tamu diarahkan ke /masuk lalu kembali ke halaman ini. */
export default function CustomerRoute({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!token || !user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/masuk?redirect=${redirect}`} replace />;
  }

  if (getRole(user) !== "customer") return <Navigate to="/" replace />;

  return <>{children}</>;
}
