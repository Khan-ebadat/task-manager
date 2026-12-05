import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getMe,
  login as loginRequest,
  register as registerRequest,
  resetPassword as resetPasswordRequest,
} from '../services/authService';
import { clearSession, getStoredUser, getToken, saveSession } from './authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [initializing, setInitializing] = useState(() => Boolean(getToken()));

  // Validate a stored token when the app loads
  useEffect(() => {
    let active = true;

    if (!getToken()) {
      setInitializing(false);
      return () => {
        active = false;
      };
    }

    (async () => {
      try {
        const res = await getMe();
        if (!active) return;
        setUser(res.data.user);
        saveSession(getToken(), res.data.user);
      } catch {
        if (!active) return;
        clearSession();
        setUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginRequest(credentials);
    saveSession(res.data.token, res.data.user);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerRequest(payload);
    saveSession(res.data.token, res.data.user);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const resetPassword = useCallback(async (token, password) => {
    const res = await resetPasswordRequest(token, password);
    if (res.data?.token && res.data?.user) {
      saveSession(res.data.token, res.data.user);
      setUser(res.data.user);
    }
    return res.data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, initializing, login, register, resetPassword, logout }),
    [user, initializing, login, register, resetPassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
