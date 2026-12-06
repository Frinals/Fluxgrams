import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { BackIcon, SendIcon, PhoneIcon, ImageIcon, MusicIcon, TrashIcon, EditIcon, GiftIcon, VerifiedIcon, XIcon } from '@/components/Icons';
import GiftAnimation from './GiftAnimation';

export default function ChatView({ chatId, peer, group, onBack, onCall, onViewProfile }: any) {
  const { user } = useAuth();
  
  // Данные
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Модалки
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftType, setGiftType] = useState<'heart' | 'mask'>('heart');
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  // --- ПРАВА ДОСТУПА ---
  const isChannel = group?.type === 'channel';
  const isCreator = group?.creator_id === user?.id;
  const canPost = !group || !isChannel || isCreator; 

  // --- 1. ЗАГРУЗКА СООБЩЕНИЙ (С ИСПРАВЛЕНИЕМ ДЛЯ КАНАЛОВ) ---
  const loadMessages = useCallback(async () => {
    const query = supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(100);
    
    if (chatId) {
      query.eq('chat_id', chatId);
    } else if (group) {
      query.eq('group_id', group.id);
    }
    
    const { data, error } = await query;
    if (error) {
      console.error("Ошибка загрузки сообщений:", error);
    } else if (data) {
      const visibleMsgs = data.filter(m => !m.deleted_for?.includes(user?.id));
      setMessages(visibleMsgs);
    }
  }, [chatId, group, user]);

  useEffect(() => {
    loadMessages();
    const channel = supabase.channel(`chat_${chatId || group?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
        const matchesChat = chatId && payload.new.chat_id === chatId;
        const matchesGroup = group && payload.new.group_id === group.id;

        if (matchesChat || matchesGroup) {
          if (payload.eventType === 'INSERT') {
            setMessages(prev => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]);
          }
          if (payload.eventType === 'UPDATE') {
            if (payload.new.is_deleted) {
              setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, is_deleted: true, content: 'Сообщение удалено', media_url: null } : m));
            } else {
              setMessages(prev => prev.map(m => m.id === payload.new.id ? payload.new : m));
            }
          }
        }
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadMessages, chatId, group]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // --- 2. ОТПРАВКА ТЕКСТА (С ИСПРАВЛЕНИЕМ ДЛЯ КАНАЛОВ) ---
  const handleSend = async () => {
    if (!input.trim() || !user || !canPost) return;
    const text = input;
    setInput('');
    
    if (isEditing && selectedMsg) {
      const { error } = await supabase.from('messages').update({ content: text }).eq('id', selectedMsg.id);
      if (error) alert('Ошибка изменения: ' + error.message);
      setIsEditing(false); setSelectedMsg(null); return;
    }

    const tempId = `temp-${Date.now()}`;
    setMessages(prev => [...prev, { id: tempId, sender_id: user.id, content: text, created_at: new Date().toISOString() }]);
    
    // ВАЖНО: Если это канал, chat_id = null
    const { data, error } = await supabase.from('messages').insert({ 
      sender_id: user.id, 
      content: text, 
      chat_id: group ? null : chatId, 
      group_id: group ? group.id : null 
    }).select().single();

    if (error) {
      alert('Ошибка отправки (проверьте права в БД): ' + error.message);
      setMessages(prev => prev.filter(m => m.id !== tempId)); // Удаляем, если не сохранилось
    } else if (data) {
      setMessages(prev => prev.map(m => m.id === tempId ? data : m));
    }
  };

  // --- 3. ЗАГРУЗКА ФАЙЛОВ (ФОТО/МУЗЫКА) ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'audio') => {
    const file = e.target.files?.[0];
    if (!file || !user || !canPost) return;
    e.target.value = ''; 
    
    const fileName = `chat_media/${Date.now()}.${file.name.split('.').pop()}`;
    const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
    if (uploadError) { alert('Ошибка загрузки файла: ' + uploadError.message); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    
    // Отправляем в базу (тоже с проверкой на группу)
    const { error: dbError } = await supabase.from('messages').insert({ 
      sender_id: user.id, 
      content: file.name, 
      media_url: data.publicUrl, 
      media_type: type, 
      chat_id: group ? null : chatId, 
      group_id: group ? group.id : null 
    });
    
    if (dbError) alert('Ошибка сохранения медиа: ' + dbError.message);
  };

  // --- 4. УДАЛЕНИЕ СООБЩЕНИЙ ---
  const deleteForMe = async () => {
    if (!selectedMsg || !user) return;
    setMessages(prev => prev.filter(m => m.id !== selectedMsg.id)); 
    setSelectedMsg(null);
    await supabase.from('messages').update({ deleted_for: [...(selectedMsg.deleted_for || []), user.id] }).eq('id', selectedMsg.id);
  };

  const deleteForEveryone = async () => {
    if (!selectedMsg) return;
    setMessages(prev => prev.map(m => m.id === selectedMsg.id ? { ...m, is_deleted: true, content: 'Сообщение удалено', media_url: null } : m));
    setSelectedMsg(null);
    await supabase.from('messages').update({ is_deleted: true, content: 'Сообщение удалено', media_url: null }).eq('id', selectedMsg.id);
  };

  // --- 5. ОТПРАВКА ПОДАРКА ---
  const handleSendGift = async () => {
    if (!user || !peer) return;
    setIsSendingGift(true);
    try {
      const { data: profile } = await supabase.from('profiles').select('leaf_balance, display_name').eq('id', user.id).single();
      const price = giftType === 'heart' ? 8 : 30;
      
      if ((profile?.leaf_balance || 0) < price) throw new Error(`Недостаточно листиков (нужно ${price})`);
      
      await supabase.from('profiles').update({ leaf_balance: profile.leaf_balance - price }).eq('id', user.id);
      await supabase.from('gifts').insert({
        sender_id: user.id, sender_name: profile.display_name, receiver_id: peer.id, gift_type: giftType, message: giftMessage || 'Без сообщения'
      });
      
      alert('Подарок отправлен!');
      setShowGiftModal(false); setGiftMessage('');
    } catch (err: any) { alert('Ошибка: ' + err.message); } 
    finally { setIsSendingGift(false); }
  };

  return (
    <div className="flex flex-col h-[100dvh]" style={{ background: 'var(--app-bg)' }}>
      
      {/* МОДАЛКА ГАЛОЧКИ */}
      <AnimatePresence>
        {showVerifiedModal && (
          <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowVerifiedModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="rounded-3xl p-6 w-full max-w-xs text-center liquid-glass" onClick={e => e.stopPropagation()}>
              <div className="flex justify-center mb-4 text-blue-500"><VerifiedIcon size={64} /></div>
              <h3 className="font-bold text-lg mb-2 text-white">Подтвержденный аккаунт</h3>
              <p className="text-sm mb-6 text-gray-400">Данный аккаунт подтверждён приложением Flux.</p>
              <button onClick={() => setShowVerifiedModal(false)} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500">Понятно</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ШАПКА */}
      <div className="flex items-center justify-between px-2 py-2 border-b z-20 liquid-glass">
        <button onClick={onBack} className="p-2 rounded-full active:scale-90 transition-transform text-white"><BackIcon size={24} /></button>
        <div onClick={() => onViewProfile(group ? group.id : peer?.id, !!group)} className="flex flex-col items-center cursor-pointer">
          <div className="w-10 h-10 rounded-full overflow-hidden mb-1 bg-gray-700 flex items-center justify-center text-white font-bold">
            {(group ? group.avatar_url : peer?.avatar_url) ? <img src={group ? group.avatar_url : peer.avatar_url} className="w-full h-full object-cover" /> : (group ? group.name[0] : peer?.display_name?.[0] || 'U')}
          </div>
          <div className="flex items-center gap-1">
            <p className="font-semibold text-[15px] leading-tight text-white">{group ? group.name : peer?.display_name}</p>
            {peer?.is_verified && (
              <button onClick={(e) => { e.stopPropagation(); setShowVerifiedModal(true); }}>
                <VerifiedIcon size={16} className="text-blue-500" />
              </button>
            )}
          </div>
          {isChannel && <p className="text-[10px] text-gray-400">Канал</p>}
        </div>
        {!group ? <button onClick={() => onCall(peer)} className="p-2 rounded-full active:scale-90 transition-transform text-blue-500"><PhoneIcon size={22} /></button> : <div className="w-10" />}
      </div>

      {/* ЛЕНТА СООБЩЕНИЙ */}
      <div className="flex-1 overflow-y-auto p-4 relative">
        <div className="chat-cobweb-overlay"><div className="cobweb-full"></div></div>
        <div className="flex flex-col gap-2 relative z-10">
          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                <div onClick={() => !msg.is_deleted && setSelectedMsg(msg)} className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ${msg.is_deleted ? 'italic opacity-50' : ''}`} style={{ background: msg.sender_id === user?.id ? 'var(--app-accent)' : 'var(--app-surface)', color: msg.sender_id === user?.id ? '#fff' : 'var(--app-text)' }}>
                  {msg.media_type === 'image' && msg.media_url && <img src={msg.media_url} className="rounded-xl max-w-full max-h-60 mb-2 object-cover" />}
                  {msg.media_type === 'audio' && msg.media_url && <audio controls src={msg.media_url} className="mb-2 w-48" />}
                  <p className="break-words text-[15px]">{msg.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* МЕНЮ СООБЩЕНИЯ */}
      <AnimatePresence>
        {selectedMsg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedMsg(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="rounded-3xl p-2 w-full max-w-xs liquid-glass overflow-hidden" onClick={e => e.stopPropagation()}>
              {selectedMsg.sender_id === user?.id && !selectedMsg.is_deleted && (
                <button onClick={() => { setIsEditing(true); setInput(selectedMsg.content); setSelectedMsg(null); }} className="w-full flex items-center gap-3 p-4 text-white hover:bg-white/10 rounded-2xl"><EditIcon size={20} /> Изменить</button>
              )}
              <button onClick={deleteForMe} className="w-full flex items-center gap-3 p-4 text-red-500 hover:bg-white/10 rounded-2xl"><TrashIcon size={20} /> Удалить у себя</button>
              {selectedMsg.sender_id === user?.id && !selectedMsg.is_deleted && (
                <button onClick={deleteForEveryone} className="w-full flex items-center gap-3 p-4 text-red-600 hover:bg-white/10 rounded-2xl"><TrashIcon size={20} /> Удалить у всех</button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* МОДАЛКА ПОДАРКА */}
      <AnimatePresence>
        {showGiftModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowGiftModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="rounded-3xl p-6 w-full max-w-sm liquid-glass text-center" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4 text-white">Выбрать подарок</h2>
              <div className="flex justify-center gap-4 mb-6">
                <div onClick={() => setGiftType('heart')} className={`p-2 rounded-2xl cursor-pointer border-2 ${giftType === 'heart' ? 'border-green-500 bg-green-500/10' : 'border-transparent'}`}>
                  <GiftAnimation type="heart" size={80} />
                  <p className="text-sm font-bold mt-2 text-white">Сердце (8 🍃)</p>
                </div>
                <div onClick={() => setGiftType('mask')} className={`p-2 rounded-2xl cursor-pointer border-2 ${giftType === 'mask' ? 'border-green-500 bg-green-500/10' : 'border-transparent'}`}>
                  <GiftAnimation type="mask" size={80} />
                  <p className="text-sm font-bold mt-2 text-white">Маска (30 🍃)</p>
                </div>
              </div>
              <input type="text" value={giftMessage} onChange={e => setGiftMessage(e.target.value)} placeholder="Текст к подарку..." className="w-full p-3 rounded-xl outline-none liquid-glass mb-4 text-sm text-white" />
              <button onClick={handleSendGift} disabled={isSendingGift} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500 disabled:opacity-50">{isSendingGift ? 'Отправка...' : 'Подарить'}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ПАНЕЛЬ ВВОДА */}
      <div className="p-2 pb-safe liquid-glass">
        {canPost ? (
          <div className="flex items-center gap-1">
            <button onClick={() => imageInputRef.current?.click()} className="p-2 text-white/70"><ImageIcon size={22} /></button>
            <input type="file" ref={imageInputRef} hidden accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} />
            <button onClick={() => musicInputRef.current?.click()} className="p-2 text-white/70"><MusicIcon size={22} /></button>
            <input type="file" ref={musicInputRef} hidden accept="audio/*" onChange={(e) => handleFileUpload(e, 'audio')} />
            {!group && <button onClick={() => setShowGiftModal(true)} className="p-2 text-white/70"><GiftIcon size={22} /></button>}

            <input 
              type="text" 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Написать сообщение..." 
              className="flex-1 min-w-0 px-3 py-2.5 rounded-2xl outline-none bg-black/20 text-white" 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
            />
            <button onClick={handleSend} className="p-2.5 rounded-full text-white bg-blue-500 flex-shrink-0"><SendIcon size={20} /></button>
          </div>
        ) : (
          <div className="text-center p-3">
            <p className="text-sm text-gray-400 font-medium">Только администраторы могут писать в этот канал</p>
          </div>
        )}
      </div>
    </div>
  );
}
