import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import client, { setAuthToken } from "../api/client.js";

const AuthContext = createContext(null);

const STORAGE_KEY = "work4village_token";

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(STORAGE_KEY));

  const setToken = useCallback((t) => {
    if (t) {
      localStorage.setItem(STORAGE_KEY, t);
      setAuthToken(t);
      setTokenState(t);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setAuthToken(null);
      setTokenState(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      client
        .get("/auth/me")
        .then((res) => setUser(res.data.user))
        .catch(() => setToken(null))
        .finally(() => setLoading(false));
    } else {
      setAuthToken(null);
      setLoading(false);
    }
  }, [token, setToken]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await client.post("/auth/login", { email, password });
      setToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [setToken]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await client.post("/auth/register", payload);
      setToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [setToken]
  );

  const logout = useCallback(() => {
    setToken(null);
  }, [setToken]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      register,
      logout,
      isAuthenticated: !!token && !!user,
      isAdmin: user?.role === "admin",
      isPengawas: user?.role === "pengawas",
    }),
    [token, user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus di dalam AuthProvider");
  }
  return ctx;
}
