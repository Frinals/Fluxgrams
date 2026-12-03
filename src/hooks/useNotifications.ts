import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function useNotifications() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    
    // Запрашиваем разрешение на уведомления
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const channel = supabase.channel('global_notify')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload) => {
        // Если сообщение не от нас и есть разрешение
        if (payload.new.sender_id !== user.id && Notification.permission === 'granted') {
          const { data } = await supabase.from('profiles').select('display_name').eq('id', payload.new.sender_id).single();
          const name = data?.display_name || 'Пользователь';
          
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(reg => {
              reg.showNotification(`Сообщение от ${name}`, { 
                body: payload.new.content || 'Медиафайл', 
                icon: '/Fluxgram/vite.svg' 
              } as any);
            });
          } else {
            new Notification(`Сообщение от ${name}`, { body: payload.new.content, icon: '/Fluxgram/vite.svg' });
          }
        }
      }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);
}
