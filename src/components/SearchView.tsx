import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { VerifiedIcon, GroupIcon, ChannelIcon } from '@/components/Icons';

export default function SearchView({ onOpenChat, onViewProfile, onOpenGroup }: any) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ users: any[], groups: any[] }>({ users: [], groups: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) { setResults({ users: [], groups: [] }); return; }
    
    const search = async () => {
      if (!user) return; // <-- ИСПРАВЛЕНИЕ ОШИБКИ
      setLoading(true);
      const { data: users } = await supabase.from('profiles').select('*').or(`username.ilike.%${query}%,display_name.ilike.%${query}%`).neq('id', user?.id).limit(10);
      const { data: groups } = await supabase.from('groups').select('*').or(`username.ilike.%${query}%,name.ilike.%${query}%`).limit(10);
      setResults({ users: users || [], groups: groups || [] });
      setLoading(false);
    };
    const timer = setTimeout(search, 400); return () => clearTimeout(timer);
  }, [query, user]);

  const handleStartChat = async (peer: any) => {
    if (!user) return; // <-- ИСПРАВЛЕНИЕ ОШИБКИ
    const { data: existingChat } = await supabase.from('chats').select('*').or(`and(user1_id.eq.${user.id},user2_id.eq.${peer.id}),and(user1_id.eq.${peer.id},user2_id.eq.${user.id})`).maybeSingle();
    if (existingChat) {
      await supabase.from('chats').update({ deleted_for: (existingChat.deleted_for || []).filter((id: string) => id !== user.id) }).eq('id', existingChat.id);
      onOpenChat(existingChat.id, peer, null);
    } else {
      const { data: newChat } = await supabase.from('chats').insert({ user1_id: user.id, user2_id: peer.id }).select().single();
      if (newChat) onOpenChat(newChat.id, peer, null);
    }
  };

  return (
    <div className="h-full flex flex-col" style={{ background: 'var(--app-bg)' }}>
      <div className="p-4 sticky top-0 z-10 liquid-glass border-b border-white/10">
        <h2 className="text-2xl font-bold mb-4 text-white">Поиск</h2>
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск людей и каналов..." className="w-full px-5 py-3.5 rounded-2xl outline-none border text-[16px] bg-black/20 text-white border-white/10 focus:border-blue-500" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {loading && <p className="text-center mt-4 text-gray-400">Ищем...</p>}
        
        {results.groups.length > 0 && (
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Каналы и группы</p>
            {results.groups.map(g => (
              <div key={g.id} onClick={() => onOpenGroup(g.id)} className="flex items-center gap-3 p-3 rounded-2xl mb-2 bg-white/5 hover:bg-white/10 cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold overflow-hidden">
                  {g.avatar_url ? <img src={g.avatar_url} className="w-full h-full object-cover" /> : g.name[0]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-[16px] text-white">{g.name}</p>
                  {g.username && <p className="text-sm text-blue-400">@{g.username}</p>}
                </div>
                {g.type === 'channel' ? <ChannelIcon size={20} color="gray" /> : <GroupIcon size={20} color="gray" />}
              </div>
            ))}
          </div>
        )}

        {results.users.length > 0 && (
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Пользователи</p>
            {results.users.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3 rounded-2xl mb-2 bg-white/5">
                <div onClick={() => onViewProfile(p.id, false)} className="w-12 h-12 rounded-full overflow-hidden cursor-pointer bg-blue-500 flex items-center justify-center text-white font-bold">
                  {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover" /> : (p.display_name || 'U')[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <p className="font-semibold text-[16px] text-white">{p.display_name || 'User'}</p>
                    {p.badge_type && p.badge_type !== 'none' && <VerifiedIcon size={16} type={p.badge_type} />}
                  </div>
                  <p className="text-sm text-gray-400">@{p.username || 'user'}</p>
                </div>
                <button onClick={() => handleStartChat(p)} className="px-4 py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold active:scale-95">Написать</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
