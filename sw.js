// Guarda la app en el teléfono para que abra sin señal.
var CACHE = 'recorridas-v3';
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'upload-93a5dba87780732d.png', 'upload-f49221115924fad6.png', 'upload-73d579c65779d87d.png'];
// El visor de PDF pesa casi 2 MB: si con señal floja no baja, la app se instala igual y el visor queda para después.
var VISOR = ['pdf.min.mjs', 'pdf.worker.min.mjs'];
function frescos(l) { return l.map(function (u) { return new Request(u, { cache: 'reload' }); }); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(frescos(ARCHIVOS)).then(function () { return c.addAll(frescos(VISOR)).catch(function () {}); }); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Primero lo guardado (abre al instante y sin señal), y por detrás baja la versión nueva si hay señal.
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (guardado) {
      var red = fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(function () { return guardado; });
      if (req.mode === 'navigate' && guardado) { return Promise.race([red, new Promise(function (ok) { setTimeout(function () { ok(guardado); }, 2500); })]).then(function (res) { return (res && res.ok) ? res : guardado; }); } return guardado || red;
    });
  }));
});
