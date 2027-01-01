// Çip Ekibi kuralları (ekransız, sessiz). 6 robot, her çip bir kez takılır. Robotun ritmi A ya da B olabilir.
const CipMotor = (() => {
  const AILE = ['davul', 'bas', 'ezgi', 'sinyal', 'ses'], ROBOT = 6, HAK = 4, IPUCU = 2;
  // İlk 20 çip aile aile dörder, sonradan eklenen 10 çip ikişer. Numaralar değişmez: kayıtlı şarkılar onları kullanır.
  const aileNo = c => (c < 20 ? c >> 2 : (c - 20) >> 1), aile = c => AILE[aileNo(c)];
  const kacinci = c => (c < 20 ? c % 4 : 4 + c % 2);                  // ailesinin kaçıncı çipi (0-5)
  const CIP = ['kik', 'alkis', 'zil', 'tom', 'derin', 'zipzip', 'robobas', 'kaydirak', 'piyano', 'arp', 'flut', 'gitar', 'lazer', 'balon', 'ruzgar', 'radar', 'uu', 'aa', 'hey', 'dumda',
    'can', 'tuzluk', 'kurbaga', 'tuba', 'keman', 'ksilofon', 'siren', 'plak', 'miyav', 'bipbop'].map((id, no) => ({ id, no, aile: aile(no) }));
  // n çiplik raf, aileler yan yana
  const rafYap = n => [...Array(20).keys(), 20, 22, 24, 26, 28, 21, 23, 25, 27, 29].slice(0, n).sort((a, b) => aileNo(a) - aileNo(b) || a - b);
  // cip: raftaki çipler, ritim: A/B açık mı, tur: [tür, sayı, renkler gizli mi]
  const BOLUM = [
    { cip: rafYap(20), tur: [['istek', 2], ['dinle', 2], ['istek', 3]] },
    { cip: rafYap(20), tur: [['istek', 3], ['dinle', 2], ['dinle', 3]] },
    { cip: rafYap(22), tur: [['istek', 4], ['dinle', 3], ['istek', 4]] },
    { cip: rafYap(24), ritim: true, tur: [['istek', 4], ['dinle', 2], ['dinle', 3]] },
    { cip: rafYap(25), ritim: true, tur: [['istek', 5], ['dinle', 3], ['dinle', 4]] },
    { cip: rafYap(27), ritim: true, tur: [['istek', 5], ['dinle', 4], ['istek', 6]] },
    { cip: rafYap(30), ritim: true, tur: [['dinle', 4], ['istek', 6], ['dinle', 4]] },
    { cip: rafYap(30), ritim: true, tur: [['istek', 6], ['dinle', 4, true], ['dinle', 5]] },
  ];
  // Serbest sahnedeki gizli şovlar: bu çipler birlikte çalınca açılır
  const GIZLI = [[0, 2, 4, 11], [3, 7, 13, 19], [10, 14, 15, 16], [1, 6, 12, 18], [20, 22, 24, 28], [25, 26, 27, 29]];

  const bos = () => Array.from({ length: ROBOT }, () => null);
  const karis = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const say = (rb, f) => rb.filter(q => q && f(q)).length;
  const komsu = (rb, a, b) => rb.some((q, i) => q && aile(q.c) === a && [rb[i - 1], rb[i + 1]].some(k => k && aile(k.c) === b));

  function uyar(k, rb) {
    switch (k.t) {
      case 'adet': return say(rb, () => true) === k.n;
      case 'aile': return say(rb, q => aile(q.c) === k.a) === k.n;
      case 'yer': return !!rb[k.i] && aile(rb[k.i].c) === k.a;
      case 'bos': return !rb[k.i];
      case 'yan': return komsu(rb, k.a, k.b);
      case 'uzak': return say(rb, q => aile(q.c) === k.a) > 0 && say(rb, q => aile(q.c) === k.b) > 0 && !komsu(rb, k.a, k.b);
      case 'ritim': return say(rb, q => q.b === 1) === k.n;
    }
    return false;
  }
  // Önce bir çözüm kurulur, istekler ondan çıkarılır: her görev çözülebilir
  function istekYap(b, n, r) {
    const adet = Math.min(b.cip.length, n <= 2 ? 3 : n <= 4 ? 4 : 5), coz = bos(), yer = karis([0, 1, 2, 3, 4, 5], r).slice(0, adet);
    karis(b.cip, r).slice(0, adet).forEach((c, i) => { coz[yer[i]] = { c, b: b.ritim && r() < 0.5 ? 1 : 0 }; });
    const raf = AILE.filter(a => b.cip.some(c => aile(c) === a)), var_ = raf.filter(a => say(coz, q => aile(q.c) === a)), aday = [];
    for (const a of raf) { const m = say(coz, q => aile(q.c) === a); if (m !== 1 || n <= 3) aday.push({ t: 'aile', a, n: m }); }
    if (n > 2) for (const i of [0, 5]) if (coz[i]) aday.push({ t: 'yer', i, a: aile(coz[i].c) });
    if (n > 3) {
      for (const i of [1, 2, 3, 4]) aday.push(coz[i] ? { t: 'yer', i, a: aile(coz[i].c) } : { t: 'bos', i });
      for (const a of var_) for (const c of var_) if (a < c) aday.push({ t: komsu(coz, a, c) ? 'yan' : 'uzak', a, b: c });
    }
    const kural = [{ t: 'adet', n: adet }], tur = {};
    if (b.ritim) kural.push({ t: 'ritim', n: say(coz, q => q.b === 1) });
    for (const k of karis(aday, r)) { if (kural.length >= n) break; if ((tur[k.t] = (tur[k.t] || 0) + 1) <= 2) kural.push(k); }
    return { tur: 'istek', kural, coz };
  }
  function dinleYap(b, k, gizli, r) {
    // Birbirine karışmasın: bir aileden en çok iki çip
    const sec = [], n = {}; for (const c of karis(b.cip, r)) if (sec.length < k && (n[aile(c)] || 0) < (k > 3 ? 2 : 1)) { n[aile(c)] = (n[aile(c)] || 0) + 1; sec.push({ c, b: b.ritim && r() < 0.5 ? 1 : 0 }); }
    return { tur: 'dinle', hedef: sec, gizli: !!gizli, hak: HAK };
  }
  function yeni(no, r = Math.random) {
    const b = no ? BOLUM[no - 1] : { cip: rafYap(30), ritim: true, tur: [] };
    const s = { no, b, r, robot: bos(), tur: -1, hata: 0, ipucu: IPUCU, sure: 0, durum: 'oyun', sonuc: null };
    if (no) turGec(s);
    return s;
  }
  function turGec(s) {
    s.tur++; s.sonuc = null;
    if (s.tur >= s.b.tur.length) { s.durum = 'kazandi'; return; }
    const [t, n, g] = s.b.tur[s.tur]; s.robot = bos(); s.durum = 'oyun';
    s.gorev = t === 'istek' ? istekYap(s.b, n, s.r) : dinleYap(s.b, n, g, s.r);
  }
  const takili = (s, c) => s.robot.findIndex(q => q && q.c === c);
  function tak(s, i, c) {
    if (s.durum !== 'oyun' || !s.b.cip.includes(c) || takili(s, c) >= 0 || !(i >= 0 && i < ROBOT)) return false;
    s.robot[i] = { c, b: 0 }; s.sonuc = null; return true;
  }
  function cikar(s, i) { if (s.durum !== 'oyun' || !s.robot[i]) return false; s.robot[i] = null; s.sonuc = null; return true; }
  function degis(s, i, j) { if (s.durum !== 'oyun' || i === j || !s.robot[i]) return false; [s.robot[i], s.robot[j]] = [s.robot[j], s.robot[i]]; s.sonuc = null; return true; }
  function ritim(s, i) { if (s.durum !== 'oyun' || !s.b.ritim || !s.robot[i]) return false; s.robot[i].b ^= 1; s.sonuc = null; return true; }
  const istekTamam = s => s.gorev.tur === 'istek' && s.gorev.kural.every(k => uyar(k, s.robot));
  // dinle: her robot için 'tam' | 'ritim' (çip doğru, ritim değil) | 'yok'
  function kontrol(s) {
    const g = s.gorev; if (s.durum !== 'oyun' || g.tur !== 'dinle') return null;
    const n = say(s.robot, () => true); if (n !== g.hedef.length) return { eksik: g.hedef.length - n };
    s.sonuc = s.robot.map(q => { if (!q) return null; const h = g.hedef.find(x => x.c === q.c); return !h ? 'yok' : h.b === q.b ? 'tam' : 'ritim'; });
    const dogru = s.sonuc.filter(q => q === 'tam').length, tamam = dogru === g.hedef.length;
    if (!tamam) { s.hata++; if (--g.hak <= 0) s.durum = 'bitti'; }
    return { dogru, tamam };
  }
  // { c, b, i } : bu çipi (istekte bu robota) tak
  function ipucuVer(s) {
    if (s.durum !== 'oyun' || s.ipucu <= 0) return null;
    const g = s.gorev, liste = g.tur === 'dinle' ? g.hedef : g.coz.map((q, i) => q && { ...q, i }).filter(Boolean);
    const e = liste.find(h => (g.tur === 'dinle' ? !s.robot.some(q => q && q.c === h.c && q.b === h.b) : !(s.robot[h.i] && s.robot[h.i].c === h.c && s.robot[h.i].b === h.b)));
    if (!e) return null; s.ipucu--; return e;
  }
  const ceza = s => s.hata + (IPUCU - s.ipucu);
  const yildiz = s => (ceza(s) <= 1 ? 3 : ceza(s) <= 4 ? 2 : 1);
  const puan = s => Math.max(200, Math.round(1000 - s.hata * 60 - (IPUCU - s.ipucu) * 80 - Math.min(200, Math.max(0, s.sure - 180) / 2)));
  const gizliBul = rb => GIZLI.findIndex(g => g.every(c => rb.some(q => q && q.c === c)));
  return { AILE, CIP, BOLUM, GIZLI, ROBOT, HAK, IPUCU, aile, kacinci, bos, uyar, yeni, turGec, takili, tak, cikar, degis, ritim, istekTamam, kontrol, ipucuVer, yildiz, puan, gizliBul };
})();
if (typeof module !== 'undefined') module.exports = CipMotor;
