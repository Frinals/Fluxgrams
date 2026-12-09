import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, Profile } from '@/lib/supabase';
import { initMyKeys } from '@/lib/crypto'; // ✅ ИМПОРТ ДЛЯ ГЕНЕРАЦИИ КЛЮЧЕЙ
import type { Session, User } from '@supabase/supabase-js';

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
  checkUsername: (username: string) => Promise<boolean>;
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

  // Функция "пульса" (сообщаем базе, что мы онлайн)
  const updateLastSeen = async (uid: string) => {
    if (!navigator.onLine) return;
    await supabase.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', uid);
  };

  // ПРОВЕРКА ЮЗЕРНЕЙМА (Свободен или занят)
  const checkUsername = async (username: string) => {
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) return false;
    
    const { data } = await supabase.from('profiles').select('id').eq('username', cleanUsername).maybeSingle();
    return !data; // true если свободен, false если занят
  };

  // ✅ ДОБАВЛЕНО: Инициализация ключей шифрования при входе пользователя
  useEffect(() => {
    if (user?.id) {
      initMyKeys(user.id).catch((err) => {
        console.error('Ошибка инициализации ключей E2EE:', err);
      });
    }
  }, [user?.id]);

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
          updateLastSeen(session.user.id);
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
        updateLastSeen(session.user.id);
      } else {
        setProfile(null); 
        localStorage.removeItem('cached_profile');
      }
    });

    return () => { isMounted = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => { updateLastSeen(user.id); }, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const refreshProfile = async () => { if (user) await fetchProfile(user.id); };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user && !data.user.email_confirmed_at) {
      setNeedsEmailVerification(true);
      return { error: null, needsVerification: true };
    }
    return { error: null };
  };

  // ИСПРАВЛЕННАЯ РЕГИСТРАЦИЯ (используем update вместо insert)
  const signUp = async (email: string, password: string, username: string, displayName: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    
    if (data.user) {
      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      // Обновляем профиль, который уже создала база данных
      const { error: updateError } = await supabase.from('profiles').update({ 
        username: cleanUsername, 
        display_name: displayName.trim() 
      }).eq('id', data.user.id);

      if (updateError) return { error: updateError.message };
    }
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
    if (user) {
       await supabase.from('profiles').update({ last_seen: new Date(Date.now() - 300000).toISOString() }).eq('id', user.id);
    }
    await supabase.auth.signOut();
    setProfile(null); setUser(null); setSession(null); 
    localStorage.removeItem('cached_profile');
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, needsEmailVerification, signIn, signUp, verifyOtp, resendOtp, signOut, refreshProfile, checkUsername }}>  
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
