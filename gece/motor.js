// Gece Sürüşü'ın kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// Görev 0 kızağı sürer (sol, sağ). Görev 1 feneri çevirir (sol, sağ) ve çan çalar (a).
// y ileri doğru artar. Yolun ortası orta(s, y), yarı genişliği b.yari.
const GeceMotor = (() => {
  // yavru: toplanması gereken, kutuk: yolun yarısını kapatan kütük, uyuyan: çanla uyandırılan yaramaz, pil: fenerin pili biter,
  // yildiz: yola düşen yıldız sayısı, alınca her yer kısa süre aydınlanır
  const BOLUMLER = [
    { uzun: 4200, hiz: 125, yari: 125, kivrim: 60, yavru: 4, aralik: 330, yildiz: 2 },
    { uzun: 4800, hiz: 130, yari: 120, kivrim: 90, yavru: 5, aralik: 310, uyuyan: 4, yildiz: 1 },
    { uzun: 5200, hiz: 138, yari: 115, kivrim: 100, yavru: 5, aralik: 300, uyuyan: 5, pil: 42, yildiz: 1 },
    { uzun: 5600, hiz: 145, yari: 112, kivrim: 120, yavru: 6, aralik: 295, uyuyan: 5, kaya: true, yildiz: 1 },
    { uzun: 6000, hiz: 150, yari: 110, kivrim: 130, yavru: 6, aralik: 290, uyuyan: 4, pil: 38, kaya: true, yildiz: 1 },
    { uzun: 6400, hiz: 158, yari: 108, kivrim: 140, yavru: 7, aralik: 290, uyuyan: 4, kaya: true, ruzgar: true, yildiz: 1 },
    { uzun: 6800, hiz: 165, yari: 106, kivrim: 150, yavru: 7, aralik: 285, uyuyan: 3, pil: 34, kaya: true, ruzgar: true, yildiz: 1 },
    { uzun: 7500, hiz: 172, yari: 105, kivrim: 160, yavru: 8, aralik: 285, uyuyan: 3, pil: 32, kaya: true, ruzgar: true, yildiz: 1 },
  ];
  const CAN = 4, ACI = 0.95, MENZIL = 350, CANMENZIL = 300, PARLAK = 6;

  function yeni(no, r = Math.random, usta = false) {
    const b = { ...BOLUMLER[no - 1] }, f = r() * 6, n = [], can = usta ? CAN - 1 : CAN;
    if (usta) b.hiz *= 1.2;
    const s = { no, b, r, f, x: 0, y: 0, vx: 0, can, ilkCan: can, korun: 0, aci: 0, pil: 1, yavru: 0, canAra: 0, z: 0, durum: 'oyun', kazandi: false, yildiz: 0, olaylar: [], once: false, kenar: 0, parlak: 0, nesneler: n, ruzgar: 0 };
    s.x = orta(s, 0);
    let i = 0;
    for (let y = 620; y < b.uzun - 250; y += b.aralik, i++) {
      const yan = r() < 0.5 ? -1 : 1, m = orta(s, y);
      if (b.uyuyan && i % b.uyuyan === b.uyuyan - 1) n.push({ tur: 'uyuyan', x: m, y, r: 46 });
      else if (b.kaya && r() < 0.45) n.push({ tur: 'kaya', x: m + yan * b.yari * 0.42, y, r: 34 });
      else n.push({ tur: 'kutuk', x: m + yan * b.yari * 0.52, y, yari: b.yari * 0.5 });
    }
    // Yavrular engellerin tam arasında, yolun kenarına yakın durur. Gerekenden iki tane fazla vardır.
    const yerler = Array.from({ length: i }, (_, k) => 620 + (k - 0.5) * b.aralik), adet = Math.min(i, b.yavru + 2);
    for (let k = 0; k < adet; k++) { const y = yerler[Math.floor((k + 0.5) * i / adet)]; n.push({ tur: 'yavru', x: orta(s, y) + (r() < 0.5 ? -1 : 1) * b.yari * (0.3 + r() * 0.35), y, r: 24 }); }
    if (b.pil) for (let y = 620 + b.aralik * 2.25; y < b.uzun - 300; y += b.aralik * 4) n.push({ tur: 'pil', x: orta(s, y) + (r() - 0.5) * b.yari, y, r: 24 });
    for (let k = 0; k < (b.yildiz || 0); k++) { const y = 620 + b.aralik * (1.25 + k * 5); n.push({ tur: 'yildiz', x: orta(s, y) + (r() - 0.5) * b.yari * 0.5, y, r: 30 }); }
    n.sort((a, c) => a.y - c.y);
    return s;
  }
  const orta = (s, y) => { const g = Math.min(1, y / 500); return g * s.b.kivrim * (Math.sin(y / 420 + s.f) * 0.65 + Math.sin(y / 230 + s.f * 2) * 0.35); };
  const menzil = s => MENZIL * (s.b.pil ? 0.45 + 0.55 * s.pil : 1);

  function carp(s) {
    if (s.korun > 0) return;
    s.can--; s.korun = 2.2; s.olaylar.push({ o: 'carpma' });
    if (s.can <= 0) { s.durum = 'bitti'; }
  }

  function adim(s, dt, [surucu = {}, fener = {}]) {
    const b = s.b; s.z += dt;
    s.korun = Math.max(0, s.korun - dt); s.canAra = Math.max(0, s.canAra - dt);
    s.parlak = Math.max(0, s.parlak - dt);
    if (b.pil) s.pil = Math.max(0, s.pil - dt / b.pil);
    s.ruzgar = b.ruzgar ? Math.sin(s.z * 0.8) * 38 : 0;
    const yon = (surucu.sag ? 1 : 0) - (surucu.sol ? 1 : 0);
    s.vx += (yon * 190 + s.ruzgar - s.vx) * Math.min(1, dt * 9);
    s.x += s.vx * dt;
    const m = orta(s, s.y), d = s.x - m;
    // Yol kenarındaki kar kızağı yavaşlatır, can götürmez
    s.kenar = Math.abs(d) > b.yari - 14 ? 1 : Math.max(0, s.kenar - dt * 3);
    if (Math.abs(d) > b.yari + 12) s.x = m + Math.sign(d) * (b.yari + 12);
    s.y += b.hiz * (s.kenar >= 1 ? 0.62 : 1) * (s.korun > 1.5 ? 0.5 : 1) * dt;
    s.aci = Math.max(-ACI, Math.min(ACI, s.aci + ((fener.sag ? 1 : 0) - (fener.sol ? 1 : 0)) * 1.9 * dt));
    if (fener.a && !s.once && s.canAra <= 0) {
      s.canAra = 0.8; s.olaylar.push({ o: 'canCal' });
      for (const n of s.nesneler) if (n.tur === 'uyuyan' && !n.uyandi && n.y > s.y - 20 && n.y - s.y < CANMENZIL) { n.uyandi = true; n.yon = n.x >= s.x ? 1 : -1; s.olaylar.push({ o: 'uyandi', x: n.x, y: n.y }); }
    }
    s.once = !!fener.a;
    for (const n of s.nesneler) {
      if (n.uyandi && Math.abs(n.x - orta(s, n.y)) < b.yari + 75) n.x += n.yon * 190 * dt;   // yoldan çekilir
      if (n.al || n.y < s.y - 70 || n.y > s.y + 70) continue;
      const dx = Math.abs(n.x - s.x), dy = Math.abs(n.y - s.y);
      if (n.tur === 'kutuk') { if (dx < n.yari + 12 && dy < 22) { n.al = true; carp(s); } }
      else if (Math.hypot(dx, dy) < n.r + 15) {
        n.al = true;
        if (n.tur === 'yavru') { s.yavru++; s.olaylar.push({ o: 'yavru' }); }
        else if (n.tur === 'pil') { s.pil = 1; s.olaylar.push({ o: 'pil' }); }
        else if (n.tur === 'yildiz') { s.parlak = PARLAK; s.olaylar.push({ o: 'yildiz' }); }
        else carp(s);
      }
    }
    if (s.durum === 'oyun' && s.y >= b.uzun) {
      s.durum = 'bitti'; s.kazandi = s.yavru >= b.yavru;
      s.yildiz = s.kazandi ? 1 + (s.can >= s.ilkCan - 1 ? 1 : 0) + (s.yavru >= b.yavru + 1 ? 1 : 0) : 0;
      s.olaylar.push({ o: 'bitti' });
    }
  }
  return { BOLUMLER, CAN, CANMENZIL, yeni, adim, orta, menzil };
})();
if (typeof module !== 'undefined') module.exports = GeceMotor;
