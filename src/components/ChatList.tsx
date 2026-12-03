import React, { useState, useEffect, useCallback, memo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { BookmarkIcon, GroupIcon, ChannelIcon, PlusIcon, TrashIcon, VerifiedIcon } from '@/components/Icons';
import StoriesBar from '@/components/StoriesBar';
import SearchView from './SearchView';
import CreateGroupModal from './CreateGroupModal';

export default function ChatList({ onOpenChat, onOpenGroup, onViewProfile }: any) {
  const { user, profile } = useAuth();
  
  // Данные
  const [chats, setChats] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [savedMessagesChatId, setSavedMessagesChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Интерфейс
  const [showSearch, setShowSearch] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [createType, setCreateType] = useState<'group' | 'channel' | null>(null);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);

  // Для долгого нажатия
  const longPressTimer = useRef<any>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    
    const timer = setTimeout(() => setLoading(false), 4000); // Защита от вечной загрузки

    try {
      // 1. Личные чаты
      const { data: myChats } = await supabase.from('chats').select('*').or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);
      if (myChats) {
        const visibleChats = myChats.filter(c => !c.deleted_for?.includes(user.id));
        if (visibleChats.length > 0) {
          const peerIds = visibleChats.map((c) => c.user1_id === user.id ? c.user2_id : c.user1_id);
          const { data: peers } = await supabase.from('profiles').select('*').in('id', peerIds);
          
          const previews = visibleChats.map(chat => {
            const peer = peers?.find(p => p.id === (chat.user1_id === user.id ? chat.user2_id : chat.user1_id));
            return { ...chat, peer, itemType: 'user' };
          }).filter(c => c.peer);
          
          setChats(previews);
        } else {
          setChats([]);
        }
      }

      // 2. Группы и каналы
      const { data: myGroups } = await supabase.from('group_members').select('group_id, groups(*)').eq('user_id', user.id);
      if (myGroups) {
        setGroups(myGroups.map(gm => ({ ...gm.groups, itemType: 'group' })));
      }

      // 3. Избранное
      const { data: sChat } = await supabase.rpc('get_or_create_self_chat');
      if (sChat) setSavedMessagesChatId(sChat);

    } catch (error) {
      console.error("Ошибка загрузки чатов:", error);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  // --- УДАЛЕНИЕ ЧАТОВ ---
  const deleteChatForMe = async () => {
    if (!selectedChat || !user) return;
    const chatToDelete = selectedChat;
    setSelectedChat(null);

    if (chatToDelete.itemType === 'group') {
      // Выход из группы
      setGroups(prev => prev.filter(g => g.id !== chatToDelete.id));
      await supabase.from('group_members').delete().eq('group_id', chatToDelete.id).eq('user_id', user.id);
    } else {
      // Скрытие личного чата
      setChats(prev => prev.filter(c => c.id !== chatToDelete.id));
      await supabase.from('chats').update({ deleted_for: [...(chatToDelete.deleted_for || []), user.id] }).eq('id', chatToDelete.id);
    }
  };

  const deleteChatForEveryone = async () => {
    if (!selectedChat) return;
    const chatToDelete = selectedChat;
    setSelectedChat(null);

    if (chatToDelete.itemType === 'user') {
      setChats(prev => prev.filter(c => c.id !== chatToDelete.id));
      await supabase.from('chats').delete().eq('id', chatToDelete.id);
    } else {
      alert('Каналы и группы нельзя удалить у всех!');
    }
  };

  // --- ДОЛГОЕ НАЖАТИЕ ---
  const handleTouchStart = (chat: any) => {
    longPressTimer.current = setTimeout(() => {
      setSelectedChat(chat);
    }, 500); 
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  // Если открыт поиск
  if (showSearch) {
    return (
      <div className="h-full relative" style={{ background: 'var(--app-bg)' }}>
        <button onClick={() => setShowSearch(false)} className="absolute top-4 left-4 z-50 liquid-glass px-4 py-2 rounded-full font-bold text-white">← Назад</button>
        <SearchView onOpenChat={onOpenChat} onViewProfile={onViewProfile} onOpenGroup={onOpenGroup} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative" style={{ background: 'var(--app-bg)' }}>
      
      {/* Модалка создания */}
      {createType && (
        <CreateGroupModal 
          type={createType} 
          onClose={() => setCreateType(null)} 
          onSuccess={(id) => { setCreateType(null); onOpenGroup(id); }} 
        />
      )}

      {/* Шапка */}
      <div className="sticky top-0 z-20 px-5 py-4 liquid-glass flex justify-between items-center">
        <h2 className="text-[26px] font-bold tracking-tight text-white">Чаты</h2>
        <button onClick={() => setShowSearch(true)} className="p-2 rounded-full liquid-glass text-lg text-white">🔍</button>
      </div>

      <div className="flex-1 overflow-y-auto pb-32 relative z-10">
        <StoriesBar />
        
        <div className="px-2 pt-2">
          {loading ? (
            <div className="flex justify-center p-10"><div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin border-blue-500" /></div>
          ) : (
            <>
              {/* Избранное */}
              {savedMessagesChatId && (
                <ListItem 
                  id="saved" 
                  fallbackIcon={<BookmarkIcon size={22} />} 
                  name="Избранное" 
                  message="Личные заметки" 
                  onClick={() => onOpenChat(savedMessagesChatId, profile)} 
                  isSaved 
                />
              )}

              {/* Группы и Каналы */}
              {groups.map((g) => (
                <ListItem 
                  key={g.id} 
                  id={g.id}
                  avatarUrl={g.avatar_url}
                  fallbackText={g.name[0]}
                  name={g.name}
                  message={g.type === 'channel' ? 'Канал' : 'Группа'}
                  onClick={() => onOpenGroup(g.id)}
                  onContextMenu={(e: any) => { e.preventDefault(); setSelectedChat(g); }}
                  onTouchStart={() => handleTouchStart(g)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                />
              ))}

              {/* Личные чаты */}
              {chats.map((c) => (
                <ListItem 
                  key={c.id} 
                  id={c.peer.id} 
                  avatarUrl={c.peer.avatar_url} 
                  fallbackText={(c.peer.display_name || '?').slice(0,2).toUpperCase()} 
                  name={c.peer.display_name || c.peer.username} 
                  message="Нажмите, чтобы открыть" 
                  isVerified={c.peer.is_verified}
                  onClick={() => onOpenChat(c.id, c.peer)} 
                  onContextMenu={(e: any) => { e.preventDefault(); setSelectedChat(c); }}
                  onTouchStart={() => handleTouchStart(c)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                />
              ))}

              {chats.length === 0 && groups.length === 0 && (
                <p className="text-center mt-10" style={{ color: 'var(--app-text-muted)' }}>Нет активных чатов</p>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Кнопка создания */}
      <div className="fixed bottom-[110px] right-5 z-30">
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setShowCreateMenu(!showCreateMenu)} className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg liquid-glass bg-blue-500 text-white">
          <motion.div animate={{ rotate: showCreateMenu ? 45 : 0 }}><PlusIcon size={26} /></motion.div>
        </motion.button>
      </div>

      {/* Меню создания */}
      <AnimatePresence>
        {showCreateMenu && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-30" onClick={() => setShowCreateMenu(false)} />
            <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} className="fixed bottom-44 right-5 z-40 rounded-3xl p-2 shadow-2xl bg-[#1a1a1a] border border-white/10 w-48">
              <button onClick={() => { setShowCreateMenu(false); setCreateType('group'); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/10 transition-colors text-white">
                <GroupIcon size={18} /><span className="font-medium text-sm">Новая группа</span>
              </button>
              <button onClick={() => { setShowCreateMenu(false); setCreateType('channel'); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/10 transition-colors text-white">
                <ChannelIcon size={18} /><span className="font-medium text-sm">Новый канал</span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Меню удаления (долгое нажатие) */}
      <AnimatePresence>
        {selectedChat && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedChat(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="rounded-3xl p-2 w-full max-w-xs liquid-glass" onClick={e => e.stopPropagation()}>
              <div className="text-center pb-2 pt-2 mb-2 border-b border-white/10">
                <p className="font-bold text-white">{selectedChat.name || selectedChat.peer?.display_name}</p>
                <p className="text-xs text-gray-400">Выберите действие</p>
              </div>
              <button onClick={deleteChatForMe} className="w-full flex items-center gap-3 p-4 text-red-500 rounded-2xl hover:bg-white/5 transition-colors">
                <TrashIcon size={20} /> <span className="font-semibold">{selectedChat.itemType === 'group' ? 'Покинуть' : 'Удалить у себя'}</span>
              </button>
              {selectedChat.itemType === 'user' && (
                <button onClick={deleteChatForEveryone} className="w-full flex items-center gap-3 p-4 text-red-600 rounded-2xl hover:bg-white/5 transition-colors">
                  <TrashIcon size={20} /> <span className="font-semibold">Удалить у всех</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Компонент строки чата
const ListItem = memo(function ListItem({ id, avatarUrl, fallbackIcon, fallbackText, name, message, onClick, isSaved, isVerified, onContextMenu, onTouchStart, onTouchEnd, onTouchMove }: any) {
  return (
    <div 
      onClick={onClick} 
      onContextMenu={onContextMenu}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchMove={onTouchMove}
      className="w-full flex items-center gap-4 px-2 py-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer active:scale-[0.98]"
    >
      <div className="relative flex-shrink-0">
        <div className="w-[50px] h-[50px] rounded-full p-[2px]" style={{ background: isSaved ? 'var(--app-accent)' : 'var(--app-border)' }}>
          {avatarUrl ? <img src={avatarUrl} className="w-full h-full rounded-full object-cover border-2" style={{ borderColor: 'var(--app-bg)' }} /> : <div className="w-full h-full rounded-full flex items-center justify-center font-semibold border-2 text-white" style={{ background: 'var(--app-surface)', borderColor: 'var(--app-bg)' }}>{fallbackIcon || fallbackText || '?'}</div>}
        </div>
      </div>
      <div className="flex-1 text-left min-w-0">
        <div className="flex items-center gap-1">
          <p className="font-semibold text-[16px] truncate text-white">{name || 'Пользователь'}</p>
          {isVerified && <VerifiedIcon size={16} color="#3b82f6" />}
        </div>
        <p className="text-[14px] truncate text-gray-400">{message || '...'}</p>
      </div>
    </div>
  );
});
