// Ana sayfanın mevsimi tarihe göre kendiliğinden değişir.
// Denemek için adresin sonuna ekle: ?mevsim=kis | ilkbahar | yaz | sonbahar
const Mevsim = (() => {
  const ADLAR = ['kis', 'ilkbahar', 'yaz', 'sonbahar'];
  const bul = tarih => ADLAR[Math.floor(((tarih.getMonth() + 1) % 12) / 3)]; // Aralık-Ocak-Şubat kış
  const istenen = new URLSearchParams(location.search).get('mevsim');
  const ad = ADLAR.includes(istenen) ? istenen : bul(new Date());
  document.documentElement.dataset.mevsim = ad;

  const GOK = { kis: ['#14233f', '#4a6a9c'], ilkbahar: ['#8fd0f5', '#e6f6fb'], yaz: ['#5cc0f2', '#c5ecfa'], sonbahar: ['#f6b66b', '#fde6bd'] };
  const ZEMIN = { kis: ['#9db8da', '#f4f8ff'], ilkbahar: ['#9ed67e', '#e9f7dc'], yaz: ['#f3d68f', '#fdf1d3'], sonbahar: ['#d99a55', '#fbeeda'] };
  const taneler = Array.from({ length: 60 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2.2]);
  const YAPRAK = ['#d9480f', '#e8890c', '#c92a2a', '#a65e1a'];

  const yuvar = (c, x, y, rx, ry, renk, aci = 0) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, aci, 0, 7); c.fill(); };

  function bulut(c, x, y, o) {
    for (const [dx, dy, r] of [[-26, 4, 18], [0, -6, 25], [27, 4, 19], [0, 9, 22]]) yuvar(c, x + dx * o, y + dy * o, r * o * 1.2, r * o * 0.8, 'rgba(255,255,255,.9)');
  }
  function gunes(c, x, y, r, z) {
    c.strokeStyle = '#ffd84d'; c.lineWidth = r * 0.16; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + z * 0.1;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); c.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); c.stroke();
    }
    yuvar(c, x, y, r, r, '#ffd84d');
  }
  function agac(c, x, y, o, renkler) {
    c.fillStyle = '#7a4e2d'; c.beginPath(); c.moveTo(x - 9 * o, y); c.lineTo(x - 5 * o, y - 70 * o); c.lineTo(x + 5 * o, y - 70 * o); c.lineTo(x + 9 * o, y); c.fill();
    [[-28, -78, 27], [28, -78, 27], [0, -106, 32], [0, -74, 30], [-14, -94, 20], [18, -98, 18]].forEach(([dx, dy, r], i) => yuvar(c, x + dx * o, y + dy * o, r * o, r * o, renkler[i % renkler.length]));
  }
  function cam(c, x, y, o) {
    c.fillStyle = '#6b4526'; c.fillRect(x - 6 * o, y - 16 * o, 12 * o, 16 * o);
    for (const [ust, en, boy] of [[-58, 42, 46], [-90, 33, 42], [-118, 23, 36]]) {
      c.fillStyle = '#2b6e56'; c.beginPath(); c.moveTo(x - en * o, y + (ust + boy) * o); c.lineTo(x, y + ust * o); c.lineTo(x + en * o, y + (ust + boy) * o); c.fill();
      c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x - en * 0.42 * o, y + (ust + boy * 0.42) * o); c.lineTo(x, y + ust * o); c.lineTo(x + en * 0.42 * o, y + (ust + boy * 0.42) * o); c.quadraticCurveTo(x, y + (ust + boy * 0.3) * o, x - en * 0.42 * o, y + (ust + boy * 0.42) * o); c.fill();
    }
  }
  function ev(c, x, y, o) {
    c.fillStyle = '#8b3a3a'; c.fillRect(x - 42 * o, y - 50 * o, 84 * o, 50 * o);
    c.fillStyle = '#5b4636'; c.fillRect(x + 16 * o, y - 98 * o, 14 * o, 32 * o);
    c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x - 54 * o, y - 46 * o); c.lineTo(x, y - 94 * o); c.lineTo(x + 54 * o, y - 46 * o); c.closePath(); c.fill();
    c.fillRect(x + 13 * o, y - 102 * o, 20 * o, 7 * o);
    c.fillStyle = '#ffd166'; for (const dx of [-30, 12]) c.fillRect(x + dx * o, y - 38 * o, 18 * o, 18 * o);
    c.fillStyle = '#4a2a1c'; c.fillRect(x - 8 * o, y - 28 * o, 15 * o, 28 * o);
  }
  function palmiye(c, x, y, o, z) {
    c.strokeStyle = '#a06a3a'; c.lineWidth = 11 * o; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6 * o, y - 60 * o, x + 24 * o, y - 112 * o); c.stroke();
    for (let i = 0; i < 6; i++) yuvar(c, x + 24 * o + Math.cos(i * 1.05 + 0.2) * 28 * o, y - 112 * o + Math.sin(i * 1.05 + 0.2) * 17 * o, 31 * o, 8 * o, i % 2 ? '#2f9e6e' : '#1f7a52', i * 1.05 + 0.2 + Math.sin(z) * 0.04);
  }
  function cicek(c, x, y, o, renk) {
    c.strokeStyle = '#3c9a4b'; c.lineWidth = 3 * o; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 17 * o); c.stroke();
    for (let i = 0; i < 5; i++) yuvar(c, x + Math.cos(i * 1.257) * 5.5 * o, y - 20 * o + Math.sin(i * 1.257) * 5.5 * o, 4.6 * o, 4.6 * o, renk);
    yuvar(c, x, y - 20 * o, 3.6 * o, 3.6 * o, '#ffd84d');
  }

  // Gök, uzaktaki ve yakındaki manzara
  function arka(c, w, h, z) {
    const g = c.createLinearGradient(0, 0, 0, h), o = Math.min(1, w / 700);
    g.addColorStop(0, GOK[ad][0]); g.addColorStop(1, GOK[ad][1]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (ad === 'yaz') {
      gunes(c, w * 0.1, h * 0.42, 27, z);
      c.fillStyle = '#2f9fd6'; c.fillRect(0, h - 105, w, 105);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < w / 70; i++) { const x = (i * 70 + z * 9) % (w + 60) - 30, y = h - 92 + (i % 3) * 15; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.stroke(); }
    }
    if (ad === 'ilkbahar') gunes(c, w * 0.1, h * 0.42, 23, z);
    if (ad === 'ilkbahar' || ad === 'yaz') for (const [x, y, q] of [[0.3, 0.52, 0.8], [0.72, 0.42, 1], [0.95, 0.58, 0.7]]) bulut(c, ((x + z * 0.004) % 1.2 - 0.1) * w, y * h, q * o);
    c.fillStyle = ZEMIN[ad][0];
    c.beginPath(); c.ellipse(w * 0.8, h + 40, w * 0.6, ad === 'yaz' ? 95 : 120, 0, 0, 7); c.fill();
    if (ad === 'ilkbahar') { agac(c, w * 0.9, h - 45, o * 1.15, ['#f7a8c4', '#fbc6d8', '#f48fb1']); agac(c, w * 0.08, h - 12, o * 0.9, ['#7cc35f', '#93d376']); }
    if (ad === 'sonbahar') { agac(c, w * 0.9, h - 45, o * 1.15, ['#e8890c', '#d9480f', '#f2a53a']); agac(c, w * 0.08, h - 12, o * 0.95, ['#c92a2a', '#e8590c']); }
    if (ad === 'kis') { cam(c, w * 0.93, h - 50, o * 0.9); cam(c, w * 0.86, h - 60, o * 0.7); ev(c, w * 0.775, h - 60, o * 0.8); }
    if (ad === 'yaz') palmiye(c, w * 0.88, h - 35, o * 1.2, z);
    c.fillStyle = ZEMIN[ad][1];
    c.beginPath(); c.ellipse(w * 0.45, h + 50, w * 0.85, 100, 0, 0, 7); c.fill();
    if (ad === 'kis') { cam(c, w * 0.08, h - 18, o * 1.1); cam(c, w * 0.2, h - 32, o * 0.8); }
    if (ad === 'ilkbahar') ['#e2343f', '#9b5de5', '#ff8fab', '#3a86ff', '#ff922b', '#e2343f'].forEach((r, i) => cicek(c, w * [0.05, 0.14, 0.2, 0.8, 0.87, 0.95][i], h - 6 - (i % 2) * 12, 1.1, r));
    if (ad === 'sonbahar') for (let i = 0; i < 14; i++) yuvar(c, ((i * 0.618) % 1) * w, h - 5 - (i % 3) * 9, 7, 3.5, YAPRAK[i % 4], i);
    if (ad === 'yaz') {
      const x = w * 0.13, y = h - 20; // kumdan kale
      c.fillStyle = '#dcae5c';
      for (const [dx, b] of [[-24, 30], [0, 44], [24, 30]]) { c.fillRect(x + (dx - 11) * o, y - b * o, 22 * o, b * o); c.beginPath(); c.moveTo(x + (dx - 14) * o, y - b * o); c.lineTo(x + dx * o, y - (b + 17) * o); c.lineTo(x + (dx + 14) * o, y - b * o); c.fill(); }
      yuvar(c, x, y, 7 * o, 12 * o, '#a97b33');
    }
  }

  // Önden geçenler: kar, çiçek yaprağı, sonbahar yaprağı
  function on(c, w, h, z) {
    if (ad === 'yaz') return;
    taneler.slice(0, ad === 'kis' ? 60 : 22).forEach(([x, y, r], i) => {
      const ty = ((y + z * 0.03 * r) % 1) * h, tx = ((x + Math.sin(z * 0.5 + y * 9) * (ad === 'kis' ? 0.01 : 0.04) + 1) % 1) * w;
      if (ad === 'kis') yuvar(c, tx, ty, r, r, 'rgba(255,255,255,.85)');
      else yuvar(c, tx, ty, ad === 'ilkbahar' ? 5 : 8, ad === 'ilkbahar' ? 3 : 4, ad === 'ilkbahar' ? '#f9a3c2' : YAPRAK[i % 4], z + i);
    });
  }

  return { ad, bul, arka, on };
})();
