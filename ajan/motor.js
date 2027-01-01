// Ajan: Kaçış Odası kuralları. Oda = nesneler + kapı. Her nesnenin sırayla açılan kilitleri ve içinde eşya ya da ipucu var.
// Şifreler her oyunda yeniden üretilir; gereken bütün ipuçları odada bulunur (testler çözücüyle dener).
const AjanMotor = (() => {
  const ALARM = 5, ODA = 8;
  const sec = (r, d) => d[Math.floor(r() * d.length)];
  const karistir = (r, d) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const arasi = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  // ---------- Şifre türleri: { kilit, notlar } ----------
  // Renkli haneler: her rengin sayısı ayrı bir notta
  function renkli(r, n) {
    const renk = karistir(r, [0, 1, 2, 3, 4]).slice(0, n), sayi = renk.map(() => arasi(r, 1, 9));
    const notlar = karistir(r, renk.map((q, i) => ({ t: 'renk', renk: q, sayi: sayi[i] })));
    return { kilit: { t: 'kod', cevap: sayi.join(''), yuva: renk.map(renk => ({ renk })), gerek: notlar }, notlar };
  }
  // Raftaki kitapları renk renk say
  function sayim(r, n) {
    const renk = karistir(r, [0, 1, 2, 3, 4]), sayi = renk.map(() => arasi(r, 2, 6));
    const kitap = karistir(r, renk.flatMap((q, i) => Array(sayi[i]).fill(q))), not = { t: 'kitap', kitap };
    return { kilit: { t: 'kod', cevap: sayi.slice(0, n).join(''), yuva: renk.slice(0, n).map(renk => ({ renk })), gerek: [not] }, notlar: [not] };
  }
  function saatli(r) {
    const s = arasi(r, 1, 12), d = arasi(r, 1, 11) * 5, iki = x => String(x).padStart(2, '0'), not = { t: 'saat', s, d };
    return { kilit: { t: 'kod', cevap: iki(s) + iki(d), yuva: Array(4).fill({ simge: '🕐' }), gerek: [not] }, notlar: [not] };
  }
  // Sembollerin değerini denklemlerden bul. Her satır yalnızca bir yeni sembol getirir.
  function sembol(r, n) {
    const s = karistir(r, [0, 1, 2, 3, 4]).slice(0, n), d = s.map(() => arasi(r, 1, 9)), satir = [{ a: s[0], im: '+', b: s[0], c: d[0] * 2 }];
    for (let i = 1; i < n; i++) {
      const o = arasi(r, 0, i - 1), im = i > 1 && d[i] * d[o] < 50 && r() < 0.4 ? '×' : d[i] > d[o] && r() < 0.5 ? '−' : '+';
      satir.push({ a: s[i], im, b: s[o], c: im === '+' ? d[i] + d[o] : im === '−' ? d[i] - d[o] : d[i] * d[o] });
    }
    const yari = Math.ceil(n / 2), notlar = [{ t: 'denklem', satir: satir.slice(0, yari) }, { t: 'denklem', satir: satir.slice(yari) }];
    const sira = karistir(r, s.map((_, i) => i));
    return { kilit: { t: 'kod', cevap: sira.map(i => d[i]).join(''), yuva: sira.map(i => ({ sembol: s[i] })), gerek: notlar }, notlar };
  }
  // Sıradaki sayı
  function dizi(r, zor) {
    const k = zor ? arasi(r, 1, 3) : 0, a = arasi(r, 2, 6), b = arasi(r, 3, 8), d = [a];
    for (let i = 0; i < 5; i++) d.push(k === 0 ? d[i] + b : k === 1 ? d[i] * 2 : k === 2 ? d[i] + i + 2 : i ? d[i] + d[i - 1] : a + 1);
    const not = { t: 'dizi', dizi: d.slice(0, 5) }, cevap = String(d[5]);
    return { kilit: { t: 'kod', cevap, yuva: [...cevap].map(() => ({ simge: '❔' })), gerek: [not] }, notlar: [not] };
  }
  // Harfler: A=1, B=2... sonra her sayıya kaydırma eklenir. Harfler bir notta, kaydırma başka notta.
  function harfli(r, n) {
    const k = arasi(r, 2, 4), h = Array.from({ length: n }, () => arasi(r, 1, 9 - k)), notlar = [{ t: 'harf', harf: h.map(x => 'ABCDEFG'[x - 1]).join('') }, { t: 'kaydir', k }];
    return { kilit: { t: 'kod', cevap: h.map(x => x + k).join(''), yuva: Array(n).fill({ simge: '🔤' }), gerek: notlar }, notlar };
  }

  // ---------- Mini bulmacalar ----------
  // Işıklar: düğme kendini ve komşularını değiştirir, hepsi yanınca açılır
  const komsu = (en, boy, i) => { const x = i % en, y = Math.floor(i / en); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < en && b < boy).map(([a, b]) => b * en + a); };
  const isikBas = (k, i) => { for (const j of komsu(k.en, k.boy, i)) k.hal[j] = !k.hal[j]; };
  function isikli(r, en, boy, basis) {
    const k = { t: 'isik', en, boy, hal: Array(en * boy).fill(true) };
    do { k.hal.fill(true); for (const i of karistir(r, k.hal.map((_, i) => i)).slice(0, basis)) isikBas(k, i); } while (isikCoz(k).length < Math.min(2, basis));
    return k;
  }
  // En kısa çözüm: her düğmeye en fazla bir kez basmak yeter
  function isikCoz(k) {
    let iyi = null; const n = k.hal.length;
    for (let m = 0; m < 1 << n; m++) {
      const bas = []; for (let i = 0; i < n; i++) if (m >> i & 1) bas.push(i);
      if (iyi && bas.length >= iyi.length) continue;
      const q = { ...k, hal: [...k.hal] }; bas.forEach(i => isikBas(q, i)); if (q.hal.every(Boolean)) iyi = bas;
    }
    return iyi || [];
  }
  // Lazer: soldan girer, aynalarda döner, alıcıya ulaşmalı. ayna: 0 yok, 1 '/', 2 '\'
  function lazerIz(k) {
    let x = 0, y = k.giris, dx = 1, dy = 0; const iz = [[-1, y]], ugra = [];
    for (let n = 0; n < 200 && x >= 0 && y >= 0 && x < k.en && y < k.boy; n++) {
      iz.push([x, y]); const a = k.ayna[y * k.en + x];
      if (a) { ugra.push(y * k.en + x); [dx, dy] = a === 1 ? [-dy, -dx] : [dy, dx]; }
      x += dx; y += dy;
    }
    iz.push([x, y]); return { iz, son: [x, y], ugra: new Set(ugra) };
  }
  const lazerTamam = k => { const { son } = lazerIz(k); return son[0] === k.hedef[0] && son[1] === k.hedef[1]; };
  function lazerli(r, en, boy, adet, donus) {
    for (;;) {
      const k = { t: 'lazer', en, boy, giris: arasi(r, 0, boy - 1), ayna: Array(en * boy).fill(0) };
      for (const i of karistir(r, k.ayna.map((_, i) => i)).slice(0, adet)) k.ayna[i] = arasi(r, 1, 2);
      const { son, ugra } = lazerIz(k); if (ugra.size < donus || son[0] < 0) continue;
      k.hedef = son;
      const ters = karistir(r, [...ugra]).slice(0, Math.max(2, ugra.size - 1)); for (const i of ters) k.ayna[i] = 3 - k.ayna[i];
      if (!lazerTamam(k) && lazerCoz(k).length >= 2) return k;
    }
  }
  function lazerCoz(k) {
    const yer = k.ayna.map((a, i) => (a ? i : -1)).filter(i => i >= 0); let iyi = null;
    for (let m = 0; m < 1 << yer.length; m++) {
      const cev = yer.filter((_, i) => m >> i & 1); if (iyi && cev.length >= iyi.length) continue;
      const q = { ...k, ayna: [...k.ayna] }; cev.forEach(i => { q.ayna[i] = 3 - q.ayna[i]; }); if (lazerTamam(q)) iyi = cev;
    }
    return iyi || [];
  }

  // ---------- Odalar ----------
  const esya = (...ad) => ({ t: 'esya', esya: ad });
  const E = ad => ({ esya: ad }), N = not => ({ not });
  const ODALAR = [
    r => { const k = renkli(r, 3); return { kapi: [k.kilit], nesne: { poster: ['poster', [], [N(k.notlar[0])]], masa: ['cekmece', [], [E('anahtar')]], dolap: ['dolap', [esya('anahtar')], [N(k.notlar[1])]], bitki: ['bitki', [], [E('fener')]], duvar: ['duvar', [esya('fener')], [N(k.notlar[2])]] } }; },
    r => { const a = sayim(r, 3), b = saatli(r); return { kapi: [esya('kart')], nesne: { kitaplik: ['kitaplik', [], [N(a.notlar[0])]], masa: ['cekmece', [a.kilit], [E('anahtar')]], dolap: ['dolap', [esya('anahtar')], [N(b.notlar[0])]], kasa: ['kasa', [b.kilit], [E('kart')]], bitki: ['bitki', [], []] } }; },
    r => { const a = dizi(r, 0), b = sembol(r, 3); return { kapi: [b.kilit], nesne: { dolap: ['dolap', [], [E('fener')]], ekran: ['bilgisayar', [], [N(a.notlar[0])]], kutu: ['kutu', [a.kilit], [E('pil')]], duvar: ['duvar', [esya('fener', 'pil')], [N(b.notlar[1])]], tahta: ['tahta', [], [N(b.notlar[0])]] } }; },
    r => { const a = renkli(r, 3); return { kapi: [a.kilit, esya('kart')], nesne: { sigorta: ['sigorta', [isikli(r, 5, 1, 3)], [E('tornavida')]], izgara: ['izgara', [esya('tornavida')], [N(a.notlar[0])]], vitrin: ['vitrin', [lazerli(r, 4, 3, 5, 2)], [E('kart')]], tablo: ['tahta', [], [N(a.notlar[1])]], heykel: ['heykel', [], [N(a.notlar[2])]] } }; },
    r => { const a = harfli(r, 3), b = renkli(r, 4), d = dizi(r, 1); return { kapi: [b.kilit], nesne: { gazete: ['poster', [], [N(a.notlar[0])]], radyo: ['radyo', [esya('pil')], [N(d.notlar[0]), N(b.notlar[0])]], valiz: ['kutu', [a.kilit], [E('pil'), N(b.notlar[1])]], koltuk: ['koltuk', [], [N(a.notlar[1])]], dolap: ['dolap', [d.kilit], [N(b.notlar[2]), E('tornavida')]], izgara: ['izgara', [esya('tornavida')], [N(b.notlar[3])]] } }; },
    r => { const a = saatli(r), b = dizi(r, 1), d = renkli(r, 4); return { kapi: [d.kilit, esya('kart')], nesne: { vana: ['sigorta', [isikli(r, 3, 3, 3)], [N(a.notlar[0]), N(d.notlar[0])]], periskop: ['vitrin', [lazerli(r, 5, 4, 6, 3)], [N(b.notlar[0]), N(d.notlar[1])]], sandik: ['kutu', [a.kilit], [E('tornavida'), N(d.notlar[2])]], boru: ['izgara', [esya('tornavida')], [N(d.notlar[3])]], kasa: ['kasa', [b.kilit], [E('kart')]], bitki: ['heykel', [], []] } }; },
    r => { const a = harfli(r, 4), b = sembol(r, 4), d = sayim(r, 4); return { kapi: [b.kilit, esya('kart')], nesne: { kitaplik: ['kitaplik', [], [N(d.notlar[0])]], masa: ['cekmece', [d.kilit], [E('fener')]], sigorta: ['sigorta', [isikli(r, 3, 3, 4)], [E('pil'), N(a.notlar[0])]], duvar: ['duvar', [esya('fener', 'pil')], [N(a.notlar[1]), N(b.notlar[0])]], kasa: ['kasa', [a.kilit], [N(b.notlar[1]), E('anahtar')]], dolap: ['dolap', [esya('anahtar'), lazerli(r, 5, 4, 7, 3)], [E('kart')]] } }; },
    r => { const a = dizi(r, 1), b = saatli(r), d = harfli(r, 4), e = sembol(r, 4); return { kapi: [lazerli(r, 6, 4, 8, 4), e.kilit, esya('kart')], nesne: { ekran: ['bilgisayar', [], [N(a.notlar[0])]], kutu: ['kutu', [a.kilit], [E('fener'), N(d.notlar[0])]], sigorta: ['sigorta', [isikli(r, 3, 3, 5)], [E('pil')]], duvar: ['duvar', [esya('fener', 'pil')], [N(b.notlar[0]), N(e.notlar[0])]], kasa: ['kasa', [b.kilit], [E('tornavida'), N(d.notlar[1])]], izgara: ['izgara', [esya('tornavida')], [E('anahtar')]], dolap: ['dolap', [esya('anahtar'), d.kilit], [E('kart'), N(e.notlar[1])]], bitki: ['bitki', [], []] } }; },
  ];

  function yeni(no, r = Math.random) {
    const o = ODALAR[no - 1](r), nesne = {};
    for (const [id, [tur, kilit, icinde]] of Object.entries(o.nesne)) nesne[id] = { id, tur, kilit, icinde, acik: false };
    nesne.kapi = { id: 'kapi', tur: 'kapi', kilit: o.kapi, icinde: [], acik: false };
    return { no, nesne, canta: [], defter: [], alarm: 0, ipucu: 0, sure: 0, durum: 'oyun' };
  }
  const kilit = n => n.kilit[0] || null;
  function kilitAc(n) { n.kilit.shift(); }
  // Kilidi kalmayan nesneyi açar, içindekileri verir
  function ac(s, n) {
    if (kilit(n) || n.acik || s.durum !== 'oyun') return null;
    n.acik = true;
    for (const q of n.icinde) if (q.esya) s.canta.push(q.esya); else s.defter.push(q.not);
    if (n.id === 'kapi') s.durum = 'kazandi';
    return n.icinde;
  }
  function kodDene(s, n, kod) {
    const k = kilit(n); if (k?.t !== 'kod' || s.durum !== 'oyun') return false;
    if (kod === k.cevap) { kilitAc(n); return true; }
    if (++s.alarm >= ALARM) s.durum = 'yakalandi';
    return false;
  }
  function esyaDene(s, n, e) {
    const k = kilit(n); if (k?.t !== 'esya' || !s.canta.includes(e) || !k.esya.includes(e)) return false;
    k.esya = k.esya.filter(x => x !== e); s.canta = s.canta.filter(x => x !== e);
    if (!k.esya.length) kilitAc(n);
    return true;
  }
  function bas(s, n, i) { // ışık ya da ayna
    const k = kilit(n); if (k?.t === 'isik') { isikBas(k, i); if (k.hal.every(Boolean)) { kilitAc(n); return true; } }
    else if (k?.t === 'lazer' && k.ayna[i]) { k.ayna[i] = 3 - k.ayna[i]; if (lazerTamam(k)) { kilitAc(n); return true; } }
    return false;
  }
  // Şu an yapılabilecek ilk iş
  function siradaki(s) {
    const hepsi = Object.values(s.nesne).filter(n => !n.acik), dolu = n => n.icinde.length || n.id === 'kapi';
    const bul = f => hepsi.find(n => dolu(n) && f(kilit(n)));
    let n;
    if ((n = bul(k => !k))) return { is: 'bak', n };
    if ((n = bul(k => k.t === 'esya' && k.esya.some(e => s.canta.includes(e))))) return { is: 'esya', n, esya: kilit(n).esya.find(e => s.canta.includes(e)) };
    if ((n = bul(k => k.t === 'kod' && k.gerek.every(g => s.defter.includes(g))))) return { is: 'kod', n };
    if ((n = bul(k => k.t === 'isik' || k.t === 'lazer'))) return { is: 'bas', n, i: (kilit(n).t === 'isik' ? isikCoz : lazerCoz)(kilit(n))[0] };
    return null;
  }
  const puan = s => Math.max(200, 1000 - s.alarm * 80 - s.ipucu * 100 - Math.min(300, Math.max(0, Math.floor((s.sure - 60 - s.no * 30) / 10)) * 10));
  const yildiz = s => { const h = s.alarm + s.ipucu; return h <= 1 ? 3 : h <= 3 ? 2 : 1; };
  return { ALARM, ODA, yeni, kilit, ac, kodDene, esyaDene, bas, siradaki, puan, yildiz, lazerIz, isikCoz, lazerCoz };
})();
if (typeof module !== 'undefined') module.exports = AjanMotor;
