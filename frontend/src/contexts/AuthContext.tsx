import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    neighborhood?: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStoragedData() {
      const storedToken = localStorage.getItem("@ReUsa:token");
      const storedUser = localStorage.getItem("@ReUsa:user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));

        try {
          // Revalida a sessão com o backend
          const response = await api.get("/auth/me");
          setUser(response.data.user);
          localStorage.setItem("@ReUsa:user", JSON.stringify(response.data.user));
        } catch {
          logout();
        }
      }
      setIsLoading(false);
    }

    loadStoragedData();

    const handleAuthExpired = () => {
      logout();
    };

    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });
    const { token: receivedToken, user: receivedUser } = response.data;

    setToken(receivedToken);
    setUser(receivedUser);

    localStorage.setItem("@ReUsa:token", receivedToken);
    localStorage.setItem("@ReUsa:user", JSON.stringify(receivedUser));
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    neighborhood?: string;
  }) => {
    const response = await api.post("/auth/register", data);
    const { token: receivedToken, user: receivedUser } = response.data;

    setToken(receivedToken);
    setUser(receivedUser);

    localStorage.setItem("@ReUsa:token", receivedToken);
    localStorage.setItem("@ReUsa:user", JSON.stringify(receivedUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("@ReUsa:token");
    localStorage.removeItem("@ReUsa:user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

