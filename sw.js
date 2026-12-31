// Tên phiên bản bộ nhớ đệm (Cache) của ứng dụng
const CACHE = "pdf-error-lookup-v4";

// Danh sách các tệp cốt lõi của ứng dụng cần lưu ngoại tuyến
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/pdfParser.js",
  "./js/searchEngine.js",
  "./js/storage.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Thư viện PDF.js từ CDN bên ngoài cần lưu đệm để đọc PDF khi mất mạng
const CDN = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs"
];

// Sự kiện cài đặt Service Worker: Tải và lưu toàn bộ tài nguyên cốt lõi vào Cache
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    await Promise.all(CDN.map(async url => {
      try { const response = await fetch(url, {mode:"cors"}); if (response.ok) await cache.put(url, response); } catch {}
    }));
    await self.skipWaiting();
  })());
});

// Sự kiện kích hoạt: Dọn dẹp các phiên bản bộ nhớ đệm cũ không còn sử dụng
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

// Sự kiện chặn yêu cầu mạng: Ưu tiên lấy dữ liệu từ Cache trước để chạy ngoại tuyến
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith((async () => {
    const cached = await caches.match(req, {ignoreSearch:true});
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response.ok && (new URL(req.url).origin === self.location.origin || CDN.includes(req.url))) {
        const cache = await caches.open(CACHE); cache.put(req, response.clone());
      }
      return response;
    } catch {
      if (req.mode === "navigate") return caches.match("./index.html");
      return new Response("Ngoại tuyến: tài nguyên chưa được lưu trong bộ nhớ đệm.", {status:503});
    }
  })());
});
