// Hızlı Paket'nın ekranı. Kurallar motor.js, ortak iskelet ortak/birlikte.js içinde.
(() => {
  const M = FabrikaMotor, B = Birlikte, yaramaz = Kayit.ad('yeti');
  const OYUNCAK = ['🎧', '🛹', '🎮', '🎸'], OYUNCAK_AD = [T('Kulaklık', 'Headphones'), T('Kaykay', 'Skateboard'), T('Oyun kolu', 'Game controller'), T('Gitar', 'Guitar')];
  const KAGIT = [['#e0323e', '●'], ['#2f7fe0', '▲'], ['#35a04a', '■'], ['#f2b01e', '★']], KAGIT_AD = [T('Kırmızı kâğıt', 'Red paper'), T('Mavi kâğıt', 'Blue paper'), T('Yeşil kâğıt', 'Green paper'), T('Sarı kâğıt', 'Yellow paper')];
  const pul = i => `<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect x="1.5" y="1.5" width="35" height="35" rx="9" fill="${KAGIT[i][0]}" stroke="#fff" stroke-width="3"/><text x="19" y="26" text-anchor="middle" font-size="20" fill="#fff">${KAGIT[i][1]}</text></svg>`;
  const AD = [T('İlk Vardiya', 'First Shift'), T('Yoğun Saat', 'Rush Hour'), T('Aklında Tut', 'Keep It in Mind'), T('Ters Kural', 'Swap Rule'), T('Sabotaj', 'Sabotage'), T('Gizli Ters Kural', 'Hidden Swap'), T('Kural Değişiyor', 'New Rules'), T('Gece Vardiyası', 'Night Shift')];
  const ANLAT = [
    [T('📋 Her kutunun üstünde siparişi yazar: hangi oyuncak, hangi kâğıt.', '📋 Every box has an order: one toy and one paper.'), T('🎧 Kutu 1. durağa gelince oyuncağı koy, 2. durakta paketle.', '🎧 Put in the toy at stop 1. Wrap it at stop 2.'), T('🔥 Art arda doğru teslimat puanı ikiye, üçe katlar. 4 kutu kaçarsa fabrika durur.', '🔥 Good boxes in a row give 2x or 3x points. Miss 4 boxes and the factory stops.'), T('🔮 Mor kutu sihirli: içine ne istersen koy!', '🔮 The purple box is magic: put in anything you like!')],
    [T('⚡ Dört seçenek var ve bant gittikçe hızlanıyor.', '⚡ Four choices, and the belt gets faster.'), T('🌟 Altın kutular iki kat puan.', '🌟 Golden boxes give double points.')],
    [T('🙈 Sipariş, kutu durağa gelmeden kapanır. Aklında tut ya da takım arkadaşına söyle!', '🙈 The order closes before the first stop. Keep it in mind, or tell your partner!')],
    [T('🔀 Ters kural! Yukarıda yazan iki şey yer değiştirir: biri istenirse öbürünü koy.', '🔀 Swap rule! Look at the top. If the order wants one, use the other.')],
    [T(`🚨 ${yaramaz} kutuyu çalmaya çalışıyor! Kovmak için ikiniz aynı anda 🔔 düğmesine basın.`, `🚨 ${yaramaz} wants to steal a box! Press 🔔 at the same time to stop it.`)],
    [T('🧠 Hem sipariş kapanıyor hem ters kural var.', '🧠 The order closes, and there is a swap rule.')],
    [T('🔀 Ters kural her 5 kutuda bir değişir. Kutunun köşesindeki işaret hangi kurala uyduğunu gösterir.', '🔀 The swap rule changes every 5 boxes. The mark on the box shows its rule.')],
    [T('🏆 Hız, hafıza, ters kural ve sabotaj bir arada. Konuşmadan olmaz!', '🏆 Speed, memory, swaps and sabotage. You must talk to each other!')],
  ];
  let yer = (x, y) => [x, y];
  function paket(c, x, y, b, i) { B.kutu(c, x - b / 2, y - b / 2, b, b, b * 0.22, KAGIT[i][0]); c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, b * 0.07); c.stroke(); c.fillStyle = '#fff'; c.font = `${b * 0.55}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(KAGIT[i][1], x, y + b * 0.04); c.textBaseline = 'alphabetic'; }
  const ikon = (c, tur, i, x, y, b) => (tur === 'kagit' ? paket(c, x, y, b, i) : B.simge(c, OYUNCAK[i], x, y, b));
  function kuralCiz(c, q, x, y, b) { ikon(c, q.tur, q.a, x - b * 1.05, y, b); ikon(c, q.tur, q.c, x + b * 1.05, y, b); c.fillStyle = '#1a2744'; c.font = `800 ${b}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⇄', x, y); c.textBaseline = 'alphabetic'; }

  B.kur({
    id: 'fabrika', M, takim: true, simge: '🏭', baslik: T('Hızlı Paket', 'Pack Attack'),
    anlat: T('Siparişi oku, paketi yetiştir. İki kişilik hız ve hafıza oyunu.', 'Read the order and pack it in time. A game of speed and memory for two.'),
    bolumAd: n => AD[n - 1], bolumAnlat: n => ANLAT[n - 1],
    rolAd: r => (r ? T('2. durak: paketle', 'Stop 2: wrap it') : T('1. durak: oyuncağı koy', 'Stop 1: put in the toy')),
    dugmeler: (r, s) => [...(s.b.yaramaz ? [{ k: 'a', simge: '🔔', ad: T('Birlikte bas', 'Press together'), genis: true, tus: ['Space', 'Enter'] }] : []),
      ...Array.from({ length: s.b.cesit }, (_, i) => ({ k: 'b' + i, simge: r ? pul(i) : OYUNCAK[i], ad: r ? KAGIT_AD[i] : OYUNCAK_AD[i], tus: [['KeyQ', 'KeyW', 'KeyA', 'KeyS'][i], ['KeyO', 'KeyP', 'KeyK', 'KeyL'][i]] }))],
    hal: (s, r, k) => (k === 'a' ? (s.yaramaz ? 'acele' : 'bos') : s.yaramaz || s.kilit[r] > 0 ? 'bos' : ''),
    ust: s => `${'❤️'.repeat(Math.max(0, s.can))}${'🤍'.repeat(M.CAN - Math.max(0, s.can))}  📦 ${s.teslim}/${s.b.hedef}  ${s.seri >= 4 ? `🔥x${Math.min(3, 1 + Math.floor(s.seri / 4))}` : ''}`,
    sonuc: s => [`📦 ${s.teslim}/${s.b.hedef}   🔥 ${T('En uzun seri', 'Best streak')}: ${s.enSeri}   💰 ${s.puan}`, ...(s.kazandi && s.yildiz < 3 ? [T(`3 yıldız için: en çok 1 hata ve ${Math.ceil(s.b.hedef * 0.7)} doğru üst üste.`, `For 3 stars: no more than 1 mistake and ${Math.ceil(s.b.hedef * 0.7)} good boxes in a row.`)] : [])],
    olay(o, s, api) {
      const [x, y] = yer(o.x ?? 320, 200);
      Ses.cal({ oyuncak: 'yildiz', kagit: 'hediye', yaramaz: 'yetiGeldi', kovuldu: 'yetiKacti', calindi: 'dusme', eksik: 'carpma', bas: 'can', kural: 'isik', bitti: '' }[o.o] ?? o.o);
      if (o.o === 'teslim') { api.sac(x, y, o.altin ? ['#ffd166', '#fff'] : ['#35b24a', '#fff'], 16); api.yaz(x - 30, y - 60, o.serbest ? T('🔮 Senin tasarımın!', '🔮 Your design!') : s.seri >= 4 ? `🔥 ${s.seri}!` : T('Tamam!', 'Done!')); }
      if (o.o === 'eksik') { api.sars(0.25); api.yaz(x - 30, y - 60, T('Eksik paket!', 'Not finished!'), '#ffb4a8'); }
      if (o.o === 'yanlis') api.yaz(x, y - 70, T('Siparişe bak!', 'Check the order!'), '#ffb4a8');
      if (o.o === 'calindi') api.yaz(x, y - 70, T('Kutu gitti!', 'The box is gone!'), '#ffb4a8');
      if (o.o === 'kovuldu') { api.sac(x, y, ['#fff', '#ffd166'], 20); api.yaz(x, y - 90, T('Birlikte kovdunuz!', 'Great teamwork!')); }
      if (o.o === 'kural' && s.sayac > 1) api.yaz(...yer(320, 110), T('Kural değişti!', 'New rule!'));
      if (o.o === 'bitti' && s.kazandi) api.sac(x, y, ['#ffd166', '#e0323e', '#35b24a', '#33a7ff'], 50);
    },
    ciz(c, a, s, saat, e) {
      const o = Math.min(a.w / 700, a.h / 380, 1.5), ox = a.x + (a.w - 640 * o) / 2 + 6 * o, oy = a.y + (a.h - 380 * o) / 2;
      yer = (x, y) => [ox + x * o, oy + y * o];
      const g = c.createLinearGradient(0, 0, 0, e.h); g.addColorStop(0, '#22304f'); g.addColorStop(1, '#3b4d78'); c.fillStyle = g; c.fillRect(0, 0, e.w, e.h);
      c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 2; for (let x = 0; x < e.w; x += 56) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, e.h); c.stroke(); } for (let y = 0; y < e.h; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(e.w, y); c.stroke(); }
      c.save(); c.translate(ox, oy); c.scale(o, o);
      // duraklar ve bant
      for (const [d, renk, yazi] of [[M.D1, '#d92f3a', T('1. DURAK', 'STOP 1')], [M.D2, '#2468c9', T('2. DURAK', 'STOP 2')]]) {
        const aktif = M.duraktaki(s, d === M.D1 ? 'oyuncak' : 'kagit');
        c.globalAlpha = aktif ? 0.55 : 0.28; B.kutu(c, d[0], 112, d[1] - d[0], 218, 18, renk); c.globalAlpha = 1;
        c.fillStyle = '#fff'; c.font = '800 19px system-ui'; c.textAlign = 'center'; c.fillText(yazi, (d[0] + d[1]) / 2, 318);
      }
      B.kutu(c, -12, 248, 664, 40, 20, '#141d33');
      const kay = s.kutular[0] ? s.kutular.at(-1).x : 0;
      for (let x = ((kay % 34) + 34) % 34 - 6; x < 640; x += 34) B.kutu(c, x, 254, 6, 28, 3, '#4a5a80');
      B.kutu(c, 596, 190, 60, 100, 12, '#35b24a'); B.simge(c, '🚚', 626, 238, 40);
      for (const k of s.kutular) {
        const x = k.x, sal = s.yaramaz?.kutu === k.no && !e.sakin ? Math.sin(saat * 30) * 4 : 0;
        // kutu: önce açık karton, oyuncak konunca dolu, sarılınca kâğıtlı
        if (k.kagit !== null) { B.kutu(c, x - 34 + sal, 182, 68, 66, 9, KAGIT[k.kagit][0]); c.fillStyle = '#fff'; c.fillRect(x - 5 + sal, 182, 10, 66); c.fillRect(x - 34 + sal, 210, 68, 10); B.yuvar(c, x - 11 + sal, 177, 11, 7, '#fff'); B.yuvar(c, x + 11 + sal, 177, 11, 7, '#fff'); }
        else {
          if (k.oyuncak !== null) B.simge(c, OYUNCAK[k.oyuncak], x + sal, 184, 42);
          B.kutu(c, x - 34 + sal, 196, 68, 52, 7, k.serbest ? '#8a4fe0' : k.altin ? '#f2b01e' : '#c9925a'); c.fillStyle = k.serbest ? '#5f2fb0' : k.altin ? '#c98a06' : '#a8743f'; c.fillRect(x - 34 + sal, 196, 68, 8);
          if (k.altin || k.serbest) B.simge(c, k.serbest ? '🔮' : '⭐', x + sal, 227, 24);
        }
        // sipariş fişi
        const kapali = s.b.gizli && x > M.KAPAN;
        B.kutu(c, x - 47, 116, 94, 52, 11, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 8, 167); c.lineTo(x + 8, 167); c.lineTo(x, 177); c.fill();
        for (const [tur, dx] of [['oyuncak', -22], ['kagit', 22]]) {
          if (k[tur] !== null) { c.fillStyle = '#35a04a'; c.font = '800 30px system-ui'; c.textAlign = 'center'; c.fillText('✓', x + dx, 153); }
          else if (k.serbest) { c.fillStyle = '#8a4fe0'; c.font = '800 32px system-ui'; c.textAlign = 'center'; c.fillText('★', x + dx, 153); }
          else if (kapali) { c.fillStyle = '#8a94a6'; c.font = '800 32px system-ui'; c.textAlign = 'center'; c.fillText('?', x + dx, 153); }
          else ikon(c, tur, k.istek[tur], x + dx, 142, 32);
        }
        if (k.kural && !k.serbest && s.b.kural < 20) { B.kutu(c, x - 31, 92, 62, 23, 8, '#ffe9b0'); kuralCiz(c, k.kural, x, 104, 15); }
      }
      if (s.b.kural >= 20 || s.b.kural && s.kural) { B.kutu(c, 205, 14, 230, 62, 16, '#ffe9b0'); c.fillStyle = '#1a2744'; c.font = '800 16px system-ui'; c.textAlign = 'center'; c.fillText(s.b.kural < 20 ? T('SON KURAL', 'LAST RULE') : T('TERS KURAL', 'SWAP RULE'), 320, 32); kuralCiz(c, s.kural, 320, 54, 28); }
      if (s.yaramaz) {
        Karakterler.yeti(c, s.yaramaz.x + 52, 252, 0.72, { uyuyor: false, zaman: saat });
        const p = s.yaramaz.kalan / M.YARDIM; B.kutu(c, 170, 338, 300, 34, 12, '#fff'); B.kutu(c, 174, 342, 292 * p, 26, 9, '#ffb4a8');
        c.fillStyle = '#1a2744'; c.font = '800 18px system-ui'; c.textAlign = 'center'; c.fillText(T('🔔 Aynı anda basın!', '🔔 Press together!'), 320, 361);
      }
      c.restore();
    },
  });
})();
