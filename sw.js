/* Service worker LAPKERMA UMB.
   Menyimpan kerangka aplikasi agar terpasang dan terbuka cepat.
   Panggilan ke server data (Google Apps Script) tidak pernah disimpan, supaya data selalu terbaru.
   Naikkan nomor VERSI setiap kali berkas web diperbarui. */
const VERSI = 'lapkerma-v2';
const KERANGKA = ['./', 'index.html', 'style.css', 'app-1.js', 'app-2.js', 'app-3.js', 'logo.png', 'favicon.png',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(KERANGKA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lapkerma-') && n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;   // data dan font tidak disentuh
  // Jaringan dulu agar pembaruan langsung terlihat, simpanan sebagai cadangan saat luring.
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok) { const salin = res.clone(); caches.open(VERSI).then(c => c.put(r, salin)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
