// Gece Sürüşü'ın ekranı. Kurallar motor.js, ortak iskelet ortak/birlikte.js içinde.
(() => {
  const M = GeceMotor, B = Birlikte, [yavruSimge, yavruAd] = Karakterler.yavru(), yaramaz = Kayit.ad('yeti');
  const AD = [T('İlk Gece', 'First Night'), T('Şşt, Uyuyor!', 'Shh, Sleeping!'), T('Pil Bitiyor', 'Low Battery'), T('Kayalı Yol', 'Rocky Road'), T('Sönen Fener', 'Weak Light'), T('Rüzgârlı Gece', 'Windy Night'), T('Kara Orman', 'Dark Forest'), T('Gecenin Sonu', 'End of the Night')];
  const ANLAT = [
    [T(`${yavruSimge} Karanlıkta kaybolan yavruları toplayın. Kaç tane gerektiği yukarıda yazar.`, `${yavruSimge} Find the lost babies in the dark. Look at the top to see how many.`), T('🔦 Fener nereyi gösterirse orası görünür. Birbirinizle konuşun!', '🔦 You only see what the light shows. Talk to each other!'), T('🪵 Kütüklere çarpmayın. 4 canınız var.', '🪵 Don’t hit the logs. You have 4 hearts.'), T('🌠 Yola düşen yıldızı yakalarsanız bir sürpriz olur!', '🌠 Catch the fallen star for a surprise!')],
    [T(`💤 ${yaramaz} yolun ortasında uyuyor! Yaklaşınca çan çalın, kenara çekilsin.`, `💤 ${yaramaz} sleeps on the road! Go near and ring the bell to wake them up.`)],
    [T('🔋 Fenerin pili azalıyor! Pil toplayınca ışık yine uzağa gider.', '🔋 The light gets weak! Pick up a battery to make it strong again.')],
    [T('🪨 Kayalar geldi, yol da kıvrılıyor.', '🪨 Now there are rocks, and the road turns more.')],
    [T('🔋 Hem pil azalıyor hem kayalar var!', '🔋 Rocks and a weak light!')],
    [T('🌬️ Rüzgâr kızağı yana iter. Karşı yöne sürün!', '🌬️ The wind pushes the sled. Steer against it!')],
    [T('🌲 Rüzgâr, kaya ve biten pil!', '🌲 Wind, rocks and a weak light!')],
    [T('🏆 En uzun yol. Birlikte başarırsınız!', '🏆 The longest road. You can do it together!')],
  ];
  const perde = document.createElement('canvas'), p = perde.getContext('2d');
  let yer = () => [0, 0];
  B.kur({
    id: 'gece', M, takim: true, simge: '🔦', baslik: T('Gece Sürüşü', 'Night Drive'),
    anlat: T('Biriniz sürsün, biriniz ışık tutsun!', 'One of you drives. One of you holds the light!'),
    bolumAd: n => AD[n - 1], bolumAnlat: n => ANLAT[n - 1],
    rolAd: r => (r ? T('🔦 Feneri çevir, çanı çal', '🔦 Move the light, ring the bell') : T('🛷 Kızağı sür', '🛷 Drive the sled')),
    dugmeler: r => [...(r ? [{ k: 'a', simge: '🔔', ad: T('Çan çal', 'Ring the bell'), genis: true, tus: ['KeyW', 'ArrowUp'] }] : []),
      { k: 'sol', simge: r ? '↺' : '◀', ad: r ? T('Feneri sola', 'Light left') : T('Sola', 'Left'), tus: ['KeyA', 'ArrowLeft'] }, { k: 'sag', simge: r ? '↻' : '▶', ad: r ? T('Feneri sağa', 'Light right') : T('Sağa', 'Right'), tus: ['KeyD', 'ArrowRight'] }],
    hal: (s, r, k) => (k !== 'a' ? '' : s.canAra > 0 ? 'bos' : s.nesneler.some(n => n.tur === 'uyuyan' && !n.uyandi && n.y > s.y && n.y - s.y < M.CANMENZIL) ? 'acele' : ''),
    ust: s => `${'❤️'.repeat(Math.max(0, s.can))}${'🤍'.repeat(s.ilkCan - Math.max(0, s.can))}  ${yavruSimge} ${s.yavru}/${s.b.yavru}${s.yavru >= s.b.yavru ? ' ✅' : ''}${s.b.pil ? `  ${s.pil > 0.3 ? '🔋' : '🪫'}${Math.ceil(s.pil * 100)}%` : ''}`,
    sonuc: s => (s.can <= 0 ? [T('Canlar bitti.', 'No hearts left.')] : s.kazandi ? [`${yavruSimge} ${s.yavru}   ❤️ ${s.can}`] : [T(`Yolun sonuna geldiniz ama ${s.b.yavru - s.yavru} yavru daha gerekiyordu.`, `You got to the end, but you need ${s.b.yavru - s.yavru} more.`)]),
    olay(o, s, api) {
      const [x, y] = o.x !== undefined ? yer(o.x, o.y) : yer(s.x, s.y + 20);
      Ses.cal({ canCal: 'can', uyandi: 'yetiKacti', pil: 'guc', bitti: '' }[o.o] ?? o.o);
      if (o.o === 'carpma') { api.sac(x, y, ['#fff', '#b98a5a'], 20); api.sars(0.3); }
      if (o.o === 'yavru') { api.sac(x, y, ['#ffd166', '#fff'], 16); api.yaz(x, y - 50, T(`${s.yavru}. ${yavruAd} kurtuldu!`, `Saved ${yavruAd} no. ${s.yavru}!`)); }
      if (o.o === 'pil') api.yaz(x, y - 50, T('Işık güçlendi!', 'Strong light!'));
      if (o.o === 'yildiz') { api.sac(x, y, ['#ffe14d', '#fff', '#8fd6f7'], 40); api.yaz(x, y - 50, T('Gece gündüz oldu!', 'Night is day!')); }
      if (o.o === 'uyandi') api.yaz(x, y - 50, T('Ayy, pardon!', 'Oh, sorry!'));
      if (o.o === 'bitti' && s.kazandi) api.sac(x, y, ['#ffd166', '#e0323e', '#35b24a', '#33a7ff'], 50);
    },
    ciz(c, a, s, saat, e) {
      const o = Math.min(a.w / 400, a.h / 480, 1.5), alt = a.y + a.h - 62 * o, kam = M.orta(s, s.y + 130) * 0.55 + s.x * 0.45, mx = a.x + a.w / 2;
      yer = (x, y) => [mx + (x - kam) * o, alt - (y - s.y) * o];
      const ust = alt / o + 60, b = s.b;
      c.fillStyle = '#b9cdea'; c.fillRect(0, 0, e.w, e.h);
      // yol
      c.fillStyle = '#f4f8ff'; c.beginPath();
      for (let y = -140; y <= ust; y += 20) { const [x, yy] = yer(M.orta(s, s.y + y) - b.yari, s.y + y); y === -140 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
      for (let y = ust; y >= -160; y -= 20) c.lineTo(...yer(M.orta(s, s.y + y) + b.yari, s.y + y));
      c.fill(); c.strokeStyle = '#8fb0da'; c.lineWidth = 6 * o; c.stroke();
      // kenardaki çamlar ve yoldaki izler
      for (let k = Math.floor((s.y + ust) / 90); k > (s.y - 150) / 90; k--) {
        const y = k * 90; for (const q of [-1, 1]) { const [x, yy] = yer(M.orta(s, y) + q * (b.yari + 48 + (k * 37 % 30)), y + q * 20); B.cam(c, x, yy, o * 1.1); }
        const [ix, iy] = yer(M.orta(s, y) + ((k * 53) % 140) - 70, y); B.yuvar(c, ix, iy, 4 * o, 10 * o, '#d3e1f4');
      }
      const [fx, fy] = yer(0, b.uzun); if (fy > -60) { const [x1] = yer(M.orta(s, b.uzun) - b.yari, b.uzun); for (let q = 0; q < 12; q++) for (const w of [0, 1]) { c.fillStyle = (q + w) % 2 ? '#1a2744' : '#fff'; c.fillRect(x1 + q * b.yari / 6 * o, fy - w * 14 * o, b.yari / 6 * o + 1, 14 * o); } }
      const gor = s.nesneler.filter(n => n.y > s.y - 130 && n.y < s.y + ust).reverse();
      for (const n of gor) {
        const [x, y] = yer(n.x, n.y);
        if (n.tur === 'kutuk') { B.kutu(c, x - n.yari * o, y - 15 * o, n.yari * 2 * o, 30 * o, 15 * o, '#7a4f2b'); B.kutu(c, x - n.yari * o + 8 * o, y - 13 * o, n.yari * 2 * o - 20 * o, 9 * o, 5 * o, '#fff'); B.yuvar(c, x + n.yari * o - 8 * o, y, 9 * o, 14 * o, '#d9a871'); }
        if (n.tur === 'kaya') { B.yuvar(c, x, y + 8 * o, 36 * o, 11 * o, 'rgba(40,70,120,.3)'); B.yuvar(c, x, y - 4 * o, 33 * o, 24 * o, '#7d8ba3'); B.yuvar(c, x - 6 * o, y - 17 * o, 19 * o, 8 * o, '#fff'); }
        if (n.tur === 'uyuyan') Karakterler.yeti(c, x, y + 40 * o, 0.62 * o, { uyuyor: !n.uyandi, zaman: saat });
        if (n.al) continue;
        if (n.tur === 'yavru') Karakterler.paytak(c, x, y + 24 * o, 0.75 * o, { kanat: Math.sin(saat * 9) * 0.6 });
        if (n.tur === 'pil') B.simge(c, '🔋', x, y, 36 * o);
      }
      const [kx, ky] = yer(s.x, s.y);
      c.globalAlpha = s.korun > 0 && !e.sakin && Math.floor(saat * 10) % 2 ? 0.5 : 1;
      B.kizak(c, kx, ky, o * 0.95, 0, s.vx / 190 * 0.2); Karakterler.paytak(c, kx + 17 * o, ky + 28 * o, 0.5 * o); c.globalAlpha = 1;
      // karanlık: ayrı tuvale çizilir, kızağın çevresi ve fenerin önü silinir
      const w = Math.ceil(e.w / 2), h = Math.ceil(e.h / 2);
      if (perde.width !== w || perde.height !== h) { perde.width = w; perde.height = h; }
      p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, w, h); p.fillStyle = `rgba(6,10,30,${0.955 - 0.8 * Math.min(1, s.parlak)})`; p.fillRect(0, 0, w, h);
      p.scale(0.5, 0.5); p.globalCompositeOperation = 'destination-out';
      let g = p.createRadialGradient(kx, ky, 20 * o, kx, ky, 92 * o); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); p.fillStyle = g; p.beginPath(); p.arc(kx, ky, 92 * o, 0, 7); p.fill();
      const L = M.menzil(s) * o * (e.sakin || s.pil > 0.25 || !b.pil ? 1 : 0.92 + Math.sin(saat * 23) * 0.08), yon = -Math.PI / 2 + s.aci;
      for (const [genis, guc] of [[0.42, 0.6], [0.33, 0.9]]) { g = p.createRadialGradient(kx, ky, 0, kx, ky, L); g.addColorStop(0, `rgba(0,0,0,${guc})`); g.addColorStop(0.75, `rgba(0,0,0,${guc})`); g.addColorStop(1, 'rgba(0,0,0,0)'); p.fillStyle = g; p.beginPath(); p.moveTo(kx, ky); p.arc(kx, ky, L, yon - genis, yon + genis); p.fill(); }
      c.drawImage(perde, 0, 0, e.w, e.h);
      c.fillStyle = 'rgba(255,214,102,.13)'; c.beginPath(); c.moveTo(kx, ky); c.arc(kx, ky, L * 0.9, yon - 0.33, yon + 0.33); c.fill();
      // karanlıkta bile horultu duyulur, gözler parlar
      for (const n of gor) if (!n.al && n.y > s.y) {
        const [x, y] = yer(n.x, n.y);
        if (n.tur === 'uyuyan' && !n.uyandi) { c.globalAlpha = 0.55 + Math.sin(saat * 2) * 0.2; c.fillStyle = '#cfe0ff'; c.font = `800 ${24 * o}px system-ui`; c.textAlign = 'center'; c.fillText('z z Z', x + 26 * o, y - 60 * o); c.globalAlpha = 1; }
        if (n.tur === 'yildiz') { B.yuvar(c, x, y, (30 + Math.sin(saat * 4) * 4) * o, (30 + Math.sin(saat * 4) * 4) * o, 'rgba(255,225,77,.3)'); B.simge(c, '🌟', x, y, 36 * o); }
        if (n.tur === 'yavru' && (saat * 0.7 + n.y) % 2.2 < 1.1) for (const q of [-5, 5]) B.yuvar(c, x + q * o, y - 8 * o, 2.6 * o, 2.6 * o, '#ffe9a8');
      }
      if (b.ruzgar && Math.abs(s.ruzgar) > 9) { c.strokeStyle = 'rgba(207,224,255,.4)'; c.lineWidth = 3; c.lineCap = 'round'; for (let q = 0; q < 7; q++) { const x = a.x + ((q * 0.37 + saat * s.ruzgar * 0.012) % 1 + 1) % 1 * a.w, y = a.y + (q + 0.5) / 7 * a.h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s.ruzgar * 1.4, y); c.stroke(); } }
    },
  });
})();
