import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { PlayIcon, PauseIcon, VerifiedIcon, XIcon } from '@/components/Icons';

export default function UserProfileModal({ profileId, onClose }: any) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'posts' | 'gifts'>('posts');
  const [userPosts, setUserPosts] = useState<any[]>([]);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!profileId) return;
    const fetchData = async () => {
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', profileId).single();
      if (profileData) setProfile(profileData);
      
      const { data: postsData } = await supabase.from('user_posts').select('*').eq('user_id', profileId).order('created_at', { ascending: false });
      if (postsData) setUserPosts(postsData);
      
      setLoading(false);
    };
    fetchData();
  }, [profileId]);

  const playSong = (index: number, url: string) => {
    if (playingIndex === index) {
      if (isPlaying) audioRef.current?.pause();
      else audioRef.current?.play();
      setIsPlaying(!isPlaying);
    } else {
      setPlayingIndex(index);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  if (loading || !profile) return null;

  return (
    <div className="fixed inset-0 z-[999] flex flex-col justify-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div 
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} 
        className="w-full h-[90vh] rounded-t-[2.5rem] overflow-y-auto relative bg-[#0f1115]"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-full flex justify-center py-3 sticky top-0 z-20 bg-[#0f1115]">
          <div className="w-12 h-1.5 rounded-full bg-white/20" />
        </div>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full z-20 bg-black/50 text-white"><XIcon size={20} /></button>

        <div className="relative w-full h-48 bg-gray-800 -mt-10">
          {profile?.banner_url ? <img src={profile.banner_url} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-600" />}
        </div>

        <div className="px-4 pb-24 -mt-16 relative z-10 flex flex-col items-center">
          <div className="w-32 h-32 rounded-full border-4 overflow-hidden flex items-center justify-center text-white text-4xl font-bold shadow-xl bg-[#1a1a1a]" style={{ borderColor: '#0f1115' }}>
            {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile?.display_name?.[0] || 'U'}
          </div>

          <div className="text-center mt-3 w-full max-w-md">
            <div className="flex items-center justify-center gap-1">
              <h2 className="text-2xl font-bold text-white">{profile?.display_name || 'User'}</h2>
              {profile?.is_verified && <VerifiedIcon size={22} className="text-blue-500" />}
            </div>
            <p className="text-[15px] mb-3 text-gray-400">@{profile?.username || 'user'}</p>
            <p className="text-sm py-3 px-4 rounded-2xl border bg-[#1a1a1a] text-white border-white/5">{profile?.bio || 'Пользователь пока ничего не рассказал о себе.'}</p>
          </div>

          {/* МУЗЫКА (Мини-плеер в профиле) */}
          <div className="w-full max-w-md mt-6">
            <h3 className="font-bold text-lg mb-3 text-white">Музыка</h3>
            
            {/* Если есть studio_song (одна песня) */}
            {profile?.studio_song && (
              <div onClick={() => playSong(0, profile.studio_song.url)} className="flex items-center gap-3 p-3 rounded-2xl bg-[#1a1a1a] border border-white/5 cursor-pointer mb-2">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-blue-600 flex items-center justify-center text-white">
                   {profile.studio_song.cover ? <img src={profile.studio_song.cover} className="w-full h-full object-cover" /> : <PlayIcon size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold text-white truncate">{profile.studio_song.title}</p>
                  <p className="text-xs text-gray-400 truncate">{profile.studio_song.artist}</p>
                </div>
                <button className="text-white p-2">
                   {playingIndex === 0 && isPlaying ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
                </button>
              </div>
            )}

            {/* Если есть profile_music (массив песен) */}
            {profile?.profile_music && profile.profile_music.length > 0 && (
              <div className="rounded-2xl overflow-hidden border bg-[#1a1a1a] border-white/5">
                {profile.profile_music.map((song: any, idx: number) => (
                  <div key={idx} onClick={() => playSong(idx + 1, song.url)} className="flex items-center gap-3 p-4 cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/5">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 bg-blue-500">
                      {playingIndex === idx + 1 && isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    </div>
                    <div className="flex-1 min-w-0"><p className="text-[15px] font-medium truncate text-white">{song.title}</p></div>
                  </div>
                ))}
              </div>
            )}

            {!profile?.studio_song && (!profile?.profile_music || profile.profile_music.length === 0) && (
               <p className="p-4 text-center text-sm text-gray-500 bg-[#1a1a1a] rounded-2xl">Нет добавленных треков</p>
            )}
            
            <audio ref={audioRef} onEnded={() => setIsPlaying(false)} className="hidden" />
          </div>

          {/* ВКЛАДКИ ПОСТЫ/ПОДАРКИ */}
          <div className="w-full max-w-md mt-8">
            <div className="flex border-b border-white/10">
              <button onClick={() => setActiveTab('posts')} className={`flex-1 py-3 font-semibold ${activeTab === 'posts' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-400'}`}>Посты</button>
              <button onClick={() => setActiveTab('gifts')} className={`flex-1 py-3 font-semibold ${activeTab === 'gifts' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-400'}`}>Подарки</button>
            </div>
            <div className="mt-4">
              {activeTab === 'posts' && (
                <div className="space-y-3">
                  {userPosts.map(post => (
                    <div key={post.id} className="p-4 rounded-2xl border bg-[#1a1a1a] border-white/5">
                      <p className="text-[15px] mb-3 text-white">{post.content}</p>
                    </div>
                  ))}
                  {userPosts.length === 0 && <p className="text-center py-6 text-sm text-gray-500">Еще нет постов</p>}
                </div>
              )}
              {activeTab === 'gifts' && (
                <div className="text-center py-6"><p className="text-sm text-gray-500">Пока нет подарков 🎁</p></div>
              )}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
