// العلوم - الصف الثالث: يعمل بدون إنترنت
const CACHE = "science3-v13";
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./amiri-quran.woff2"];

self.addEventListener("install", e => {
  // نحفظ كل ملف على حدة، حتى لا يفشل الحفظ كله إذا نقص ملف واحد
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // فتح التطبيق: نعرض الصفحة المحفوظة دائمًا، حتى لو أضاف المتصفح أو تطبيق APK شيئًا إلى الرابط
  if (req.mode === "navigate") {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match("./index.html") || await c.match("./");
      const net = fetch(req).then(r => { if (r && r.ok) c.put("./index.html", r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()); return r; }).catch(() => hit || new Response("", { status: 504 }));
    return hit || net;
  }));
});
