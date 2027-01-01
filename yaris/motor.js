// Turbo Kızak'nın kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// İki oyuncu aynı pistte yan yana yarışır; y ileri doğru artar, x -130..130.
const YarisMotor = (() => {
  // hiz: saniyede yol, ara: engel sıraları arası, dolu: bir sıradaki en çok engel, buz: direksiyon kayar,
  // kapi: bayraklı kapılar, sis: kısa görüş, cig: arkadan gelen çığ
  const BOLUMLER = [
    { uzun: 7000, hiz: 215, ara: 250, dolu: 2 },
    { uzun: 8000, hiz: 230, ara: 250, dolu: 2, kapi: true },
    { uzun: 8500, hiz: 235, ara: 260, dolu: 2, buz: true },
    { uzun: 9000, hiz: 235, ara: 250, dolu: 3, sis: true },
    { uzun: 10000, hiz: 250, ara: 245, dolu: 3, cig: true },
    { uzun: 11000, hiz: 260, ara: 250, dolu: 3, buz: true, kapi: true, sis: true },
  ];
  const SUTUN = [-104, -52, 0, 52, 104], KENAR = 130, ENGEL = ['agac', 'kaya', 'kardan'], ESYA = ['roket', 'top', 'kalkan'];
  const sec = (d, r) => d[Math.floor(r() * d.length)];

  // Her sırada "guvenli" sütun boştur ve bir önceki sıradan en çok bir sütun uzaktadır: yol hep vardır.
  function pist(b, r) {
    const n = []; let g = 2, kacinci = 0;
    const siralar = [];
    for (let y = 700; y < b.uzun - 300; y += b.ara, kacinci++) {
      const onceki = g;
      g = Math.max(0, Math.min(4, g + Math.floor(r() * 3) - 1));
      siralar.push({ y, g });
      const bos = SUTUN.map((_, i) => i).filter(i => i !== g && i !== onceki);
      const adet = Math.min(bos.length, 1 + Math.floor(r() * b.dolu + Math.min(0.5, y / b.uzun)));
      for (let k = 0; k < adet; k++) n.push({ tur: sec(ENGEL, r), x: SUTUN[bos.splice(Math.floor(r() * bos.length), 1)[0]], y });
      // iki sıra arasında güzel şeyler
      const ay = y + b.ara / 2, ax = SUTUN[g];
      if (kacinci % 5 === 2) n.push({ tur: 'paket', x: sec(SUTUN, r), y: ay, esya: [sec(ESYA, r), sec(ESYA, r)] });
      else if (kacinci % 7 === 4) n.push({ tur: 'hizli', x: ax, y: ay });
      else if (kacinci % 6 === 5) n.push({ tur: 'rampa', x: ax, y: y - 75 });
      else if (b.kapi && kacinci % 3 === 1) n.push({ tur: 'kapi', x: Math.max(-84, Math.min(84, ax)), y: ay });
      else n.push({ tur: 'yildiz', x: ax, y: ay });
    }
    return { nesneler: n.sort((a, c) => a.y - c.y).map(o => ({ ...o, al: [false, false] })), siralar };
  }

  function yeni(no, r = Math.random, usta = false) {
    const b = { ...BOLUMLER[no - 1] };
    if (usta) { b.hiz *= 1.22; b.usta = true; }
    return {
      no, b, ...pist(b, r), z: 0, durum: 'oyun', kazanan: null, toplar: [], olaylar: [],
      k: [0, 1].map(() => ({ x: 0, y: 0, v: 0, vx: 0, hava: 0, yavas: 0, guc: 0, kalkan: 0, korun: 0, esya: null, yildiz: 0, once: false, cig: -500 })),
      botYon: 2,
    };
  }

  function carp(s, i) {
    const k = s.k[i];
    if (k.korun > 0) return;
    if (k.kalkan > 0) { k.kalkan = 0; k.korun = 1; s.olaylar.push({ o: 'kalkanKirildi', kim: i }); return; }
    k.yavas = 0.9; k.v *= 0.25; k.guc = 0; k.korun = 2;
    s.olaylar.push({ o: 'carpma', kim: i });
  }

  function adim(s, dt, girdi) {
    s.z += dt;
    for (const i of [0, 1]) {
      const k = s.k[i], g = girdi[i] || {}, o = s.k[1 - i];
      for (const a of ['hava', 'yavas', 'guc', 'kalkan', 'korun']) k[a] = Math.max(0, k[a] - dt);
      // Geride kalan biraz hızlanır, yarış sonuna kadar heyecanlı kalır
      const lastik = o.y - k.y > 120 ? 1.1 : 1;
      const hedef = s.b.hiz * lastik * (k.guc > 0 ? 1.5 : 1) * (k.yavas > 0 ? 0.35 : 1);
      k.v += (hedef - k.v) * Math.min(1, dt * (k.yavas > 0 ? 6 : 2.5));
      const yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0);
      k.vx += (yon * 235 - k.vx) * Math.min(1, dt * (s.b.buz ? 3.2 : 12));
      k.x += k.vx * dt;
      if (Math.abs(k.x) > KENAR) { k.x = Math.sign(k.x) * KENAR; k.vx = 0; }
      const eski = k.y; k.y += k.v * dt;
      if (g.a && !k.once && k.esya) kullan(s, i);
      k.once = !!g.a;
      for (const n of s.nesneler) {
        if (n.y < eski - 30) continue;
        if (n.y > k.y + 30) break;
        if (n.al[i]) continue;
        const dx = Math.abs(n.x - k.x);
        if (ENGEL.includes(n.tur)) {
          if (k.hava <= 0 && dx < 31 && Math.abs(n.y - k.y) < 22) { n.al[i] = true; carp(s, i); }
        } else if (n.tur === 'kapi') {
          if (eski < n.y && k.y >= n.y) { n.al[i] = true; if (dx < 46) { k.guc = Math.max(k.guc, 0.9); s.olaylar.push({ o: 'kapi', kim: i }); } }
        } else if (dx < 40 && Math.abs(n.y - k.y) < 26 && (n.tur !== 'paket' || !k.esya)) {
          n.al[i] = true;
          if (n.tur === 'yildiz') { k.yildiz++; if (k.yildiz % 5 === 0) { k.guc = Math.max(k.guc, 1.2); s.olaylar.push({ o: 'besYildiz', kim: i }); } else s.olaylar.push({ o: 'yildiz', kim: i }); }
          if (n.tur === 'hizli') { k.guc = Math.max(k.guc, 1.3); s.olaylar.push({ o: 'hizli', kim: i }); }
          if (n.tur === 'rampa') { k.hava = 0.85; s.olaylar.push({ o: 'rampa', kim: i }); }
          if (n.tur === 'paket') { k.esya = n.esya[i]; s.olaylar.push({ o: 'paket', kim: i, esya: k.esya }); }
        }
      }
      // Çığ arkadan gelir; yetişirse iter ve biraz yavaşlatır, sonra geri çekilir
      if (s.b.cig) {
        k.cig = Math.max(k.cig + s.b.hiz * 0.93 * dt, k.y - 520);
        if (k.cig > k.y - 20) { k.cig = k.y - 520; carp(s, i); s.olaylar.push({ o: 'cig', kim: i }); }
      }
    }
    for (const t of s.toplar) {
      t.kalan -= dt;
      if (t.kalan > 0) continue;
      if (Math.abs(s.k[t.kime].x - t.x) < 44 && s.k[t.kime].hava <= 0) carp(s, t.kime);
      else s.olaylar.push({ o: 'kacti', kim: t.kime });
    }
    s.toplar = s.toplar.filter(t => t.kalan > 0);
    const b = s.b.uzun;
    if (s.k[0].y >= b || s.k[1].y >= b) {
      s.kazanan = s.k[0].y >= s.k[1].y ? 0 : 1; s.durum = 'bitti';
      s.olaylar.push({ o: 'bitti', kim: s.kazanan });
    }
  }

  function kullan(s, i) {
    const k = s.k[i], e = k.esya; k.esya = null;
    if (e === 'roket') k.guc = 2;
    if (e === 'kalkan') k.kalkan = 7;
    // Kartopu rakibin o an durduğu yere düşer: kenara kaçarsa kurtulur
    if (e === 'top') s.toplar.push({ kime: 1 - i, x: s.k[1 - i].x, kalan: 1.4 });
    s.olaylar.push({ o: 'kullan', kim: i, esya: e });
  }

  // Bilgisayar boş sütunu izler, arada bir şaşırır
  function bot(s, i) {
    const k = s.k[i], sira = s.siralar.find(q => q.y > k.y + 10), g = {};
    if (!sira) return g;
    if (sira !== s.botSira) { s.botSira = sira; s.botYon = Math.random() < (s.b.usta ? 0.05 : 0.16) ? Math.max(0, Math.min(4, sira.g + (Math.random() < 0.5 ? 1 : -1))) : sira.g; }
    let hedef = SUTUN[s.botYon];
    const top = s.toplar.find(t => t.kime === i);
    if (top && Math.abs(top.x - hedef) < 44) hedef = top.x + (top.x > 0 ? -60 : 60);
    if (hedef - k.x > 9) g.sag = true; else if (hedef - k.x < -9) g.sol = true;
    if (k.esya && Math.floor(s.z * 2) % 3 === 0) g.a = true;
    return g;
  }

  return { BOLUMLER, SUTUN, ENGEL, yeni, adim, bot };
})();
if (typeof module !== 'undefined') module.exports = YarisMotor;
