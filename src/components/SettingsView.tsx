import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { themes, useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { 
  BackIcon, ImageIcon, PlayIcon, VerifiedIcon, LockIcon, BellIcon, 
  LeafIcon, MusicIcon, ChevronRightIcon, PaletteIcon, EditIcon, GiftIcon,
  ChatIcon, BookmarkIcon, UserIcon, StarIcon
} from '@/components/Icons';
import { motion, AnimatePresence } from 'framer-motion';
import GiftAnimation from './GiftAnimation';
import FlcCard from './FlcCard';
import { Html5QrcodeScanner } from 'html5-qrcode'; // ✅ Импорт сканера

type SubPage = 'main' | 'edit_profile' | 'appearance' | 'privacy' | 'notifications' | 'currency' | 'studio' | 'gifts' | 'cards' | 'language' | 'terms' | 'contacts' | 'scan_qr';

const translations = {
  ru: {
    settings: 'Настройки', editProfile: 'Редактировать профиль', descEditProfile: 'Имя, био, аватар',
    cards: 'Мои карты', descCards: 'Настройка 3D карты FLC', studio: 'Студия', descStudio: 'Загрузить свой трек',
    gifts: 'Подарки', descGifts: 'Мои полученные подарки', appearance: 'Темы', descAppearance: 'Оформление приложения',
    privacy: 'Приватность', descPrivacy: 'Призрак, статус', notifications: 'Уведомления', descNotifications: 'Звуки и вибрация',
    language: 'Язык', descLanguage: 'Язык интерфейса', terms: 'Правила и соглашение', descTerms: 'Условия использования',
    account: 'Аккаунт', app: 'Приложение', other: 'Другое', save: 'Сохранить', back: 'Назад', logout: 'Выйти',
    balance: 'Баланс листиков', edit: 'Изменить', user: 'Пользователь', bioEmpty: 'Био пока не заполнено',
    buy: 'Купить', close: 'Закрыть', loading: 'Загрузка...', noGifts: 'У вас пока нет подарков',
    contacts: 'Контакты', descContacts: 'Мои друзья', scanQr: 'Сканировать QR', descScanQr: 'Добавить по коду',
    noContacts: 'У вас пока нет контактов', noContactsHint: 'Отсканируйте QR-код друга, чтобы добавить его'
  },
  en: {
    settings: 'Settings', editProfile: 'Edit Profile', descEditProfile: 'Name, bio, avatar',
    cards: 'My Cards', descCards: 'FLC 3D Card settings', studio: 'Studio', descStudio: 'Upload your track',
    gifts: 'Gifts', descGifts: 'My received gifts', appearance: 'Themes', descAppearance: 'App appearance',
    privacy: 'Privacy', descPrivacy: 'Ghost mode, status', notifications: 'Notifications', descNotifications: 'Sounds & vibration',
    language: 'Language', descLanguage: 'Interface language', terms: 'Terms & Privacy', descTerms: 'Terms of use',
    account: 'Account', app: 'Application', other: 'Other', save: 'Save', back: 'Back', logout: 'Log out',
    balance: 'Leaf balance', edit: 'Edit', user: 'User', bioEmpty: 'Bio is empty',
    buy: 'Buy', close: 'Close', loading: 'Loading...', noGifts: 'You have no gifts yet',
    contacts: 'Contacts', descContacts: 'My friends', scanQr: 'Scan QR', descScanQr: 'Add by code',
    noContacts: 'You have no contacts yet', noContactsHint: 'Scan a friend\'s QR to add them'
  },
  uk: {
    settings: 'Налаштування', editProfile: 'Редагувати профіль', descEditProfile: 'Ім\'я, біо, аватар',
    cards: 'Мої картки', descCards: 'Налаштування 3D картки FLC', studio: 'Студія', descStudio: 'Завантажити свій трек',
    gifts: 'Подарунки', descGifts: 'Мої отримані подарунки', appearance: 'Теми', descAppearance: 'Оформлення додатку',
    privacy: 'Приватність', descPrivacy: 'Режим привида, статус', notifications: 'Сповіщення', descNotifications: 'Звуки та вібрація',
    language: 'Мова', descLanguage: 'Мова інтерфейсу', terms: 'Правила та угода', descTerms: 'Умови використання',
    account: 'Акаунт', app: 'Додаток', other: 'Інше', save: 'Зберегти', back: 'Назад', logout: 'Вийти',
    balance: 'Баланс листочків', edit: 'Змінити', user: 'Користувач', bioEmpty: 'Біо порожнє',
    buy: 'Купити', close: 'Закрити', loading: 'Завантаження...', noGifts: 'У вас ще немає подарунків',
    contacts: 'Контакти', descContacts: 'Мої друзі', scanQr: 'Сканувати QR', descScanQr: 'Додати за кодом',
    noContacts: 'У вас ще немає контактів', noContactsHint: 'Відскануйте QR-код друга, щоб додати його'
  }
};

export default function SettingsView({ onViewProfile, onOpenTerms }: any) {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  
  const [subPage, setSubPage] = useState<SubPage>('main');
  const [lang, setLang] = useState<'ru' | 'en' | 'uk'>('ru'); 
  
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const [flcTheme, setFlcTheme] = useState('default');
  const [isEditingFlcText, setIsEditingFlcText] = useState(false);
  const [editFlcText, setEditFlcText] = useState('');

  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);

  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songLyrics, setSongLyrics] = useState('');
  const [songCover, setSongCover] = useState<string | null>(null);
  const [songBanner, setSongBanner] = useState<string | null>(null);
  const [isUploadingStudio, setIsUploadingStudio] = useState(false);

  const [receivedGifts, setReceivedGifts] = useState<any[]>([]);
  const [selectedGift, setSelectedGift] = useState<any>(null);

  // ✅ НОВЫЕ СТЕЙТЫ ДЛЯ КОНТАКТОВ
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const studioAudioRef = useRef<HTMLInputElement>(null);
  const studioCoverRef = useRef<HTMLInputElement>(null);
  const studioBannerRef = useRef<HTMLInputElement>(null);

  const t = translations[lang];

  useEffect(() => {
    if (profile) {
      setEditName(profile.display_name || '');
      setEditUsername(profile.username || '');
      setEditBio(profile.bio || '');
      setFlcTheme((profile as any)?.flc_theme || 'default');
      setEditFlcText((profile as any)?.flc_custom_text || 'FLC CARD');
    }
  }, [profile]);

  useEffect(() => {
    if (subPage === 'gifts' && user) {
      const fetchGifts = async () => {
        const { data } = await supabase.from('gifts').select('*').eq('receiver_id', user.id).order('created_at', { ascending: false });
        if (data) setReceivedGifts(data);
      };
      fetchGifts();
    }
  }, [subPage, user]);

  // ✅ ЗАГРУЗКА КОНТАКТОВ
  useEffect(() => {
    if (subPage === 'contacts' && user) {
      const loadContacts = async () => {
        setLoadingContacts(true);
        const { data: rels } = await supabase.from('contacts').select('contact_id').eq('user_id', user.id);
        if (rels && rels.length > 0) {
          const ids = rels.map((r: any) => r.contact_id);
          const { data: profiles } = await supabase.from('profiles').select('*').in('id', ids);
          if (profiles) setContacts(profiles);
        } else {
          setContacts([]);
        }
        setLoadingContacts(false);
      };
      loadContacts();
    }
  }, [subPage, user]);

  // ✅ ЛОГИКА QR-СКАНЕРА
  useEffect(() => {
    if (subPage !== 'scan_qr') return;

    // Даем DOM-элементу отрендериться
    const timer = setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        "reader", 
        { fps: 10, qrbox: { width: 250, height: 250 } }, 
        false
      );
      
      scanner.render(
        (decodedText) => {
          scanner.clear().catch(() => {});
          // Извлекаем user_id из ссылки типа ...?user_id=xxx
          try {
            const url = new URL(decodedText);
            const scannedUserId = url.searchParams.get('user_id');
            if (scannedUserId) {
              setSubPage('main');
              if (onViewProfile) onViewProfile(scannedUserId);
            } else {
              showError('Это не QR-код профиля Flux');
            }
          } catch {
            showError('Не удалось распознать QR-код');
          }
        },
        () => { /* Игнорируем ошибки сканирования */ }
      );

      return () => {
        scanner.clear().catch(() => {});
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [subPage]);

  const showError = (text: string) => { setErrorText(text); setShowErrorModal(true); };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    const cleanUsername = editUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) { showError('Минимум 3 символа в юзернейме'); setIsSaving(false); return; }
    
    const { error } = await supabase.from('profiles').update({ 
      display_name: editName.trim(), 
      username: cleanUsername,
      bio: editBio.trim()
    }).eq('id', user.id);

    if (error) { showError(error.code === '23505' ? 'Данный юз занят' : 'Ошибка: ' + error.message); } 
    else { await refreshProfile(); setSubPage('main'); }
    setIsSaving(false);
  };

  const handleSaveFlcText = async () => {
    if (!user) return;
    await supabase.from('profiles').update({ flc_custom_text: editFlcText.trim() || 'FLC CARD' }).eq('id', user.id);
    await refreshProfile();
    setIsEditingFlcText(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setIsSaving(true); 
    const fileName = `profile/${user.id}/${type}_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) { showError('Ошибка: ' + error.message); setIsSaving(false); return; }
    const { data } = await supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('profiles').update({ [`${type}_url`]: data.publicUrl }).eq('id', user.id);
    await refreshProfile();
    setIsSaving(false);
  };

  const changeFlcTheme = async (t: string) => {
    if (!user) return;
    setFlcTheme(t);
    await supabase.from('profiles').update({ flc_theme: t }).eq('id', user.id);
    await refreshProfile();
  };

  const handleStudioImage = async (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const fileName = `studio/${user.id}/${type}_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) { showError('Ошибка: ' + error.message); return; }
    const { data } = await supabase.storage.from('media').getPublicUrl(fileName);
    if (type === 'cover') setSongCover(data.publicUrl);
    else setSongBanner(data.publicUrl);
  };

  const handleStudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!songTitle.trim() || !songArtist.trim()) { showError('Введите название и исполнителя!'); return; }
    if (file.size > 20 * 1024 * 1024) { showError('Файл слишком большой (макс 20 МБ)'); return; }
    
    setIsUploadingStudio(true);
    try {
      const fileName = `studio/${user.id}/track_${Date.now()}.${file.name.split('.').pop()}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      const parsedLyrics = songLyrics.trim().split('\n').filter(line => line.trim() !== '').map((line, index) => ({ time: index * 4, text: line.trim() }));

      const newStudioSong = { title: songTitle.trim(), artist: songArtist.trim(), url: data.publicUrl, cover: songCover || null, banner: songBanner || null, lyrics: parsedLyrics };
      
      const { error: updateError } = await supabase.from('profiles').update({ studio_song: newStudioSong }).eq('id', user.id);
      if (updateError) throw updateError;
      
      await refreshProfile();
      alert('Песня загружена!');
    } catch (error: any) {
      showError('Ошибка: ' + error.message);
    } finally {
      setIsUploadingStudio(false);
    }
  };

  // ✅ Обновленный список с контактами и сканером
  const settingsGroups = [
    {
      title: t.account,
      items: [
        { key: 'edit_profile', icon: EditIcon, label: t.editProfile, desc: t.descEditProfile },
        { key: 'contacts', icon: UserIcon, label: t.contacts, desc: t.descContacts },
        { key: 'scan_qr', icon: ChatIcon, label: t.scanQr, desc: t.descScanQr },
        { key: 'cards', icon: LeafIcon, label: t.cards, desc: t.descCards },
        { key: 'studio', icon: MusicIcon, label: t.studio, desc: t.descStudio },
        { key: 'gifts', icon: GiftIcon, label: t.gifts, desc: t.descGifts },
      ]
    },
    {
      title: t.app,
      items: [
        { key: 'appearance', icon: PaletteIcon, label: t.appearance, desc: t.descAppearance },
        { key: 'language', icon: ChatIcon, label: t.language, desc: t.descLanguage },
        { key: 'privacy', icon: LockIcon, label: t.privacy, desc: t.descPrivacy },
        { key: 'notifications', icon: BellIcon, label: t.notifications, desc: t.descNotifications },
      ]
    },
    {
      title: t.other,
      items: [
        { key: 'terms', icon: BookmarkIcon, label: t.terms, desc: t.descTerms },
      ]
    }
  ];

  const SubPageHeader = ({ title, onBack }: { title: string, onBack: () => void }) => (
    <div className="flex items-center gap-3 p-4 sticky top-0 z-50 backdrop-blur-xl bg-[#0b0b0d]/90 border-b border-white/5">
      <button onClick={onBack} className="p-2 rounded-full active:scale-90" style={{ color: 'var(--app-text)' }}>
        <BackIcon size={24} />
      </button>
      <h2 className="text-xl font-bold" style={{ color: 'var(--app-text)' }}>{title}</h2>
    </div>
  );

  return (
    <div className="flex flex-col h-full overflow-y-auto relative pb-32" style={{ background: 'var(--app-bg)' }}>
      
      <AnimatePresence>
        {showErrorModal && (
          <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="rounded-3xl p-6 w-full max-w-xs text-center liquid-glass">
              <p className="font-bold mb-6 text-[15px]" style={{ color: 'var(--app-text)' }}>{errorText}</p>
              <button onClick={() => setShowErrorModal(false)} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500">ОК</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {subPage === 'main' && (
        <div className="animate-in fade-in duration-300">
          
          <div className="relative w-full h-44 cursor-pointer group" onClick={() => bannerInputRef.current?.click()}>
             {profile?.banner_url ? <img src={profile.banner_url} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gradient-to-r from-blue-900 to-purple-900" />}
             <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><ImageIcon size={32} className="text-white/70" /></div>
             <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
          </div>

          <div className="px-4 flex flex-col items-center -mt-16 relative z-10">
            <div className="relative cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              <div className="w-28 h-28 rounded-full border-4 overflow-hidden flex items-center justify-center text-4xl text-white font-bold liquid-glass shadow-xl" style={{ borderColor: 'var(--app-bg)' }}>
                {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile?.display_name?.[0] || 'U'}
              </div>
              <button className="absolute bottom-0 right-0 p-2 rounded-full text-white bg-blue-500 shadow-lg"><ImageIcon size={16} /></button>
              <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
            </div>

            <div className="text-center mt-3 w-full max-w-sm flex flex-col items-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <h2 className="text-2xl font-bold" style={{ color: 'var(--app-text)' }}>{profile?.display_name || t.user}</h2>
                {(profile as any)?.is_verified && (
                  <button onClick={() => setShowVerifiedModal(true)} className="flex-shrink-0 flex items-center justify-center">
                    <VerifiedIcon size={22} type="blogger" />
                  </button>
                )}
              </div>
              <p className="text-sm mb-2" style={{ color: 'var(--app-text-muted)' }}>@{profile?.username || 'user'}</p>
              <p className="text-sm text-center px-4" style={{ color: 'var(--app-text)' }}>{profile?.bio || t.bioEmpty}</p>
            </div>

            <div className="w-full max-w-md mt-6 relative px-2">
               <div onClick={() => setSubPage('cards')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-95">
                 <FlcCard profile={profile} />
               </div>
            </div>

            <div className="w-full max-w-md mt-4 p-4 rounded-3xl liquid-glass flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-green-500/10 text-green-500">🍃</div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>{t.balance}</p>
                  <p className="font-bold text-2xl" style={{ color: 'var(--app-text)' }}>{(profile as any)?.leaf_balance || 0}</p>
                </div>
              </div>
              <button onClick={() => setSubPage('currency')} className="w-10 h-10 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center active:scale-95 transition-transform">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
            </div>

            <div className="w-full max-w-md mt-6 space-y-6 pb-6">
              {settingsGroups.map((group, idx) => (
                <div key={idx}>
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2 ml-2" style={{ color: 'var(--app-text-muted)' }}>{group.title}</h3>
                  <div className="bg-[#1c1c1e]/50 rounded-3xl overflow-hidden border border-white/5 shadow-sm">
                    {group.items.map(({ key, icon: Icon, label, desc }, itemIdx) => (
                      <button 
                        key={key} 
                        onClick={() => key === 'terms' && onOpenTerms ? onOpenTerms() : setSubPage(key as SubPage)} 
                        className={`w-full p-4 flex items-center gap-4 active:bg-white/5 transition-colors ${itemIdx !== group.items.length - 1 ? 'border-b border-white/5' : ''}`}
                      >
                        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center bg-white/5" style={{ color: 'var(--app-accent)' }}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                           <span className="font-semibold block text-[15px]" style={{ color: 'var(--app-text)' }}>{label}</span>
                           <span className="text-xs block truncate" style={{ color: 'var(--app-text-muted)' }}>{desc}</span>
                        </div>
                        <ChevronRightIcon size={18} className="flex-shrink-0 opacity-50" style={{ color: 'var(--app-text-muted)' }} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              
              <button onClick={() => signOut()} className="w-full py-4 rounded-3xl font-semibold text-red-500 bg-red-500/10 border border-red-500/20 active:scale-[0.98] transition-transform">
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ КОНТАКТЫ */}
      {subPage === 'contacts' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.contacts} onBack={() => setSubPage('main')} />
          <div className="p-4">
            {loadingContacts ? (
              <div className="flex flex-col items-center py-20 opacity-50">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p style={{ color: 'var(--app-text-muted)' }}>{t.loading}</p>
              </div>
            ) : contacts.length === 0 ? (
              <div className="text-center py-16 opacity-60">
                <UserIcon size={48} className="mx-auto mb-4" style={{ color: 'var(--app-text-muted)' }} />
                <p className="font-bold text-lg" style={{ color: 'var(--app-text)' }}>{t.noContacts}</p>
                <p className="text-sm mt-2" style={{ color: 'var(--app-text-muted)' }}>{t.noContactsHint}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {contacts.map((c: any) => (
                  <div 
                    key={c.id} 
                    onClick={() => { setSubPage('main'); onViewProfile(c.id); }} 
                    className="p-3 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center gap-3 cursor-pointer active:bg-white/5 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {c.avatar_url ? <img src={c.avatar_url} className="w-full h-full object-cover" /> : c.display_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold truncate">{c.display_name}</p>
                      <p className="text-xs text-gray-400 truncate">@{c.username}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ✅ QR-СКАНЕР */}
      {subPage === 'scan_qr' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.scanQr} onBack={() => setSubPage('main')} />
          <div className="p-4 flex flex-col items-center">
            <p className="text-sm text-center mb-6 px-4" style={{ color: 'var(--app-text-muted)' }}>
              Наведите камеру на QR-код в профиле или на карте FLC другого пользователя.
            </p>
            <div id="reader" className="w-full max-w-sm rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl min-h-[300px]"></div>
          </div>
        </div>
      )}

      {subPage === 'cards' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.cards} onBack={() => setSubPage('main')} />
          
          <div className="p-4 flex flex-col items-center">
            <p className="text-sm mb-8 text-center px-4" style={{ color: 'var(--app-text-muted)' }}>Потяните карту пальцем, чтобы осмотреть её со всех сторон</p>

            <FlcCard profile={profile} />

            <div className="w-full max-w-md mt-10 bg-[#1c1c1e]/50 p-5 rounded-3xl border border-white/5">
               <h3 className="font-bold text-center mb-4" style={{ color: 'var(--app-text)' }}>Стиль карты</h3>
               <div className="flex justify-center gap-4">
                 {[
                   { id: 'default', bg: 'linear-gradient(135deg, #4c1d95, #831843)' },
                   { id: 'snow', bg: 'linear-gradient(135deg, #bae6fd, #ffffff)' },
                   { id: 'black', bg: 'linear-gradient(135deg, #111111, #333333)' },
                   { id: 'gold', bg: 'linear-gradient(135deg, #b45309, #f59e0b)' }
                 ].map(t => (
                   <button 
                     key={t.id} 
                     onClick={() => changeFlcTheme(t.id)} 
                     className={`relative w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${flcTheme === t.id ? 'border-white scale-110 shadow-xl' : 'border-transparent opacity-60 hover:opacity-100'}`}
                     style={{ background: t.bg }}
                   >
                     {flcTheme === t.id && (
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                         <polyline points="20 6 9 17 4 12"></polyline>
                       </svg>
                     )}
                   </button>
                 ))}
               </div>
            </div>
            
            <div className="w-full max-w-md mt-4 p-5 rounded-3xl bg-[#1c1c1e]/50 border border-white/5">
               <div className="flex justify-between items-center">
                  <p className="font-bold text-sm" style={{ color: 'var(--app-text)' }}>Надпись на карте</p>
                  {isEditingFlcText ? (
                     <div className="flex items-center gap-2">
                       <input autoFocus type="text" value={editFlcText} onChange={e => setEditFlcText(e.target.value)} className="bg-black/30 border border-white/10 rounded-lg px-2 py-1 text-white text-sm outline-none w-28" />
                       <button onClick={handleSaveFlcText} className="text-blue-500 font-bold text-sm bg-blue-500/10 px-3 py-1 rounded-lg">OK</button>
                     </div>
                  ) : (
                     <div onClick={() => setIsEditingFlcText(true)} className="flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1 rounded-lg">
                        <p className="text-sm font-medium" style={{ color: 'var(--app-text)' }}>{(profile as any)?.flc_custom_text || 'FLC CARD'}</p>
                        <EditIcon size={14} className="text-blue-500" />
                     </div>
                  )}
               </div>
            </div>
          </div>
        </div>
      )}

      {subPage === 'language' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.language} onBack={() => setSubPage('main')} />
          <div className="p-4">
            <div className="bg-[#1c1c1e]/50 rounded-3xl overflow-hidden border border-white/5">
              {[
                { id: 'ru', label: 'Русский', icon: '🇷🇺' },
                { id: 'en', label: 'English', icon: '🇺🇸' },
                { id: 'uk', label: 'Українська', icon: '🇺🇦' }
              ].map((l, idx) => (
                <button 
                  key={l.id} 
                  onClick={() => setLang(l.id as any)} 
                  className={`w-full p-4 flex items-center justify-between ${idx !== 2 ? 'border-b border-white/5' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{l.icon}</span>
                    <span className="font-semibold text-[16px]" style={{ color: 'var(--app-text)' }}>{l.label}</span>
                  </div>
                  {lang === l.id && <StarIcon size={22} color="var(--app-accent)" />}
                </button>
              ))}
            </div>
            <p className="text-xs text-center mt-6 px-4" style={{ color: 'var(--app-text-muted)' }}>
              Выбранный язык применяется только к кнопкам и меню приложения. Сообщения в чатах остаются на языке собеседника.
            </p>
          </div>
        </div>
      )}

      {subPage === 'edit_profile' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.editProfile} onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-4">
            <div><label className="block text-xs font-bold uppercase mb-2 ml-1" style={{ color: 'var(--app-text-muted)' }}>Имя</label><input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-4 rounded-2xl outline-none bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition-colors" style={{ color: 'var(--app-text)' }} /></div>
            <div><label className="block text-xs font-bold uppercase mb-2 ml-1" style={{ color: 'var(--app-text-muted)' }}>Юзернейм (@)</label><input type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)} className="w-full p-4 rounded-2xl outline-none bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition-colors" style={{ color: 'var(--app-text)' }} /></div>
            <div><label className="block text-xs font-bold uppercase mb-2 ml-1" style={{ color: 'var(--app-text-muted)' }}>Био</label><textarea value={editBio} onChange={e => setEditBio(e.target.value)} className="w-full p-4 rounded-2xl outline-none bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition-colors h-24 resize-none" style={{ color: 'var(--app-text)' }} /></div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => avatarInputRef.current?.click()} className="flex-1 py-3 rounded-2xl bg-[#1c1c1e] border border-white/5 font-bold text-sm active:scale-95 transition-transform" style={{ color: 'var(--app-text)' }}>Изменить аватар</button>
              <button onClick={() => bannerInputRef.current?.click()} className="flex-1 py-3 rounded-2xl bg-[#1c1c1e] border border-white/5 font-bold text-sm active:scale-95 transition-transform" style={{ color: 'var(--app-text)' }}>Изменить баннер</button>
            </div>
            <button onClick={handleSaveProfile} disabled={isSaving} className="w-full py-4 rounded-2xl font-bold text-white mt-6 bg-blue-500 active:scale-95 transition-transform disabled:opacity-50">{isSaving ? 'Сохранение...' : t.save}</button>
          </div>
        </div>
      )}

      {subPage === 'gifts' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.gifts} onBack={() => setSubPage('main')} />
          <div className="p-4 grid grid-cols-2 gap-3">
            {receivedGifts.length === 0 ? <div className="col-span-2 text-center py-10"><p className="text-5xl mb-4">🎁</p><p className="text-sm font-medium" style={{ color: 'var(--app-text-muted)' }}>{t.noGifts}</p></div> : receivedGifts.map(gift => (
              <div key={gift.id} onClick={() => setSelectedGift(gift)} className="p-4 rounded-3xl bg-[#1c1c1e] border border-white/5 flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform shadow-lg">
                <GiftAnimation type={gift.gift_type} size={80} />
                <p className="text-xs mt-3 font-bold" style={{ color: 'var(--app-text)' }}>От: {gift.sender_name}</p>
              </div>
            ))}
          </div>
          <AnimatePresence>
            {selectedGift && (
              <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setSelectedGift(null)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="p-6 rounded-3xl bg-[#1c1c1e] border border-white/10 text-center max-w-xs w-full shadow-2xl" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-center mb-4"><GiftAnimation type={selectedGift.gift_type} size={120} /></div>
                  <p className="text-sm font-bold mb-1" style={{ color: 'var(--app-text)' }}>От: {selectedGift.sender_name}</p>
                  <p className="text-xs mb-4" style={{ color: 'var(--app-text-muted)' }}>{new Date(selectedGift.created_at).toLocaleString()}</p>
                  <p className="bg-white/5 p-4 rounded-xl italic mb-6" style={{ color: 'var(--app-text)' }}>"{selectedGift.message}"</p>
                  <button onClick={() => setSelectedGift(null)} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500">{t.close}</button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {subPage === 'studio' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.studio} onBack={() => setSubPage('main')} />
          <div className="p-4">
            {!(profile as any)?.has_studio_access ? (
              <div className="p-8 rounded-3xl bg-[#1c1c1e] border border-white/5 text-center shadow-lg">
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl bg-purple-500/20 text-purple-500 mb-4">🎙️</div>
                <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--app-text)' }}>Доступ закрыт</h3>
                <p className="text-sm mb-6" style={{ color: 'var(--app-text-muted)' }}>Купите доступ, чтобы загрузить свой трек</p>
                <div className="flex flex-col items-center gap-3"><div className="flex items-center gap-2 text-2xl font-bold" style={{ color: 'var(--app-text)' }}><span>🍃</span> 80</div><button onClick={() => showError('Покупка скоро!')} className="w-full py-4 rounded-2xl font-bold text-white bg-blue-500">{t.buy}</button></div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-[#1c1c1e] border border-white/5 shadow-lg">
                {(profile as any)?.studio_song ? (
                  <div className="text-center">
                    <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--app-text)' }}>Ваш трек</h3>
                    {(profile as any).studio_song.cover && <div className="w-32 h-32 mx-auto rounded-2xl overflow-hidden mb-4 shadow-xl"><img src={(profile as any).studio_song.cover} className="w-full h-full object-cover" /></div>}
                    <div className="p-4 rounded-2xl bg-black/20 mb-4 flex items-center gap-4"><div className="w-12 h-12 rounded-full flex items-center justify-center text-white" style={{ background: 'var(--app-accent)' }}><PlayIcon size={24} /></div><div className="text-left flex-1"><p className="font-bold text-[16px]" style={{ color: 'var(--app-text)' }}>{(profile as any).studio_song.title}</p><p className="text-sm" style={{ color: 'var(--app-text-muted)' }}>{(profile as any).studio_song.artist}</p></div></div>
                    <audio controls src={(profile as any).studio_song.url} className="w-full" />
                    <p className="text-xs text-red-400 mt-4">Вы уже использовали свой шанс.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--app-text)' }}>Загрузка трека</h3>
                    <div><label className="block text-xs font-bold uppercase mb-1" style={{ color: 'var(--app-text-muted)' }}>Название</label><input type="text" value={songTitle} onChange={e => setSongTitle(e.target.value)} className="w-full p-3 rounded-xl outline-none bg-black/20 border border-white/5" style={{ color: 'var(--app-text)' }} /></div>
                    <div><label className="block text-xs font-bold uppercase mb-1" style={{ color: 'var(--app-text-muted)' }}>Исполнитель</label><input type="text" value={songArtist} onChange={e => setSongArtist(e.target.value)} className="w-full p-3 rounded-xl outline-none bg-black/20 border border-white/5" style={{ color: 'var(--app-text)' }} /></div>
                    <div><label className="block text-xs font-bold uppercase mb-1" style={{ color: 'var(--app-text-muted)' }}>Текст</label><textarea value={songLyrics} onChange={e => setSongLyrics(e.target.value)} className="w-full p-3 rounded-xl outline-none bg-black/20 border border-white/5 h-20 resize-none" style={{ color: 'var(--app-text)' }} /></div>
                    <div className="flex gap-2"><button onClick={() => studioCoverRef.current?.click()} className="flex-1 p-3 rounded-xl bg-white/5 font-bold text-xs active:scale-95 transition-transform" style={{ color: 'var(--app-text)' }}>Обложка</button><button onClick={() => studioBannerRef.current?.click()} className="flex-1 p-3 rounded-xl bg-white/5 font-bold text-xs active:scale-95 transition-transform" style={{ color: 'var(--app-text)' }}>Баннер</button><input type="file" ref={studioCoverRef} hidden accept="image/*" onChange={(e) => handleStudioImage(e, 'cover')} /><input type="file" ref={studioBannerRef} hidden accept="image/*" onChange={(e) => handleStudioImage(e, 'banner')} /></div>
                    <div className="pt-2"><button onClick={() => studioAudioRef.current?.click()} disabled={isUploadingStudio} className="w-full py-4 rounded-xl font-bold text-white bg-blue-500 disabled:opacity-50">{isUploadingStudio ? 'Загрузка...' : 'Загрузить трек'}</button><input type="file" ref={studioAudioRef} hidden accept="audio/*" onChange={handleStudioUpload} /></div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {subPage === 'privacy' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.privacy} onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div><p className="font-bold" style={{ color: 'var(--app-text)' }}>Режим призрака</p><p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Скрывает статус "В сети"</p></div>
              <button onClick={async () => { await supabase.from('profiles').update({ ghost_mode: !(profile as any)?.ghost_mode }).eq('id', user.id); refreshProfile(); }} className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${(profile as any)?.ghost_mode ? 'bg-green-500' : 'bg-gray-600'}`}><div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${(profile as any)?.ghost_mode ? 'left-7' : 'left-1'}`} /></button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div><p className="font-bold" style={{ color: 'var(--app-text)' }}>Публичная карта FLC</p><p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Разрешить видеть другим</p></div>
              <button onClick={async () => { await supabase.from('profiles').update({ is_flc_public: !(profile as any)?.is_flc_public }).eq('id', user.id); refreshProfile(); }} className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${(profile as any)?.is_flc_public ? 'bg-green-500' : 'bg-gray-600'}`}><div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${(profile as any)?.is_flc_public ? 'left-7' : 'left-1'}`} /></button>
            </div>
          </div>
        </div>
      )}

      {subPage === 'notifications' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.notifications} onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div><p className="font-bold" style={{ color: 'var(--app-text)' }}>Звуки и вибрация</p><p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Уведомлять о сообщениях</p></div>
              <button onClick={async () => { await supabase.from('profiles').update({ notifications_enabled: !(profile as any)?.notifications_enabled }).eq('id', user.id); refreshProfile(); }} className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${(profile as any)?.notifications_enabled !== false ? 'bg-green-500' : 'bg-gray-600'}`}><div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${(profile as any)?.notifications_enabled !== false ? 'left-7' : 'left-1'}`} /></button>
            </div>
          </div>
        </div>
      )}

      {subPage === 'appearance' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title={t.appearance} onBack={() => setSubPage('main')} />
          <div className="p-4 grid grid-cols-3 gap-3">
             {(['pitch_black', 'light', 'violet', 'new_year', 'halloween', 'cyberpunk'] as const).map((key) => (
                <button key={key} onClick={() => setTheme(key)} className="p-3 rounded-2xl border flex flex-col items-center gap-2 active:scale-95 transition-transform bg-[#1c1c1e]" style={{ borderColor: theme === key ? 'var(--app-accent)' : 'rgba(255,255,255,0.05)' }}>
                  <div className="w-10 h-10 rounded-full border border-white/10 shadow-inner" style={{ background: themes[key]?.accent || '#333' }} />
                  <span className="text-[11px] font-bold text-center truncate w-full" style={{ color: 'var(--app-text)' }}>{key.replace('_', ' ')}</span>
                </button>
             ))}
          </div>
        </div>
      )}

      {subPage === 'currency' && (
        <div className="animate-in slide-in-from-right duration-300">
          <SubPageHeader title="Валюта" onBack={() => setSubPage('main')} />
          <div className="p-4">
            <div className="p-8 rounded-3xl bg-[#1c1c1e] border border-white/5 text-center mb-4 shadow-lg">
              <div className="text-7xl mb-4">🍃</div>
              <p className="text-4xl font-bold mb-2" style={{ color: 'var(--app-text)' }}>{(profile as any)?.leaf_balance || 0}</p>
              <p className="text-sm font-medium uppercase tracking-widest mb-8" style={{ color: 'var(--app-text-muted)' }}>Листиков</p>
              <button onClick={() => showError('Пополнение скоро!')} className="w-full py-4 rounded-2xl font-bold text-white bg-blue-500 active:scale-95 transition-transform">Пополнить</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
          }
