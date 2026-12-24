import { startTransition } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Both updates must land in the same render. Otherwise ProtectedRoute sees the
  // signed-out user first and redirects to /auth instead of the home page.
  return () =>
    startTransition(() => {
      navigate("/");
      logout();
    });
}
