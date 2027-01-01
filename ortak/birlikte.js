// İki kişilik oyunların ortak iskeleti: menü, tanıtım, iki oyuncunun düğmeleri, geri sayım, duraklatma, sonuç.
// Oyunun kuralları motorda: M.BOLUMLER, M.yeni(no, rastgele, usta), M.adim(s, dt, [girdi0, girdi1]) ve isteğe bağlı M.bot(s, kim).
// girdi: { sol, sag, a, b1... } basılı mı. s.olaylar: [{ o, kim?, x?, y? }]  s.durum: 'oyun' ya da 'bitti'.
// Uzaktan (ortak/uzak.js) oynanırken her cihazda tek oyuncunun düğmeleri görünür; oyunu kuran cihaz yürütür (ortak/esit.js).
// takim: true ise birlikte kazanılır (s.kazandi, s.yildiz), değilse karşılıklıdır (s.kazanan).
const Birlikte = {
  // Parmak çok kısa dokunsa bile bir adım boyunca basılı sayılır
  kur(O) {
    const M = O.M, $ = id => document.getElementById(id), ad = Kayit.ad;
    // Uzaktan oynarken: ben (0 kuran, 1 konuk), evre, usta, hazir, zafer, net (Esit)
    let uzak = null;
    const ADLAR = ['karamel', 'paytak'].map((k, p) => () => (uzak ? (p === uzak.ben ? T('Sen', 'You') : T('Arkadaşın', 'Your friend')) : ad(k)));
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
    const botVar = () => !uzak && !O.takim && !!M.bot && kayit.bot;
    const tekim = () => (uzak ? uzak.ben : botVar() ? 0 : null);       // bu cihazda tek kişi oynuyorsa sırası
    const usta = () => (uzak ? uzak.usta : kayit.usta);

    // ---------- Panolar ----------
    const ekran = acik => { $('gosterge').hidden = !acik; for (const p of [0, 1]) $('p' + p).hidden = !acik || (tekim() ?? p) !== p; if (!acik) $('sayim').hidden = true; };
    function pano(html, dugmeler) { Pano.ac(html, dugmeler); oynaniyor = false; birakHepsini(); }
    const acikMi = n => !O.takim || n <= kayit.acik;
    const yildizlar = () => (usta() ? kayit.ustaYildiz : kayit.yildiz);   // usta modunun yıldızları ayrı
    const yeniOyun = () => M.yeni(no, Math.random, usta());
    const ustaSec = '<div class="kimle"><button id="u0"></button><button id="u1"></button></div>';
    function ustaBagla(sonra) {
      for (const [u, yazi] of [T('🙂 Normal', '🙂 Normal'), T('🔥 Usta', '🔥 Expert')].entries()) {
        $('u' + u).textContent = yazi; $('u' + u).classList.toggle('secili', u === +kayit.usta);
        $('u' + u).onclick = () => { kayit.usta = !!u; Kayit.sakla(); sonra(); };
      }
    }
    function bolumSec(git) {
      const m = Pano.bolumler({ adlar: M.BOLUMLER.map((_, i) => O.bolumAd(i + 1)), acik: O.takim ? kayit.acik : M.BOLUMLER.length, isaret: n => (O.takim ? '⭐'.repeat(yildizlar()[n] || 0) : ''), git, goster: O.takim });
      if (!O.takim) m.d.oyna = () => git(no);
      return m;
    }
    function menu() {
      if (uzak) { uzakMenu(); return; }
      ekran(false); s = null;
      const m = bolumSec(n => tanit(n));
      pano(`<h1>${O.simge} ${O.baslik}</h1><p>${O.anlat}</p>
        ${O.takim || !M.bot ? '' : `<div class="kimle"><button id="iki" class="${kayit.bot ? '' : 'secili'}">${T('👫 İki kişi', '👫 Two players')}</button><button id="bot" class="${kayit.bot ? 'secili' : ''}">${T('🤖 Bilgisayara karşı', '🤖 Play the computer')}</button></div>`}
        ${ustaSec}${m.html}<div class="dugmeler">${Uzak.dugme()}${Pano.karakterDugmesi()}</div>`, m.d);
      ustaBagla(menu);
      if ($('iki')) for (const [id, b] of [['iki', false], ['bot', true]]) $(id).onclick = () => { kayit.bot = b; Kayit.sakla(); menu(); };
      if ($('uzakAc')) $('uzakAc').onclick = uzaktan;
    }
    function tanit(n) {
      no = n; ekran(false); s = yeniOyun();
      if (uzak) { uzak.evre = 'tanit'; uzak.hazir = [false, false]; if (!uzak.ben) Uzak.gonder({ t: 'tanit', no, usta: uzak.usta, takas }); }
      const yer = p => (uzak ? (p === uzak.ben ? T('Düğmelerin solda', 'Your buttons are on the left') : T('Kendi tabletinde', 'On their own tablet'))
        : botVar() && p ? T('🤖 Bilgisayar', '🤖 Computer') : p ? T('Sağdaki mavi düğmeler', 'Blue buttons on the right') : T('Soldaki kırmızı düğmeler', 'Red buttons on the left'));
      const roller = [0, 1].map(p => `<div><b>${ADLAR[p]()}</b>${O.takim ? O.rolAd(rol(p)) : yer(p)}</div>`).join('');
      const degis = O.takim && !uzak?.ben, geri = !uzak?.ben;
      pano(`<h1>${no}. ${O.bolumAd(no)}${usta() ? ' 🔥' : ''}</h1><ul class="yeni">${O.bolumAnlat(no).map(y => `<li>${y}</li>`).join('')}</ul>
        <div class="roller">${roller}</div>
        <div class="dugmeler"><button class="dugme" id="d1">${uzak ? T('Hazırım!', 'I’m ready!') : T('Başla!', 'Start!')}</button>${degis ? `<button class="dugme sade" id="d2">${T('🔄 Görev değiştir', '🔄 Swap jobs')}</button>` : ''}${geri ? `<button class="dugme sade" id="d4">${T('Bölümler', 'Levels')}</button>` : ''}</div>`,
      { d1: uzak ? () => hazir(uzak.ben) : basla, ...(geri && { d4: menu }), ...(degis && { d2: () => { takas = !takas; tanit(no); } }) });
    }

    // ---------- Uzaktan ----------
    const cikDugme = () => `<button class="dugme sade" id="cik">${T('🚪 Çık', '🚪 Leave')}</button>`;
    function uzaktan() {
      Uzak.ac({
        oyun: O.id,
        basla(ben) { uzak = { ben, evre: 'menu', usta: kayit.usta, hazir: [], zafer: [0, 0], net: null }; takas = false; uzakMenu(); },
        mesaj: uzakMesaj,
        koptu() { if (uzak?.evre === 'oyun' && oynaniyor) mola(); },
        geldi() { uzak?.net?.bastan?.(); },
        bitti() { uzak = null; takas = false; menu(); },
      });
    }
    function uzakMenu() {
      ekran(false); s = null; uzak.evre = 'menu'; uzak.net = null;
      if (uzak.ben) { pano(`<h1>${T('🎉 Buluştunuz!', '🎉 You are together!')}</h1><p>⏳ ${T('Arkadaşın bölüm seçiyor…', 'Your friend is choosing a level…')}</p>${Uzak.tepkiler()}<div class="dugmeler">${cikDugme()}</div>`, { cik: Uzak.cik }); return; }
      uzak.usta = kayit.usta; Uzak.gonder({ t: 'menu' });
      const m = bolumSec(n => tanit(n));
      pano(`<h1>${T('🎉 Buluştunuz!', '🎉 You are together!')}</h1><p>${T('Bölümü sen seç!', 'You choose the level!')}</p>${ustaSec}${m.html}${Uzak.tepkiler()}<div class="dugmeler">${cikDugme()}</div>`, { ...m.d, cik: Uzak.cik });
      ustaBagla(uzakMenu);
    }
    function hazir(p) {
      if (uzak.evre !== 'tanit') return;
      uzak.hazir[p] = true;
      if (p === uzak.ben) { Ses.baslat(); Uzak.gonder({ t: 'hazir' }); $('d1').disabled = true; $('d1').textContent = T('⏳ Arkadaşın bekleniyor…', '⏳ Waiting for your friend…'); }
      if (!uzak.ben && uzak.hazir[0] && uzak.hazir[1]) basla();
    }
    function uzakMesaj(m) {
      if (!uzak) return;
      const { ben, net } = uzak, bolumVar = Number.isInteger(m.no) && m.no >= 1 && m.no <= M.BOLUMLER.length;
      if (m.t === 'hazir') hazir(1 - ben);
      if (m.t === 'mola' && uzak.evre === 'oyun' && oynaniyor) mola();
      if (m.t === 'devam' && uzak.evre === 'oyun' && !oynaniyor) devam();
      if (!ben) { if (m.t === 'g') net?.girdi?.(m); return; }
      // Bundan sonrası yalnızca konukta: kuran cihaz yönetir
      if (m.t === 'menu') uzakMenu();
      if (m.t === 'tanit' && bolumVar) { uzak.usta = !!m.usta; takas = !!m.takas; tanit(m.no); }
      if (m.t === 'basla') basla();
      if (m.t === 'd' && net && uzak.evre === 'oyun') {
        const l = net.al(m); s = net.s;
        if (oynaniyor) for (const o of l) O.olay(o, s, api);
      }
      if (m.t === 'sonuc' && net) { net.al(m.d); s = net.kesin(); Ses.cal(O.takim && !s.kazandi ? 'dusme' : 'kazanma'); sonuc(); }
    }

    function basla() {
      Ses.baslat();
      s = yeniOyun(); parcalar = []; yazilar = []; bitis = 0; kalan = 0; sayim = 3.2; sarsinti = 0;
      if (uzak) {
        uzak.evre = 'oyun'; uzak.net = uzak.ben ? Esit.konuk(M, s, rol(1)) : Esit.kurucu(s);
        if (!uzak.ben) { Uzak.gonder({ t: 'basla' }); Uzak.gonder(uzak.net.paket({}, true)); }
      }
      dugmeleriKur(); ekran(true); Pano.kapat(); oynaniyor = true;
    }
    function devam() { Pano.kapat(); sayim = Math.max(sayim, 1.6); oynaniyor = true; }
    function duraklat() {
      if (!oynaniyor || bitis) return;
      if (uzak) Uzak.gonder({ t: 'mola' });
      mola();
    }
    function mola() {
      const yonetir = !uzak?.ben;
      pano(`<h1>${T('Mola!', 'Break!')}</h1><div class="dugmeler"><button class="dugme" id="d1">${T('Devam et', 'Go on')}</button>${yonetir ? `<button class="dugme sade" id="d2">${T('Baştan başla', 'Start again')}</button>` : ''}<button class="dugme sade" id="d3"></button>${yonetir ? `<button class="dugme sade" id="d4">${T('Bölümler', 'Levels')}</button>` : ''}${uzak ? cikDugme() : ''}</div>${uzak ? Uzak.tepkiler() : ''}`,
        { d1: () => { if (uzak) Uzak.gonder({ t: 'devam' }); devam(); }, ...(yonetir && { d2: basla, d4: menu }), ...(uzak && { cik: Uzak.cik }) });
      Pano.muzikDugmesi('d3');
    }
    function sonuc() {
      const satir = (O.sonuc(s) || []).map(y => `<p>${y}</p>`).join('');
      const sonrakiVar = no < M.BOLUMLER.length;
      if (uzak) {
        uzak.evre = 'sonuc';
        if (!uzak.ben) { uzak.net.bastan(); Uzak.gonder({ t: 'sonuc', d: uzak.net.paket({}, true) }); }
        if (!O.takim) uzak.zafer[s.kazanan]++;
      }
      const konuk = !!uzak?.ben, zafer = uzak ? uzak.zafer : kayit.zafer;
      // Uzaktan: bölümü kuran seçer, ikisi de simge yollayabilir
      const goster = (html, dugmeler, is) => pano(`${html}${konuk ? `<p>⏳ ${T('Arkadaşın seçiyor…', 'Your friend is choosing…')}</p>` : ''}${uzak ? Uzak.tepkiler() : ''}<div class="dugmeler">${konuk ? '' : dugmeler}${uzak ? cikDugme() : ''}</div>`, { ...(!konuk && is), ...(uzak && { cik: Uzak.cik }) });
      if (O.takim) {
        if (s.kazandi) {
          Kayit.veri.yildiz += Math.max(0, s.yildiz - (yildizlar()[no] || 0));
          yildizlar()[no] = Math.max(yildizlar()[no] || 0, s.yildiz);
          kayit.acik = Math.max(kayit.acik, Math.min(no + 1, M.BOLUMLER.length));
          Kayit.sakla();
        }
        const ileri = s.kazandi && sonrakiVar;
        goster(`<h1>${s.kazandi ? T('🎉 Birlikte başardınız!', '🎉 You did it together!') : T('Az kaldı! Bir daha deneyin.', 'So close! Try again.')}</h1>
          ${s.kazandi ? `<p class="buyukYildiz">${'⭐'.repeat(s.yildiz)}<i>${'⭐'.repeat(3 - s.yildiz)}</i></p>` : ''}${satir}
          ${ileri ? `<p>${T('🔄 Sıradaki bölümde görevler değişiyor!', '🔄 In the next level you swap jobs!')}</p>` : ''}`,
          `${ileri ? `<button class="dugme" id="d1">${T('Sıradaki', 'Next')}</button>` : ''}<button class="dugme ${ileri ? 'sade' : ''}" id="d2">${T('Yine oyna', 'Play again')}</button><button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button>`,
        { ...(ileri && { d1: () => { takas = !takas; tanit(no + 1); } }), d2: basla, d3: menu });
      } else {
        if (!botVar() && !uzak) { kayit.zafer[s.kazanan]++; Kayit.sakla(); }
        const benKazandim = uzak && s.kazanan === uzak.ben;
        goster(`<h1>🏆 ${benKazandim ? T('Sen kazandın!', 'You win!') : T(`${ADLAR[s.kazanan]()} kazandı!`, `${ADLAR[s.kazanan]()} wins!`)}</h1>${satir}
          ${botVar() ? '' : `<p>${T('Toplam', 'All games')}: ${ADLAR[0]()} <b>${zafer[0]}</b> – <b>${zafer[1]}</b> ${ADLAR[1]()}</p>`}`,
          `<button class="dugme" id="d1">${T('Rövanş!', 'Play again!')}</button>${sonrakiVar ? `<button class="dugme sade" id="d2">${T('Sıradaki', 'Next')}</button>` : ''}<button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button>`,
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
      const tek = tekim();
      for (const p of tek === null ? [0, 1] : [tek]) for (const d of O.dugmeler(rol(p), s, dikey())) {
        if (d.tus[p] !== e.code && !(tek !== null && d.tus[1 - p] === e.code)) continue;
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
        if (uzak?.ben) {                               // konuk: kendi ekranında ilerler, olaylar kurandan gelir
          const m = uzak.net.adim(g[rol(1)]); s = uzak.net.s;
          if (m) Uzak.gonder(m, true);
          continue;
        }
        if (uzak) g[rol(1)] = uzak.net.al();
        if (botVar()) g[1] = M.bot(s, 1);
        if (s.durum === 'oyun') M.adim(s, ADIM, g);
        if (uzak) { uzak.net.olaylar(s.olaylar); const m = uzak.net.paket(g[rol(0)]); if (m) Uzak.gonder(m, true); }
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
      if (s.durum === 'bitti' && !uzak?.ben) {
        if (!bitis) Ses.cal(O.takim && !s.kazandi ? 'dusme' : 'kazanma');
        bitis += dt; if (bitis > 1.5) sonuc();
      }
    }
    function alan(w, h) {
      if (dikey()) return { x: 8, y: 66, w: w - 16, h: h - 66 - Math.max($('p0').offsetHeight, $('p1').offsetHeight) - 20 };
      const yan = 158; return { x: yan, y: 62, w: w - yan - (tekim() === null ? yan : 12), h: h - 70 };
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
    if (Uzak.cagri()) uzaktan();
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
