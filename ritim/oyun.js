// Neon Ritim'in ekranı ve müziği. Kurallar motor.js içinde. Oyunun saati müziğin saatidir: her şey vuruşa denk gelir.
(() => {
  const M = RitimMotor;
  const TEMA = [['#12063a', '#ff4fd8', '#2ee6d0'], ['#04142e', '#2f8bff', '#ffe14d'], ['#1c0630', '#c76bff', '#5dff9b'], ['#2a0717', '#ff5a5a', '#ffb300'], ['#031f24', '#2ee6d0', '#ff4fd8'], ['#170a3c', '#8f7bff', '#3dd5ff'], ['#26061f', '#ff3da8', '#ffe14d'], ['#050b2c', '#3dd5ff', '#ff4fd8']];
  const t = { s: null, v: 0, parla: 0, sars: 0, eski: 0 };

  // ---------- Müzik: davul, bas ve ezgi burada üretilir ----------
  const AKOR = [[[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 50, 54]], [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]], [[54, 57, 61], [50, 54, 57], [57, 61, 64], [52, 56, 59]]];
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const muzik = { bas: 0, sira: 0, ctx: null, gurultu: null };
  const DONGU = 0.5;                                                  // yarım vuruşluk adımlar
  function gurultu(ne, sure, guc, ince) {
    const { ctx, ana } = Ses.ses();
    if (!muzik.gurultu) { muzik.gurultu = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); const d = muzik.gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const k = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); k.buffer = muzik.gurultu; f.type = 'highpass'; f.frequency.value = ince;
    g.gain.setValueAtTime(guc, ne); g.gain.exponentialRampToValueAtTime(0.001, ne + sure); k.connect(f).connect(g).connect(ana); k.start(ne); k.stop(ne + sure);
  }
  function calVurus(a, ne) { // a: yarım vuruş sırası
    const v = a * DONGU, olcu = Math.floor(v / 4), akor = AKOR[t.s.b.gam][olcu % 4], tam = a % 2 === 0, kat = Math.min(3, Math.floor(olcu / 2)), sn = 60 / t.s.b.hiz;
    if (tam) Ses.nota(150, ne, 0.16, { tur: 'sine', guc: 0.42, bitis: 42 });
    if (v % 4 === 1 || v % 4 === 3) gurultu(ne, 0.14, 0.13, 1500);
    if (kat > 0) gurultu(ne, 0.04, tam ? 0.03 : 0.07, 7000);
    Ses.nota(hz(akor[0] - 12), ne, sn * 0.45, { tur: 'sawtooth', guc: tam ? 0.05 : 0.075 });
    if (kat > 1) Ses.nota(hz(akor[[0, 1, 2, 1, 2, 0, 1, 2][a % 8]] + 12 + (a % 8 === 5 ? 12 : 0)), ne, sn * 0.6, { tur: 'square', guc: 0.028 });
    if (kat > 2 && a % 8 === 0) for (const n of akor) Ses.nota(hz(n), ne, sn * 3.6, { tur: 'triangle', guc: 0.035 });
  }
  // Ses saati çalışıyorsa vuruş oradan, çalışmıyorsa (ses yok) kendi saatimizden
  const sesVar = () => { const q = Ses.ses(); return q && q.ctx.state === 'running' ? q.ctx : null; };
  function bagla() { const c = sesVar(); muzik.ctx = c; if (c) { muzik.bas = c.currentTime + 0.08 - t.v * 60 / t.s.b.hiz; muzik.sira = Math.ceil(t.v / DONGU); } }

  const A = Tek.kur({
    id: 'ritim', skorNo: 70, simge: '🎧', baslik: T('Neon Ritim', 'Neon Beat'), muzik: false,
    anlat: T('Gece şehrinde neon yolda kay. Her elmas müziğin bir vuruşu: ritmi yakala, şehri ışıldat!', 'Ride the neon road at night. Every gem is a beat: catch the rhythm and light up the city!'),
    adlar: T(['İlk Vuruş', 'Mavi Bulvar', 'Mor Köprü', 'Kızıl Tünel', 'Turkuaz Hat', 'Çatı Yolu', 'Gece Yarısı', 'Yıldız Hızı'], ['First Beat', 'Blue Avenue', 'Purple Bridge', 'Red Tunnel', 'Turquoise Line', 'Rooftop Road', 'Midnight', 'Star Speed']),
    yeni: n => [
      [T('◀ ▶ ile şerit değiştir. Ekranı kaydırman da olur.', '◀ ▶ change lanes. You can also swipe.'), T('💎 Elmasları topla. 10 elmasta bir puan katlanır.', '💎 Collect gems. Every 10 in a row makes points bigger.'), T('🟥 Kırmızı duvardan kaç!', '🟥 Stay away from red walls!'), T('🌠 Şarkının ortasında bir sürpriz var…', '🌠 There is a surprise in the middle of the song…')],
      [T('⬆ Alçak çitlerin üstünden zıpla.', '⬆ Jump over the low fences.'), T('⚡ Şimşek 8 saniye iki kat puan verir.', '⚡ Lightning gives double points for 8 seconds.')],
      [T('🎵 Yarım vuruşlarda da elmas var. Kulağını aç!', '🎵 Now there are gems between the beats, too. Listen!')], [T('🚧 Bazen iki şerit birden kapanır. Açık olanı bul.', '🚧 Sometimes two lanes close. Find the open one.')],
      [T('❤️ 25 elmas üst üste toplarsan bir can geri gelir.', '❤️ Get 25 gems in a row to win back a heart.')], [T('🏙️ Hız artıyor! Gözün ileride olsun.', '🏙️ Faster now! Look far ahead.')], [T('🌃 Gece yarısı: çitler ve duvarlar sıklaştı.', '🌃 Midnight: more fences and more walls.')], [T('🌠 En hızlı parça. Ritmi bırakma!', '🌠 The fastest song. Keep the beat!')],
    ][n - 1],
    ekran(a) { document.getElementById('tuslar').hidden = !a; },
    basla(n) { t.s = M.yeni(n); t.v = 0; t.parla = t.sars = t.yagmur = 0; },
    devam() { t.v = Math.max(0, t.v - 2); bagla(); t.bekle = t.v; },          // moladan sonra iki vuruş geriden
    dur() { muzik.ctx = null; },
    adim(dt) {
      const s = t.s, c = sesVar();
      if (c && !muzik.ctx) bagla();
      if (muzik.ctx && c) {
        const y = (c.currentTime - muzik.bas) * s.b.hiz / 60;
        t.v = Math.max(t.v, y);                                     // geri gitmez
        while (muzik.sira * DONGU < y + 0.3 * s.b.hiz / 60 && muzik.sira * DONGU < s.son) { if (muzik.sira * DONGU >= y - 0.1) calVurus(muzik.sira, Math.max(c.currentTime, muzik.bas + muzik.sira * DONGU * 60 / s.b.hiz)); muzik.sira++; }
      } else t.v += dt * s.b.hiz / 60;
      if (Math.floor(t.v) !== t.eski) { t.eski = Math.floor(t.v); t.parla = 1; }
      M.adim(s, t.v, dt);
      for (const q of s.olaylar) {
        if (q.o === 'elmas' || q.o === 'guc') { const p = yer(q.s, 0); A.sac(p.x, p.y - 20, [TEMA[s.no - 1][2], '#fff'], q.o === 'guc' ? 24 : 5); if (q.o === 'guc') { Ses.cal('guc'); A.mesaj(T('⚡ İki kat puan!', '⚡ Double points!'), 1.5); } else if (Ses.ses() && sesVar()) { const k = AKOR[s.b.gam][Math.floor(t.v / 4) % 4]; Ses.nota(hz(k[s.alinan % 3] + 24), sesVar().currentTime, 0.16, { tur: 'sine', guc: 0.07 }); } if (s.kombo === 20 || s.kombo === 50 || s.kombo === 100) A.mesaj(`🔥 ${s.kombo} ${T('kombo!', 'combo!')}`, 1.3); }
        else if (q.o === 'yagmur') { Ses.cal('guc'); t.yagmur = 6; A.mesaj(T('🌠 Elmas yağmuru!', '🌠 Gem rain!'), 2); } else if (q.o === 'carp') { Ses.cal('carpma'); t.sars = 0.3; } else if (q.o === 'zipla') Ses.cal('kayma'); else if (q.o === 'can') { Ses.cal('can'); A.mesaj(T('❤️ Bir can geri geldi!', '❤️ You got a heart back!'), 1.5); }
      }
      s.olaylar.length = 0;
      A.ust(`${innerWidth < 480 ? '❤️' + s.can : '❤️'.repeat(s.can) + '🖤'.repeat(M.CAN - s.can)} 💎${s.alinan} ${s.kombo > 4 ? '🔥' + s.kombo + (M.carpan(s) > 1 ? ' ×' + M.carpan(s) : '') : ''}`);
      if (s.durum === 'bitti') A.kaybet({ baslik: T('Işıklar söndü!', 'Lights out!'), yazi: [T(`Yolun %${Math.round(t.v / s.son * 100)} kadarını geçtin.`, `You finished ${Math.round(t.v / s.son * 100)}% of the road.`), T('Engellere değil, elmaslara bak: doğru yolu onlar gösterir.', 'Look at the gems, not the walls: they show the safe way.')] });
      else if (s.durum === 'kazandi') A.kazan({ yildiz: M.yildiz(s), puan: M.puan(s), baslik: T('Şehir ışıldıyor!', 'The city is shining!'), yazi: [`💎 ${s.alinan}/${s.toplam} · 🔥 ${s.enKombo} · ❤️ ${s.can}`, ...(M.yildiz(s) < 3 ? [T('3 yıldız için elmasların %90’ını topla.', 'Get 90% of the gems for 3 stars.')] : [])] });
    },
    ciz,
  });
  document.body.insertAdjacentHTML('beforeend', `<div id="tuslar" class="yan tuslar" hidden><button class="tus genis" data-k="zip" aria-label="${T('Zıpla', 'Jump')}">⬆</button><button class="tus" data-k="sol" aria-label="${T('Sola', 'Left')}">◀</button><button class="tus" data-k="sag" aria-label="${T('Sağa', 'Right')}">▶</button></div>`);

  // ---------- Kontroller ----------
  const yap = k => { if (!A.oynuyor()) return; if (k === 'zip') M.zipla(t.s); else if (M.kay(t.s, k === 'sol' ? -1 : 1)) Ses.cal('dur'); };
  const tuslar = document.getElementById('tuslar');
  tuslar.addEventListener('pointerdown', e => { const d = e.target.closest('button'); if (!d) return; e.preventDefault(); d.classList.add('basili'); yap(d.dataset.k); });
  for (const o of ['pointerup', 'pointercancel', 'pointerout']) tuslar.addEventListener(o, e => e.target.closest('button')?.classList.remove('basili'));
  addEventListener('keydown', e => { const k = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', ArrowUp: 'zip', KeyW: 'zip', Space: 'zip' }[e.code]; if (k && !e.repeat && A.oynuyor()) { e.preventDefault(); yap(k); } });
  let kaydir = null; const tv = document.getElementById('tuval');
  tv.addEventListener('pointerdown', e => { kaydir = { x: e.clientX, y: e.clientY }; });
  tv.addEventListener('pointermove', e => { if (!kaydir) return; const x = e.clientX - kaydir.x, y = e.clientY - kaydir.y; if (Math.abs(x) > 34 && Math.abs(x) > Math.abs(y)) { yap(x < 0 ? 'sol' : 'sag'); kaydir = null; } else if (y < -34) { yap('zip'); kaydir = null; } });
  addEventListener('pointerup', () => { kaydir = null; });

  // ---------- Çizim: uzaklık (saniye) -> ekran ----------
  let W = 1, H = 1, kacX = 0, ufuk = 0, taban = 0, genis = 0;
  function yer(serit, f) { const o = 1 / (1 + Math.max(-0.35, f) * 2.6), y = ufuk + (taban - ufuk) * o; return { x: kacX + (serit - 1) * genis * o, y, o }; }
  const sehir = Array.from({ length: 34 }, (_, i) => ({ x: i / 34, g: 0.02 + Math.random() * 0.03, b: 0.25 + Math.random() * 0.75, p: Math.random() }));
  function ciz(c, w, h, saat, dt) {
    const s = t.s, [zemin, r1, r2] = TEMA[(s ? s.no : 1) - 1], dik = h > w; W = w; H = h; t.parla = Math.max(0, t.parla - dt * 3.5); t.sars = Math.max(0, t.sars - dt);
    kacX = w / 2 + (dik ? 0 : Math.min(80, w * 0.06)); ufuk = h * (dik ? 0.3 : 0.34); taban = h * (dik ? 0.7 : 0.86); genis = Math.min(dik ? w * 0.29 : w * 0.17, 210);
    const par = A.sakin ? 0.3 : t.parla;
    c.save(); if (t.sars > 0 && !A.sakin) c.translate(Math.sin(t.sars * 90) * 7, 0);
    const g = c.createLinearGradient(0, 0, 0, ufuk); g.addColorStop(0, '#04030f'); g.addColorStop(1, zemin); c.fillStyle = g; c.fillRect(-10, 0, w + 20, h);
    // elmas yağmurunda gökten ışıklar iner
    if (t.yagmur > 0) { t.yagmur -= dt; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = ((i * 0.381) % 1) * w, y = A.sakin ? (i * 0.17 % 1) * ufuk : ((i * 0.17 + saat * 0.7) % 1) * ufuk; c.strokeStyle = i % 2 ? r1 : r2; c.globalAlpha = Math.min(1, t.yagmur) * 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); } c.globalAlpha = 1; }
    // neon güneş
    const R = Math.min(w, h) * 0.2; const gg = c.createLinearGradient(0, ufuk - R, 0, ufuk); gg.addColorStop(0, r2); gg.addColorStop(1, r1); c.fillStyle = gg; c.globalAlpha = 0.85; c.beginPath(); c.arc(kacX, ufuk, R * (1 + par * 0.05), Math.PI, 0); c.fill(); c.globalAlpha = 1; c.fillStyle = zemin; for (let i = 0; i < 5; i++) c.fillRect(kacX - R * 1.1, ufuk - R * 0.12 - i * R * 0.16, R * 2.2, R * (0.07 - i * 0.011));
    // şehir: kombo arttıkça pencereler yanar
    const isik = s ? Math.min(1, s.kombo / 40) : 0.4;
    for (const b of sehir) { const bx = b.x * w, bh = b.b * ufuk * 0.52, bw = b.g * w + 8; if (Math.abs(bx + bw / 2 - kacX) < R * 0.8) continue; c.fillStyle = '#0a0820'; c.fillRect(bx, ufuk - bh, bw, bh); c.strokeStyle = b.p < 0.5 ? r1 : r2; c.globalAlpha = 0.35 + par * 0.3; c.lineWidth = 1.5; c.strokeRect(bx, ufuk - bh, bw, bh); c.globalAlpha = 0.25 + isik * 0.75; c.fillStyle = b.p < 0.5 ? r2 : r1; for (let y = ufuk - bh + 7; y < ufuk - 8; y += 13) for (let x = bx + 5; x < bx + bw - 5; x += 9) if ((x * 7 + y * 3 + b.p * 50) % 10 < 2 + isik * 6) c.fillRect(x, y, 4, 6); c.globalAlpha = 1; }
    // yer ve ızgara
    c.fillStyle = '#05030f'; c.fillRect(-10, ufuk, w + 20, h - ufuk);
    const sn = s ? 60 / s.b.hiz : 0.6, v = s ? t.v : 0;
    c.strokeStyle = r1; c.globalAlpha = 0.28; c.lineWidth = 1.5; for (let i = -9; i <= 9; i++) { const a = yer(1 + i * 1.5 + 0.0, 40), b = yer(1 + i * 1.5, -0.35); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    c.globalAlpha = 1;
    const kenar = f => [yer(-0.5, f), yer(2.5, f)], [u1, u2] = kenar(30), [a1, a2] = kenar(-0.35);
    c.fillStyle = zemin; c.beginPath(); c.moveTo(u1.x, u1.y); c.lineTo(u2.x, u2.y); c.lineTo(a2.x, a2.y); c.lineTo(a1.x, a1.y); c.fill();
    for (let i = 8; i >= 0; i--) { const f = (Math.ceil(v) + i - v) * sn, [p, q] = kenar(f); c.strokeStyle = (Math.ceil(v) + i) % 4 ? r1 : r2; c.globalAlpha = Math.min(1, p.o * 1.4) * ((Math.ceil(v) + i) % 4 ? 0.35 : 0.8); c.lineWidth = 4 * p.o; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
    c.globalAlpha = 1;
    for (const k of [-0.5, 0.5, 1.5, 2.5]) { const p = yer(k, 30), q = yer(k, -0.35), dis = k < 0 || k > 2; c.strokeStyle = dis ? r2 : r1; c.globalAlpha = dis ? 0.35 + par * 0.3 : 0.35; c.lineWidth = dis ? 12 : 3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); if (dis) { c.globalAlpha = 1; c.lineWidth = 3.5; c.stroke(); } }
    c.globalAlpha = 1;
    if (s) {
      let cizildi = false;
      const gorunen = s.nesne.filter(q => !q.bitti && (q.v - v) * sn < 2.6 && (q.v - v) * sn > -0.3).reverse();
      for (const q of gorunen) { const f = (q.v - v) * sn; if (f < 0 && !cizildi) { kayakci(c, s, r1, r2, saat); cizildi = true; } nesneCiz(c, q, f, r1, r2, saat); }
      if (!cizildi) kayakci(c, s, r1, r2, saat);
      if (t.v < M.GIRIS - 1 && A.oynuyor()) { const k = Math.ceil(M.GIRIS - t.v) - 1; if (k <= 3 && k > 0) { c.font = `900 ${Math.min(w, h) * 0.2}px system-ui`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = r1; c.lineWidth = 10; c.strokeText(k, kacX, h * 0.42); c.fillText(k, kacX, h * 0.42); } }
      c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(0, 0, w, 5); c.fillStyle = r2; c.fillRect(0, 0, w * Math.min(1, t.v / s.son), 5);
      if (s.guc > 0) { c.strokeStyle = '#ffe14d'; c.globalAlpha = 0.5; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.globalAlpha = 1; }
    }
    c.restore();
  }
  function nesneCiz(c, q, f, r1, r2, saat) {
    const p = yer(q.s, f), b = genis * p.o; c.globalAlpha = Math.min(1, (2.6 - f) * 2);
    if (q.tur === 'duvar') { const y = b * 0.62; c.fillStyle = 'rgba(255,40,70,.35)'; c.fillRect(p.x - b * 0.44, p.y - y, b * 0.88, y); c.strokeStyle = '#ff4058'; c.lineWidth = Math.max(1.5, 5 * p.o); c.strokeRect(p.x - b * 0.44, p.y - y, b * 0.88, y); c.beginPath(); c.moveTo(p.x - b * 0.2, p.y - y * 0.75); c.lineTo(p.x + b * 0.2, p.y - y * 0.25); c.moveTo(p.x + b * 0.2, p.y - y * 0.75); c.lineTo(p.x - b * 0.2, p.y - y * 0.25); c.stroke(); }
    else if (q.tur === 'cit') { const y = b * 0.2; c.fillStyle = '#ffb300'; c.fillRect(p.x - b * 0.45, p.y - y, b * 0.9, y * 0.55); c.fillStyle = '#1b1238'; for (let i = 0; i < 4; i++) c.fillRect(p.x - b * 0.4 + i * b * 0.22, p.y - y, b * 0.09, y * 0.55); c.fillStyle = '#ffb300'; c.fillRect(p.x - b * 0.42, p.y - y, b * 0.05, y); c.fillRect(p.x + b * 0.37, p.y - y, b * 0.05, y); }
    else { const z = (q.hava ? 0.62 : 0.24) * b, k = b * 0.15 * (q.tur === 'guc' ? 1.5 : 1), y = p.y - z; c.fillStyle = q.tur === 'guc' || q.bonus ? '#ffe14d' : r2; c.globalAlpha *= 0.25; c.beginPath(); c.arc(p.x, y, k * 2, 0, 7); c.fill(); c.globalAlpha = Math.min(1, (2.6 - f) * 2); c.beginPath(); if (q.tur === 'guc') { c.moveTo(p.x + k * 0.2, y - k * 1.3); c.lineTo(p.x - k * 0.7, y + k * 0.2); c.lineTo(p.x, y + k * 0.2); c.lineTo(p.x - k * 0.2, y + k * 1.3); c.lineTo(p.x + k * 0.8, y - k * 0.3); c.lineTo(p.x + k * 0.1, y - k * 0.3); } else { const d = Math.abs(Math.cos(saat * 3 + q.v)) * 0.5 + 0.5; c.moveTo(p.x, y - k * 1.2); c.lineTo(p.x + k * d, y); c.lineTo(p.x, y + k * 1.2); c.lineTo(p.x - k * d, y); } c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, 2.5 * p.o); c.stroke(); }
    c.globalAlpha = 1;
  }
  // Uçan kaykayda kulaklıklı kayakçı (arkadan)
  function kayakci(c, s, r1, r2, saat) {
    const p = yer(s.x, 0), o = genis / 170, h = s.hava > 0 ? Math.sin(Math.PI * (1 - s.hava / M.UCUS)) * 95 : 0, yat = (s.serit - s.x) * 0.5;
    if (s.korun > 0 && !A.sakin && Math.floor(saat * 12) % 2) c.globalAlpha = 0.4;
    c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(p.x, p.y, 42 * o, 9 * o, 0, 0, 7); c.fill();
    c.save(); c.translate(p.x, p.y - (14 + h + Math.sin(saat * 6) * 2) * o); c.rotate(yat); c.scale(o, o); c.lineCap = c.lineJoin = 'round';
    c.fillStyle = r2; c.globalAlpha *= 0.35; c.beginPath(); c.ellipse(0, 8, 50, 11, 0, 0, 7); c.fill(); c.globalAlpha = c.globalAlpha / 0.35;
    c.fillStyle = '#171138'; c.strokeStyle = r2; c.lineWidth = 4; c.beginPath(); c.roundRect(-46, -5, 92, 11, 6); c.fill(); c.stroke();
    c.strokeStyle = '#2b2f63'; c.lineWidth = 15; c.beginPath(); c.moveTo(-17, -8); c.lineTo(-11, -34); c.moveTo(17, -8); c.lineTo(11, -34); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(-22, -8); c.lineTo(-14, -8); c.moveTo(14, -8); c.lineTo(22, -8); c.stroke();
    c.fillStyle = r1; c.beginPath(); c.roundRect(-23, -80, 46, 50, 14); c.fill(); c.strokeStyle = r1; c.lineWidth = 12; c.beginPath(); c.moveTo(-20, -68); c.lineTo(-38, -50 - yat * 20); c.moveTo(20, -68); c.lineTo(38, -50 + yat * 20); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(3, -70); c.lineTo(-7, -54); c.lineTo(7, -54); c.lineTo(-3, -40); c.stroke();
    c.fillStyle = '#241a4d'; c.beginPath(); c.arc(0, -98, 21, 0, 7); c.fill(); c.strokeStyle = r2; c.lineWidth = 6; c.beginPath(); c.arc(0, -98, 23, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = r2; c.beginPath(); c.roundRect(-30, -106, 11, 20, 5); c.roundRect(19, -106, 11, 20, 5); c.fill();
    c.restore(); c.globalAlpha = 1;
  }
})();
