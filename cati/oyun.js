// Çatıdan Çatıya'nın çizimi, düğmeleri ve hikâyesi. Kurallar motor.js içinde.
(() => {
  const M = CatiMotor;
  const $ = id => document.getElementById(id);
  const tuval = $('tuval'), c = tuval.getContext('2d');
  const kayit = Kayit.veri.cati;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let s = M.yeni(1);          // oyunun durumu
  let oynaniyor = false;      // false: bir pano açık
  let kameraX = 0, saat = 0, sarsinti = 0;
  let parcalar = [], yazilar = [], iz = [];
  kayit.gorev = kayit.gorev || {};

  const AD_EN = ['Down the Chimney', 'Find the Babies', 'Bell Code', 'Dark Tunnels', 'Save Everyone', 'Run from the Snow!'];
  const bolumAd = no => T(M.BOLUMLER[no - 1].ad, AD_EN[no - 1]);

  const GOREV = {
    teslim: { simge: '🏠', anlat: T('Hediyeyi al, üstünde sarı ok olan bacanın üstünden atla. Hediye içine düşer!', 'Take a gift. Then jump over a chimney with a yellow arrow. The gift falls in!') },
    yavru: { simge: Karakterler.yavru()[0], anlat: T('Kaybolan yavrulara dokun. Kaç tane kurtardığın yukarıda yazar.', 'Touch the babies to save them. Look at the top to see how many.') },
    can: { simge: '🔔', anlat: T('Ekranda yazan renkteki çana dokun. Yukarıdaysa zıpla, aşağıdaysa zıplama!', 'Look at the color on the screen. Touch that bell. Is it high? Jump! Is it low? Don’t jump!') },
    isik: { simge: '💡', anlat: T('Ampullere zıpla, kırmızı düğmelere bas. Evlerin ışıkları yansın!', 'Jump to the light bulbs. Step on the red buttons. Turn on the lights!') },
  };
  const ad = Kayit.ad; // oynayan kişi karakterlerin adını değiştirebilir
  const YENI = [
    [T('🎪 Trambolin seni gökyüzüne fırlatır.', '🎪 The trampoline makes you jump very high.'), T('🛡️ Kar kalkanı: bir kez çarparsan ya da düşersen canın gitmez, balon patlar.', '🛡️ Snow shield: it saves you one time if you hit something or fall.'), T('👻 Görünmez düğmesi: 5 saniye hiçbir şeye çarpmazsın.', '👻 Ghost button: for 5 seconds nothing can hit you.')],
    [T(`👹 ${ad('yeti')} karşına çıkarsa üstünden zıpla, Yana kaç ya da kartopuyla Vur!`, `👹 If ${ad('yeti')} comes: jump, press Dodge, or Throw a snowball!`), T('🧊 Buz çatı çabuk kırılır, hemen zıpla!', '🧊 Ice roofs break fast. Jump quickly!'), T(`🖤 Karanlık tünelde ${ad('karamel')} burnuyla yolu aydınlatır.`, `🖤 Tunnels are dark. The nose of ${ad('karamel')} is your light.`)],
    [T(`☃️ ${ad('yeti')} kartopu atıyor! Küçüğü alttan gelir, üstünden zıpla.`, `☃️ ${ad('yeti')} is throwing snowballs! Small ones are low. Jump!`), T('⬇️ Büyüğü üstten gelir, Eğil düğmesini basılı tut!', '⬇️ Big ones are high. Hold the Duck button!'), T('👻 Hayalet balonu yeni bir görünmezlik hakkı verir.', '👻 A ghost bubble gives you one more ghost turn.')],
    [T('🖤 Burun ışığı tünelde azalır. Parlayan topu alınca dolar.', '🖤 The nose light gets weak in tunnels. Take the bright balls!')],
    [T('✌️ Bu sefer iki görev birden var!', '✌️ Now you have two missions!')],
    [T('🏔️ Arkandan dev bir kar topu geliyor! Yakalanma!', '🏔️ A giant snowball is behind you! Run!'), T('💨 Hızlı koş düğmesini basılı tut, kar topundan uzaklaş. Düğme kırmızı olursa acele et!', '💨 Hold Sprint to run faster. Is the button red? Hurry!')],
  ];
  const RENK = [['#e5383b', T('🔴 Kırmızı', '🔴 Red')], ['#3a86ff', T('🔵 Mavi', '🔵 Blue')], ['#ffc933', T('🟡 Sarı', '🟡 Yellow')]];

  // ---------- Panolar ----------
  function pano(html, dugmeler) {
    Pano.ac(html, dugmeler);
    oynaniyor = false;
    tut('kos', false); tut('egil', false);
  }
  const isimSor = () => { gostergeGoster(false); Pano.isimSor(menu); };
  const skorTablosu = () => { gostergeGoster(false); Pano.skorTablosu(menu); };

  function menu() {
    if (!Kayit.oyuncu()) { isimSor(); return; }
    gostergeGoster(false);
    const satirlar = M.BOLUMLER.map((b, i) => {
      const no = i + 1, acik = no <= kayit.acik;
      const simgeler = b.gorevler.map(g => GOREV[g].simge).join('');
      const sag = !acik ? '🔒' : kayit.gorev[no] ? '✅' : T('Oyna', 'Play');
      return `<button id="b${no}" ${acik ? '' : 'disabled'} class="${no === kayit.acik ? 'siradaki' : ''}">
        <span>${no}.</span><span>${bolumAd(no)} ${simgeler}</span><span>${sag}</span></button>`;
    }).join('');
    const dugmeler = { oyuncu: isimSor, skor: skorTablosu };
    M.BOLUMLER.forEach((_, i) => { dugmeler['b' + (i + 1)] = () => tanit(i + 1); });
    pano(`<h1>${T(`Çatıdan Çatıya`, `Roof to Roof`)}</h1>
      <p>${T(`Uykucu ${ad('yeti')} gürültüye kızdı, her şeyi karıştırdı! ${ad('karamel')} çatılarda koşsun, görevleri yapın, yılbaşını kurtarın.`, `Sleepy ${ad('yeti')} could not sleep and made a big mess! Run on the roofs with ${ad('karamel')}. Finish the missions and save New Year!`)}</p>
      <p>${T(`<b>Dokun:</b> zıpla. <b>Havada bir daha dokun:</b> bir kez daha zıpla.`, `<b>Tap:</b> jump. <b>Tap again in the air:</b> jump again.`)}</p>
      <div class="oyuncu"><button class="dugme sade" id="oyuncu">✏️ ${Kayit.oyuncu()}</button>
      <button class="dugme sade" id="skor">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button></div>
      <div class="bolumler">${satirlar}</div>
      <a class="dugme sade" href="index.html">${T(`Ana menü`, `Main menu`)}</a>`, dugmeler);
  }

  function gostergeGoster(acik) {
    $('kosDugme').hidden = !acik || !s.bolum.cig;
    $('egilDugme').hidden = !acik || !s.bolum.kartoplari.length;
    $('gosterge').hidden = $('gorunmezDugme').hidden = !acik;
    if (!acik) $('sifre').hidden = $('yanaDugme').hidden = $('vurDugme').hidden = true;
  }

  function tanit(no) {
    Ses.baslat();
    const b = M.kur(no);
    gostergeGoster(false);
    pano(`<h1>${no}. ${bolumAd(no)}</h1>
      ${b.gorevler.map(g => `<p><b>${GOREV[g].simge} ${T(`Görev: ${b.hedef[g]} tane.`, `Mission: ${b.hedef[g]}.`)}</b> ${GOREV[g].anlat}</p>`).join('')}
      <ul class="yeni">${YENI[no - 1].map(y => `<li>${y}</li>`).join('')}</ul>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Hadi!`, `Let’s go!`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`,
    { d1: () => basla(no), d2: menu });
  }

  function basla(no) {
    Ses.baslat();
    s = M.yeni(no);
    kameraX = s.x;
    parcalar = []; yazilar = []; iz = [];
    gostergeGoster(true);
    devam();
  }

  function devam() {
    Pano.kapat();
    oynaniyor = true;
    gosterge();
  }

  function duraklat() {
    if (!oynaniyor || s.durum !== 'kosuyor') return;
    pano(`<h1>${T(`Mola!`, `Break time!`)}</h1><p>${T(`${ad('karamel')} seni bekliyor.`, `${ad('karamel')} is waiting for you.`)}</p>
      <p><button class="dugme sade" id="d3"></button></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Devam et`, `Continue`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: devam, d2: menu });
    Pano.muzikDugmesi('d3');
  }

  function yildizlariEkle() {
    Kayit.veri.yildiz += s.yildiz;
    Kayit.sakla();
  }

  function kazandi() {
    const b = s.bolum, no = b.no, son = no === M.BOLUMLER.length, tamam = M.gorevTamam(s);
    yildizlariEkle();
    const sonuc = b.gorevler.map(g => `${GOREV[g].simge} ${s.sayac[g]}/${b.toplam[g]}`).join(' &nbsp; ');
    if (!tamam) {
      const eksik = b.gorevler.filter(g => s.sayac[g] < b.hedef[g])
        .map(g => `${b.hedef[g] - s.sayac[g]} ${GOREV[g].simge}`).join(T(' ve ', ' and '));
      pano(`<h1>${T(`Çok az kaldı!`, `So close!`)}</h1><p>${sonuc}<br>${T(`Görevin bitmesi için ${eksik} daha lazımdı.`, `You need ${eksik} more.`)}</p>
        <p>${T(`⭐ ${s.yildiz} yıldız kazandın.`, `⭐ You got ${s.yildiz} stars.`)}</p>
        <div class="dugmeler"><button class="dugme" id="d1">${T(`Tekrar dene`, `Try again`)}</button>
        <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: () => basla(no), d2: menu });
      return;
    }
    kayit.gorev[no] = true;
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, M.BOLUMLER.length));
    Kayit.sakla();
    const hepsi = b.gorevler.every(g => s.sayac[g] === b.toplam[g]);
    const puan = b.gorevler.reduce((t, g) => t + s.sayac[g] * 100, 0) + s.yildiz * 10 + s.can * 100 + (hepsi ? 300 : 0);
    const eskiRekor = ((Kayit.veri.skorlar || {})[Kayit.oyuncu()] || {})[no] || 0;
    Skor.ekle(Kayit.oyuncu(), no, puan);
    const hikaye = son
      ? `<p>${T(`${ad('yeti')} uyandı: “Özür dilerim. Çok gürültü vardı, hiç uyuyamadım.” ${ad('karamel')} ona yumuşacık bir kulaklık verdi. Artık arkadaşlar!`, `${ad('yeti')} woke up: “I’m sorry. It was very loud. I could not sleep.” ${ad('karamel')} gave ${ad('yeti')} warm earmuffs. Now they are friends!`)}</p>`
      : '';
    pano(`<h1>${son ? T('Yılbaşı kurtuldu!', 'New Year is saved!') : T('Görev tamam!', 'Mission done!')}</h1>${hikaye}
      <p>${sonuc}${hepsi ? `<br><b>${T(`Hepsini yaptın, muhteşem!`, `You did them all, amazing!`)}</b>` : ''}<br>${T(`⭐ ${s.yildiz} yıldız kazandın.`, `⭐ You got ${s.yildiz} stars.`)}</p>
      <p><b>🏆 ${T(`${puan} puan`, `${puan} points`)}${puan > eskiRekor && eskiRekor ? T(' – yeni rekorun!', ' – your new record!') : ''}</b></p>
      <div class="dugmeler">
      ${son ? '' : `<button class="dugme" id="d1">${T(`Sonraki bölüm`, `Next level`)}</button>`}
      <button class="dugme sade" id="d2">${T(`Tekrar oyna`, `Play again`)}</button>
      <button class="dugme sade" id="d4">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button>
      <button class="dugme sade" id="d3">${T(`Bölümler`, `Levels`)}</button></div>`,
    { d4: skorTablosu, ...(son ? {} : { d1: () => tanit(no + 1) }), d2: () => basla(no), d3: menu });
  }

  function kaybetti() {
    yildizlariEkle();
    pano(`<h1>${s.bolum.cig && s.cig <= 0 ? T('Çığ yakaladı!', 'The snowball got you!') : ad('karamel') + T(' yoruldu', ' got tired')}</h1>
      <p>${T(`Biraz sıcak çikolata içti, yeniden hazır!`, `Drink some hot chocolate and try again!`)}<br>${T(`Topladığın ⭐ ${s.yildiz} yıldız sende kaldı.`, `You keep your ⭐ ${s.yildiz} stars.`)}</p>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Tekrar dene`, `Try again`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`,
    { d1: () => basla(s.bolum.no), d2: menu });
  }

  function gosterge() {
    $('canlar').textContent = '❤️'.repeat(s.can) + '🤍'.repeat(M.CAN - s.can);
    const b = s.bolum;
    $('gorev').textContent = b.gorevler.map(g => `${GOREV[g].simge} ${s.sayac[g]}/${b.hedef[g]}${s.sayac[g] >= b.hedef[g] ? ' ✅' : ''}`).join('  ');
    $('canta').hidden = !b.gorevler.includes('teslim');
    $('canta').textContent = `🎁 ${s.canta}`;
    $('yildiz').textContent = s.yildiz;
    $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇';
  }

  // Sürekli değişenler: çan şifresi ve görünmezlik düğmesi
  function canliGosterge() {
    if ($('gosterge').hidden) return;
    const yetiVar = !!M.aktifYeti(s);
    $('yanaDugme').hidden = $('vurDugme').hidden = !yetiVar;
    $('yanaDugme').classList.toggle('bekliyor', s.yanaAra > 0);
    $('vurDugme').classList.toggle('bekliyor', s.vurAra > 0);
    if (s.bolum.cig) $('kosDugme').classList.toggle('acele', s.cig < 130 && !s.kos);
    const n = s.bolum.canlar.find(n => !n.alindi && n.x > s.x - 20);
    const acik = s.gorunmez > 0;
    const sifre = n && s.durum === 'kosuyor' ? T(`Şimdi: ${RENK[n.kod][1]} çan`, `Now: ${RENK[n.kod][1]} bell`) : '';
    const dugme = acik ? `<b>👻${T(`</b>${Math.ceil(s.gorunmez)} sn`, `</b>${Math.ceil(s.gorunmez)} s`)}` : `<b>👻</b>x${s.gorunmezHak}`;
    const d = $('gorunmezDugme');
    if (canliGosterge.son === sifre + dugme) return;
    canliGosterge.son = sifre + dugme;
    $('sifre').hidden = !sifre;
    $('sifre').textContent = sifre;
    d.innerHTML = dugme;
    d.classList.toggle('acik', acik);
    d.disabled = !acik && s.gorunmezHak < 1;
  }

  // ---------- Kontroller ----------
  // Basılı tutulan düğmeler: eğil ve hızlı koş
  const TUT = { kos: 'kosDugme', egil: 'egilDugme' }, parmak = {};
  function tut(ad, acik) {
    s[ad] = acik;
    if (!acik) parmak[ad] = null;
    $(TUT[ad]).classList.toggle('basili', acik);
  }
  for (const ad in TUT) {
    $(TUT[ad]).addEventListener('pointerdown', e => {
      e.preventDefault();
      if (oynaniyor) { tut(ad, true); parmak[ad] = e.pointerId; }
    });
  }
  const parmakKalkti = e => {
    const ad = Object.keys(TUT).find(a => parmak[a] === e.pointerId);
    if (ad) tut(ad, false);
    else if (oynaniyor && e.target === tuval) M.birak(s);
  };
  $('yanaDugme').addEventListener('pointerdown', e => { e.preventDefault(); if (oynaniyor) M.yanaKac(s); });
  $('vurDugme').addEventListener('pointerdown', e => { e.preventDefault(); if (oynaniyor) M.vur(s); });
  // pointerdown: öbür parmak ekrandayken de çalışsın
  $('gorunmezDugme').addEventListener('pointerdown', e => { e.preventDefault(); if (oynaniyor) M.gorunmezOl(s); });
  tuval.addEventListener('pointerdown', e => { e.preventDefault(); if (oynaniyor) M.zipla(s); });
  addEventListener('pointerup', parmakKalkti);
  addEventListener('pointercancel', parmakKalkti);
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (!oynaniyor || e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); M.zipla(s); }
    if (e.code === 'ArrowRight' && s.bolum.cig) tut('kos', true);
    if (e.code === 'ArrowDown') tut('egil', true);
    if (e.code === 'KeyF') M.vur(s);
    if (e.code === 'ArrowLeft' && M.aktifYeti(s)) M.yanaKac(s);
    if (e.code === 'KeyG') M.gorunmezOl(s);
    if (e.code === 'Escape') duraklat();
  });
  addEventListener('keyup', e => {
    if (e.code === 'ArrowRight') tut('kos', false);
    if (e.code === 'ArrowDown') tut('egil', false);
    if (oynaniyor && (e.code === 'Space' || e.code === 'ArrowUp')) M.birak(s);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  $('duraklat').onclick = duraklat;
  // Odak düğmede kalırsa boşluk tuşu zıplatmak yerine düğmeye basar.
  $('sesDugme').onclick = e => { Ses.baslat(); Ses.degistir(); gosterge(); e.currentTarget.blur(); };

  // ---------- Efektler ----------
  function sac(x, y, renkler, adet) {
    for (let i = 0; i < adet; i++) {
      const a = Math.random() * Math.PI * 2, h = 60 + Math.random() * 160;
      parcalar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 60, omur: 0.6, renk: renkler[i % renkler.length] });
    }
  }

  function yaz(metin, renk = '#fff') {
    yazilar.push({ x: s.x + 20, y: s.y - 120, metin, renk, omur: 1.1 });
  }

  const YAZI = {
    teslim: T('Teslim!', 'Good job!'), isik: T('Işıklar yandı!', 'Lights on!'), can: T('Doğru çan!', 'Right bell!'), yanlis: T('Öbür çandı!', 'Wrong bell!'),
    trambolin: T('Hoop!', 'Wheee!'), kirilma: T('Çatırt!', 'Crack!'), kalkan: T('Kalkan: 1 hata bedava!', 'You have a shield!'), kalkanKirildi: T('Kalkan korudu!', 'The shield saved you!'),
    yetiGeldi: () => T(`${ad('yeti')} geldi!`, `${ad('yeti')} is here!`), yetiKovala: () => T(`${ad('yeti')} peşinde!`, `${ad('yeti')} is after you!`), yetiAtliyor: T('Zıpla ya da kaç!', 'Jump or dodge!'), vurdu: T('Pat!', 'Splat!'), yetiKacti: () => T(`${ad('yeti')} kaçtı!`, `${ad('yeti')} ran away!`),
    gorunmez: T('Bir görünmezlik hakkı!', 'One more ghost turn!'), gorunmezOldu: T('Görünmez oldun!', 'You are a ghost!'), burun: T('Burnun parladı!', 'Your nose is glowing!'),
  };

  function olaylariIsle() {
    for (const o of s.olaylar) {
      Ses.cal(o === 'yetiKovala' || o === 'yetiAtliyor' ? 'yetiGeldi' : ['kalkan', 'gorunmez', 'burun'].includes(o) ? 'guc' : o === 'kalkanKirildi' ? 'kirilma' : o);
      const yazi = o === 'yavru' ? T(`${s.sayac.yavru}. ${Karakterler.yavru()[1]} kurtuldu!`, `Saved ${Karakterler.yavru()[1]} no. ${s.sayac.yavru}!`) : YAZI[o];
      if (yazi) yaz(typeof yazi === 'function' ? yazi() : yazi, o === 'yanlis' ? '#ffb4a8' : '#ffe9a8');
      if (['teslim', 'isik', 'yavru', 'can', 'kalkan', 'gorunmez', 'burun'].includes(o)) sac(s.x + 10, s.y - 50, ['#ffd166', '#fff', '#5fd39a'], 16);
      if (o === 'kirilma' || o === 'kalkanKirildi') sac(s.x, s.y, ['#bfe6ff', '#fff'], 20);
      if (o === 'hediye') sac(s.x + 10, s.y - 45, ['#d92f3a', '#ffd166', '#2f9e6e'], 14);
      if (o === 'yildiz') sac(s.x + 10, s.y - 50, ['#ffd166', '#fff'], 5);
      if (o === 'ziplama' || o === 'ziplama2') sac(s.x - 10, s.y, ['#fff'], 6);
      if (o === 'carpma') { sac(s.x + 20, s.y - 30, ['#fff', '#c9d8ee'], 16); sarsinti = 0.3; }
      if (o === 'kazanma') setTimeout(kazandi, 1100);
      if (s.durum === 'kaybetti' && ['carpma', 'dusme', 'yakalandi'].includes(o)) setTimeout(kaybetti, 700);
    }
    if (s.olaylar.length) gosterge();
    s.olaylar.length = 0;
  }

  // ---------- Çizim ----------
  const EVLER = ['#8c3b46', '#3b5c86', '#6b4b7d', '#35706a', '#94603a'];
  const AMPUL = ['#ff5d5d', '#ffd166', '#5fd39a', '#6cb8ff'];
  const mod = (a, b) => ((a % b) + b) % b;
  const kar = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2.4]);

  function arkaPlan(w, h) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#14233f'); g.addColorStop(0.7, '#3d5b8f'); g.addColorStop(1, '#6f8fbf');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fdf3cf';
    c.beginPath(); c.arc(w * 0.78, h * 0.27, 40, 0, 7); c.fill();
    c.fillStyle = 'rgba(253,243,207,.13)';
    c.beginPath(); c.arc(w * 0.78, h * 0.27, 66, 0, 7); c.fill();
    // uzaktaki dağlar ve evler
    const taban = h * 0.78;
    for (let x = -mod(kameraX * 0.08, 320) - 320; x < w + 320; x += 320) {
      c.fillStyle = '#35517f';
      c.beginPath(); c.moveTo(x, h); c.lineTo(x, taban); c.lineTo(x + 160, taban - 190); c.lineTo(x + 320, taban); c.lineTo(x + 320, h); c.fill();
      c.fillStyle = '#9db6d8';
      c.beginPath(); c.moveTo(x + 118, taban - 140); c.lineTo(x + 160, taban - 190); c.lineTo(x + 202, taban - 140); c.lineTo(x + 176, taban - 152); c.lineTo(x + 158, taban - 134); c.lineTo(x + 140, taban - 152); c.fill();
    }
    const ilk = Math.floor(kameraX * 0.25 / 120) - 1;
    for (let i = ilk; i < ilk + w / 120 + 3; i++) {
      const x = i * 120 - kameraX * 0.25, yuk = 60 + mod(i * 53, 70);
      c.fillStyle = '#263f68';
      c.fillRect(x, taban - yuk, 104, h);
      c.beginPath(); c.moveTo(x - 8, taban - yuk); c.lineTo(x + 52, taban - yuk - 44); c.lineTo(x + 112, taban - yuk); c.fill();
      c.fillStyle = '#e6bd6a';
      c.fillRect(x + 22, taban - yuk + 20, 16, 20);
      if (mod(i, 3)) c.fillRect(x + 64, taban - yuk + 20, 16, 20);
    }
  }

  function kutu(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

  function evCiz(ev, sol, sag, alt) {
    const sonuk = ev.isik && !ev.isik.alindi, yandi = ev.isik && ev.isik.alindi;
    const ust = ev.kirik ? ev.y + 34 : ev.y;
    c.fillStyle = ev.buz ? '#5f8fb8' : EVLER[ev.renk % EVLER.length];
    c.fillRect(ev.x + 8, ust, ev.w - 16, alt - ust);
    if (sonuk) { c.fillStyle = 'rgba(14,22,44,.55)'; c.fillRect(ev.x + 8, ust, ev.w - 16, alt - ust); }
    // pencereler
    for (let px = ev.x + 44; px < ev.x + ev.w - 70; px += 104) {
      if (px < sol - 60 || px > sag) continue;
      for (let py = ev.y + 58, k = 0; py < alt; py += 104, k++) {
        const yanik = yandi || !sonuk && mod(Math.round((px - ev.x) / 104) * 7 + k * 5 + ev.renk, 4) !== 0;
        c.fillStyle = yanik ? '#ffd98a' : '#22304d';
        kutu(px, py, 42, 50, 6);
        c.fillStyle = 'rgba(30,20,30,.45)';
        c.fillRect(px + 19, py, 4, 50); c.fillRect(px, py + 22, 42, 4);
        c.fillStyle = '#f4f8ff'; kutu(px - 4, py + 48, 50, 7, 3);
      }
    }
    if (ev.kirik) return;
    // ışık zinciri
    for (let px = ev.x + 20, k = 0; px < ev.x + ev.w - 14; px += 30, k++) {
      if (px < sol - 20 || px > sag + 20) continue;
      c.globalAlpha = sakin || sonuk || Math.sin(saat * 3 + k * 1.7) > -0.3 ? 1 : 0.35;
      c.fillStyle = sonuk ? '#55617d' : AMPUL[k % 4];
      c.beginPath(); c.arc(px, ev.y + 31 + (k % 2) * 5, 5, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    // baca
    if (ev.baca !== null) {
      const { gen, yuk } = M.BACA, bx = ev.baca - gen / 2;
      c.fillStyle = '#b5533c'; c.fillRect(bx, ev.y - yuk, gen, yuk + 4);
      c.fillStyle = '#8f3d2b';
      for (let i = 0; i < 3; i++) c.fillRect(bx, ev.y - yuk + 12 + i * 12, gen, 2.5);
      c.fillStyle = '#fff'; kutu(bx - 5, ev.y - yuk - 6, gen + 10, 11, 5);
      for (let i = 0; i < 4; i++) {
        const p = mod(saat * 0.4 + i / 4, 1);
        c.fillStyle = `rgba(225,233,246,${0.45 * (1 - p)})`;
        c.beginPath(); c.arc(ev.baca + Math.sin(p * 5 + i) * 7, ev.y - yuk - 12 - p * 75, 6 + p * 12, 0, 7); c.fill();
      }
    }
    if (ev.trambolin) {
      const bas = ev.zipladi !== undefined && s.zaman - ev.zipladi < 0.25 ? 8 : 0, tx = ev.trambolin;
      c.strokeStyle = '#3c4a66'; c.lineWidth = 5; c.lineCap = 'round';
      for (const q of [-20, 20]) { c.beginPath(); c.moveTo(tx + q, ev.y - 14); c.lineTo(tx + q * 1.25, ev.y); c.stroke(); }
      c.fillStyle = '#e2343f'; c.beginPath(); c.ellipse(tx, ev.y - 15, 32, 8, 0, 0, 7); c.fill();
      c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(tx, ev.y - 16 + bas, 23, 5, 0, 0, 7); c.fill();
    }
    if (ev.bekliyor) {
      // sarı ok: bu evdeki çocuk hediye bekliyor
      const oy = ev.y - 78 + Math.sin(saat * 6) * 5;
      c.fillStyle = s.canta > 0 ? '#ffd166' : '#8fa0bf';
      c.beginPath(); c.moveTo(ev.baca - 15, oy - 12); c.lineTo(ev.baca + 15, oy - 12); c.lineTo(ev.baca, oy + 9); c.fill();
      c.fillRect(ev.baca - 6, oy - 28, 12, 18);
    } else if (ev.teslim !== undefined && s.zaman - ev.teslim < 1.6) {
      const p = (s.zaman - ev.teslim) / 1.6;
      c.globalAlpha = 1 - p; c.font = '34px sans-serif'; c.textAlign = 'center';
      c.fillText('❤️', ev.baca, ev.y - 60 - p * 70);
      c.textAlign = 'left'; c.globalAlpha = 1;
    }
    // kar
    c.fillStyle = ev.buz ? '#a9dcf7' : '#f4f8ff';
    c.beginPath();
    c.moveTo(ev.x, ev.y + 10);
    c.quadraticCurveTo(ev.x, ev.y - 3, ev.x + 12, ev.y - 3);
    c.lineTo(ev.x + ev.w - 12, ev.y - 3);
    c.quadraticCurveTo(ev.x + ev.w, ev.y - 3, ev.x + ev.w, ev.y + 10);
    const adet = Math.max(4, Math.round(ev.w / 46)), gen = ev.w / adet;
    for (let i = adet; i > 0; i--) {
      c.quadraticCurveTo(ev.x + (i - 0.5) * gen, ev.y + 24 + mod(i * 7 + ev.renk * 3, 5) * 5, ev.x + (i - 1) * gen, ev.y + 13);
    }
    c.fill();
    if (ev.buz) {
      const catlak = Math.min(1, 0.15 + ev.temas / M.BUZ_SURE);
      c.strokeStyle = `rgba(30,70,120,${catlak})`; c.lineWidth = 2.5;
      c.beginPath();
      for (let px = ev.x + 24; px < ev.x + ev.w - 20; px += 44) {
        c.moveTo(px, ev.y - 2); c.lineTo(px + 9, ev.y + 7); c.lineTo(px + 2, ev.y + 14);
        if (ev.temas > 0) { c.moveTo(px + 9, ev.y + 7); c.lineTo(px + 24, ev.y + 12); }
      }
      c.stroke();
    }
  }

  function hediyeCiz(x, y, k) {
    c.fillStyle = ['#d92f3a', '#2f9e6e', '#7a4fc0', '#2f7fd1'][k % 4];
    kutu(x - 18, y - 14, 36, 32, 5);
    c.fillStyle = '#ffd166';
    c.fillRect(x - 4, y - 14, 8, 32); c.fillRect(x - 18, y - 3, 36, 6);
    c.strokeStyle = '#ffd166'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(x - 8, y - 19, 8, 5, 0.5, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(x + 8, y - 19, 8, 5, -0.5, 0, 7); c.stroke();
  }

  function yildizCiz(x, y, r) {
    c.fillStyle = '#ffd166';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath(); c.fill();
  }

  function balon(x, y, renk) {
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 34); c.stroke();
    c.fillStyle = renk; c.beginPath(); c.ellipse(x, y - 54, 18, 22, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 6, y - 61, 4, 7, 0.4, 0, 7); c.fill();
  }

  function parlama(x, y, r, renk) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, renk); g.addColorStop(1, 'rgba(255,220,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }

  function nesneCiz(n, i) {
    const sal = Math.sin(saat * 3 + n.x) * 4;
    if (n.tur === 'isik') {
      if (n.yuksek) {
        balon(n.x, n.y - 18, '#6cb8ff');
        if (n.alindi) parlama(n.x, n.y, 70, 'rgba(255,220,130,.8)');
        c.fillStyle = n.alindi ? '#ffe08a' : '#aab6cf'; c.beginPath(); c.arc(n.x, n.y, 17, 0, 7); c.fill();
        c.fillStyle = '#5b6780'; kutu(n.x - 8, n.y - 25, 16, 12, 3);
      } else {
        c.fillStyle = '#4a556f'; kutu(n.x - 24, n.y + 14, 48, 12, 4);
        c.fillStyle = n.alindi ? '#5fd39a' : '#e2343f'; kutu(n.x - 16, n.y + (n.alindi ? 9 : 2), 32, n.alindi ? 6 : 13, 6);
      }
      return;
    }
    if (n.alindi) return;
    if (n.tur === 'yildiz') yildizCiz(n.x, n.y + sal * 0.7, 14);
    else if (n.tur === 'hediye') {
      // Yaklaştıkça gökten iner, Karamel gelmeden yerine oturur.
      const yukarda = n.gokte ? 0 : Math.max(0, n.x - s.x - 190) * 0.9;
      hediyeCiz(n.x + Math.sin(yukarda * 0.03) * 12, n.y - yukarda, i);
    } else if (n.tur === 'yavru') {
      if (n.yuksek) balon(n.x, n.y - 16 + sal, '#ff8fab');
      Karakterler.paytak(c, n.x, n.yuksek ? n.y + 20 + sal : n.y + 26, 0.58, { kanat: 0.5 + Math.sin(saat * 12) * 0.5 });
    } else {
      c.fillStyle = 'rgba(190,225,255,.35)'; c.strokeStyle = '#fff'; c.lineWidth = 3;
      c.beginPath(); c.arc(n.x, n.y + sal, 27, 0, 7); c.fill(); c.stroke();
      if (n.tur === 'burun') {
        parlama(n.x, n.y + sal, 40, 'rgba(255,240,190,.9)');
        c.fillStyle = '#0d0b12'; c.beginPath(); c.arc(n.x, n.y + sal, 11, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(n.x - 4, n.y + sal - 4, 3.5, 0, 7); c.fill();
      } else {
        c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
        c.fillText(n.tur === 'kalkan' ? '🛡️' : '👻', n.x, n.y + sal + 10);
        c.textAlign = 'left';
      }
    }
  }

  function canCiz(x, y, renk) {
    c.save(); c.translate(x, y - 20); c.rotate(Math.sin(saat * 5 + x) * 0.15);
    c.fillStyle = '#8a6a1f'; c.beginPath(); c.arc(0, 40, 6, 0, 7); c.fill();
    c.fillStyle = renk;
    c.beginPath(); c.moveTo(-23, 36); c.quadraticCurveTo(-15, 26, -14, 10); c.quadraticCurveTo(-12, -6, 0, -6);
    c.quadraticCurveTo(12, -6, 14, 10); c.quadraticCurveTo(15, 26, 23, 36); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-5, 10, 3, 9, 0.15, 0, 7); c.fill();
    c.restore();
  }

  // Kovalarken Karamel'in geçtiği yoldan gelir, böylece çatı aralarını da atlar.
  function izY(x) {
    const p = iz.findLast(p => p.x <= x);
    return p ? p.y : s.y;
  }

  function yetiYeri(k) {
    const gecen = s.zaman - k.son;
    if (k.durum === 'karsida') return [M.yetiX(k, s), k.y, 1];
    if (k.durum === 'kovala') { const x = M.yetiX(k, s); return [x, izY(x) - Math.abs(Math.sin(saat * 9)) * 9, 1]; }
    if (k.durum === 'gecti' && gecen < 0.9) return [s.x - 55 + gecen * 520, izY(s.x) - Math.sin(gecen / 0.9 * Math.PI) * 50, 1 - gecen / 0.9];
    if (k.durum === 'kacti' && gecen < 0.9) return [k.sonX, k.y - Math.sin(gecen / 0.9 * Math.PI) * 120 + gecen * 90, 1 - gecen / 0.9];
    return null;
  }

  function yetiCiz(k) {
    const yer = yetiYeri(k);
    if (!yer) return;
    const [x, y, gorunurluk] = yer, yarali = k.sersem > 0 || k.durum === 'kacti';
    c.globalAlpha = gorunurluk;
    c.save(); c.translate(x, y); c.rotate(yarali ? Math.sin(saat * 12) * 0.12 : Math.sin(saat * 9) * 0.06);
    Karakterler.yeti(c, 0, 0, 0.72, { uyuyor: false });
    c.restore();
    if (yarali) for (let i = 0; i < 3; i++) yildizCiz(x + Math.cos(saat * 5 + i * 2.1) * 34, y - 118 + Math.sin(saat * 5 + i * 2.1) * 9, 8);
    // kaç kartopu daha gerekiyor
    if (k.durum === 'karsida' || k.durum === 'kovala') {
      for (let i = 0; i < k.can; i++) {
        c.fillStyle = '#e5383b'; c.strokeStyle = '#fff'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(x + (i - (k.can - 1) / 2) * 22, y - 142, 8, 0, 7); c.fill(); c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  function kartopuCiz(x, y, r) {
    c.fillStyle = '#f4f8ff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = '#a9c3e4'; c.lineWidth = r * 0.13; c.lineCap = 'round';
    const a = x / r;
    for (const q of [0, 2.1, 4.2]) { c.beginPath(); c.arc(x, y, r * 0.62, a + q, a + q + 1); c.stroke(); }
  }

  // Tünel: buz duvar ve tavan. Karanlık en son, her şeyin üstüne çizilir.
  function tunelCiz(t, sol, sag, ustY, alt) {
    const x1 = Math.max(t.x1, sol - 40), x2 = Math.min(t.x2, sag + 40);
    c.fillStyle = '#2b3d63'; c.fillRect(x1, ustY, x2 - x1, alt - ustY);
  }

  function tavanCiz(t, sol, sag, ustY, alt) {
    c.fillStyle = '#8fb8dd';
    for (let x = t.x1, k = 0; x < t.x2; x += 46, k++) {
      if (x < sol - 50 || x > sag) continue;
      const g = Math.min(46, t.x2 - x);
      c.fillRect(x, ustY, g + 1, 20 - ustY);
      c.beginPath(); c.moveTo(x, 19); c.lineTo(x + g, 19); c.lineTo(x + g / 2, 42 + mod(k * 37, 40)); c.fill();
    }
  }

  function karanlikCiz(t, sol, sag, ustY, alt) {
    const x1 = Math.max(t.x1, sol - 40), x2 = Math.min(t.x2, sag + 40);
    const kx = s.x + 95, ky = s.y - 70, r = 310 + 130 * s.isik;
    const g = c.createRadialGradient(kx, ky, 30, kx, ky, r);
    g.addColorStop(0, 'rgba(6,10,24,0)'); g.addColorStop(0.55, 'rgba(6,10,24,.3)'); g.addColorStop(1, 'rgba(6,10,24,.97)');
    c.fillStyle = g; c.fillRect(x1, ustY, x2 - x1, alt - ustY);
    // girişteki ve çıkıştaki karlı kenar
    c.fillStyle = '#f4f8ff';
    for (const kenar of [t.x1, t.x2]) {
      if (kenar < sol - 60 || kenar > sag + 60) continue;
      for (let y = ustY, k = 0; y < alt; y += 30, k++) { c.beginPath(); c.arc(kenar + (k % 2) * 8 - 4, y, 20, 0, 7); c.fill(); }
    }
    // alınacaklar uzaktan hafifçe parlasın
    for (const n of s.bolum.nesneler) {
      if (n.alindi || n.tur === 'yildiz' || n.x < x1 || n.x > x2) continue;
      parlama(n.x, n.y, 46, 'rgba(255,220,130,.4)');
    }
  }

  function ciz() {
    const en = tuval.clientWidth, boy = tuval.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(en * d), ph = Math.round(boy * d);
    if (tuval.width !== pw || tuval.height !== ph) { tuval.width = pw; tuval.height = ph; }
    // Dik telefonda da önünü görebilsin: en az 640 birim genişlik
    const olcek = Math.min(boy / 540, en / 640);
    const w = en / olcek, h = boy / olcek;
    c.setTransform(d * olcek, 0, 0, d * olcek, 0, 0);
    arkaPlan(w, h);

    // Geniş ekranda Karamel soldaki düğmelerin hemen sağında koşar, üstü kapanmaz.
    const tusEn = boy <= 480 ? 174 : 202;
    const solPay = en <= 600 ? w * 0.22 : Math.max(w * 0.22, tusEn / olcek + 55);
    const sol = kameraX - solPay, ustBosluk = (h - 540) * 0.55;
    const sag = sol + w, alt = h - ustBosluk;
    c.save();
    c.translate(-sol + (sakin ? 0 : Math.sin(saat * 70) * sarsinti * 16), ustBosluk);

    const b = s.bolum, ustY = -ustBosluk - 20;
    const gorunen = (x, pay = 60) => x > sol - pay && x < sag + pay;
    const tuneller = b.tuneller.filter(t => t.x1 < sag + 40 && t.x2 > sol - 40);
    // kartopu atan yeti arkada belirir
    const atis = b.kartoplari.find(k => k.x - s.x > 0 && k.x - s.x < b.hiz * 1.6);
    if (atis && !M.aktifYeti(s)) {
      const p = Math.min(1, (b.hiz * 1.6 - (atis.x - s.x)) / (b.hiz * 0.4));
      Karakterler.yeti(c, sag - 110, atis.y + 70 + (1 - p) * 160, 0.9, { uyuyor: false });
    }
    for (const t of tuneller) tunelCiz(t, sol, sag, ustY, alt);
    for (const ev of b.catilar) if (ev.x < sag && ev.x + ev.w > sol) evCiz(ev, sol, sag, alt);
    for (const t of tuneller) tavanCiz(t, sol, sag, ustY, alt);

    b.nesneler.forEach((n, i) => { if (gorunen(n.x)) nesneCiz(n, i); });
    for (const n of b.canlar) {
      if (!gorunen(n.x)) continue;
      const dogru = RENK[n.kod][0], yanlis = RENK[n.yanlisRenk][0];
      if (n.alindi !== 'ust') canCiz(n.x, n.y - M.YUKSEK, n.ustte ? dogru : yanlis);
      if (n.alindi !== 'alt') canCiz(n.x, n.y - 35, n.ustte ? yanlis : dogru);
    }
    for (const k of b.kartoplari) {
      const kx = M.kartopuX(k, s), t = M.KARTOPU[k.yon];
      if (k.x - s.x > b.hiz * 1.6 || !gorunen(kx)) continue;
      if (k.yon === 'ust') {
        c.fillStyle = 'rgba(20,35,63,.25)'; c.beginPath(); c.ellipse(kx, k.y, 40, 6, 0, 0, 7); c.fill();
        kartopuCiz(kx, k.y - t.y - Math.max(0, kx - k.x - k.yol) * 0.2, t.r);
      } else kartopuCiz(kx, k.y - t.y - Math.max(0, kx - k.x - k.yol) * 0.55, t.r);
    }

    // bölüm sonu
    const sonCati = b.catilar[b.catilar.length - 1].y;
    if (b.bitis + 200 > sol && b.bitis - 100 < sag) {
      if (b.no === M.BOLUMLER.length) {
        Karakterler.yeti(c, b.bitis + 165, sonCati, 1, { uyuyor: s.durum !== 'kazandi', zaman: saat });
      } else {
        c.fillStyle = '#7a4a2a'; c.fillRect(b.bitis + 158, sonCati - 130, 7, 130);
        c.fillStyle = '#d92f3a';
        c.beginPath(); c.moveTo(b.bitis + 165, sonCati - 130); c.lineTo(b.bitis + 225, sonCati - 108 + Math.sin(saat * 5) * 4); c.lineTo(b.bitis + 165, sonCati - 86); c.fill();
        Karakterler.paytak(c, b.bitis + 110, sonCati, 1, { faz: saat * 6, kanat: 0.5 + Math.sin(saat * 9) * 0.5 });
      }
    }

    if (b.cig) {
      const R = 210, on = s.x - 45 - s.cig * 0.45;
      kartopuCiz(on - R, s.y > 450 ? 220 : 400 - R, R);
      c.strokeStyle = '#a9c3e4'; c.lineWidth = 9;
      const cy = s.y > 450 ? 220 : 400 - R;
      c.beginPath(); c.arc(on - R, cy, R - 5, 0, 7); c.stroke();
      c.fillStyle = '#cfdff2';
      for (let i = 0; i < 8; i++) {
        const a = s.x / R + i * 0.785, q = i % 2 ? 0.86 : 0.7;
        c.beginPath(); c.arc(on - R + Math.cos(a) * R * q, cy + Math.sin(a) * R * q, 15 + (i % 3) * 6, 0, 7); c.fill();
      }
      c.fillStyle = 'rgba(244,248,255,.8)';
      for (let i = 0; i < 9; i++) {
        c.beginPath(); c.arc(on - 130 + i * 15, 400 + Math.sin(saat * 15 + i * 2) * 14, 24 + (i % 3) * 8, 0, 7); c.fill();
      }
    }

    if (b.cig && s.kos && !sakin) {
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const q = mod(saat * 3 + i * 0.37, 1);
        c.beginPath(); c.moveTo(s.x - 40 - q * 50, s.y - 20 - i * 18); c.lineTo(s.x - 75 - q * 50, s.y - 20 - i * 18); c.stroke();
      }
    }

    for (const k of b.yetiler) if (k.durum !== 'bekle' && k.durum !== 'bitti') yetiCiz(k);

    // Yana kaçınca çatının ön tarafından koşar: biraz aşağıda ve büyük görünür
    const yp = s.yana > 0 ? Math.min(1, (M.YETI.yana - s.yana) / 0.12, s.yana / 0.12) : 0;

    // Karamel
    const kazandiMi = s.durum === 'kazandi';
    const gorunur = s.korunma <= 0 || sakin || kazandiMi || Math.sin(saat * 28) > -0.4;
    // Görünmezlik bitmeden önce yanıp söner
    const hayalet = s.gorunmez > 0 && (s.gorunmez > 1 || Math.sin(saat * 25) > 0);
    c.globalAlpha = hayalet ? 0.25 : gorunur ? 1 : 0.4;
    const hop = kazandiMi ? Math.abs(Math.sin(saat * 7)) * 26 : 0;
    Karakterler.karamel(c, s.x, s.y - hop + yp * 30, 0.9 + yp * 0.14, {
      faz: kazandiMi ? 0 : s.zaman * b.hiz * 0.048,
      hava: !s.yerde || hop > 6,
      egik: M.egik(s) && !kazandiMi,
      aci: s.yerde || kazandiMi ? 0 : Math.max(-0.2, Math.min(0.2, s.vy / 3500)),
    });
    c.globalAlpha = 1;
    if (s.atis) {
      const yer = yetiYeri(s.atis.k), p = 1 - s.atis.kalan / 0.2;
      if (yer) kartopuCiz(s.x + 20 + (yer[0] - s.x - 20) * p, s.y - 55 + (yer[1] - 50 - s.y + 55) * p - Math.sin(p * Math.PI) * 25, 12);
    }
    if (s.kalkan) {
      c.fillStyle = 'rgba(170,220,255,.22)'; c.strokeStyle = 'rgba(235,248,255,.9)'; c.lineWidth = 4;
      c.beginPath(); c.arc(s.x + 6, s.y - 42, 62 + Math.sin(saat * 5) * 2, 0, 7); c.fill(); c.stroke();
    }
    for (const t of tuneller) karanlikCiz(t, sol, sag, ustY, alt);
    if (s.kurtarma > 0) {
      Karakterler.paytak(c, s.x - 4, s.y - 62, 0.9, { kanat: Math.sin(saat * 25) * 0.9 });
      c.font = '800 20px ui-rounded, "Segoe UI", sans-serif';
      c.textAlign = 'center';
      c.fillStyle = '#f4f8ff'; const yazi = T('Tuttum seni!', 'Got you!'), balon = c.measureText(yazi).width + 32;
      kutu(s.x + 28, s.y - 134, balon, 38, 14);
      c.fillStyle = '#1a2744'; c.fillText(yazi, s.x + 28 + balon / 2, s.y - 108);
      c.textAlign = 'left';
    }

    for (const p of parcalar) {
      c.globalAlpha = Math.max(0, p.omur / 0.6);
      c.fillStyle = p.renk;
      c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 7); c.fill();
    }
    c.textAlign = 'center';
    c.font = '800 26px ui-rounded, "Segoe UI", sans-serif';
    c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#14233f';
    for (const y of yazilar) {
      c.globalAlpha = Math.min(1, y.omur * 2);
      const yy = Math.max(95 - ustBosluk, y.y);
      c.strokeText(y.metin, y.x + 40, yy); c.fillStyle = y.renk; c.fillText(y.metin, y.x + 40, yy);
    }
    c.textAlign = 'left';
    c.globalAlpha = 1;
    c.restore();

    // yağan kar
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (const [x, y, r] of kar) {
      const kx = mod(x * w - kameraX * 0.15 * r - saat * 12, w), ky = mod(y * h + saat * 26 * r, h);
      c.beginPath(); c.arc(kx, ky, r, 0, 7); c.fill();
    }

    // ilerleme çubuğu
    if (!$('gosterge').hidden) {
      const oran = Math.min(1, s.x / b.bitis), bw = w - 60;
      c.fillStyle = 'rgba(10,20,42,.6)'; kutu(30, h - 24, bw, 10, 5);
      c.fillStyle = '#ffd166'; kutu(30, h - 24, Math.max(10, bw * oran), 10, 5);
    }
  }

  // ---------- Döngü ----------
  const ADIM = 1 / 120;
  let onceki = 0, biriken = 0;
  function dongu(ms) {
    const dt = Math.min(0.05, (ms - onceki) / 1000);
    onceki = ms;
    saat += dt;
    if (oynaniyor) {
      biriken += dt;
      while (biriken >= ADIM) { M.adim(s, ADIM); biriken -= ADIM; }
      olaylariIsle();
      sarsinti = Math.max(0, sarsinti - dt);
      for (const p of parcalar) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.omur -= dt; }
      parcalar = parcalar.filter(p => p.omur > 0);
      for (const y of yazilar) { y.omur -= dt; y.y -= 45 * dt; y.x += s.bolum.hiz * dt * 0.8; }
      yazilar = yazilar.filter(y => y.omur > 0);
      iz.push({ x: s.x, y: s.y, z: s.zaman, hava: !s.yerde });
      if (iz.length > 400) iz.shift();
      for (const k of s.bolum.kartoplari) {
        if (k.uyari || k.x < s.x || k.x - s.x > s.bolum.hiz * 1.35) continue;
        k.uyari = true;
        yaz(k.yon === 'ust' ? T('Eğil! ⬇️', 'Duck! ⬇️') : T('Zıpla! ⬆️', 'Jump! ⬆️'), '#ffe9a8');
      }
      canliGosterge();
    }
    // Paytak taşıyınca kamera yumuşakça yetişsin
    const fark = s.x - kameraX;
    kameraX += Math.abs(fark) < 12 ? fark : fark * Math.min(1, dt * 9);
    ciz();
    requestAnimationFrame(dongu);
  }

  menu();
  requestAnimationFrame(dongu);
  window.__cati = { durum: () => s }; // denemeler için
})();
