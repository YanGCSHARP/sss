"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { AuthResult } from "./types";
import { setToken, removeToken } from "./token-store";

interface AuthState {
  user: AuthResult | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (result: AuthResult) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState>({
  user: null,
  isAuthenticated: false,
  loading: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthResult | null>(null);

  const login = useCallback((result: AuthResult) => {
    setToken(result.token);
    setUser(result);
  }, []);

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading: false,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
