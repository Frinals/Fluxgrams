import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { PlusIcon, XIcon, HeartIcon, EyeIcon, SendIcon } from '@/components/Icons';

export default function StoriesBar() {
  const { user, profile } = useAuth();
  const [stories, setStories] = useState<any[]>([]);
  
  // Стейты добавления
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState(false); // Жестко запоминаем тип
  const [caption, setCaption] = useState('');
  const [duration, setDuration] = useState(24); 
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Стейты просмотра
  const [showViewer, setShowViewer] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [viewsCount, setViewsCount] = useState(0);

  const fetchStories = async () => {
    const { data } = await supabase.from('stories')
      .select('*, profiles(display_name, avatar_url)')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    if (data) setStories(data);
  };

  useEffect(() => {
    fetchStories();
  }, []);

  // --- ЛОГИКА ДОБАВЛЕНИЯ ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Проверяем и по MIME-типу, и по расширению
      const isVid = file.type.includes('video') || !!file.name.match(/\.(mp4|webm|ogg|mov|avi)$/i);
      
      setSelectedFile(file);
      setIsVideo(isVid);
      setPreviewUrl(URL.createObjectURL(file));
      e.target.value = ''; // Сбрасываем инпут, чтобы можно было выбрать тот же файл снова
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;
    setIsUploading(true);
    try {
      const ext = selectedFile.name.split('.').pop() || 'mp4';
      const fileName = `stories/${user.id}_${Date.now()}.${ext}`;
      
      const { error } = await supabase.storage.from('media').upload(fileName, selectedFile);
      if (error) throw error;
      
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      const expiresAt = new Date(Date.now() + duration * 60 * 60 * 1000).toISOString();

      const { error: dbError } = await supabase.from('stories').insert({
        user_id: user.id,
        media_url: data.publicUrl,
        media_type: isVideo ? 'video' : 'image', // Теперь сохраняется правильно
        caption: caption.trim() || null,
        expires_at: expiresAt,
      });
      
      if (dbError) throw dbError;
      
      setShowAddModal(false);
      resetAddForm();
      
      // Принудительно обновляем список
      await fetchStories();
      
    } catch (err: any) {
      alert('Ошибка загрузки: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const resetAddForm = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsVideo(false);
    setCaption('');
    setDuration(24);
  };

  // --- ЛОГИКА ПРОСМОТРА ---
  const openStory = async (story: any) => {
    setShowViewer(story);
    setIsLiked(false);

    if (story.user_id !== user?.id) {
      await supabase.from('story_views').insert({ story_id: story.id, user_id: user?.id });
    }

    const { data: views } = await supabase.from('story_views').select('*').eq('story_id', story.id);
    setViewsCount(views?.length || 0);

    const { data: likes } = await supabase.from('story_likes').select('*').eq('story_id', story.id);
    if (likes) {
      setLikesCount(likes.length);
      setIsLiked(likes.some(l => l.user_id === user?.id));
    }
  };

  const toggleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user || !showViewer) return;
    if (isLiked) {
      await supabase.from('story_likes').delete().eq('story_id', showViewer.id).eq('user_id', user.id);
      setIsLiked(false);
      setLikesCount(prev => prev - 1);
    } else {
      await supabase.from('story_likes').insert({ story_id: showViewer.id, user_id: user.id });
      setIsLiked(true);
      setLikesCount(prev => prev + 1);
    }
  };

  // Проверяем, выкладывал ли ты историю (чтобы подсветить кнопку)
  const hasMyStory = stories.some(s => s.user_id === user?.id);

  return (
    <>
      <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-hide">
        {/* Кнопка добавления */}
        <div className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0" onClick={() => setShowAddModal(true)}>
          <div 
            className={`w-16 h-16 rounded-full flex items-center justify-center active:scale-95 transition-transform relative overflow-hidden ${hasMyStory ? 'p-[2px]' : 'border-2 border-dashed border-white/30 bg-white/5'}`}
            style={hasMyStory ? { background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)' } : {}}
          >
            <div className={`w-full h-full rounded-full overflow-hidden ${hasMyStory ? 'border-[3px] border-[#0f1115]' : ''}`}>
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} className={`w-full h-full object-cover ${!hasMyStory ? 'opacity-40' : ''}`} />
              ) : (
                <div className="w-full h-full bg-gray-700" />
              )}
            </div>
            {!hasMyStory && <PlusIcon size={24} className="text-white absolute z-10" />}
          </div>
          <span className="text-[10px] text-white/70">Ваша история</span>
        </div>

        {stories.map(story => (
          <div key={story.id} onClick={() => openStory(story)} className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0">
            <div className="w-16 h-16 rounded-full p-[2px]" style={{ background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' }}>
              <div className="w-full h-full rounded-full border-[3px] border-[#0f1115] overflow-hidden bg-gray-800 relative">
                <img src={story.profiles?.avatar_url || story.media_url} className="w-full h-full object-cover" />
                {/* Иконка видео, если это видео */}
                {story.media_type === 'video' && (
                   <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                     <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                   </div>
                )}
              </div>
            </div>
            <span className="text-[10px] text-white truncate w-16 text-center">{story.profiles?.display_name}</span>
          </div>
        ))}
      </div>

      {/* МОДАЛКА ДОБАВЛЕНИЯ */}
      {showAddModal && createPortal(
        <motion.div 
          initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }} 
          className="fixed inset-0 z-[999999] bg-black flex flex-col w-screen h-[100dvh]"
        >
          <div className="flex justify-between items-center p-4 z-20 bg-black/80 backdrop-blur-md border-b border-white/10">
            <button onClick={() => { setShowAddModal(false); resetAddForm(); }} className="text-white font-medium text-sm">Отмена</button>
            <h2 className="text-white font-bold text-sm">Новая история</h2>
            {previewUrl ? (
              <button onClick={handleUpload} disabled={isUploading} className="text-blue-500 font-bold text-sm disabled:opacity-50">
                {isUploading ? '...' : 'Готово'}
              </button>
            ) : <div className="w-12" />}
          </div>

          <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-[#0a0a0a]">
            {previewUrl ? (
              <motion.div 
                drag 
                dragConstraints={{ left: -150, right: 150, top: -150, bottom: 150 }} 
                className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                {isVideo ? (
                  <video src={previewUrl} className="w-full h-full object-cover" autoPlay loop muted />
                ) : (
                  <img src={previewUrl} className="w-full h-full object-cover pointer-events-none" />
                )}
              </motion.div>
            ) : (
              <div onClick={() => fileInputRef.current?.click()} className="absolute inset-4 border-2 border-dashed border-white/20 rounded-3xl flex flex-col items-center justify-center cursor-pointer bg-white/5">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                  <PlusIcon size={32} className="text-white" />
                </div>
                <p className="text-white/70 font-medium text-center px-4">Выбрать фото или видео</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} hidden accept="image/*,video/*" onChange={handleFileSelect} />
          </div>

          {previewUrl && (
            <div className="p-4 bg-black border-t border-white/10 space-y-4 z-20 pb-10">
              <input 
                type="text" 
                value={caption} 
                onChange={e => setCaption(e.target.value)} 
                placeholder="Добавить текст..." 
                className="w-full bg-transparent text-white text-center font-medium outline-none placeholder-white/40" 
              />
              <div className="flex gap-2">
                {[1, 6, 24, 48].map(h => (
                  <button key={h} onClick={() => setDuration(h)} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${duration === h ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}>
                    {h} ч
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>,
        document.body
      )}

      {/* ПРОСМОТР ИСТОРИИ */}
      {showViewer && createPortal(
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} 
          className="fixed inset-0 z-[999999] bg-black flex flex-col justify-center w-screen h-[100dvh]" 
          onClick={() => setShowViewer(null)}
        >
          <div className="absolute top-4 left-4 right-4 z-30 flex gap-1">
            <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
               <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 5, repeat: Infinity }} className="h-full bg-white" />
            </div>
          </div>

          <div className="absolute top-8 left-4 right-4 z-30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={showViewer.profiles?.avatar_url} className="w-8 h-8 rounded-full border border-white/50" />
              <p className="text-white font-bold text-sm">{showViewer.profiles?.display_name}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); setShowViewer(null); }} className="text-white"><XIcon size={24} /></button>
          </div>

          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {showViewer.media_type === 'video' ? (
              <video src={showViewer.media_url} autoPlay loop controls className="w-full h-full object-contain" />
            ) : (
              <img src={showViewer.media_url} className="w-full h-full object-contain" />
            )}
            
            {showViewer.caption && (
              <div className="absolute bottom-24 left-4 right-4 z-30">
                <p className="text-white text-lg font-bold text-center drop-shadow-lg bg-black/40 p-3 rounded-2xl backdrop-blur-sm">{showViewer.caption}</p>
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-6 pb-10 z-30 bg-gradient-to-t from-black to-transparent flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/80 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
              <EyeIcon size={18} /> <span className="text-sm font-bold">{viewsCount}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button onClick={(e) => toggleLike(e)} className="p-3 bg-white/10 rounded-full backdrop-blur-md active:scale-90 transition-transform">
                <HeartIcon size={24} color={isLiked ? '#ef4444' : 'white'} />
              </button>
              <button className="p-3 bg-white/10 rounded-full backdrop-blur-md text-white"><SendIcon size={24} /></button>
            </div>
          </div>
        </motion.div>,
        document.body
      )}
    </>
  );
          }
