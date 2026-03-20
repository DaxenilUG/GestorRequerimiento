"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { loginRequest, registerRequest } from "@/services/authService";

const AuthContext = createContext(null);
const STORAGE_KEY = "gestor_requerimiento_session";

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedSession = window.localStorage.getItem(STORAGE_KEY);

    if (storedSession) {
      try {
        setUser(JSON.parse(storedSession));
      } catch (error) {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsReady(true);
  }, []);

  const login = async (credentials) => {
    const response = await loginRequest(credentials);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
    setUser(response.data);

    return response.data;
  };

  const register = async (payload) => {
    const response = await registerRequest(payload);

    return response.data;
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    router.replace("/login");
  };

  const value = useMemo(
    () => ({
      user,
      isReady,
      login,
      register,
      logout
    }),
    [isReady, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}
