import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User, LoginRequest } from "../types/auth";
import { authService } from "../services/authService";
import { AuthContext } from "./AuthContextValue";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const login = async (data: LoginRequest) => {
    const response = await authService.login(data);

    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));

    setToken(response.token);
    setUser(response.user);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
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
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}