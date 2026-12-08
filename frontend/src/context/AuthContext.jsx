import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = [
  { name: 'Sophia Martinez', email: 'sophia@eco.com', role: 'User', location: 'Brooklyn, NY' },
  { name: 'Liam Chen', email: 'liam@eco.com', role: 'User', location: 'Manhattan, NY' },
  { name: 'Emma Watson', email: 'emma@eco.com', role: 'User', location: 'Queens, NY' },
  { name: 'Noah Patel', email: 'noah@eco.com', role: 'User', location: 'Jersey City, NJ' },
  { name: 'Admin Moderator', email: 'admin@threadswap.com', role: 'Admin', location: 'HQ New York' }
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('threadswap_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const res = await api.getProfile();
          if (res.success) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to authenticate stored token:', err);
          logout();
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    if (res.success) {
      localStorage.setItem('threadswap_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async userData => {
    const res = await api.register(userData);
    if (res.success) {
      localStorage.setItem('threadswap_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('threadswap_token');
    setToken(null);
    setUser(null);
  };

  const demoLogin = async email => {
    const password = email.startsWith('admin') ? 'admin123' : 'user123';
    return await login(email, password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        demoLogin,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
