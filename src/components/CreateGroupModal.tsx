import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon, ImageIcon } from '@/components/Icons';

export default function CreateGroupModal({ type, onClose, onSuccess }: { type: 'group' | 'channel', onClose: () => void, onSuccess: (groupId: string) => void }) {
  const { user } = useAuth();
  
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // --- ЗАГРУЗКА АВАТАРКИ ---
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setIsUploading(true);
    const fileName = `groups/avatars/${user.id}_${Date.now()}.${file.name.split('.').pop()}`;
    
    const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
    if (uploadError) {
      setError('Ошибка загрузки аватарки: ' + uploadError.message);
      setIsUploading(false);
      return;
    }
    
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    setAvatarUrl(data.publicUrl);
    setIsUploading(false);
  };

  // --- СОЗДАНИЕ ГРУППЫ/КАНАЛА ---
  const handleCreate = async () => {
    if (!name.trim() || !user) return;
    setLoading(true);
    setError('');

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    try {
      const { data: newGroup, error: groupError } = await supabase
        .from('groups')
        .insert({
          name: name.trim(),
          username: cleanUsername || null,
          description: description.trim(),
          type: type,
          creator_id: user.id,
          avatar_url: avatarUrl,
          is_private: type === 'group' ? isPrivate : false,
        })
        .select()
        .single();

      if (groupError) {
        if (groupError.code === '23505') throw new Error('Этот юзернейм уже занят!');
        throw groupError;
      }

      // ✅ ИСПРАВЛЕНО: роль 'owner' вместо 'creator'
      // и проверяем ошибку — иначе создатель "выпадает" из участников
      const { error: memberError } = await supabase.from('group_members').insert({
        group_id: newGroup.id,
        user_id: user.id,
        role: 'owner',
      });

      if (memberError) {
        // Откатываем группу, чтобы не оставалась "сиротой" без владельца
        await supabase.from('groups').delete().eq('id', newGroup.id);
        throw new Error('Не удалось добавить вас как владельца: ' + memberError.message);
      }

      onSuccess(newGroup.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-md bg-[#1a1a1a] rounded-3xl overflow-hidden flex flex-col border border-white/10" onClick={e => e.stopPropagation()}>
        
        <div className="flex justify-between items-center p-4 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">{type === 'group' ? 'Новая группа' : 'Новый канал'}</h2>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 text-gray-400 hover:text-white"><XIcon size={20} /></button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
          
          <div className="flex justify-center mb-2">
             <div 
               onClick={() => avatarInputRef.current?.click()}
               className="w-24 h-24 rounded-full bg-white/5 border border-white/10 border-dashed flex flex-col items-center justify-center text-gray-500 cursor-pointer hover:bg-white/10 overflow-hidden relative"
             >
                {avatarUrl ? (
                  <img src={avatarUrl} className="w-full h-full object-cover" />
                ) : isUploading ? (
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <ImageIcon size={24} />
                    <span className="text-[10px] mt-1">Аватар</span>
                  </>
                )}
             </div>
             <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={handleAvatarUpload} />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1 ml-1">Название</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 rounded-xl bg-black/30 text-white border border-white/10 outline-none focus:border-blue-500 transition-colors" placeholder={type === 'group' ? "Например: Друзья" : "Например: Flux News"} />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1 ml-1">Юзернейм (ссылка)</label>
            <div className="flex items-center bg-black/30 border border-white/10 rounded-xl px-3">
              <span className="text-gray-400">@</span>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-3 bg-transparent text-white outline-none" placeholder="my_username" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1 ml-1">Описание</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-3 rounded-xl bg-black/30 text-white border border-white/10 outline-none resize-none h-20 focus:border-blue-500 transition-colors" placeholder="О чем это?" />
          </div>

          {type === 'group' && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
              <div>
                <p className="font-bold text-sm text-white">Приватная группа</p>
                <p className="text-[10px] text-gray-400">В поиске её не будет, только по приглашению</p>
              </div>
              <button 
                onClick={() => setIsPrivate(!isPrivate)} 
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${isPrivate ? 'bg-green-500' : 'bg-gray-600'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${isPrivate ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          )}

          {error && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded-lg">{error}</p>}
        </div>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleCreate} disabled={loading || !name.trim()} className="w-full py-4 rounded-xl font-bold text-white bg-blue-500 active:scale-95 transition-transform disabled:opacity-50">
            {loading ? 'Создание...' : 'Создать'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
 
