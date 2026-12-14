/* 极简离线壳：页面走网络优先，静态资源走缓存优先 */
var C = 'cc-v4';
var ASSETS = ['./', 'index.html', 'assets/app.css', 'assets/polish.css', 'assets/liquid.css', 'assets/app.js', 'assets/games-data.js', 'manifest.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var cp = r.clone(); caches.open(C).then(function (c) { c.put('index.html', cp); });
      return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) {
      if (r && r.status === 200 && r.type === 'basic') {
        var cp = r.clone(); caches.open(C).then(function (c) { c.put(req, cp); });
      }
      return r;
    });
  }));
});
