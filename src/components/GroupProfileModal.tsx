import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon, EditIcon, ChatIcon, ImageIcon, UsersIcon } from '@/components/Icons';

export default function GroupProfileModal({ groupId, onClose, onOpenChat, onViewProfile }: any) {
  const { user } = useAuth();
  const [group, setGroup] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [isCreator, setIsCreator] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Режим редактирования
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Просмотр участников
  const [showMembers, setShowMembers] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!groupId) return;
    const fetchGroup = async () => {
      try {
        const { data: g } = await supabase.from('groups').select('*').eq('id', groupId).single();
        if (g) {
          setGroup(g);
          setEditName(g.name);
          setEditUsername(g.username || '');
          setEditDesc(g.description || '');
          setIsCreator(g.creator_id === user?.id);
        }

        // Участники
        const { data: m } = await supabase.from('group_members').select('role, profiles(*)').eq('group_id', groupId);
        if (m) {
          setMembers(m);
          const myMember = m.find(item => item.profiles.id === user?.id);
          if (myMember) setIsMember(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroup();
  }, [groupId, user]);

  const toggleSubscription = async () => {
    if (!user || isCreator) return; // Создатель не может отписаться от своего канала
    if (isMember) {
      await supabase.from('group_members').delete().eq('group_id', groupId).eq('user_id', user.id);
      setIsMember(false);
      setMembers(prev => prev.filter(m => m.profiles.id !== user.id));
    } else {
      await supabase.from('group_members').insert({ group_id: groupId, user_id: user.id, role: 'member' });
      setIsMember(true);
      const { data: myProfile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (myProfile) setMembers(prev => [...prev, { role: 'member', profiles: myProfile }]);
    }
  };

  const handleSave = async () => {
    if (!user || !isCreator) return;
    setIsSaving(true);
    await supabase.from('groups').update({
      name: editName.trim(),
      username: editUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, ''),
      description: editDesc.trim()
    }).eq('id', groupId);
    
    setGroup({ ...group, name: editName, username: editUsername, description: editDesc });
    setIsEditing(false);
    setIsSaving(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file || !user || !isCreator) return;
    
    const fileName = `groups/${groupId}/${type}_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) { alert(error.message); return; }
    
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('groups').update({ [`${type}_url`]: data.publicUrl }).eq('id', groupId);
    setGroup({ ...group, [`${type}_url`]: data.publicUrl });
  };

  if (loading || !group) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="w-full max-w-sm bg-[#1a1a1a] rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
        
        {/* БАННЕР */}
        <div className="h-32 bg-gradient-to-r from-blue-900 to-purple-900 relative flex-shrink-0">
          {group.banner_url && <img src={group.banner_url} className="w-full h-full object-cover" />}
          <button onClick={onClose} className="absolute top-3 right-3 p-2 bg-black/40 rounded-full text-white backdrop-blur-md z-10"><XIcon size={20} /></button>
          {isCreator && (
            <>
              <button onClick={() => bannerInputRef.current?.click()} className="absolute bottom-3 right-3 p-2 bg-black/50 rounded-full text-white backdrop-blur-md z-10"><ImageIcon size={16} /></button>
              <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
            </>
          )}
        </div>

        <div className="px-6 pb-6 relative flex flex-col items-center overflow-y-auto">
          {/* АВАТАРКА */}
          <div className="w-24 h-24 rounded-full border-4 border-[#1a1a1a] bg-gray-700 flex items-center justify-center text-3xl font-bold text-white shadow-xl overflow-hidden -mt-12 relative z-10">
            {group.avatar_url ? <img src={group.avatar_url} className="w-full h-full object-cover" /> : group.name[0]}
            {isCreator && (
              <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <ImageIcon size={24} className="text-white" />
              </button>
            )}
            <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
          </div>

          {/* ИНФО ИЛИ РЕДАКТОР */}
          {isEditing ? (
            <div className="w-full mt-4 space-y-3">
              <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-2.5 rounded-xl bg-black/30 text-white border border-white/10 outline-none text-center font-bold" placeholder="Название" />
              <div className="flex items-center bg-black/30 border border-white/10 rounded-xl px-3">
                <span className="text-gray-400">@</span>
                <input type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)} className="w-full p-2.5 bg-transparent text-white outline-none text-center" placeholder="username" />
              </div>
              <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="w-full p-2.5 rounded-xl bg-black/30 text-white border border-white/10 outline-none resize-none h-20 text-sm" placeholder="Описание" />
              <div className="flex gap-2">
                <button onClick={() => setIsEditing(false)} className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold">Отмена</button>
                <button onClick={handleSave} disabled={isSaving} className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold">{isSaving ? '...' : 'Сохранить'}</button>
              </div>
            </div>
          ) : (
            <div className="text-center mt-3 w-full">
              <h2 className="text-xl font-bold text-white flex items-center justify-center gap-1">{group.name}</h2>
              {group.username && <p className="text-sm text-blue-400">@{group.username}</p>}
              
              <div className="flex items-center justify-center gap-4 mt-2 text-xs text-gray-400">
                <span>{members.length} {group.type === 'channel' ? 'подписчиков' : 'участников'}</span>
                <span>•</span>
                <span>Создан {new Date(group.created_at).toLocaleDateString('ru-RU')}</span>
              </div>

              {group.description && (
                <p className="text-sm text-gray-300 mt-4 bg-white/5 p-3 rounded-xl">{group.description}</p>
              )}
            </div>
          )}

          {/* КНОПКИ */}
          {!isEditing && (
            <div className="w-full mt-6 space-y-2">
              {isMember && !isCreator && (
                <button onClick={() => onOpenChat(group)} className="w-full py-3 rounded-xl font-bold bg-blue-500 text-white flex items-center justify-center gap-2 active:scale-95 transition-transform">
                  <ChatIcon size={18} /> {group.type === 'channel' ? 'Читать канал' : 'Открыть чат'}
                </button>
              )}

              {isCreator ? (
                <>
                  <button onClick={() => onOpenChat(group)} className="w-full py-3 rounded-xl font-bold bg-blue-500 text-white flex items-center justify-center gap-2">
                    <ChatIcon size={18} /> Перейти в канал
                  </button>
                  <button onClick={() => setIsEditing(true)} className="w-full py-3 rounded-xl bg-white/5 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/10">
                    <EditIcon size={18} /> Редактировать профиль
                  </button>
                  <button onClick={() => setShowMembers(true)} className="w-full py-3 rounded-xl bg-white/5 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/10">
                    <UsersIcon size={18} /> Список участников ({members.length})
                  </button>
                </>
              ) : (
                <button onClick={toggleSubscription} className={`w-full py-3 rounded-xl font-bold transition-transform active:scale-95 ${isMember ? 'bg-white/10 text-red-500' : 'bg-blue-500 text-white'}`}>
                  {isMember ? (group.type === 'channel' ? 'Отписаться' : 'Покинуть') : (group.type === 'channel' ? 'Подписаться' : 'Вступить')}
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* СПИСОК УЧАСТНИКОВ (ДЛЯ СОЗДАТЕЛЯ) */}
      <AnimatePresence>
        {showMembers && (
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed inset-0 z-[9999] bg-[#0f1115] flex flex-col max-w-sm mx-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-[#1a1a1a]">
              <button onClick={() => setShowMembers(false)} className="text-white"><XIcon size={24} /></button>
              <h2 className="text-lg font-bold text-white">Участники</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {members.map((m: any, idx: number) => (
                <div key={idx} onClick={() => { setShowMembers(false); onViewProfile(m.profiles.id); }} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 cursor-pointer">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700 flex items-center justify-center text-white font-bold">
                    {m.profiles?.avatar_url ? <img src={m.profiles.avatar_url} className="w-full h-full object-cover" /> : m.profiles?.display_name?.[0] || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-white text-[15px]">{m.profiles?.display_name || 'Пользователь'}</p>
                    <p className="text-xs text-gray-400">@{m.profiles?.username || 'user'}</p>
                  </div>
                  {m.role === 'creator' && <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded">Владелец</span>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
