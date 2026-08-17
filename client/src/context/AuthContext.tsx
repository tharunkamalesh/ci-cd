import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { User, UserRole } from '../types';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: { firstName: string; lastName: string; phone?: string; avatarUrl?: string }) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shopzen_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('shopzen_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { success, error: showError } = useToast();

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('shopzen_token');
    if (!storedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data.success && res.data.data) {
        setUser(res.data.data);
        localStorage.setItem('shopzen_user', JSON.stringify(res.data.data));
      }
    } catch (err) {
      console.warn('Session expired or invalid token');
      localStorage.removeItem('shopzen_token');
      localStorage.removeItem('shopzen_user');
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token: receivedToken, user: receivedUser } = res.data.data;
        setToken(receivedToken);
        setUser(receivedUser);
        localStorage.setItem('shopzen_token', receivedToken);
        localStorage.setItem('shopzen_user', JSON.stringify(receivedUser));
        success(`Welcome back, ${receivedUser.firstName || 'Customer'}!`, 'Logged In');
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Login failed', 'Authentication Error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await api.post('/auth/register', data);
      if (res.data.success) {
        const { token: receivedToken, user: receivedUser } = res.data.data;
        setToken(receivedToken);
        setUser(receivedUser);
        localStorage.setItem('shopzen_token', receivedToken);
        localStorage.setItem('shopzen_user', JSON.stringify(receivedUser));
        success('Account created successfully! Enjoy shopping on ShopZen.', 'Welcome!');
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Registration failed', 'Registration Error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('shopzen_token');
    localStorage.removeItem('shopzen_user');
    setToken(null);
    setUser(null);
    success('You have been logged out successfully.', 'Logged Out');
  };

  const updateProfile = async (data: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
  }): Promise<boolean> => {
    try {
      const res = await api.put('/auth/profile', data);
      if (res.data.success) {
        if (user) {
          const updatedUser: User = {
            ...user,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone || user.phone,
            avatarUrl: data.avatarUrl || user.avatarUrl,
          };
          setUser(updatedUser);
          localStorage.setItem('shopzen_user', JSON.stringify(updatedUser));
        }
        success('Profile updated successfully', 'Saved');
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to update profile', 'Error');
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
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
