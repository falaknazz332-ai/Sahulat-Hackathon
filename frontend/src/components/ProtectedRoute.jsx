import { Navigate, Outlet } from "react-router-dom";
import { useAuth, homeFor } from "../context/AuthContext";

// <ProtectedRoute /> = must be logged in. <ProtectedRoute roles={["admin"]} /> = must also have the role.
// This only decides what the UI shows. The server still checks every request.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
