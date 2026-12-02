import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { api, apiAuth } from './api';

interface Session {
  username: string;
  expiresAt: number;
}

interface Auth {
  session: Session | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);

  const logout = useCallback(() => {
    apiAuth.token = null;
    setSession(null);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await api.login(username, password);
    apiAuth.token = result.accessToken;
    setSession({ username, expiresAt: Date.now() + result.expiresIn * 1000 });
  }, []);

  useEffect(() => {
    apiAuth.onUnauthorized = logout;
  }, [logout]);

  // the token is useless after exp, so end the session then rather than waiting for a 401
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(logout, session.expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [session, logout]);

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  return session ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
