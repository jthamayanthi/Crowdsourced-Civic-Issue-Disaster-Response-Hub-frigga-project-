import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('cc_token')));

  useEffect(() => {
    if (!localStorage.getItem('cc_token')) return;
    authApi
      .me()
      .then((r) => setUser(r.user))
      .catch(() => localStorage.removeItem('cc_token'))
      .finally(() => setLoading(false));
  }, []);

  const finish = useCallback((res) => {
    localStorage.setItem('cc_token', res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback((body) => authApi.login(body).then(finish), [finish]);
  const register = useCallback((body) => authApi.register(body).then(finish), [finish]);
  const logout = useCallback(() => {
    localStorage.removeItem('cc_token');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
