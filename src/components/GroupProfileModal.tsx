import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon, EditIcon, VerifiedIcon, ChatIcon } from '@/components/Icons';

export default function GroupProfileModal({ groupId, onClose, onOpenChat }: { groupId: string, onClose: () => void, onOpenChat: (group: any) => void }) {
  const { user } = useAuth();
  const [group, setGroup] = useState<any>(null);
  const [membersCount, setMembersCount] = useState(0);
  const [isMember, setIsMember] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) return;
    const fetchGroup = async () => {
      const { data: g } = await supabase.from('groups').select('*').eq('id', groupId).single();
      if (g) setGroup(g);

      const { count } = await supabase.from('group_members').select('*', { count: 'exact', head: true }).eq('group_id', groupId);
      setMembersCount(count || 0);

      if (user) {
        const { data: member } = await supabase.from('group_members').select('role').eq('group_id', groupId).eq('user_id', user.id).maybeSingle();
        if (member) {
          setIsMember(true);
          if (member.role === 'creator' || member.role === 'admin') setIsAdmin(true);
        }
      }
      setLoading(false);
    };
    fetchGroup();
  }, [groupId, user]);

  const toggleSubscription = async () => {
    if (!user) return;
    if (isMember) {
      await supabase.from('group_members').delete().eq('group_id', groupId).eq('user_id', user.id);
      setIsMember(false);
      setMembersCount(prev => prev - 1);
    } else {
      await supabase.from('group_members').insert({ group_id: groupId, user_id: user.id, role: 'member' });
      setIsMember(true);
      setMembersCount(prev => prev + 1);
      onOpenChat(group); // Сразу открываем чат после подписки
    }
  };

  if (loading || !group) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm bg-[#1a1a1a] rounded-3xl overflow-hidden border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        
        {/* Шапка с фоном */}
        <div className="h-24 bg-gradient-to-r from-blue-900 to-purple-900 relative">
          <button onClick={onClose} className="absolute top-3 right-3 p-2 bg-black/40 rounded-full text-white backdrop-blur-md"><XIcon size={20} /></button>
        </div>

        <div className="px-6 pb-6 relative flex flex-col items-center -mt-12">
          <div className="w-24 h-24 rounded-full border-4 border-[#1a1a1a] bg-gray-700 flex items-center justify-center text-3xl font-bold text-white shadow-xl overflow-hidden">
            {group.avatar_url ? <img src={group.avatar_url} className="w-full h-full object-cover" /> : group.name[0]}
          </div>

          <div className="text-center mt-3 w-full">
            <h2 className="text-xl font-bold text-white flex items-center justify-center gap-1">
              {group.name}
            </h2>
            {group.username && <p className="text-sm text-blue-400">@{group.username}</p>}
            <p className="text-xs text-gray-400 mt-1">{membersCount} {group.type === 'channel' ? 'подписчиков' : 'участников'}</p>
            
            {group.description && (
              <p className="text-sm text-gray-300 mt-4 bg-white/5 p-3 rounded-xl">{group.description}</p>
            )}
          </div>

          <div className="w-full mt-6 space-y-2">
            {/* Кнопка открытия чата (если уже подписан) */}
            {isMember && (
              <button onClick={() => onOpenChat(group)} className="w-full py-3 rounded-xl font-bold bg-blue-500 text-white flex items-center justify-center gap-2 active:scale-95 transition-transform">
                <ChatIcon size={18} /> {group.type === 'channel' ? 'Читать канал' : 'Открыть чат'}
              </button>
            )}

            <button onClick={toggleSubscription} className={`w-full py-3 rounded-xl font-bold transition-transform active:scale-95 ${isMember ? 'bg-white/10 text-red-500' : 'bg-blue-500 text-white'}`}>
              {isMember ? (group.type === 'channel' ? 'Отписаться' : 'Покинуть') : (group.type === 'channel' ? 'Подписаться' : 'Вступить')}
            </button>

            {isAdmin && (
              <div className="pt-4 border-t border-white/10 mt-4">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2 text-center">Управление</p>
                <button className="w-full py-3 rounded-xl bg-white/5 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/10 active:scale-95 transition-transform">
                  <EditIcon size={18} /> Редактировать профиль
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
