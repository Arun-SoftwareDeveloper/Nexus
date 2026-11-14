// ========================================================
// Project NEXUS — Service Worker for Web Push Notifications
// ========================================================

self.addEventListener('push', (event) => {
  let data = {
    title: 'Project NEXUS Atelier',
    body: 'An update regarding your tailored orders and luxury bag.',
    deepLink: '/account/notifications',
    badge: '/icon-192.png',
    icon: '/icon-192.png',
  };

  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch (e) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icon-192.png',
    badge: data.badge || '/icon-192.png',
    data: {
      deepLink: data.deepLink || '/cart',
    },
    vibrate: [100, 50, 100],
    actions: [
      { action: 'open', title: 'View Now' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const targetUrl = event.notification.data?.deepLink || '/cart';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
