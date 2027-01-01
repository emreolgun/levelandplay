// Neon Ritim kuralları: 3 şeritli yol, zaman vuruş (beat) ile ölçülür. Her şey vuruşa denk gelir.
// Nesneler: elmas (topla), duvar (şerit değiştir), cit (zıpla), uzun (basılı yok, peş peşe elmas), guc (iki kat puan)
const RitimMotor = (() => {
  // hiz: dakikadaki vuruş, boy: ölçü sayısı (4 vuruş), sik: engel sıklığı, yarim: yarım vuruşlarda elmas,
  // yagmur: parçanın ortasında 8 vuruş boyunca duvar yok, her şeritte elmas var
  const BOLUMLER = [
    { hiz: 92, boy: 14, sik: 0.3, cit: 0, yarim: 0, gam: 0, yagmur: true }, { hiz: 100, boy: 16, sik: 0.38, cit: 0.35, yarim: 0, gam: 1, yagmur: true },
    { hiz: 106, boy: 18, sik: 0.45, cit: 0.35, yarim: 0.2, gam: 2, yagmur: true }, { hiz: 112, boy: 18, sik: 0.5, cit: 0.4, yarim: 0.3, gam: 3, cift: 0.3, yagmur: true },
    { hiz: 118, boy: 20, sik: 0.55, cit: 0.4, yarim: 0.35, gam: 0, cift: 0.45, yagmur: true }, { hiz: 124, boy: 22, sik: 0.6, cit: 0.45, yarim: 0.4, gam: 1, cift: 0.55, yagmur: true },
    { hiz: 130, boy: 24, sik: 0.66, cit: 0.45, yarim: 0.5, gam: 2, cift: 0.65, yagmur: true }, { hiz: 138, boy: 26, sik: 0.72, cit: 0.5, yarim: 0.55, gam: 3, cift: 0.75, yagmur: true },
  ];
  const GIRIS = 8, KAYMA = 0.13, UCUS = 0.5, CAN = 5;      // KAYMA saniye, UCUS saniye (zıplama)

  // Yol bir "doğru yol" çizilerek kurulur: elmaslar o yolda, engeller öteki şeritlerde. Böylece hep geçilebilir.
  function yeni(no, r = Math.random) {
    const b = BOLUMLER[no - 1], nesne = [], son = GIRIS + b.boy * 4; let serit = 1, sabit = 0; const yagmur = b.yagmur ? GIRIS + Math.floor(b.boy / 2) * 4 : 1e9;
    for (let v = GIRIS; v < son; v++) {
      const olcu = (v - GIRIS) % 4, yagar = v >= yagmur && v < yagmur + 8, nefes = yagar || (v - GIRIS) % 32 >= 28;     // her 8 ölçüde bir nefes
      let yeniSerit = serit;
      if (sabit <= 0 && r() < 0.45 + no * 0.04) { yeniSerit = serit === 1 ? (r() < 0.5 ? 0 : 2) : 1; sabit = no < 3 ? 2 : 1; } else sabit--;
      const degisti = yeniSerit !== serit;
      const atla = !nefes && !degisti && olcu % 2 === 0 && r() < b.cit * 0.5 && !nesne.some(q => q.tur === 'cit' && v - q.v < 2);
      if (atla) { nesne.push({ tur: 'cit', s: yeniSerit, v }); nesne.push({ tur: 'elmas', s: yeniSerit, v, hava: true }); }
      else if (v % 16 === 15 && !nefes) nesne.push({ tur: 'guc', s: yeniSerit, v });
      else nesne.push({ tur: 'elmas', s: yeniSerit, v });
      if (!degisti && !atla && !nefes && r() < b.yarim) nesne.push({ tur: 'elmas', s: yeniSerit, v: v - 0.5 });
      if (!nefes && r() < b.sik) {
        const bos = [0, 1, 2].filter(s => s !== yeniSerit && !(degisti && s === serit)); // ayrıldığı şeride hemen duvar koyma
        if (bos.length) { const s = bos[Math.floor(r() * bos.length)]; nesne.push({ tur: 'duvar', s, v }); if (b.cift && bos.length > 1 && r() < b.cift) nesne.push({ tur: 'duvar', s: bos.find(x => x !== s), v }); }
      }
      if (yagar) for (const s of [0, 1, 2]) if (s !== yeniSerit) nesne.push({ tur: 'elmas', s, v, bonus: true });
      serit = yeniSerit;
    }
    nesne.sort((a, c) => a.v - c.v);
    return { no, b, nesne, son: son + 3, vurus: 0, serit: 1, x: 1, hava: 0, can: CAN, kombo: 0, enKombo: 0, puanHam: 0, toplam: nesne.filter(q => q.tur === 'elmas' && !q.bonus).length, yagmur, alinan: 0, guc: 0, korun: 0, olaylar: [], durum: 'oyun' };
  }
  const carpan = s => Math.min(4, 1 + Math.floor(s.kombo / 10)) * (s.guc > 0 ? 2 : 1);

  function kay(s, yon) { const y = Math.max(0, Math.min(2, s.serit + yon)); if (y !== s.serit) { s.serit = y; s.olaylar.push({ o: 'kay' }); return true; } return false; }
  function zipla(s) { if (s.hava > 0.08) { s.bekleyen = 0.14; return; } s.hava = UCUS; s.olaylar.push({ o: 'zipla' }); }

  // vurus: müziğin şu anki vuruşu; dt saniye
  function adim(s, vurus, dt) {
    if (s.durum !== 'oyun') return;
    const sn = 60 / s.b.hiz;
    s.vurus = vurus; s.korun = Math.max(0, s.korun - dt); s.guc = Math.max(0, s.guc - dt); s.hava = Math.max(0, s.hava - dt);
    if (s.bekleyen > 0) { s.bekleyen -= dt; if (!s.hava) { s.bekleyen = 0; zipla(s); } }
    s.x += Math.max(-dt / KAYMA, Math.min(dt / KAYMA, s.serit - s.x));
    if (vurus >= s.yagmur - 2) { s.yagmur = 1e9; s.olaylar.push({ o: 'yagmur' }); }
    const yerde = s.hava <= 0.04 || s.hava >= UCUS - 0.04;
    for (const q of s.nesne) {
      if (q.bitti) continue;
      const f = (q.v - vurus) * sn;                        // saniye olarak uzaklık
      if (f > 0.14) break;
      const ust = Math.abs(s.x - q.s) < 0.5;
      if (q.tur === 'elmas' || q.tur === 'guc') {
        if (ust && f < (q.hava ? 0.03 : 0.09)) {
          q.bitti = q.alindi = true; s.kombo++; s.enKombo = Math.max(s.enKombo, s.kombo);
          if (q.tur === 'guc') { s.guc = 8; s.olaylar.push({ o: 'guc', s: q.s }); } else { if (!q.bonus) s.alinan++; s.puanHam += 10 * carpan(s); s.olaylar.push({ o: 'elmas', s: q.s, v: q.v }); }
        } else if (f < -0.14) { q.bitti = true; if (q.tur === 'elmas' && !q.hava && !q.bonus) s.kombo = Math.floor(s.kombo / 2); }
      } else if (f < 0.03) {
        if (f < -0.07) { q.bitti = true; continue; }
        if (Math.abs(s.x - q.s) < 0.42 && s.korun <= 0 && (q.tur === 'duvar' || yerde)) {
          q.bitti = true; s.can--; s.kombo = 0; s.korun = 1.2; s.olaylar.push({ o: 'carp', s: q.s });
          if (s.can <= 0) { s.durum = 'bitti'; return; }
        }
      }
    }
    // 25 kombo bir can geri verir
    if (s.kombo >= 25 && Math.floor(s.kombo / 25) > (s.odul || 0)) { s.odul = Math.floor(s.kombo / 25); if (s.can < CAN) { s.can++; s.olaylar.push({ o: 'can' }); } }
    if (s.kombo < 25) s.odul = 0;
    if (vurus >= s.son) s.durum = 'kazandi';
  }
  const oran = s => s.alinan / s.toplam;
  const yildiz = s => (oran(s) >= 0.9 ? 3 : oran(s) >= 0.65 ? 2 : 1);
  const puan = s => Math.round(200 + oran(s) * 500 + Math.min(1, s.enKombo / (s.toplam * 0.8)) * 200 + s.can * 20);

  // Doğru yolu oynayan bot (testler için)
  function bot(s) {
    const sn = 60 / s.b.hiz, q = s.nesne.find(q => !q.bitti && !q.bonus && (q.tur === 'elmas' || q.tur === 'guc') && (q.v - s.vurus) * sn > -0.05);
    if (q && q.s !== s.serit && !s.nesne.some(d => d.tur === 'duvar' && !d.bitti && d.s === q.s && (d.v - s.vurus) * sn < 0.16 && (d.v - s.vurus) * sn > -0.08)) kay(s, Math.sign(q.s - s.serit));
    if (s.nesne.some(d => d.tur === 'cit' && !d.bitti && d.s === s.serit && (d.v - s.vurus) * sn < 0.24 && d.v > s.vurus)) { if (!s.hava) zipla(s); }
  }
  return { BOLUMLER, GIRIS, UCUS, CAN, yeni, adim, kay, zipla, carpan, yildiz, puan, oran, bot };
})();
if (typeof module !== 'undefined') module.exports = RitimMotor;
