import { useNavigate } from "react-router-dom";
import { logoutUser } from "../services/auth";

export function useLogout() {
  const navigate = useNavigate();
  return async () => {
    await logoutUser();
    navigate("/login");
  };
}
