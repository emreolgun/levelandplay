// Şifre Kırıcı'nin kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// Şifre ve tahmin: resim numaralarından oluşan dizi, ör. [0, 3, 1].
const SifreMotor = (() => {
  // yer: şifredeki resim sayısı, cesit: kaç resimden seçilir, tekrar: aynı resim iki kez olabilir mi
  // bilgi: 'yer' her resmin altında işaret, 'sayi' yalnızca kaç tane doğru olduğu
  // kar: her satırda bir işaret karla kapanır, mirilti: yetinin uykusunda söylediği başlangıç ipucu sayısı
  // yildiz: 3 ve 2 yıldız için en çok kaç deneme
  const BOLUMLER = [
    { ad: 'Küçük Paket', yer: 3, cesit: 5, bilgi: 'yer', mirilti: 1, hak: 5, yildiz: [3, 4] },
    { ad: 'Fiyonklu Kutu', yer: 4, cesit: 5, bilgi: 'yer', mirilti: 1, hak: 6, yildiz: [3, 5] },
    { ad: 'Büyük Paket', yer: 4, cesit: 7, bilgi: 'yer', mirilti: 1, hak: 6, yildiz: [4, 5] },
    { ad: 'İkizler', yer: 4, cesit: 6, tekrar: true, bilgi: 'yer', hak: 6, yildiz: [4, 5] },
    { ad: 'Karlı Kilit', yer: 4, cesit: 7, bilgi: 'yer', kar: true, mirilti: 1, hak: 7, yildiz: [4, 6] },
    { ad: 'Sayan Kilit', yer: 3, cesit: 5, bilgi: 'sayi', hak: 7, yildiz: [4, 6] },
    { ad: 'Uykuda Konuşan', yer: 4, cesit: 6, bilgi: 'sayi', mirilti: 2, hak: 8, yildiz: [5, 7] },
    { ad: 'Uzun Şifre', yer: 5, cesit: 7, tekrar: true, bilgi: 'yer', kar: true, mirilti: 1, hak: 8, yildiz: [5, 7] },
    { ad: 'Sessiz Kilit', yer: 4, cesit: 6, bilgi: 'sayi', hak: 9, yildiz: [5, 7] },
    { ad: 'Dev Hediye', yer: 4, cesit: 7, tekrar: true, bilgi: 'sayi', mirilti: 1, hak: 9, yildiz: [5, 7] },
  ];

  const sec = (dizi, r) => dizi[Math.floor(r() * dizi.length)];

  function sifreUret(b, r = Math.random) {
    for (;;) {
      const s = Array.from({ length: b.yer }, () => Math.floor(r() * b.cesit)), farkli = new Set(s).size;
      // Tekrarlı bölümlerde en az iki farklı resim olsun, hepsi aynı çıkmasın
      if (b.tekrar ? farkli > 1 : farkli === b.yer) return s;
    }
  }

  // Her resim için: 'y' yeri doğru, 'v' var ama başka yerde, 'n' yok.
  // Resim şifrede bir kez varsa ve iki kez denendiyse yalnızca biri işaretlenir.
  function isaretle(sifre, tahmin) {
    const sonuc = tahmin.map((t, i) => (t === sifre[i] ? 'y' : 'n'));
    const kalan = sifre.filter((_, i) => sonuc[i] !== 'y');
    tahmin.forEach((t, i) => {
      const k = kalan.indexOf(t);
      if (sonuc[i] === 'n' && k >= 0) { sonuc[i] = 'v'; kalan.splice(k, 1); }
    });
    return sonuc;
  }
  const say = isaret => ({ y: isaret.filter(q => q === 'y').length, v: isaret.filter(q => q === 'v').length });

  function yeni(b, r = Math.random, sifre = sifreUret(b, r)) {
    const o = { b, sifre, satirlar: [], bilgiler: [], durum: 'oyun' };
    for (let i = 0; i < (b.mirilti || 0); i++) { const q = ipucu(o, r); if (q) o.bilgiler.push(q); }
    return o;
  }

  const gecerli = (b, t) => t.length === b.yer && t.every(q => Number.isInteger(q) && q >= 0 && q < b.cesit) && (b.tekrar || new Set(t).size === b.yer);

  function dene(o, tahmin, r = Math.random) {
    if (o.durum !== 'oyun' || !gecerli(o.b, tahmin)) return null;
    const isaret = isaretle(o.sifre, tahmin), bitti = isaret.every(q => q === 'y');
    const satir = { tahmin: [...tahmin], isaret, kar: o.b.kar && !bitti ? Math.floor(r() * o.b.yer) : -1 };
    o.satirlar.push(satir);
    if (bitti) o.durum = 'kazandi'; else if (o.satirlar.length >= o.b.hak) o.durum = 'bitti';
    return satir;
  }

  // ---------- Bilgiler (ipuçları ve yetinin mırıltısı) ----------
  function dogruMu(q, s) {
    switch (q.t) {
      case 'yok': return !s.includes(q.a);
      case 'var': return s.includes(q.a);
      case 'once': return s.includes(q.a) && s.includes(q.b) && s.lastIndexOf(q.a) < s.indexOf(q.b);
      case 'ikiz': return (new Set(s).size < s.length) === q.evet;
    }
  }

  // Oyuncunun gördüklerine göre hâlâ mümkün olan şifreler
  function adaylar(o) {
    const { b } = o, liste = [];
    const uyar = s => o.bilgiler.every(q => dogruMu(q, s)) && o.satirlar.every(k => {
      const m = isaretle(s, k.tahmin);
      if (b.bilgi === 'sayi') { const x = say(m), y = say(k.isaret); return x.y === y.y && x.v === y.v; }
      return m.every((q, i) => i === k.kar || q === k.isaret[i]);
    });
    (function gez(s) {
      if (s.length === b.yer) { if ((!b.tekrar || new Set(s).size > 1) && uyar(s)) liste.push(s); return; }
      for (let i = 0; i < b.cesit; i++) if (b.tekrar || !s.includes(i)) gez([...s, i]);
    })([]);
    return liste;
  }

  // Doğru ve yeni bir bilgi seçer: cevabı söylemez, ihtimalleri yarıya yakın azaltır.
  // Söyleyecek yeni bir şey kalmadıysa null.
  function ipucu(o, r = Math.random) {
    const { b, sifre } = o, hepsi = [];
    for (let a = 0; a < b.cesit; a++) {
      hepsi.push({ t: 'yok', a }, { t: 'var', a });
      for (let k = 0; k < b.cesit; k++) if (k !== a) hepsi.push({ t: 'once', a, b: k });
    }
    if (b.tekrar) hepsi.push({ t: 'ikiz', evet: true }, { t: 'ikiz', evet: false });
    const liste = adaylar(o);
    const yeniler = hepsi.filter(q => dogruMu(q, sifre))
      .map(q => ({ q, oran: liste.filter(s => dogruMu(q, s)).length / liste.length }))
      .filter(x => x.oran < 1).sort((x, y) => Math.abs(x.oran - 0.5) - Math.abs(y.oran - 0.5));
    return yeniler.length ? sec(yeniler.slice(0, 3), r).q : null;
  }

  const yildiz = (b, deneme) => (deneme <= b.yildiz[0] ? 3 : deneme <= b.yildiz[1] ? 2 : 1);

  return { BOLUMLER, sifreUret, isaretle, say, yeni, gecerli, dene, dogruMu, adaylar, ipucu, yildiz };
})();
if (typeof module !== 'undefined') module.exports = SifreMotor;
