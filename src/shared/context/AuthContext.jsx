import { createContext, useContext, useEffect, useState } from "react";

import { clearAuthSession, getAccessToken, getStoredUser, saveAuthSession } from "../lib/auth";

const AuthContext = createContext(null);

// Sesi tersimpan hanya dipakai bila milik mentor; selain itu dibersihkan.
function readSession() {
  try {
    const token = getAccessToken();
    const user = getStoredUser();
    if (token && user?.role === "mentor") return { token, user };
  } catch {
    // Storage tidak bisa dibaca: anggap belum login.
  }
  clearAuthSession();
  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ token: null, user: null });
  const [loading, setLoading] = useState(true); // true sampai sesi dipulihkan dari storage

  function logout() {
    clearAuthSession();
    setSession({ token: null, user: null });
  }

  useEffect(() => {
    setSession(readSession());
    setLoading(false);

    // api.js sudah menghapus sesi tersimpan sebelum mengirim event ini (401)
    const handleUnauthorized = () => setSession({ token: null, user: null });
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  function loginSession(token, user) {
    if (user?.role !== "mentor") throw new Error("Hanya akun mentor yang dapat login.");
    saveAuthSession({ access_token: token, user });
    setSession({ token, user });
  }

  function updateUser(changes) {
    const user = { ...session.user, ...changes };
    saveAuthSession({ access_token: session.token, user });
    setSession({ ...session, user });
  }

  const value = {
    user: session.user,
    token: session.token,
    loading,
    isAuthenticated: Boolean(session.token && session.user),
    loginSession,
    updateUser,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  return context;
}
