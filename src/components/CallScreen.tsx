import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PhoneOffIcon, MicIcon, MicOffIcon } from '@/components/Icons';

export default function CallScreen({ callState, peer, isMuted, toggleMute, endCall }: any) {
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let interval: any;
    if (callState === 'active') {
      interval = setInterval(() => setDuration(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Безопасное получение имени и аватарки
  const displayName = peer?.display_name || 'Пользователь';
  const avatarUrl = peer?.avatar_url;
  const initial = displayName[0]?.toUpperCase() || 'U';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
      className="fixed inset-0 z-[999999] flex flex-col items-center justify-between py-16 px-6 overflow-hidden bg-[#0b0b0d]"
    >
      {/* Фоновое размытие */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        {avatarUrl ? (
          <img src={avatarUrl} className="w-full h-full object-cover blur-3xl" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-900 to-purple-900 blur-3xl" />
        )}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      <div className="flex flex-col items-center z-10 mt-10">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 mb-6 shadow-2xl border-4 border-white/10">
          {avatarUrl ? (
            <img src={avatarUrl} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl text-white font-bold">
              {initial}
            </div>
          )}
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">{displayName}</h1>
        <p className={`text-lg font-medium tracking-wide ${callState === 'active' ? 'text-green-400' : 'text-gray-400 animate-pulse'}`}>
          {callState === 'calling' ? 'Соединение...' : callState === 'incoming' ? 'Входящий звонок...' : formatTime(duration)}
        </p>
      </div>

      <div className="flex items-center gap-8 z-10 mb-10">
        {/* Кнопка микрофона */}
        <button 
          onClick={toggleMute} 
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-white text-black shadow-lg' : 'bg-white/10 text-white backdrop-blur-md'}`}
        >
          {isMuted ? <MicOffIcon size={24} /> : <MicIcon size={24} />}
        </button>

        {/* Кнопка сброса */}
        <button 
          onClick={endCall} 
          className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] active:scale-90 transition-transform"
        >
          <PhoneOffIcon size={32} />
        </button>
        
        <div className="w-16 h-16"></div> {/* Пустой блок для симметрии */}
      </div>
    </motion.div>
  );
}
 
