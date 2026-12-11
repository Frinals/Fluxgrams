import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Camera } from '@capacitor/camera';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { encryptFor, decryptFrom } from '@/lib/crypto'; 
import { BackIcon, SendIcon, PhoneIcon, ImageIcon, MusicIcon, TrashIcon, EditIcon, GiftIcon, VerifiedIcon, XIcon } from '@/components/Icons';
import GiftAnimation, { GiftType } from './GiftAnimation';

// ✅ СЛОВАРЬ ПОДАРКОВ С ЦЕНАМИ И ВАЛЮТОЙ
const GIFT_DATA: Record<GiftType, { name: string, price: number, currency: 'leaf' | 'flc' }> = {
  heart: { name: 'Сердце', price: 8, currency: 'leaf' },
  mask: { name: 'Маска', price: 30, currency: 'leaf' },
  crown: { name: 'Корона', price: 60, currency: 'leaf' },
  headphones: { name: 'Наушники', price: 0.6, currency: 'flc' },
  mic: { name: 'Микрофон', price: 1.5, currency: 'flc' },
  lightstick: { name: 'Палочка', price: 1.3, currency: 'flc' },
  football: { name: 'Мяч', price: 2.0, currency: 'flc' },
};

function MediaPicker({ onClose, onSend }: { onClose: () => void, onSend: (files: File[], caption: string) => void }) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ file: File, url: string, type: string }[]>([]);
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: File[]) => {
    const newPreviews = files.map(file => ({
      file, url: URL.createObjectURL(file), type: file.type.startsWith('video') ? 'video' : 'image'
    }));
    setPreviews(prev => [...prev, ...newPreviews]);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) addFiles(files);
    e.target.value = '';
  };

  const openGallery = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        setIsLoading(true);
        const result = await Camera.pickImages({ quality: 80, limit: 10 });
        if (result.photos && result.photos.length > 0) {
          const files: File[] = [];
          for (const photo of result.photos) {
            const response = await fetch(photo.webPath!);
            const blob = await response.blob();
            files.push(new File([blob], `img_${Date.now()}.${photo.format}`, { type: `image/${photo.format}` }));
          }
          addFiles(files);
        }
      } catch (e) { console.log('Отменено'); } 
      finally { setIsLoading(false); }
    } else {
      fileInputRef.current?.click();
    }
  };

  const toggleSelection = (fileToToggle: File) => {
    const isSelected = selectedFiles.includes(fileToToggle);
    if (isSelected) setSelectedFiles(prev => prev.filter(f => f !== fileToToggle));
    else setSelectedFiles(prev => [...prev, fileToToggle]);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black/60 flex flex-col justify-end">
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 250 }} className="bg-[#17212b] w-full rounded-t-3xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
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
             <div className="w-full h-full flex flex-col items-center justify-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>
          ) : previews.length === 0 ? (
            <div onClick={openGallery} className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-4"><ImageIcon size={48} className="text-gray-400" /></div>
              <p className="text-white font-medium">Открыть галерею телефона</p>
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
                    <div className={`absolute top-2 right-2 w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-white/50 bg-black/20'}`}>
                      {isSelected && <span className="text-white text-xs font-bold">{selectionIndex}</span>}
                    </div>
                  </div>
                );
              })}
              <div onClick={openGallery} className="aspect-square bg-white/5 flex items-center justify-center cursor-pointer hover:bg-white/10 rounded-md"><span className="text-3xl text-white/50">+</span></div>
            </div>
          )}
        </div>
        <div className="bg-[#17212b] border-t border-white/5 pb-safe">
          {selectedFiles.length > 0 ? (
            <div className="p-2 flex items-center gap-2">
              <input type="text" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Добавить подпись..." className="flex-1 bg-black/30 text-white px-4 py-3 rounded-xl outline-none text-sm border border-white/5 focus:border-blue-500" />
              <button onClick={() => onSend(selectedFiles, caption)} className="p-3 bg-blue-500 rounded-xl text-white shadow-lg active:scale-95"><SendIcon size={20} /></button>
            </div>
          ) : null}
        </div>
        <input type="file" ref={fileInputRef} hidden accept="image/*,video/*" multiple onChange={handleFileChange} />
      </motion.div>
    </motion.div>
  );
}

export default function ChatView({ chatId, peer, group, onBack, onCall, onViewProfile }: any) {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [peerStatus, setPeerStatus] = useState('не в сети');

  const [reactions, setReactions] = useState<Record<string, any[]>>({});
  const [reactionMenuMsgId, setReactionMenuMsgId] = useState<string | null>(null);

  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftType, setGiftType] = useState<GiftType>('heart');
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [giftTab, setGiftTab] = useState<'leaf' | 'flc'>('leaf'); // Вкладки в магазине

  const [showVerifiedModal, setShowVerifiedModal] = useState(false);
  const [viewingMedia, setViewingMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  const isChannel = group?.type === 'channel';
  const isCreator = group?.creator_id === user?.id || group?.my_role === 'owner' || group?.my_role === 'creator';
  const canPost = !group || !isChannel || isCreator; 

  useEffect(() => {
    if (group || !peer?.last_seen) {
      if (group) setPeerStatus(''); 
      return;
    }
    const checkStatus = () => {
      const lastSeenTime = new Date(peer.last_seen).getTime();
      const diffMinutes = (Date.now() - lastSeenTime) / 1000 / 60;
      if (diffMinutes < 5) setPeerStatus('в сети');
      else {
        const timeStr = new Date(peer.last_seen).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        setPeerStatus(`был(а) в ${timeStr}`);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 60000);
    return () => clearInterval(interval);
  }, [peer, group]);

  const loadData = useCallback(async () => {
    const query = supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(50);
    if (chatId) query.eq('chat_id', chatId);
    else if (group) query.eq('group_id', group.id);
    
    const { data, error } = await query;
    if (!error && data) {
      const decryptedData = await Promise.all(
        data.map(async (msg) => {
          if (msg.content && !msg.content.startsWith('[ПОДАРОК]:')) {
            try {
              const otherId = msg.sender_id === user?.id ? (group ? group.id : peer?.id) : msg.sender_id;
              if (!group) return { ...msg, content: await decryptFrom(user!.id, otherId, msg.content) };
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
    const channel = supabase.channel(`chat_updates_${chatId || group?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async (payload) => {
        const isCurrent = chatId ? (payload.new as any).chat_id === chatId : (payload.new as any).group_id === group?.id;
        if (!isCurrent) return;

        if (payload.eventType === 'INSERT') {
          let newMsg = payload.new as any;
          if (newMsg.content && !newMsg.content.startsWith('[ПОДАРОК]:') && !group) {
            const otherId = newMsg.sender_id === user?.id ? peer?.id : newMsg.sender_id;
            newMsg = { ...newMsg, content: await decryptFrom(user!.id, otherId, newMsg.content) };
          }
          setMessages(prev => prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg]);
        }
        if (payload.eventType === 'UPDATE') {
           setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, is_deleted: payload.new.is_deleted, content: payload.new.is_deleted ? 'Сообщение удалено' : m.content } : m));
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
  }, [loadData, chatId, group, peer, user]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleReact = async (msgId: string, emoji: string) => {
    if (!user) return;
    setReactionMenuMsgId(null);
    const existing = reactions[msgId]?.find(r => r.user_id === user.id);
    if (existing?.reaction === emoji) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').upsert({ message_id: msgId, user_id: user.id, reaction: emoji }, { onConflict: 'message_id,user_id' });
    }
  };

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

    if (error) setMessages(prev => prev.filter(m => m.id !== tempId)); 
    else if (data) setMessages(prev => prev.map(m => m.id === tempId ? { ...data, content: text } : m));
  };

  const handleMediaSend = async (files: File[], caption: string) => {
    if (!user || !canPost) return;
    setShowMediaPicker(false);
    for (const file of files) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const fileName = `chat_media/${Date.now()}_${Math.random()}.${file.name.split('.').pop() || 'jpg'}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) continue;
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
    if (uploadError) return;
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('messages').insert({ sender_id: user.id, content: file.name, media_url: data.publicUrl, media_type: 'audio', chat_id: group ? null : chatId, group_id: group ? group.id : null });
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

  // ✅ ИСПРАВЛЕННАЯ ЛОГИКА ОТПРАВКИ ПОДАРКОВ (РАЗДЕЛЕНИЕ ВАЛЮТ)
  const handleSendGift = async () => {
    if (!user || !peer) return;
    setIsSendingGift(true);
    try {
      const giftInfo = GIFT_DATA[giftType];
      
      // Запрашиваем оба баланса (листики и FLC)
      const { data: profile } = await supabase
        .from('profiles')
        .select('leaf_balance, flux_coins, display_name') 
        .eq('id', user.id)
        .single();

      if (giftInfo.currency === 'leaf') {
        // Проверяем и списываем ЛИСТИКИ
        if ((profile?.leaf_balance || 0) < giftInfo.price) throw new Error(`Недостаточно листиков (нужно ${giftInfo.price})`);
        await supabase.from('profiles').update({ leaf_balance: (profile?.leaf_balance || 0) - giftInfo.price }).eq('id', user.id);
      } else {
        // Проверяем и списываем FLC (флюкс-коины)
        // Если в базе колонка называется flc_balance, замени 'flux_coins' на 'flc_balance' ниже:
        if ((profile?.flux_coins || 0) < giftInfo.price) throw new Error(`Недостаточно FLC (нужно ${giftInfo.price})`);
        await supabase.from('profiles').update({ flux_coins: (profile?.flux_coins || 0) - giftInfo.price }).eq('id', user.id);
      }
      
      // Запись в БД
      await supabase.from('gifts').insert({ 
        sender_id: user.id, 
        sender_name: profile?.display_name || 'User', 
        receiver_id: peer.id, 
        gift_type: giftType, 
        message: giftMessage || 'Без сообщения' 
      });
      
      const contentString = `[ПОДАРОК]:${giftType}:${giftInfo.price}:${giftMessage || ''}`;
      await supabase.from('messages').insert({ 
        sender_id: user.id, 
        content: contentString, 
        chat_id: chatId, 
        group_id: null 
      });
      
      setShowGiftModal(false); 
      setGiftMessage('');
    } catch (err: any) { 
      alert('Ошибка: ' + err.message); 
    } finally { 
      setIsSendingGift(false); 
    }
  };

  return (
    <div className="flex flex-col h-[100dvh]" style={{ background: 'var(--app-bg)' }}>
      
      <AnimatePresence>{showMediaPicker && <MediaPicker onClose={() => setShowMediaPicker(false)} onSend={handleMediaSend} />}</AnimatePresence>
      
      <AnimatePresence>
        {viewingMedia && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black flex items-center justify-center" onClick={() => setViewingMedia(null)}>
            <button onClick={() => setViewingMedia(null)} className="absolute top-6 right-6 p-3 bg-white/10 rounded-full text-white z-50"><XIcon size={24} /></button>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
              {mediaType === 'video' ? <video src={viewingMedia} controls autoPlay className="w-full max-h-full object-contain" /> : <img src={viewingMedia} className="w-full max-h-full object-contain" />}
            </motion.div>
          </motion.div>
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
          {!group && <p className={`text-[10px] font-medium ${peerStatus === 'в сети' ? 'text-green-500' : 'text-gray-400'}`}>{peerStatus}</p>}
          {isChannel && <p className="text-[10px] text-gray-400">Канал</p>}
        </div>
        {!group && peer?.id !== user?.id ? (
          <button onClick={() => onCall(peer)} className="p-2 rounded-full active:scale-90 text-blue-500"><PhoneIcon size={22} /></button>
        ) : <div className="w-10" />}
      </div>

      <div className="flex-1 overflow-y-auto p-4 relative" onClick={() => setReactionMenuMsgId(null)}>
        <div className="flex flex-col gap-1 relative z-10">
          {messages.map(msg => {
            const isMe = msg.sender_id === user?.id;
            const isGift = msg.content?.startsWith('[ПОДАРОК]:');
            let giftData = null;
            if (isGift) { const p = msg.content.split(':'); giftData = { type: p[1], price: p[2], text: p[3] }; }
            
            const msgReacts = reactions[msg.id] || [];
            const groupedReacts = msgReacts.reduce((acc, r) => {
              if (!acc[r.reaction]) acc[r.reaction] = [];
              acc[r.reaction].push(r);
              return acc;
            }, {} as Record<string, any[]>);

            const myReaction = msgReacts.find(r => r.user_id === user?.id)?.reaction;

            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group mb-2`}>
                {isGift ? (
                  <div className="max-w-[80%] rounded-3xl p-4 shadow-lg border border-yellow-500/30 flex flex-col items-center bg-gradient-to-br from-yellow-900/40 to-black/40">
                    <GiftAnimation type={giftData?.type as GiftType} size={100} />
                    <p className="text-white font-bold mt-2 text-center text-sm">Вам отправили подарок!</p>
                    <p className="text-yellow-500 font-bold text-xs">{giftData?.price} {GIFT_DATA[giftData?.type as GiftType]?.currency === 'leaf' ? '🍃' : 'FLC'}</p>
                    {giftData?.text && <p className="text-gray-300 text-xs mt-1 italic text-center">"{giftData.text}"</p>}
                  </div>
                ) : (
                  <div className="relative group">
                    <div 
                      onContextMenu={(e) => { e.preventDefault(); setReactionMenuMsgId(msg.id); }}
                      onDoubleClick={() => handleReact(msg.id, '❤️')}
                      className={`max-w-[80%] rounded-3xl px-4 py-2.5 shadow-sm relative my-0.5 ${isMe ? 'rounded-br-md' : 'rounded-bl-md'} ${msg.is_deleted ? 'italic opacity-50' : ''}`}
                      style={{ background: isMe ? 'var(--app-accent)' : '#1c1c1e', color: isMe ? '#fff' : 'var(--app-text)' }}
                    >
                      {msg.media_type === 'image' && msg.media_url && <img src={msg.media_url} className="rounded-xl max-w-full max-h-60 mb-2 object-cover" onClick={() => { setViewingMedia(msg.media_url); setMediaType('image'); }} />}
                      {msg.media_type === 'video' && msg.media_url && (
                        <div className="relative mb-2 cursor-pointer" onClick={() => { setViewingMedia(msg.media_url); setMediaType('video'); }}>
                          <video src={msg.media_url} className="rounded-xl max-w-full max-h-60 object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl"><div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">▶</div></div>
                        </div>
                      )}
                      {msg.media_type === 'audio' && msg.media_url && <audio controls src={msg.media_url} className="mb-2 w-48" />}
                      {!isGift && <p className="break-words text-[15px] leading-relaxed">{msg.content}</p>}
                    </div>

                    {Object.keys(groupedReacts).length > 0 && (
                      <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        {Object.entries(groupedReacts).map(([emoji, users]) => (
                          <button 
                            key={emoji} 
                            onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }}
                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] border transition-colors ${
                              myReaction === emoji 
                                ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' 
                                : 'bg-[#2a2a2a] border-white/10 text-gray-300' 
                            }`}
                          >
                            <span>{emoji}</span>
                            {users.length > 1 && <span className="font-bold">{users.length}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <AnimatePresence>
                  {reactionMenuMsgId === msg.id && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8, y: 10 }} 
                      animate={{ opacity: 1, scale: 1, y: 0 }} 
                      exit={{ opacity: 0, scale: 0.8 }}
                      className={`absolute z-50 ${isMe ? 'right-0 -top-16' : 'left-0 -top-16'} flex items-center gap-1 bg-[#2a2a2a]/90 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-2xl`}
                    >
                      {['👍', '❤️', '🔥'].map(emoji => (
                        <button 
                          key={emoji} 
                          onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }} 
                          className={`text-2xl p-1.5 rounded-xl transition-transform hover:scale-110 active:scale-90 ${myReaction === emoji ? 'bg-white/20' : ''}`}
                        >
                          {emoji}
                        </button>
                      ))}
                      <div className="w-px h-6 bg-white/20 mx-1" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedMsg(msg); setReactionMenuMsgId(null); }} 
                        className="text-gray-300 hover:text-white px-2 text-sm font-medium"
                      >
                        Ещё
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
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

      {/* ✅ НОВЫЙ, СОВРЕМЕННЫЙ МАГАЗИН ПОДАРКОВ */}
      <AnimatePresence>
        {showGiftModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowGiftModal(false)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="rounded-3xl p-5 w-full max-w-sm bg-[#1c1c1e] border border-white/10 shadow-2xl flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
              
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">Магазин</h2>
                <button onClick={() => setShowGiftModal(false)} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white"><XIcon size={18} /></button>
              </div>

              {/* Вкладки валют */}
              <div className="flex gap-2 p-1 bg-black/30 rounded-xl mb-4">
                <button 
                  onClick={() => setGiftTab('leaf')}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${giftTab === 'leaf' ? 'bg-[#2a2a2a] text-green-400 shadow-sm' : 'text-gray-400'}`}
                >
                  За листики 🍃
                </button>
                <button 
                  onClick={() => setGiftTab('flc')}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${giftTab === 'flc' ? 'bg-[#2a2a2a] text-blue-400 shadow-sm' : 'text-gray-400'}`}
                >
                  За Flux Coin (FLC)
                </button>
              </div>

              {/* Сетка подарков */}
              <div className="grid grid-cols-3 gap-2 mb-4 overflow-y-auto p-1">
                {(Object.keys(GIFT_DATA) as GiftType[]).filter(id => GIFT_DATA[id].currency === giftTab).map(g => (
                  <div 
                    key={g} 
                    onClick={() => setGiftType(g)} 
                    className={`p-2 rounded-2xl cursor-pointer border-2 flex flex-col items-center justify-between transition-all ${giftType === g ? 'border-blue-500 bg-blue-500/10' : 'border-transparent bg-black/20 hover:bg-white/5'}`}
                  >
                    <div className="w-16 h-16 flex items-center justify-center">
                      {/* ✅ Убираем анимацию в сетке для скорости, оставляем только свечение */}
                      <div className="scale-90 opacity-90"><GiftAnimation type={g} size={60} /></div>
                    </div>
                    <p className="text-[11px] font-bold mt-1 text-white text-center leading-tight">{GIFT_DATA[g]?.name}</p>
                    <p className={`text-[10px] font-bold ${GIFT_DATA[g]?.currency === 'flc' ? 'text-blue-400' : 'text-green-400'}`}>
                      {GIFT_DATA[g]?.price} {GIFT_DATA[g]?.currency === 'flc' ? 'FLC' : '🍃'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <input 
                  type="text" 
                  value={giftMessage} 
                  onChange={e => setGiftMessage(e.target.value)} 
                  placeholder="Добавить пожелание..." 
                  className="w-full p-3 rounded-xl outline-none bg-black/30 mb-3 text-sm text-white border border-white/5 focus:border-white/20 transition-colors" 
                />
                <button 
                  onClick={handleSendGift} 
                  disabled={isSendingGift} 
                  className={`w-full py-4 rounded-xl font-bold text-white disabled:opacity-50 transition-all active:scale-95 shadow-lg ${GIFT_DATA[giftType]?.currency === 'flc' ? 'bg-blue-500 shadow-blue-500/20' : 'bg-green-500 shadow-green-500/20'}`}
                >
                  {isSendingGift ? 'Отправка...' : `Отправить за ${GIFT_DATA[giftType]?.price} ${GIFT_DATA[giftType]?.currency === 'flc' ? 'FLC' : '🍃'}`}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ СОВРЕМЕННОЕ ПОЛЕ ВВОДА (Разделенный дизайн) */}
      <div className="p-3 pb-safe bg-[#0b0b0d]/95 backdrop-blur-xl border-t border-white/5">
        {canPost ? (
          <div className="flex items-end gap-2">
            {/* Кнопки вложений (слева) */}
            <div className="flex items-center gap-1">
              <button onClick={() => setShowMediaPicker(true)} className="p-2 text-gray-400 hover:text-white rounded-full transition-colors"><ImageIcon size={22} /></button>
              <button onClick={() => musicInputRef.current?.click()} className="p-2 text-gray-400 hover:text-white rounded-full transition-colors"><MusicIcon size={22} /></button>
              <input type="file" ref={musicInputRef} hidden accept="audio/*" onChange={handleAudioUpload} />
            </div>

            {/* Поле ввода и кнопки (справа) */}
            <div className="flex-1 flex items-center bg-[#1c1c1e] rounded-2xl px-2 border border-white/5 focus-within:border-blue-500/50 transition-colors">
              <input 
                type="text" 
                value={input} 
                onChange={e => setInput(e.target.value)} 
                placeholder={isEditing ? "Редактирование..." : "Сообщение..."}
                className="flex-1 bg-transparent text-white px-2 py-3 outline-none text-[15px] max-h-32" 
                onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              />
              {!group && peer?.id !== user?.id && (
                <button onClick={() => setShowGiftModal(true)} className="p-2 text-gray-400 hover:text-yellow-400 transition-colors"><GiftIcon size={22} /></button>
              )}
            </div>

            {/* Кнопка отправки */}
            <button 
              onClick={handleSend} 
              className={`p-3 rounded-full text-white transition-all flex-shrink-0 ${
                input.trim() 
                  ? 'bg-blue-500 shadow-lg shadow-blue-500/30 scale-100' 
                  : 'bg-gray-800 text-gray-500 scale-90'
              }`}
            >
              <SendIcon size={20} />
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
