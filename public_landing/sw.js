// שינינו את השם ל-v2. בכל עדכון גרסה בעתיד - שנה את המספר הזה (v3, v4...)
const CACHE_NAME = 'louly-v2';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  // הכרח את ה-Service Worker החדש לקחת פיקוד מיד
  self.skipWaiting(); 
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// הוספנו את האירוע הזה: הוא מוחק גרסאות ישנות (כמו v1) כדי שלא יתקעו בזיכרון
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // אסטרטגיה חדשה: עבור קבצי HTML, נסה רשת קודם. עבור השאר - קאש.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request);
      })
    );
  } else {
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          return response || fetch(event.request);
        })
    );
  }
});