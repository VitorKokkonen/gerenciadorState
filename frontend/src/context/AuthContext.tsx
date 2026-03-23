import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import api from "../services/api";

type User = {
  id: number;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  async function loadUser() {
    const response = await api.get("/me");
    setUser(response.data);
  }

  async function signIn(email: string, password: string) {
    setIsLoading(true);

    try {
      const response = await api.post("/login", { email, password });
      const accessToken = response.data.accessToken;

      localStorage.setItem("token", accessToken);
      await loadUser();
    } finally {
      setIsLoading(false);
    }
  }

  async function signOut() {
    try {
      await api.post("/logout");
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function bootstrapAuth() {
      setIsLoading(true);

      try {
        const token = localStorage.getItem("token");

        if (token) {
          await loadUser();
        } else {
          const response = await axios.post(
            "http://localhost:3000/refresh",
            {},
            { withCredentials: true }
          );

          const newAccessToken = response.data.accessToken;
          localStorage.setItem("token", newAccessToken);

          await loadUser();
        }
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    bootstrapAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext deve ser usado dentro de AuthProvider");
  }

  return context;
}