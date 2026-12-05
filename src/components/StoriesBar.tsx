import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { PlusIcon, XIcon, HeartIcon, EyeIcon } from '@/components/Icons';

export default function StoriesBar() {
  const { user, profile } = useAuth();
  const [stories, setStories] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewer, setShowViewer] = useState<any>(null);
  
  // Стейты для создания
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(24); // часы
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Стейты для просмотра
  const [userLikes, setUserLikes] = useState<string[]>([]);
  const [viewsCount, setViewsCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const fetchStories = async () => {
      const { data } = await supabase.from('stories').select('*, profiles(display_name, avatar_url)').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false });
      if (data) setStories(data);
    };
    fetchStories();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;
    setIsUploading(true);
    try {
      const fileName = `stories/${user.id}_${Date.now()}.${selectedFile.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('media').upload(fileName, selectedFile);
      if (error) throw error;
      
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      const expiresAt = new Date(Date.now() + duration * 60 * 60 * 1000).toISOString();

      await supabase.from('stories').insert({
        user_id: user.id,
        media_url: data.publicUrl,
        media_type: selectedFile.type.startsWith('video') ? 'video' : 'image',
        expires_at: expiresAt,
      });
      
      setShowAddModal(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      // Обновляем ленту
      const { data: newStories } = await supabase.from('stories').select('*, profiles(display_name, avatar_url)').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false });
      if (newStories) setStories(newStories);
    } catch (err: any) {
      alert('Ошибка: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const openStory = async (story: any) => {
    setShowViewer(story);
    setIsLiked(false);
    setViewsCount(0);

    // Записываем просмотр (только если это не твоя история)
    if (story.user_id !== user?.id) {
      await supabase.from('story_views').insert({ story_id: story.id, user_id: user?.id });
    }

    // Загружаем лайки и просмотры
    const { data: views } = await supabase.from('story_views').select('*').eq('story_id', story.id);
    setViewsCount(views?.length || 0);

    const { data: likes } = await supabase.from('story_likes').select('*').eq('story_id', story.id);
    if (likes) {
      setUserLikes(likes.map(l => l.user_id));
      setIsLiked(likes.some(l => l.user_id === user?.id));
    }
  };

  const toggleLike = async () => {
    if (!user || !showViewer) return;
    if (isLiked) {
      await supabase.from('story_likes').delete().eq('story_id', showViewer.id).eq('user_id', user.id);
      setIsLiked(false);
    } else {
      await supabase.from('story_likes').insert({ story_id: showViewer.id, user_id: user.id });
      setIsLiked(true);
    }
  };

  return (
    <>
      <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-hide">
        {/* Кнопка добавления */}
        <div className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0" onClick={() => setShowAddModal(true)}>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/30 flex items-center justify-center bg-white/5 active:scale-95 transition-transform">
            <PlusIcon size={24} className="text-white/50" />
          </div>
          <span className="text-[10px] text-white/70">Ваша история</span>
        </div>

        {/* Список историй */}
        {stories.map(story => (
          <div key={story.id} onClick={() => openStory(story)} className="flex flex-col items-center gap-1 cursor-pointer flex-shrink-0">
            <div className="w-16 h-16 rounded-full p-[2px]" style={{ background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' }}>
              <div className="w-full h-full rounded-full border-2 border-[#0f1115] overflow-hidden bg-gray-800">
                <img src={story.profiles?.avatar_url || story.media_url} className="w-full h-full object-cover" />
              </div>
            </div>
            <span className="text-[10px] text-white truncate w-16 text-center">{story.profiles?.display_name}</span>
          </div>
        ))}
      </div>

      {/* МОДАЛКА ДОБАВЛЕНИЯ */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[9999] bg-black/90 flex flex-col p-4 backdrop-blur-md" onClick={() => setShowAddModal(false)}>
            <div className="flex justify-between items-center mb-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-white">Новая история</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 bg-white/10 rounded-full text-white"><XIcon size={20} /></button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative" onClick={e => e.stopPropagation()}>
              {previewUrl ? (
                <div className="relative w-full max-w-sm aspect-[9/16] bg-black rounded-2xl overflow-hidden shadow-2xl">
                  {selectedFile?.type.startsWith('video') ? (
                    <video src={previewUrl} className="w-full h-full object-cover" controls />
                  ) : (
                    <img src={previewUrl} className="w-full h-full object-cover" />
                  )}
                </div>
              ) : (
                <div onClick={() => fileInputRef.current?.click()} className="w-full max-w-sm aspect-[9/16] border-2 border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer bg-white/5">
                  <PlusIcon size={48} className="text-white/40 mb-2" />
                  <p className="text-white/60">Нажмите, чтобы выбрать фото/видео</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} hidden accept="image/*,video/*" onChange={handleFileSelect} />
            </div>

            {previewUrl && (
              <div className="mt-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div>
                  <p className="text-sm text-gray-400 mb-2">Время показа</p>
                  <div className="flex gap-2">
                    {[1, 6, 24, 48].map(h => (
                      <button key={h} onClick={() => setDuration(h)} className={`flex-1 py-2 rounded-xl font-bold transition-colors ${duration === h ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}>
                        {h} ч
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={handleUpload} disabled={isUploading} className="w-full py-4 rounded-xl font-bold text-white bg-blue-500 active:scale-95 transition-transform disabled:opacity-50">
                  {isUploading ? 'Загрузка...' : 'Опубликовать'}
                </button>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>

      {/* ПРОСМОТР ИСТОРИИ */}
      <AnimatePresence>
        {showViewer && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[99999] bg-black flex flex-col" onClick={() => setShowViewer(null)}>
            
            <div className="flex items-center justify-between p-4 z-20" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <img src={showViewer.profiles?.avatar_url} className="w-8 h-8 rounded-full" />
                <p className="text-white font-bold">{showViewer.profiles?.display_name}</p>
              </div>
              <button onClick={() => setShowViewer(null)} className="text-white"><XIcon size={24} /></button>
            </div>

            <div className="flex-1 relative flex items-center justify-center overflow-hidden" onClick={e => e.stopPropagation()}>
              {showViewer.media_type === 'video' ? (
                <video src={showViewer.media_url} autoPlay loop className="max-w-full max-h-full object-contain" />
              ) : (
                <img src={showViewer.media_url} className="max-w-full max-h-full object-contain" />
              )}
            </div>

            <div className="p-4 flex items-center justify-between z-20" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2 text-white/70">
                <EyeIcon size={20} /> <span>{viewsCount}</span>
              </div>
              <button onClick={toggleLike} className="flex items-center gap-2 active:scale-90 transition-transform">
                <HeartIcon size={28} color={isLiked ? '#ef4444' : 'white'} />
                <span className="text-white font-bold">{userLikes.length}</span>
              </button>
            </div>
            
            {/* Прогресс-бар (визуальный) */}
            <div className="absolute top-2 left-2 right-2 h-1 bg-white/20 rounded-full overflow-hidden">
               <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 5, repeat: Infinity }} className="h-full bg-white" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
