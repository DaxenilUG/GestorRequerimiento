"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { loginRequest, registerRequest } from "@/services/authService";
import {
  clearStoredSession,
  getStoredSession,
  setStoredSession
} from "@/utils/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedSession = getStoredSession();

    if (storedSession) {
      setUser(storedSession.user || null);
      setToken(storedSession.token || null);
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredSession();
      setUser(null);
      setToken(null);
      router.replace("/login");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [router]);

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    const nextSession = {
      token: response.data.token,
      user: response.data.user
    };

    setStoredSession(nextSession);
    setUser(nextSession.user);
    setToken(nextSession.token);

    return nextSession.user;
  };

  const register = async (payload) => {
    const response = await registerRequest(payload);

    return response.data;
  };

  const logout = () => {
    clearStoredSession();
    setUser(null);
    setToken(null);
    router.replace("/login");
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isReady,
      login,
      register,
      logout
    }),
    [isReady, token, user]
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
