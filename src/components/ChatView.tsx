import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Camera } from '@capacitor/camera';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { encryptFor, decryptFrom } from '@/lib/crypto'; 
import { 
  BackIcon, SendIcon, PhoneIcon, ImageIcon, MusicIcon, 
  TrashIcon, EditIcon, GiftIcon, VerifiedIcon, XIcon, 
  PlayIcon, PauseIcon, MicIcon 
} from '@/components/Icons';
import GiftAnimation, { GiftType } from './GiftAnimation';
import CircleRecorder from './CircleRecorder';

const GIFT_DATA: Record<GiftType, { name: string, price: number, currency: 'leaf' | 'flc' }> = {
  heart: { name: 'Сердце', price: 8, currency: 'leaf' },
  mask: { name: 'Маска', price: 30, currency: 'leaf' },
  crown: { name: 'Корона', price: 60, currency: 'leaf' },
  headphones: { name: 'Наушники', price: 0.6, currency: 'flc' },
  mic: { name: 'Микрофон', price: 1.5, currency: 'flc' },
  lightstick: { name: 'Палочка', price: 1.3, currency: 'flc' },
  football: { name: 'Мяч', price: 2.0, currency: 'flc' },
};

// ✅ КАСТОМНЫЙ ПЛЕЕР (Починен звук)
function CustomAudioPlayer({ url }: { url: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = async () => {
    if (audioRef.current) {
      try {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } catch (err) {
        console.error('Ошибка воспроизведения:', err);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 w-60">
      <audio 
        ref={audioRef} 
        src={url} 
        preload="auto" 
        crossOrigin="anonymous"
        onTimeUpdate={handleTimeUpdate} 
        onLoadedMetadata={handleLoadedMetadata} 
        onEnded={() => setIsPlaying(false)} 
      />
      <button onClick={togglePlay} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-white shadow-sm active:scale-95 transition-transform">
        {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} className="ml-1" />}
      </button>
      <div className="flex-1">
        <div className="h-1.5 bg-white/20 rounded-full w-full relative cursor-pointer" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = (e.clientX - rect.left) / rect.width;
          if (audioRef.current) audioRef.current.currentTime = pct * audioRef.current.duration;
        }}>
          <div className="absolute top-0 left-0 h-full bg-white rounded-full" style={{ width: `${progress}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md" style={{ left: `calc(${progress}% - 6px)` }} />
        </div>
        <div className="flex justify-between text-[10px] text-white/70 mt-1">
          <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

// ✅ КРУЖОЧЕК (Играет в чате)
function VideoNote({ url }: { url: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setHasError(true));
      }
    }
  };

  return (
    <div className="relative w-40 h-40 rounded-full overflow-hidden cursor-pointer mb-1 border-2 border-white/10 shadow-xl bg-black flex items-center justify-center" onClick={togglePlay}>
      {!hasError ? (
        <video 
          ref={videoRef} 
          src={url} 
          className="w-full h-full object-cover" 
          onTimeUpdate={() => {
            if (videoRef.current) setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100 || 0);
          }} 
          onEnded={() => setIsPlaying(false)} 
          playsInline 
        />
      ) : (
        <span className="text-xs text-gray-400">Ошибка видео</span>
      )}
      
      {!hasError && (
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
          <circle cx="50" cy="50" r="48" fill="none" stroke="white" strokeWidth="2" strokeDasharray="301.59" strokeDashoffset={301.59 - (301.59 * progress) / 100} className="transition-all duration-100 ease-linear" />
        </svg>
      )}

      {!isPlaying && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm text-white"><PlayIcon size={20} className="ml-1" /></div>
        </div>
      )}
    </div>
  );
}

// ✅ ГАЛЕРЕЯ
function MediaPicker({ onClose, onSend }: { onClose: () => void, onSend: (files: File[], caption: string) => void }) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ file: File, url: string, type: string }[]>([]);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newPreviews = files.map(file => ({ file, url: URL.createObjectURL(file), type: file.type.startsWith('video') ? 'video' : 'image' }));
      setPreviews(prev => [...prev, ...newPreviews]);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black/60 flex flex-col justify-end">
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-[#17212b] w-full rounded-t-3xl h-[85vh] flex flex-col overflow-hidden">
        <div className="p-4 flex justify-between items-center border-b border-white/10">
          <button onClick={onClose} className="text-white"><XIcon size={24} /></button>
          <h2 className="text-white font-bold">Выбрать медиа</h2>
          <button onClick={() => fileInputRef.current?.click()} className="text-blue-500"><ImageIcon size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <div className="grid grid-cols-3 gap-1">
            {previews.map((p, i) => (
              <div key={i} className="aspect-square bg-black rounded-md overflow-hidden relative border-2 border-blue-500">
                {p.type === 'video' ? <video src={p.url} className="w-full h-full object-cover" /> : <img src={p.url} className="w-full h-full object-cover" />}
              </div>
            ))}
            <div onClick={() => fileInputRef.current?.click()} className="aspect-square bg-white/5 flex items-center justify-center cursor-pointer rounded-md"><span className="text-3xl text-white/50">+</span></div>
          </div>
        </div>
        <div className="p-4 border-t border-white/10 flex gap-2">
          <input type="text" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Подпись..." className="flex-1 bg-black/30 text-white px-3 py-2 rounded-xl outline-none" />
          <button onClick={() => onSend(selectedFiles, caption)} className="p-3 bg-blue-500 rounded-xl text-white"><SendIcon size={20} /></button>
        </div>
        <input type="file" ref={fileInputRef} hidden multiple accept="image/*,video/*" onChange={handleFileChange} />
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
  const [giftTab, setGiftTab] = useState<'leaf' | 'flc'>('leaf'); 
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);
  const [viewingMedia, setViewingMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [showCircleRecorder, setShowCircleRecorder] = useState(false);

  // ✅ ГОЛОСОВЫЕ
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunks = useRef<Blob[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  const isChannel = group?.type === 'channel';
  const isCreator = group?.creator_id === user?.id || group?.my_role === 'owner' || group?.my_role === 'creator';
  const canPost = !group || !isChannel || isCreator; 

  // ✅ СТАТУС
  useEffect(() => {
    if (group || !peer?.last_seen) { if (group) setPeerStatus(''); return; }
    const checkStatus = () => {
      const diff = (Date.now() - new Date(peer.last_seen).getTime()) / 1000 / 60;
      if (diff < 5) setPeerStatus('в сети');
      else setPeerStatus(`был(а) в ${new Date(peer.last_seen).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`);
    };
    checkStatus();
    const int = setInterval(checkStatus, 60000);
    return () => clearInterval(int);
  }, [peer, group]);

  // ✅ ЗАГРУЗКА И РАСШИФРОВКА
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
              if (!group && msg.content.startsWith('enc:')) {
                const dec = await decryptFrom(user!.id, otherId, msg.content);
                return { ...msg, content: dec.includes('не удалось') ? '[Зашифровано]' : dec };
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

  // ✅ REALTIME
  useEffect(() => {
    loadData();
    const channel = supabase.channel(`chat_updates_${chatId || group?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async (payload) => {
        const isCurrent = chatId ? (payload.new as any).chat_id === chatId : (payload.new as any).group_id === group?.id;
        if (!isCurrent) return;
        if (payload.eventType === 'INSERT') {
          let newMsg = payload.new as any;
          if (newMsg.content && newMsg.content.startsWith('enc:') && !group) {
            newMsg.content = await decryptFrom(user!.id, newMsg.sender_id === user?.id ? peer?.id : newMsg.sender_id, newMsg.content);
          }
          setMessages(prev => prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg]);
        }
        if (payload.eventType === 'UPDATE') {
           setMessages(prev => prev.map(m => m.id === payload.new.id ? { ...m, is_deleted: payload.new.is_deleted, content: payload.new.is_deleted ? 'Сообщение удалено' : m.content } : m));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, (payload) => {
        const r = payload.new as any;
        if (payload.eventType === 'INSERT') setReactions(prev => ({ ...prev, [r.message_id]: [...(prev[r.message_id] || []).filter(x => x.user_id !== r.user_id), r] }));
        else if (payload.eventType === 'DELETE') setReactions(prev => ({ ...prev, [payload.old.message_id]: (prev[payload.old.message_id] || []).filter(x => x.id !== payload.old.id) }));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadData, chatId, group, peer, user]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ✅ РЕАКЦИИ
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

  // ✅ ОТПРАВКА ТЕКСТА
  const handleSend = async () => {
    if (!input.trim() || !user || !canPost) return;
    const text = input; setInput('');
    
    if (isEditing && selectedMsg) {
      let enc = text;
      if (!group && peer) enc = await encryptFor(user.id, peer.id, text);
      await supabase.from('messages').update({ content: enc }).eq('id', selectedMsg.id);
      setIsEditing(false); setSelectedMsg(null); return;
    }

    let encryptedContent = text;
    if (!group && peer) {
      try { const res = await encryptFor(user.id, peer.id, text); if (res.startsWith('enc:')) encryptedContent = res; } catch (err) {}
    }

    const tempId = `temp-${Date.now()}`;
    setMessages(prev => [...prev, { id: tempId, sender_id: user.id, content: text, created_at: new Date().toISOString() }]);
    
    const { data } = await supabase.from('messages').insert({ sender_id: user.id, content: encryptedContent, chat_id: group ? null : chatId, group_id: group ? group.id : null }).select().single();
    if (data) setMessages(prev => prev.map(m => m.id === tempId ? { ...data, content: text } : m));
  };

  // ✅ ОТПРАВКА МЕДИА
  const handleMediaSend = async (files: File[], caption: string) => {
    if (!user || !canPost) return;
    setShowMediaPicker(false);
    for (const file of files) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const fileName = `chat_media/${Date.now()}_${Math.random()}.${file.name.split('.').pop() || 'mp4'}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) continue;
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      await supabase.from('messages').insert({ sender_id: user.id, content: caption.trim() || '', media_url: data.publicUrl, media_type: type, chat_id: group ? null : chatId, group_id: group ? group.id : null });
    }
  };

  // ✅ ОТПРАВКА КРУЖОЧКА
  const handleCircleSend = async (file: File) => {
    if (!user || !canPost) return;
    const fileName = `chat_media/${Date.now()}_circle.webm`;
    const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
    if (uploadError) { alert('Ошибка загрузки кружочка'); return; }
    
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('messages').insert({ sender_id: user.id, content: '', media_url: data.publicUrl, media_type: 'circle', chat_id: group ? null : chatId, group_id: group ? group.id : null });
  };

  // ✅ ЗАПИСЬ ГОЛОСА
  const startVoiceRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      voiceRecorderRef.current = recorder;
      voiceChunks.current = [];
      
      recorder.ondataavailable = e => {
        if (e.data.size > 0) voiceChunks.current.push(e.data);
      };
      
      recorder.onstop = async () => {
        const blob = new Blob(voiceChunks.current, { type: 'audio/webm' });
        const file = new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
        
        const fileName = `chat_media/${Date.now()}.webm`;
        const { error } = await supabase.storage.from('media').upload(fileName, file);
        if (!error) {
          const { data } = supabase.storage.from('media').getPublicUrl(fileName);
          await supabase.from('messages').insert({ sender_id: user!.id, content: 'Голосовое сообщение', media_url: data.publicUrl, media_type: 'audio', chat_id: group ? null : chatId, group_id: group ? group.id : null });
        }
        stream.getTracks().forEach(t => t.stop());
        setIsRecordingVoice(false);
      };
      
      recorder.start();
      setIsRecordingVoice(true);
    } catch (err) {
      alert('Нет доступа к микрофону');
    }
  };

  const stopVoiceRecord = () => {
    if (voiceRecorderRef.current && voiceRecorderRef.current.state === 'recording') {
      voiceRecorderRef.current.stop();
    }
  };

  // ✅ ОТПРАВКА ПОДАРКА
  const handleSendGift = async () => {
    if (!user || !peer) return;
    setIsSendingGift(true);
    try {
      const { data: profile } = await supabase.from('profiles').select('leaf_balance, display_name').eq('id', user.id).single();
      const price = GIFT_DATA[giftType].price;
      if (GIFT_DATA[giftType].currency === 'leaf' && (profile?.leaf_balance || 0) < price) throw new Error(`Недостаточно листиков`);
      
      await supabase.from('profiles').update({ leaf_balance: (profile?.leaf_balance || 0) - (GIFT_DATA[giftType].currency === 'leaf' ? price : 0) }).eq('id', user.id);
      await supabase.from('gifts').insert({ sender_id: user.id, sender_name: profile?.display_name || 'User', receiver_id: peer.id, gift_type: giftType, message: giftMessage || 'Без сообщения' });
      await supabase.from('messages').insert({ sender_id: user.id, content: `[ПОДАРОК]:${giftType}:${price}:${giftMessage || ''}`, chat_id: chatId, group_id: null });
      setShowGiftModal(false); setGiftMessage('');
    } catch (err: any) { alert('Ошибка: ' + err.message); } 
    finally { setIsSendingGift(false); }
  };

  // ✅ УДАЛЕНИЕ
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

  return (
    <div className="flex flex-col h-[100dvh]" style={{ background: 'var(--app-bg)' }}>
      
      <AnimatePresence>{showMediaPicker && <MediaPicker onClose={() => setShowMediaPicker(false)} onSend={handleMediaSend} />}</AnimatePresence>
      <AnimatePresence>{showCircleRecorder && <CircleRecorder onClose={() => setShowCircleRecorder(false)} onSend={handleCircleSend} />}</AnimatePresence>

      <AnimatePresence>
        {viewingMedia && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black/95 flex items-center justify-center" onClick={() => setViewingMedia(null)}>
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
        </div>
        {!group && peer?.id !== user?.id ? (
          <button onClick={() => onCall(peer)} className="p-2 rounded-full active:scale-90 text-blue-500"><PhoneIcon size={22} /></button>
        ) : <div className="w-10" />}
      </div>

      <div className="flex-1 overflow-y-auto p-4 relative" onClick={() => setReactionMenuMsgId(null)}>
        <div className="flex flex-col gap-2 relative z-10">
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
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group mb-1`}>
                {isGift ? (
                  <div className="max-w-[80%] rounded-3xl p-4 shadow-lg border border-yellow-500/30 flex flex-col items-center bg-gradient-to-br from-yellow-900/40 to-black/40">
                    <GiftAnimation type={giftData?.type as GiftType} size={100} />
                    <p className="text-white font-bold mt-2 text-center text-sm">Вам отправили подарок!</p>
                    <p className="text-yellow-500 font-bold text-xs">{giftData?.price} {GIFT_DATA[giftData?.type as GiftType]?.currency === 'leaf' ? '🍃' : 'FLC'}</p>
                  </div>
                ) : (
                  <div className="relative group max-w-[85%]">
                    <div 
                      onContextMenu={(e) => { e.preventDefault(); setReactionMenuMsgId(msg.id); }}
                      onDoubleClick={() => handleReact(msg.id, '❤️')}
                      className={`w-fit rounded-3xl shadow-sm relative my-0.5 ${
                        isMe ? 'rounded-br-md bg-blue-500 text-white ml-auto' : 'rounded-bl-md bg-[#1c1c1e] text-white'
                      } ${
                        (msg.media_type === 'image' || msg.media_type === 'video' || msg.media_type === 'circle' || msg.media_type === 'audio') 
                        ? 'p-1.5' : 'px-4 py-2.5'
                      } ${msg.is_deleted ? 'italic opacity-50' : ''}`}
                    >
                      {msg.media_type === 'image' && msg.media_url && (
                        <img src={msg.media_url} className="rounded-2xl max-w-full max-h-60 object-cover cursor-pointer" onClick={() => { setViewingMedia(msg.media_url); setMediaType('image'); }} />
                      )}
                      
                      {msg.media_type === 'video' && msg.media_url && (
                        <div className="relative cursor-pointer" onClick={() => { setViewingMedia(msg.media_url); setMediaType('video'); }}>
                          <video src={msg.media_url} className="rounded-2xl max-w-full max-h-60 object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl"><div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">▶</div></div>
                        </div>
                      )}

                      {msg.media_type === 'circle' && msg.media_url && <VideoNote url={msg.media_url} />}

                      {msg.media_type === 'audio' && msg.media_url && (
                        <div className="p-1">
                           <p className="text-xs text-white/70 truncate mb-1 px-1">{msg.content}</p>
                           <CustomAudioPlayer url={msg.media_url} />
                        </div>
                      )}

                      {msg.content && msg.media_type !== 'audio' && (
                        <p className={`break-words text-[15px] leading-relaxed ${
                          (msg.media_type === 'image' || msg.media_type === 'video' || msg.media_type === 'circle') ? 'px-2 pt-1 pb-0.5' : ''
                        }`}>
                          {msg.content}
                        </p>
                      )}
                    </div>

                    {Object.keys(groupedReacts).length > 0 && (
                      <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        {Object.entries(groupedReacts).map(([emoji, users]) => (
                          <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }}
                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] border ${myReaction === emoji ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-[#2a2a2a] border-white/10 text-gray-300'}`}>
                            <span>{emoji}</span>{users.length > 1 && <span className="font-bold">{users.length}</span>}
                          </button>
                        ))}
                      </div>
                    )}

                    <AnimatePresence>
                      {reactionMenuMsgId === msg.id && (
                        <motion.div initial={{ opacity: 0, scale: 0.8, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}
                          className={`absolute z-50 ${isMe ? 'right-0 -top-14' : 'left-0 -top-14'} flex items-center gap-1 bg-[#2a2a2a]/90 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-2xl`}>
                          {['👍', '❤️', '🔥'].map(emoji => (
                            <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }} className="text-2xl p-1.5 rounded-xl transition-transform hover:scale-110 active:scale-90">
                              {emoji}
                            </button>
                          ))}
                          <div className="w-px h-6 bg-white/20 mx-1" />
                          <button onClick={(e) => { e.stopPropagation(); setSelectedMsg(msg); setReactionMenuMsgId(null); }} className="text-gray-300 hover:text-white px-2 text-sm font-medium">Ещё</button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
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

      <AnimatePresence>
        {showGiftModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowGiftModal(false)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="rounded-3xl p-6 w-full max-w-sm bg-[#0f0f11] border border-white/10 shadow-2xl flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-white tracking-tight">Магазин</h2>
                <button onClick={() => setShowGiftModal(false)} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon size={20} /></button>
              </div>
              <div className="flex gap-2 p-1.5 bg-black/40 rounded-2xl mb-6 border border-white/5">
                <button onClick={() => setGiftTab('leaf')} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${giftTab === 'leaf' ? 'bg-[#1c1c1e] text-green-400 shadow-md border border-white/5' : 'text-gray-500 hover:text-gray-300'}`}>За листики 🍃</button>
                <button onClick={() => setGiftTab('flc')} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${giftTab === 'flc' ? 'bg-[#1c1c1e] text-blue-400 shadow-md border border-white/5' : 'text-gray-500 hover:text-gray-300'}`}>Flux Coin (FLC)</button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6 overflow-y-auto p-1">
                {(Object.keys(GIFT_DATA) as GiftType[]).filter(id => GIFT_DATA[id].currency === giftTab).map(g => {
                  const giftInfo = GIFT_DATA[g];
                  const isSelected = giftType === g;
                  return (
                    <motion.div key={g} onClick={() => setGiftType(g)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`relative p-3 rounded-2xl cursor-pointer border-2 flex flex-col items-center justify-between transition-all overflow-hidden ${isSelected ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'border-white/5 bg-[#1a1a1c] hover:bg-[#222]'}`}>
                      {isSelected && <div className="absolute inset-0 bg-blue-500/20 blur-xl pointer-events-none" />}
                      <div className="w-20 h-20 flex items-center justify-center relative z-10 mb-2"><GiftAnimation type={g} size={70} /></div>
                      <div className="relative z-10 text-center w-full">
                        <p className="text-xs font-bold text-white mb-1">{giftInfo.name}</p>
                        <p className={`text-[11px] font-black px-2 py-0.5 rounded-full inline-block ${giftInfo.currency === 'flc' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>{giftInfo.price} {giftInfo.currency === 'flc' ? 'FLC' : '🍃'}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-auto">
                <input type="text" value={giftMessage} onChange={e => setGiftMessage(e.target.value)} placeholder="Добавить пожелание..." className="w-full p-4 rounded-2xl outline-none bg-black/40 mb-4 text-sm text-white border border-white/10 focus:border-white/30 transition-colors" />
                <button onClick={handleSendGift} disabled={isSendingGift} className={`w-full py-4 rounded-2xl font-black text-white text-lg disabled:opacity-50 transition-all active:scale-95 shadow-xl ${GIFT_DATA[giftType]?.currency === 'flc' ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' : 'bg-green-600 hover:bg-green-500 shadow-green-500/20'}`}>
                  {isSendingGift ? 'Отправка...' : `Отправить`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-3 pb-safe bg-[#0b0b0d]/95 backdrop-blur-xl border-t border-white/5 flex-shrink-0">
        {canPost ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center bg-[#1c1c1e] rounded-2xl px-1 border border-white/5 focus-within:border-blue-500/50 transition-colors min-w-0">
              <button onClick={() => setShowMediaPicker(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full"><ImageIcon size={20} /></button>
              <button onClick={() => setShowCircleRecorder(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
              </button>
              <button onClick={() => musicInputRef.current?.click()} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full"><MusicIcon size={20} /></button>
              <input type="file" ref={musicInputRef} hidden accept="audio/*" onChange={(e) => { /* ... */ }} />
              
              <input 
                type="text" value={input} onChange={e => setInput(e.target.value)} 
                placeholder="Сообщение..."
                className="flex-1 bg-transparent text-white px-1 py-2 outline-none text-[15px] min-w-0" 
                onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              />

              {!group && peer?.id !== user?.id && (
                <button onClick={() => setShowGiftModal(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-yellow-400 rounded-full"><GiftIcon size={20} /></button>
              )}
            </div>

            <button 
              onClick={isRecordingVoice ? stopVoiceRecord : startVoiceRecord} 
              className={`p-3 rounded-full flex-shrink-0 transition-all ${isRecordingVoice ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-800 text-gray-400'}`}
            >
              {isRecordingVoice ? <div className="w-4 h-4 bg-white rounded-sm" /> : <MicIcon size={20} />}
            </button>

            <button 
              onClick={handleSend} 
              className={`p-3 rounded-full text-white transition-all flex-shrink-0 ${input.trim() ? 'bg-blue-500 shadow-lg shadow-blue-500/30 scale-100' : 'bg-gray-800 text-gray-500 scale-90'}`}
            >
              <SendIcon size={20} />
            </button>
          </div>
        ) : (
          <div className="text-center p-3"><p className="text-sm text-gray-400 font-medium">Только администраторы могут писать в этот канал</p></div>
        )}
      </div>
    </div>
  );
      }
