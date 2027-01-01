// Dedektif: Kayıp Dosya kuralları. Her dava karışık kurulur ama tek bir suçluya çıkar (bütün olasılıklar denenerek denetlenir).
// Kural: suçlu yalan söyler, ötekiler doğru söyler. Son davalarda suçlunun bir de yalancı yardımcısı vardır.
const DosyaMotor = (() => {
  const HAK = 2, IPUCU = 3;
  // n: şüpheli, kanit: olay yerindeki ipucu sayısı, tur: kullanılabilecek kanıt türleri, kalan: kanıttan sonra kalan en az/en çok şüpheli
  const BOLUMLER = [
    { n: 5, kanit: 3, tur: ['sac', 'el', 'ayak', 'yemek'], kalan: [1, 1] },
    { n: 4, kanit: 1, tur: ['sac', 'el', 'yemek'], kalan: [2, 3], soz: ['degil', 'ikisi'] },
    { n: 6, kanit: 2, tur: ['sac', 'ayak', 'boy', 'yemek'], kalan: [2, 3], soz: ['degil', 'ikisi', 'ozellik'] },
    { n: 6, kanit: 2, tur: ['saat', 'el', 'boy'], kalan: [3, 4], soz: ['degil', 'ikisi', 'ozellik'] },
    { n: 7, kanit: 3, tur: ['saat', 'boy', 'sac', 'ayak', 'el'], kalan: [3, 4], soz: ['degil', 'ozellik', 'yalan', 'dogru'] },
    { n: 8, kanit: 3, tur: ['saat', 'boy', 'el', 'yemek'], kalan: [3, 5], soz: ['ikisi', 'ozellik', 'yalan', 'dogru'] },
    { n: 6, kanit: 2, tur: ['saat', 'boy', 'sac', 'el'], kalan: [3, 4], soz: ['degil', 'ikisi', 'ozellik', 'yalan'], yardimci: true },
    { n: 8, kanit: 3, tur: ['saat', 'boy', 'sac', 'el', 'yemek'], kalan: [3, 5], soz: ['degil', 'ikisi', 'ozellik', 'yalan', 'dogru'], yardimci: true },
  ];
  // Bir kanıt bu kişiye uyuyor mu?
  const uyar = (k, p) => ({ sac: () => p.sac === k.v, el: () => p.el === k.v, ayak: () => p.ayak === k.v, yemek: () => p.yemek === k.v, boy: () => p.boy >= k.v, saat: () => !(k.v > p.yok[0] && k.v < p.yok[1]) }[k.t]());
  // Bir söz, suçlu c ve yalancılar y iken doğru mu?
  function dogruMu(z, c, y, kisi) {
    switch (z.t) {
      case 'degil': return c !== z.x;
      case 'ikisi': return c === z.x || c === z.y;
      case 'ozellik': return (kisi[c][z.k] === z.v) === z.evet;
      case 'yalan': return y.includes(z.x);
      case 'dogru': return !y.includes(z.x);
    }
  }
  // Kanıtlara ve sözlere uyan bütün suçlular
  function olasi(d, { kanit = true, soz = true } = {}) {
    const r = [];
    for (let c = 0; c < d.kisi.length; c++) {
      if (kanit && !d.kanit.every(k => uyar(k, d.kisi[c]))) continue;
      const gruplar = d.yardimci ? d.kisi.map((_, h) => h).filter(h => h !== c).map(h => [c, h]) : [[c]];
      if (!soz || gruplar.some(y => d.kisi.every((p, i) => !p.soz || dogruMu(p.soz, c, y, d.kisi) === !y.includes(i)))) r.push(c);
    }
    return r;
  }

  function dene(no, r) {
    const b = BOLUMLER[no - 1], ras = n => Math.floor(r() * n), kar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ras(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const ad = kar([0, 1, 2, 3, 4, 5, 6, 7]), ten = kar([0, 1, 2, 3, 0, 1, 2, 3]), bicim = kar([0, 1, 2, 3, 0, 1, 2, 3]);
    const kisi = Array.from({ length: b.n }, (_, i) => { const a = 14 * 60 + ras(5) * 30; return { ad: ad[i], ten: ten[i], bicim: bicim[i], sac: ras(4), el: ras(5) < 2 ? 'sol' : 'sag', ayak: 35 + ras(4), yemek: ras(4), boy: 138 + ras(9) * 3, yok: [a, a + 60 + ras(3) * 30] }; });
    const suclu = ras(b.n), yardimci = b.yardimci ? (suclu + 1 + ras(b.n - 1)) % b.n : null, yalanci = b.yardimci ? [suclu, yardimci] : [suclu], S = kisi[suclu];
    const kanit = kar(b.tur).slice(0, b.kanit).map(t => ({ t, v: t === 'boy' ? 135 + 5 * (1 + ras(5)) : t === 'saat' ? 14 * 60 + 15 + ras(8) * 30 : S[t] }));
    const d = { no, kisi, suclu, yardimci, kanit };
    if (!kanit.every(k => uyar(k, S) && kisi.some(p => !uyar(k, p)))) return null;
    const kalan = olasi(d, { soz: false }).length; if (kalan < b.kalan[0] || kalan > b.kalan[1]) return null;
    if (!b.soz) return kanit.every((_, i) => olasi({ ...d, kanit: kanit.filter((__, j) => j !== i) }, { soz: false }).length > 1) ? d : null;
    for (let i = 0; i < b.n; i++) {
      const oteki = kar(kisi.map((_, j) => j).filter(j => j !== i)); let z = null;
      for (let q = 0; q < 30 && !z; q++) {
        const t = b.soz[ras(b.soz.length)], k = ['sac', 'el', 'yemek'][ras(3)], x = oteki[ras(oteki.length)], y = oteki[ras(oteki.length)];
        const a = t === 'ozellik' ? { t, k, v: kisi[ras(b.n)][k], evet: r() < 0.5 } : t === 'ikisi' ? { t, x, y } : { t, x };
        if (t === 'ikisi' && x === y || t === 'ozellik' && kanit.some(e => e.t === k)) continue;     // kanıtı tekrarlayan söz boştur
        if (dogruMu(a, suclu, yalanci, kisi) === !yalanci.includes(i) && !kisi.some(p => p.soz && JSON.stringify(p.soz) === JSON.stringify(a))) z = a;
      }
      if (!z) return null; kisi[i].soz = z;
    }
    if (olasi(d).length !== 1 || olasi(d, { kanit: false }).length < 2) return null;
    return d;
  }
  function yeni(no, r = Math.random) {
    let d; do d = dene(no, r); while (!d);
    return { ...d, bulunan: [], soruldu: d.kisi.map(p => !p.soz), isaret: d.kisi.map(() => false), hak: HAK, yanlis: 0, ipucu: 0, sure: 0, durum: 'oyun' };
  }
  function bul(s, i) { if (s.bulunan.includes(i)) return false; s.bulunan.push(i); return true; }
  const hazir = s => s.bulunan.length === s.kanit.length && s.soruldu.every(Boolean);
  function sucla(s, i) { if (s.durum !== 'oyun' || !hazir(s)) return null; if (i === s.suclu) { s.durum = 'kazandi'; return true; } s.yanlis++; s.hak--; s.isaret[i] = true; if (s.hak <= 0) s.durum = 'kapandi'; return false; }
  // Sıradaki düşünme adımı: cevabı değil, nereye bakılacağını söyler
  function yardim(s) {
    const e = s.kanit.findIndex((_, i) => !s.bulunan.includes(i)); if (e >= 0) return { is: 'ara', i: e };
    const q = s.soruldu.indexOf(false); if (q >= 0) return { is: 'sor', i: q };
    const k = s.kanit.findIndex(k => s.kisi.some((p, i) => !s.isaret[i] && !uyar(k, p))); if (k >= 0) return { is: 'kanit', i: k };
    const v = olasi(s, { soz: false }).find(i => i !== s.suclu && !s.isaret[i]); return v === undefined ? { is: 'sucla' } : { is: 'varsay', i: v };
  }
  const puan = s => Math.max(200, 1000 - s.yanlis * 300 - s.ipucu * 100 - Math.min(150, Math.floor(s.sure / 20) * 5));
  const yildiz = s => (s.yanlis ? 1 : s.ipucu > 1 ? 2 : 3);
  return { HAK, IPUCU, BOLUMLER, yeni, uyar, dogruMu, olasi, bul, hazir, sucla, yardim, puan, yildiz };
})();
if (typeof module !== 'undefined') module.exports = DosyaMotor;
