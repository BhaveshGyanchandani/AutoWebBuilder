'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthUserDto } from '@website-platform/types';
import { authRequest, logoutRequest, refreshSession } from './api';

interface AuthState {
  user: AuthUserDto | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, businessName: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);

  // On first load, try to resume a session from the refresh cookie.
  useEffect(() => {
    let alive = true;
    refreshSession().then((s) => {
      if (!alive) return;
      setUser(s?.user ?? null);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setUser((await authRequest('/auth/login', { email, password })).user);
  }, []);
  const register = useCallback(async (email: string, password: string, businessName: string) => {
    setUser((await authRequest('/auth/register', { email, password, businessName })).user);
  }, []);
  const loginWithGoogle = useCallback(async (credential: string) => {
    setUser((await authRequest('/auth/google', { credential })).user);
  }, []);
  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, loginWithGoogle }), [user, loading, login, register, logout, loginWithGoogle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}
