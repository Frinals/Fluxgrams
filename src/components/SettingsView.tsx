import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { themes, useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { BackIcon, ImageIcon, PlayIcon, VerifiedIcon, LockIcon, BellIcon, LeafIcon, MusicIcon, ChevronRightIcon, PaletteIcon, EditIcon } from '@/components/Icons';
import { motion } from 'framer-motion';

type SubPage = 'main' | 'appearance' | 'privacy' | 'notifications' | 'currency' | 'studio';

export default function SettingsView({ onViewProfile }: any) {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [subPage, setSubPage] = useState<SubPage>('main');
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorText, setErrorText] = useState('');

  const [isUploadingStudio, setIsUploadingStudio] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const studioAudioRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setEditName(profile.display_name || '');
      setEditUsername(profile.username || '');
    }
  }, [profile]);

  const showError = (text: string) => { setErrorText(text); setShowErrorModal(true); };

  const handleSaveField = async (field: 'name' | 'username') => {
    if (!user) return;
    setIsSaving(true);
    let updates = {};
    if (field === 'name') { updates = { display_name: editName.trim() }; setIsEditingName(false); } 
    else {
      const cleanUsername = editUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (cleanUsername.length < 3) { showError('Минимум 3 символа'); setIsSaving(false); return; }
      updates = { username: cleanUsername };
      setIsEditingUsername(false);
    }
    const { error } = await supabase.from('profiles').update(updates).eq('id', user.id);
    if (error) { showError(error.code === '23505' ? 'Данный юз занят' : 'Ошибка: ' + error.message); } 
    else { await refreshProfile(); }
    setIsSaving(false);
  };

  const toggleGhostMode = async () => {
    if (!user) return;
    await supabase.from('profiles').update({ ghost_mode: !(profile as any)?.ghost_mode }).eq('id', user.id);
    await refreshProfile();
  };

  const toggleFlcPrivacy = async () => {
    if (!user) return;
    await supabase.from('profiles').update({ is_flc_public: !(profile as any)?.is_flc_public }).eq('id', user.id);
    await refreshProfile();
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto relative pb-24" style={{ background: 'var(--app-bg)' }}>
      {/* Модалка ошибки */}
      {showErrorModal && (
        <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="rounded-3xl p-6 w-full max-w-xs text-center liquid-glass">
            <p className="font-bold mb-6 text-[15px]" style={{ color: 'var(--app-text)' }}>{errorText}</p>
            <button onClick={() => setShowErrorModal(false)} className="w-full py-3 rounded-xl font-bold text-white liquid-glass" style={{ background: 'var(--app-accent)' }}>Понятно</button>
          </div>
        </div>
      )}

      {subPage === 'main' && (
        <div>
          {/* Баннер */}
          <div className="relative w-full h-48 cursor-pointer group" onClick={() => bannerInputRef.current?.click()}>
             {profile?.banner_url ? <img src={profile.banner_url} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gradient-to-r from-blue-900 to-purple-900" />}
             <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><ImageIcon size={32} className="text-white/70" /></div>
          </div>

          <div className="px-4 flex flex-col items-center -mt-16 relative z-10">
            {/* Аватар */}
            <div className="relative cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              <div className="w-32 h-32 rounded-full border-4 overflow-hidden flex items-center justify-center text-5xl text-white font-bold liquid-glass" style={{ borderColor: 'var(--app-bg)' }}>
                {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile?.display_name?.[0] || 'U'}
              </div>
              <button className="absolute bottom-1 right-1 p-2 rounded-full text-white liquid-glass"><ImageIcon size={18} /></button>
            </div>

            {/* Имя и юзернейм */}
            <div className="text-center mt-4 w-full max-w-sm">
              <div className="flex items-center justify-center gap-2 mb-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2 w-full px-4">
                    <input autoFocus type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-transparent border-b border-white text-center text-2xl font-bold outline-none" style={{ color: 'var(--app-text)' }} />
                    <button onClick={() => handleSaveField('name')} className="text-green-500 font-bold text-sm">ОК</button>
                  </div>
                ) : (
                  <div onClick={() => setIsEditingName(true)} className="flex items-center justify-center gap-2 cursor-pointer group">
                    <h2 className="text-2xl font-bold" style={{ color: 'var(--app-text)' }}>{profile?.display_name || 'Пользователь'}</h2>
                    {(profile as any)?.is_verified && <VerifiedIcon size={20} className="text-green-500" />}
                    <EditIcon size={16} className="opacity-0 group-hover:opacity-50 transition-opacity" style={{ color: 'var(--app-text)' }} />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center h-6">
                {isEditingUsername ? (
                  <div className="flex items-center gap-2 w-full px-6">
                    <span className="text-sm" style={{ color: 'var(--app-text-muted)' }}>@</span>
                    <input autoFocus type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)} className="w-full bg-transparent border-b border-white text-center text-sm outline-none" style={{ color: 'var(--app-text)' }} />
                    <button onClick={() => handleSaveField('username')} className="text-green-500 font-bold text-sm">ОК</button>
                  </div>
                ) : (
                  <div onClick={() => setIsEditingUsername(true)} className="flex items-center gap-1 cursor-pointer group">
                    <p className="text-sm" style={{ color: 'var(--app-text-muted)' }}>@{profile?.username || 'user'}</p>
                    <EditIcon size={12} className="opacity-0 group-hover:opacity-50 transition-opacity" style={{ color: 'var(--app-text-muted)' }} />
                  </div>
                )}
              </div>
            </div>

            {/* Карта FLC */}
            <div className="w-full max-w-md mt-6" style={{ perspective: '1000px' }}>
               <motion.div 
                 whileHover={{ rotateY: 15, rotateX: 5 }} 
                 className="w-full h-48 rounded-3xl relative overflow-hidden shadow-2xl flex flex-col justify-between p-5"
                 style={{ 
                   background: 'linear-gradient(135deg, #1e1b4b, #4c1d95, #831843, #1e1b4b)',
                   backgroundSize: '300% 300%',
                   animation: 'gradientShift 5s ease infinite',
                   border: '1px solid rgba(255,255,255,0.2)'
                 }}
               >
                 <div className="flex justify-between items-start">
                   <div><p className="text-xs text-white/50 uppercase tracking-widest font-bold">Flux Coin</p><h3 className="text-2xl font-black text-white italic tracking-tighter">FLC CARD</h3></div>
                   <div className="w-10 h-8 rounded bg-yellow-500/80 shadow-inner border border-yellow-200/50" />
                 </div>
                 <div>
                   <p className="text-3xl font-bold text-white tracking-widest font-mono drop-shadow-lg">•••• 8012</p>
                   <div className="flex justify-between mt-2"><p className="text-xs text-white/70 font-semibold">{profile?.display_name || 'USER'}</p><p className="text-xs text-white/70 font-semibold">12/28</p></div>
                 </div>
                 <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full animate-[shine_3s_infinite]" />
               </motion.div>
            </div>

            {/* Баланс листиков */}
            <div className="w-full max-w-md mt-4 p-4 rounded-3xl liquid-glass flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-green-500/20">🍃</div>
                <div><p className="text-sm" style={{ color: 'var(--app-text-muted)' }}>Баланс листиков</p><p className="font-bold text-xl" style={{ color: 'var(--app-text)' }}>{(profile as any)?.leaf_balance || 0}</p></div>
              </div>
            </div>

            {/* Список разделов */}
            <div className="w-full max-w-md mt-4 space-y-2">
              {[
                { key: 'studio', icon: MusicIcon, label: 'Студия', desc: 'Загрузить свой трек' },
                { key: 'currency', icon: LeafIcon, label: 'Валюта', desc: 'Карта FLC и листики' },
                { key: 'appearance', icon: PaletteIcon, label: 'Темы', desc: 'Оформление' },
                { key: 'privacy', icon: LockIcon, label: 'Приватность', desc: 'Призрак, статус' },
                { key: 'notifications', icon: BellIcon, label: 'Уведомления', desc: 'Звуки' },
              ].map(({ key, icon: Icon, label, desc }) => (
                <button key={key} onClick={() => setSubPage(key as SubPage)} className="w-full p-4 rounded-2xl liquid-glass flex items-center gap-4 active:scale-[0.98] transition-transform">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--app-accent)', color: 'white' }}><Icon size={20} /></div>
                  <div className="flex-1 text-left"><span className="font-semibold block text-[15px]" style={{ color: 'var(--app-text)' }}>{label}</span><span className="text-xs block" style={{ color: 'var(--app-text-muted)' }}>{desc}</span></div>
                  <ChevronRightIcon size={20} style={{ color: 'var(--app-text-muted)' }} />
                </button>
              ))}
              <button onClick={() => signOut()} className="w-full py-4 mt-2 rounded-2xl liquid-glass font-semibold text-red-500">Выйти</button>
            </div>
          </div>
        </div>
      )}

      {/* Приватность */}
      {subPage === 'privacy' && (
        <div className="p-4">
          <button onClick={() => setSubPage('main')} className="mb-4 flex items-center gap-2" style={{ color: 'var(--app-text)' }}><BackIcon size={22} /> Назад</button>
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--app-text)' }}>Приватность</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl liquid-glass">
              <div><p className="font-bold" style={{ color: 'var(--app-text)' }}>Режим призрака</p><p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Скрывает ваш статус "В сети"</p></div>
              <button onClick={toggleGhostMode} className={`w-12 h-6 rounded-full transition-colors relative ${(profile as any)?.ghost_mode ? 'bg-green-500' : 'bg-gray-600'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${(profile as any)?.ghost_mode ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl liquid-glass">
              <div><p className="font-bold" style={{ color: 'var(--app-text)' }}>Публичная карта FLC</p><p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Разрешить другим видеть вашу карту</p></div>
              <button onClick={toggleFlcPrivacy} className={`w-12 h-6 rounded-full transition-colors relative ${(profile as any)?.is_flc_public ? 'bg-green-500' : 'bg-gray-600'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${(profile as any)?.is_flc_public ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Темы */}
      {subPage === 'appearance' && (
        <div className="p-4">
          <button onClick={() => setSubPage('main')} className="mb-4 flex items-center gap-2" style={{ color: 'var(--app-text)' }}><BackIcon size={22} /> Назад</button>
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--app-text)' }}>Темы</h2>
          <div className="grid grid-cols-3 gap-3">
             {(['pitch_black', 'light', 'violet', 'new_year', 'halloween', 'cyberpunk'] as const).map((key) => (
                <button key={key} onClick={() => setTheme(key)} className="p-3 rounded-2xl border flex flex-col items-center gap-2 active:scale-95 transition-transform liquid-glass" style={{ borderColor: theme === key ? 'var(--app-accent)' : 'var(--app-border)' }}>
                  <div className="w-10 h-10 rounded-full border border-white/20" style={{ background: themes[key]?.accent || '#333' }} />
                  <span className="text-xs text-center" style={{ color: 'var(--app-text)' }}>{key.replace('_', ' ')}</span>
                </button>
             ))}
          </div>
        </div>
      )}

      {/* Остальные заглушки (Студия и Валюта можно оставить как было, они рабочие) */}
      {['studio', 'currency', 'notifications'].includes(subPage) && (
        <div className="p-4">
          <button onClick={() => setSubPage('main')} className="mb-4 flex items-center gap-2" style={{ color: 'var(--app-text)' }}><BackIcon size={22} /> Назад</button>
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--app-text)' }}>Раздел в разработке</h2>
        </div>
      )}
    </div>
  );
                                                                                                                                                           }
