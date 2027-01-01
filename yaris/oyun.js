// Turbo Kızak'nın ekranı. Kurallar motor.js, ortak iskelet ortak/birlikte.js içinde.
(() => {
  const M = YarisMotor, B = Birlikte;
  const ESYA = { roket: ['🚀', T('Roket! Düğmeye bas, uç!', 'Rocket! Press to zoom!')], top: ['⚪', T('Kartopu! Rakibine at!', 'Snowball! Throw it!')], kalkan: ['🛡️', T('Kalkan! Seni korur.', 'Shield! It keeps you safe.')] };
  const AD = [T('Orman Yolu', 'Forest Run'), T('Bayraklı Kapılar', 'Flag Gates'), T('Buz Pisti', 'Ice Track'), T('Sisli Vadi', 'Foggy Valley'), T('Çığ Geliyor!', 'Avalanche!'), T('Büyük Final', 'Grand Final')];
  const ANLAT = [
    [T('🌲 Ağaçlara, kayalara ve kardan adamlara çarpma.', '🌲 Don’t hit trees, rocks or snowmen.'), T('⭐ 5 yıldız toplayınca kızağın hızlanır.', '⭐ Get 5 stars and your sled goes faster.'), T('🎁 Kutudan roket, kartopu ya da kalkan çıkar. Büyük düğmeyle kullan!', '🎁 A box gives you a rocket, a snowball or a shield. Press the big button!')],
    [T('🚩 İki bayrağın arasından geçersen hızlanırsın!', '🚩 Go between two flags to speed up!'), T('🎿 Rampa seni engellerin üstünden uçurur.', '🎿 A ramp makes you fly over things.')],
    [T('🧊 Yol buz! Kızak hemen dönmez, erken dön.', '🧊 The track is ice! Turn early.')],
    [T('🌫️ Sis var. Uzağı göremezsin, hazır ol!', '🌫️ It is foggy. You can’t see far. Be ready!')],
    [T('🏔️ Arkandan çığ geliyor! Çarpmadan git, yoksa sana yetişir.', '🏔️ Snow is coming behind you! Don’t crash, or it will catch you.')],
    [T('🏆 Buz, sis ve bayraklar bir arada!', '🏆 Ice, fog and flags together!')],
  ];
  const yer = [null, null];                      // her oyuncunun kızağı ekranda nerede
  const kar = Array.from({ length: 60 }, () => [Math.random(), Math.random()]);

  function serit(c, a, s, i, saat, sakin) {
    const k = s.k[i], o = Math.min(a.w / 320, a.h / 520), orta = a.x + a.w / 2, alt = a.y + a.h - 70 * o;
    const ey = y => alt - (y - k.y) * o;
    c.save(); c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, 18); c.clip();
    c.fillStyle = '#cfe0f4'; c.fillRect(a.x, a.y, a.w, a.h);
    c.fillStyle = s.b.buz ? '#d3eefb' : '#eef5ff'; c.fillRect(orta - 158 * o, a.y, 316 * o, a.h);
    // kar izleri hızı gösterir
    for (const [x, y] of kar) { const sy = (y * 600 - k.y) % 600, yy = alt - (sy + 600) % 600 * o + 70 * o; B.yuvar(c, orta + (x - 0.5) * 310 * o, yy, 3 * o, (s.b.buz ? 9 : 5) * o, '#c3d6ee'); }
    const bitis = ey(s.b.uzun);
    if (bitis > a.y - 40) for (let x = 0; x < 16; x++) for (const r of [0, 1]) { c.fillStyle = (x + r) % 2 ? '#1a2744' : '#fff'; c.fillRect(orta - 160 * o + x * 20 * o, bitis - r * 16 * o, 20 * o, 16 * o); }
    const gorunen = s.nesneler.filter(n => n.y > k.y - 130 && n.y < k.y + a.h / o + 90);
    const cizKizak = () => {
      const hop = k.hava > 0 ? Math.sin((0.85 - k.hava) / 0.85 * Math.PI) * 46 : 0;
      yer[i] = [orta + k.x * o, alt - hop * o - 20 * o];
      B.yuvar(c, orta + k.x * o, alt + 24 * o, 24 * o, 9 * o, 'rgba(40,70,120,.25)');
      if (k.guc > 0) for (let q = 0; q < 3; q++) B.yuvar(c, orta + (k.x + Math.sin(saat * 30 + q * 2) * 8) * o, alt + (38 + q * 15) * o, (11 - q * 3) * o, (13 - q * 3) * o, ['#ffd166', '#ff9f43', '#ff6b4a'][q]);
      c.globalAlpha = k.korun > 0 && !sakin && Math.floor(saat * 10) % 2 ? 0.45 : 1;
      B.kizak(c, orta + k.x * o, alt - hop * o, o * (1 + hop / 200), i, k.yavas > 0 ? Math.sin(saat * 18) * 0.3 : k.vx / 235 * 0.22, { faz: 0 });
      c.globalAlpha = 1;
      if (k.kalkan > 0) { c.strokeStyle = '#33a7ff'; c.lineWidth = 4; c.beginPath(); c.arc(orta + k.x * o, alt - (hop + 18) * o, 52 * o, 0, 7); c.stroke(); }
    };
    let cizildi = false;
    for (const n of gorunen.reverse()) {
      if (!cizildi && n.y < k.y) { cizKizak(); cizildi = true; }
      const x = orta + n.x * o, y = ey(n.y);
      if (n.tur === 'agac') B.cam(c, x, y + 12 * o, o * 1.05);
      if (n.tur === 'kardan') B.kardanAdam(c, x, y + 14 * o, o);
      if (n.tur === 'kaya') { B.yuvar(c, x, y + 8 * o, 28 * o, 9 * o, 'rgba(40,70,120,.25)'); B.yuvar(c, x, y - 4 * o, 25 * o, 18 * o, '#7d8ba3'); B.yuvar(c, x - 5 * o, y - 14 * o, 15 * o, 7 * o, '#fff'); }
      if (n.tur === 'rampa') { c.fillStyle = '#58b6e8'; c.beginPath(); c.moveTo(x - 30 * o, y + 20 * o); c.lineTo(x + 30 * o, y + 20 * o); c.lineTo(x + 24 * o, y - 18 * o); c.lineTo(x - 24 * o, y - 18 * o); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 24 * o, y - 22 * o, 48 * o, 6 * o); }
      if (n.tur === 'hizli') { B.kutu(c, x - 28 * o, y - 22 * o, 56 * o, 44 * o, 10 * o, '#ffb52e'); c.strokeStyle = '#a34a00'; c.lineWidth = 6 * o; c.lineCap = c.lineJoin = 'round'; for (const q of [0, 1]) { c.beginPath(); c.moveTo(x - 13 * o, y + (14 - q * 15) * o); c.lineTo(x, y + (1 - q * 15) * o); c.lineTo(x + 13 * o, y + (14 - q * 15) * o); c.stroke(); } }
      if (n.al[i] && n.tur !== 'kapi') continue;
      if (n.tur === 'kapi') for (const q of [-1, 1]) { const bx = x + q * 46 * o; c.fillStyle = '#6b4526'; c.fillRect(bx - 2 * o, y - 46 * o, 4 * o, 50 * o); c.fillStyle = n.al[i] ? '#35b24a' : '#e0323e'; c.beginPath(); c.moveTo(bx, y - 46 * o); c.lineTo(bx + 26 * o, y - 36 * o); c.lineTo(bx, y - 26 * o); c.fill(); }
      if (n.tur === 'yildiz') B.simge(c, '⭐', x, y, 30 * o);
      if (n.tur === 'paket') B.simge(c, '🎁', x, y - 4 * o, 40 * o);
    }
    if (!cizildi) cizKizak();
    for (const t of s.toplar) if (t.kime === i) {
      const x = orta + t.x * o, p = 1 - t.kalan / 1.4;
      c.strokeStyle = '#e0323e'; c.lineWidth = 4; c.beginPath(); c.arc(x, alt, 44 * o, 0, 7); c.stroke();
      B.yuvar(c, x, alt - (1 - p) * 330 * o, (10 + p * 14) * o, (10 + p * 14) * o, '#fff'); c.strokeStyle = '#8ea9cc'; c.lineWidth = 3; c.stroke();
    }
    if (s.b.cig) { const y = ey(k.cig); if (y < a.y + a.h + 60) for (let q = 0; q < 9; q++) { B.yuvar(c, a.x + q / 8 * a.w, y + Math.sin(saat * 6 + q) * 6 + 16, a.w / 11, 34 * o, '#fff'); } }
    if (s.b.sis) { const g = c.createLinearGradient(0, a.y, 0, a.y + a.h * 0.58); g.addColorStop(0, '#dfe7f1'); g.addColorStop(0.45, 'rgba(223,231,241,.96)'); g.addColorStop(1, 'rgba(223,231,241,0)'); c.fillStyle = g; c.fillRect(a.x, a.y, a.w, a.h * 0.6); }
    // şeridin üstünde yıldız sayısı
    B.kutu(c, a.x + 8, a.y + 8, 74, 30, 10, i ? '#2468c9' : '#d92f3a');
    c.font = '800 17px system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(`⭐ ${k.yildiz}`, a.x + 16, a.y + 29);
    c.restore();
  }

  B.kur({
    id: 'yaris', M, takim: false, simge: '🛷', baslik: T('Turbo Kızak', 'Turbo Sled'),
    anlat: T('Yan yana yarışın, engellerden kaçın, ilk sen bitir!', 'Race side by side and be the first to finish!'),
    bolumAd: n => AD[n - 1], bolumAnlat: n => ANLAT[n - 1],
    dugmeler: () => [
      { k: 'a', simge: '🎁', ad: T('Eşyayı kullan', 'Use your item'), genis: true, tus: ['KeyW', 'ArrowUp'] },
      { k: 'sol', simge: '◀', ad: T('Sola', 'Left'), tus: ['KeyA', 'ArrowLeft'] }, { k: 'sag', simge: '▶', ad: T('Sağa', 'Right'), tus: ['KeyD', 'ArrowRight'] }],
    hal: (s, i, k) => { if (k !== 'a') return ''; const d = document.querySelector(`#p${i} [data-k=a]`), e = s.k[i].esya, y = e ? ESYA[e][0] : '🎁'; if (d.textContent !== y) d.textContent = y; return e ? 'acele' : 'bos'; },
    ust: s => `🏁 ${s.k.map(k => Math.min(100, Math.floor(k.y / s.b.uzun * 100)) + '%').join(' – ')}`,
    sonuc: s => [T(`Süre: ${s.z.toFixed(1)} saniye`, `Time: ${s.z.toFixed(1)} seconds`), `⭐ ${s.k[0].yildiz} – ${s.k[1].yildiz} ⭐`],
    olay(o, s, api) {
      const [x, y] = yer[o.kim] || [0, 0], ses = { besYildiz: 'guc', kapi: 'isik', rampa: 'trambolin', hizli: 'guc', paket: 'hediye', cig: 'dusme', kacti: 'yana', bitti: '' }[o.o];
      Ses.cal(o.o === 'kullan' ? { roket: 'guc', top: 'atis', kalkan: 'isik' }[o.esya] : o.o === 'kalkanKirildi' ? 'kirilma' : ses ?? o.o);
      const yazi = { besYildiz: T('5 yıldız: hızlan!', '5 stars: go fast!'), kalkanKirildi: T('Kalkan korudu!', 'The shield saved you!'), kacti: T('Kaçtın!', 'You dodged!'), cig: T('Çığ yakaladı!', 'The snow got you!'), paket: o.esya && ESYA[o.esya][1] }[o.o];
      if (yazi) api.yaz(x, y - 70, yazi);
      if (o.o === 'carpma') { api.sac(x, y, ['#fff', '#b9cbe4'], 18); api.sars(0.2); }
      if (o.o === 'yildiz') api.sac(x, y, ['#ffd166', '#fff'], 6);
      if (o.o === 'kapi') api.sac(x, y, ['#35b24a', '#fff'], 10);
      if (o.o === 'bitti') api.sac(x, y, ['#ffd166', '#e0323e', '#35b24a', '#33a7ff'], 50);
    },
    ciz(c, a, s, saat, e) {
      Mevsim.arka(c, e.w, e.h, e.sakin ? 0 : saat);
      const ara = 10, w = Math.min((a.w - ara) / 2, a.h * 0.85), x = a.x + (a.w - 2 * w - ara) / 2;
      for (const i of [0, 1]) serit(c, { x: x + i * (w + ara), y: a.y, w, h: a.h }, s, i, saat, e.sakin);
    },
  });
})();
