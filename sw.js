/* Đồng hồ phụ F30: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu, để trang vẫn mở được trong xe */
const C = 'f30-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  /* trang của mình: hỏi lại máy chủ mỗi lần (bỏ qua bộ nhớ đệm 10 phút của GitHub) để có bản mới ngay */
  const net = u.origin === location.origin ? fetch(r.url, { cache: 'no-cache' }) : fetch(r);
  e.respondWith(
    net.then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || Response.error()))
  );
});
