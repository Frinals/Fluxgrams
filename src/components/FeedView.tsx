import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { HeartIcon, EyeIcon, VerifiedIcon } from '@/components/Icons';

export default function FeedView({ onViewProfile }: any) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [userLikes, setUserLikes] = useState<string[]>([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await supabase
        .from('user_posts')
        .select('*, profiles(display_name, username, avatar_url, is_verified)')
        .order('created_at', { ascending: false });
      if (data) setPosts(data);

      const { data: likes } = await supabase.from('post_likes').select('post_id').eq('user_id', user?.id);
      if (likes) setUserLikes(likes.map(l => l.post_id));
    };
    fetchPosts();
  }, [user]);

  const handleLike = async (postId: string, currentLikes: number) => {
    if (!user) return;
    const isLiked = userLikes.includes(postId);
    
    if (isLiked) {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id);
      setUserLikes(prev => prev.filter(id => id !== postId));
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: p.likes - 1 } : p));
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
      setUserLikes(prev => [...prev, postId]);
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p));
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: 'var(--app-bg)' }}>
      <div className="p-4 sticky top-0 z-20 liquid-glass">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--app-text)' }}>Лента</h2>
      </div>

      <div className="p-4 space-y-4 pb-28">
        {posts.length === 0 ? (
          <p className="text-center mt-10" style={{ color: 'var(--app-text-muted)' }}>Пока нет постов</p>
        ) : (
          posts.map((post, idx) => (
            <motion.div 
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-5 rounded-3xl liquid-glass"
            >
              {/* Шапка поста */}
              <div className="flex items-center gap-3 mb-4 cursor-pointer" onClick={() => onViewProfile(post.user_id)}>
                <div className="w-12 h-12 rounded-full overflow-hidden bg-blue-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {post.profiles?.avatar_url ? <img src={post.profiles.avatar_url} className="w-full h-full object-cover" /> : (post.profiles?.display_name || 'U')[0]}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-bold text-[16px]" style={{ color: 'var(--app-text)' }}>{post.profiles?.display_name || 'Пользователь'}</p>
                    {post.profiles?.is_verified && <VerifiedIcon size={16} className="text-blue-500" />}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--app-text-muted)' }}>@{post.profiles?.username || 'user'} • {new Date(post.created_at).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              </div>

              {/* Текст поста */}
              <p className="mb-4 text-[15px] leading-relaxed" style={{ color: 'var(--app-text)' }}>{post.content}</p>

              {/* Статистика */}
              <div className="flex items-center gap-6 pt-3 border-t" style={{ borderColor: 'var(--app-border)' }}>
                <button onClick={() => handleLike(post.id, post.likes || 0)} className="flex items-center gap-2 active:scale-95 transition-transform">
                  <HeartIcon size={22} color={userLikes.includes(post.id) ? '#ef4444' : 'var(--app-text-muted)'} />
                  <span className="text-sm font-bold" style={{ color: userLikes.includes(post.id) ? '#ef4444' : 'var(--app-text-muted)' }}>{post.likes || 0}</span>
                </button>
                <div className="flex items-center gap-2">
                  <EyeIcon size={22} color="var(--app-text-muted)" />
                  <span className="text-sm font-bold" style={{ color: 'var(--app-text-muted)' }}>{post.views || 0}</span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
