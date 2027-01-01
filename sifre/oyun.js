// Hediye Şifresi'nin ekranı. Kurallar ve bölümler motor.js içinde.
(() => {
  const M = SifreMotor, ad = Kayit.ad;
  const $ = id => document.getElementById(id);
  const tuval = $('tuval'), c = tuval.getContext('2d');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kayit = Kayit.veri.sifre = { acik: 1, yildiz: {}, raf: [], ...Kayit.veri.sifre };
  const SKOR_NO = 50;                     // skor tablosunda bu oyunun bölümleri 51'den başlar
  const IPUCU = { hak: 3, puan: 100 };
  const RESIM = [['⭐', 'yıldız', 'star'], ['🔔', 'zil', 'bell'], ['🍬', 'şeker', 'candy'], ['🎄', 'ağaç', 'tree'], ['🧦', 'çorap', 'sock'], ['🌙', 'ay', 'moon'], ['🍪', 'kurabiye', 'cookie']];
  const resimAdi = i => T(RESIM[i][1], RESIM[i][2]);
  // Paketlerden çıkan sürprizler
  const HEDIYELER = ['🚂', '🧸', '🪁', '⚽', '🎨', '🔭', '🎸', '🛹', '📚', '🧩', '🛼', '🥁', '🚀', '🦖', '🏀', '🎺', '🚲', '🪀', '🤖', '🎮'];
  const AD_EN = ['Small Box', 'Box with a Bow', 'Big Box', 'Twins', 'Snowy Lock', 'Counting Lock', 'Sleep Talker', 'Long Code', 'Quiet Lock', 'The Giant Gift'];
  const bolumAd = n => T(M.BOLUMLER[n - 1].ad, AD_EN[n - 1]);
  const RENK = ['#d92f3a', '#2f6fc4', '#7a4fc0', '#2f9e6e', '#3c8fc9', '#c96a12', '#b23a86', '#16877f', '#4a5a8a', '#d92f3a'];

  const YENI = [
    [T('🎁 Resimleri sırayla seç, sonra Dene düğmesine bas.', '🎁 Pick the pictures. Then press Try it!'),
      T('🟩 ✓ Resim doğru, yeri de doğru.', '🟩 ✓ Right picture, right place.'),
      T('🟨 ↔ Resim şifrede var ama yeri başka.', '🟨 ↔ Right picture, wrong place.'),
      T('⬜ × Bu resim şifrede yok.', '⬜ × This picture is not in the code.'),
      T(`💡 İpucu cevabı söylemez, yeni bir şey öğretir. ${IPUCU.hak} hakkın var, her biri ${IPUCU.puan} puan.`, `💡 Need help? Press Hint. You have ${IPUCU.hak} hints. One hint costs ${IPUCU.puan} points.`)],
    [T('🎀 Şifre artık 4 resim. Her deneme sana yeni bir şey öğretir!', '🎀 Now the code has 4 pictures. Every try helps you!')],
    [T('🌙 İki yeni resim geldi: şimdi 7 resim var.', '🌙 Two new pictures! Now there are 7.')],
    [T('👯 Dikkat! Aynı resim şifrede birden fazla olabilir.', '👯 Look out! The same picture can be in the code two times or more.')],
    [T(`❄️ ${ad('yeti')} horladıkça kar yağıyor! Her denemede bir işaret karın altında kalır.`, `❄️ ${ad('yeti')} snores and it snows! Every time, snow hides one answer.`)],
    [T('🔢 Bu kilit yalnızca sayar. Hangi resim olduğunu sen bulacaksın!', '🔢 This lock only counts. You find out which pictures!'),
      T('🟩 ✓ 2 demek: 2 resmin yeri de doğru. 🟨 ↔ 1 demek: 1 resim var ama yeri başka.', '🟩 ✓ 2 means: 2 pictures are in the right place. 🟨 ↔ 1 means: 1 picture is in the wrong place.')],
    [T(`💤 ${ad('yeti')} uykusunda konuşuyor! Söyledikleri hep doğru, sarı kutularda yazar.`, `💤 ${ad('yeti')} talks while sleeping! It is always true. Read the yellow boxes.`)],
    [T('📏 Şifre 5 resim! Aynı resim tekrar edebilir, kar da yağıyor.', '📏 5 pictures! The same picture can come again, and it snows, too.')],
    [T(`🤫 ${ad('yeti')} bu sefer hiç konuşmuyor. Kilit de yalnızca sayıyor.`, `🤫 ${ad('yeti')} is quiet now. And the lock only counts.`)],
    [T('🏆 En büyük hediye! Kilit sayıyor, resimler tekrar edebilir.', '🏆 The biggest gift! The lock counts, and pictures can come again.')],
  ];

  let no = 1, o = null, tahmin = [], ipucuSayisi = 0, oynaniyor = false, saat = 0;
  let acilis = null;                      // kutu açılırken: { t, hediye }
  let sallan = 0, parcalar = [], mesajSayac;

  // ---------- Panolar ----------
  function pano(html, dugmeler) { Pano.ac(html, dugmeler); oynaniyor = false; }
  function oyunEkrani(acik) { $('gosterge').hidden = $('sol').hidden = $('tahta').hidden = !acik; if (!acik) $('mesaj').hidden = true; }
  const skorTablosu = () => { oyunEkrani(false); Pano.skorTablosu(menu); };
  const isimSor = () => { oyunEkrani(false); Pano.isimSor(menu); };
  const acikBolum = n => n <= kayit.acik;

  function menu() {
    if (!Kayit.oyuncu()) { isimSor(); return; }
    oyunEkrani(false);
    o = acilis = null;
    const dugmeler = { oyuncu: isimSor, skor: skorTablosu };
    const kutular = M.BOLUMLER.map((_, i) => {
      const n = i + 1, acik = acikBolum(n);
      if (acik) dugmeler['b' + n] = () => tanit(n);
      return `<button id="b${n}" ${acik ? '' : 'disabled'} class="${n === kayit.acik && !kayit.yildiz[n] ? 'siradaki' : ''}" aria-label="${n}. ${bolumAd(n)}${acik ? '' : T(', kilitli', ', locked')}">${n}<small>${acik ? '⭐'.repeat(kayit.yildiz[n] || 0) : '🔒'}</small></button>`;
    }).join('');
    pano(`<h1>${T('Hediye Şifresi', 'Secret Gift')}</h1>
      <p>${T(`Uykucu ${ad('yeti')} uyurgezer oldu ve bütün hediyeleri kilitledi! Uyanınca şifreleri unuttu. Kilitleri açabilir misin?`, `Sleepy ${ad('yeti')} walked in a dream and locked all the gifts! Now the codes are lost. Can you open the locks?`)}</p>
      <div class="oyuncu"><button class="dugme sade" id="oyuncu">✏️ ${Kayit.oyuncu()}</button>
      <button class="dugme sade" id="skor">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button></div>
      <div class="kutular">${kutular}</div>
      ${kayit.raf.length ? `<p><b>${T('Bulduğun hediyeler', 'Your gifts')}: ${kayit.raf.length}/${HEDIYELER.length}</b></p><div id="raf">${kayit.raf.map(i => `<span>${HEDIYELER[i] || ''}</span>`).join('')}</div>` : ''}
      <div class="dugmeler"><a class="dugme sade" href="index.html">${T('Ana menü', 'Main menu')}</a></div>`, dugmeler);
  }

  function tanit(n) {
    Ses.baslat();
    oyunEkrani(false);
    no = n; o = acilis = null;
    const b = M.BOLUMLER[n - 1];
    pano(`<h1>${n}. ${bolumAd(n)}</h1>
      <p><b>${T(`Şifre ${b.yer} resim. ${b.hak} deneme hakkın var.`, `The code has ${b.yer} pictures. You have ${b.hak} tries.`)}</b></p>
      <ul class="yeni">${YENI[n - 1].map(y => `<li>${y}</li>`).join('')}</ul>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Hadi!', 'Let’s go!')}</button>
      <button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`, { d1: () => basla(n), d2: menu });
  }

  function basla(n) {
    Ses.baslat();
    no = n;
    o = M.yeni(M.BOLUMLER[n - 1]);
    tahmin = Array(o.b.yer).fill(null);
    ipucuSayisi = 0; acilis = null; parcalar = [];
    $('mesaj').hidden = true;
    oyunEkrani(true);
    devam();
  }
  function devam() { Pano.kapat(); oynaniyor = true; goster(); }

  function duraklat() {
    if (!oynaniyor || acilis) return;
    pano(`<h1>${T('Mola!', 'Break time!')}</h1><p>${T(`${ad('paytak')} hediyenin başında bekliyor.`, `${ad('paytak')} is waiting next to the gift.`)}</p>
      <p><button class="dugme sade" id="d3"></button></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Devam et', 'Continue')}</button>
      <button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`, { d1: devam, d2: menu });
    Pano.muzikDugmesi('d3');
  }

  function kazandi() {
    const son = no === M.BOLUMLER.length, deneme = o.satirlar.length, yildiz = M.yildiz(o.b, deneme);
    const puan = Math.max(100, 500 + no * 50 - (deneme - 1) * 20 - ipucuSayisi * IPUCU.puan);
    const eski = ((Kayit.veri.skorlar || {})[Kayit.oyuncu()] || {})[SKOR_NO + no] || 0;
    const ilk = !kayit.raf.includes(acilis.hediye), hediye = HEDIYELER[acilis.hediye];
    if (ilk) kayit.raf.push(acilis.hediye);
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, M.BOLUMLER.length));
    Kayit.veri.yildiz += yildiz * 5;
    Kayit.sakla();
    Skor.ekle(Kayit.oyuncu(), SKOR_NO + no, puan);
    oyunEkrani(false);
    pano(`<h1>${son ? T('Bütün kilitler açıldı!', 'All the locks are open!') : T('Kilit açıldı!', 'The lock is open!')}</h1>
      <p class="buyukHediye">${hediye}</p>
      <p>${ilk ? T('Yeni bir hediye buldun!', 'You found a new gift!') : T('Bu hediye rafında zaten var.', 'You already have this gift.')}</p>
      <p class="buyukYildiz" aria-label="${T(`${yildiz} yıldız`, `${yildiz} stars`)}">${'⭐'.repeat(yildiz)}<i>${'⭐'.repeat(3 - yildiz)}</i></p>
      ${son ? `<p>${T(`${ad('yeti')} sevindi: “Bundan sonra şifreleri bir deftere yazacağım!” ${ad('karamel')} ona küçük bir defter hediye etti.`, `${ad('yeti')} said: “Next time I will write the codes in a notebook!” ${ad('karamel')} gave ${ad('yeti')} a little notebook.`)}</p>` : ''}
      <p>${T(`${deneme}. denemede buldun.`, `Your tries: ${deneme}.`)}${yildiz < 3 ? '<br>' + T(`3 yıldız için en fazla ${o.b.yildiz[0]} denemede bul.`, `For 3 stars, use only ${o.b.yildiz[0]} tries.`) : ''}</p>
      <p><b>🏆 ${T(`${puan} puan`, `${puan} points`)}${eski && puan > eski ? T(' – yeni rekorun!', ' – your new record!') : ''}</b>${ipucuSayisi ? `<br>💡 ${T(`${ipucuSayisi} ipucu: -${ipucuSayisi * IPUCU.puan} puan`, `Hints used: ${ipucuSayisi}, -${ipucuSayisi * IPUCU.puan} points`)}` : ''}</p>
      <div class="dugmeler">
      ${son ? '' : `<button class="dugme" id="d1">${T('Sonraki bölüm', 'Next level')}</button>`}
      <button class="dugme sade" id="d2">${T('Tekrar oyna', 'Play again')}</button>
      <button class="dugme sade" id="d4">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button>
      <button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button></div>`,
    { ...(son ? {} : { d1: () => tanit(no + 1) }), d2: () => basla(no), d3: menu, d4: skorTablosu });
  }

  function hakBitti() {
    Ses.cal('dusme');
    oyunEkrani(false);
    pano(`<h1>${T('Kilit açılmadı!', 'The lock is still closed!')}</h1>
      <p>${T('Şifre buydu:', 'This was the code:')}</p><p class="cozum">${o.sifre.map(i => RESIM[i][0]).join('')}</p>
      <p>${T(`${ad('yeti')} uykusunda kilidi değiştirdi. Yeni şifreyi bulabilirsin!`, `${ad('yeti')} changed the lock. You can find the new code!`)}</p>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Tekrar dene', 'Try again')}</button>
      <button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`, { d1: () => basla(no), d2: menu });
  }

  // ---------- Oyun ekranı ----------
  const ISARET = { y: ['✓', T('yeri doğru', 'right place')], v: ['↔', T('yeri başka', 'wrong place')], n: ['×', T('yok', 'not in the code')], k: ['❄', T('karla kaplı', 'under the snow')] };

  function bilgiYaz(q) {
    const a = q.a === undefined ? '' : RESIM[q.a][0], b = q.b === undefined ? '' : RESIM[q.b][0];
    switch (q.t) {
      case 'yok': return T(`${a} şifrede yok`, `${a} is not in the code`);
      case 'var': return T(`${a} şifrede var`, `${a} is in the code`);
      case 'once': return T(`Önce ${a}, sonra ${b} geliyor`, `First ${a}, then ${b}`);
      case 'ikiz': return q.evet ? T('👯 Aynı resim tekrar ediyor', '👯 A picture comes again') : T('👯 Hepsi farklı resim', '👯 All pictures are different');
    }
  }

  function satirYaz(k, i) {
    const sayi = o.b.bilgi === 'sayi', hal = j => (j === k.kar ? 'k' : k.isaret[j]), s = M.say(k.isaret);
    const sesli = `${i + 1}. ` + k.tahmin.map((t, j) => resimAdi(t) + (sayi ? '' : ' ' + ISARET[hal(j)][1])).join(', ') + (sayi ? `. ${ISARET.y[1]}: ${s.y}, ${ISARET.v[1]}: ${s.v}` : '');
    return `<li aria-label="${sesli}"><span class="no">${i + 1}</span>${k.tahmin.map((t, j) => `<span class="kare ${sayi ? 'd' : hal(j)}">${RESIM[t][0]}${sayi ? '' : `<i>${ISARET[hal(j)][0]}</i>`}</span>`).join('')}${sayi ? `<span class="sayi"><b>✓ ${s.y}</b><b>↔ ${s.v}</b></span>` : ''}</li>`;
  }

  function goster() {
    const { b } = o, sirada = tahmin.indexOf(null), dar = innerWidth < 560;
    $('baslik').textContent = `🎁 ${dar ? no : bolumAd(no)} · ${T(`${b.hak - o.satirlar.length} hak`, `${b.hak - o.satirlar.length} left`)}`;
    $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇';
    $('bilgiler').innerHTML = o.bilgiler.map((q, i) => `<li>${i < (b.mirilti || 0) ? '💤' : '💡'} ${bilgiYaz(q)}</li>`).join('');
    $('satirlar').innerHTML = Array.from({ length: b.hak }, (_, i) => (o.satirlar[i] ? satirYaz(o.satirlar[i], i) : `<li aria-hidden="true"><span class="no">${i + 1}</span>${'<span class="kare"></span>'.repeat(b.yer)}</li>`)).join('');
    $('tahmin').innerHTML = tahmin.map((t, i) => `<button data-i="${i}" class="${t === null ? (i === sirada ? 'sirada' : '') : 'dolu'}" aria-label="${i + 1}: ${t === null ? T('boş', 'empty') : resimAdi(t) + T(', çıkar', ', remove')}">${t === null ? '' : RESIM[t][0]}</button>`).join('');
    $('resimler').innerHTML = RESIM.slice(0, b.cesit).map((q, i) => `<button data-i="${i}" aria-label="${resimAdi(i)}" ${sirada < 0 || (!b.tekrar && tahmin.includes(i)) ? 'disabled' : ''}>${q[0]}</button>`).join('');
    $('ipucu').textContent = T(`💡 İpucu ${IPUCU.hak - ipucuSayisi}`, `💡 Hint ${IPUCU.hak - ipucuSayisi}`);
    $('ipucu').disabled = ipucuSayisi >= IPUCU.hak || !!acilis;
    $('dene').disabled = sirada >= 0 || !!acilis;
    // Bütün satırlar ekrana sığsın
    const ust = $('bilgiler').offsetHeight, ara = parseFloat(getComputedStyle($('satirlar')).rowGap) || 5;
    const h = Math.min(54, ($('tahta').clientHeight - (ust ? ust + 6 : 0)) / b.hak - ara, ($('tahta').clientWidth - (b.bilgi === 'sayi' ? 142 : 34)) / b.yer / 1.15 - 5);
    $('tahta').style.setProperty('--h', Math.max(20, Math.floor(h)) + 'px');
  }

  function mesaj(yazi) {
    clearTimeout(mesajSayac);
    $('mesaj').textContent = yazi; $('mesaj').hidden = false;
    mesajSayac = setTimeout(() => { $('mesaj').hidden = true; }, 2600);
  }

  $('resimler').onclick = e => {
    const d = e.target.closest('button'), i = tahmin.indexOf(null);
    if (!d || d.disabled || i < 0 || !oynaniyor || acilis) return;
    tahmin[i] = +d.dataset.i;
    Ses.cal('yana');
    goster();
  };
  $('tahmin').onclick = e => {
    const d = e.target.closest('button');
    if (!d || !oynaniyor || acilis || tahmin[d.dataset.i] === null) return;
    tahmin[d.dataset.i] = null;
    Ses.cal('dur');
    goster();
  };

  $('dene').onclick = () => {
    if (!oynaniyor || acilis) return;
    // Aynı şifreyi yanlışlıkla ikinci kez denemek hak götürmesin
    if (o.satirlar.some(k => k.tahmin.join() === tahmin.join())) { mesaj(T('Bunu zaten denedin!', 'You tried this before!')); Ses.cal('yanlis'); return; }
    const k = M.dene(o, tahmin);
    if (!k) return;
    tahmin = Array(o.b.yer).fill(null);
    if (o.durum === 'kazandi') {
      const yeniler = HEDIYELER.map((_, i) => i).filter(i => !kayit.raf.includes(i)), liste = yeniler.length ? yeniler : HEDIYELER.map((_, i) => i);
      acilis = { t: 0, hediye: liste[Math.floor(Math.random() * liste.length)] };
      Ses.cal('kazanma');
      for (let i = 0; i < 46; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 190; parcalar.push({ x: 0, y: -110, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, omur: 1 + Math.random() * 0.6, renk: ['#ffd166', '#d92f3a', '#7fd6a8', '#8fc4ff'][i % 4] }); }
    } else if (o.durum === 'bitti') { sallan = 0.5; goster(); oynaniyor = false; const eski = o; setTimeout(() => { if (o === eski) hakBitti(); }, 1300); return; }
    else { sallan = 0.5; Ses.cal(M.say(k.isaret).y ? 'can' : 'dur'); if (o.b.hak - o.satirlar.length === 1) mesaj(T('Son hakkın, iyi düşün!', 'Last try! Think well!')); }
    goster();
  };

  $('ipucu').onclick = () => {
    if (!oynaniyor || acilis || ipucuSayisi >= IPUCU.hak) return;
    const q = M.ipucu(o);
    if (!q) { mesaj(T('Söyleyecek yeni ipucu kalmadı. Satırlara iyi bak!', 'No more hints now. Look at your tries!')); return; } // hak da puan da gitmez
    ipucuSayisi++;
    o.bilgiler.push(q);
    Ses.cal('isik');
    goster();
  };
  $('sesDugme').onclick = () => { Ses.baslat(); Ses.degistir(); goster(); };
  $('duraklat').onclick = duraklat;
  addEventListener('resize', () => { if (o && oynaniyor) goster(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') duraklat(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { duraklat(); Ses.muzik(false); } });

  // ---------- Çizim ----------
  const kar = Array.from({ length: 60 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2]);

  function hediyeCiz(renk) {
    const t = acilis ? acilis.t : 0, kalk = Math.min(1, t / 0.7), sal = sallan > 0 && !sakin ? Math.sin(sallan * 50) * 6 : 0;
    c.save(); c.translate(sal, 0);
    c.fillStyle = 'rgba(20,35,63,.18)'; c.beginPath(); c.ellipse(0, 0, 100, 13, 0, 0, 7); c.fill();
    if (acilis) { // içinden çıkan sürpriz
      c.font = '74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
      const g = c.createRadialGradient(0, -130, 5, 0, -130, 130); g.addColorStop(0, `rgba(255,233,160,${0.9 * kalk})`); g.addColorStop(1, 'rgba(255,233,160,0)');
      c.fillStyle = g; c.fillRect(-130, -260, 260, 260);
      c.fillStyle = '#000'; c.fillText(HEDIYELER[acilis.hediye], 0, -60 - kalk * 100);
      c.textBaseline = 'alphabetic';
    }
    c.fillStyle = renk; c.beginPath(); c.roundRect(-80, -106, 160, 106, 10); c.fill();
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-80, -106, 160, 12);
    c.fillStyle = '#ffd166'; c.fillRect(-14, -106, 28, 106);
    c.save(); c.translate(-90, -106); c.rotate(-kalk * 1.1); c.translate(90, 0); // kapak soldan açılır
    c.fillStyle = renk; c.beginPath(); c.roundRect(-90, -32, 180, 34, 9); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-84, -28, 168, 8);
    c.fillStyle = '#ffd166'; c.fillRect(-14, -32, 28, 34);
    c.strokeStyle = '#ffd166'; c.lineWidth = 11;
    for (const y of [-1, 1]) { c.beginPath(); c.ellipse(y * 23, -46, 21, 12, y * -0.45, 0, 7); c.stroke(); }
    c.restore();
    if (!acilis) { // asma kilit
      c.strokeStyle = '#c8d3e6'; c.lineWidth = 8; c.beginPath(); c.arc(0, -66, 16, Math.PI, 0); c.stroke();
      c.fillStyle = '#5b6b8a'; c.beginPath(); c.roundRect(-25, -66, 50, 40, 8); c.fill();
      c.fillStyle = '#14233f'; c.beginPath(); c.arc(0, -49, 6, 0, 7); c.fill(); c.fillRect(-3, -48, 6, 13);
    }
    c.restore();
  }

  function ciz() {
    const en = tuval.clientWidth, boy = tuval.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(en * d), ph = Math.round(boy * d);
    if (tuval.width !== pw || tuval.height !== ph) { tuval.width = pw; tuval.height = ph; }
    c.setTransform(d, 0, 0, d, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, boy);
    g.addColorStop(0, '#14233f'); g.addColorStop(1, '#4a6a9c');
    c.fillStyle = g; c.fillRect(0, 0, en, boy);
    // Sahne: yatayda sağdaki boşluk, dikeyde üstteki şerit
    const dik = boy > en, sagBas = $('tahta').hidden ? 0 : $('tahta').getBoundingClientRect().right;
    const x0 = dik ? 0 : sagBas, sw = en - x0, sh = dik ? 145 : boy - 70, taban = dik ? 200 : boy - Math.min(60, boy * 0.1);
    const olcek = Math.min(sw / 390, sh / 300, 1.35), x = x0 + sw / 2;
    c.fillStyle = '#f4f8ff';
    if (dik) { c.globalAlpha = 0.25; c.fillRect(0, taban, en, 3); c.globalAlpha = 1; }
    else { c.beginPath(); c.ellipse(x, taban + 380, Math.max(en, 600), 400, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (const [kx, ky, r] of kar) {
      const z = sakin ? 0 : saat;
      c.beginPath(); c.arc(((kx + Math.sin(z * 0.5 + ky * 9) * 0.01 + 1) % 1) * en, ((ky + z * 0.03 * r) % 1) * boy, r, 0, 7); c.fill();
    }
    if (!o) return;
    c.save(); c.translate(x, taban); c.scale(olcek, olcek);
    const hop = acilis && !sakin ? Math.abs(Math.sin(saat * 8)) * 20 : 0, z = sakin ? 0 : saat;
    Karakterler.yeti(c, 128, -6, 0.8, { uyuyor: !acilis, zaman: z });
    hediyeCiz(RENK[no - 1]);
    Karakterler.karamel(c, -138, 2 - hop, 0.95, { hava: hop > 5 });
    Karakterler.paytak(c, -84, 10 - hop * 0.7, 0.72, { kanat: acilis ? Math.sin(saat * 15) * 0.8 : Math.sin(z * 2) * 0.1 });
    for (const p of parcalar) { c.globalAlpha = Math.max(0, Math.min(1, p.omur * 2)); c.fillStyle = p.renk; c.beginPath(); c.arc(p.x, p.y, 5, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    c.restore();
  }

  let onceki = 0;
  function dongu(ms) {
    const dt = Math.min(0.05, (ms - onceki) / 1000);
    onceki = ms; saat += dt; sallan = Math.max(0, sallan - dt);
    for (const p of parcalar) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.omur -= dt; }
    parcalar = parcalar.filter(p => p.omur > 0);
    if (acilis && oynaniyor) { acilis.t += dt; if (acilis.t > 2.2) kazandi(); }
    ciz();
    requestAnimationFrame(dongu);
  }
  requestAnimationFrame(dongu);
  menu();
})();
