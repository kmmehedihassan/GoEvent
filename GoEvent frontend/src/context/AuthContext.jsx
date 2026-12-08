import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const STORAGE_KEY = "goevent:user";
const AuthContext = createContext(null);

function readUser() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");

  const signIn = useCallback((u) => {
    const clean = { id: u.id, name: u.name, email: u.email, role: u.role };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    setUser(clean);
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const openAuth = useCallback((tab = "login") => {
    setAuthTab(tab);
    setAuthOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user ? user.role : null,
      isAdmin: !!user && user.role === "admin",
      isOrganizer: !!user && user.role === "organizer",
      isCustomer: !!user && user.role === "user",
      signIn,
      signOut,
      updateUser,
      authOpen,
      authTab,
      setAuthTab,
      openAuth,
      closeAuth: () => setAuthOpen(false),
    }),
    [user, signIn, signOut, updateUser, authOpen, authTab, openAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
