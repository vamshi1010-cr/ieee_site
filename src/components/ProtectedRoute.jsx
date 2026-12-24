import { Navigate } from "react-router-dom";
import { useUser } from "../features/authentication/useUser";
import Status from "./Status";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useUser();
  if (isLoading) return <Status>Checking your login...</Status>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
