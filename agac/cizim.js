// Ağacın ve süslerin çizimi. Ağacın kendi ölçüsü: x -250..250 (orta 0), y 0..660 (taban 650).
const AgacCizim = (() => {
  const RENK = { k: ['#e2343f', '#a31d27'], m: ['#3a86ff', '#1d55b0'], s: ['#ffc933', '#c98f0c'], p: ['#9b5de5', '#6531a8'] };
  const AGACLAR = { yesil: ['#1f7a52', '#2b9566'], beyaz: ['#c3d5ea', '#e9f1fb'], mavi: ['#2b5f9e', '#3f7fc8'], pembe: ['#c9588a', '#e982ae'] };
  const TEPELER = ['yildiz', 'kalp', 'kar'];
  // her kat: üst y, alt y, alttaki yarı genişlik
  const KATLAR = [[345, 575, 248], [240, 455, 212], [135, 345, 172], [45, 240, 128]];

  const yuvar = (c, x, y, rx, ry, renk, aci = 0) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, aci, 0, 7); c.fill(); };

  function sus(c, kod, x, y, r) {
    const [acik, koyu] = RENK[kod[1]];
    c.save(); c.translate(x, y); c.scale(r / 30, r / 30);
    c.lineJoin = c.lineCap = 'round';
    if (kod[0] === 't') {
      c.fillStyle = '#d9a520'; c.fillRect(-6, -32, 12, 9);
      c.strokeStyle = '#d9a520'; c.lineWidth = 3; c.beginPath(); c.arc(0, -34, 4, 0, 7); c.stroke();
      yuvar(c, 0, 0, 26, 26, koyu); yuvar(c, -1, -2, 24, 23, acik);
      yuvar(c, -9, -10, 6, 8, 'rgba(255,255,255,.75)', 0.6);
    } else if (kod[0] === 'z') {
      c.strokeStyle = koyu; c.lineWidth = 4; c.beginPath(); c.arc(0, -28, 5, 0, 7); c.stroke();
      yuvar(c, 0, 23, 6.5, 6.5, '#5b3b12');
      c.fillStyle = acik; c.strokeStyle = koyu; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(-26, 19); c.quadraticCurveTo(-16, 8, -16, -7); c.quadraticCurveTo(-14, -25, 0, -25);
      c.quadraticCurveTo(14, -25, 16, -7); c.quadraticCurveTo(16, 8, 26, 19); c.closePath(); c.fill(); c.stroke();
      yuvar(c, -7, -6, 3.5, 10, 'rgba(255,255,255,.7)', 0.15);
    } else {
      const baston = () => { c.beginPath(); c.moveTo(-9, 27); c.lineTo(-9, -10); c.arc(3, -12, 12, Math.PI, 0.15); };
      c.strokeStyle = koyu; c.lineWidth = 17; baston(); c.stroke();
      c.strokeStyle = acik; c.lineWidth = 12; baston(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 5;
      for (const [a, b, p, q] of [[-14, 23, -4, 17], [-14, 10, -4, 4], [-14, -3, -4, -9], [-7, -19, 2, -12 - 6], [7, -25, 8, -16]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(p, q); c.stroke(); }
    }
    c.restore();
  }

  function tepe(c, tur, yanik, saat = 0) {
    c.save(); c.translate(0, 40);
    if (yanik) {
      const g = c.createRadialGradient(0, 0, 5, 0, 0, 85 + Math.sin(saat * 4) * 8);
      g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(1, 'rgba(255,220,120,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 95, 0, 7); c.fill();
    }
    c.lineJoin = c.lineCap = 'round'; c.lineWidth = 5; c.beginPath();
    if (tur === 'kalp') {
      c.moveTo(0, 28); c.bezierCurveTo(-44, -4, -24, -38, 0, -15); c.bezierCurveTo(24, -38, 44, -4, 0, 28);
      c.fillStyle = '#ff6b8f'; c.strokeStyle = '#fff'; c.stroke(); c.fill();
    } else if (tur === 'kar') {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, n = (u, s) => [Math.sin(a + s) * u, -Math.cos(a + s) * u];
        c.moveTo(0, 0); c.lineTo(...n(32, 0)); c.moveTo(...n(31, 0.32)); c.lineTo(...n(20, 0)); c.lineTo(...n(31, -0.32));
      }
      c.strokeStyle = '#8fc4f2'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    } else {
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, u = i % 2 ? 15 : 34; c.lineTo(Math.cos(a) * u, Math.sin(a) * u); }
      c.closePath(); c.fillStyle = yanik ? '#ffdf6b' : '#ffc933'; c.strokeStyle = '#c98f0c'; c.stroke(); c.fill();
    }
    c.restore();
  }

  function agac(c, renk = 'yesil') {
    const [koyu, acik] = AGACLAR[renk] || AGACLAR.yesil;
    c.fillStyle = '#6b4526'; c.fillRect(-22, 560, 44, 50);
    c.fillStyle = '#b5333c'; c.beginPath(); c.moveTo(-58, 592); c.lineTo(58, 592); c.lineTo(44, 650); c.lineTo(-44, 650); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(-60, 588, 120, 13);
    KATLAR.forEach(([ust, alt, g], k) => {
      c.fillStyle = k % 2 ? acik : koyu;
      c.beginPath(); c.moveTo(0, ust); c.quadraticCurveTo(g * 0.35, alt - 70, g, alt - 8);
      const n = 6, w = (g * 2) / n;
      for (let i = 0; i < n; i++) c.quadraticCurveTo(g - w * (i + 0.5), alt + 26, g - w * (i + 1), alt - 8);
      c.quadraticCurveTo(-g * 0.35, alt - 70, 0, ust); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 0.9;
      for (const y of [-1, 1]) { c.beginPath(); c.moveTo(y * g * 0.97, alt - 10); c.quadraticCurveTo(y * g * 0.72, alt - 25, y * g * 0.56, alt - 44); c.stroke(); }
      c.globalAlpha = 1;
    });
  }

  // (x, y) ağacın üstünde mi?
  const icinde = (x, y) => KATLAR.some(([ust, alt, g]) => y > ust + 12 && y < alt + 8 && Math.abs(x) < g * Math.pow((y - ust) / (alt - ust), 0.95) + 6);

  // Serbest tasarım: { renk, tepe, susler: [[kod, x, y], ...] }
  function tasarim(c, t, saat = 0, yanik = true) {
    agac(c, t.renk);
    for (const [kod, x, y] of t.susler) sus(c, kod, x, y, 24);
    tepe(c, t.tepe, yanik, saat);
  }

  return { RENK, AGACLAR, TEPELER, sus, tepe, agac, icinde, tasarim };
})();
