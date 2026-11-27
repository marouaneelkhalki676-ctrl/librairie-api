// Route protégée : exige une connexion (et éventuellement un rôle staff)
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, staffOnly = false }) {
  const { isAuthenticated, isStaff } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirection vers la connexion en conservant la destination
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  if (staffOnly && !isStaff) {
    return <Navigate to="/" replace />;
  }

  return children;
}
