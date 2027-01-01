// Kartopu Arena'nın ekranı. Kurallar motor.js, ortak iskelet ortak/birlikte.js içinde.
// Yatayda oyuncular solda ve sağda, dikeyde altta ve üstte durur.
(() => {
  const M = KartopuMotor, B = Birlikte;
  const GUC = { uclu: ['☘️', T('Üç top birden!', 'Three at once!')], dev: ['🌕', T('Dev kartopu!', 'Giant snowball!')], kalkan: ['🛡️', T('Kalkan!', 'Shield!')], can: ['❤️', T('Bir can!', 'One more heart!')], buz: ['🧊', T('Rakip dondu!', 'They froze!')] };
  const AD = [T('Kar Bahçesi', 'Snow Garden'), T('Kar Duvarları', 'Snow Walls'), T('Gezen Kardan Adamlar', 'Walking Snowmen'), T('Rüzgârlı Tepe', 'Windy Hill'), T('Ortadaki Yaramaz', 'The Troublemaker'), T('Büyük Savaş', 'The Big Fight')];
  const yaramaz = Kayit.ad('yeti');
  const ANLAT = [
    [T('⚪ Rakibini 5 kez vur, sen kaç! Cebinde 3 kartopu var, kendiliğinden dolar.', '⚪ Hit them 5 times and don’t get hit! You have 3 snowballs. You get new ones soon.'), T('🎁 Ortadan geçen hediyeyi vurursan güç kazanırsın.', '🎁 Hit the gift in the middle to get a power.'), T('🌨️ Kar fırtınası başlayınca kartopların hiç bitmez!', '🌨️ In a snow storm you never run out of snowballs!'), T('🛡️ Kartopun rakibin kartopuna çarparsa ikisi de dağılır.', '🛡️ Your snowball can stop their snowball.')],
    [T('🧱 Duvarın arkasına saklan. Ama duvar 3 vuruşta yıkılır!', '🧱 Hide behind a wall. But it breaks after 3 hits!')],
    [T('⛄ Kardan adamlar yolunu kesiyor. Aralarından at!', '⛄ Snowmen block the way. Throw between them!')],
    [T('🌬️ Rüzgâr kartopunu savurur. Okun gösterdiği yöne dikkat et!', '🌬️ The wind moves your snowball. Look at the arrow!')],
    [T(`👀 ${yaramaz} ortada! Kime dönerse ona dev kartopu atar. Kaç!`, `👀 ${yaramaz} is in the middle! Look who is next, and run!`)],
    [T('🏆 Duvar, rüzgâr, kardan adam… hepsi birden!', '🏆 Walls, wind and a snowman, all together!')],
  ];
  let yer = (x, y) => [x, y];

  B.kur({
    id: 'kartopu', M, takim: false, simge: '☃️', baslik: T('Kartopu Arena', 'Snowball Arena'),
    anlat: T('Kartopu at, kaç, hediyeyi kap!', 'Throw, dodge and get the gift!'),
    bolumAd: n => AD[n - 1], bolumAnlat: n => ANLAT[n - 1],
    dugmeler: (i, s, dikey) => [
      { k: 'a', simge: '⚪', ad: T('Kartopu at', 'Throw'), genis: true, tus: ['Space', 'Enter'] },
      { k: 'sol', simge: dikey ? '◀' : '▲', ad: dikey ? T('Sola', 'Left') : T('Yukarı', 'Up'), tus: dikey ? ['KeyA', 'ArrowLeft'] : ['KeyW', 'ArrowUp'] },
      { k: 'sag', simge: dikey ? '▶' : '▼', ad: dikey ? T('Sağa', 'Right') : T('Aşağı', 'Down'), tus: dikey ? ['KeyD', 'ArrowRight'] : ['KeyS', 'ArrowDown'] }],
    hal: (s, i, k) => (k === 'a' ? (s.k[i].cep < 1 || s.k[i].buz > 0 ? 'bos' : s.k[i].guc ? 'acele' : '') : ''),
    ust: s => (s.firtina > 0 ? `🌨️ ${Math.ceil(s.firtina)}` : s.altin ? T('✨ İlk vuran kazanır!', '✨ First hit wins!') : `⏱️ ${Math.max(0, Math.ceil(M.SURE - s.z))}`),
    sonuc: s => [`❤️ ${s.k[0].can} – ${s.k[1].can} ❤️`],
    olay(o, s, api) {
      const [x, y] = o.x !== undefined ? yer(o.x, o.y) : o.kim < 2 ? yer(M.X[o.kim], s.k[o.kim].y) : yer(320, 200);
      Ses.cal({ isabet: 'carpma', duvar: 'dur', duvarYikildi: 'kirilma', carpisti: 'catlama', kalkanKirildi: 'kirilma', nisan: 'yetiGeldi', altin: 'isik', firtina: 'guc', bitti: '' }[o.o] ?? o.o);
      if (o.o === 'isabet') { api.sac(x, y, ['#fff', '#cfe0f4'], 22); api.yaz(x, y - 40, T('Pat!', 'Splat!'), '#fff'); api.sars(0.2); }
      if (o.o === 'duvar' || o.o === 'carpisti') api.sac(x, y, ['#fff'], 8);
      if (o.o === 'duvarYikildi') api.sac(x, y, ['#fff', '#b9cbe4'], 24);
      if (o.o === 'kalkanKirildi') api.yaz(x, y - 40, T('Kalkan korudu!', 'The shield saved you!'));
      if (o.o === 'guc') { api.sac(x, y, ['#ffd166', '#e0323e', '#35b24a'], 16); api.yaz(x, y - 50, GUC[o.guc][1]); }
      if (o.o === 'nisan') api.yaz(...yer(320, s.yaramaz.y - 60), T(`${api.ad(o.kim)}, kaç!`, `${api.ad(o.kim)}, run!`), '#ffb4a8');
      if (o.o === 'firtina') { api.sac(x, y, ['#fff', '#8fd6f7'], 40); api.yaz(x, y, T('🌨️ Kar fırtınası! Kartopu bitmiyor!', '🌨️ Snow storm! Throw and throw!')); }
      if (o.o === 'altin') api.yaz(x, y, T('Altın kartopu! İlk vuran kazanır!', 'Golden snowball! First hit wins!'));
      if (o.o === 'bitti') api.sac(x, y, ['#ffd166', '#e0323e', '#35b24a', '#33a7ff'], 50);
    },
    ciz(c, a, s, saat, e) {
      const d = e.dikey; if (d) a = { ...a, y: a.y + 54, h: a.h - 54 };   // dikeyde canlar sahanın üstünde
      const o = Math.min(a.w / (d ? M.BOY : M.EN), a.h / (d ? M.EN : M.BOY));
      const ox = a.x + (a.w - (d ? M.BOY : M.EN) * o) / 2, oy = a.y + (a.h - (d ? M.EN : M.BOY) * o) / 2;
      yer = d ? (x, y) => [ox + y * o, oy + (M.EN - x) * o] : (x, y) => [ox + x * o, oy + y * o];
      Mevsim.arka(c, e.w, e.h, e.sakin ? 0 : saat);
      B.kutu(c, ox, oy, (d ? M.BOY : M.EN) * o, (d ? M.EN : M.BOY) * o, 22, '#eef5ff');
      c.save(); c.beginPath(); c.roundRect(ox, oy, (d ? M.BOY : M.EN) * o, (d ? M.EN : M.BOY) * o, 22); c.clip();
      // iki tarafın zemini ve orta çizgi
      for (const i of [0, 1]) { const [x1, y1] = yer(i ? 540 : 0, 0), [x2, y2] = yer(i ? 640 : 100, 400); c.fillStyle = i ? '#d6e5fb' : '#fbe0e2'; c.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); }
      c.strokeStyle = '#c3d6ee'; c.lineWidth = 4; c.setLineDash([12, 12]); c.beginPath(); c.moveTo(...yer(320, 0)); c.lineTo(...yer(320, 400)); c.stroke(); c.setLineDash([]);
      if (s.b.ruzgar) {
        const g = s.ruzgar / 75, [x, y] = yer(320, 200), ux = d ? 1 : 0, uy = d ? 0 : 1, L = g * 70 * o;
        c.strokeStyle = 'rgba(70,120,190,.5)'; c.fillStyle = 'rgba(70,120,190,.5)'; c.lineWidth = 10 * o; c.lineCap = 'round';
        if (Math.abs(g) > 0.15) { c.beginPath(); c.moveTo(x - ux * L, y - uy * L); c.lineTo(x + ux * L, y + uy * L); c.stroke(); const b = Math.sign(g) * 24 * o, tx = x + ux * L, ty = y + uy * L; c.beginPath(); c.moveTo(tx + ux * b, ty + uy * b); c.lineTo(tx + uy * 20 * o, ty + ux * 20 * o); c.lineTo(tx - uy * 20 * o, ty - ux * 20 * o); c.fill(); }
      }
      for (const q of s.duvarlar) if (q.can > 0) {
        const [x, y] = yer(q.x, q.y), w = (d ? 84 : 30) * o, h = (d ? 34 : 84) * o;
        c.globalAlpha = 0.55 + q.can * 0.15; B.kutu(c, x - w / 2, y - h / 2, w, h, 10 * o, '#a9c8ec'); B.kutu(c, x - w / 2 + 3 * o, y - h / 2 + 2 * o, w - 6 * o, h - 10 * o, 8 * o, '#fff'); c.globalAlpha = 1;
        for (let n = 0; n < q.can; n++) B.yuvar(c, x + (d ? (n - 1) * 22 * o : 0), y + (d ? 0 : (n - 1) * 22 * o), 5 * o, 5 * o, '#7fa6d3');
      }
      for (const q of s.kardanlar) { const [x, y] = yer(q.x, q.y); B.kardanAdam(c, x, y + 24 * o, o * 0.95); }
      if (s.yaramaz) { const [x, y] = yer(320, s.yaramaz.y); if (s.yaramaz.hedef !== null) { const [hx, hy] = yer(M.X[s.yaramaz.hedef], s.k[s.yaramaz.hedef].y); c.strokeStyle = 'rgba(224,50,62,.55)'; c.lineWidth = 5; c.setLineDash([6, 12]); c.beginPath(); c.moveTo(x, y); c.lineTo(hx, hy); c.stroke(); c.setLineDash([]); } Karakterler.yeti(c, x, y + 42 * o, 0.58 * o, { uyuyor: false, zaman: saat }); }
      if (s.balon) { const [x, y] = yer(s.balon.x + Math.sin(saat * 2) * 6, s.balon.y); B.yuvar(c, x, y, 27 * o, 27 * o, '#ffe9b0'); B.simge(c, '🎁', x, y, 34 * o); }
      for (const i of [0, 1]) {
        const k = s.k[i], [x, y] = yer(M.X[i], k.y);
        B.yuvar(c, x, y + 30 * o, 26 * o, 8 * o, 'rgba(40,70,120,.25)');
        c.globalAlpha = k.korun > 0 && !e.sakin && Math.floor(saat * 10) % 2 ? 0.4 : 1;
        c.save(); c.translate(x, y + 30 * o); if (i && !d) c.scale(-1, 1);
        if (i) Karakterler.paytak(c, 0, 0, 0.95 * o, { kanat: k.ara > 0 ? -1.2 : 0, faz: 0 }); else Karakterler.karamel(c, -8 * o, 0, 0.72 * o, { faz: k.y * 0.09 });
        c.restore(); c.globalAlpha = 1;
        if (k.kalkan) { c.strokeStyle = '#33a7ff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 42 * o, 0, 7); c.stroke(); }
        if (k.buz > 0) { c.globalAlpha = 0.6; B.kutu(c, x - 34 * o, y - 38 * o, 68 * o, 74 * o, 12 * o, '#8fd6f7'); c.globalAlpha = 1; }
      }
      for (const t of s.toplar) { const [x, y] = yer(t.x, t.y), r = t.r * o; B.yuvar(c, x + 3, y + 8 * o, r, r * 0.6, 'rgba(40,70,120,.2)'); B.yuvar(c, x, y, r, r, '#fff'); c.strokeStyle = t.kim === 0 ? '#e88a90' : t.kim === 1 ? '#7ea8e4' : '#8a7bb0'; c.lineWidth = 3; c.stroke(); }
      c.restore();
      // canlar ve cepteki toplar
      for (const i of [0, 1]) {
        const k = s.k[i], bw = 138, x = i ? ox + (d ? M.BOY : M.EN) * o - bw - (d ? 0 : 6) : ox + (d ? 0 : 6), y = d ? oy - 54 : oy + 6;
        B.kutu(c, x, y, bw, 48, 12, i ? '#2468c9' : '#d92f3a');
        for (let n = 0; n < M.CAN; n++) { c.globalAlpha = n < k.can ? 1 : 0.25; B.simge(c, '❤️', x + 17 + n * 25, y + 15, 18); }
        for (let n = 0; n < M.CEP; n++) { c.globalAlpha = n < k.cep ? 1 : 0.25; B.yuvar(c, x + 17 + n * 21, y + 36, 7, 7, '#fff'); }
        c.globalAlpha = 1; if (k.hak) { B.simge(c, GUC[k.guc][0], x + 92, y + 36, 17); c.fillStyle = '#fff'; c.font = '800 15px system-ui'; c.textAlign = 'left'; c.fillText('x' + k.hak, x + 105, y + 41); }
      }
    },
  });
})();
