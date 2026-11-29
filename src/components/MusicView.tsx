import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { PlayIcon, PauseIcon, BackIcon, HeartIcon, EyeIcon } from '@/components/Icons';
import { motion, AnimatePresence } from 'framer-motion';

export default function MusicView() {
  const [songs, setSongs] = useState<any[]>([]);
  const [currentSong, setCurrentSong] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const { data, error } = await supabase.from('profiles').select('id, display_name, studio_song').not('studio_song', 'is', null);
        if (data) {
          const allSongs = data.map(p => ({ ...p.studio_song, authorName: p.display_name, id: `${p.id}-${p.studio_song.title}` }));
          setSongs(allSongs);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSongs();
  }, []);

  const playSong = (song: any) => {
    setCurrentSong(song);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.src = song.url;
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  };

  const togglePlay = () => {
    if (isPlaying) audioRef.current?.pause();
    else audioRef.current?.play();
    setIsPlaying(!isPlaying);
  };

  if (loading) return <div className="p-10 text-center" style={{ color: 'var(--app-text)' }}>Загрузка...</div>;

  return (
    <div className="flex flex-col h-full relative" style={{ background: 'var(--app-bg)' }}>
      <div className="p-4 sticky top-0 z-20 liquid-glass">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--app-text)' }}>Музыка</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-28">
        {songs.length === 0 ? <p className="text-center mt-10" style={{ color: 'var(--app-text-muted)' }}>Песен пока нет</p> : songs.map(song => (
          <div key={song.id} onClick={() => { playSong(song); setShowFullPlayer(true); }} className="flex items-center gap-4 p-3 rounded-2xl liquid-glass cursor-pointer active:scale-95 transition-transform">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ background: 'var(--app-accent)' }}>
              {currentSong?.id === song.id && isPlaying ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold truncate" style={{ color: 'var(--app-text)' }}>{song.title}</p>
              <p className="text-sm truncate" style={{ color: 'var(--app-text-muted)' }}>{song.artist}</p>
            </div>
          </div>
        ))}
      </div>

      {/* МИНИ-ПЛЕЕР (Поплавок как в ТГ) */}
      <AnimatePresence>
        {currentSong && !showFullPlayer && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} onClick={() => setShowFullPlayer(true)} className="fixed bottom-[90px] left-4 right-4 z-40 p-2 rounded-full liquid-glass flex items-center gap-3 cursor-pointer shadow-lg border border-white/10">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0" style={{ background: 'var(--app-accent)' }}>
              <span className="text-xl">🎵</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate" style={{ color: 'var(--app-text)' }}>{currentSong.title}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0" style={{ background: 'var(--app-accent)' }}>
              {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFullPlayer && currentSong && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-0 z-[999] flex flex-col" style={{ background: 'var(--app-bg)' }}>
            <div className="relative z-10 flex flex-col h-full p-6">
              <button onClick={() => setShowFullPlayer(false)} className="self-start p-2 bg-white/10 rounded-full text-white backdrop-blur-md mb-8"><BackIcon size={24} /></button>
              
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-64 h-64 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 shadow-2xl flex items-center justify-center text-6xl mb-8 animate-[spin_10s_linear_infinite]">
                  🎵
                </div>
                <h1 className="text-3xl font-bold text-white mb-2 text-center">{currentSong.title}</h1>
                <p className="text-lg text-white/60 mb-10">{currentSong.artist}</p>
                
                <div className="flex gap-8 mb-10">
                   <button onClick={togglePlay} className="w-20 h-20 rounded-full flex items-center justify-center text-white shadow-2xl active:scale-90 transition-transform" style={{ background: 'var(--app-accent)' }}>
                    {isPlaying ? <PauseIcon size={32} /> : <PlayIcon size={32} />}
                  </button>
                </div>
              </div>
            </div>
            <audio ref={audioRef} onEnded={() => setIsPlaying(false)} className="hidden" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
