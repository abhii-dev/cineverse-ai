import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginUser, registerUser, fetchMe } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('cineverse_token');
    const cachedUser = localStorage.getItem('cineverse_user');

    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {
        // ignore parse error
      }
    }

    if (token) {
      fetchMe()
        .then((freshUser) => {
          setUser(freshUser);
          localStorage.setItem('cineverse_user', JSON.stringify(freshUser));
        })
        .catch(() => {
          localStorage.removeItem('cineverse_token');
          localStorage.removeItem('cineverse_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem('cineverse_token', data.token);
    localStorage.setItem('cineverse_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('cineverse_token', data.token);
    localStorage.setItem('cineverse_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cineverse_token');
    localStorage.removeItem('cineverse_user');
    setUser(null);
  }, []);

  const updateUserLocal = useCallback((updated) => {
    setUser(updated);
    localStorage.setItem('cineverse_user', JSON.stringify(updated));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUserLocal, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
