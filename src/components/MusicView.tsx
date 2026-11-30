import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { PlayIcon, PauseIcon, BackIcon, HeartIcon, EyeIcon } from '@/components/Icons';
import { motion, AnimatePresence } from 'framer-motion';

export default function MusicView() {
  const { user } = useAuth();
  
  // Стейты данных
  const [songs, setSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  // Стейты плеера
  const [currentSong, setCurrentSong] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  
  // Стейты лайков и прослушиваний
  const [userLikes, setUserLikes] = useState<string[]>([]);
  const [userPlays, setUserPlays] = useState<string[]>([]);

  // Стейты караоке (подсветка текста)
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);

  const audioRef = useRef<HTMLAudioElement>(null);
  const playTimeoutRef = useRef<any>(null);

  // 1. ЗАГРУЗКА ДАННЫХ
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Загружаем песни из профилей
        const { data: profiles } = await supabase.from('profiles').select('id, display_name, avatar_url, banner_url, studio_song').not('studio_song', 'is', null);
        
        if (profiles) {
          const allSongs = profiles.map(p => {
            const songId = `${p.id}-${p.studio_song.title}`; // Уникальный ID для песни
            return { 
              ...p.studio_song, 
              id: songId, 
              authorName: p.display_name, 
              authorAvatar: p.avatar_url, 
              authorBanner: p.banner_url,
              authorId: p.id
            };
          });
          setSongs(allSongs);
        }

        // Загружаем лайки и прослушивания текущего юзера
        if (user) {
          const { data: likesData } = await supabase.from('music_likes').select('song_id').eq('user_id', user.id);
          const { data: playsData } = await supabase.from('music_plays').select('song_id').eq('user_id', user.id);
          
          if (likesData) setUserLikes(likesData.map(l => l.song_id));
          if (playsData) setUserPlays(playsData.map(p => p.song_id));
        }
      } catch (err) {
        console.error("Ошибка загрузки музыки:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Фильтрация для поиска
  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(query.toLowerCase()) || 
    s.artist.toLowerCase().includes(query.toLowerCase())
  );

  // 2. ЛОГИКА КАРАОКЕ (Подсветка слов)
  const handleTimeUpdate = () => {
    if (audioRef.current && currentSong?.lyrics && currentSong.lyrics.length > 0) {
      const currentTime = audioRef.current.currentTime;
      
      // Ищем строчку, время которой меньше текущего, а следующая - больше
      const activeIndex = currentSong.lyrics.findIndex((line: any, index: number) => {
        const nextLine = currentSong.lyrics[index + 1];
        return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
      });
      
      if (activeIndex !== -1 && activeIndex !== currentLyricIndex) {
        setCurrentLyricIndex(activeIndex);
      }
    }
  };

  // 3. ЗАПУСК ПЕСНИ
  const playSong = (song: any) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setCurrentLyricIndex(-1); // Сбрасываем караоке
    
    if (audioRef.current) {
      audioRef.current.src = song.url;
      const playPromise = audioRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise.then(() => {
          // Если песня заиграла - запускаем таймер на прослушивание (3 сек)
          clearTimeout(playTimeoutRef.current);
          playTimeoutRef.current = setTimeout(async () => {
            // Если мы еще не слушали эту песню
            if (!userPlays.includes(song.id) && user) {
              await supabase.from('music_plays').insert({ song_id: song.id, user_id: user.id });
              setUserPlays(prev => [...prev, song.id]);
            }
          }, 3000);
        }).catch(error => {
          console.error("Ошибка воспроизведения:", error);
          alert("Браузер заблокировал звук. Нажмите Play еще раз.");
          setIsPlaying(false);
        });
      }
    }
  };

  // Включить/выключить паузу
  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  // 4. ЛОГИКА ЛАЙКОВ (1 юзер = 1 лайк)
  const handleLike = async (e: any, songId: string) => {
    e.stopPropagation();
    if (!user) return;
    const isLiked = userLikes.includes(songId);
    
    if (isLiked) {
      // Убираем лайк
      await supabase.from('music_likes').delete().eq('song_id', songId).eq('user_id', user.id);
      setUserLikes(prev => prev.filter(id => id !== songId));
    } else {
      // Ставим лайк
      await supabase.from('music_likes').insert({ song_id: songId, user_id: user.id });
      setUserLikes(prev => [...prev, songId]);
    }
  };

  if (loading) return <div className="p-10 text-center text-white">Загрузка музыки...</div>;

  return (
    <div className="flex flex-col h-full relative" style={{ background: 'var(--app-bg)' }}>
      
      {/* ШАПКА С ПОИСКОМ */}
      <div className="p-4 sticky top-0 z-20 liquid-glass">
        <h2 className="text-2xl font-bold mb-3" style={{ color: 'var(--app-text)' }}>Музыка</h2>
        <input 
          type="text" 
          value={query} 
          onChange={e => setQuery(e.target.value)} 
          placeholder="Поиск песен или исполнителей..." 
          className="w-full px-4 py-3 rounded-2xl outline-none liquid-glass" 
          style={{ color: 'var(--app-text)' }} 
        />
      </div>

      {/* СПИСОК ПЕСЕН */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-28">
        {filteredSongs.length === 0 ? (
          <p className="text-center mt-10" style={{ color: 'var(--app-text-muted)' }}>Ничего не найдено</p>
        ) : (
          filteredSongs.map(song => (
            <div 
              key={song.id} 
              onClick={() => { playSong(song); setShowFullPlayer(true); }} 
              className="flex items-center gap-4 p-3 rounded-2xl liquid-glass cursor-pointer active:scale-95 transition-transform"
            >
              {/* Обложка в списке */}
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white overflow-hidden bg-gray-700" style={{ background: song.cover ? 'transparent' : 'var(--app-accent)' }}>
                {song.cover ? <img src={song.cover} className="w-full h-full object-cover" /> : <PlayIcon size={20} />}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate" style={{ color: 'var(--app-text)' }}>{song.title}</p>
                <p className="text-sm truncate" style={{ color: 'var(--app-text-muted)' }}>{song.artist}</p>
              </div>
              
              <button onClick={(e) => handleLike(e, song.id)} className="p-2">
                <HeartIcon size={20} color={userLikes.includes(song.id) ? '#ef4444' : 'var(--app-text-muted)'} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* МИНИ-ПЛЕЕР (Плавает снизу) */}
      <AnimatePresence>
        {currentSong && !showFullPlayer && (
          <motion.div 
            initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} 
            onClick={() => setShowFullPlayer(true)} 
            className="fixed bottom-[90px] left-4 right-4 z-40 p-2 rounded-full liquid-glass flex items-center gap-3 cursor-pointer shadow-lg border border-white/10"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white overflow-hidden flex-shrink-0 bg-gray-700">
              {currentSong.cover ? <img src={currentSong.cover} className="w-full h-full object-cover" /> : <span className="text-xl">🎵</span>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate" style={{ color: 'var(--app-text)' }}>{currentSong.title}</p>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); togglePlay(); }} 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0" 
              style={{ background: 'var(--app-accent)' }}
            >
              {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ПОЛНОЭКРАННЫЙ ПЛЕЕР */}
      <AnimatePresence>
        {showFullPlayer && currentSong && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-0 z-[999] flex flex-col" style={{ background: 'var(--app-bg)' }}>
            {/* Фон с размытием баннера */}
            <div className="absolute inset-0 opacity-20 blur-3xl">
              {currentSong.authorBanner ? <img src={currentSong.authorBanner} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-purple-900" />}
            </div>

            <div className="relative z-10 flex flex-col h-full p-6">
              <button onClick={() => setShowFullPlayer(false)} className="self-start p-2 bg-black/40 rounded-full text-white backdrop-blur-md mb-6 active:scale-90 transition-transform">
                <BackIcon size={24} />
              </button>
              
              <div className="flex-1 flex flex-col items-center justify-center">
                {/* Большая обложка */}
                <div className="w-64 h-64 rounded-3xl overflow-hidden shadow-2xl mb-8 bg-gray-800 flex items-center justify-center border-4 border-white/10">
                  {currentSong.cover ? <img src={currentSong.cover} className="w-full h-full object-cover" /> : <span className="text-6xl">🎵</span>}
                </div>
                
                <h1 className="text-2xl font-bold text-white mb-1 text-center">{currentSong.title}</h1>
                <p className="text-lg text-white/60 mb-6">{currentSong.artist}</p>
                
                {/* КАРАОКЕ (ТЕКСТ ПЕСНИ) */}
                <div className="flex-1 overflow-y-auto w-full text-center mb-4 px-4" style={{ maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)' }}>
                  {currentSong.lyrics && currentSong.lyrics.length > 0 ? (
                    currentSong.lyrics.map((line: any, index: number) => (
                      <p 
                        key={index} 
                        className={`my-3 text-lg font-bold transition-all duration-300 ${
                          index === currentLyricIndex 
                            ? 'text-purple-400 scale-110 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]' // Активная строчка
                            : 'text-white/30 scale-100'
                        }`}
                      >
                        {line.text}
                      </p>
                    ))
                  ) : (
                    <p className="text-white/40 mt-10 italic">Текст песни отсутствует</p>
                  )}
                </div>

                {/* Кнопки управления */}
                <div className="flex items-center gap-8 mb-8">
                  <button onClick={(e) => handleLike(e, currentSong.id)} className="flex flex-col items-center gap-1">
                    <HeartIcon size={28} color={userLikes.includes(currentSong.id) ? '#ef4444' : 'white'} />
                    <span className="text-xs font-bold text-white">
                      {songs.find(s => s.id === currentSong.id)?.likesCount || 0}
                    </span>
                  </button>

                  <button onClick={togglePlay} className="w-20 h-20 rounded-full flex items-center justify-center text-white shadow-2xl active:scale-90 transition-transform" style={{ background: 'var(--app-accent)' }}>
                    {isPlaying ? <PauseIcon size={32} /> : <PlayIcon size={32} />}
                  </button>

                  <div className="flex flex-col items-center gap-1">
                    <EyeIcon size={28} color="white" />
                    <span className="text-xs font-bold text-white">
                      {userPlays.includes(currentSong.id) ? '1' : '0'} {/* Упрощенный счетчик для UI */}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* АУДИО ТЕГ (Всегда в DOM) */}
      <audio 
        ref={audioRef} 
        onTimeUpdate={handleTimeUpdate} 
        onEnded={() => setIsPlaying(false)} 
        className="hidden" 
      />
    </div>
  );
                                        }
