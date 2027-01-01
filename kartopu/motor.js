// Kartopu Arena'nın kuralları. Ekranla ilgisi yok, testleri motor.test.js içinde.
// Alan 640 x 400. Birinci oyuncu x=50'de, ikinci x=590'da durur; ikisi de y boyunca gider gelir.
const KartopuMotor = (() => {
  const EN = 640, BOY = 400, X = [50, 590], CAN = 5, CEP = 3, SURE = 90;
  // duvar: kırılan kar duvarları, kardan: gezen kardan adam, ruzgar: topları savurur, yaramaz: ortada gezip iki tarafa atar,
  // firtina: bu saniyelerde 5 saniye boyunca kartopu bitmez
  const BOLUMLER = [
    { firtina: [15, 40, 65] },
    { duvar: [[210, 110], [210, 290], [430, 110], [430, 290]], firtina: [30] },
    { kardan: 2, firtina: [30] },
    { ruzgar: true, duvar: [[200, 200], [440, 200]], firtina: [30] },
    { yaramaz: true, firtina: [30] },
    { ruzgar: true, kardan: 1, yaramaz: true, duvar: [[200, 110], [200, 290], [440, 110], [440, 290]], firtina: [30] },
  ];
  const GUC = ['uclu', 'dev', 'kalkan', 'can', 'buz'];
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));

  function yeni(no, r = Math.random, usta = false) {
    const b = { ...BOLUMLER[no - 1], usta };
    return {
      no, b, r, z: 0, durum: 'oyun', kazanan: null, olaylar: [], toplar: [], altin: false,
      k: [0, 1].map(() => ({ y: 200, can: CAN, cep: CEP, dolum: 0, ara: 0, korun: 0, guc: null, hak: 0, kalkan: false, buz: 0, isabet: 0, once: false })),
      duvarlar: (b.duvar || []).map(([x, y]) => ({ x, y, can: 3 })),
      kardanlar: Array.from({ length: b.kardan || 0 }, (_, i) => ({ x: b.kardan > 1 ? 270 + i * 100 : 320, y: i ? 300 : 100, yon: i ? -1 : 1 })),
      balon: null, balonAra: no === 1 ? 3 : 6, ruzgar: 0, firtina: 0,
      yaramaz: b.yaramaz ? { y: 200, yon: 1, ara: 4, hedef: null } : null,
    };
  }

  const top = (s, kim, x, y, vx, vy, dev) => s.toplar.push({ kim, x, y, vx, vy, r: dev ? 24 : 11, dev: !!dev });
  function at(s, i) {
    const k = s.k[i];
    if (k.cep < 1 || k.ara > 0 || k.buz > 0) return;
    const yon = i ? -1 : 1, x = X[i] + yon * 30;
    if (!s.firtina) k.cep--;
    k.ara = s.firtina ? 0.25 : 0.4;
    const guc = k.hak > 0 ? k.guc : null;
    if (guc) { k.hak--; if (!k.hak) k.guc = null; }
    if (guc === 'uclu') for (const a of [-75, 0, 75]) top(s, i, x, k.y, yon * 300, a);
    else top(s, i, x, k.y, yon * (guc === 'dev' ? 260 : 300) * (s.b.usta ? 1.25 : 1), 0, guc === 'dev');
    s.olaylar.push({ o: 'atis', kim: i });
  }
  function vur(s, i, kim) {
    const k = s.k[i];
    if (k.korun > 0) return;
    if (k.kalkan) { k.kalkan = false; k.korun = 0.8; s.olaylar.push({ o: 'kalkanKirildi', kim: i }); return; }
    k.can--; k.korun = 1.4; if (kim === 0 || kim === 1) s.k[kim].isabet++;
    s.olaylar.push({ o: 'isabet', kim: i });
    if (k.can <= 0 || s.altin) { s.durum = 'bitti'; s.kazanan = 1 - i; s.olaylar.push({ o: 'bitti', kim: 1 - i }); }
  }
  function gucVer(s, i, tur) {
    const k = s.k[i];
    if (tur === 'can' && k.can >= CAN) tur = 'kalkan';
    if (tur === 'can') k.can++;
    if (tur === 'kalkan') k.kalkan = true;
    if (tur === 'uclu' || tur === 'dev') { k.guc = tur; k.hak = 3; k.cep = CEP; }
    if (tur === 'buz') s.k[1 - i].buz = 1.2;       // rakip kısa süre donar
    s.olaylar.push({ o: 'guc', kim: i, guc: tur });
  }

  function adim(s, dt, girdi) {
    s.z += dt;
    s.ruzgar = s.b.ruzgar ? Math.sin(s.z * 0.55) * 75 : 0;
    s.firtina = Math.max(0, s.firtina - dt);
    if (s.b.firtina?.some(t => s.z >= t && s.z - dt < t)) { s.firtina = 5; for (const k of s.k) k.cep = CEP; s.olaylar.push({ o: 'firtina' }); }
    for (const i of [0, 1]) {
      const k = s.k[i], g = girdi[i] || {};
      k.ara = Math.max(0, k.ara - dt); k.korun = Math.max(0, k.korun - dt); k.buz = Math.max(0, k.buz - dt);
      if (k.cep < CEP && (k.dolum += dt) >= 0.9) { k.cep++; k.dolum = 0; }
      if (k.buz <= 0) k.y = sinir(k.y + ((g.sag ? 1 : 0) - (g.sol ? 1 : 0)) * 235 * dt, 40, BOY - 40);
      if (g.a && !k.once) at(s, i);
      k.once = !!g.a;
    }
    for (const d of s.kardanlar) { d.y += d.yon * 70 * dt; if (d.y < 60 || d.y > BOY - 40) { d.y = sinir(d.y, 60, BOY - 40); d.yon *= -1; } }
    const y = s.yaramaz;
    if (y) {
      y.ara -= dt;
      if (y.ara > 0.9) { y.y += y.yon * 60 * dt; if (y.y < 90 || y.y > 340) y.yon *= -1; y.y = sinir(y.y, 90, 340); }
      else if (y.hedef === null) { y.hedef = s.r() < 0.5 ? 0 : 1; s.olaylar.push({ o: 'nisan', kim: y.hedef }); }
      // Atmadan 0,9 saniye önce kime döndüğü görünür
      if (y.ara <= 0) { top(s, 2, 320, y.y, y.hedef ? 190 : -190, (s.k[y.hedef].y - y.y) * 190 / 270, true); y.hedef = null; y.ara = 3.6; s.olaylar.push({ o: 'atis' }); }
    }
    if (!s.balon && (s.balonAra -= dt) <= 0) s.balon = { x: 320, y: BOY + 30, tur: GUC[Math.floor(s.r() * GUC.length)] };
    if (s.balon && (s.balon.y -= 62 * dt) < -40) { s.balon = null; s.balonAra = 5; }

    for (const t of s.toplar) {
      t.vy += (t.kim === 2 ? 0 : s.ruzgar) * dt;
      t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.x < -40 || t.x > EN + 40 || t.y < -40 || t.y > BOY + 40) { t.bitti = true; continue; }
      const yakin = (o, r) => Math.hypot(o.x - t.x, o.y - t.y) < r + t.r;
      for (const d of s.duvarlar) if (!t.bitti && d.can > 0 && Math.abs(d.x - t.x) < 14 + t.r && Math.abs(d.y - t.y) < 42 + t.r * 0.5) {
        d.can -= t.dev ? 3 : 1; t.bitti = true; s.olaylar.push({ o: d.can > 0 ? 'duvar' : 'duvarYikildi', x: d.x, y: t.y });
      }
      for (const d of s.kardanlar) if (!t.bitti && yakin(d, 20)) { t.bitti = true; s.olaylar.push({ o: 'duvar', x: d.x, y: d.y }); }
      if (!t.bitti && s.balon && t.kim < 2 && yakin(s.balon, 24)) { gucVer(s, t.kim, s.balon.tur); s.balon = null; s.balonAra = 7; t.bitti = true; }
      for (const q of s.toplar) if (!t.bitti && !q.bitti && q.kim !== t.kim && Math.hypot(q.x - t.x, q.y - t.y) < q.r + t.r) {
        // Aynı boydaki toplar birbirini yok eder, dev top küçüğü ezer
        if (!t.dev || q.dev) t.bitti = true;
        if (!q.dev || t.dev) q.bitti = true;
        s.olaylar.push({ o: 'carpisti', x: (t.x + q.x) / 2, y: (t.y + q.y) / 2 });
      }
      for (const i of [0, 1]) if (!t.bitti && t.kim !== i && Math.hypot(X[i] - t.x, s.k[i].y - t.y) < 24 + t.r) { t.bitti = true; vur(s, i, t.kim); if (s.durum === 'bitti') return; }
    }
    s.toplar = s.toplar.filter(t => !t.bitti);
    // Süre dolunca canı çok olan kazanır; eşitse altın kartopu: ilk vuran kazanır
    if (!s.altin && s.z >= SURE) {
      if (s.k[0].can !== s.k[1].can) { s.durum = 'bitti'; s.kazanan = s.k[0].can > s.k[1].can ? 0 : 1; s.olaylar.push({ o: 'bitti', kim: s.kazanan }); }
      else { s.altin = true; for (const k of s.k) k.kalkan = false; s.olaylar.push({ o: 'altin' }); }
    }
  }

  // Bilgisayar: gelen toptan kaçar, rakibin hizasına gelip atar. Kararını saniyede dört kez verir, yani geç tepki gösterir.
  function bot(s, i) {
    const k = s.k[i], o = s.k[1 - i], yon = i ? -1 : 1;
    if (!s.botZ || s.z - s.botZ > (s.b.usta ? 0.17 : 0.26)) {
      s.botZ = s.z;
      const gelen = s.toplar.find(t => t.kim !== i && t.vx * yon < 0 && Math.abs(t.x - X[i]) < 210 && Math.abs(t.y + t.vy * 0.5 - k.y) < 42 + t.r);
      if (gelen && s.r() < (s.b.usta ? 0.93 : 0.8)) s.botHedef = k.y + (gelen.y > k.y && k.y > 90 || k.y > BOY - 90 ? -95 : 95);
      else if (!gelen) s.botHedef = s.balon && s.r() < 0.5 ? sinir(s.balon.y - 60, 40, 360) : o.y + (s.r() - 0.5) * 110;
      s.botAt = s.r() < 0.42 && (Math.abs(k.y - o.y) < 60 || s.balon && Math.abs(s.balon.y - 60 - k.y) < 40);
    } else s.botAt = false;
    const f = s.botHedef - k.y;
    return { sag: f > 10, sol: f < -10, a: s.botAt };
  }

  return { BOLUMLER, EN, BOY, X, CAN, CEP, SURE, yeni, adim, bot };
})();
if (typeof module !== 'undefined') module.exports = KartopuMotor;
