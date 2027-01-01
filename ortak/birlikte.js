// İki kişilik oyunların ortak iskeleti: menü, tanıtım, iki oyuncunun düğmeleri, geri sayım, duraklatma, sonuç.
// Oyunun kuralları motorda: M.BOLUMLER, M.yeni(no, rastgele, usta), M.adim(s, dt, [girdi0, girdi1]) ve isteğe bağlı M.bot(s, kim).
// girdi: { sol, sag, a, b1... } basılı mı. s.olaylar: [{ o, kim?, x?, y? }]  s.durum: 'oyun' ya da 'bitti'.
// takim: true ise birlikte kazanılır (s.kazandi, s.yildiz), değilse karşılıklıdır (s.kazanan).
const Birlikte = {
  // Parmak çok kısa dokunsa bile bir adım boyunca basılı sayılır
  kur(O) {
    const M = O.M, $ = id => document.getElementById(id), ad = Kayit.ad;
    const ADLAR = [() => ad('karamel'), () => ad('paytak')];
    const kayit = Kayit.veri[O.id] = { acik: 1, yildiz: {}, ustaYildiz: {}, usta: false, bot: false, zafer: [0, 0], ...Kayit.veri[O.id] };
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.insertAdjacentHTML('afterbegin', `<canvas id="tuval" aria-hidden="true"></canvas>
      <div class="gosterge" id="gosterge" hidden><span class="rozet" id="gorev"></span><span class="bosluk"></span>
        <a class="rozet ev" href="index.html" aria-label="${T('Ana sayfa', 'Home')}">🏠</a><button class="rozet" id="sesDugme" aria-label="${T('Sesi aç veya kapat', 'Sound on or off')}"></button>
        <button class="rozet" id="duraklat" aria-label="${T('Duraklat', 'Pause')}">⏸</button></div>
      <div class="takim" id="p0" hidden></div><div class="takim" id="p1" hidden></div><div id="sayim" hidden></div>
      <div class="perde" id="perde"><div class="pano" id="pano"></div></div>`);
    const tuval = $('tuval'), c = tuval.getContext('2d');
    let no = 1, s = null, oynaniyor = false, saat = 0, sayim = 0, takas = false, kalan = 0, bitis = 0, sarsinti = 0;
    let parcalar = [], yazilar = [];
    const basili = [{}, {}], bekleyen = [{}, {}];      // oyuncuya göre (sol, sağ)
    const rol = p => (O.takim && takas ? 1 - p : p);   // takım oyununda oyuncular görev değiştirebilir
    const botVar = () => !O.takim && !!M.bot && kayit.bot;

    // ---------- Panolar ----------
    const ekran = acik => { $('gosterge').hidden = $('p0').hidden = !acik; $('p1').hidden = !acik || botVar(); if (!acik) $('sayim').hidden = true; };
    function pano(html, dugmeler) { Pano.ac(html, dugmeler); oynaniyor = false; birakHepsini(); }
    const acikMi = n => !O.takim || n <= kayit.acik;
    const yildizlar = () => (kayit.usta ? kayit.ustaYildiz : kayit.yildiz);   // usta modunun yıldızları ayrı
    const yeniOyun = () => M.yeni(no, Math.random, kayit.usta);
    function menu() {
      ekran(false); s = null;
      const d = {};
      const kutular = M.BOLUMLER.map((_, i) => {
        const n = i + 1, acik = acikMi(n);
        if (acik) d['b' + n] = () => tanit(n);
        return `<button id="b${n}" ${acik ? '' : 'disabled'} class="${O.takim && n === kayit.acik && !yildizlar()[n] ? 'siradaki' : ''}"><span>${n}.</span><span>${O.bolumAd(n)}</span><span>${O.takim ? (acik ? '⭐'.repeat(yildizlar()[n] || 0) || T('Oyna', 'Play') : '🔒') : T('Oyna', 'Play')}</span></button>`;
      }).join('');
      pano(`<h1>${O.simge} ${O.baslik}</h1><p>${O.anlat}</p>
        ${O.takim || !M.bot ? '' : `<div class="kimle"><button id="iki" class="${kayit.bot ? '' : 'secili'}">${T('👫 İki kişi', '👫 Two players')}</button><button id="bot" class="${kayit.bot ? 'secili' : ''}">${T('🤖 Bilgisayara karşı', '🤖 Play the computer')}</button></div>`}
        <div class="kimle"><button id="u0" class="${kayit.usta ? '' : 'secili'}">${T('🙂 Normal', '🙂 Normal')}</button><button id="u1" class="${kayit.usta ? 'secili' : ''}">${T('🔥 Usta', '🔥 Expert')}</button></div>
        <div class="bolumler">${kutular}</div><div class="dugmeler"><button class="dugme sade" id="d3"></button><a class="dugme sade" href="index.html">${T('Ana sayfa', 'Home')}</a></div>`, d);
      Pano.muzikDugmesi('d3');
      for (const u of [0, 1]) $('u' + u).onclick = () => { kayit.usta = !!u; Kayit.sakla(); menu(); };
      if ($('iki')) for (const [id, b] of [['iki', false], ['bot', true]]) $(id).onclick = () => { kayit.bot = b; Kayit.sakla(); menu(); };
    }
    function tanit(n) {
      no = n; ekran(false); s = yeniOyun();
      const roller = [0, 1].map(p => `<div><b>${ADLAR[p]()}</b>${O.takim ? O.rolAd(rol(p)) : botVar() && p ? T('🤖 Bilgisayar', '🤖 Computer') : p ? T('Sağdaki mavi düğmeler', 'Blue buttons on the right') : T('Soldaki kırmızı düğmeler', 'Red buttons on the left')}</div>`).join('');
      pano(`<h1>${no}. ${O.bolumAd(no)}${kayit.usta ? ' 🔥' : ''}</h1><ul class="yeni">${O.bolumAnlat(no).map(y => `<li>${y}</li>`).join('')}</ul>
        <div class="roller">${roller}</div>
        <div class="dugmeler"><button class="dugme" id="d1">${T('Başla!', 'Start!')}</button>${O.takim ? `<button class="dugme sade" id="d2">${T('🔄 Görev değiştir', '🔄 Swap jobs')}</button>` : ''}<button class="dugme sade" id="d4">${T('Bölümler', 'Levels')}</button></div>`,
      { d1: basla, d4: menu, ...(O.takim && { d2: () => { takas = !takas; tanit(no); } }) });
    }
    function basla() {
      Ses.baslat();
      s = yeniOyun(); parcalar = []; yazilar = []; bitis = 0; kalan = 0; sayim = 3.2; sarsinti = 0;
      dugmeleriKur(); ekran(true); Pano.kapat(); oynaniyor = true;
    }
    function duraklat() {
      if (!oynaniyor || bitis) return;
      pano(`<h1>${T('Mola!', 'Break!')}</h1><div class="dugmeler"><button class="dugme" id="d1">${T('Devam et', 'Go on')}</button><button class="dugme sade" id="d2">${T('Baştan başla', 'Start again')}</button><button class="dugme sade" id="d3"></button><button class="dugme sade" id="d4">${T('Bölümler', 'Levels')}</button></div>`,
        { d1: () => { Pano.kapat(); sayim = Math.max(sayim, 1.6); oynaniyor = true; }, d2: basla, d4: menu });
      Pano.muzikDugmesi('d3');
    }
    function sonuc() {
      const satir = (O.sonuc(s) || []).map(y => `<p>${y}</p>`).join('');
      const sonrakiVar = no < M.BOLUMLER.length;
      if (O.takim) {
        if (s.kazandi) {
          Kayit.veri.yildiz += Math.max(0, s.yildiz - (yildizlar()[no] || 0));
          yildizlar()[no] = Math.max(yildizlar()[no] || 0, s.yildiz);
          kayit.acik = Math.max(kayit.acik, Math.min(no + 1, M.BOLUMLER.length));
          Kayit.sakla();
        }
        const ileri = s.kazandi && sonrakiVar;
        pano(`<h1>${s.kazandi ? T('🎉 Birlikte başardınız!', '🎉 You did it together!') : T('Az kaldı! Bir daha deneyin.', 'So close! Try again.')}</h1>
          ${s.kazandi ? `<p class="buyukYildiz">${'⭐'.repeat(s.yildiz)}<i>${'⭐'.repeat(3 - s.yildiz)}</i></p>` : ''}${satir}
          ${ileri ? `<p>${T('🔄 Sıradaki bölümde görevler değişiyor!', '🔄 In the next level you swap jobs!')}</p>` : ''}
          <div class="dugmeler">${ileri ? `<button class="dugme" id="d1">${T('Sıradaki', 'Next')}</button>` : ''}<button class="dugme ${ileri ? 'sade' : ''}" id="d2">${T('Yine oyna', 'Play again')}</button><button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button></div>`,
        { ...(ileri && { d1: () => { takas = !takas; tanit(no + 1); } }), d2: basla, d3: menu });
      } else {
        if (!botVar()) { kayit.zafer[s.kazanan]++; Kayit.sakla(); }
        pano(`<h1>🏆 ${T(`${ADLAR[s.kazanan]()} kazandı!`, `${ADLAR[s.kazanan]()} wins!`)}</h1>${satir}
          ${botVar() ? '' : `<p>${T('Toplam', 'All games')}: ${ADLAR[0]()} <b>${kayit.zafer[0]}</b> – <b>${kayit.zafer[1]}</b> ${ADLAR[1]()}</p>`}
          <div class="dugmeler"><button class="dugme" id="d1">${T('Rövanş!', 'Play again!')}</button>${sonrakiVar ? `<button class="dugme sade" id="d2">${T('Sıradaki', 'Next')}</button>` : ''}<button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button></div>`,
        { d1: basla, ...(sonrakiVar && { d2: () => tanit(no + 1) }), d3: menu });
      }
    }

    // ---------- Düğmeler ----------
    const dikey = () => innerHeight > innerWidth;
    function dugmeleriKur() {
      for (const p of [0, 1]) {
        $('p' + p).innerHTML = `<b>${ADLAR[p]()}${O.takim ? `<small>${O.rolAd(rol(p))}</small>` : ''}</b>` +
          O.dugmeler(rol(p), s, dikey()).map(d => `<button data-k="${d.k}" class="${d.genis ? 'genis' : ''}" aria-label="${d.ad}">${d.simge}</button>`).join('');
      }
    }
    addEventListener('resize', () => { if (s && oynaniyor) dugmeleriKur(); });
    const parmaklar = new Map();                       // pointerId: [oyuncu, tuş]
    const bas = (p, k) => { if (k) { basili[p][k] = (basili[p][k] || 0) + 1; bekleyen[p][k] = true; } };
    const birak = (p, k) => { if (k && basili[p][k]) basili[p][k]--; };
    function birakHepsini() { parmaklar.clear(); tuslar.clear(); for (const p of [0, 1]) { basili[p] = {}; bekleyen[p] = {}; } }
    // Parmak düğmeden düğmeye kayabilir; en yakın düğme sayılır
    function hangi(p, e) {
      let en = null, u = 34;
      for (const d of $('p' + p).querySelectorAll('button')) {
        const r = d.getBoundingClientRect();
        const m = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (m < u) { u = m; en = d.dataset.k; }
      }
      return en;
    }
    for (const p of [0, 1]) {
      const kutu = $('p' + p);
      kutu.onpointerdown = e => {
        e.preventDefault(); if (!oynaniyor) return;
        try { kutu.setPointerCapture(e.pointerId); } catch { /* parmak çoktan kalktı */ }
        const k = hangi(p, e); parmaklar.set(e.pointerId, [p, k]); bas(p, k);
      };
      kutu.onpointermove = e => {
        const m = parmaklar.get(e.pointerId); if (!m) return;
        const k = hangi(p, e); if (k !== m[1]) { birak(p, m[1]); bas(p, k); m[1] = k; }
      };
      kutu.onpointerup = kutu.onpointercancel = e => { const m = parmaklar.get(e.pointerId); if (m) { birak(...m); parmaklar.delete(e.pointerId); } };
    }
    // Klavye: her düğmenin iki oyuncu için ayrı tuşu var (d.tus)
    const tuslar = new Map();
    addEventListener('keydown', e => {
      if (!oynaniyor) return;
      if (e.code === 'Escape') { duraklat(); return; }
      for (const p of botVar() ? [0] : [0, 1]) for (const d of O.dugmeler(rol(p), s, dikey())) {
        if (d.tus[p] !== e.code && !(botVar() && d.tus[1] === e.code)) continue;
        e.preventDefault();
        if (!e.repeat && !tuslar.has(e.code)) { tuslar.set(e.code, [p, d.k]); bas(p, d.k); }
      }
    });
    addEventListener('keyup', e => { const m = tuslar.get(e.code); if (m) { birak(...m); tuslar.delete(e.code); } });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('blur', birakHepsini);
    document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
    $('duraklat').onclick = duraklat;
    const sesYaz = () => { $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇'; };
    $('sesDugme').onclick = e => { Ses.baslat(); Ses.degistir(); sesYaz(); e.currentTarget.blur(); };
    sesYaz();

    // ---------- Efektler (ekran noktasıyla) ----------
    const api = {
      sakin,
      ad: p => ADLAR[p](),
      sac(x, y, renkler, adet = 14) {
        for (let i = 0; i < adet; i++) { const a = Math.random() * 6.3, h = 50 + Math.random() * 150; parcalar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 50, omur: 0.6, renk: renkler[i % renkler.length] }); }
      },
      yaz(x, y, metin, renk = '#ffe9a8') { yazilar.push({ x, y, metin, renk, omur: 1.3 }); },
      sars(t = 0.25) { sarsinti = t; },
    };

    // ---------- Döngü ----------
    const ADIM = 1 / 60;
    function ilerle(dt) {
      $('gorev').textContent = O.ust(s);
      if (sayim > 0) {
        const o = Math.ceil(sayim - 0.2); sayim -= dt;
        const y = Math.ceil(sayim - 0.2);
        $('sayim').hidden = sayim <= 0; $('sayim').textContent = y > 0 ? y : T('Hadi!', 'Go!');
        $('sayim').style.fontSize = y > 0 ? '' : 'min(20vw, 30vh)';
        if (y !== o) Ses.cal(y > 0 ? 'dur' : 'guc');
        if (sayim > 0.2) return;
      }
      kalan = Math.min(kalan + dt, ADIM * 5);
      while (kalan >= ADIM) {
        kalan -= ADIM;
        const g = [{}, {}];
        for (const p of [0, 1]) { for (const k in basili[p]) if (basili[p][k]) g[rol(p)][k] = true; for (const k in bekleyen[p]) g[rol(p)][k] = true; bekleyen[p] = {}; }
        if (botVar()) g[1] = M.bot(s, 1);
        if (s.durum === 'oyun') M.adim(s, ADIM, g);
        for (const o of s.olaylar) O.olay(o, s, api);
        s.olaylar.length = 0;
      }
      $('gorev').textContent = O.ust(s);
      for (const p of [0, 1]) for (const d of $('p' + p).querySelectorAll('button')) {
        const k = d.dataset.k;
        d.classList.toggle('basili', !!basili[p][k]);
        const h = O.hal?.(s, rol(p), k) || '';
        d.classList.toggle('bos', h === 'bos'); d.classList.toggle('acele', h === 'acele');
      }
      if (s.durum === 'bitti') {
        if (!bitis) Ses.cal(O.takim && !s.kazandi ? 'dusme' : 'kazanma');
        bitis += dt; if (bitis > 1.5) sonuc();
      }
    }
    function alan(w, h) {
      if (dikey()) return { x: 8, y: 66, w: w - 16, h: h - 66 - Math.max($('p0').offsetHeight, $('p1').offsetHeight) - 20 };
      const yan = 158; return { x: yan, y: 62, w: w - yan - (botVar() ? 12 : yan), h: h - 70 };
    }
    let onceki = 0;
    function dongu(ms) {
      requestAnimationFrame(dongu);
      const dt = Math.min(0.05, (ms - onceki) / 1000); onceki = ms; saat += dt;
      if (oynaniyor) ilerle(dt);
      const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (tuval.width !== Math.round(w * d) || tuval.height !== Math.round(h * d)) { tuval.width = Math.round(w * d); tuval.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0);
      if (!s) { Mevsim.arka(c, w, h, sakin ? 0 : saat); return; }
      c.save();
      if (sarsinti > 0 && !sakin) { sarsinti -= dt; c.translate(Math.sin(saat * 70) * 5, Math.cos(saat * 60) * 4); }
      O.ciz(c, alan(w, h), s, saat, { w, h, dikey: dikey(), sakin });
      c.restore();
      for (const q of parcalar) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 320 * dt; q.omur -= dt; c.globalAlpha = Math.max(0, q.omur / 0.6); c.fillStyle = q.renk; c.beginPath(); c.arc(q.x, q.y, 4, 0, 7); c.fill(); }
      parcalar = parcalar.filter(q => q.omur > 0);
      c.textAlign = 'center'; c.font = '800 22px system-ui, sans-serif'; c.lineJoin = 'round';
      for (const q of yazilar) {
        q.y -= 30 * dt; q.omur -= dt; c.globalAlpha = Math.max(0, Math.min(1, q.omur * 2));
        const yari = c.measureText(q.metin).width / 2 + 6, x = Math.max(yari, Math.min(w - yari, q.x));
        c.strokeStyle = '#1a2744'; c.lineWidth = 6; c.strokeText(q.metin, x, q.y); c.fillStyle = q.renk; c.fillText(q.metin, x, q.y);
      }
      c.globalAlpha = 1; yazilar = yazilar.filter(q => q.omur > 0);
    }
    requestAnimationFrame(dongu);
    menu();
  },

  // ---------- Ortak çizimler ----------
  kutu(c, x, y, w, h, r, renk) { c.fillStyle = renk; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
  yuvar(c, x, y, rx, ry, renk) { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); },
  // Yukarıdan görünen kızak ve üstündeki oyuncu (p: 0 kahraman, 1 yardımcı)
  kizak(c, x, y, o, p, aci = 0, ek = {}) {
    c.save(); c.translate(x, y); c.scale(o, o); c.rotate(aci);
    for (const k of [-19, 19]) this.kutu(c, k - 3, -34, 6, 66, 3, '#5a3a22');
    this.kutu(c, -18, -26, 36, 54, 8, p ? '#2468c9' : '#d92f3a');
    this.kutu(c, -12, -20, 24, 42, 6, p ? '#5b97ea' : '#f0616b');
    if (p) Karakterler.paytak(c, 0, 18, 0.85, ek); else Karakterler.karamel(c, -6, 18, 0.72, ek);
    c.restore();
  },
  cam(c, x, y, o) {
    this.yuvar(c, x, y, 20 * o, 7 * o, 'rgba(40,70,120,.25)');
    c.fillStyle = '#6b4526'; c.fillRect(x - 4 * o, y - 12 * o, 8 * o, 12 * o);
    for (const [yy, b] of [[-8, 24], [-26, 19], [-42, 14]]) {
      c.fillStyle = '#2b7a57'; c.beginPath(); c.moveTo(x - b * o, y + yy * o); c.lineTo(x, y + (yy - 28) * o); c.lineTo(x + b * o, y + yy * o); c.fill();
      c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x - b * 0.42 * o, y + (yy - 16) * o); c.lineTo(x, y + (yy - 28) * o); c.lineTo(x + b * 0.42 * o, y + (yy - 16) * o); c.fill();
    }
  },
  kardanAdam(c, x, y, o) {
    this.yuvar(c, x, y, 22 * o, 7 * o, 'rgba(40,70,120,.25)');
    this.yuvar(c, x, y - 15 * o, 20 * o, 18 * o, '#fff'); this.yuvar(c, x, y - 42 * o, 14 * o, 13 * o, '#fff');
    c.strokeStyle = '#b9cbe4'; c.lineWidth = 2 * o; c.beginPath(); c.ellipse(x, y - 15 * o, 20 * o, 18 * o, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x, y - 42 * o, 14 * o, 13 * o, 0, 0, 7); c.stroke();
    for (const k of [-5, 5]) this.yuvar(c, x + k * o, y - 45 * o, 2 * o, 2.4 * o, '#1a2744');
    c.fillStyle = '#f2842b'; c.beginPath(); c.moveTo(x, y - 42 * o); c.lineTo(x + 13 * o, y - 39 * o); c.lineTo(x, y - 37 * o); c.fill();
  },
  simge(c, yazi, x, y, boy) { c.font = `${boy}px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a2744'; c.fillText(yazi, x, y); c.textBaseline = 'alphabetic'; },
};
