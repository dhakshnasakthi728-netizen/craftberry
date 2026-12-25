import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { Profile } from '../types';
import { getProfile, signOut as authSignOut } from '../services/auth';
import { supabase } from '../services/supabase';

interface AuthState {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  isOwner: boolean;
  isCustomer: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!supabase) {
      setProfile(null);
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setProfile(null);
      return;
    }
    try {
      setProfile(await getProfile(data.user.id));
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    let requestId = 0;

    const applySession = async (nextSession: Session | null) => {
      const currentRequest = ++requestId;
      if (!mounted) return;
      setSession(nextSession);

      if (!nextSession?.user) {
        if (!mounted || currentRequest !== requestId) return;
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const nextProfile = await getProfile(nextSession.user.id);
        if (!mounted || currentRequest !== requestId) return;
        setProfile(nextProfile);
      } catch {
        if (!mounted || currentRequest !== requestId) return;
        setProfile(null);
      } finally {
        if (mounted && currentRequest === requestId) setLoading(false);
      }
    };

    void supabase.auth.getSession().then(({ data }) => applySession(data.session ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void applySession(nextSession);
    });

    return () => {
      mounted = false;
      requestId += 1;
      listener.subscription.unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    await authSignOut();
    setProfile(null);
    setSession(null);
  }, []);

  const value: AuthState = {
    user: session?.user ?? null,
    session,
    profile,
    loading,
    isOwner: profile?.role === 'owner',
    isCustomer: profile?.role === 'customer',
    refreshProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
