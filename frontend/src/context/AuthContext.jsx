import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '@/services/api';
import { DEMO_CREDENTIALS } from '@/utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      
      let userData = { email, role: 'mentor' };
      localStorage.setItem('token', access_token);
      setToken(access_token);

      try {
        const meRes = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${access_token}` }
        });
        userData = meRes.data;
      } catch {
        // fallback role check from email if me fails
        if (email.includes('admin')) {
          userData.role = 'admin';
        }
      }
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return true;
    } catch (err) {
      if (email === DEMO_CREDENTIALS?.mentor?.email && password === DEMO_CREDENTIALS?.mentor?.password) {
        const userData = { email, role: 'mentor', id: 'mentor-001', full_name: 'Dr. Mentor Singh' };
        const mockToken = 'mock-jwt-mentor-token';
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(mockToken);
        setUser(userData);
        return true;
      } else if (email === DEMO_CREDENTIALS?.admin?.email && password === DEMO_CREDENTIALS?.admin?.password) {
        const userData = { email, role: 'admin', id: 'admin-001', full_name: 'Admin User' };
        const mockToken = 'mock-jwt-admin-token';
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(mockToken);
        setUser(userData);
        return true;
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ email, password, full_name, role = 'mentor' }) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { email, password, full_name, role });
      const { access_token } = response.data;
      const userData = { email, role, full_name };
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(access_token);
      setUser(userData);
      return true;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
