// اسم الكاش
const CACHE_NAME = 'liquid-calculator-v1.0';

// الملفات التي سيتم تخزينها للعمل أوفلاين
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700&display=swap',
  'https://img.icons8.com/color/96/calculator--v1.png',
  'https://img.icons8.com/color/192/calculator--v1.png'
];

// ========== تثبيت Service Worker ==========
self.addEventListener('install', event => {
  console.log('🔧 Service Worker: التثبيت...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📦 Service Worker: تخزين الملفات للعمل أوفلاين');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('✅ Service Worker: تم التثبيت بنجاح');
        return self.skipWaiting();
      })
  );
});

// ========== تفعيل Service Worker ==========
self.addEventListener('activate', event => {
  console.log('⚡ Service Worker: التفعيل...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log(`🗑️ Service Worker: حذف الكاش القديم: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Service Worker: تم التفعيل');
      return self.clients.claim();
    })
  );
});

// ========== اعتراض الطلبات ==========
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // إذا وجدت في الكاش، أرجعها
        if (response) {
          console.log(`📨 Service Worker: إرجاع من الكاش: ${event.request.url}`);
          return response;
        }
        
        // إذا لم توجد، أحملها من الشبكة
        console.log(`🌐 Service Worker: تحميل من الشبكة: ${event.request.url}`);
        return fetch(event.request)
          .then(networkResponse => {
            // تخزين الاستجابات الجديدة في الكاش
            return caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, networkResponse.clone());
                return networkResponse;
              });
          })
          .catch(() => {
            // إذا فشل التحميل، أرجع صفحة أوفلاين
            if (event.request.destination === 'document') {
              return caches.match('./index.html');
            }
            return new Response('التطبيق يعمل في وضع أوفلاين', {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
          });
      })
  );
});

console.log('🚀 Service Worker: جاهز للعمل أوفلاين');