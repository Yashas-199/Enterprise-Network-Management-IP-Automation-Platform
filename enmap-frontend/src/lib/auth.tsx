import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from './api';
import type { AuthState } from './types';

const STORAGE_KEY = 'enmap-auth';

type AuthContextValue = {
  auth: AuthState | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (payload: { username: string; email: string; password: string; role?: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredAuth() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthState;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuth(readStoredAuth());
    setLoading(false);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    auth,
    loading,
    login: async (username, password) => {
      const response = await authApi.login({ username, password });
      const nextAuth: AuthState = {
        token: response.token,
        username: response.username,
        role: response.role
      };
      setAuth(nextAuth);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    },
    register: async (payload) => {
      await authApi.register(payload);
    },
    logout: () => {
      setAuth(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }), [auth, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}