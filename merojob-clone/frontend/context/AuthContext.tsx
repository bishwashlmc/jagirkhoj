'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface UserProfile {
  id: string;
  full_name?: string;
  company_name?: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (token: string, role: string, userId: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchUserProfile = async (role: string, uid: string) => {
    try {
      const endpoint = role === 'employer' ? `/employers/${uid}` : `/users/${uid}`;
      const res = await api.get(endpoint);
      setUser({
        id: uid,
        email: res.data.email,
        role: role,
        full_name: res.data.full_name,
        company_name: res.data.company_name,
      });
    } catch (err) {
      console.error('Failed to resolve auth profile session:', err);
      logout();
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('token');
          const role = localStorage.getItem('role');
          const userId = localStorage.getItem('user_id');

          if (token && role && userId) {
            await fetchUserProfile(role, userId);
          }
        }
      } catch (err) {
        console.error('Silent error during auth initialization:', err);
      } finally {
        // Guaranteed: Loading is set to false even if the backend is down or throws errors
        setLoading(false);
      }
    };
    initializeAuth();
  }, []);

  const login = async (token: string, role: string, userId: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('user_id', userId);
    await fetchUserProfile(role, userId);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    router.push('/');
  };

  const refreshUser = async () => {
    const role = localStorage.getItem('role');
    const userId = localStorage.getItem('user_id');
    if (role && userId) {
      await fetchUserProfile(role, userId);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be nested within an AuthProvider');
  }
  return context;
}