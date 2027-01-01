// İnternetsiz oynama. Önce internete bakar (hep en yeni oyun), ulaşamazsa ya da çok yavaşsa saklanan kopyayı açar.
// SURUM ve DOSYALAR yayinla.js tarafından doldurulur.
const SURUM = 'b5f6279122', DOSYALAR = ["agac.html","agac/bolumler.js","agac/cizim.js","agac/motor.js","agac/oyun.js","ajan.html","ajan/motor.js","ajan/oyun.js","ajan/stil.css","cati.html","cati/motor.js","cati/oyun.js","cip.html","cip/motor.js","cip/oyun.js","cip/sesler.js","cip/stil.css","ciz.html","ciz/kelimeler.js","ciz/motor.js","ciz/oyun.js","dosya.html","dosya/motor.js","dosya/oyun.js","dosya/stil.css","fabrika.html","fabrika/motor.js","fabrika/oyun.js","gece.html","gece/motor.js","gece/oyun.js","index.html","karakterler.html","kartopu.html","kartopu/motor.js","kartopu/oyun.js","labirent.html","labirent/bolumler.js","labirent/motor.js","labirent/oyun.js","ortak/birlikte.css","ortak/birlikte.js","ortak/dil.js","ortak/dunya.js","ortak/esit.js","ortak/karakterler.js","ortak/logo.js","ortak/mevsim.js","ortak/ortak.js","ortak/oyun.css","ortak/pano.js","ortak/profil.js","ortak/simge-180.png","ortak/simge-192.png","ortak/simge-512.png","ortak/simge-kesim.png","ortak/simge.svg","ortak/stil.css","ortak/tek.css","ortak/tek.js","ortak/uygulama.js","ortak/uzak.js","ritim.html","ritim/motor.js","ritim/oyun.js","ritim/stil.css","sifre.html","sifre/motor.js","sifre/oyun.js","site.webmanifest","uzay.html","uzay/motor.js","uzay/oyun.js","uzay/stil.css","yaris.html","yaris/motor.js","yaris/oyun.js"];
const KUTU = 'levelandplay-' + SURUM, BEKLE = 4000;
// /yaris.html ile /yaris aynı sayfadır (sunucu .html'yi kaldırıp yönlendirir)
const anahtar = url => { const u = new URL(url, self.location); return u.origin + (u.pathname === '/' ? '/index' : u.pathname.replace(/\.html$/, '')); };
// Yönlendirilmiş cevap sayfa açarken kullanılamaz; temiz bir kopyası saklanır
const temiz = async r => r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r;

self.addEventListener('install', e => e.waitUntil((async () => {
  const kutu = await caches.open(KUTU);
  await Promise.all(DOSYALAR.map(async d => {
    const r = await fetch('/' + d, { cache: 'no-cache' });
    if (!r.ok) throw new Error(d + ' ' + r.status);
    await kutu.put(anahtar('/' + d), await temiz(r));
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const ad of await caches.keys()) if (ad.startsWith('levelandplay-') && ad !== KUTU) await caches.delete(ad);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // skor sunucusuna karışmaz
  e.respondWith((async () => {
    const internet = fetch(e.request).then(async r => {
      if (r.ok && !r.redirected) { const kopya = r.clone(); e.waitUntil(caches.open(KUTU).then(k => k.put(anahtar(url), kopya))); }
      return r;
    });
    internet.catch(() => {});
    const sakli = await caches.match(anahtar(url));
    if (!sakli) return internet;
    const gec = new Promise(c => setTimeout(() => c(sakli), BEKLE));
    return Promise.race([internet.catch(() => sakli), gec]);
  })());
});
