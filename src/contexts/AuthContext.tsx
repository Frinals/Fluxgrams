import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, Profile } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

// ВСТАВЬ СЮДА ID СВОЕГО ОФИЦИАЛЬНОГО КАНАЛА
const DEFAULT_CHANNEL_ID = 'ТВОЙ_UUID_КАНАЛА_ЗДЕСЬ'; 

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  needsEmailVerification: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; needsVerification?: boolean }>;  
  signUp: (email: string, password: string, username: string, displayName: string) => Promise<{ error: string | null; needsVerification?: boolean }>;
  verifyOtp: (email: string, token: string) => Promise<{ error: string | null }>;
  resendOtp: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
  
  const [profile, setProfile] = useState<Profile | null>(() => {
    const cached = localStorage.getItem('cached_profile');
    return cached ? JSON.parse(cached) : null;
  });

  const fetchProfile = async (uid: string) => {
    if (!navigator.onLine) return; 
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
      if (!error && data) {
        setProfile(data as Profile);
        localStorage.setItem('cached_profile', JSON.stringify(data));
      }
    } catch (err) { console.error(err); }
  };

  // --- ФУНКЦИЯ АВТОПОДПИСКИ ---
  const autoJoinDefaultChannel = async (uid: string) => {
    if (!navigator.onLine) return;
    try {
      // 1. Проверяем, есть ли уже подписка
      const { data: existingMember } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', DEFAULT_CHANNEL_ID)
        .eq('user_id', uid)
        .maybeSingle();

      // 2. Если нет — добавляем
      if (!existingMember) {
        await supabase.from('group_members').insert({
          group_id: DEFAULT_CHANNEL_ID,
          user_id: uid,
          role: 'member'
        });
      }
    } catch (e) {
      console.error("Ошибка автоподписки:", e);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      if (!navigator.onLine && profile) {
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (isMounted) {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        if (session?.user) {
          fetchProfile(session.user.id);
          autoJoinDefaultChannel(session.user.id); // <-- ВЫЗЫВАЕМ АВТОПОДПИСКУ
        }
      }
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) {
        fetchProfile(session.user.id);
        autoJoinDefaultChannel(session.user.id); // <-- ВЫЗЫВАЕМ АВТОПОДПИСКУ
      } else {
        setProfile(null); 
        localStorage.removeItem('cached_profile');
      }
    });

    return () => { isMounted = false; listener.subscription.unsubscribe(); };
  }, []);

  // ... (Остальные функции signIn, signUp, signOut и т.д. оставь без изменений, как было)
  // Просто убедись, что они есть в файле.
  
  const refreshProfile = async () => { if (user) await fetchProfile(user.id); };
  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  };
  const signUp = async (email: string, password: string, username: string, displayName: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (data.user) await supabase.from('profiles').insert({ id: data.user.id, username, display_name: displayName });
    return { error: null };
  };
  const verifyOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    return { error: error?.message ?? null };
  };
  const resendOtp = async (email: string) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    return { error: error?.message ?? null };
  };
  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null); setUser(null); setSession(null); localStorage.removeItem('cached_profile');
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, needsEmailVerification, signIn, signUp, verifyOtp, resendOtp, signOut, refreshProfile }}>  
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
