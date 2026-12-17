import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import toast from "react-hot-toast";
import type { User, LoginRequest } from "../types/auth";
import { authService } from "../services/authService";
import { AuthContext } from "./AuthContextValue";
import { getErrorMessage } from "../utils/getErrorMessage";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(() => !localStorage.getItem("token"));

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    authService.getCurrentUser()
      .then((currentUser) => {
        if (active) {
          localStorage.setItem("user", JSON.stringify(currentUser));
          setUser(currentUser);
        }
      })
      .catch((profileError: unknown) => {
        if (active) {
          setUser(null);
          toast.error(getErrorMessage(profileError, "Your session could not be verified. Please sign in again."));
        }
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = async (data: LoginRequest): Promise<User> => {
    const response = await authService.login(data);

    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));
    setToken(response.token);
    setUser(response.user);
    setIsReady(true);
    return response.user;
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setIsReady(true);
  }, []);

  useEffect(() => {
    const handleExpiredSession = () => {
      logout();
    };
    window.addEventListener("cinebook:auth-expired", handleExpiredSession);
    return () => window.removeEventListener("cinebook:auth-expired", handleExpiredSession);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user && isReady),
        isReady,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}