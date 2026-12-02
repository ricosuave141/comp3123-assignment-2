import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setUnauthorizedHandler, tokenStore } from '../api/client';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initial state is read from localStorage so the session survives a page refresh.
  const [token, setToken] = useState(() => tokenStore.get());
  const [user, setUser] = useState(() => tokenStore.getUser());
  const navigate = useNavigate();

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      toast.warn('Your session has expired. Please log in again.', { toastId: 'session-expired' });
      navigate('/login', { replace: true });
    });
  }, [clearSession, navigate]);

  const login = useCallback(async (identifier, password) => {
    const data = await authApi.login(identifier, password);
    tokenStore.set(data.jwt_token, data.user);
    setToken(data.jwt_token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    toast.info('You have been logged out.');
    // replace: the protected page is removed from history, and ProtectedRoute blocks it anyway.
    navigate('/login', { replace: true });
  }, [clearSession, navigate]);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, logout, signup: authApi.signup }),
    [token, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
