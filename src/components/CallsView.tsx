import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { PhoneIcon, PhoneOffIcon, ChevronRightIcon } from '@/components/Icons';
import { motion } from 'framer-motion';

interface CallRecord {
  id: string;
  call_id: string;
  sender_id: string;
  receiver_id: string;
  type: string;
  created_at: string;
  peerProfile?: any; // Профиль собеседника
}

export default function CallsView({ onTestBanner, onCall }: { onTestBanner?: () => void, onCall?: (peer: any) => void }) {
  const { user } = useAuth();
  const [history, setHistory] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchHistory = async () => {
      setLoading(true);
      try {
        // 1. Берем последние 50 сигналов типа 'offer' (начало звонка)
        const { data: signals, error } = await supabase
          .from('call_signals')
          .select('*')
          .eq('type', 'offer')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) throw error;

        if (signals && signals.length > 0) {
          // 2. Вытаскиваем ID всех собеседников
          const peerIds = Array.from(new Set(signals.map(s => 
            s.sender_id === user.id ? s.receiver_id : s.sender_id
          )));

          // 3. Загружаем их профили
          const { data: profiles } = await supabase
            .from('profiles')
            .select('*')
            .in('id', peerIds);

          // 4. Склеиваем данные
          const fullHistory = signals.map(signal => {
            const peerId = signal.sender_id === user.id ? signal.receiver_id : signal.sender_id;
            const profile = profiles?.find(p => p.id === peerId);
            return { ...signal, peerProfile: profile };
          });

          setHistory(fullHistory);
        } else {
          setHistory([]);
        }
      } catch (err) {
        console.error('Ошибка загрузки истории звонков:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();

    // Подписка на новые звонки в реальном времени (чтобы история обновлялась сама)
    const channel = supabase.channel('calls_history')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_signals' }, (payload) => {
        if (payload.new.type === 'offer' && (payload.new.sender_id === user.id || payload.new.receiver_id === user.id)) {
          fetchHistory();
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    
    if (isToday) {
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--app-bg)' }}>
      
      {/* Шапка */}
      <div className="p-4 pt-6 flex justify-between items-center sticky top-0 bg-[var(--app-bg)]/90 backdrop-blur-xl z-20">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--app-text)' }}>Звонки</h2>
        {onTestBanner && (
          <button 
            onClick={onTestBanner} 
            className="px-3 py-1.5 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold active:scale-95 transition-transform"
          >
            Тест баннера
          </button>
        )}
      </div>

      {/* Список звонков */}
      <div className="flex-1 overflow-y-auto px-2 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full opacity-50">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p style={{ color: 'var(--app-text-muted)' }}>Загрузка истории...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-50">
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <PhoneOffIcon size={48} style={{ color: 'var(--app-text-muted)' }} />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--app-text)' }}>История звонков пуста</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--app-text-muted)' }}>Здесь появятся ваши входящие и исходящие звонки</p>
          </div>
        ) : (
          <div className="space-y-1">
            {history.map((call, index) => {
              const isOutgoing = call.sender_id === user?.id;
              const peer = call.peerProfile;
              
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={call.id} 
                  className="flex items-center gap-3 p-3 rounded-2xl active:bg-white/5 transition-colors cursor-pointer"
                  onClick={() => peer && onCall && onCall(peer)}
                >
                  {/* Аватарка */}
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                    {peer?.avatar_url ? (
                      <img src={peer.avatar_url} className="w-full h-full object-cover" />
                    ) : (
                      peer?.display_name?.[0]?.toUpperCase() || 'U'
                    )}
                  </div>

                  {/* Информация о звонке */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-[15px] truncate" style={{ color: 'var(--app-text)' }}>
                        {peer?.display_name || 'Пользователь'}
                      </h3>
                      {/* Иконка направления звонка (исходящий/входящий) */}
                      <span className={`flex-shrink-0 ${isOutgoing ? 'text-green-500' : 'text-blue-500'}`}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isOutgoing ? 'rotate(45deg)' : 'rotate(-135deg)' }}>
                          <line x1="7" y1="17" x2="17" y2="7"></line>
                          <polyline points="7 7 17 7 17 17"></polyline>
                        </svg>
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--app-text-muted)' }}>
                      {isOutgoing ? 'Исходящий' : 'Входящий'} • {formatDate(call.created_at)}
                    </p>
                  </div>

                  {/* Кнопка перезвонить */}
                  <div className="text-blue-500 p-2 rounded-full hover:bg-blue-500/10 active:scale-90 transition-all">
                    <PhoneIcon size={20} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
