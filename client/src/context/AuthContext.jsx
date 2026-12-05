import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '../api';

const TOKEN_KEY = 'zerno-admin-token';
const EXPIRES_KEY = 'zerno-admin-expires';

const AuthContext = createContext(null);

function readSession() {
  const token = window.sessionStorage.getItem(TOKEN_KEY) || '';
  const expiresAt = window.sessionStorage.getItem(EXPIRES_KEY) || '';
  if (!token || !expiresAt || new Date(expiresAt).getTime() <= Date.now()) {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(EXPIRES_KEY);
    return { token: '', expiresAt: '' };
  }
  return { token, expiresAt };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(EXPIRES_KEY);
    setSession({ token: '', expiresAt: '' });
  }, []);

  const login = useCallback(async (password) => {
    const response = await api.login(password);
    window.sessionStorage.setItem(TOKEN_KEY, response.token);
    window.sessionStorage.setItem(EXPIRES_KEY, response.expiresAt);
    setSession({ token: response.token, expiresAt: response.expiresAt });
    return response;
  }, []);

  useEffect(() => {
    if (!session.expiresAt) return undefined;
    const delay = new Date(session.expiresAt).getTime() - Date.now();
    if (delay <= 0) {
      logout();
      return undefined;
    }
    const timer = window.setTimeout(logout, Math.min(delay, 2_147_000_000));
    return () => window.clearTimeout(timer);
  }, [session.expiresAt, logout]);

  const value = useMemo(
    () => ({
      token: session.token,
      expiresAt: session.expiresAt,
      isAuthenticated: Boolean(session.token),
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return context;
}
