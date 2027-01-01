// Çizim Kapışması'in kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// oyuncu: { ad, zor }   zor: büyüklere göre kelimeler
const CizMotor = (() => {
  const EN_AZ = 2, EN_COK = 8;
  const SURELER = [90, 80, 70, 60];          // her tur biraz kısalır
  // Sürprizler: ilk tur sihirli kalem (kolaylaştırır), ikinci tur yumuşak, sonrası zor. Bir turda herkese aynısı gelir, böylece adil olur.
  const SURPRIZ = { ilk: 'sihir', yumusak: ['renk', 'dev'], zor: ['cizgi', 'kaybol', 'ayna'] };
  const sec = (dizi, r) => dizi[Math.floor(r() * dizi.length)];
  function karistir(dizi, r) {
    const d = [...dizi];
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }

  // Boş adlara genel ad verir, aynı adları numaralar
  function adlariDuzelt(oyuncular, genel) {
    const var_ = new Set();
    return oyuncular.map((o, i) => {
      const kok = o.ad || `${genel} ${i + 1}`;
      let ad = kok;
      for (let n = 2; var_.has(ad.toLocaleLowerCase('tr')); n++) ad = `${kok} ${n}`;
      var_.add(ad.toLocaleLowerCase('tr'));
      return { ad, zor: !!o.zor };
    });
  }

  function yeni(oyuncular, tur, r = Math.random) {
    const zorlar = karistir(SURPRIZ.zor, r);
    const surprizler = Array.from({ length: tur }, (_, i) => (i === 0 ? SURPRIZ.ilk : i === 1 ? sec(SURPRIZ.yumusak, r) : zorlar[(i - 2) % zorlar.length]));
    return {
      oyuncular: oyuncular.map(o => ({ ...o, puan: 0 })), tur, surprizler, sira: 0, resimler: [],
      takim: oyuncular.length === 2,         // iki kişiyle yarış olmaz: birlikte puan toplarlar
    };
  }
  const bitti = o => o.sira >= o.tur * o.oyuncular.length;
  const turNo = o => Math.floor(o.sira / o.oyuncular.length);
  const cizen = o => o.sira % o.oyuncular.length;
  const sure = o => SURELER[Math.min(turNo(o), SURELER.length - 1)];
  const surpriz = o => o.surprizler[turNo(o)];

  // Son çıkanlar en sona kalır: havuzun en az yarısı her zaman seçilebilir
  function adaylar(havuz, son) {
    const taze = havuz.filter(k => !son.includes(k));
    const eski = son.filter(k => havuz.includes(k));
    return taze.concat(eski.slice(0, Math.max(0, Math.ceil(havuz.length / 2) - taze.length)));
  }
  // Üç kelime: ikisi kendi seviyesinden (2 puan), biri bir üst seviyeden (3 puan)
  function kelimeSec(kelimeler, zor, son = [], r = Math.random) {
    const [alt, ust] = zor ? ['orta', 'zor'] : ['kolay', 'orta'];
    const al = (ad, n, puan) => karistir(adaylar(kelimeler[ad], son), r).slice(0, n).map(kelime => ({ kelime, puan }));
    return [...al(alt, 2, 2), ...al(ust, 1, 3)];
  }

  // Hangi harfin hangi saniyede açılacağı. Kelimenin en çok üçte biri açılır.
  function harfPlani(yazi, toplam, r = Math.random) {
    const yerler = [...yazi].map((h, i) => (h === ' ' ? -1 : i)).filter(i => i >= 0);
    const n = Math.min(3, Math.max(1, Math.floor(yerler.length / 3)));
    return karistir(yerler, r).slice(0, n).map((yer, i) => ({ yer, an: toplam * (0.4 + 0.45 * i / n) }));
  }
  const harfler = (yazi, plan, gecen) => [...yazi].map((h, i) => (h === ' ' ? ' ' : plan.some(p => p.yer === i && gecen >= p.an) ? h : '_'));
  // Uzaktan oynarken tahmin harf kutularıyla yapılır: kelimenin harfleri ve birkaç yanlış harf, karışık
  function kutular(kelime, alfabe, r = Math.random) {
    const h = [...kelime].filter(x => x !== ' '), fazla = karistir([...alfabe].filter(x => !h.includes(x)), r).slice(0, Math.max(2, Math.min(4, 16 - h.length)));
    return karistir([...h, ...fazla], r);
  }
  // Açılan harfler yerinde durur, seçilen kutular kalan boşluklara sırayla girer. Hepsi doluysa tam: true
  function tahmin(kelime, acik, secilen) {
    let i = 0;
    const d = [...kelime].map((h, n) => (h === ' ' ? ' ' : acik[n] !== '_' ? h : secilen[i++] ?? '_')), tam = !d.includes('_');
    return { d, tam, dogru: tam && d.join('') === kelime };
  }
  const hizli = (plan, gecen) => gecen < plan[0].an;

  // bilen: oyuncu numarası ya da -1 (kimse bilemedi). Bilen de çizen de aynı puanı alır.
  function sonucla(o, { bilen, puan, hizli: h, ...resim }) {
    const c = cizen(o), kazanc = bilen < 0 ? 0 : puan + (h ? 1 : 0);
    if (bilen === c || bilen >= o.oyuncular.length) throw Error('bilen çizen olamaz');
    if (bilen >= 0) { o.oyuncular[c].puan += kazanc; o.oyuncular[bilen].puan += kazanc; }
    o.resimler.push({ ...resim, cizen: c, bilen, kazanc });
    o.sira++;
    return kazanc;
  }

  // Aynı puandakiler aynı sırada
  function siralama(o) {
    const s = [...o.oyuncular].sort((a, b) => b.puan - a.puan);
    return s.map(q => ({ ...q, yer: s.findIndex(p => p.puan === q.puan) + 1 }));
  }
  const takimPuan = o => o.resimler.reduce((a, q) => a + q.kazanc, 0);
  function takimYildiz(o) {
    const oran = takimPuan(o) / (o.tur * o.oyuncular.length * 4);
    return oran >= 0.65 ? 3 : oran >= 0.35 ? 2 : 1;
  }

  return { EN_AZ, EN_COK, SURPRIZ, adlariDuzelt, yeni, bitti, turNo, cizen, sure, surpriz, kelimeSec, harfPlani, harfler, kutular, tahmin, hizli, sonucla, siralama, takimPuan, takimYildiz };
})();
if (typeof module !== 'undefined') module.exports = CizMotor;
