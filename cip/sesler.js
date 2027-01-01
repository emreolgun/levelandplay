// Çip Ekibi'nin sesleri: 30 çip, her birinin A ve B ritmi. Bütün sesler burada üretilir, kayıt ya da hazır parça yok.
const CipSes = (() => {
  // Dünyalar: hız ve dört ölçülük akorlar (MIDI notaları)
  const DUNYA = [
    { hiz: 100, akor: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] },
    { hiz: 84, akor: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]] },
    { hiz: 120, akor: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]] },
  ];
  // 16 adım = 1 ölçü. Rakam: akorun kaçıncı sesi (3'ten sonrası bir oktav üstü). İki ölçü varsa sırayla çalınır.
  const DESEN = {
    kik: ['0...0...0...0...', '0..0..0...0.0...'], alkis: ['....0.......0...', '....0.......0.00'], zil: ['..0...0...0...0.', '0.000.000.000.00'], tom: ['..........0.1.2.', '0..0..1...2..2..'],
    derin: ['0.......0.......', '0.....0.0.....2.'], zipzip: ['0.3.0.3.0.3.0.3.', '0..3..0.3..0..3.'], robobas: ['0..0..0...0.....', '0.00..0.0.00..3.'], kaydirak: ['0...........2...', '0.....3.....2...'],
    piyano: ['0.......0.......', '0..0..0...0..0..'], arp: ['0.1.2.3.2.1.2.1.', '0123210123435432'], flut: ['5.....4.3.......4.....3.2.......', '3.4.5...5.4.3...2.3.4...7.......'], gitar: ['0..2..3...2.1...', '3.2.0.2.3...5.3.'],
    lazer: ['........0.......................', '......0.......0.'], balon: ['0..1..2.........', '0.1.2.3...2.1.0.'], ruzgar: ['0...............................', '0.......0.......'], radar: ['0...............', '0.....0.....0...'],
    uu: ['0...............', '0.......2.......'], aa: ['0.......1.....2.', '2...1...0.......'], hey: ['............0...', '....0.......0.0.'], dumda: ['0..0.0..1..1.0..', '0.0.1.0.2.0.1.0.'],
    can: ['0..0..0...0.0...', '0.1.0.0.1.0.0.1.'], tuzluk: ['0.010.010.010.01', '0..00..00..00.0.'], kurbaga: ['0.....1.........', '0...1...0.1.0...'], tuba: ['0...2...0...2...', '0..0..2.1...2...'],
    keman: ['3...............4.......5.......', '5.4.3...4.3.2...3.......5.......'], ksilofon: ['3.5.4.3...4.5...', '5.5.4.4.3.3.4...'], siren: ['0...............................', '0...............'], plak: ['....0.1.........', '0.1...0.1.0.1...'],
    miyav: ['........0.......', '0.......0...1...'], bipbop: ['0.1...0.1.1.....', '0.0.1.2.0.1.2.1.'],
  };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  let bag = null;
  function kur() {
    const q = Ses.ses(); if (!q) return null;
    if (bag && bag.ctx === q.ctx) return bag;
    const { ctx, ana } = q, yol = ctx.createDynamicsCompressor(), yanki = ctx.createDelay(1), geri = ctx.createGain(), gur = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = gur.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    yol.threshold.value = -16; yol.ratio.value = 5; const son = ctx.createGain(); son.gain.value = 0.85; yol.connect(son).connect(ana);
    yanki.delayTime.value = 0.28; geri.gain.value = 0.32; yanki.connect(geri).connect(yanki); geri.connect(yol);
    return bag = { ctx, yol, yanki, gur };
  }
  // Zarf: atak, tutma, sönme. yanki: yankıya giden pay
  function zarf(ne, sure, guc, atak, pay = 0) {
    const { ctx, yol, yanki } = bag, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ne); g.gain.linearRampToValueAtTime(guc, ne + atak); g.gain.exponentialRampToValueAtTime(0.0008, ne + sure); g.connect(yol);
    if (pay) { const p = ctx.createGain(); p.gain.value = pay; g.connect(p).connect(yanki); }
    return g;
  }
  function suzgec(tur, f, q = 1) { const s = bag.ctx.createBiquadFilter(); s.type = tur; s.frequency.value = f; s.Q.value = q; return s; }
  function ton(ne, sure, f, o = {}) {
    const k = bag.ctx.createOscillator(), g = zarf(ne, sure, o.guc ?? 0.15, o.atak ?? 0.005, o.yanki);
    k.type = o.tur || 'sine'; k.frequency.setValueAtTime(f, ne); if (o.bitis) k.frequency.exponentialRampToValueAtTime(o.bitis, ne + (o.kay ?? sure));
    if (o.titre) { const l = bag.ctx.createOscillator(), m = bag.ctx.createGain(); l.frequency.value = 5.5; m.gain.value = f * o.titre; l.connect(m).connect(k.frequency); l.start(ne); l.stop(ne + sure); }
    if (o.alcak) { const s = suzgec('lowpass', o.alcak, o.q || 1); if (o.alcakBitis) { s.frequency.setValueAtTime(o.alcak, ne); s.frequency.exponentialRampToValueAtTime(o.alcakBitis, ne + sure * 0.8); } k.connect(s).connect(g); } else k.connect(g);
    k.start(ne); k.stop(ne + sure);
  }
  function hisir(ne, sure, guc, tur, f, o = {}) {
    const k = bag.ctx.createBufferSource(), s = suzgec(tur, f, o.q || 1); k.buffer = bag.gur; k.loop = true;
    if (o.bitis) { s.frequency.setValueAtTime(f, ne); s.frequency.exponentialRampToValueAtTime(o.bitis, ne + sure * 0.5); s.frequency.exponentialRampToValueAtTime(f, ne + sure); }
    k.connect(s).connect(zarf(ne, sure, guc, o.atak ?? 0.002, o.yanki)); k.start(ne); k.stop(ne + sure);
  }
  // İnsan sesi gibi: testere dalgası, ağız biçimini veren süzgeçlerden geçer
  const AGIZ = { u: [[320, 1], [850, 0.35]], a: [[740, 1], [1180, 0.7], [2500, 0.25]], e: [[500, 1], [1800, 0.6], [2500, 0.3]], m: [[260, 1], [950, 0.12]] };
  function soyle(ne, sure, f, agiz, o = {}) {
    const k = bag.ctx.createOscillator(), l = bag.ctx.createOscillator(), m = bag.ctx.createGain(), g = zarf(ne, sure, o.guc ?? 0.3, o.atak ?? 0.05, o.yanki);
    k.type = 'sawtooth'; k.frequency.setValueAtTime(f * (o.bas || 1), ne); k.frequency.exponentialRampToValueAtTime(f, ne + 0.07); if (o.bitis) k.frequency.exponentialRampToValueAtTime(f * o.bitis, ne + sure);
    l.frequency.value = 5; m.gain.value = f * 0.008; l.connect(m).connect(k.frequency);
    for (const [fr, p] of AGIZ[agiz]) { const s = suzgec('bandpass', fr, 7), a = bag.ctx.createGain(); a.gain.value = p * 2.2; k.connect(s).connect(a).connect(g); }
    k.start(ne); k.stop(ne + sure); l.start(ne); l.stop(ne + sure);
  }
  const CAL = {
    kik: t => { ton(t, 0.26, 150, { bitis: 42, kay: 0.12, guc: 0.75 }); hisir(t, 0.02, 0.12, 'highpass', 2000); },
    alkis: t => [0, 0.012, 0.026].forEach((d, i) => hisir(t + d, i === 2 ? 0.16 : 0.03, 0.75, 'bandpass', 1500, { q: 1.2 })),
    zil: t => hisir(t, 0.06, 0.16, 'highpass', 8000),
    tom: (t, n) => ton(t, 0.28, [210, 160, 115][n % 3], { bitis: [110, 85, 62][n % 3], guc: 0.5 }),
    derin: (t, n, a, v) => ton(t, v * 1.7, hz(a(n) - 24), { tur: 'triangle', guc: 0.42, atak: 0.02 }),
    zipzip: (t, n, a) => ton(t, 0.17, hz(a(n) - 24), { tur: 'square', guc: 0.17, alcak: 900, alcakBitis: 200 }),
    robobas: (t, n, a) => ton(t, 0.3, hz(a(n) - 24), { tur: 'sawtooth', guc: 0.26, alcak: 1600, alcakBitis: 120, q: 9 }),
    kaydirak: (t, n, a, v) => ton(t, v * 1.5, hz(a(n) - 12), { bitis: hz(a(n) - 24), kay: 0.35, guc: 0.4, tur: 'triangle' }),
    piyano: (t, n, a, v) => [0, 1, 2].forEach(i => { ton(t, v * 1.3, hz(a(i)), { tur: 'triangle', guc: 0.1, yanki: 0.15 }); ton(t, 0.3, hz(a(i) + 12), { guc: 0.04 }); }),
    arp: (t, n, a) => ton(t, 0.16, hz(a(n) + 12), { tur: 'square', guc: 0.085, alcak: 2600, yanki: 0.35 }),
    flut: (t, n, a, v) => { ton(t, v * 1.1, hz(a(n) + 12), { guc: 0.13, atak: 0.05, titre: 0.008, yanki: 0.3 }); hisir(t, 0.1, 0.02, 'bandpass', 3000, { atak: 0.03 }); },
    gitar: (t, n, a) => ton(t, 0.5, hz(a(n)), { tur: 'sawtooth', guc: 0.17, alcak: 3200, alcakBitis: 250, yanki: 0.2 }),
    lazer: t => ton(t, 0.32, 2400, { bitis: 130, tur: 'sawtooth', guc: 0.19, alcak: 4000, yanki: 0.5 }),
    balon: (t, n) => ton(t, 0.1, 340 + n * 90, { bitis: 900 + n * 180, guc: 0.2, yanki: 0.25 }),
    ruzgar: (t, n, a, v) => hisir(t, v * 3.6, 0.5, 'bandpass', 350, { bitis: 2600, q: 2.5, atak: v, yanki: 0.2 }),
    radar: (t, n, a) => ton(t, 0.5, hz(a(2) + 24), { guc: 0.11, yanki: 0.7 }),
    uu: (t, n, a, v) => [0, 2].forEach(i => soyle(t, v * (n ? 1.9 : 3.6), hz(a(i + (n ? 1 : 0))), 'u', { guc: 0.2, atak: 0.15, yanki: 0.2 })),
    aa: (t, n, a, v) => soyle(t, v * 1.5, hz(a(n) + 12), 'a', { guc: 0.2, atak: 0.06, yanki: 0.3 }),
    hey: (t, n, a) => { for (const d of [0, 0.15]) soyle(t, 0.26, hz(a(0) + d * 2), 'e', { guc: 0.34, atak: 0.015, bas: 0.8, bitis: 0.8 }); hisir(t, 0.05, 0.05, 'highpass', 2500); },
    can: (t, n) => { for (const f of [560, 845]) ton(t, 0.16, f * (n ? 1.26 : 1), { tur: 'square', guc: 0.1, alcak: 3000 }); },
    tuzluk: (t, n) => hisir(t, n ? 0.05 : 0.09, n ? 0.16 : 0.3, 'bandpass', 5500, { q: 1.5, atak: 0.015 }),
    kurbaga: (t, n, a, v) => { const d = v / 3; for (let i = 0; i < (n ? 2 : 4); i++) ton(t + i * d, d * 1.1, hz(a(0) - 24), { tur: 'sawtooth', guc: 0.2, alcak: 180, alcakBitis: 1300, q: 8, atak: 0.02 }); },
    tuba: (t, n, a, v) => ton(t, v * 0.75, hz(a(n) - 24), { tur: 'sawtooth', guc: 0.34, alcak: 520, atak: 0.045, titre: 0.006 }),
    keman: (t, n, a, v) => { for (const k of [0.997, 1.004]) ton(t, v * (n === 3 ? 3.4 : 1.7), hz(a(n)) * k, { tur: 'sawtooth', guc: 0.09, atak: 0.16, alcak: 2400, titre: 0.007, yanki: 0.3 }); },
    ksilofon: (t, n, a) => { ton(t, 0.22, hz(a(n) + 12), { guc: 0.2, yanki: 0.15 }); ton(t, 0.07, hz(a(n) + 12) * 3.9, { guc: 0.08 }); },
    siren: (t, n, a, v) => { for (let i = 0; i < 4; i++) ton(t + i * v, v * 1.02, i % 2 ? 620 : 930, { bitis: i % 2 ? 930 : 620, tur: 'triangle', guc: 0.1, atak: 0.03, yanki: 0.3 }); },
    plak: (t, n) => { hisir(t, 0.13, 0.9, 'bandpass', n ? 2600 : 700, { bitis: n ? 600 : 3000, q: 4, atak: 0.02 }); ton(t, 0.12, n ? 700 : 220, { bitis: n ? 180 : 800, tur: 'sawtooth', guc: 0.08 }); },
    miyav: (t, n) => { soyle(t, 0.42, n ? 620 : 520, 'e', { guc: 0.3, atak: 0.06, bas: 0.7, bitis: 0.6, yanki: 0.2 }); soyle(t + 0.1, 0.34, n ? 640 : 560, 'a', { guc: 0.2, atak: 0.1, bitis: 0.6 }); },
    bipbop: (t, n, a) => { for (const k of [1, 1.5]) ton(t, 0.13, hz(a(n)) * k, { tur: 'square', guc: 0.1, alcak: [900, 1700, 2600][n % 3], q: 10 }); },
    dumda: (t, n, a) => soyle(t, 0.2, hz(a(n) - 12), n ? 'a' : 'm', { guc: n ? 0.24 : 0.42, atak: 0.012, bas: 0.9 }),
  };
  // Bu adımda çalacak ses var mı; varsa nota sırası, yoksa -1
  function adim(id, b, sira) { const d = DESEN[id][b]; const h = d[sira % d.length]; return h === '.' ? -1 : +h; }
  function cal(id, n, ne, dunya, sira) {
    if (!kur()) return;
    const D = DUNYA[dunya], ak = D.akor[Math.floor(sira / 16) % 4], a = i => ak[i % 3] + 12 * Math.floor(i / 3);
    CAL[id](ne, n, a, 60 / D.hiz);
  }
  return { DUNYA, DESEN, kur, adim, cal };
})();
if (typeof module !== 'undefined') module.exports = CipSes;
