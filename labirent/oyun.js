// Buz Labirenti'nin çizimi ve düğmeleri. Kurallar motor.js, haritalar bolumler.js içinde.
(() => {
  const M = LabirentMotor, BOLUMLER = LABIRENT_BOLUMLER, ad = Kayit.ad;
  const $ = id => document.getElementById(id);
  const tuval = $('tuval'), c = tuval.getContext('2d');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kayit = Kayit.veri.labirent = { acik: 1, yildiz: {}, ...Kayit.veri.labirent };
  const SKOR_NO = 20;   // skor tablosunda bu oyunun bölümleri 21'den başlar
  const IPUCU = { hak: 3, puan: 100 }; // bölüm başına kaç ipucu, her biri kaç puan götürür
  const HIZ = 13;       // saniyede kaç kare kayar
  const KARE = 64;      // bir karenin çizim boyu

  const AD_EN = ['First Slide', 'Frozen Babies', 'Soft Snow', 'Watch the Water!', 'Thin Ice', 'The Lost Key', 'Windy Day', 'Secret Tunnel', 'Who Walks Here?', 'Dark Cave', 'Storm', 'Ice Palace'];
  const bolumAd = n => T(BOLUMLER[n - 1].ad, AD_EN[n - 1]);

  let no = 1, b, d;                 // bölüm ve oyunun durumu
  let gor;                          // ekranda görünen hâl (kayarken adım adım değişir)
  let gecmis = [], kayis = null, siradaki = null, sonra = null;
  let oynaniyor = false, ipucuSayisi = 0, ipucuYer = null, sagaBakar = true;
  let saat = 0, parcalar = [], yazilar = [];

  const YENI = [
    [T('🧊 Buzda bir kayaya çarpana kadar durmadan kayarsın.', '🧊 On ice you slide and slide. A rock stops you.'), T('🚪 Bütün yavruları kurtarınca iglunun kapısı açılır.', '🚪 Save all the babies. Then the igloo opens.'), T(`💡 Takılırsan İpucu düğmesi sıradaki önemli yeri parlatır, yolu sen bulursun. Her bölümde ${IPUCU.hak} hakkın var, her biri ${IPUCU.puan} puan götürür.`, `💡 Need help? Press Hint. It shows an important place. You have ${IPUCU.hak} hints. One hint costs ${IPUCU.puan} points.`)],
    [T('↩️ Yanlış yere kaydıysan Geri al düğmesi bir önceki yerine döndürür.', '↩️ Wrong way? Press Undo to go back.')],
    [T('☃️ Yumuşak karın üstünde durursun. Yeni yollar açar!', '☃️ Soft snow stops you. Use it to find new ways!')],
    [T('🌊 Suya kayma, üşürsün!', '🌊 Don’t go into the water. It is very cold!')],
    [T('💔 İnce buzdan bir kez geçebilirsin. Sonra kırılır, altından su çıkar.', '💔 You can cross thin ice only one time. Then it breaks!')],
    [T('🔑 Kilitli kapıyı açmak için önce anahtarı al.', '🔑 First get the key. Then open the door.')],
    [T('💨 Rüzgâr seni ok yönüne çevirir.', '💨 The wind pushes you. Follow the arrows.')],
    [T('🌀 Tünelin birinden girersen öbüründen çıkarsın, kaymaya da devam edersin.', '🌀 Go into one tunnel. Come out of the other one!')],
    [T(`👣 ${ad('yeti')} devriye geziyor! Sen her kaydığında bir adım atar. Gideceği yer okla görünür, ona çarpma.`, `👣 ${ad('yeti')} is walking here! You move, then ${ad('yeti')} takes one step. The arrow shows where. Don’t touch!`)],
    [T(`🖤 Burası çok karanlık. ${ad('karamel')} burnuyla yalnızca yakınını aydınlatır.`, `🖤 It is very dark here. The nose of ${ad('karamel')} is your light.`)],
    [T('🌪️ Rüzgâr, anahtar ve devriye bir arada!', `🌪️ Wind, a key and ${ad('yeti')}, all together!`)],
    [T('🏰 Son bölüm! Öğrendiğin her şey burada.', '🏰 This is the last level! You can do it!')],
  ];

  // ---------- Panolar ----------
  function pano(html, dugmeler) {
    Pano.ac(html, dugmeler);
    oynaniyor = false;
  }
  function oyunEkrani(acik) { $('gosterge').hidden = $('tuslar').hidden = !acik; }
  const skorTablosu = () => { oyunEkrani(false); Pano.skorTablosu(menu); };
  const isimSor = () => { oyunEkrani(false); Pano.isimSor(menu); };

  function menu() {
    if (!Kayit.oyuncu()) { isimSor(); return; }
    oyunEkrani(false);
    const dugmeler = { oyuncu: isimSor, skor: skorTablosu };
    const kutular = BOLUMLER.map((q, i) => {
      const n = i + 1, acik = n <= kayit.acik;
      if (acik) dugmeler['b' + n] = () => tanit(n);
      return `<button id="b${n}" ${acik ? '' : 'disabled'} class="${n === kayit.acik && !kayit.yildiz[n] ? 'siradaki' : ''}" aria-label="${n}. ${bolumAd(n)}${acik ? '' : T(', kilitli', ', locked')}">${n}<small>${acik ? '⭐'.repeat(kayit.yildiz[n] || 0) : '🔒'}</small></button>`;
    }).join('');
    pano(`<h1>${T(`Buz Labirenti`, `Ice Maze`)}</h1>
      <p>${T(`Uykucu ${ad('yeti')} öyle bir horladı ki her yer buz tuttu! Yavrular buzun içinde kaldı. ${ad('karamel')} kayarak onları kurtarsın.`, `Sleepy ${ad('yeti')} snored very loudly and now everything is ice! The babies are in the ice. Slide with ${ad('karamel')} and save them!`)}</p>
      <p>${T(`Yön düğmelerine bas ya da <b>parmağını kaydır.</b>`, `Press the arrow buttons or <b>swipe.</b>`)}</p>
      <div class="oyuncu"><button class="dugme sade" id="oyuncu">✏️ ${Kayit.oyuncu()}</button>
      <button class="dugme sade" id="skor">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button></div>
      <div class="kutular">${kutular}</div>
      <a class="dugme sade" href="index.html">${T(`Ana menü`, `Main menu`)}</a>`, dugmeler);
  }

  function tanit(n) {
    Ses.baslat();
    oyunEkrani(false);
    const q = M.kur(BOLUMLER[n - 1]);
    pano(`<h1>${n}. ${bolumAd(n)}</h1>
      <p><b>${Karakterler.yavru()[0]} ${T(`Görev: ${q.yavrular.length} yavruyu kurtar, sonra igluya gir.`, `Mission: save ${q.yavrular.length} babies. Then go to the igloo.`)}</b></p>
      <ul class="yeni">${YENI[n - 1].map(y => `<li>${y}</li>`).join('')}</ul>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Hadi!`, `Let’s go!`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: () => basla(n), d2: menu });
  }

  function basla(n) {
    Ses.baslat();
    no = n;
    b = M.kur(BOLUMLER[n - 1]);
    ipucuSayisi = 0;
    bastan();
    oyunEkrani(true);
    devam();
  }

  function bastan() {
    d = M.basla(b);
    gecmis = []; kayis = siradaki = sonra = ipucuYer = null;
    parcalar = []; yazilar = [];
    yerles();
  }

  function devam() {
    Pano.kapat();
    oynaniyor = true;
    gosterge();
  }

  function duraklat() {
    if (!oynaniyor) return;
    pano(`<h1>${T(`Mola!`, `Break time!`)}</h1><p>${T(`${ad('karamel')} seni bekliyor.`, `${ad('karamel')} is waiting for you.`)}</p>
      <p><button class="dugme sade" id="d3"></button></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Devam et`, `Continue`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: devam, d2: menu });
    Pano.muzikDugmesi('d3');
  }

  function kazandi() {
    const fazla = Math.max(0, d.hamle - b.enAz), son = no === BOLUMLER.length;
    const yildiz = fazla <= 3 ? 3 : fazla <= 10 ? 2 : 1;
    const puan = Math.max(100, 500 + no * 50 - fazla * 15 - ipucuSayisi * IPUCU.puan);
    const eski = ((Kayit.veri.skorlar || {})[Kayit.oyuncu()] || {})[SKOR_NO + no] || 0;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length));
    Kayit.veri.yildiz += yildiz * 5;
    Kayit.sakla();
    Skor.ekle(Kayit.oyuncu(), SKOR_NO + no, puan);
    oyunEkrani(false);
    pano(`<h1>${son ? T('Buz Sarayı kurtuldu!', 'The Ice Palace is saved!') : T('Hepsi kurtuldu!', 'Everyone is safe!')}</h1>
      <p class="buyukYildiz" aria-label="${T(`${yildiz} yıldız`, `${yildiz} stars`)}">${'⭐'.repeat(yildiz)}<i>${'⭐'.repeat(3 - yildiz)}</i></p>
      ${son ? `<p>${T(`${ad('yeti')} utandı: “Horladığımı bilmiyordum!” Sonra buz sarayını herkes için kayak pistine çevirdi.`, `${ad('yeti')} said: “Oh! Do I snore?” Now everyone can ski at the Ice Palace!`)}</p>` : ''}
      <p>${T(`👣 ${d.hamle} hamlede bitirdin.`, `👣 Your moves: ${d.hamle}.`)}${fazla > 3 ? `<br>${T(`${b.enAz + 3} ya da daha az hamlede 3 yıldız alırsın.`, `For 3 stars, use only ${b.enAz + 3} moves.`)}` : fazla ? '' : `<br><b>${T(`Daha kısa yolu yok, muhteşem!`, `This is the shortest way. Amazing!`)}</b>`}</p>
      <p><b>🏆 ${T(`${puan} puan`, `${puan} points`)}${eski && puan > eski ? T(' – yeni rekorun!', ' – your new record!') : ''}</b>${ipucuSayisi ? `<br>💡 ${T(`${ipucuSayisi} ipucu: -${ipucuSayisi * IPUCU.puan} puan`, `Hints used: ${ipucuSayisi}, -${ipucuSayisi * IPUCU.puan} points`)}` : ''}</p>
      <div class="dugmeler">
      ${son ? '' : `<button class="dugme" id="d1">${T(`Sonraki bölüm`, `Next level`)}</button>`}
      <button class="dugme sade" id="d2">${T(`Tekrar oyna`, `Play again`)}</button>
      <button class="dugme sade" id="d4">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button>
      <button class="dugme sade" id="d3">${T(`Bölümler`, `Levels`)}</button></div>`,
    { ...(son ? {} : { d1: () => tanit(no + 1) }), d2: () => basla(no), d3: menu, d4: skorTablosu });
  }

  function gosterge() {
    const kurtulan = b.yavrular.filter((_, i) => gor.kurtulan & (1 << i)).length;
    $('gorev').textContent = `${Karakterler.yavru()[0]} ${kurtulan}/${b.yavrular.length}${kurtulan === b.yavrular.length ? ' ✅' : ''}`;
    $('anahtar').hidden = !gor.anahtar;
    $('hamle').textContent = d.hamle;
    $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇';
    $('geri').disabled = !gecmis.length;
    $('ipucuHak').textContent = IPUCU.hak - ipucuSayisi;
    $('ipucu').disabled = ipucuSayisi >= IPUCU.hak;
    $('geri').classList.toggle('goster', !!gor.cikmaz);
  }

  // ---------- Hareket ----------
  // Ekrandaki hâli oyunun durumuna eşitle
  function yerles() {
    gor = { ...d, yetiOnce: d.faz, yetiSaat: -9, cikmaz: !M.coz(b, d) };
    gosterge();
  }

  function hareket(yon) {
    if (!oynaniyor || sonra) return;
    if (kayis) { siradaki = yon; return; }
    const s = M.kay(b, d, yon);
    if (yon === 'sol') sagaBakar = false;
    if (yon === 'sag') sagaBakar = true;
    if (s.sonuc === 'yok') { Ses.cal('dur'); gosterge(); return; }
    kayis = { s, yon, i: 0, p: 0 };
    Ses.cal('kayma');
    gosterge();
  }

  function kareyeVardi(adim) {
    // Arkada kalan ince buz kırılır
    const ince = b.ince.findIndex(q => q[0] === gor.x && q[1] === gor.y);
    if (ince >= 0) { gor.kirik |= 1 << ince; sac(gor.x, gor.y, ['#bfe6ff', '#fff'], 10); Ses.cal('kirilma'); }
    if (!adim.isinla && adim.x !== gor.x) sagaBakar = adim.x > gor.x;
    gor.x = adim.x; gor.y = adim.y;
    if (ipucuYer && !ipucuYer.dur && ayniYer(ipucuYer, gor)) ipucuYer = null;
    if (adim.olay === 'yavru') {
      gor.kurtulan |= 1 << b.yavrular.findIndex(q => q[0] === adim.x && q[1] === adim.y);
      sac(gor.x, gor.y, ['#bfe6ff', '#fff', '#ffd166'], 18);
      const hepsi = M.hepsi(b, gor);
      yaz(hepsi ? T('Kapı açıldı!', 'The door is open!') : T('Kurtuldu!', 'Saved!'));
      Ses.cal(hepsi ? 'isik' : 'yavru');
    }
    if (adim.olay === 'anahtar') { gor.anahtar = true; yaz(T('Anahtarı aldın!', 'You got the key!')); Ses.cal('guc'); }
    if (adim.olay === 'kapi') Ses.cal('can');
    if (adim.olay === 'ruzgar') Ses.cal('yana');
    if (adim.olay === 'tunel') Ses.cal('gorunmezOldu');
    gosterge();
  }

  function kayisBitti() {
    const { s } = kayis;
    kayis = null;
    if (ipucuYer && ayniYer(ipucuYer, gor)) ipucuYer = null;
    if (s.sonuc === 'cikti') {
      d = s.durum;
      sac(gor.x, gor.y, ['#ffd166', '#d92f3a', '#2f9e6e', '#fff'], 40);
      Ses.cal('kazanma');
      siradaki = null;
      sonra = { ne: saat + 1, is: kazandi };
      gosterge();
      return;
    }
    if (gor.faz !== s.durum.faz) { gor.yetiOnce = gor.faz; gor.faz = s.durum.faz; gor.yetiSaat = saat; }
    if (s.sonuc === 'durdu') {
      gecmis.push(d);
      d = s.durum;
      gor.cikmaz = !M.coz(b, d); // artık çıkış yoksa Geri al düğmesi parlar
      Ses.cal('dur');
      gosterge();
      const yon = siradaki;
      siradaki = null;
      if (yon) hareket(yon);
      return;
    }
    // Suya düştü ya da yakalandı: kaymadan önceki yerine döner
    siradaki = null;
    gor.dustu = s.sonuc === 'dustu';
    yaz(gor.dustu ? T('Cup! Çok soğuk!', 'Splash! So cold!') : T(`${ad('yeti')} yakaladı!`, `${ad('yeti')} got you!`), '#ffb4a8');
    if (gor.dustu) sac(gor.x, gor.y, ['#6cb8ff', '#fff'], 24);
    Ses.cal(gor.dustu ? 'dusme' : 'yetiGeldi');
    sonra = { ne: saat + 1, is: () => { d = { ...d, hamle: d.hamle + 1 }; yerles(); } };
  }

  function geriAl() {
    if (!oynaniyor || kayis || sonra || !gecmis.length) return;
    d = gecmis.pop();
    Ses.cal('yana');
    yerles();
  }

  const ayniYer = (p, q) => p.x === q.x && p.y === q.y;
  const IPUCU_YAZI = {
    yavru: T('Önce şu yavruyu kurtar!', 'Save this baby first!'), anahtar: T('Şu anahtar lazım!', 'You need this key!'), kapi: T('Kilitli kapıdan geç!', 'Go to the locked door!'), kar: T('Şu kar yığını işine yarar!', 'This snow can help!'),
    tunel: T('Tüneli kullan!', 'Use the tunnel!'), ruzgar: T('Rüzgâr sana yardım eder!', 'The wind can help!'), ince: T('Şu ince buzdan geç!', 'Cross this thin ice!'), cikis: T('Artık igluya gidebilirsin!', 'Now you can go to the igloo!'),
    dur: T('Şurada durmaya çalış!', 'Try to stop here!'),
  };

  // Yönü söylemez: çözümdeki sıradaki önemli yeri bulur. O yer uzaksa arada durulacak kareyi gösterir.
  function ipucuBul() {
    const yol = M.coz(b, d);
    if (!yol) return null;
    let q = d, durak = null;
    for (const [i, yon] of yol.entries()) {
      const s = M.kay(b, q, yon);
      const onemli = s.yol.find(a => a.olay);
      if (onemli) return { x: onemli.x, y: onemli.y, tur: onemli.olay };
      q = s.durum;
      if (s.sonuc === 'cikti') return { x: q.x, y: q.y, tur: 'cikis' };
      if (i === 1) durak = { x: q.x, y: q.y, tur: 'dur', dur: true };
      if (i === 2) return durak;
    }
    return null;
  }

  function ipucu() {
    if (!oynaniyor || kayis || sonra || ipucuSayisi >= IPUCU.hak) return;
    const yer = ipucuBul();
    if (!yer) { yaz(T('Buradan çıkılmaz, geri al!', 'You can’t get out. Press Undo!'), '#ffb4a8'); Ses.cal('yanlis'); return; }
    // Aynı yer zaten parlıyorsa hak harcanmaz
    if (!ipucuYer || !ayniYer(ipucuYer, yer)) ipucuSayisi++;
    ipucuYer = yer;
    yaz(`${ad('paytak')}: ${IPUCU_YAZI[yer.tur]}`);
    Ses.cal('yavru');
    gosterge();
  }

  // ---------- Kontroller ----------
  const basinca = (id, is) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); is(); });
  for (const y in M.YONLER) basinca(y, () => hareket(y));
  basinca('geri', geriAl);
  basinca('ipucu', ipucu);
  basinca('bastan', () => { if (oynaniyor && !sonra) { bastan(); Ses.cal('yana'); } });
  // Klavyeyle düğmeye gelip Enter'a basanlar için (fare ve dokunma yukarıda işlendi)
  $('tuslar').addEventListener('click', e => {
    const id = e.detail === 0 && e.target.closest('button')?.id;
    if (id) $(id).dispatchEvent(new PointerEvent('pointerdown', { cancelable: true }));
  });

  let parmak = null;
  tuval.addEventListener('pointerdown', e => { e.preventDefault(); parmak = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!parmak || parmak.id !== e.pointerId) return;
    const dx = e.clientX - parmak.x, dy = e.clientY - parmak.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    parmak = null;
    hareket(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sag' : 'sol') : dy > 0 ? 'asagi' : 'yukari');
  });
  for (const o of ['pointerup', 'pointercancel']) addEventListener(o, e => { if (parmak && parmak.id === e.pointerId) parmak = null; });
  addEventListener('contextmenu', e => e.preventDefault());
  const TUS = { ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowLeft: 'sol', ArrowRight: 'sag', KeyW: 'yukari', KeyS: 'asagi', KeyA: 'sol', KeyD: 'sag' };
  addEventListener('keydown', e => {
    if (!oynaniyor || e.repeat) return;
    if (TUS[e.code]) { e.preventDefault(); hareket(TUS[e.code]); }
    if (e.code === 'KeyZ' || e.code === 'Backspace') geriAl();
    if (e.code === 'KeyH') ipucu();
    if (e.code === 'Escape') duraklat();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  $('duraklat').onclick = duraklat;
  $('sesDugme').onclick = e => { Ses.baslat(); Ses.degistir(); gosterge(); e.currentTarget.blur(); };

  // ---------- Çizim ----------
  const orta = (x, y) => [(x + 0.5) * KARE, (y + 0.5) * KARE];
  function sac(kx, ky, renkler, adet) {
    const [x, y] = orta(kx, ky);
    for (let i = 0; i < adet; i++) {
      const a = Math.random() * Math.PI * 2, h = 50 + Math.random() * 150;
      parcalar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 50, omur: 0.6, renk: renkler[i % renkler.length] });
    }
  }
  function yaz(metin, renk = '#ffe9a8') {
    const [x, y] = orta(gor.x, gor.y);
    yazilar = yazilar.filter(q => q.omur < 0.8);
    yazilar.push({ x, y: y - 50, metin, renk, omur: 1.5 });
  }
  const kutu = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const yuvar = (x, y, rx, ry, renk) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  function cizgi(noktalar, kalin, renk) {
    c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); noktalar.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }

  function suCiz(x, y) {
    c.fillStyle = '#1f4f8f'; kutu(x - 29, y - 29, 58, 58, 20);
    c.fillStyle = '#2f6fc4'; kutu(x - 24, y - 22, 48, 48, 16);
    for (const q of [-10, 6]) {
      const s = Math.sin(saat * 2 + q + x) * 4;
      cizgi([[x - 14 + s, y + q], [x - 6 + s, y + q - 4], [x + 2 + s, y + q], [x + 10 + s, y + q - 4]], 3, '#9fd0ff');
    }
  }

  // Yere yatık şeyler
  function zeminCiz(k, kx, ky) {
    const [x, y] = orta(kx, ky);
    if (k === '~') suCiz(x, y);
    if (k === 'x') {
      if (gor.kirik & (1 << b.ince.findIndex(q => q[0] === kx && q[1] === ky))) { suCiz(x, y); return; }
      c.fillStyle = '#9fd6f5'; kutu(x - 28, y - 28, 56, 56, 12);
      cizgi([[x - 20, y - 14], [x - 4, y - 4], [x + 4, y + 18]], 2.5, '#3f79ad');
      cizgi([[x - 4, y - 4], [x + 18, y - 16]], 2.5, '#3f79ad');
      cizgi([[x + 1, y + 8], [x + 20, y + 10]], 2.5, '#3f79ad');
    }
    if (k === 'o') { yuvar(x, y + 8, 29, 20, '#b9cfe8'); yuvar(x, y + 3, 28, 19, '#fff'); yuvar(x - 9, y - 4, 12, 9, '#fff'); yuvar(x + 10, y - 2, 11, 8, '#f1f6ff'); }
    if (k === 'T') {
      yuvar(x, y, 29, 26, '#7a4fc0'); yuvar(x, y, 23, 20, '#2a1a4d');
      c.strokeStyle = '#b79bea'; c.lineWidth = 3;
      for (const q of [0, 2.1, 4.2]) { c.beginPath(); c.arc(x, y, 13, q + saat * 2, q + saat * 2 + 1.2); c.stroke(); }
    }
    if ('<>^v'.includes(k)) {
      c.fillStyle = 'rgba(47,158,110,.25)'; kutu(x - 28, y - 28, 56, 56, 12);
      c.save(); c.translate(x, y); c.rotate({ '>': 0, v: Math.PI / 2, '<': Math.PI, '^': -Math.PI / 2 }[k]);
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = sakin ? 1 : 0.35 + 0.65 * Math.max(0, Math.sin(saat * 5 - i * 1.1));
        cizgi([[-20 + i * 14, -13], [-8 + i * 14, 0], [-20 + i * 14, 13]], 6, '#1d7a50');
      }
      c.globalAlpha = 1;
      c.restore();
    }
  }

  function kayaCiz(x, y, q) {
    if (q % 3 === 0) { // karlı çam
      c.fillStyle = '#6b4526'; c.fillRect(x - 5, y + 16, 10, 12);
      for (const [dy, g] of [[18, 27], [2, 22], [-13, 16]]) {
        c.fillStyle = '#1f7a52'; c.beginPath(); c.moveTo(x - g, y + dy); c.lineTo(x + g, y + dy); c.lineTo(x, y + dy - 24); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - g * 0.42, y + dy - 14); c.lineTo(x + g * 0.42, y + dy - 14); c.lineTo(x, y + dy - 24); c.fill();
      }
      return;
    }
    yuvar(x, y + 12, 30, 18, '#4b5d80'); yuvar(x - 2, y, 27, 23, '#6f83a8'); yuvar(x + 8, y + 8, 17, 14, '#5d7096');
    yuvar(x - 3, y - 13, 21, 11, '#fff'); yuvar(x + 11, y - 7, 9, 6, '#fff');
  }

  function igluCiz(x, y) {
    const acik = M.hepsi(b, gor);
    if (acik) {
      const g = c.createRadialGradient(x, y, 5, x, y, 62 + Math.sin(saat * 5) * 6);
      g.addColorStop(0, 'rgba(255,209,102,.9)'); g.addColorStop(1, 'rgba(255,209,102,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 70, 0, 7); c.fill();
    }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y + 22, 31, Math.PI, 0); c.fill();
    c.strokeStyle = '#9db8da'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y + 22, 31, Math.PI, 0); c.closePath(); c.stroke();
    cizgi([[x - 27, y + 6], [x + 27, y + 6]], 2, '#9db8da'); cizgi([[x - 12, y - 6], [x - 14, y + 6]], 2, '#9db8da'); cizgi([[x + 12, y - 6], [x + 14, y + 6]], 2, '#9db8da');
    c.fillStyle = acik ? '#ffb52e' : '#3c5f94'; c.beginPath(); c.arc(x, y + 22, 15, Math.PI, 0); c.fill();
    if (!acik) { c.font = '17px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', x, y + 20); }
  }

  function yavruCiz(x, y) {
    Karakterler.paytak(c, x, y + 23, 0.62, { kanat: 0 });
    c.fillStyle = 'rgba(150,215,255,.5)'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(x - 26, y - 27, 52, 54, 9); c.fill(); c.stroke();
    cizgi([[x - 17, y - 8], [x - 17, y - 18], [x - 8, y - 18]], 3, 'rgba(255,255,255,.9)');
  }

  function yetiCiz() {
    const once = M.yetiYeri(b, gor.yetiOnce), simdi = M.yetiYeri(b, gor.faz), ileri = M.yetiYeri(b, gor.faz + 1);
    const p = Math.min(1, (saat - gor.yetiSaat) / 0.25);
    const [x1, y1] = orta(...once), [x2, y2] = orta(...simdi), [x3, y3] = orta(...ileri);
    return { y: y1 + (y2 - y1) * p, ciz() {
      Karakterler.yeti(c, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p + 27 - Math.sin(p * Math.PI) * 8, 0.42, { uyuyor: false, zaman: saat });
    }, ok() {
      // bir sonraki adımının yönü
      const a = Math.atan2(y3 - y2, x3 - x2), q = Math.sin(saat * 5) * 3;
      c.save(); c.translate(x2 + Math.cos(a) * (38 + q), y2 + Math.sin(a) * (38 + q)); c.rotate(a);
      c.fillStyle = '#e5383b'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-8, -11); c.lineTo(10, 0); c.lineTo(-8, 11); c.closePath(); c.stroke(); c.fill();
      c.restore();
    } };
  }

  function oyuncuYeri() {
    if (!kayis) return [gor.x, gor.y];
    const a = kayis.s.yol[kayis.i];
    if (!a || a.isinla) return [gor.x, gor.y];
    return [gor.x + (a.x - gor.x) * kayis.p, gor.y + (a.y - gor.y) * kayis.p];
  }

  const kar = Array.from({ length: 50 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2.2]);

  // Tahtaya kalan alan: düğmeler yataysa solda, dikse altta
  function alan(en, boy) {
    const t = $('tuslar').getBoundingClientRect(), g = $('gosterge').getBoundingClientRect();
    const ust = g.height ? g.bottom + 12 : 16;
    if (!t.width) return [16, ust, en - 32, boy - ust - 16];
    if (boy > en) return [10, ust, en - 20, t.top - ust - 12];
    return [t.right + 16, ust, en - t.right - 32, boy - ust - 16];
  }

  function ciz() {
    const en = tuval.clientWidth, boy = tuval.clientHeight, o = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(en * o), ph = Math.round(boy * o);
    if (tuval.width !== pw || tuval.height !== ph) { tuval.width = pw; tuval.height = ph; }
    c.setTransform(o, 0, 0, o, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, boy);
    g.addColorStop(0, '#14233f'); g.addColorStop(1, '#4a6a9c');
    c.fillStyle = g; c.fillRect(0, 0, en, boy);
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (const [x, y, r] of kar) {
      const z = sakin ? 0 : saat;
      c.beginPath(); c.arc(((x + Math.sin(z * 0.5 + y * 9) * 0.01 + 1) % 1) * en, ((y + z * 0.03 * r) % 1) * boy, r, 0, 7); c.fill();
    }

    const [ax, ay, aw, ah] = alan(en, boy), W = b.en * KARE, H = b.boy * KARE, KENAR = 14;
    const olcek = Math.min(aw / (W + KENAR * 2), ah / (H + KENAR * 2), 1.5);
    c.save();
    c.translate(ax + (aw - W * olcek) / 2, ay + (ah - H * olcek) / 2);
    c.scale(olcek, olcek);
    c.fillStyle = '#f4f8ff'; kutu(-KENAR, -KENAR, W + KENAR * 2, H + KENAR * 2, 26);
    for (let y = 0; y < b.boy; y++) for (let x = 0; x < b.en; x++) {
      c.fillStyle = (x + y) % 2 ? '#cfe9f9' : '#c1e1f5';
      c.fillRect(x * KARE, y * KARE, KARE + 0.5, KARE + 0.5);
      if ((x * 5 + y * 3) % 4 === 0) cizgi([[x * KARE + 14, y * KARE + 24], [x * KARE + 24, y * KARE + 14]], 3, 'rgba(255,255,255,.75)');
    }
    b.harita.forEach((s, y) => [...s].forEach((k, x) => zeminCiz(k, x, y)));
    if (b.yol.length) {
      const [x1, y1, x2, y2] = b.yeti;
      c.setLineDash([2, 14]); cizgi([orta(x1, y1), orta(x2, y2)], 6, 'rgba(229,56,59,.55)'); c.setLineDash([]);
    }

    // Ayakta duranlar: arkadakinden öndekine
    const liste = [];
    b.harita.forEach((s, ky) => [...s].forEach((k, kx) => {
      const [x, y] = orta(kx, ky);
      if (k === '#') liste.push({ y, ciz: () => kayaCiz(x, y, kx * 7 + ky * 5) });
      if (k === 'E') liste.push({ y, ciz: () => igluCiz(x, y) });
      if (k === 'K' && !gor.anahtar) liste.push({ y, ciz() { c.font = '38px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('🔑', x, y + 13 + Math.sin(saat * 3) * 3); } });
      if (k === 'D') liste.push({ y, ciz() {
        if (gor.anahtar) { c.fillStyle = '#8a5a33'; c.fillRect(x - 30, y - 26, 8, 54); c.fillRect(x + 22, y - 26, 8, 54); return; }
        c.fillStyle = '#8a5a33'; kutu(x - 29, y - 29, 58, 58, 8); c.fillStyle = '#a9713f'; kutu(x - 22, y - 23, 44, 47, 5);
        c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', x, y + 11);
      } });
    }));
    b.yavrular.forEach(([kx, ky], i) => { if (!(gor.kurtulan & (1 << i))) { const [x, y] = orta(kx, ky); liste.push({ y, ciz: () => yavruCiz(x, y) }); } });
    const yeti = b.yol.length ? yetiCiz() : null;
    if (yeti) liste.push(yeti);

    const [ox, oy] = orta(...oyuncuYeri()), bitti = sonra && sonra.is === kazandi;
    liste.push({ y: oy + 1, ciz() {
      if (gor.dustu && sonra) { // suda: yardımcı yukarı çeker
        Karakterler.paytak(c, ox, oy - 22 + Math.sin(saat * 12) * 3, 0.6, { kanat: Math.sin(saat * 25) * 0.9 });
        c.globalAlpha = 0.45;
      }
      const hop = bitti ? Math.abs(Math.sin(saat * 8)) * 16 : 0;
      c.save(); c.translate(ox, oy + 25 - hop); c.scale(sagaBakar ? 1 : -1, 1);
      Karakterler.karamel(c, -3, 0, 0.62, { faz: 0, hava: !!kayis, aci: kayis && !sakin ? Math.sin(saat * 20) * 0.05 : 0 });
      c.restore();
      c.globalAlpha = 1;
    } });
    liste.sort((p, q) => p.y - q.y).forEach(q => q.ciz());

    if (b.karanlik) {
      const r = bitti ? 2000 : 220, k = c.createRadialGradient(ox, oy, r * 0.3, ox, oy, r);
      k.addColorStop(0, 'rgba(6,10,24,0)'); k.addColorStop(1, 'rgba(6,10,24,.86)');
      c.fillStyle = k; kutu(-KENAR, -KENAR, W + KENAR * 2, H + KENAR * 2, 26);
      // yavrular ve çıkış uzaktan hafifçe parlar, yön bulunabilsin
      const isik = b.yavrular.filter((_, i) => !(gor.kurtulan & (1 << i)));
      if (M.hepsi(b, gor)) isik.push(b.cikis);
      for (const q of isik) { const [x, y] = orta(...q); const a = 0.35 + Math.sin(saat * 3 + x) * 0.15; yuvar(x, y, 15, 15, `rgba(255,220,130,${a})`); }
    }
    if (yeti) yeti.ok();

    if (ipucuYer) {
      const [x, y] = orta(ipucuYer.x, ipucuYer.y), q = sakin ? 0 : Math.sin(saat * 5) * 3;
      c.lineWidth = 11; c.strokeStyle = '#1a2744'; c.beginPath(); c.roundRect(x - 31 - q, y - 31 - q, 62 + q * 2, 62 + q * 2, 16); c.stroke();
      c.lineWidth = 6; c.strokeStyle = '#ffd166'; c.stroke();
    }

    for (const p of parcalar) { c.globalAlpha = Math.max(0, p.omur / 0.6); yuvar(p.x, p.y, 4.5, 4.5, p.renk); }
    c.globalAlpha = 1;
    c.font = '800 30px ui-rounded, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#14233f';
    for (const y of yazilar) {
      // yazı tahtanın dışına taşmasın
      const yari = c.measureText(y.metin).width / 2, x = Math.max(yari, Math.min(W - yari, y.x)), yy = Math.max(26, y.y);
      c.globalAlpha = Math.min(1, y.omur * 2);
      c.strokeText(y.metin, x, yy); c.fillStyle = y.renk; c.fillText(y.metin, x, yy);
    }
    c.globalAlpha = 1;
    c.restore();
  }

  // ---------- Döngü ----------
  let onceki = 0;
  function dongu(ms) {
    const dt = Math.min(0.05, (ms - onceki) / 1000);
    onceki = ms;
    if (oynaniyor) {
      saat += dt;
      if (kayis) {
        kayis.p += dt * HIZ;
        while (kayis && kayis.p >= 1) {
          kayis.p -= 1;
          kareyeVardi(kayis.s.yol[kayis.i++]);
          // tünelden çıkış anında olur
          while (kayis.s.yol[kayis.i]?.isinla) kareyeVardi(kayis.s.yol[kayis.i++]);
          if (kayis.i >= kayis.s.yol.length) kayisBitti();
        }
      } else if (sonra && saat >= sonra.ne) { const { is } = sonra; sonra = null; is(); }
      for (const p of parcalar) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 350 * dt; p.omur -= dt; }
      parcalar = parcalar.filter(p => p.omur > 0);
      for (const y of yazilar) { y.omur -= dt; y.y -= 18 * dt; }
      yazilar = yazilar.filter(y => y.omur > 0);
    }
    ciz();
    requestAnimationFrame(dongu);
  }

  no = Math.min(kayit.acik, BOLUMLER.length);
  b = M.kur(BOLUMLER[no - 1]);
  bastan();
  menu();
  requestAnimationFrame(dongu);
  window.__labirent = { durum: () => ({ b, d, gor, kayis, sonra, oynaniyor }), hareket }; // denemeler için
})();
