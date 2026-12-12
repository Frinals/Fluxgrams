self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  
  // Защита: пробуем прочитать JSON, если не получается - берем как текст
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'Fluxgram', body: event.data ? event.data.text() : 'Новое сообщение' };
  }

  const title = data.title || 'Fluxgram';
  const options = {
    body: data.body || 'Новое уведомление',
    icon: '/Fluxgram/vite.svg',
    badge: '/Fluxgram/vite.svg', // Иконка для шторки
    vibrate: [200, 100, 200], // Вибрация при получении
    data: { url: '/Fluxgram/' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // Если вкладка уже открыта, переключаемся на нее
      for (let i = 0; i < clientList.length; i++) {
        if (clientList[i].url.includes('/Fluxgram/') && 'focus' in clientList[i]) {
          return clientList[i].focus();
        }
      }
      // Если вкладки нет, открываем новую
      if (clients.openWindow) {
        return clients.openWindow('/Fluxgram/');
      }
    })
  );
});
