import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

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

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }}
      className="fixed inset-0 z-[999999] flex flex-col items-center justify-between py-16 px-6 overflow-hidden bg-black"
    >
      {/* Размытый фон из аватарки */}
      <div className="absolute inset-0 opacity-30">
        {peer?.avatar_url && <img src={peer.avatar_url} className="w-full h-full object-cover blur-3xl" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />
      </div>

      <div className="flex flex-col items-center z-10 mt-10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}
          className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 mb-6 shadow-2xl border-4 border-white/10"
        >
          {peer?.avatar_url ? (
            <img src={peer.avatar_url} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-white font-bold">
              {peer?.display_name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
        </motion.div>
        <h1 className="text-3xl font-bold text-white mb-2">{peer?.display_name || 'Пользователь'}</h1>
        <p className={`text-lg font-medium tracking-wide ${callState === 'active' ? 'text-green-400' : 'text-gray-400 animate-pulse'}`}>
          {callState === 'calling' ? 'Соединение...' : formatTime(duration)}
        </p>
      </div>

      <div className="flex items-center gap-8 z-10 mb-10">
        <button 
          onClick={toggleMute} 
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-white text-black' : 'bg-white/10 text-white backdrop-blur-md'}`}
        >
          {isMuted ? (
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          )}
        </button>

        <button 
          onClick={endCall} 
          className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] active:scale-90 transition-transform"
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </button>
        
        <div className="w-16 h-16"></div> {/* Пустой блок для симметрии */}
      </div>
    </motion.div>
  );
}
