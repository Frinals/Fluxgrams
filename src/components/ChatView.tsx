import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType } from '@capacitor/camera';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { encryptFor, decryptFrom } from '@/lib/crypto'; 
import { BackIcon, SendIcon, PhoneIcon, ImageIcon, MusicIcon, TrashIcon, EditIcon, GiftIcon, VerifiedIcon, XIcon } from '@/components/Icons';
import GiftAnimation, { GiftType } from './GiftAnimation';

// ✅ ВСТРОЕННАЯ ГАЛЕРЕЯ (СТИЛЬ TELEGRAM + НАТИВНЫЙ ВЫБОР)
function MediaPicker({ onClose, onSend }: { onClose: () => void, onSend: (files: File[], caption: string) => void }) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ file: File, url: string, type: string }[]>([]);
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: File[]) => {
    const newPreviews = files.map(file => ({
      file,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('video') ? 'video' : 'image'
    }));
    setPreviews(prev => [...prev, ...newPreviews]);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) addFiles(files);
    e.target.value = '';
  };

  // ✅ ОТКРЫТИЕ НАТИВНОЙ ГАЛЕРЕИ (БЕЗ ШТОРКИ)
  const openGallery = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        setIsLoading(true);
        // Вызываем нативный выбор фото (сразу галерея)
        const result = await Camera.pickImages({
          quality: 80,
          limit: 10,
        });

        if (result.photos && result.photos.length > 0) {
          const files: File[] = [];
          for (const photo of result.photos) {
            // Конвертируем нативный URI в File для отправки
            const response = await fetch(photo.webPath!);
            const blob = await response.blob();
            const file = new File([blob], `image_${Date.now()}.${photo.format}`, { type: `image/${photo.format}` });
            files.push(file);
          }
          addFiles(files);
        }
      } catch (error) {
        console.log('Выбор отменен или ошибка:', error);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Если открыто на ПК (браузер) — обычный инпут
      fileInputRef.current?.click();
    }
  };

  const toggleSelection = (fileToToggle: File) => {
    const isSelected = selectedFiles.includes(fileToToggle);
    if (isSelected) {
      setSelectedFiles(prev => prev.filter(f => f !== fileToToggle));
    } else {
      setSelectedFiles(prev => [...prev, fileToToggle]);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black/60 flex flex-col justify-end">
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="bg-[#17212b] w-full rounded-t-3xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
        
        <div className="flex flex-col items-center pt-2 border-b border-white/5 bg-[#17212b]">
          <div className="w-10 h-1 bg-white/20 rounded-full mb-3" />
          <div className="flex justify-between items-center w-full px-4 pb-3">
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-white"><XIcon size={24} /></button>
            <h2 className="text-white font-semibold text-lg">Фото и видео</h2>
            <button onClick={openGallery} className="p-1 text-blue-500 hover:text-blue-400"><ImageIcon size={24} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#0e1621]">
          {isLoading ? (
             <div className="w-full h-full flex flex-col items-center justify-center">
               <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
               <p className="text-white">Открываем галерею...</p>
             </div>
          ) : previews.length === 0 ? (
            <div onClick={openGallery} className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-4"><ImageIcon size={48} className="text-gray-400" /></div>
              <p className="text-white font-medium">Открыть галерею телефона</p>
              <p className="text-gray-400 text-sm mt-1">Выберите фото или видео для отправки</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 p-1">
              {previews.map((preview, idx) => {
                const isSelected = selectedFiles.includes(preview.file);
                const selectionIndex = selectedFiles.indexOf(preview.file) + 1;
                return (
                  <div key={idx} onClick={() => toggleSelection(preview.file)} className="relative aspect-square bg-black cursor-pointer overflow-hidden rounded-md">
                    {preview.type === 'video' ? <video src={preview.url} className="w-full h-full object-cover" /> : <img src={preview.url} className="w-full h-full object-cover" />}
                    {isSelected && <div className="absolute inset-0 bg-blue-500/30 border-2 border-blue-500 rounded-md" />}
                    <div className={`absolute top-2 right-2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-white/50 bg-black/20'}`}>
                      {isSelected && <span className="text-white text-xs font-bold">{selectionIndex}</span>}
                    </div>
                  </div>
                );
              })}
              <div onClick={openGallery} className="aspect-square bg-white/5 flex items-center justify-center cursor-pointer hover:bg-white/10 rounded-md">
                <span className="text-3xl text-white/50">+</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#17212b] border-t border-white/5 pb-safe">
          {selectedFiles.length > 0 ? (
            <div className="p-2 flex items-center gap-2">
              <input type="text" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Добавить подпись..." className="flex-1 bg-black/30 text-white px-4 py-3 rounded-xl outline-none text-sm border border-white/5 focus:border-blue-500 transition-colors" />
              <button onClick={() => onSend(selectedFiles, caption)} className="p-3 bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/30 active:scale-95 transition-transform"><SendIcon size={20} /></button>
            </div>
          ) : (
            <div className="flex justify-around items-center py-3 px-2">
              <button onClick={openGallery} className="flex flex-col items-center gap-1 text-blue-500"><ImageIcon size={22} /><span className="text-[10px] font-medium">Галерея</span></button>
              <button onClick={openGallery} className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg><span className="text-[10px] font-medium">Файл</span></button>
              <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg><span className="text-[10px] font-medium">Опрос</span></button>
              <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition-colors"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg><span className="text-[10px] font-medium">Место</span></button>
            </div>
          )}
        </div>
        <input type="file" ref={fileInputRef} hidden accept="image/*,video/*" multiple onChange={handleFileChange} />
      </motion.div>
    </motion.div>
  );
}

// ОСНОВНОЙ КОМПОНЕНТ ЧАТА
export default function ChatView({ chatId, peer, group, onBack, onCall, onViewProfile }: any) {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [peerStatus, setPeerStatus] = useState('не в сети');

  // Реакции
  const [reactions, setReactions] = useState<Record<string, any[]>>({});
  const [reactionPickerMsgId, setReactionPickerMsgId] = useState<string | null>(null);

  // Подарки и медиа
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftType, setGiftType] = useState<GiftType>('heart');
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);
  const [viewingMedia, setViewingMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  const isChannel = group?.type === 'channel';
  const isCreator = group?.creator_id === user?.id || group?.my_role === 'owner' || group?.my_role === 'creator';
  const canPost = !group || !isChannel || isCreator; 

  // ЛОГИКА СТАТУСА
  useEffect(() => {
    if (group || !peer?.last_seen) {
      if (group) setPeerStatus(''); 
      return;
    }
    const checkStatus = () => {
      const lastSeenTime = new Date(peer.last_seen).getTime();
      const diffMinutes = (Date.now() - lastSeenTime) / 1000 / 60;
      if (diffMinutes < 5) {
        setPeerStatus('в сети');
      } else {
        const timeStr = new Date(peer.last_seen).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        setPeerStatus(`был(а) в ${timeStr}`);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 60000);
    return () => clearInterval(interval);
  }, [peer, group]);

  const markAsRead = useCallback(async () => {
    if (!user) return;
    if (chatId && peer) {
      const { data: chat } = await supabase.from('chats').select('*').eq('id', chatId).single();
      if (chat) {
        const field = chat.user1_id === user.id ? 'last_read_user1' : 'last_read_user2';
        await supabase.from('chats').update({ [field]: new Date().toISOString() }).eq('id', chatId);
      }
    } else if (group) {
      await supabase.from('group_members').update({ last_read_at: new Date().toISOString() }).eq('group_id', group.id).eq('user_id', user.id);
    }
  }, [chatId, peer, group, user]);

  const loadData = useCallback(async () => {
    const query = supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(100);
    if (chatId) query.eq('chat_id', chatId);
    else if (group) query.eq('group_id', group.id);
    
    const { data, error } = await query;
    if (!error && data) {
      const decryptedData = await Promise.all(
        data.map(async (msg) => {
          if (msg.content && !msg.content.startsWith('[ПОДАРОК]:')) {
            try {
              const otherId = msg.sender_id === user?.id ? (group ? group.id : peer?.id) : msg.sender_id;
              if (!group) {
                const decryptedText = await decryptFrom(user!.id, otherId, msg.content);
                return { ...msg, content: decryptedText };
              }
            } catch (e) {}
          }
          return msg;
        })
      );
      setMessages(decryptedData.filter(m => !m.deleted_for?.includes(user?.id)));

      const msgIds = data.map(m => m.id);
      if (msgIds.length > 0) {
        const { data: reactData } = await supabase.from('message_reactions').select('*').in('message_id', msgIds);
        if (reactData) {
          const grouped: Record<string, any[]> = {};
          reactData.forEach(r => {
            if (!grouped[r.message_id]) grouped[r.message_id] = [];
            grouped[r.message_id].push(r);
          });
          setReactions(grouped);
        }
      }
    }
  }, [chatId, group, peer, user]);

  useEffect(() => {
    loadData();
    markAsRead();

    const channel = supabase.channel(`chat_updates_${chatId || group?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async (payload) => {
        const isCurrentChat = chatId && (payload.new as any).chat_id === chatId;
        const isCurrentGroup = group && (payload.new as any).group_id === group.id;

        if (isCurrentChat || isCurrentGroup) {
          if (payload.eventType === 'INSERT') {
            let newMsg = payload.new as any;
            if (newMsg.content && !newMsg.content.startsWith('[ПОДАРОК]:')) {
              try {
                const otherId = newMsg.sender_id === user?.id ? (group ? group.id : peer?.id) : newMsg.sender_id;
                if (!group) {
                   const decryptedText = await decryptFrom(user!.id, otherId, newMsg.content);
                   newMsg = { ...newMsg, content: decryptedText };
                }
              } catch (e) {}
            }
            setMessages(prev => prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg]);
            markAsRead();
          }
          if (payload.eventType === 'UPDATE') {
            if (payload.new.is_deleted) {
              setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, is_deleted: true, content: 'Сообщение удалено', media_url: null } : m));
            } else {
              setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, content: m.content } : m));
            }
          }
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, (payload) => {
        const r = payload.new as any;
        if (payload.eventType === 'INSERT') {
          setReactions(prev => ({ ...prev, [r.message_id]: [...(prev[r.message_id] || []).filter(x => x.user_id !== r.user_id), r] }));
        } else if (payload.eventType === 'DELETE') {
          setReactions(prev => ({ ...prev, [payload.old.message_id]: (prev[payload.old.message_id] || []).filter(x => x.id !== payload.old.id) }));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadData, chatId, group, markAsRead, peer, user]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user || !canPost) return;
    const text = input;
    setInput('');
    
    if (isEditing && selectedMsg) {
      let enc = text;
      if (!group && peer) enc = await encryptFor(user.id, peer.id, text);
      await supabase.from('messages').update({ content: enc }).eq('id', selectedMsg.id);
      setIsEditing(false); setSelectedMsg(null); return;
    }

    let encryptedContent = text;
    if (!group && peer) {
      try {
        const result = await encryptFor(user.id, peer.id, text);
        if (result.startsWith('enc:')) encryptedContent = result;
      } catch (err) {}
    }

    const tempId = `temp-${Date.now()}`;
    setMessages(prev => [...prev, { id: tempId, sender_id: user.id, content: text, created_at: new Date().toISOString() }]);
    
    const { data, error } = await supabase.from('messages').insert({ 
      sender_id: user.id, content: encryptedContent, chat_id: group ? null : chatId, group_id: group ? group.id : null 
    }).select().single();

    if (error) { setMessages(prev => prev.filter(m => m.id !== tempId)); } 
    else if (data) { setMessages(prev => prev.map(m => m.id === tempId ? { ...data, content: text } : m)); }
  };

  const handleMediaSend = async (files: File[], caption: string) => {
    if (!user || !canPost) return;
    setShowMediaPicker(false);
    for (const file of files) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const fileName = `chat_media/${Date.now()}_${Math.random()}.${file.name.split('.').pop() || 'jpg'}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) { alert('Ошибка загрузки: ' + uploadError.message); continue; }
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      await supabase.from('messages').insert({ sender_id: user.id, content: caption.trim() || file.name, media_url: data.publicUrl, media_type: type, chat_id: group ? null : chatId, group_id: group ? group.id : null });
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !canPost) return;
    e.target.value = ''; 
    const fileName = `chat_media/${Date.now()}.${file.name.split('.').pop()}`;
    const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
    if (uploadError) { return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('messages').insert({ sender_id: user.id, content: file.name, media_url: data.publicUrl, media_type: 'audio', chat_id: group ? null : chatId, group_id: group ? group.id : null });
  };

  const handleReact = async (msgId: string, emoji: string) => {
    if (!user) return;
    setReactionPickerMsgId(null);
    const existing = reactions[msgId]?.find(r => r.user_id === user.id);
    if (existing?.reaction === emoji) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').upsert({ message_id: msgId, user_id: user.id, reaction: emoji }, { onConflict: 'message_id,user_id' });
    }
  };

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

  const handleSendGift = async () => {
    if (!user || !peer) return;
    setIsSendingGift(true);
    try {
      const { data: profile } = await supabase.from('profiles').select('leaf_balance, display_name').eq('id', user.id).single();
      
      const prices: Record<GiftType, number> = { 
        heart: 8, mask: 30, crown: 60, headphones: 6, mic: 50, lightstick: 100, football: 130 
      };
      
      const price = prices[giftType];
      if ((profile?.leaf_balance || 0) < price) throw new Error(`Нужно ${price} листиков`);
      
      await supabase.from('profiles').update({ leaf_balance: (profile?.leaf_balance || 0) - price }).eq('id', user.id);
      await supabase.from('gifts').insert({ sender_id: user.id, sender_name: profile?.display_name || 'User', receiver_id: peer.id, gift_type: giftType, message: giftMessage || 'Без сообщения' });
      await supabase.from('messages').insert({ sender_id: user.id, content: `[ПОДАРОК]:${giftType}:${price}:${giftMessage || ''}`, chat_id: chatId, group_id: null });
      
      setShowGiftModal(false); setGiftMessage('');
    } catch (err: any) { alert('Ошибка: ' + err.message); } 
    finally { setIsSendingGift(false); }
  };

  return (
    <div className="flex flex-col h-[100dvh]" style={{ background: 'var(--app-bg)' }}>
      
      <AnimatePresence>
        {showMediaPicker && <MediaPicker onClose={() => setShowMediaPicker(false)} onSend={handleMediaSend} />}
      </AnimatePresence>

      <AnimatePresence>
        {viewingMedia && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black flex items-center justify-center backdrop-blur-lg" onClick={() => setViewingMedia(null)}>
            <button onClick={() => setViewingMedia(null)} className="absolute top-6 right-6 p-3 bg-white/10 rounded-full text-white z-50"><XIcon size={24} /></button>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
              {mediaType === 'video' ? <video src={viewingMedia} controls autoPlay className="w-full max-h-full object-contain" /> : <img src={viewingMedia} className="w-full max-h-full object-contain" />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVerifiedModal && (
          <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowVerifiedModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="rounded-3xl p-6 w-full max-w-xs text-center liquid-glass" onClick={e => e.stopPropagation()}>
              <div className="flex justify-center mb-4"><VerifiedIcon size={64} type={peer?.badge_type || 'blogger'} /></div>
              <h3 className="font-bold text-lg mb-2 text-white">Подтвержденный аккаунт</h3>
              <p className="text-sm mb-6 text-gray-400">{peer?.badge_text || 'Данный аккаунт подтверждён приложением Flux.'}</p>
              <button onClick={() => setShowVerifiedModal(false)} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500">Понятно</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between px-3 py-3 border-b border-white/5 bg-[#0b0b0d]/80 backdrop-blur-xl z-30 sticky top-0">
        <button onClick={onBack} className="p-2 rounded-full active:scale-90 text-white"><BackIcon size={24} /></button>
        
        <div onClick={() => onViewProfile(group ? group.id : peer?.id, !!group)} className="flex flex-col items-center cursor-pointer">
          <div className="w-10 h-10 rounded-full overflow-hidden mb-1 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
            {(group ? group.avatar_url : peer?.avatar_url) ? <img src={group ? group.avatar_url : peer.avatar_url} className="w-full h-full object-cover" /> : (group ? group.name?.[0] : peer?.display_name?.[0] || 'U')}
          </div>
          
          <div className="flex items-center gap-1">
            <p className="font-semibold text-[14px] leading-tight text-white">{group ? group.name : peer?.display_name}</p>
            {peer?.badge_type && peer.badge_type !== 'none' && <VerifiedIcon size={14} type={peer.badge_type} />}
          </div>
          
          {!group && (
            <p className={`text-[10px] font-medium ${peerStatus === 'в сети' ? 'text-green-500' : 'text-gray-400'}`}>
              {peerStatus}
            </p>
          )}
          {isChannel && <p className="text-[10px] text-gray-400">Канал</p>}
        </div>

        {!group && peer?.id !== user?.id ? (
          <button onClick={() => onCall(peer)} className="p-2 rounded-full active:scale-90 text-blue-500"><PhoneIcon size={22} /></button>
        ) : <div className="w-10" />}
      </div>

      <div className="flex-1 overflow-y-auto p-4 relative" onClick={() => setReactionPickerMsgId(null)}>
        <div className="flex flex-col gap-1 relative z-10">
          <AnimatePresence initial={false}>
            {messages.map(msg => {
              const isMe = msg.sender_id === user?.id;
              const isGift = msg.content?.startsWith('[ПОДАРОК]:');
              let giftData = null;
              if (isGift) {
                const parts = msg.content.split(':');
                giftData = { type: parts[1], price: parts[2], text: parts[3] };
              }
              const msgReacts = reactions[msg.id] || [];

              return (
                <motion.div 
                  key={msg.id} 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group mb-1`}
                >
                  {msgReacts.length > 0 && (
                    <div className={`flex gap-1 -mb-2 z-20 relative ${isMe ? 'mr-2' : 'ml-2'}`}>
                      {msgReacts.map(r => (
                        <span key={r.id} className="bg-[#2a2a2a] border border-white/10 rounded-full px-1.5 py-0.5 text-[10px] shadow-sm">{r.reaction}</span>
                      ))}
                    </div>
                  )}

                  {isGift ? (
                    <div className="max-w-[80%] rounded-3xl p-4 shadow-lg border border-yellow-500/30 flex flex-col items-center bg-gradient-to-br from-yellow-900/40 to-black/40">
                      <GiftAnimation type={giftData?.type as GiftType} size={100} />
                      <p className="text-white font-bold mt-2 text-center text-sm">Вам отправили подарок!</p>
                      <p className="text-yellow-500 font-bold text-xs">{giftData?.price} листиков</p>
                      {giftData?.text && <p className="text-gray-300 text-xs mt-1 italic text-center">"{giftData.text}"</p>}
                    </div>
                  ) : (
                    <div 
                      onClick={() => setReactionPickerMsgId(msg.id)}
                      onDoubleClick={() => handleReact(msg.id, '❤️')}
                      onContextMenu={(e) => { e.preventDefault(); setSelectedMsg(msg); }}
                      className={`max-w-[80%] rounded-3xl px-4 py-2.5 shadow-sm relative my-0.5 ${isMe ? 'rounded-br-md' : 'rounded-bl-md'} ${msg.is_deleted ? 'italic opacity-50' : ''}`}
                      style={{ background: isMe ? 'var(--app-accent)' : '#1c1c1e', color: isMe ? '#fff' : 'var(--app-text)' }}
                    >
                      {msg.media_type === 'image' && msg.media_url && (
                        <img src={msg.media_url} className="rounded-xl max-w-full max-h-60 mb-2 object-cover cursor-pointer" onClick={(e) => { e.stopPropagation(); setViewingMedia(msg.media_url); setMediaType('image'); }} />
                      )}
                      {msg.media_type === 'video' && msg.media_url && (
                        <div className="relative mb-2 cursor-pointer" onClick={(e) => { e.stopPropagation(); setViewingMedia(msg.media_url); setMediaType('video'); }}>
                          <video src={msg.media_url} className="rounded-xl max-w-full max-h-60 object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl">
                            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">▶</div>
                          </div>
                        </div>
                      )}
                      {msg.media_type === 'audio' && msg.media_url && <audio controls src={msg.media_url} className="mb-2 w-48" />}
                      {!isGift && <p className="break-words text-[15px] leading-relaxed">{msg.content}</p>}
                    </div>
                  )}

                  <AnimatePresence>
                    {reactionPickerMsgId === msg.id && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}
                        className={`absolute ${isMe ? 'right-0 -top-12' : 'left-0 -top-12'} bg-[#2a2a2a] border border-white/10 rounded-full p-1.5 flex gap-1 shadow-2xl z-50`}
                      >
                        {['❤️', '👍', '😂', '🔥', '😢'].map(emoji => (
                          <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }} className="text-xl hover:scale-125 transition-transform p-1">
                            {emoji}
                          </button>
                        ))}
                        <button onClick={(e) => { e.stopPropagation(); setSelectedMsg(msg); setReactionPickerMsgId(null); }} className="text-gray-400 hover:text-white px-2 border-l border-white/10">•••</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      <AnimatePresence>
        {selectedMsg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedMsg(null)}>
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

      {/* ПОДАРКИ */}
      <AnimatePresence>
        {showGiftModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowGiftModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="rounded-3xl p-6 w-full max-w-md liquid-glass text-center" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4 text-white">Магазин подарков</h2>
              <div className="grid grid-cols-4 gap-2 mb-6 max-h-[40vh] overflow-y-auto p-1">
                {[
                  { id: 'heart', label: 'Сердце', price: 8, color: 'green' },
                  { id: 'mask', label: 'Маска', price: 30, color: 'green' },
                  { id: 'crown', label: 'Корона', price: 60, color: 'green' },
                  { id: 'headphones', label: 'Наушники', price: 6, color: 'blue' },
                  { id: 'mic', label: 'Микрофон', price: 50, color: 'blue' },
                  { id: 'lightstick', label: 'Палочка', price: 100, color: 'blue' },
                  { id: 'football', label: 'Мяч', price: 130, color: 'blue' }
                ].map(g => (
                  <div key={g.id} onClick={() => setGiftType(g.id as GiftType)} className={`p-2 rounded-2xl cursor-pointer border-2 flex flex-col items-center justify-between transition-all ${giftType === g.id ? 'border-blue-500 bg-blue-500/10' : 'border-transparent hover:bg-white/5'}`}>
                    <div className="w-16 h-16 flex items-center justify-center"><GiftAnimation type={g.id as GiftType} size={60} /></div>
                    <p className="text-[10px] font-bold mt-1 text-white text-center leading-tight">{g.label}</p>
                    <p className={`text-[10px] font-bold ${g.color === 'blue' ? 'text-blue-400' : 'text-green-400'}`}>{g.price} {g.color === 'blue' ? 'FLC' : '🍃'}</p>
                  </div>
                ))}
              </div>
              <input type="text" value={giftMessage} onChange={e => setGiftMessage(e.target.value)} placeholder="Текст к подарку..." className="w-full p-3 rounded-xl outline-none liquid-glass mb-4 text-sm text-white" />
              <button onClick={handleSendGift} disabled={isSendingGift} className="w-full py-3 rounded-xl font-bold text-white bg-blue-500 disabled:opacity-50 transition-all active:scale-95">
                {isSendingGift ? 'Отправка...' : `Подарить за ${({ heart: 8, mask: 30, crown: 60, headphones: 6, mic: 50, lightstick: 100, football: 130 } as Record<GiftType, number>)[giftType] || 0} 🍃`}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-3 pb-safe bg-[#0b0b0d]/90 backdrop-blur-xl border-t border-white/5">
        {canPost ? (
          <div className="flex items-end gap-2 bg-white/5 rounded-3xl p-1.5 border border-white/10 focus-within:border-blue-500/50 transition-colors">
            <button onClick={() => setShowMediaPicker(true)} className="p-2.5 text-gray-400 hover:text-white rounded-full"><ImageIcon size={22} /></button>
            <button onClick={() => musicInputRef.current?.click()} className="p-2.5 text-gray-400 hover:text-white rounded-full"><MusicIcon size={22} /></button>
            <input type="file" ref={musicInputRef} hidden accept="audio/*" onChange={handleAudioUpload} />
            
            {!group && peer?.id !== user?.id && (
              <button onClick={() => setShowGiftModal(true)} className="p-2.5 text-gray-400 hover:text-white rounded-full"><GiftIcon size={22} /></button>
            )}

            <input 
              type="text" value={input} onChange={e => setInput(e.target.value)} 
              placeholder={isEditing ? "Редактирование..." : "Сообщение..."}
              className="flex-1 bg-transparent text-white px-1 py-2 outline-none text-[15px] max-h-24" 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
            />
            
            <button onClick={handleSend} className={`p-2.5 rounded-full text-white transition-all ${input.trim() ? 'bg-blue-500 shadow-lg shadow-blue-500/30' : 'bg-gray-700 text-gray-400'}`}>
              <SendIcon size={18} />
            </button>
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
