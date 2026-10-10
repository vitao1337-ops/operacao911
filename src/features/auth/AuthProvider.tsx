import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import type { Profile } from '../../lib/types';

type AuthValue = { user: User | null; profile: Profile | null; isAdmin: boolean; loading: boolean; error: string; refresh: () => Promise<void>; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  const revision = useRef(0);
  const invalidate = useCallback(() => { revision.current++; }, []);
  const refresh = useCallback(async () => {
    if (!supabase) return;
    const seq = ++revision.current;
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (seq !== revision.current) return;
      if (userError || !data.user) {
        setUser(null); setProfile(null); setIsAdmin(false);
        if (userError && userError.name !== 'AuthSessionMissingError') setError('Não conseguimos validar sua sessão. Entre novamente.');
        return;
      }
      setUser(data.user);
      const [p, role] = await Promise.all([
        supabase.from('profiles').select('id,display_name,bio,goal').eq('id',data.user.id).maybeSingle(),
        supabase.rpc('current_user_is_admin'),
      ]);
      if (seq !== revision.current) return;
      setProfile(p.data as Profile | null); setIsAdmin(!role.error && role.data === true);
      setError(p.error ? 'Não foi possível carregar seu perfil. Tente novamente.' : '');
    } catch { if (seq === revision.current) setError('Não conseguimos conectar ao seu espaço. Tente novamente.'); }
    finally { if (seq === revision.current) setLoading(false); }
  }, []);
  useEffect(() => {
    let mounted=true;
    queueMicrotask(() => { if(mounted) void refresh(); });
    const subscription = supabase?.auth.onAuthStateChange(() => {
      // Work outside Supabase's auth callback lock to avoid nested auth deadlocks.
      queueMicrotask(() => { void refresh(); });
    });
    return () => { mounted=false; invalidate(); subscription?.data.subscription.unsubscribe(); };
  }, [refresh,invalidate]);
  const signOut = async () => {
    if (supabase) { const { error: e } = await supabase.auth.signOut(); if (e) throw new Error('Não foi possível sair. Tente novamente.'); }
    revision.current++; setUser(null); setProfile(null); setIsAdmin(false);
  };
  return <AuthContext.Provider value={{ user, profile, isAdmin, loading, error, refresh, signOut }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const ctx = useContext(AuthContext); if (!ctx) throw new Error('AuthProvider ausente'); return ctx; }
