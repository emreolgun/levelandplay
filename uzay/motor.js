// Uzay Üssü Savunması kuralları. Harita 12x7 kare; robotlar yol boyunca yürür, üsse ulaşan can götürür.
// Zaman saniye, uzaklık kare. Kuleler yola değil, boş karelere kurulur.
const UzayMotor = (() => {
  const EN = 12, BOY = 7, CAN = 10;
  // Yol köşeleri. İki yollu haritalarda robotlar sırayla iki yoldan gelir.
  const YOLLAR = [
    [[[0, 3], [4, 3], [4, 1], [8, 1], [8, 5], [11, 5]]],
    [[[0, 1], [9, 1], [9, 3], [2, 3], [2, 5], [11, 5]]],
    [[[0, 5], [3, 5], [3, 1], [6, 1], [6, 5], [9, 5], [9, 2], [11, 2]]],
    [[[0, 0], [5, 0], [5, 3], [11, 3]], [[0, 6], [5, 6], [5, 3], [11, 3]]],
    [[[0, 3], [2, 3], [2, 0], [10, 0], [10, 6], [5, 6], [5, 3], [7, 3]]],
    [[[0, 1], [4, 1], [4, 5], [8, 5], [8, 1], [11, 1]], [[0, 5], [4, 5], [8, 5], [8, 1], [11, 1]]],
    [[[2, 0], [2, 5], [5, 5], [5, 1], [8, 1], [8, 5], [11, 5]]],
    [[[0, 0], [10, 0], [10, 2], [6, 2], [6, 4], [11, 4]], [[0, 6], [3, 6], [3, 4], [6, 4], [11, 4]]],
  ];
  // bedel, menzil, hasar, ara (saniye); her düzeyde büyür
  const KULE = {
    lazer: { bedel: 50, menzil: 2.3, hasar: 9, ara: 0.45 },
    buz: { bedel: 70, menzil: 2.0, hasar: 4, ara: 0.8, yavas: 0.5 },
    roket: { bedel: 100, menzil: 2.9, hasar: 22, ara: 1.6, alan: 1.0 },
    simsek: { bedel: 130, menzil: 2.1, hasar: 15, ara: 0.9, zincir: 3 },
  };
  const ROBOT = { top: { can: 36, hiz: 1.0, odul: 8 }, hizli: { can: 24, hiz: 1.8, odul: 8 }, zirh: { can: 110, hiz: 0.7, odul: 16, zirh: 4 }, ucan: { can: 44, hiz: 1.25, odul: 12, ucar: true }, dev: { can: 620, hiz: 0.5, odul: 80, zirh: 3, gider: 4 }, altin: { can: 30, hiz: 0.9, odul: 60, gider: 0 } };   // altın: üsse girerse can götürmez, yalnızca kaçar
  // Her bölümde açık kuleler ve dalgalar. Dalga: 'top*6 hizli*3'
  const BOLUMLER = [
    { para: 160, kule: ['lazer'], guc: 1.1, dalga: ['top*5', 'top*7 altin*1', 'top*6 hizli*4', 'top*9 hizli*4 altin*2'] },
    { para: 190, kule: ['lazer', 'buz'], guc: 1.45, dalga: ['top*7', 'hizli*8 altin*1', 'top*8 hizli*6', 'top*10 hizli*8', 'zirh*2 hizli*8'] },
    { para: 220, kule: ['lazer', 'buz', 'roket'], guc: 1.75, dalga: ['top*8', 'zirh*3 altin*1', 'hizli*12', 'top*14 zirh*2', 'zirh*5 hizli*8'] },
    { para: 250, kule: ['lazer', 'buz', 'roket'], guc: 2.05, dalga: ['top*10', 'ucan*5 altin*1', 'top*10 ucan*5', 'zirh*5 hizli*8', 'ucan*10 zirh*3', 'dev*1 top*8'] },
    { para: 260, kule: ['lazer', 'buz', 'roket', 'simsek'], guc: 2.25, dalga: ['top*12', 'hizli*14 altin*1', 'zirh*6', 'ucan*10 hizli*6', 'top*18 zirh*5', 'dev*1 ucan*8'] },
    { para: 290, kule: ['lazer', 'buz', 'roket', 'simsek'], guc: 2.25, dalga: ['top*12 hizli*4', 'zirh*5 top*8 altin*1', 'ucan*12', 'hizli*22', 'zirh*9 ucan*6', 'dev*1 zirh*5', 'dev*2'] },
    { para: 300, kule: ['lazer', 'buz', 'roket', 'simsek'], guc: 2.38, dalga: ['hizli*12', 'top*16 ucan*5 altin*1', 'zirh*9', 'ucan*16', 'top*20 hizli*12', 'dev*1 ucan*10', 'dev*2 hizli*12'] },
    { para: 330, kule: ['lazer', 'buz', 'roket', 'simsek'], guc: 2.2, dalga: ['top*14 hizli*8', 'zirh*8 ucan*5 altin*1', 'hizli*26', 'ucan*18', 'dev*1 zirh*6', 'top*24 zirh*8', 'dev*2 ucan*12', 'dev*3 hizli*14'] },
  ];
  const ucusYolu = (bas, son) => [bas, son];
  const boyu = y => { let t = 0; for (let i = 1; i < y.length; i++) t += Math.hypot(y[i][0] - y[i - 1][0], y[i][1] - y[i - 1][1]); return t; };
  function nokta(y, d) { for (let i = 1; i < y.length; i++) { const u = Math.hypot(y[i][0] - y[i - 1][0], y[i][1] - y[i - 1][1]); if (d <= u || i === y.length - 1) { const k = u ? Math.min(1, d / u) : 1; return [y[i - 1][0] + (y[i][0] - y[i - 1][0]) * k, y[i - 1][1] + (y[i][1] - y[i - 1][1]) * k]; } d -= u; } }
  function yolKareleri(yollar) { const k = new Set(); for (const y of yollar) for (let d = 0, b = boyu(y); d <= b + 0.01; d += 0.5) { const [x, z] = nokta(y, d); k.add(Math.round(x) + ',' + Math.round(z)); } return k; }

  function yeni(no) {
    const b = BOLUMLER[no - 1], yollar = YOLLAR[no - 1];
    return { no, b, yollar, yol: yolKareleri(yollar), para: b.para, can: CAN, dalga: 0, kuyruk: [], robot: [], kule: [], mermi: [], saat: 0, ara: 0, bosta: true, olaylar: [], durum: 'oyun', vurulan: 0, sayi: 0 };
  }
  const bos = (s, x, y) => x >= 0 && y >= 0 && x < EN && y < BOY && !s.yol.has(x + ',' + y) && !s.kule.some(k => k.x === x && k.y === y);
  const ozellik = k => { const q = KULE[k.tur], d = k.duzey - 1; return { ...q, menzil: q.menzil + d * 0.3, hasar: q.hasar * (1 + d * 0.75), ara: q.ara * (1 - d * 0.1), zincir: q.zincir ? q.zincir + d : 0, yavas: q.yavas ? q.yavas - d * 0.08 : 0 }; };
  function kur(s, tur, x, y) { const q = KULE[tur]; if (!s.b.kule.includes(tur) || s.para < q.bedel || !bos(s, x, y)) return false; s.para -= q.bedel; s.kule.push({ tur, x, y, duzey: 1, bekle: 0, aci: 0, harcanan: q.bedel }); s.olaylar.push({ o: 'kur', x, y }); return true; }
  const yukseltBedel = k => (k.duzey < 3 ? Math.round(KULE[k.tur].bedel * (k.duzey === 1 ? 0.9 : 1.5) / 5) * 5 : 0);
  function yukselt(s, k) { const b = yukseltBedel(k); if (!b || s.para < b) return false; s.para -= b; k.harcanan += b; k.duzey++; s.olaylar.push({ o: 'yukselt', x: k.x, y: k.y }); return true; }
  const satis = k => Math.floor(k.harcanan * 0.7 / 5) * 5;
  function sat(s, k) { if (!s.kule.includes(k)) return; s.para += satis(k); s.kule = s.kule.filter(q => q !== k); }

  const coz = d => d.split(' ').map(q => { const [tur, n] = q.split('*'); return [tur, +n]; });
  function dalgaBaslat(s) {
    if (!s.bosta || s.dalga >= s.b.dalga.length || s.durum !== 'oyun') return false;
    const gruplar = coz(s.b.dalga[s.dalga]).map(([tur, n]) => Array(n).fill(tur)), liste = [];
    while (gruplar.some(g => g.length)) for (const g of gruplar) liste.push(...g.splice(0, g.length > 6 ? 2 : 1)); // türler karışık gelir
    s.kuyruk = liste; s.ara = 0.3; s.dalga++; s.bosta = false; s.olaylar.push({ o: 'dalga' }); return true;
  }
  function vur(s, r, hasar) {
    if (r.can <= 0) return; r.can -= Math.max(1, hasar - (ROBOT[r.tur].zirh || 0)); r.parla = 0.1;
    if (r.can <= 0) { s.para += ROBOT[r.tur].odul; s.vurulan++; s.olaylar.push({ o: 'patla', x: r.x, y: r.y, tur: r.tur }); }
  }
  function adim(s, dt) {
    if (s.durum !== 'oyun') return; s.saat += dt;
    if (s.kuyruk.length && (s.ara -= dt) <= 0) {
      const tur = s.kuyruk.shift(), q = ROBOT[tur], ham = s.yollar[s.sayi++ % s.yollar.length], yol = q.ucar ? ucusYolu(ham[0], ham[ham.length - 1]) : ham, can = q.can * s.b.guc * (1 + (s.dalga - 1) * 0.1);
      s.robot.push({ tur, yol, boy: boyu(yol), d: 0, can, azami: can, x: ham[0][0], y: ham[0][1], yavas: 0, parla: 0 }); s.ara = { hizli: 0.45, zirh: 1.2, dev: 3, ucan: 0.8 }[tur] || 0.75;
    }
    for (const r of s.robot) {
      r.yavas = Math.max(0, r.yavas - dt); r.parla = Math.max(0, r.parla - dt); r.d += ROBOT[r.tur].hiz * (r.yavas ? r.yavasK : 1) * dt; [r.x, r.y] = nokta(r.yol, r.d);
      if (r.d >= r.boy && r.can > 0) { r.can = 0; s.can = Math.max(0, s.can - (ROBOT[r.tur].gider ?? 1)); s.olaylar.push({ o: r.tur === 'altin' ? 'kacti' : 'us' }); if (s.can <= 0) { s.durum = 'bitti'; return; } }
    }
    for (const k of s.kule) {
      k.bekle -= dt; if (k.bekle > 0) continue;
      const q = ozellik(k), aday = s.robot.filter(r => r.can > 0 && Math.hypot(r.x - k.x, r.y - k.y) <= q.menzil).sort((a, b) => (k.tur === 'buz' ? (a.yavas > 0.3) - (b.yavas > 0.3) : 0) || (a.boy - a.d) - (b.boy - b.d));
      const h = aday[0]; if (!h) { k.bekle = 0; continue; }
      k.bekle = q.ara; k.aci = Math.atan2(h.y - k.y, h.x - k.x);
      if (k.tur === 'roket') s.mermi.push({ x: k.x, y: k.y, h, hasar: q.hasar, alan: q.alan });
      else if (k.tur === 'simsek') { const z = [h]; for (const r of aday.slice(1)) if (z.length < q.zincir && z.some(a => Math.hypot(a.x - r.x, a.y - r.y) < 1.8)) z.push(r); z.forEach((r, i) => vur(s, r, q.hasar * 0.8 ** i)); s.olaylar.push({ o: 'simsek', yol: [[k.x, k.y], ...z.map(r => [r.x, r.y])] }); }
      else { vur(s, h, q.hasar); if (k.tur === 'buz') { h.yavas = 1.6; h.yavasK = q.yavas; } s.olaylar.push({ o: k.tur, x: k.x, y: k.y, hx: h.x, hy: h.y }); }
    }
    for (const m of s.mermi) { // roket hedefini kovalar, çevresine de zarar verir
      const dx = m.h.x - m.x, dy = m.h.y - m.y, u = Math.hypot(dx, dy), v = 7 * dt; m.aci = Math.atan2(dy, dx);
      if (u <= v) { m.bitti = true; for (const r of s.robot) if (Math.hypot(r.x - m.h.x, r.y - m.h.y) <= m.alan) vur(s, r, m.hasar); s.olaylar.push({ o: 'roket', x: m.h.x, y: m.h.y }); } else { m.x += dx / u * v; m.y += dy / u * v; }
    }
    s.mermi = s.mermi.filter(m => !m.bitti); s.robot = s.robot.filter(r => r.can > 0);
    if (!s.bosta && !s.kuyruk.length && !s.robot.length) { s.bosta = true; s.para += 20 + s.dalga * 5; s.olaylar.push({ o: 'temiz' }); if (s.dalga >= s.b.dalga.length) s.durum = 'kazandi'; }
  }
  const yildiz = s => (s.can >= CAN ? 3 : s.can >= 6 ? 2 : 1);
  const puan = s => 300 + s.can * 50 + Math.min(200, Math.floor(s.para / 5) * 2);

  // Bir karenin yola yakınlığı: menzildeki yol uzunluğu (öneri ve test için)
  function deger(s, x, y, menzil) { let t = 0; for (const yol of s.yollar) for (let d = 0, b = boyu(yol); d < b; d += 0.25) { const [a, c] = nokta(yol, d); if (Math.hypot(a - x, c - y) <= menzil) t++; } return t; }
  return { EN, BOY, CAN, KULE, ROBOT, BOLUMLER, yeni, bos, kur, yukselt, yukseltBedel, sat, satis, dalgaBaslat, adim, yildiz, puan, ozellik, deger, coz, boyu, nokta };
})();
if (typeof module !== 'undefined') module.exports = UzayMotor;
