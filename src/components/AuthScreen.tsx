import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

// --- ИКОНКИ (Нарисованы в коде, чтобы не было ошибок импорта) ---
const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);
const EyeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);
const EyeOffIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
);
const UserIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);
const AtIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path>
  </svg>
);
const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);
const ShieldCheck = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    <path d="M9 12l2 2 4-4"></path>
  </svg>
);

// --- НОВЫЕ ИКОНКИ ДЛЯ ПРОВЕРКИ ЮЗЕРНЕЙМА ---
const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
const XMarkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);


export default function AuthScreen() {
  // Достаем checkUsername из контекста
  const { signIn, signUp, verifyOtp, needsEmailVerification, checkUsername } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Поля ввода
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  
  // OTP (код подтверждения)
  const [otp, setOtp] = useState('');

  // Стейт для проверки юзернейма
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

  // Проверка юзернейма с задержкой (чтобы не спамить базу)
  useEffect(() => {
    if (isLogin || username.length < 3) {
      setUsernameStatus('idle');
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      const isAvailable = await checkUsername(username);
      setUsernameStatus(isAvailable ? 'available' : 'taken');
    }, 600); // Ждем 0.6 сек после окончания ввода

    return () => clearTimeout(timer);
  }, [username, isLogin, checkUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Не даем зарегистрироваться, если ник занят
    if (!isLogin && usernameStatus !== 'available') {
      setError('Пожалуйста, выберите свободный юзернейм');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) setError(error);
      } else {
        if (username.length < 3) {
          setError('Юзернейм должен быть не короче 3 символов');
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, username, displayName);
        if (error) setError(error);
      }
    } catch (err: any) {
      setError(err.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error } = await verifyOtp(email, otp);
      if (error) setError(error);
    } catch (err: any) {
      setError(err.message || 'Неверный код');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center relative overflow-hidden bg-[#050505] p-4">
      
      {/* Анимированный фон (Свечение) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/30 blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/30 blur-[120px] animate-pulse delay-1000" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Логотип и Заголовок */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ rotate: -15, scale: 0 }} 
            animate={{ rotate: 3, scale: 1 }} 
            transition={{ type: 'spring', damping: 15, delay: 0.2 }}
            className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-3xl mx-auto flex items-center justify-center shadow-lg shadow-purple-500/40 mb-4"
          >
            <span className="text-4xl text-white font-black italic">F</span>
          </motion.div>
          <h1 className="text-3xl font-black text-white tracking-tight">Fluxgram</h1>
          <p className="text-white/40 text-sm mt-2">Твой новый мессенджер</p>
        </div>

        {/* Основная карточка */}
        <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-6 shadow-2xl">
          
          {/* ЭКРАН ВВОДА КОДА (OTP) */}
          {needsEmailVerification ? (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center mb-6">
                <ShieldCheck />
                <h2 className="text-xl font-bold text-white mt-3">Подтвердите почту</h2>
                <p className="text-sm text-white/50 mt-1">Мы отправили код на {email}</p>
              </div>
              
              <div className="relative">
                <input 
                  type="text" 
                  value={otp} 
                  onChange={e => setOtp(e.target.value)} 
                  placeholder="000000"
                  className="w-full bg-black/40 text-white placeholder-white/20 rounded-2xl py-4 px-4 outline-none border border-white/10 focus:border-purple-500 transition-colors text-center text-3xl font-bold tracking-[0.5em]"
                  maxLength={6}
                />
              </div>
              {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-xl">{error}</p>}
              <button type="submit" disabled={loading} className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg shadow-purple-500/30 active:scale-95 transition-transform disabled:opacity-50">
                {loading ? 'Проверка...' : 'Войти в аккаунт'}
              </button>
            </form>
          ) : (
            <>
              {/* ВКЛАДКИ ВХОД/РЕГИСТРАЦИЯ */}
              <div className="flex bg-black/40 rounded-2xl p-1 mb-6 relative">
                <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white/10 rounded-xl transition-transform duration-300 ease-out ${isLogin ? 'translate-x-0' : 'translate-x-full'}`} />
                <button onClick={() => { setIsLogin(true); setError(''); }} className={`flex-1 py-2.5 text-sm font-semibold z-10 transition-colors ${isLogin ? 'text-white' : 'text-white/40'}`}>Вход</button>
                <button onClick={() => { setIsLogin(false); setError(''); }} className={`flex-1 py-2.5 text-sm font-semibold z-10 transition-colors ${!isLogin ? 'text-white' : 'text-white/40'}`}>Регистрация</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {!isLogin && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                      
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <UserIcon />
                        </div>
                        <input 
                          type="text" value={displayName} onChange={e => setDisplayName(e.target.value)}
                          placeholder="Ваше имя" required={!isLogin}
                          className="w-full bg-black/40 text-white placeholder-white/30 rounded-2xl py-3.5 pl-12 pr-4 outline-none border border-white/10 focus:border-purple-500 transition-colors"
                        />
                      </div>

                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <AtIcon />
                        </div>
                        <input 
                          type="text" value={username} onChange={e => setUsername(e.target.value)}
                          placeholder="@username" required={!isLogin}
                          className="w-full bg-black/40 text-white placeholder-white/30 rounded-2xl py-3.5 pl-12 pr-12 outline-none border border-white/10 focus:border-purple-500 transition-colors"
                        />
                        {/* Индикатор проверки юзернейма */}
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                          {usernameStatus === 'checking' && <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />}
                          {usernameStatus === 'available' && <CheckIcon />}
                          {usernameStatus === 'taken' && <XMarkIcon />}
                        </div>
                      </div>
                      
                      {/* Текст ошибки под полем ввода */}
                      {usernameStatus === 'taken' && (
                        <p className="text-red-500 text-xs ml-2 -mt-2 font-medium">Этот юзернейм уже занят</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MailIcon />
                  </div>
                  <input 
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="Email" required
                    className="w-full bg-black/40 text-white placeholder-white/30 rounded-2xl py-3.5 pl-12 pr-4 outline-none border border-white/10 focus:border-purple-500 transition-colors"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <LockIcon />
                  </div>
                  <input 
                    type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="Пароль" required
                    className="w-full bg-black/40 text-white placeholder-white/30 rounded-2xl py-3.5 pl-12 pr-12 outline-none border border-white/10 focus:border-purple-500 transition-colors"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>

                {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-xl">{error}</p>}

                {/* Кнопка блокируется, если ник занят или идет проверка */}
                <button 
                  type="submit" 
                  disabled={loading || (!isLogin && usernameStatus !== 'available')} 
                  className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg shadow-purple-500/30 active:scale-95 transition-transform disabled:opacity-50 mt-4"
                >
                  {loading ? 'Загрузка...' : isLogin ? 'Войти' : 'Создать аккаунт'}
                </button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
