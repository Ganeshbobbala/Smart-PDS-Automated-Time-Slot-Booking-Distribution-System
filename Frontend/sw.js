const CACHE_NAME = 'ration-v16';
const ASSETS = [
    './',
    './index.html',
    './config.js',
    './customer-login.html',
    './dashboard.html',
    './booking.html',
    './wallet.html',
    './tokens.html',
    './css/style.css',
    './main.js',
    './sky-birds.js',
    './translations.js',
    './qrcode.min.js',
    './charts.js',
    './admin.html',
    './admin-login.html',
    './admin-stock.html',
    './gov.html',
    './gov-login.html',
    './gov-geo-data.js',
    './gov.js',
    './rebook.html',
    './images/smart-pds-logo.png'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache =>
            Promise.allSettled(ASSETS.map(url => cache.add(url)))
        )
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/socket.io/')) return;

    event.respondWith(
        fetch(req)
            .then(response => {
                if (response && response.ok && response.type === 'basic') {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
                }
                return response;
            })
            .catch(() => caches.match(req))
    );
});
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.openWindow('/')
    );
});
