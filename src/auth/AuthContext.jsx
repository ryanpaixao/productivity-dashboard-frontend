import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import * as authAPI from '../api/authAPI';
import { getToken, setToken, clearToken, LOGOUT_EVENT } from './tokenStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState(getToken);

  // Cached tasks, habits and moods belong to whoever was signed in, so drop
  // them whenever the user changes.
  const startSession = useCallback((newToken) => {
    queryClient.clear();
    setToken(newToken);
    setTokenState(newToken);
  }, [queryClient]);

  const logout = useCallback(() => {
    clearToken();
    queryClient.clear();
    setTokenState(null);
  }, [queryClient]);

  // The API client signals an expired or invalid token with this event.
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logout);
    return () => window.removeEventListener(LOGOUT_EVENT, logout);
  }, [logout]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    startSession(data.token);
  };

  const register = async (userData) => {
    const { data } = await authAPI.register(userData);
    startSession(data.token);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn: Boolean(token), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
};
