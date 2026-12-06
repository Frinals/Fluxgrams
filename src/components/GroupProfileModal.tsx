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
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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

        // 1. Получаем участников (только их user_id и role)
        const { data: m } = await supabase.from('group_members').select('role, user_id').eq('group_id', groupId);
        
        if (m) {
          // 2. Отдельно подтягиваем их профили
          if (m.length > 0) {
            const userIds = m.map(item => item.user_id);
            const { data: profilesData } = await supabase.from('profiles').select('*').in('id', userIds);
            
            const combinedMembers = m.map(member => ({
              role: member.role,
              profiles: profilesData?.find(p => p.id === member.user_id) || { id: member.user_id, display_name: 'Пользователь' }
            }));
            
            setMembers(combinedMembers);
            if (combinedMembers.some(item => item.profiles.id === user?.id)) setIsMember(true);
          }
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
    if (!user || isCreator) return;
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
    
    const { data } = await supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('groups').update({ [`${type}_url`]: data.publicUrl }).eq('id', groupId);
    setGroup({ ...group, [`${type}_url`]: data.publicUrl });
  };

  if (loading || !group) return null;

  return (
    <>
      <motion.div 
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed inset-0 z-[9999] bg-[#0f1115] flex flex-col overflow-y-auto"
      >
        <div className="relative w-full h-48 bg-gradient-to-r from-blue-900 to-purple-900 flex-shrink-0">
          {group.banner_url && <img src={group.banner_url} className="w-full h-full object-cover" />}
          <button onClick={onClose} className="absolute top-4 left-4 p-2 bg-black/40 rounded-full text-white backdrop-blur-md z-10"><XIcon size={24} /></button>
          
          {isCreator && (
            <>
              <button onClick={() => bannerInputRef.current?.click()} className="absolute bottom-4 right-4 p-2 bg-black/50 rounded-full text-white backdrop-blur-md z-10"><ImageIcon size={20} /></button>
              <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
            </>
          )}
        </div>

        <div className="relative px-4 flex flex-col items-center -mt-16 z-10">
          <div className="w-32 h-32 rounded-full border-4 border-[#0f1115] bg-gray-700 flex items-center justify-center text-4xl font-bold text-white shadow-xl overflow-hidden relative">
            {group.avatar_url ? <img src={group.avatar_url} className="w-full h-full object-cover" /> : group.name[0]}
            {isCreator && (
              <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <ImageIcon size={28} className="text-white" />
              </button>
            )}
            <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
          </div>

          <div className="text-center mt-4 w-full max-w-md">
            {isEditing ? (
              <div className="space-y-3 w-full bg-white/5 p-4 rounded-2xl border border-white/10">
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-3 rounded-xl bg-black/30 text-white border border-white/10 outline-none font-bold text-center" placeholder="Название" />
                <div className="flex items-center bg-black/30 border border-white/10 rounded-xl px-3">
                  <span className="text-gray-400">@</span>
                  <input type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)} className="w-full p-3 bg-transparent text-white outline-none" placeholder="username" />
                </div>
                <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="w-full p-3 rounded-xl bg-black/30 text-white border border-white/10 outline-none resize-none h-24" placeholder="Описание" />
                <div className="flex gap-2">
                  <button onClick={() => setIsEditing(false)} className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold">Отмена</button>
                  <button onClick={handleSave} disabled={isSaving} className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold">{isSaving ? '...' : 'Сохранить'}</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-2xl font-bold text-white">{group.name}</h2>
                </div>
                <p className="text-[15px] text-blue-400">@{group.username || 'channel'}</p>
                <div className="flex items-center justify-center gap-3 mt-2 text-sm text-gray-400">
                  <span>{members.length} {group.type === 'channel' ? 'подписчиков' : 'участников'}</span>
                  <span>•</span>
                  <span>Создан {new Date(group.created_at).toLocaleDateString('ru-RU')}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {!isEditing && group.description && (
          <div className="p-4 w-full max-w-md mx-auto mt-4">
             <p className="text-sm text-white bg-white/5 p-4 rounded-2xl border border-white/10">{group.description}</p>
          </div>
        )}

        {!isEditing && (
          <div className="p-4 w-full max-w-md mx-auto mt-2 space-y-3 pb-24">
            {isMember && (
              <button onClick={() => onOpenChat(group)} className="w-full py-4 rounded-2xl font-bold bg-blue-500 text-white flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg shadow-blue-500/30">
                <ChatIcon size={22} /> {group.type === 'channel' ? 'Читать канал' : 'Открыть чат'}
              </button>
            )}

            {isCreator ? (
              <>
                <button onClick={() => setIsEditing(true)} className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <EditIcon size={20} /> Редактировать профиль
                </button>
                <button onClick={() => setShowMembers(true)} className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <UsersIcon size={20} /> Список участников ({members.length})
                </button>
              </>
            ) : (
              <button onClick={toggleSubscription} className={`w-full py-4 rounded-2xl font-bold transition-transform active:scale-95 ${isMember ? 'bg-white/10 text-red-500' : 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'}`}>
                {isMember ? (group.type === 'channel' ? 'Отписаться' : 'Покинуть') : (group.type === 'channel' ? 'Подписаться' : 'Вступить')}
              </button>
            )}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {showMembers && (
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed inset-0 z-[99999] bg-[#0f1115] flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-[#1a1a1a] sticky top-0">
              <button onClick={() => setShowMembers(false)} className="text-white"><XIcon size={24} /></button>
              <h2 className="text-lg font-bold text-white">Участники ({members.length})</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {members.map((m: any, idx: number) => (
                <div key={idx} onClick={() => { setShowMembers(false); onViewProfile(m.profiles.id, false); }} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 cursor-pointer">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700 flex items-center justify-center text-white font-bold">
                    {m.profiles?.avatar_url ? <img src={m.profiles.avatar_url} className="w-full h-full object-cover" /> : m.profiles?.display_name?.[0] || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-white text-[15px]">{m.profiles?.display_name || 'Пользователь'}</p>
                    <p className="text-xs text-gray-400">@{m.profiles?.username || 'user'}</p>
                  </div>
                  {m.role === 'creator' && <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded">Владелец</span>}
                </m.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
