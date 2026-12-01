import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function useNotifications() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // 1. Запрашиваем разрешение на уведомления
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // 2. Создаём канал для прослушивания новых сообщений
    const messageChannel = supabase
      .channel('global_notifications_messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          // Игнорируем свои собственные сообщения
          if (payload.new.sender_id === user.id) return;

          // Получаем имя отправителя
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name')
            .eq('id', payload.new.sender_id)
            .single();

          const senderName = profile?.display_name || 'Пользователь';
          const messageText = payload.new.content || 'Медиафайл';

          // 3. Показываем уведомление
          if (Notification.permission === 'granted') {
            if ('serviceWorker' in navigator) {
              // Используем Service Worker для фоновых уведомлений
              navigator.serviceWorker.ready.then((registration) => {
                registration.showNotification(`Сообщение от ${senderName}`, {
                  body: messageText,
                  icon: '/Fluxgram/vite.svg',
                  badge: '/Fluxgram/vite.svg',
                  tag: 'message', // Группируем уведомления
                  vibrate: [200, 100, 200], // Вибрация (если поддерживается)
                } as any);
              });
            } else {
              // Если Service Worker не поддерживается, показываем обычное уведомление
              new Notification(`Сообщение от ${senderName}`, {
                body: messageText,
                icon: '/Fluxgram/vite.svg',
              });
            }
          }
        }
      )
      .subscribe((status) => {
        // Логируем статус подписки для отладки
        console.log('Notification channel status:', status);
      });

    // Очистка при размонтировании
    return () => {
      supabase.removeChannel(messageChannel);
    };
  }, [user]);
}
