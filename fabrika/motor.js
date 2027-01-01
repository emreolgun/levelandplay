// Hızlı Paket'nın kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// Kutular bantta soldan sağa gider. Görev 0 oyuncağı koyar (1. durak), görev 1 kâğıdı sarar (2. durak).
// Siparişin dediği doğru düğme: dogru(s, kutu, 'oyuncak' | 'kagit').
const FabrikaMotor = (() => {
  // cesit: kaç seçenek, gizli: sipariş duraktan önce kapanır, kural: iki kâğıt ya da oyuncak yer değiştirir (kaç kutuda bir değişir),
  // yaramaz: kutuyu kaçırmaya çalışır, hizlan: bölüm boyunca hızlanma, serbest: kaç kutuda bir sihirli kutu gelir (ne konursa doğru)
  const BOLUMLER = [
    { hedef: 8, hiz: 52, ara: 215, cesit: 3, serbest: 3 },
    { hedef: 10, hiz: 58, ara: 205, cesit: 4, hizlan: 0.15, serbest: 3 },
    { hedef: 10, hiz: 56, ara: 210, cesit: 3, gizli: true, serbest: 3 },
    { hedef: 10, hiz: 58, ara: 205, cesit: 4, kural: 99, serbest: 3 },
    { hedef: 12, hiz: 60, ara: 205, cesit: 4, yaramaz: 4, hizlan: 0.15, serbest: 3 },
    { hedef: 12, hiz: 60, ara: 205, cesit: 4, gizli: true, kural: 99, serbest: 3 },
    { hedef: 14, hiz: 64, ara: 200, cesit: 4, kural: 5, yaramaz: 5, serbest: 3 },
    { hedef: 16, hiz: 66, ara: 200, cesit: 4, gizli: true, kural: 5, yaramaz: 5, hizlan: 0.2, serbest: 3 },
  ];
  const CAN = 4, D1 = [150, 295], D2 = [365, 510], SON = 590, KAPAN = 135, YARDIM = 5;
  const SIRA = { oyuncak: D1, kagit: D2 };

  function yeni(no, r = Math.random, usta = false) {
    const b = { ...BOLUMLER[no - 1] };
    if (usta) { b.hiz *= 1.25; b.hedef += 4; }
    const s = { no, b, r, z: 0, can: CAN, teslim: 0, hata: 0, seri: 0, enSeri: 0, puan: 0, kutular: [], sayac: 0, kilit: [0, 0], once: [{}, {}], kural: null, yaramaz: null, durum: 'oyun', kazandi: false, yildiz: 0, olaylar: [] };
    if (b.kural) kuralDegis(s);
    kutuEkle(s); return s;
  }
  // Kural: iki seçenek yer değiştirir. Örnek: kırmızı isteyene mavi sarılır, mavi isteyene kırmızı.
  function kuralDegis(s) {
    const tur = s.kural?.tur === 'kagit' ? 'oyuncak' : 'kagit', n = s.b.cesit, a = Math.floor(s.r() * n), c = (a + 1 + Math.floor(s.r() * (n - 1))) % n;
    s.kural = { tur, a, c }; s.olaylar.push({ o: 'kural' });
  }
  function kutuEkle(s) {
    s.sayac++;
    const n = s.b.cesit, istek = { oyuncak: Math.floor(s.r() * n), kagit: Math.floor(s.r() * n) };
    // Kural olan bölümlerde kutuların yarısı kurala takılsın
    if (s.b.kural && s.r() < 0.4) istek[s.kural.tur] = s.r() < 0.5 ? s.kural.a : s.kural.c;
    s.kutular.push({ no: s.sayac, x: -40, ...{ istek }, oyuncak: null, kagit: null, kural: s.kural, altin: s.sayac % 6 === 0, serbest: !!s.b.serbest && s.sayac % 6 === s.b.serbest });
  }
  // Kutu banda girdiğindeki kural geçerlidir, yoldaki kutunun cevabı sonradan değişmez
  function dogru(s, k, tur) {
    const i = k.istek[tur], q = k.kural;
    return q && q.tur === tur ? (i === q.a ? q.c : i === q.c ? q.a : i) : i;
  }
  const duraktaki = (s, tur) => s.kutular.find(k => k.x >= SIRA[tur][0] && k.x <= SIRA[tur][1] && k[tur] === null);

  function hata(s, o, x) { s.can--; s.hata++; s.seri = 0; s.olaylar.push({ o, x }); if (s.can <= 0) s.durum = 'bitti'; }

  function adim(s, dt, girdi) {
    s.z += dt;
    const y = s.yaramaz;
    for (const i of [0, 1]) {
      const g = girdi[i] || {}, tur = i ? 'kagit' : 'oyuncak';
      s.kilit[i] = Math.max(0, s.kilit[i] - dt);
      for (let n = 0; n < s.b.cesit; n++) if (g['b' + n] && !s.once[i]['b' + n] && s.kilit[i] <= 0 && !y) {
        const k = duraktaki(s, tur);
        if (!k) continue;
        if (k.serbest || dogru(s, k, tur) === n) { k[tur] = n; s.olaylar.push({ o: tur, x: k.x }); }
        else { s.kilit[i] = 0.7; s.seri = 0; s.olaylar.push({ o: 'yanlis', x: k.x, kim: i }); }
      }
      if (y && g.a && !s.once[i].a) { y.basti[i] = s.z; s.olaylar.push({ o: 'bas', kim: i }); }
      s.once[i] = { ...g };
    }
    if (y) {
      // İki oyuncu da 0,6 saniye içinde basarsa kaçar. Bu sırada bant durur.
      y.kalan -= dt;
      if (Math.abs(y.basti[0] - y.basti[1]) < 0.6) { s.yaramaz = null; s.olaylar.push({ o: 'kovuldu', x: y.x }); }
      else if (y.kalan <= 0) { s.kutular = s.kutular.filter(k => k.no !== y.kutu); s.yaramaz = null; hata(s, 'calindi', y.x); }
      return;
    }
    const v = s.b.hiz * (1 + (s.b.hizlan || 0) * Math.min(1, s.teslim / s.b.hedef));
    for (const k of s.kutular) k.x += v * dt;
    const son = s.kutular.at(-1);
    if (!son || son.x >= s.b.ara - 40) {
      if (s.b.kural && s.sayac && s.sayac % s.b.kural === 0) kuralDegis(s);
      kutuEkle(s);
    }
    for (const k of s.kutular) {
      if (s.b.yaramaz && !k.gorundu && k.no % s.b.yaramaz === 0 && k.x > 325) { k.gorundu = true; s.yaramaz = { kutu: k.no, x: k.x, kalan: YARDIM, basti: [-9, -5] }; s.olaylar.push({ o: 'yaramaz', x: k.x }); }
      if (k.x < SON) continue;
      k.cikti = true;
      if (k.oyuncak !== null && k.kagit !== null) {
        s.teslim++; s.seri++; s.enSeri = Math.max(s.enSeri, s.seri); s.puan += (k.altin ? 2 : 1) * 10 * Math.min(3, 1 + Math.floor(s.seri / 4));
        s.olaylar.push({ o: 'teslim', x: k.x, altin: k.altin, serbest: k.serbest });
      } else hata(s, 'eksik', k.x);
    }
    s.kutular = s.kutular.filter(k => !k.cikti);
    if (s.durum === 'oyun' && s.teslim >= s.b.hedef) {
      s.durum = 'bitti'; s.kazandi = true;
      s.yildiz = 1 + (s.hata <= 1 ? 1 : 0) + (s.enSeri >= Math.ceil(s.b.hedef * 0.7) ? 1 : 0);
      s.olaylar.push({ o: 'bitti', x: 320 });
    }
  }
  return { BOLUMLER, CAN, D1, D2, SON, KAPAN, YARDIM, yeni, adim, dogru, duraktaki };
})();
if (typeof module !== 'undefined') module.exports = FabrikaMotor;
