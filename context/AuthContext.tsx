"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { setAccessToken, clearAccessToken } from "@/lib/auth";
import { API, apiFetch } from "@/lib/api";

type User = {
  id: string;
  email: string;
  name?: string;
  provider?: string;
  profile_picture?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (token?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function restoreSession() {
    try {
      const refresh = await fetch(`${API}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!refresh.ok) {
        setUser(null);
        return;
      }

      const meRes = await apiFetch("/auth/me");
      if (!meRes.ok) {
        setUser(null);
        return;
      }

      const me = await meRes.json();
      if (!me?.id) {
        setUser(null);
        return;
      }

      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(token?: string) {
    if (token) setAccessToken(token);

    const res = await apiFetch("/auth/me");
    if (!res.ok) {
      setUser(null);
      throw new Error("Failed to fetch user profile");
    }

    const me = await res.json();
    if (!me?.id) {
      setUser(null);
      throw new Error("Invalid user profile response");
    }

    setUser(me);
  }

  async function logout() {
    await fetch(`${API}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    clearAccessToken();
    setUser(null);
  }

  useEffect(() => {
    restoreSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
