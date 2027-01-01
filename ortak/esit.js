// İki cihazda aynı oyun. Kuran cihaz oyunu yürütür ve değişenleri yollar; konuk yalnızca bastığı tuşları yollar.
// Konuk beklemeden kendi ekranında da ilerler; kuranın durumu gelince onu alır, yoldaki kendi adımlarını üstüne yeniden oynar.
// Ekranla ve ağla ilgisi yok, testleri esit.test.js içinde.
const Esit = (() => {
  const SIK = 5, GERI = 45, ADIM = 1 / 60;      // saniyede 12 paket; en çok 0,75 saniye geriden yetişir
  const metin = v => JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 1000) / 1000 : x));
  const kodla = g => Object.keys(g).filter(k => g[k]).sort().join(',');
  const coz = b => Object.fromEntries(String(b).split(',').filter(k => /^[a-z0-9]{1,4}$/.test(k)).map(k => [k, true]));

  function kurucu(s) {
    let once = {}, kuyruk = [], g = {}, kare = 0, n = 0, olay = [];
    return {
      girdi(m) { if (kuyruk.length < 120 && Number.isInteger(m.n)) kuyruk.push(m); },
      // Konuğun bu adımdaki tuşları. Çok kısa dokunuş da en az bir adım sürer
      al() { const m = kuyruk.shift(); if (m) { kare = m.n; g = coz(m.b); } else kare++; return g; },
      olaylar(l) { olay.push(...l); },
      bastan() { once = {}; },
      // Değişen parçalar; zamanı gelmediyse null
      paket(benim, hemen) {
        if (n++ % SIK && !hemen) return null;
        const f = {};
        for (const k in s) {
          if (k === 'olaylar' || typeof s[k] === 'function') continue;
          const t = metin(s[k]);
          if (t !== undefined && once[k] !== t) { once[k] = t; f[k] = JSON.parse(t); }
        }
        const m = { t: 'd', k: kare, g: kodla(benim), f, o: olay }; olay = [];
        return m;
      },
    };
  }

  // ilk: aynı bölümün boş durumu (hangi parçaların olabileceğini de belirler), rol: konuğun oynadığı sıra
  function konuk(M, ilk, rol) {
    let temel = null, s = ilk, kare = 0, gecmis = [], oteki = {}, son = null, bek = 0;
    const ilerle = g => { if (s.durum !== 'oyun') return; const l = []; l[rol] = g; l[1 - rol] = oteki; M.adim(s, ADIM, l); s.olaylar.length = 0; };
    return {
      get s() { return s; },
      // Bir adım ilerler; yollanacak tuş iletisi varsa onu döner
      adim(g) {
        kare++; gecmis.push([kare, g]); if (gecmis.length > GERI) gecmis.shift();
        if (temel) ilerle(g);
        const b = kodla(g);
        if (b === son && ++bek < 30) return null;
        son = b; bek = 0; return { t: 'g', n: kare, b };
      },
      // Kuranın paketi; oynatılacak olayları döner
      al(m) {
        temel = temel || {};
        for (const k in m.f) if (Object.hasOwn(ilk, k) && typeof ilk[k] !== 'function') temel[k] = m.f[k];
        oteki = coz(m.g);
        s = { ...ilk, ...JSON.parse(JSON.stringify(temel)), olaylar: [] };
        for (const [n, g] of gecmis) if (n > m.k) ilerle(g);
        return Array.isArray(m.o) ? m.o : [];
      },
      // Tahminsiz, kuranın gördüğü durum
      kesin() { return { ...ilk, ...JSON.parse(JSON.stringify(temel || {})), olaylar: [] }; },
    };
  }
  return { ADIM, kurucu, konuk, kodla, coz };
})();
if (typeof module !== 'undefined') module.exports = Esit;
