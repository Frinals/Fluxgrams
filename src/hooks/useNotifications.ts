import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

// Твой Публичный ключ (VAPID)
const VAPID_PUBLIC_KEY = 'BN2l4AA89N9zNX6zrsx7zFKANDwbTVQkktiZJ4IOquUh-4oDidEgD2LrpIAN_HvuuOkyNza8i76lyEnBtRZrvno';

// Функция для конвертации ключа
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function useNotifications() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const setupPush = async () => {
      // 1. Проверяем поддержку браузером
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push-уведомления не поддерживаются этим браузером');
        return;
      }

      // 2. Запрашиваем разрешение
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }

      if (Notification.permission !== 'granted') {
        console.log('Пользователь запретил уведомления');
        return;
      }

      try {
        // 3. Регистрируем Service Worker (он должен лежать в папке public)
        const registration = await navigator.serviceWorker.register('/Fluxgram/sw.js');
        await navigator.serviceWorker.ready;

        // 4. Подписываемся на Push
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });

        // 5. Сохраняем подписку в базу Supabase
        const { error } = await supabase.from('push_subscriptions').upsert({
          user_id: user.id,
          subscription: subscription.toJSON()
        }, { onConflict: 'user_id' });

        if (error) {
          console.error('Ошибка сохранения подписки:', error);
        } else {
          console.log('Push подписка успешно сохранена!');
        }
      } catch (err) {
        console.error('Ошибка подписки на Push:', err);
      }
    };

    setupPush();
  }, [user]);
}
