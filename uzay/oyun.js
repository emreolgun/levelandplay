// Uzay Üssü Savunması'nın ekranı. Kurallar motor.js içinde.
(() => {
  const M = UzayMotor, $ = id => document.getElementById(id);
  const KULE = {
    lazer: { simge: '🔫', ad: T('Lazer', 'Laser'), renk: '#2ee6d0', ne: T('Hızlı ateş eder.', 'Shoots fast.') }, buz: { simge: '❄️', ad: T('Buz', 'Ice'), renk: '#7fc8ff', ne: T('Robotları yavaşlatır.', 'Makes robots slow.') },
    roket: { simge: '🚀', ad: T('Roket', 'Rocket'), renk: '#ff8a3d', ne: T('Bir alana birden vurur.', 'Hits a whole area.') }, simsek: { simge: '⚡', ad: T('Şimşek', 'Lightning'), renk: '#d08bff', ne: T('Robottan robota sıçrar.', 'Jumps from robot to robot.') },
  };
  const ROBOT = { top: ['#ff5c93', T('Robot', 'Robot')], hizli: ['#ffe14d', T('Hızlı', 'Fast')], zirh: ['#9aa7d8', T('Zırhlı', 'Armoured')], ucan: ['#5dff9b', T('Uçan', 'Flying')], dev: ['#ff4058', T('Dev', 'Giant')], altin: ['#ffd23c', T('Altın ✨', 'Golden ✨')] };
  const TEMA = [['#0b1236', '#2f8bff'], ['#1b0c33', '#c76bff'], ['#06222b', '#2ee6d0'], ['#2a0d1c', '#ff5c93'], ['#0c1a3a', '#8f7bff'], ['#221405', '#ff8a3d'], ['#041d1a', '#5dff9b'], ['#1c0622', '#ff4fd8']];
  const t = { s: null, tur: 'lazer', kule: null, hiz: 1, efekt: [], uyari: 0, panel: '' };
  let e = { dik: false, ox: 0, oy: 0, k: 50 };                                      // ekran yerleşimi

  const A = Tek.kur({
    id: 'uzay', skorNo: 80, simge: '🛰️', baslik: T('Uzay Üssü', 'Space Base'),
    anlat: T('Robotlar üsse geliyor! Kuleleri doğru yerlere kur, güçlendir ve üssü koru.', 'Robots are coming to your base! Put towers in the right places, make them stronger and protect the base.'),
    adlar: T(['Ay Kapısı', 'Uzun Yol', 'Zikzak Krater', 'Çift Giriş', 'Sarmal', 'Buluşma Noktası', 'Kızıl Gezegen', 'Son Savunma'], ['Moon Gate', 'Long Road', 'Zigzag Crater', 'Two Gates', 'Spiral', 'Meeting Point', 'Red Planet', 'Last Defence']),
    yeni: n => [
      [T('🔫 Soldan kule seç, sonra yolun yanındaki boş bir kareye dokun.', '🔫 Pick a tower, then tap an empty square next to the road.'), T('⭐ Kurduğun kuleye dokun: güçlendir ya da sat.', '⭐ Tap your tower to make it stronger or sell it.'), T('🤖 Her robot para kazandırır. Üsse 10 robot girerse kaybedersin.', '🤖 Every robot gives you money. If 10 robots get in, you lose.'), T('✨ Altın robotu kaçırma, içi para dolu!', '✨ Catch the golden robot. It is full of money!')],
      [T('❄️ Buz kulesi robotları yavaşlatır. Lazerlerin yanına kur!', '❄️ The ice tower makes robots slow. Put it near your lasers!'), T('💡 Köşeler iyi yerdir: kule yolun iki yanını da görür.', '💡 Corners are good: the tower can see two parts of the road.')],
      [T('🚀 Roket bir alana birden vurur ve zırhı deler.', '🚀 Rockets hit a whole area and go through armour.'), T('🛡️ Zırhlı robota lazer az işler.', '🛡️ Lasers are weak against armoured robots.')],
      [T('🛸 Uçan robotlar yolu izlemez, dümdüz gelir!', '🛸 Flying robots don’t follow the road. They come straight!'), T('👾 Son dalgada dev var. Üsse girerse 4 can götürür.', '👾 A giant comes in the last wave. It takes 4 lives.')],
      [T('⚡ Şimşek üç robota birden sıçrar. Kalabalığa karşı birebir.', '⚡ Lightning jumps to three robots. Great against crowds.')], [T('🔀 İki yol bir yerde buluşuyor. Orası en değerli yer!', '🔀 The two roads meet. That is the best place!')],
      [T('🔴 İki dev birden gelecek. Para biriktir, kuleleri güçlendir.', '🔴 Two giants will come. Save money and upgrade.')], [T('🏁 Sekiz dalga, üç dev. Öğrendiğin her şeyi kullan!', '🏁 Eight waves, three giants. Use everything you know!')],
    ][n - 1],
    ekran(a) { $('kuleler').hidden = !a; },
    basla(n) { t.s = M.yeni(n); t.tur = 'lazer'; t.kule = null; t.hiz = 1; t.efekt = []; t.panel = ''; },
    adim(dt) {
      const s = t.s; for (let i = 0; i < t.hiz; i++) { M.adim(s, dt); olaylar(); }
      panel(); A.ust(`❤️ ${s.can} 💰 ${s.para} 🌊 ${s.dalga}/${s.b.dalga.length}`);
      if (s.durum === 'bitti') A.kaybet({ baslik: T('Üs düştü!', 'The base is down!'), yazi: [T(`${s.b.dalga.length} dalganın ${s.dalga - 1} tanesini durdurdun.`, `You stopped ${s.dalga - 1} of ${s.b.dalga.length} waves.`), T('İpucu: köşelere kur, boş kalan parayla kulelerini güçlendir.', 'Tip: build at corners, and upgrade your towers.')] });
      else if (s.durum === 'kazandi') A.kazan({ yildiz: M.yildiz(s), puan: M.puan(s), baslik: T('Üs güvende!', 'The base is safe!'), yazi: [`🤖 ${s.vurulan} · ❤️ ${s.can}/${M.CAN} · 💰 ${s.para}`, ...(s.can < M.CAN ? [T('3 yıldız için hiç robot geçirme.', 'For 3 stars, let no robot in.')] : [])] });
    },
    ciz,
  });
  document.body.insertAdjacentHTML('beforeend', `<div id="kuleler" class="yan" hidden><div id="bilgi" hidden></div><div id="secim"></div><button class="tus" id="dalga"></button><button class="tus" id="hiz"></button></div>`);

  function panel() {
    const s = t.s, k = t.kule, y = k ? M.yukseltBedel(k) : 0;
    const anahtar = [s.b.kule.map(q => s.para >= M.KULE[q].bedel), t.tur, k && [k.x, k.y, k.duzey, s.para >= y], s.bosta, s.dalga, t.hiz].join(); if (anahtar === t.panel) return; t.panel = anahtar;
    $('secim').innerHTML = s.b.kule.map(q => `<button class="tus ${!k && t.tur === q ? 'secili' : ''}" data-q="${q}" ${s.para < M.KULE[q].bedel ? 'style="opacity:.55"' : ''}><i>${KULE[q].simge}</i><span>${KULE[q].ad}<small>💰 ${M.KULE[q].bedel}</small></span></button>`).join('');
    $('bilgi').hidden = !k; $('secim').style.display = k ? 'none' : '';
    if (k) $('bilgi').innerHTML = `<p>${KULE[k.tur].simge} ${KULE[k.tur].ad} ${'★'.repeat(k.duzey)}<br>${KULE[k.tur].ne}</p>${y ? `<button class="tus" data-i="guc" ${s.para < y ? 'disabled' : ''}><i>⬆️</i><span>${T('Güçlendir', 'Upgrade')}<small>💰 ${y}</small></span></button>` : `<button class="tus" disabled>★★★ ${T('En güçlü', 'Strongest')}</button>`}<button class="tus" data-i="sat"><i>♻️</i><span>${T('Sat', 'Sell')}<small>+${M.satis(k)}</small></span></button><button class="tus" data-i="geri">${T('↩ Geri', '↩ Back')}</button>`;
    const son = s.dalga >= s.b.dalga.length, gelen = !son && s.bosta ? M.coz(s.b.dalga[s.dalga]).map(([q, n]) => `${n}×${ROBOT[q][1]}`).join(', ') : '';
    $('dalga').disabled = !s.bosta || son; $('dalga').innerHTML = s.bosta && !son ? `<span>▶ ${T(`${s.dalga + 1}. dalga`, `Wave ${s.dalga + 1}`)}<small>${gelen}</small></span>` : T('Robotlar geliyor…', 'Robots coming…');
    $('hiz').textContent = t.hiz === 1 ? '⏩ ×2' : '▶ ×1'; $('hiz').setAttribute('aria-label', T('Hız', 'Speed'));
  }
  $('kuleler').onclick = o => {
    const d = o.target.closest('button'), s = t.s; if (!d || !A.oynuyor()) return;
    if (d.dataset.q) { t.tur = d.dataset.q; Ses.cal('dur'); A.mesaj(`${KULE[t.tur].simge} ${KULE[t.tur].ne}`, 1.6); } else if (d.id === 'dalga') { if (!s.kule.length) { A.mesaj(T('Önce bir kule kur!', 'Build a tower first!')); return; } if (M.dalgaBaslat(s)) Ses.cal('yetiGeldi'); } else if (d.id === 'hiz') t.hiz = 3 - t.hiz;
    else if (d.dataset.i === 'guc') { if (M.yukselt(s, t.kule)) Ses.cal('guc'); } else if (d.dataset.i === 'sat') { M.sat(s, t.kule); t.kule = null; Ses.cal('kirilma'); } else if (d.dataset.i === 'geri') t.kule = null;
    t.panel = ''; panel();
  };
  const P = (x, y) => (e.dik ? [e.ox + y * e.k, e.oy + x * e.k] : [e.ox + x * e.k, e.oy + y * e.k]);
  $('tuval').addEventListener('pointerdown', o => {
    const s = t.s; if (!A.oynuyor()) return; let a = Math.round((o.clientX - e.ox) / e.k), b = Math.round((o.clientY - e.oy) / e.k); if (e.dik) [a, b] = [b, a];
    const k = s.kule.find(q => q.x === a && q.y === b); if (k) { t.kule = k; Ses.cal('dur'); return; }
    if (t.kule) { t.kule = null; return; } if (a < 0 || b < 0 || a >= M.EN || b >= M.BOY) return;
    if (M.kur(s, t.tur, a, b)) { Ses.cal('teslim'); return; }
    t.uyari = { x: a, y: b, t: 0.5 }; Ses.cal('yanlis'); A.mesaj(s.yol.has(a + ',' + b) ? T('Yolun üstüne kurulmaz.', 'You can’t build on the road.') : T('Paran yetmiyor. Robot vurdukça kazanırsın.', 'Not enough money. You earn it from robots.'), 1.6);
  });
  function olaylar() {
    for (const q of t.s.olaylar) {
      if (q.o === 'patla') { A.sac(...P(q.x, q.y), [ROBOT[q.tur][0], '#fff', '#ffb300'], q.tur === 'dev' || q.tur === 'altin' ? 40 : 9); Ses.cal(q.tur === 'dev' ? 'kazanma' : q.tur === 'altin' ? 'guc' : 'catlama'); if (q.tur === 'altin') A.mesaj(`✨ +${M.ROBOT.altin.odul} 💰`, 1.8); } else if (q.o === 'kacti') A.mesaj(T('Altın robot kaçtı!', 'The golden robot got away!'), 1.5); else if (q.o === 'us') { t.sars = 0.3; Ses.cal('carpma'); A.mesaj(T('Üsse robot girdi!', 'A robot got in!'), 1.3); } else if (q.o === 'temiz' && t.s.durum === 'oyun') { Ses.cal('can'); A.mesaj(T('Dalga bitti! Kulelerini hazırla.', 'Wave over! Get your towers ready.'), 2); }
      else if (['lazer', 'buz', 'simsek', 'roket'].includes(q.o)) t.efekt.push({ ...q, t: q.o === 'roket' ? 0.3 : 0.12, tam: q.o === 'roket' ? 0.3 : 0.12 });
    }
    t.s.olaylar.length = 0;
  }

  const yildizlar = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random() * 1.8 + 0.4]);
  function ciz(c, w, h, saat, dt, acik) {
    const s = t.s, [zemin, renk] = TEMA[(s ? s.no : 1) - 1];
    c.fillStyle = zemin; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w * 0.8, h * 0.1, 0, w * 0.8, h * 0.1, w * 0.7); g.addColorStop(0, renk + '55'); g.addColorStop(1, renk + '00'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (const [x, y, r] of yildizlar) { c.globalAlpha = 0.35 + 0.35 * Math.sin(saat * 1.5 + x * 40); c.fillRect(x * w, y * h, r, r); } c.globalAlpha = 1;
    if (!s) return;
    const dik = h > w, pan = $('kuleler'), sol = dik ? 6 : pan.hidden ? 190 : pan.offsetWidth + 24, ust = 66, alt = dik ? (pan.hidden ? 200 : pan.offsetHeight + 20) : 8, en = dik ? M.BOY : M.EN, boy = dik ? M.EN : M.BOY;
    const k = Math.min((w - sol - 8) / en, (h - ust - alt) / boy, 92); e = { dik, k, ox: sol + (w - sol - 8 - en * k) / 2 + k / 2, oy: ust + (h - ust - alt - boy * k) / 2 + k / 2 };
    c.save(); if (t.sars > 0) { t.sars -= dt; if (!A.sakin) c.translate(Math.sin(t.sars * 80) * 6, 0); }
    c.lineJoin = c.lineCap = 'round';
    for (let x = 0; x < M.EN; x++) for (let y = 0; y < M.BOY; y++) if (!s.yol.has(x + ',' + y)) { const [a, b] = P(x, y); c.fillStyle = 'rgba(255,255,255,.055)'; c.beginPath(); c.roundRect(a - k * 0.46, b - k * 0.46, k * 0.92, k * 0.92, k * 0.14); c.fill(); if (!t.kule && s.bosta && s.para >= M.KULE[t.tur].bedel && !s.kule.some(q => q.x === x && q.y === y)) { c.fillStyle = renk; c.globalAlpha = 0.5; c.fillRect(a - 2, b - 2, 4, 4); c.globalAlpha = 1; } }
    const yolCiz = (kal, r, kesik) => { c.strokeStyle = r; c.lineWidth = kal * k; c.setLineDash(kesik ? [k * 0.12, k * 0.38] : []); c.lineDashOffset = -saat * k * 0.5; for (const y of s.yollar) { c.beginPath(); y.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(...q))); c.stroke(); } c.setLineDash([]); };
    yolCiz(0.84, renk); yolCiz(0.74, '#0a0d22'); yolCiz(0.07, renk + 'aa', true);
    for (const y of s.yollar) { const [a, b] = P(...y[0]), r = k * 0.4; c.strokeStyle = '#ff4058'; c.lineWidth = k * 0.08; c.fillStyle = '#2a0710'; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 0.6; c.beginPath(); c.arc(a, b, r * (0.3 + (saat * 0.7 % 1) * 0.6), 0, 7); c.stroke(); c.globalAlpha = 1; } // giriş kapısı
    us(c, ...P(...s.yollar[0][s.yollar[0].length - 1]), k, renk, saat, s.can);
    if (t.kule) { const [a, b] = P(t.kule.x, t.kule.y); c.fillStyle = KULE[t.kule.tur].renk + '22'; c.strokeStyle = KULE[t.kule.tur].renk; c.lineWidth = 2; c.beginPath(); c.arc(a, b, M.ozellik(t.kule).menzil * k, 0, 7); c.fill(); c.stroke(); }
    for (const q of s.kule) kuleCiz(c, ...P(q.x, q.y), k, q, saat);
    for (const r of s.robot) if (!M.ROBOT[r.tur].ucar) robotCiz(c, r, k, saat); for (const r of s.robot) if (M.ROBOT[r.tur].ucar) robotCiz(c, r, k, saat);
    for (const m of s.mermi) { const [a, b] = P(m.x, m.y); c.fillStyle = '#ffb300'; c.beginPath(); c.arc(a, b, k * 0.11, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, k * 0.05, 0, 7); c.fill(); }
    for (const q of t.efekt) { q.t -= dt; c.globalAlpha = Math.max(0, q.t / q.tam); if (q.o === 'roket') { c.fillStyle = '#ffb300'; c.beginPath(); c.arc(...P(q.x, q.y), k * (1.05 - q.t / q.tam * 0.6), 0, 7); c.fill(); } else { const yol = q.yol || [[q.x, q.y], [q.hx, q.hy]]; c.strokeStyle = KULE[q.o].renk; for (const [l, al] of [[0.16, 0.35], [0.05, 1]]) { c.lineWidth = k * l; c.globalAlpha = Math.max(0, q.t / q.tam) * al; c.beginPath(); yol.forEach((z, i) => { const [a, b] = P(...z); if (i && q.o === 'simsek') { const [a0, b0] = P(...yol[i - 1]); c.lineTo((a + a0) / 2 + k * 0.15, (b + b0) / 2 - k * 0.12); } c[i ? 'lineTo' : 'moveTo'](a, b); }); c.stroke(); } } }
    c.globalAlpha = 1; t.efekt = t.efekt.filter(q => q.t > 0);
    if (t.uyari) { t.uyari.t -= dt; const [a, b] = P(t.uyari.x, t.uyari.y); c.strokeStyle = '#ff4058'; c.lineWidth = 5; c.beginPath(); c.moveTo(a - k * 0.25, b - k * 0.25); c.lineTo(a + k * 0.25, b + k * 0.25); c.moveTo(a + k * 0.25, b - k * 0.25); c.lineTo(a - k * 0.25, b + k * 0.25); c.stroke(); if (t.uyari.t <= 0) t.uyari = 0; }
    c.restore();
  }
  function us(c, x, y, k, renk, saat, can) {
    c.fillStyle = renk; c.globalAlpha = 0.18 + 0.08 * Math.sin(saat * 3); c.beginPath(); c.arc(x, y, k * 0.72, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#dfe6ff'; c.beginPath(); c.roundRect(x - k * 0.42, y - k * 0.05, k * 0.84, k * 0.4, k * 0.08); c.fill(); c.fillStyle = can > 3 ? '#7fe9ff' : '#ff7a8a'; c.beginPath(); c.arc(x, y, k * 0.32, Math.PI, 0); c.fill(); c.strokeStyle = '#8fa0d8'; c.lineWidth = k * 0.05; c.stroke(); c.fillStyle = '#2b3566'; for (const i of [-1, 0, 1]) c.fillRect(x + i * k * 0.24 - k * 0.05, y + k * 0.08, k * 0.1, k * 0.13);
    c.strokeStyle = '#dfe6ff'; c.beginPath(); c.moveTo(x, y - k * 0.32); c.lineTo(x, y - k * 0.52); c.stroke(); c.fillStyle = '#ff4058'; c.beginPath(); c.arc(x, y - k * 0.55, k * 0.06, 0, 7); c.fill();
  }
  function kuleCiz(c, x, y, k, q, saat) {
    const r = KULE[q.tur].renk, aci = e.dik ? Math.PI / 2 - q.aci : q.aci; c.fillStyle = '#1b2450'; c.strokeStyle = r; c.lineWidth = k * 0.05; c.beginPath(); for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](x + Math.cos(i * Math.PI / 3) * k * 0.42, y + Math.sin(i * Math.PI / 3) * k * 0.42); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(x, y); c.rotate(aci); c.fillStyle = r;
    if (q.tur === 'lazer') { c.fillRect(0, -k * 0.07, k * 0.42, k * 0.14); c.beginPath(); c.arc(0, 0, k * 0.2, 0, 7); c.fill(); }
    else if (q.tur === 'roket') { for (const i of [-1, 1]) { c.beginPath(); c.roundRect(-k * 0.16, i * k * 0.12 - k * 0.08, k * 0.5, k * 0.16, k * 0.07); c.fill(); } c.fillStyle = '#5a2a10'; c.beginPath(); c.arc(-k * 0.05, 0, k * 0.13, 0, 7); c.fill(); }
    else if (q.tur === 'buz') { c.rotate(saat * 0.6 - aci); c.strokeStyle = r; c.lineWidth = k * 0.07; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-k * 0.27, 0); c.lineTo(k * 0.27, 0); c.stroke(); } }
    else { c.rotate(-aci); c.globalAlpha = 0.3 + 0.2 * Math.sin(saat * 9); c.beginPath(); c.arc(0, 0, k * 0.34, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.moveTo(k * 0.06, -k * 0.27); c.lineTo(-k * 0.16, k * 0.04); c.lineTo(-k * 0.01, k * 0.04); c.lineTo(-k * 0.06, k * 0.27); c.lineTo(k * 0.17, -k * 0.06); c.lineTo(k * 0.01, -k * 0.06); c.fill(); }
    c.restore(); c.fillStyle = '#ffe14d'; for (let i = 0; i < q.duzey - 1; i++) { c.beginPath(); c.arc(x - k * 0.08 + i * k * 0.16, y + k * 0.33, k * 0.055, 0, 7); c.fill(); }
  }
  function robotCiz(c, r, k, saat) {
    const [x, y0] = P(r.x, r.y), dev = r.tur === 'dev', o = k * (dev ? 0.46 : r.tur === 'zirh' ? 0.33 : r.tur === 'hizli' ? 0.24 : 0.28), y = y0 - (r.tur === 'ucan' ? k * 0.15 + Math.sin(saat * 5 + r.d) * k * 0.05 : Math.abs(Math.sin(r.d * 6)) * k * 0.05), renk = ROBOT[r.tur][0];
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y0 + o * 0.95, o * 0.8, o * 0.25, 0, 0, 7); c.fill();
    c.fillStyle = r.parla > 0 ? '#fff' : renk; c.strokeStyle = '#0a0d22'; c.lineWidth = k * 0.04;
    if (r.tur === 'ucan') { c.beginPath(); c.ellipse(x, y + o * 0.2, o * 1.35, o * 0.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#d8fff0'; c.beginPath(); c.arc(x, y, o * 0.7, Math.PI, 0); c.fill(); c.stroke(); }
    else { c.beginPath(); c.roundRect(x - o, y - o * 0.85, o * 2, o * 1.7, o * (r.tur === 'hizli' ? 0.9 : 0.45)); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - o * 0.85); c.lineTo(x, y - o * 1.3); c.stroke(); c.fillStyle = '#0a0d22'; c.beginPath(); c.roundRect(x - o * 0.72, y - o * 0.5, o * 1.44, o * 0.72, o * 0.3); c.fill(); if (r.tur === 'zirh' || dev) { c.fillStyle = '#dfe6ff'; for (const i of [-1, 1]) { c.beginPath(); c.arc(x + i * o * 0.78, y + o * 0.62, o * 0.13, 0, 7); c.fill(); } } }
    c.fillStyle = dev ? '#ff4058' : r.yavas ? '#7fc8ff' : '#fff'; for (const i of [-1, 1]) { c.beginPath(); c.arc(x + i * o * 0.34, y - o * 0.14, o * 0.16, 0, 7); c.fill(); }
    if (r.tur === 'altin') { c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const a = saat * 2 + i * 2.1, p = k * 0.045 * (1 + Math.sin(saat * 7 + i * 2)); c.beginPath(); c.arc(x + Math.cos(a) * o * 1.5, y + Math.sin(a) * o * 1.3, p, 0, 7); c.fill(); } }
    if (r.yavas) { c.strokeStyle = '#7fc8ff'; c.lineWidth = k * 0.05; c.beginPath(); c.arc(x, y, o * 1.25, 0, 7); c.stroke(); }
    if (r.can < r.azami) { c.fillStyle = '#0a0d22'; c.fillRect(x - o, y - o * 1.65, o * 2, k * 0.08); c.fillStyle = r.can / r.azami > 0.5 ? '#5dff9b' : '#ffb300'; c.fillRect(x - o, y - o * 1.65, o * 2 * Math.max(0, r.can / r.azami), k * 0.08); }
  }
})();
