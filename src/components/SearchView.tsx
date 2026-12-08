import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon } from '@/components/Icons';

// ---------- inline-иконки (чтобы не зависеть от Icons.tsx) ----------
const SearchIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const HashIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" /><line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);
const UsersIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const LockIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

type Tab = 'all' | 'channels' | 'groups' | 'people';

interface GroupResult {
  id: string;
  name: string;
  username: string | null;
  description: string | null;
  type: 'group' | 'channel';
  avatar_url: string | null;
  is_private: boolean;
  creator_id: string;
}

interface UserResult {
  id: string;
  username?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
}

interface SearchViewProps {
  onOpenChat?: (id: string) => void;
  onClose?: () => void;
}

export default function SearchView({ onOpenChat, onClose }: SearchViewProps) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('all');
  const [groups, setGroups] = useState<GroupResult[]>([]);
  const [users, setUsers] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [myMemberships, setMyMemberships] = useState<Set<string>>(new Set());
  const [justSubscribed, setJustSubscribed] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  // Мой список подписок (чтобы показывать «Открыть» вместо «Подписаться»)
  useEffect(() => {
    if (!user) return;
    supabase
      .from('group_members')
      .select('group_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setMyMemberships(new Set(data.map((m) => m.group_id)));
      });
  }, [user]);

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2200);
  };

  // Дебаунс-поиск (350 мс) + параллельные запросы
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const q = query.trim();
    if (!q) {
      setGroups([]);
      setUsers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const escaped = q.replace(/[%_\\]/g, '\\$&');

      const groupsPromise = supabase
        .from('groups')
        .select('id,name,username,description,type,avatar_url,is_private,creator_id')
        .or(`name.ilike.%${escaped}%,username.ilike.%${escaped}%,description.ilike.%${escaped}%`)
        .limit(20);

      // Профили: пробуем username+display_name, если не выйдет — только display_name
      const tryUsers = async () => {
        if (!user) return [];
        const fields = ['id', 'username', 'display_name', 'avatar_url'];
        const clause = `username.ilike.%${escaped}%,display_name.ilike.%${escaped}%`;
        let res = await supabase.from('profiles').select(fields.join(',')).or(clause).neq('id', user.id).limit(20);
        if (res.error) {
          res = await supabase
            .from('profiles')
            .select('id,display_name,avatar_url')
            .ilike('display_name', `%${escaped}%`)
            .neq('id', user.id)
            .limit(20);
        }
        return (res.data ?? []) as UserResult[];
      };

      const [groupsRes, usersArr] = await Promise.all([groupsPromise, tryUsers()]);

      if (groupsRes.data) {
        const filtered = (groupsRes.data as GroupResult[]).filter(
          (g) =>
            !g.is_private ||
            myMemberships.has(g.id) ||
            justSubscribed.has(g.id) ||
            g.creator_id === user?.id
        );
        setGroups(filtered);
      }
      setUsers(usersArr);
      setLoading(false);
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, user, myMemberships, justSubscribed]);

  const isSubscribed = (g: GroupResult) =>
    myMemberships.has(g.id) || justSubscribed.has(g.id) || g.creator_id === user?.id;

  // Подписка / открытие
  const handleSubscribe = useCallback(
    async (group: GroupResult) => {
      if (!user || subscribing) return;

      if (isSubscribed(group)) {
        onOpenChat?.(group.id);
        return;
      }
      if (group.is_private) {
        showToast('Это приватная группа', 'err');
        return;
      }

      setSubscribing(group.id);
      const { error } = await supabase.from('group_members').insert({
        group_id: group.id,
        user_id: user.id,
        role: 'member',
      });

      if (error) {
        console.error('Subscribe error:', error);
        showToast(error.message, 'err');
        setSubscribing(null);
        return;
      }

      setJustSubscribed((prev) => new Set(prev).add(group.id));
      setMyMemberships((prev) => new Set(prev).add(group.id));
      showToast('Вы подписались');
      setSubscribing(null);

      // Автооткрытие чата через мгновение
      setTimeout(() => onOpenChat?.(group.id), 350);
    },
    [user, subscribing, myMemberships, justSubscribed, onOpenChat]
  );

  const filteredGroups = groups.filter((g) =>
    tab === 'all' || (tab === 'channels' && g.type === 'channel') || (tab === 'groups' && g.type === 'group')
  );
  const filteredUsers = tab === 'all' || tab === 'people' ? users : [];
  const showEmpty = !loading && !!query.trim() && filteredGroups.length === 0 && filteredUsers.length === 0;

  return (
    <div className="flex flex-col h-full bg-[#0b0b0d] relative overflow-hidden">
      {/* Декоративный градиент на фоне */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl" />

      {/* HEADER */}
      <div className="relative z-10 sticky top-0 bg-[#0b0b0d]/90 backdrop-blur-xl border-b border-white/5 px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
              <SearchIcon size={18} />
            </div>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Каналы, группы, люди…"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500/60 focus:bg-white/[0.09] transition-all"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/10 text-gray-400"
              >
                <XIcon size={14} />
              </button>
            )}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="px-2 py-2.5 text-sm text-gray-300 hover:text-white transition-colors"
            >
              Отмена
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(['all', 'channels', 'groups', 'people'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                tab === t
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-gray-200'
              }`}
            >
              {t === 'all' ? 'Всё' : t === 'channels' ? 'Каналы' : t === 'groups' ? 'Группы' : 'Люди'}
            </button>
          ))}
        </div>
      </div>

      {/* RESULTS */}
      <div className="relative z-10 flex-1 overflow-y-auto px-2 py-3">
        {loading && <Skeletons />}

        {!loading && !query.trim() && <EmptyPrompt />}
        {!loading && showEmpty && <NoResults />}

        <AnimatePresence>
          {!loading &&
            filteredGroups.map((g, idx) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => handleSubscribe(g)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/[0.06] active:bg-white/[0.08] cursor-pointer transition-colors"
              >
                <Avatar name={g.name} url={g.avatar_url} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h3 className="font-semibold text-white text-sm truncate">{g.name}</h3>
                    {g.type === 'channel' ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 text-[10px] font-medium flex-shrink-0">
                        <HashIcon size={9} /> Канал
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 text-[10px] font-medium flex-shrink-0">
                        <UsersIcon size={9} /> Группа
                      </span>
                    )}
                    {g.is_private && <LockIcon size={12} />}
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {g.username ? `@${g.username}` : ''}
                    {g.username && g.description ? ' · ' : ''}
                    {g.description || ''}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubscribe(g);
                  }}
                  disabled={subscribing === g.id}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isSubscribed(g)
                      ? 'bg-green-500/15 text-green-400'
                      : g.is_private
                      ? 'bg-white/5 text-gray-500'
                      : 'bg-blue-500 text-white hover:bg-blue-400 active:scale-95'
                  }`}
                >
                  {subscribing === g.id ? (
                    <span className="inline-block w-3 h-3 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                  ) : isSubscribed(g) ? (
                    'Открыть'
                  ) : g.is_private ? (
                    'Закрыто'
                  ) : (
                    'Подписаться'
                  )}
                </button>
              </motion.div>
            ))}
        </AnimatePresence>

        {filteredUsers.length > 0 && !loading && (
          <>
            {filteredGroups.length > 0 && (
              <div className="px-3 pt-3 pb-1 text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                Люди
              </div>
            )}
            {filteredUsers.map((u, idx) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/[0.06] cursor-pointer transition-colors"
                onClick={() => onOpenChat?.(u.id)}
              >
                <Avatar name={u.display_name || u.username || '?'} url={u.avatar_url ?? null} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white text-sm truncate">
                    {u.display_name || u.username || 'Пользователь'}
                  </h3>
                  {u.username && <p className="text-xs text-gray-500 truncate">@{u.username}</p>}
                </div>
              </motion.div>
            ))}
          </>
        )}
      </div>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`absolute left-1/2 -translate-x-1/2 bottom-6 px-4 py-2 rounded-full text-sm font-medium shadow-2xl ${
              toast.type === 'ok' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- мелкие хелперы ----------
function Avatar({ name, url }: { name: string; url: string | null }) {
  return (
    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30 flex items-center justify-center text-white font-semibold text-lg">
      {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : name[0]?.toUpperCase()}
    </div>
  );
}

function Skeletons() {
  return (
    <div className="space-y-1">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-white/5" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-white/5 rounded w-1/3" />
            <div className="h-2.5 bg-white/5 rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyPrompt() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-gray-500">
        <SearchIcon size={28} />
      </div>
      <p className="text-gray-200 font-medium">Найдите что-то интересное</p>
      <p className="text-gray-500 text-sm mt-1">Каналы, группы и люди — всё в одном месте</p>
    </div>
  );
}

function NoResults() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-gray-500">
        <SearchIcon size={28} />
      </div>
      <p className="text-gray-200 font-medium">Ничего не найдено</p>
      <p className="text-gray-500 text-sm mt-1">Попробуйте другой запрос</p>
    </div>
  );
                                    }  
