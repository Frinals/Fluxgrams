import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon, VerifiedIcon, ChatIcon, UserIcon, PlusIcon, LockIcon } from '@/components/Icons';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserProfileModal({ profileId, onClose, onOpenChat }: any) {
  const { user, profile: myProfile } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [isContact, setIsContact] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Состояния для админки
  const [showBanModal, setShowBanModal] = useState(false);
  const [banDuration, setBanDuration] = useState('1d');
  const [banReason, setBanReason] = useState('Нарушение правил конфиденциальности');
  const [isProcessing, setIsProcessing] = useState(false);

  const isAdmin = myProfile?.is_admin;
  const isMe = user?.id === profileId;

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      const { data } = await supabase.from('profiles').select('*').eq('id', profileId).single();
      if (data) setProfile(data);

      if (user) {
        const { data: contactData } = await supabase.from('contacts').select('id').eq('user_id', user.id).eq('contact_id', profileId).maybeSingle();
        setIsContact(!!contactData);
      }
      setLoading(false);
    };
    loadProfile();
  }, [profileId, user]);

  // Проверка на истекший бан
  useEffect(() => {
    if (profile?.is_banned && profile?.banned_until) {
      if (new Date(profile.banned_until) < new Date()) {
         // Бан истек, обновляем БД
         supabase.from('profiles').update({ is_banned: false, ban_reason: null, banned_until: null }).eq('id', profileId).then(() => {
            setProfile({ ...profile, is_banned: false });
         });
      }
    }
  }, [profile, profileId]);

  const toggleContact = async () => {
    if (!user) return;
    if (isContact) {
      await supabase.from('contacts').delete().eq('user_id', user.id).eq('contact_id', profileId);
      setIsContact(false);
    } else {
      await supabase.from('contacts').insert({ user_id: user.id, contact_id: profileId });
      setIsContact(true);
    }
  };

  // ✅ ФУНКЦИЯ БАНА
  const handleBan = async () => {
    setIsProcessing(true);
    let banUntil = null;
    if (banDuration !== 'forever') {
      const now = new Date();
      if (banDuration === '1d') now.setDate(now.getDate() + 1);
      if (banDuration === '15d') now.setDate(now.getDate() + 15);
      if (banDuration === '30d') now.setDate(now.getDate() + 30);
      if (banDuration === '1y') now.setFullYear(now.getFullYear() + 1);
      banUntil = now.toISOString();
    }

    await supabase.from('profiles').update({
      is_banned: true,
      ban_reason: banReason,
      banned_until: banUntil
    }).eq('id', profileId);

    setProfile({ ...profile, is_banned: true, ban_reason: banReason, banned_until: banUntil });
    setShowBanModal(false);
    setIsProcessing(false);
  };

  const handleUnban = async () => {
    setIsProcessing(true);
    await supabase.from('profiles').update({
      is_banned: false,
      ban_reason: null,
      banned_until: null
    }).eq('id', profileId);
    setProfile({ ...profile, is_banned: false, ban_reason: null, banned_until: null });
    setIsProcessing(false);
  };

  const handleWarn = async () => {
    setIsProcessing(true);
    const newCount = (profile.warnings_count || 0) + 1;
    await supabase.from('profiles').update({ warnings_count: newCount }).eq('id', profileId);
    setProfile({ ...profile, warnings_count: newCount });
    setIsProcessing(false);
    alert(`Выдано предупреждение. Всего: ${newCount}`);
  };

  if (loading || !profile) return null;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=ffffff&color=000000&data=${encodeURIComponent(`https://frinals.github.io/Fluxgrams/?user_id=${profileId}`)}`;

  return (
    <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-sm bg-[#1c1c1e] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative" onClick={e => e.stopPropagation()}>
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-black/40 rounded-full text-white z-20"><XIcon size={20} /></button>
        
        <div className="h-32 bg-gradient-to-r from-blue-900 to-purple-900 relative">
          {profile.banner_url && !profile.is_banned && <img src={profile.banner_url} className="w-full h-full object-cover" />}
        </div>

        <div className="px-6 pb-6 flex flex-col items-center -mt-12 relative z-10">
          
          {/* ✅ ЧЕРНАЯ АВАТАРКА ДЛЯ ЗАБАНЕННЫХ */}
          <div className={`w-24 h-24 rounded-full border-4 border-[#1c1c1e] overflow-hidden flex items-center justify-center text-3xl font-bold shadow-xl ${profile.is_banned ? 'bg-black text-gray-700' : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'}`}>
            {profile.is_banned ? <LockIcon size={32} /> : (profile.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile.display_name?.[0])}
          </div>
          
          <div className="text-center mt-3 w-full">
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-2">
                {/* ✅ ЗАБЛОКИРОВАННЫЙ НИК */}
                <h2 className={`text-xl font-bold ${profile.is_banned ? 'text-gray-500 line-through' : 'text-white'}`}>
                  {profile.is_banned ? 'Аккаунт заблокирован' : profile.display_name}
                </h2>
                {!profile.is_banned && profile.is_verified && <VerifiedIcon size={18} type="blogger" />}
              </div>
              
              {/* ✅ ПРИЧИНА БЛОКИРОВКИ */}
              {profile.is_banned && (
                <div className="mt-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl">
                   <p className="text-xs text-red-400 font-medium">
                     Причина: {profile.ban_reason || 'Нарушение правил конфиденциальности'}
                   </p>
                   {profile.banned_until && (
                     <p className="text-[10px] text-red-500/70 mt-1">
                       До: {new Date(profile.banned_until).toLocaleDateString()}
                     </p>
                   )}
                </div>
              )}

              <p className="text-sm text-gray-400 mt-1">@{profile.username}</p>
              {profile.warnings_count > 0 && (
                <p className="text-xs text-yellow-500 mt-1 font-bold">Предупреждений: {profile.warnings_count}</p>
              )}
            </div>
          </div>

          {profile.bio && !profile.is_banned && <p className="text-sm text-gray-300 mt-3 text-center">{profile.bio}</p>}

          {!profile.is_banned && (
            <div className="flex gap-2 w-full mt-6">
              <button onClick={() => { onClose(); onOpenChat(profile); }} className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform">
                <ChatIcon size={18} /> Написать
              </button>
              <button onClick={toggleContact} className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform ${isContact ? 'bg-red-500/20 text-red-500' : 'bg-white/10 text-white'}`}>
                {isContact ? <XIcon size={18} /> : <PlusIcon size={18} />}
                {isContact ? 'Удалить' : 'В контакты'}
              </button>
            </div>
          )}

          {/* ✅ АДМИН ПАНЕЛЬ */}
          {isAdmin && !isMe && (
            <div className="w-full mt-4 p-4 rounded-2xl bg-red-500/5 border border-red-500/20">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-3 text-center">Панель администратора</h3>
              <div className="flex gap-2">
                {!profile.is_banned ? (
                  <>
                    <button onClick={handleWarn} disabled={isProcessing} className="flex-1 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg text-sm font-bold active:scale-95 transition-transform">
                      Предупредить
                    </button>
                    <button onClick={() => setShowBanModal(true)} disabled={isProcessing} className="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm font-bold active:scale-95 transition-transform">
                      Забанить
                    </button>
                  </>
                ) : (
                  <button onClick={handleUnban} disabled={isProcessing} className="w-full py-2 bg-green-500 text-white rounded-lg text-sm font-bold active:scale-95 transition-transform">
                    Разблокировать
                  </button>
                )}
              </div>
            </div>
          )}

          {!profile.is_banned && (
            <div className="mt-6 p-3 bg-white rounded-2xl shadow-lg">
              <img src={qrUrl} alt="QR" className="w-24 h-24" />
            </div>
          )}
        </div>
      </motion.div>

      {/* ✅ МОДАЛКА ВЫБОРА СРОКА БАНА */}
      <AnimatePresence>
        {showBanModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-[#2a2a2a] rounded-3xl p-6 w-full max-w-xs border border-white/10">
              <h3 className="text-lg font-bold text-white text-center mb-4">Заблокировать аккаунт</h3>
              
              <label className="text-xs text-gray-400 mb-1 block">Срок блокировки</label>
              <select value={banDuration} onChange={e => setBanDuration(e.target.value)} className="w-full bg-black/40 text-white p-3 rounded-xl mb-3 outline-none border border-white/5">
                <option value="1d">1 день</option>
                <option value="15d">15 дней</option>
                <option value="30d">30 дней</option>
                <option value="1y">1 год</option>
                <option value="forever">Навсегда</option>
              </select>

              <label className="text-xs text-gray-400 mb-1 block">Причина (видна всем)</label>
              <input type="text" value={banReason} onChange={e => setBanReason(e.target.value)} className="w-full bg-black/40 text-white p-3 rounded-xl mb-6 outline-none border border-white/5" placeholder="Нарушение..." />

              <div className="flex gap-2">
                <button onClick={() => setShowBanModal(false)} className="flex-1 py-3 bg-white/10 text-white rounded-xl font-bold">Отмена</button>
                <button onClick={handleBan} disabled={isProcessing} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold">Забанить</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
