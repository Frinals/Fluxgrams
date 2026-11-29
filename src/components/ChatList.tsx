import React, { useState, useEffect, useCallback, memo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { BookmarkIcon, GroupIcon, ChannelIcon, PlusIcon, TrashIcon, VerifiedIcon } from '@/components/Icons';
import StoriesBar from '@/components/StoriesBar';
import SearchView from './SearchView';

export default function ChatList({ onOpenChat, onOpenGroup, onCreateGroup, onViewProfile }: any) {
  const { user, profile } = useAuth();
  const [chats, setChats] = useState<any[]>([]);
  const [savedMessagesChatId, setSavedMessagesChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);

  // Для долгого нажатия (удаление)
  const longPressTimer = useRef<any>(null);

  const loadChats = useCallback(async () => {
    if (!user) return;
    
    // Жесткий таймер на 4 секунды, чтобы не было вечной загрузки на мобильном интернете
    const timer = setTimeout(() => {
      setLoading(false);
    }, 4000);

    try {
      // 1. Загружаем чаты
      const { data: myChats } = await supabase.from('chats').select('*').or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);
      
      if (myChats) {
        // Фильтруем удаленные у себя
        const visibleChats = myChats.filter(c => !c.deleted_for?.includes(user.id));

        if (visibleChats.length > 0) {
          const peerIds = visibleChats.map((c) => c.user1_id === user.id ? c.user2_id : c.user1_id);
          const { data: peers } = await supabase.from('profiles').select('*').in('id', peerIds);
          
          const previews = visibleChats.map(chat => {
            const peer = peers?.find(p => p.id === (chat.user1_id === user.id ? chat.user2_id : chat.user1_id));
            return { ...chat, peer };
          }).filter(c => c.peer);
          
          setChats(previews);
        } else { 
          setChats([]); 
        }
      }

      // 2. Загружаем Избранное (Saved Messages)
      const { data: sChat } = await supabase.rpc('get_or_create_self_chat');
      if (sChat) setSavedMessagesChatId(sChat);

    } catch (error) {
      console.error("Ошибка загрузки чатов:", error);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadChats(); }, [loadChats]);

  // --- УДАЛЕНИЕ ЧАТОВ ---
  const deleteChatForMe = async () => {
    if (!selectedChat || !user) return;
    setChats(prev => prev.filter(c => c.id !== selectedChat.id));
    const chatToDelete = selectedChat;
    setSelectedChat(null);

    const currentDeletedFor = chatToDelete.deleted_for || [];
    const { error } = await supabase.from('chats').update({ deleted_for: [...currentDeletedFor, user.id] }).eq('id', chatToDelete.id);
    if (error) {
      alert('Ошибка удаления: ' + error.message);
      loadChats();
    }
  };

  const deleteChatForEveryone = async () => {
    if (!selectedChat) return;
    setChats(prev => prev.filter(c => c.id !== selectedChat.id));
    const chatToDelete = selectedChat;
    setSelectedChat(null);

    const { error } = await supabase.from('chats').delete().eq('id', chatToDelete.id);
    if (error) {
      alert('Ошибка удаления у всех: ' + error.message + '\n(Проверьте права RLS в Supabase)');
      loadChats();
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

  // --- ЕСЛИ ОТКРЫТ ПОИСК ---
  if (showSearch) {
    return (
      <div className="h-full relative" style={{ background: 'var(--app-bg)' }}>
        <button onClick={() => setShowSearch(false)} className="absolute top-4 left-4 z-50 liquid-glass px-4 py-2 rounded-full font-bold" style={{ color: 'var(--app-text)' }}>← Назад</button>
        <SearchView onOpenChat={onOpenChat} onViewProfile={onViewProfile} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative chat-bg-cobweb" style={{ background: 'var(--app-bg)' }}>
      
      {/* Шапка с поиском */}
      <div className="sticky top-0 z-20 px-5 py-4 liquid-glass flex justify-between items-center">
        <h2 className="text-[26px] font-bold tracking-tight" style={{ color: 'var(--app-text)' }}>Чаты</h2>
        <button onClick={() => setShowSearch(true)} className="p-2 rounded-full liquid-glass text-lg" style={{ color: 'var(--app-text)' }}>🔍</button>
      </div>

      <div className="flex-1 overflow-y-auto pb-32 relative z-10">
        {/* Твои истории */}
        <StoriesBar />
        
        <div className="px-2 pt-2">
          {loading ? (
            <div className="flex justify-center p-10">
              <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--app-accent)' }} />
            </div>
          ) : (
            <>
              {/* Твой список Избранного */}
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

              {/* Твои чаты */}
              {chats.map((c) => (
                <div 
                  key={c.id} 
                  onContextMenu={(e) => { e.preventDefault(); setSelectedChat(c); }} 
                  onTouchStart={() => handleTouchStart(c)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                  onClick={() => onOpenChat(c.id, c.peer)}
                  className="active:scale-[0.98] transition-transform"
                >
                  <ListItem 
                    id={c.peer.id} 
                    avatarUrl={c.peer.avatar_url} 
                    fallbackText={(c.peer.display_name || '?').slice(0,2).toUpperCase()} 
                    name={c.peer.display_name || c.peer.username} 
                    message="Нажмите, чтобы открыть" 
                    isVerified={c.peer.is_verified}
                  />
                </div>
              ))}

              {chats.length === 0 && !savedMessagesChatId && (
                <p className="text-center mt-10" style={{ color: 'var(--app-text-muted)' }}>Нет активных чатов</p>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Плавающая кнопка создания группы */}
      <div className="fixed bottom-[110px] right-5 z-30">
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setShowCreateMenu(!showCreateMenu)} className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg liquid-glass" style={{ background: 'var(--app-accent)', color: '#fff' }}>
          <motion.div animate={{ rotate: showCreateMenu ? 45 : 0 }}><PlusIcon size={26} /></motion.div>
        </motion.button>
      </div>

      {/* Меню создания (Группа/Канал) */}
      <AnimatePresence>
        {showCreateMenu && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-30" onClick={() => setShowCreateMenu(false)} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-44 right-5 z-40 rounded-3xl p-2 shadow-2xl liquid-glass">
              <button onClick={() => { setShowCreateMenu(false); onCreateGroup && onCreateGroup('group'); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/10 transition-colors">
                <GroupIcon size={18} /><span className="font-medium text-sm" style={{ color: 'var(--app-text)' }}>Новая группа</span>
              </button>
              <button onClick={() => { setShowCreateMenu(false); onCreateGroup && onCreateGroup('channel'); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/10 transition-colors">
                <ChannelIcon size={18} /><span className="font-medium text-sm" style={{ color: 'var(--app-text)' }}>Новый канал</span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Меню удаления чата (Долгое нажатие) */}
      <AnimatePresence>
        {selectedChat && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedChat(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="rounded-3xl p-2 w-full max-w-xs liquid-glass" onClick={e => e.stopPropagation()}>
              
              <div className="text-center pb-2 pt-2 mb-2 border-b" style={{ borderColor: 'var(--app-border)' }}>
                <p className="font-bold" style={{ color: 'var(--app-text)' }}>{selectedChat.peer?.display_name}</p>
                <p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>Выберите действие</p>
              </div>

              <button onClick={deleteChatForMe} className="w-full flex items-center gap-3 p-4 text-red-500 rounded-2xl hover:bg-white/5 transition-colors">
                <TrashIcon size={20} /> <span className="font-semibold">Удалить у себя</span>
              </button>
              <button onClick={deleteChatForEveryone} className="w-full flex items-center gap-3 p-4 text-red-600 rounded-2xl hover:bg-white/5 transition-colors">
                <TrashIcon size={20} /> <span className="font-semibold">Удалить у всех</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Компонент строки чата (с красивой аватаркой и галочкой)
const ListItem = memo(function ListItem({ id, avatarUrl, fallbackIcon, fallbackText, name, message, onClick, isSaved, isVerified }: any) {
  return (
    <div onClick={onClick} className="w-full flex items-center gap-4 px-2 py-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
      <div className="relative flex-shrink-0">
        <div className="w-[50px] h-[50px] rounded-full p-[2px]" style={{ background: isSaved ? 'var(--app-accent)' : 'var(--app-border)' }}>
          {avatarUrl ? <img src={avatarUrl} className="w-full h-full rounded-full object-cover border-2" style={{ borderColor: 'var(--app-bg)' }} /> : <div className="w-full h-full rounded-full flex items-center justify-center font-semibold border-2" style={{ background: 'var(--app-surface)', color: 'var(--app-text)', borderColor: 'var(--app-bg)' }}>{fallbackIcon || fallbackText || '?'}</div>}
        </div>
      </div>
      <div className="flex-1 text-left min-w-0">
        <div className="flex items-center gap-1">
          <p className="font-semibold text-[16px] truncate" style={{ color: 'var(--app-text)' }}>{name || 'Пользователь'}</p>
          {isVerified && <VerifiedIcon size={16} className="text-green-500 flex-shrink-0" />}
        </div>
        <p className="text-[14px] truncate" style={{ color: 'var(--app-text-muted)' }}>{message || '...'}</p>
      </div>
    </div>
  );
});
