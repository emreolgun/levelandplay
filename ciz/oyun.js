// Çizim Kapışması'in ekranı. Kurallar motor.js, kelimeler kelimeler.js içinde.
(() => {
  const M = CizMotor, $ = id => document.getElementById(id);
  const HAVUZ = Object.fromEntries(Object.entries(CizKelimeler).map(([ad, s]) => [ad, s.split(',')]));
  const yazi = k => k.split('/')[Dil.kod === 'en' ? 1 : 0];
  const buyuk = k => yazi(k).toLocaleUpperCase(Dil.kod);
  // oyuncular: son oynayanlar, son: son çıkan kelimeler, zafer: kim kaç kez kazandı, rekor: iki kişilik takımın en iyisi
  const kayit = Kayit.veri.ciz = { oyuncular: [], tur: 3, son: [], zafer: {}, rekor: {}, ...Kayit.veri.ciz };
  const RENKLER = [['#1a2744', 'siyah', 'black'], ['#8a94a6', 'gri', 'grey'], ['#8b5a2b', 'kahverengi', 'brown'], ['#e0323e', 'kırmızı', 'red'],
    ['#ff8c2e', 'turuncu', 'orange'], ['#ffd02e', 'sarı', 'yellow'], ['#35b24a', 'yeşil', 'green'], ['#17b9a9', 'turkuaz', 'turquoise'],
    ['#2f7fe0', 'mavi', 'blue'], ['#8a4fd0', 'mor', 'purple'], ['#ff7fb5', 'pembe', 'pink'], ['#f5c49c', 'ten rengi', 'peach']];
  const KALIN = [0.008, 0.02, 0.05], DEV = 0.075, SILGI = '#ffffff';
  const SURPRIZ = {
    sihir: [T('🌈 Sihirli Kalem', '🌈 Magic Pen'), T('Her çizgide kalem renk değiştirir! Bir renge dokunursan o renkte kalır.', 'The pen changes colour with every line! Tap a colour to keep it.')],
    renk: [T('🎨 Tek Renk', '🎨 One Colour'), T('Bütün resmi tek renkle çiz. Rengi oyun seçer!', 'Use only one colour. The game picks it!')],
    dev: [T('🖍️ Dev Kalem', '🖍️ Giant Pen'), T('Kalemin kocaman oldu. İnce çizgi yok!', 'Your pen is very big. No thin lines!')],
    cizgi: [T('〰️ Tek Çizgi', '〰️ One Line'), T('Parmağını kaldırmadan çiz! Kaldırırsan çizgi biter. “Geri al” ile baştan başlayabilirsin.', 'Do not lift your finger! If you do, the line ends. Press Undo to start again.')],
    kaybol: [T('🫥 Kaybolan Boya', '🫥 Magic Ink'), T('Çizdiklerin birkaç saniye sonra kaybolur. Çizmeye devam et!', 'Your lines go away after a few seconds. Keep drawing!')],
    ayna: [T('🪞 Ayna', '🪞 Mirror'), T('Sağa çizersen sola, sola çizersen sağa çıkar!', 'Draw on the right and it shows on the left!')],
  };

  // Uzaktan (ortak/uzak.js): iki kişilik takım, sırayla biri çizer öteki harf kutularıyla tahmin eder.
  // Çizen cihaz süreyi ve sonucu belirler. ben: o.oyuncular içindeki sıram, hazir: sonuç ekranı açık
  let uzak = null;
  const bilen_ = () => !!uzak && M.cizen(o) !== uzak.ben;            // bu turda ben tahmin ediyorum
  let o = null, el = null, durum = 'bekle';      // durum: bekle, ciziyor, durdu
  let renk = 0, kalin = 1, silgi = false, parmak = null, canli = null, sonSaat = 0, kirli = true;
  const kagit = $('kagit'), c = kagit.getContext('2d');
  const temel = document.createElement('canvas'), tc = temel.getContext('2d');   // bitmiş çizgiler

  // ---------- Çizim ----------
  // çizgi: { renk, kalin, n: [x, y, x, y...] (0-1 arası), an }   { temizle: true } kâğıdı siler
  function cizgiCiz(k, q, b) {
    k.strokeStyle = k.fillStyle = q.renk; k.lineWidth = q.kalin * b; k.lineCap = k.lineJoin = 'round';
    k.beginPath();
    if (q.n.length === 2) { k.arc(q.n[0] * b, q.n[1] * b, q.kalin * b / 2, 0, 7); k.fill(); return; }
    k.moveTo(q.n[0] * b, q.n[1] * b);
    for (let i = 2; i < q.n.length - 2; i += 2) k.quadraticCurveTo(q.n[i] * b, q.n[i + 1] * b, (q.n[i] + q.n[i + 2]) / 2 * b, (q.n[i + 1] + q.n[i + 3]) / 2 * b);
    k.lineTo(q.n.at(-2) * b, q.n.at(-1) * b);
    k.stroke();
  }
  function hepsiniCiz(k, cizgiler, b, gecen = null) {
    k.fillStyle = '#fff'; k.fillRect(0, 0, b, b);
    const bas = cizgiler.findLastIndex(q => q.temizle) + 1;
    for (const q of cizgiler.slice(bas)) {
      k.globalAlpha = gecen === null ? 1 : Math.max(0, Math.min(1, (8 - (gecen - q.an)) / 2));
      if (k.globalAlpha > 0) cizgiCiz(k, q, b);
    }
    k.globalAlpha = 1;
  }
  const temeliYenile = () => { if (el) hepsiniCiz(tc, el.cizgiler, temel.width); kirli = true; };

  function kare() {
    requestAnimationFrame(kare);
    if (durum !== 'ciziyor' || !(kirli || el.surpriz === 'kaybol')) return;
    kirli = false;
    if (el.surpriz === 'kaybol') hepsiniCiz(c, el.cizgiler, kagit.width, el.gecen);
    else c.drawImage(temel, 0, 0);
    if (canli) cizgiCiz(c, canli, kagit.width);
  }

  function nokta(e) {
    const r = kagit.getBoundingClientRect(), s = v => Math.max(0, Math.min(1, v));
    const x = s((e.clientX - r.left) / r.width), y = s((e.clientY - r.top) / r.height);
    return [el.surpriz === 'ayna' ? 1 - x : x, y];
  }
  const kilitli = () => el.surpriz === 'cizgi' && el.cizgiler.length > 0;
  kagit.onpointerdown = e => {
    if (durum !== 'ciziyor' || parmak !== null || e.button > 0 || bilen_()) return;
    if (kilitli()) { Ses.cal('yanlis'); return; }
    parmak = e.pointerId;
    try { kagit.setPointerCapture(parmak); } catch { /* parmak çoktan kalktı */ }
    canli = { renk: silgi ? SILGI : el.sihir ? el.sihir[el.cizgiler.length % el.sihir.length][0] : el.renk ?? RENKLER[renk][0], kalin: el.surpriz === 'dev' ? DEV : KALIN[kalin] * (silgi ? 2 : 1), n: nokta(e) };
    kirli = true;
  };
  kagit.onpointermove = e => {
    if (e.pointerId !== parmak || !canli) return;
    const liste = e.getCoalescedEvents?.() ?? [];
    for (const q of liste.length ? liste : [e]) {
      const [x, y] = nokta(q);
      if (Math.hypot(x - canli.n.at(-2), y - canli.n.at(-1)) > 0.003) canli.n.push(x, y);
    }
    kirli = true;
  };
  function cizgiBitir() {
    if (canli) { canliYolla(); canli.an = el.gecen; el.cizgiler.push(canli); cizgiCiz(tc, canli, temel.width); if (uzak && !bilen_()) Uzak.gonder({ t: 'cb', an: canli.an }); }
    canli = null; parmak = null; kirli = true;
    if (durum === 'ciziyor') aletler();
  }
  // Çizilirken yeni noktalar parça parça gider
  function canliYolla() {
    if (!uzak || !canli || bilen_()) return;
    const ilk = canli.giden || 0; if (canli.n.length === ilk) return;
    Uzak.gonder({ t: 'c', bas: !ilk, renk: canli.renk, kalin: canli.kalin, n: canli.n.slice(ilk).map(v => Math.round(v * 1000) / 1000) });
    canli.giden = canli.n.length;
  }
  kagit.onpointerup = kagit.onpointercancel = e => { if (e.pointerId === parmak) cizgiBitir(); };

  // ---------- Düğmeler ----------
  $('renkler').innerHTML = RENKLER.map(([kod, tr, en], i) => `<button data-i="${i}" style="background:${kod}" aria-label="${T(tr, en)}"></button>`).join('');
  $('aletler').innerHTML = [T('İnce kalem', 'Thin pen'), T('Orta kalem', 'Medium pen'), T('Kalın kalem', 'Thick pen')].map((ad, i) => `<button data-k="${i}" aria-label="${ad}"><i style="width:${[6, 13, 24][i]}px;height:${[6, 13, 24][i]}px"></i></button>`).join('') +
    `<button id="silgi" aria-label="${T('Silgi', 'Eraser')}">🧽</button><button id="geriAl" aria-label="${T('Geri al', 'Undo')}">↩️</button><button id="temizle" aria-label="${T('Hepsini sil', 'Clear all')}">🗑️</button>`;
  function aletler() {
    const s = el.surpriz;
    for (const b of $('renkler').children) {
      b.disabled = s === 'renk' && RENKLER[b.dataset.i][0] !== el.renk;
      b.classList.toggle('secili', !silgi && !el.sihir && (s === 'renk' ? !b.disabled : +b.dataset.i === renk));
    }
    for (const b of document.querySelectorAll('[data-k]')) { b.disabled = s === 'dev'; b.classList.toggle('secili', s !== 'dev' && +b.dataset.k === kalin); }
    $('silgi').disabled = s === 'cizgi'; $('silgi').classList.toggle('secili', silgi);
    $('geriAl').disabled = !el.cizgiler.length;
    $('temizle').disabled = !el.cizgiler.length || el.cizgiler.at(-1).temizle;
  }
  $('renkler').onclick = e => { const b = e.target.closest('button'); if (b) { renk = +b.dataset.i; silgi = false; el.sihir = null; aletler(); } };
  for (const b of document.querySelectorAll('[data-k]')) b.onclick = () => { kalin = +b.dataset.k; aletler(); };
  $('silgi').onclick = () => { silgi = !silgi; aletler(); };
  $('geriAl').onclick = () => { if (canli) return; el.cizgiler.pop(); temeliYenile(); aletler(); if (uzak) Uzak.gonder({ t: 'geri' }); };
  $('temizle').onclick = () => {
    if (canli) return;
    hepsiniSil(); aletler(); if (uzak) Uzak.gonder({ t: 'sil' });
  };
  function hepsiniSil() { if (el.surpriz === 'cizgi') el.cizgiler = []; else el.cizgiler.push({ temizle: true }); temeliYenile(); }
  // Kelime yalnızca basılı tutarken görünür
  const bak = acik => { if (el) { el.bak = acik; harfleriYaz(); } };
  $('bak').onpointerdown = () => bak(true);
  for (const ad of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) $('bak').addEventListener(ad, () => bak(false));
  $('bak').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') bak(true); };
  $('bak').onkeyup = () => bak(false);
  $('bak').oncontextmenu = e => e.preventDefault();

  // ---------- Ekran ----------
  function harfleriYaz() {
    const d = $('harfler'), kelime = buyuk(el.kelime);
    const acik = M.harfler(kelime, el.plan, el.gecen);
    const html = el.bak ? `🤫 ${kelime}` : (bilen_() ? M.tahmin(kelime, acik, el.secilen.map(i => el.kutu[i])).d : acik).map(h => (h === ' ' ? '<i class="bos"></i>' : `<i>${h === '_' ? '' : h}</i>`)).join('');
    if (d.dataset.html === html) return;
    d.dataset.html = html; d.innerHTML = html; d.classList.toggle('gizli', el.bak);
    const w = Math.min(28, (el.genis - 28) / kelime.length - 4);
    for (const i of d.querySelectorAll('i')) { i.style.width = w + 'px'; i.style.fontSize = Math.min(21, w * 1.1) + 'px'; }
  }
  function sureYaz() {
    const kalan = Math.max(0, Math.ceil(el.sure - el.gecen));
    if (el.kalan === kalan) return;
    el.kalan = kalan;
    $('sure').textContent = `⏱️ ${kalan}`;
    $('sure').classList.toggle('az', kalan <= 10);
    if (kalan <= 10 && kalan > 0) Ses.cal('dur');
  }
  function yerlestir() {
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    const t = $('tuval'); t.width = W; t.height = H;
    const k = t.getContext('2d'); Mevsim.arka(k, W, H, 0);
    k.fillStyle = 'rgba(12, 22, 46, .35)'; k.fillRect(0, 0, W, H);
    if (!el || $('sol').hidden) return;
    const s = $('sol').getBoundingClientRect(), dikey = H > W;
    const ust = $('gosterge').getBoundingClientRect().bottom + 6;
    const sol = dikey ? 12 : s.right + 12, alt = dikey ? s.top - 10 : H - 12, sag = W - 12;
    const boy = Math.floor(Math.max(120, Math.min(sag - sol, alt - ust - 50)));
    const x = sol + (sag - sol - boy) / 2, y = ust + 50 + (alt - ust - 50 - boy) / 2;
    Object.assign(kagit.style, { left: x + 'px', top: y + 'px', width: boy + 'px', height: boy + 'px' });
    Object.assign($('harfler').style, { left: x + 'px', top: y - 50 + 'px', width: boy + 'px' });
    el.genis = boy;
    kagit.width = kagit.height = temel.width = temel.height = Math.round(boy * d);
    $('harfler').dataset.html = ''; harfleriYaz(); temeliYenile();
  }
  addEventListener('resize', yerlestir);
  function goster(acik) {
    for (const id of ['gosterge', 'harfler', 'kagit', 'sol']) $(id).hidden = !acik;
    for (const id of ['renkler', 'aletler', 'isler']) $(id).hidden = acik && bilen_();
    $('tahmin').hidden = !acik || !bilen_();
    $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇';
    if (acik) { if (bilen_()) kutulariYaz(); else aletler(); yerlestir(); sureYaz(); }
  }
  // Panodaki küçük resimler
  function resimleriCiz() {
    for (const k of $('pano').querySelectorAll('canvas[data-resim]')) { k.width = k.height = 300; hepsiniCiz(k.getContext('2d'), o.resimler[k.dataset.resim].cizgiler, 300); }
  }

  // ---------- Akış: kurulum, tableti ver, kelime seç, çiz, kim bildi, sonuç, bitiş ----------
  const ad = i => o.oyuncular[i].ad;
  let liste = kayit.oyuncular.length >= M.EN_AZ ? kayit.oyuncular.map(q => ({ ad: Kayit.temizle(q.ad), zor: !!q.zor })) : [{ ad: Kayit.oyuncu(), zor: false }, { ad: '', zor: true }, { ad: '', zor: true }];

  function kurulum() {
    o = el = null; durum = 'bekle'; goster(false); yerlestir();
    const turAd = { 2: T('Kısa', 'Short'), 3: T('Orta', 'Medium'), 4: T('Uzun', 'Long') };
    Pano.ac(`<h1>${T('🎨 Çizim Kapışması', '🎨 Sketch Battle')}</h1>
      <p>${T('Biri çizer, ötekiler bilir! Kimler oynuyor?', 'One draws, the others guess! Who is playing?')}</p>
      <div id="kisiler">${liste.map((q, i) => `<div><input maxlength="14" autocomplete="off" data-i="${i}" aria-label="${T(`${i + 1}. oyuncunun adı`, `Name of player ${i + 1}`)}" placeholder="${T('Oyuncu', 'Player')} ${i + 1}">
        <button data-zor="${i}" class="${q.zor ? 'zor' : ''}">${q.zor ? T('🧠 Zor', '🧠 Hard') : T('🙂 Kolay', '🙂 Easy')}</button>
        ${liste.length > M.EN_AZ ? `<button data-sil="${i}" aria-label="${T('Çıkar', 'Remove')}">✕</button>` : ''}</div>`).join('')}</div>
      <p><small>${T('Kolay ve Zor, çizilecek kelimeler içindir. Basınca değişir.', 'Easy and Hard are for the words. Tap to change.')}${liste.length === 2 ? T(' İki kişi aynı takımda oynar.', ' Two players are one team.') : ''}</small></p>
      <div id="turlar">${[2, 3, 4].map(n => `<button data-tur="${n}" class="${n === kayit.tur ? 'secili' : ''}">${turAd[n]}<br><small>${n} ${T('tur', 'rounds')}</small></button>`).join('')}</div>
      <div class="dugmeler"><button class="dugme" id="basla">${T('Başla!', 'Start!')}</button>${liste.length < M.EN_COK ? `<button class="dugme sade" id="ekle">${T('+ Oyuncu', '+ Player')}</button>` : ''}${Uzak.dugme()}<a class="dugme sade" href="index.html">${T('Ana ekran', 'Home')}</a></div>`,
    { basla });
    for (const g of $('kisiler').querySelectorAll('input')) { g.value = liste[g.dataset.i].ad; g.oninput = () => { liste[g.dataset.i].ad = Kayit.temizle(g.value); }; }
    const yenile = () => { const y = $('perde').scrollTop; kurulum(); $('perde').scrollTop = y; };
    for (const b of $('pano').querySelectorAll('[data-zor]')) b.onclick = () => { liste[b.dataset.zor].zor = !liste[b.dataset.zor].zor; yenile(); };
    for (const b of $('pano').querySelectorAll('[data-sil]')) b.onclick = () => { liste.splice(b.dataset.sil, 1); yenile(); };
    for (const b of $('pano').querySelectorAll('[data-tur]')) b.onclick = () => { kayit.tur = +b.dataset.tur; yenile(); };
    if ($('uzakAc')) $('uzakAc').onclick = uzaktan;
    if ($('ekle')) $('ekle').onclick = () => { liste.push({ ad: '', zor: false }); yenile(); };
  }

  function basla() {
    Ses.baslat();
    kayit.oyuncular = liste; Kayit.sakla();
    o = M.yeni(M.adlariDuzelt(liste, T('Oyuncu', 'Player')), kayit.tur);
    tabletiVer();
  }

  function tabletiVer() {
    durum = 'bekle'; goster(false);
    const s = M.surpriz(o), k = ad(M.cizen(o));
    if (uzak) uzak.sonuc = false;
    if (bilen_()) {
      Pano.ac(`<p><b>${T(`${M.turNo(o) + 1}. tur, toplam ${o.tur}`, `Round ${M.turNo(o) + 1} of ${o.tur}`)}</b></p><h1>${T('Arkadaşın çizecek! 🎨', 'Your friend will draw! 🎨')}</h1>
        <p>${T('Gizli kelimesini seçiyor… Sen de resme bakıp harflerden kelimeyi bul!', 'They are choosing a secret word… Look at the picture and find the word!')}</p>${Uzak.tepkiler()}<div class="dugmeler">${cikDugme()}</div>`, { cik: Uzak.cik });
      return;
    }
    Pano.ac(`<p><b>${T(`${M.turNo(o) + 1}. tur, toplam ${o.tur}`, `Round ${M.turNo(o) + 1} of ${o.tur}`)}</b></p>
      <h1>${uzak ? T('Sıra sende!', 'Your turn!') : T(`Sıra sende, ${k}!`, `Your turn, ${k}!`)}</h1>
      <p>${uzak ? T('Gizli bir kelime seç ve çiz. Arkadaşın bulsun! 🤫', 'Pick a secret word and draw it. Your friend will guess! 🤫') : T('Tableti al. Ötekiler bakmasın, birazdan gizli kelimeler çıkacak! 🤫', 'Take the tablet. Nobody else can look. Secret words are coming! 🤫')}</p>
      ${s ? `<p class="surpriz">${T('Bu turun sürprizi:', 'Surprise for this round:')} <b>${SURPRIZ[s][0]}</b><br>${SURPRIZ[s][1]}</p>` : ''}
      <div class="dugmeler"><button class="dugme" id="d1">${T('Hazırım!', 'I’m ready!')}</button></div>`, { d1: () => { Ses.baslat(); kelimeSor(); } });
  }

  function kelimeSor() {
    const secenek = M.kelimeSec(HAVUZ, o.oyuncular[M.cizen(o)].zor, kayit.son);
    Pano.ac(`<h1>${T('Hangisini çizeceksin?', 'What will you draw?')}</h1>
      <p>${T('Yüksek sesle söyleme! Bilirlerse sen de bilen de puan alır.', 'Don’t say it! If they guess it, you both get points.')}</p>
      <div class="kelimeler">${secenek.map((q, i) => `<button id="k${i}" class="${q.puan > 2 ? 'cesur' : ''}"><span>${yazi(q.kelime)}</span><small>${q.puan > 2 ? '🔥 ' : ''}${q.puan} ${T('puan', 'points')}</small></button>`).join('')}</div>`,
    Object.fromEntries(secenek.map((q, i) => ['k' + i, () => cizmeyeBasla(q)])));
  }

  // gelen: uzaktan oynarken çizenin yolladığı { kelime, puan, renk }
  function cizmeyeBasla({ kelime, puan, renk: gelenRenk }) {
    // en yeni kelime sonda; iki kez yazılmaz
    kayit.son = [...kayit.son.filter(k => k !== kelime), kelime].slice(-150); Kayit.sakla();
    const s = M.surpriz(o), sure = M.sure(o);
    // Açık renkler beyaz kâğıtta zor görünür, tek renkte onlar gelmez
    const koyu = RENKLER.filter((q, i) => ![5, 11].includes(i));
    el = { kelime, puan, surpriz: s, sure, gecen: 0, plan: M.harfPlani(buyuk(kelime), sure), cizgiler: [], bak: false, genis: 300,
      renk: gelenRenk ?? (s === 'renk' ? koyu[Math.floor(Math.random() * koyu.length)][0] : null), sihir: s === 'sihir' ? [3, 8, 6, 4, 9, 7, 10].map(i => RENKLER[i]) : null, secilen: [], yanlis: 0,
      kutu: bilen_() ? M.kutular(buyuk(kelime), T('ABCDEFGHIİKLMNOPRSTUYZ', 'ABCDEFGHIKLMNOPRSTUWY')) : [] };
    if (uzak && !bilen_()) Uzak.gonder({ t: 'ciz', sira: o.sira, kelime, puan, renk: el.renk });
    renk = 0; kalin = 1; silgi = false; canli = null; parmak = null;
    $('kural').hidden = !s; if (s) $('kural').textContent = SURPRIZ[s][0];
    $('harfler').dataset.html = '';
    Pano.kapat(); goster(true); devam();
  }
  function devam() { Pano.kapat(); durum = 'ciziyor'; sonSaat = performance.now(); kirli = true; }
  function dur() { if (bilen_()) { durum = 'durdu'; return; } cizgiBitir(); bak(false); durum = 'durdu'; }

  setInterval(() => {
    if (durum !== 'ciziyor') return;
    const simdi = performance.now(), onceki = el.gecen;
    el.gecen += Math.min(1.5, (simdi - sonSaat) / 1000); sonSaat = simdi;
    if (el.plan.some(p => p.an > onceki && p.an <= el.gecen)) { Ses.cal('can'); if (bilen_()) { el.secilen = []; kutulariYaz(); } }
    canliYolla();
    harfleriYaz(); sureYaz();
    if (bilen_()) { el.gecen = Math.min(el.gecen, el.sure); return; }        // süreyi çizen cihaz bitirir
    if (el.gecen >= el.sure && uzak) { uzakSonuc(-1, false); return; }
    if (el.gecen >= el.sure) { dur(); Ses.cal('dusme'); kimBildi(true); }
  }, 100);

  function kimBildi(sureBitti) {
    const digerleri = o.oyuncular.map((q, i) => i).filter(i => i !== M.cizen(o));
    Pano.ac(`<h1>${sureBitti ? T('⏰ Süre bitti!', '⏰ Time is up!') : T('🎉 Kim bildi?', '🎉 Who got it?')}</h1>
      ${sureBitti ? `<p>${T('Son anda bilen oldu mu?', 'Did somebody get it at the last second?')}</p>` : ''}
      <div class="oyuncu">${digerleri.map(i => `<button class="dugme" id="b${i}">${ad(i)}</button>`).join('')}</div>
      <div class="dugmeler"><button class="dugme sade" id="yok">${T('Kimse bilemedi', 'Nobody')}</button>${sureBitti ? '' : `<button class="dugme sade" id="don">${T('Çizmeye dön', 'Keep drawing')}</button>`}</div>`,
    { yok: () => sonuc(-1), ...(sureBitti ? {} : { don: devam }), ...Object.fromEntries(digerleri.map(i => ['b' + i, () => sonuc(i)])) });
  }

  const puanTablosu = () => (o.takim
    ? `<p><b>${T('Takım puanı', 'Team points')}: ${M.takimPuan(o)}</b></p>`
    : `<table class="skor">${M.siralama(o).map(q => `<tr><td>${['🥇', '🥈', '🥉'][q.yer - 1] || q.yer + '.'}</td><td>${q.ad}</td><td>${q.puan}</td></tr>`).join('')}</table>`);

  function sonuc(bilen, hizli) {
    const cizen = M.cizen(o), h = hizli ?? M.hizli(el.plan, el.gecen), no = o.resimler.length;
    const kazanc = M.sonucla(o, { bilen, puan: el.puan, hizli: h, kelime: el.kelime, cizgiler: el.cizgiler });
    Ses.cal(bilen < 0 ? 'yanlis' : 'kazanma');
    goster(false); durum = 'bekle';
    const son = M.bitti(o);
    Pano.ac(`<p>${T('Kelime', 'The word')}:</p><h1>${buyuk(el.kelime)}</h1><canvas class="resim" data-resim="${no}"></canvas>
      <p>${bilen < 0 ? T('Bu sefer kimse bilemedi. Olsun, resim yine de güzel! 🖼️', 'Nobody got it this time. The picture is still great! 🖼️')
        : o.takim ? T(`Harika takım! <b>+${kazanc} puan</b>`, `Great team! <b>+${kazanc} points</b>`)
          : T(`${ad(cizen)} ve ${ad(bilen)}: <b>+${kazanc} puan</b>`, `${ad(cizen)} and ${ad(bilen)}: <b>+${kazanc} points</b>`)}${bilen >= 0 && h ? T('<br>⚡ Harf açılmadan bildiniz, +1 içinde!', '<br>⚡ No letters needed: +1 extra!') : ''}</p>
      ${puanTablosu()}
      <div class="dugmeler"><button class="dugme" id="d1">${son ? T('Kim kazandı?', 'Who won?') : T('Sıradaki', 'Next')}</button>${uzak ? cikDugme() : ''}</div>${uzak ? Uzak.tepkiler() : ''}`, { d1: uzak ? () => { Uzak.gonder({ t: 'ileri', sira: o.sira }); ileri(); } : son ? bitis : tabletiVer, ...(uzak && { cik: Uzak.cik }) });
    if (uzak) uzak.sonuc = true;
    if (son && o.takim) $('d1').textContent = T('Sonuca bak', 'See the result');
    resimleriCiz();
  }

  function bitis() {
    Ses.cal('guc');
    Kayit.veri.yildiz += 3;
    let ust;
    if (o.takim) {
      const p = M.takimPuan(o), y = M.takimYildiz(o), eski = kayit.rekor[o.tur] || 0;
      if (p > eski && !uzak) kayit.rekor[o.tur] = p;
      ust = `<h1>${T('Süper takım!', 'Super team!')}</h1><div class="buyukYildiz">${[1, 2, 3].map(i => (i <= y ? '⭐' : '<i>⭐</i>')).join('')}</div>
        <p><b>${p} ${T('puan', 'points')}</b>${eski && p > eski ? T(' · Yeni rekor! 🎉', ' · New record! 🎉') : eski ? T(` · Rekorunuz: ${eski}`, ` · Your record: ${eski}`) : ''}</p>`;
    } else {
      const s = M.siralama(o), ilk = s.filter(q => q.yer === 1 && q.puan > 0);
      for (const q of ilk) kayit.zafer = { ...kayit.zafer, [q.ad]: (Object.hasOwn(kayit.zafer, q.ad) ? kayit.zafer[q.ad] : 0) + 1 };
      const adlar = ilk.map(q => q.ad).join(T(' ve ', ' and '));
      ust = `<h1>${ilk.length ? `🏆 ${adlar} ${T(ilk.length > 1 ? 'berabere kazandı!' : 'kazandı!', ilk.length > 1 ? 'win together!' : 'wins!')}` : T('Herkes ressam oldu!', 'Everybody is an artist!')}</h1>
        ${ilk.length === 1 && kayit.zafer[ilk[0].ad] > 1 ? `<p>${T(`Bu oyunu ${kayit.zafer[ilk[0].ad]}. kez kazandı.`, `Games won: ${kayit.zafer[ilk[0].ad]}`)}</p>` : ''}${puanTablosu()}`;
    }
    Kayit.sakla();
    Pano.ac(`${ust}<p>${T('Ana ekrana 3 yıldız eklendi ⭐', 'You got 3 stars ⭐')}</p>
      <h2 style="margin-top:20px">${T('🖼️ Bugünün sergisi', '🖼️ Today’s gallery')}</h2>
      <div class="galeri">${o.resimler.map((q, i) => `<figure><canvas class="resim" data-resim="${i}"></canvas>${yazi(q.kelime)}<br><small>${ad(q.cizen)}</small></figure>`).join('')}</div>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Bir daha!', 'Play again!')}</button><button class="dugme sade" id="d2">${T('Oyuncular', 'Players')}</button><a class="dugme sade" href="index.html">${T('Ana ekran', 'Home')}</a></div>`, { d1: uzak ? () => { if (uzak.ben) { Uzak.gonder({ t: 'tekrar' }); $('d1').disabled = true; } else uzakTur(); } : basla, d2: uzak ? Uzak.cik : kurulum });
    if (uzak) $('d2').textContent = T('🚪 Çık', '🚪 Leave');
    resimleriCiz();
  }

  function duraklat() {
    if (durum !== 'ciziyor') return;
    if (uzak) { if (!bilen_()) cizgiBitir(); Uzak.gonder({ t: 'mola' }); }
    mola();
  }
  function mola() {
    dur();
    Pano.ac(`<h1>${T('Mola!', 'Break!')}</h1><p>${T('Süre durdu.', 'The clock has stopped.')}</p>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Devam', 'Go on')}</button><button class="dugme sade" id="d3"></button><button class="dugme sade" id="d2">${T('Oyunu bitir', 'End game')}</button></div>${uzak ? Uzak.tepkiler() : ''}`, { d1: () => { if (uzak) Uzak.gonder({ t: 'devam', gecen: el.gecen }); devam(); }, d2: uzak ? Uzak.cik : kurulum });
    Pano.muzikDugmesi('d3');
  }
  $('duraklat').onclick = duraklat;
  $('bildi').onclick = () => { if (durum === 'ciziyor' && uzak) uzakSonuc(1 - uzak.ben); else if (durum === 'ciziyor') { dur(); kimBildi(false); } };
  $('sesDugme').onclick = () => { Ses.baslat(); Ses.degistir(); $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇'; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });

  // ---------- Uzaktan ----------
  const cikDugme = () => `<button class="dugme sade" id="cik">${T('🚪 Çık', '🚪 Leave')}</button>`;
  function uzaktan() {
    Uzak.ac({
      oyun: 'ciz', basla(ben) { uzak = { ben, sonuc: false }; if (ben) bekle(); else uzakTur(); }, mesaj: uzakMesaj,
      koptu() { if (durum === 'ciziyor') mola(); }, geldi() {},
      bitti() { uzak = null; kurulum(); },
    });
  }
  function bekle() {
    o = el = null; durum = 'bekle'; goster(false);
    Pano.ac(`<h1>${T('🎉 Buluştunuz!', '🎉 You are together!')}</h1><p>⏳ ${T('Arkadaşın oyunu kuruyor…', 'Your friend is starting the game…')}</p>${Uzak.tepkiler()}<div class="dugmeler">${cikDugme()}</div>`, { cik: Uzak.cik });
  }
  // Kuran kişi yalnızca uzunluğu seçer
  function uzakTur() {
    o = el = null; durum = 'bekle'; goster(false); Uzak.gonder({ t: 'bekle' });
    Pano.ac(`<h1>${T('🎉 Buluştunuz!', '🎉 You are together!')}</h1><p>${T('Sırayla çizip birbirinizin resmini bulacaksınız. Ne kadar sürsün?', 'Take turns to draw and guess. How long?')}</p>
      <div class="dugmeler alta">${[[2, T('Kısa', 'Short')], [3, T('Orta', 'Medium')], [4, T('Uzun', 'Long')]].map(([n, y]) => `<button class="dugme ${n === 2 ? '' : 'sade'}" id="t${n}">${y}</button>`).join('')}${cikDugme()}</div>`,
    { cik: Uzak.cik, ...Object.fromEntries([2, 3, 4].map(n => ['t' + n, () => { Ses.baslat(); const y = M.yeni([{}, {}], n); Uzak.gonder({ t: 'kur', tur: n, surprizler: y.surprizler }); uzakKur(n, y.surprizler); }])) });
  }
  function uzakKur(tur, surprizler) {
    const adlar = uzak.ben ? [T('Arkadaşın', 'Your friend'), T('Sen', 'You')] : [T('Sen', 'You'), T('Arkadaşın', 'Your friend')];
    o = { ...M.yeni(adlar.map(a => ({ ad: a, zor: false })), tur), surprizler }; tabletiVer();
  }
  // Çizen cihaz karar verir, ikisi aynı sonucu gösterir
  function uzakSonuc(bilen, h = M.hizli(el.plan, el.gecen)) { dur(); Uzak.gonder({ t: 'son', sira: o.sira, bilen, h }); sonuc(bilen, h); }
  function ileri() { if (!uzak.sonuc) return; uzak.sonuc = false; if (M.bitti(o)) bitis(); else tabletiVer(); }
  function kutulariYaz() {
    const acik = M.harfler(buyuk(el.kelime), el.plan, el.gecen).filter(h => h !== '_' && h !== ' ');
    // Açılan harflerin kutusu kullanılmış sayılır
    const bitik = new Set(el.secilen);
    for (const h of acik) { const i = el.kutu.findIndex((k, n) => k === h && !bitik.has(n)); if (i >= 0) bitik.add(i); }
    $('tahmin').innerHTML = `<p id="tahminNot" role="status">${el.yanlis ? T('❌ Olmadı, bir daha dene!', '❌ Not that one. Try again!') : T('Harflere dokun, kelimeyi bul!', 'Tap the letters and find the word!')}</p>
      <div id="kutu">${el.kutu.map((h, i) => `<button data-h="${i}" ${bitik.has(i) ? 'disabled' : ''}>${h}</button>`).join('')}</div><button id="harfSil" ${el.secilen.length ? '' : 'disabled'}>${T('⌫ Sil', '⌫ Delete')}</button>`;
  }
  $('tahmin').onclick = e => {
    const b = e.target.closest('button'); if (!b || durum !== 'ciziyor') return;
    if (b.id === 'harfSil') el.secilen.pop(); else el.secilen.push(+b.dataset.h);
    el.yanlis = 0; Ses.cal('ziplama');
    const kelime = buyuk(el.kelime), t = M.tahmin(kelime, M.harfler(kelime, el.plan, el.gecen), el.secilen.map(i => el.kutu[i]));
    if (t.dogru) { durum = 'durdu'; Uzak.gonder({ t: 'bildi', sira: o.sira, h: M.hizli(el.plan, el.gecen) }); }
    else if (t.tam) { el.yanlis = 1; el.secilen = []; Ses.cal('yanlis'); Uzak.gonder({ t: 'yanlis' }); }
    harfleriYaz(); kutulariYaz();
  };
  const sayi = (v, a, b) => typeof v === 'number' && v >= a && v <= b, renkMi = r => typeof r === 'string' && /^#[0-9a-f]{6}$/.test(r);
  function uzakMesaj(m) {
    if (!uzak) return;
    if (m.t === 'bekle' && uzak.ben) bekle();
    if (m.t === 'tekrar' && !uzak.ben) uzakTur();
    if (m.t === 'kur' && uzak.ben && [2, 3, 4].includes(m.tur) && Array.isArray(m.surprizler) && m.surprizler.every(q => q === null || Object.hasOwn(SURPRIZ, q))) uzakKur(m.tur, m.surprizler);
    if (!o) return;
    if (m.t === 'ileri' && m.sira === o.sira) ileri();
    if (m.t === 'mola' && durum === 'ciziyor') mola();
    if (m.t === 'devam' && durum === 'durdu' && el) { if (bilen_() && sayi(m.gecen, 0, el.sure)) el.gecen = m.gecen; devam(); }
    if (!bilen_()) {
      if (m.sira === o.sira && m.t === 'bildi' && el && !uzak.sonuc) uzakSonuc(1 - uzak.ben, !!m.h);
      if (m.t === 'yanlis' && durum === 'ciziyor') { const d = $('harfler'); d.classList.add('olmadi'); setTimeout(() => d.classList.remove('olmadi'), 500); Ses.cal('yanlis'); }
      return;
    }
    if (m.t === 'ciz' && m.sira === o.sira && Object.values(HAVUZ).flat().includes(m.kelime) && (m.renk === null || renkMi(m.renk))) { cizmeyeBasla({ kelime: m.kelime, puan: m.puan === 3 ? 3 : 2, renk: m.renk }); return; }
    if (!el || uzak.sonuc) return;
    if (m.t === 'c' && Array.isArray(m.n) && m.n.length % 2 === 0 && m.n.every(v => sayi(v, 0, 1)) && renkMi(m.renk) && sayi(m.kalin, 0.001, 0.2)) {
      if (m.bas) canli = { renk: m.renk, kalin: m.kalin, n: [...m.n] }; else canli?.n.push(...m.n);
      kirli = true;
    }
    if (m.t === 'cb' && canli) { canli.an = el.gecen; el.cizgiler.push(canli); cizgiCiz(tc, canli, temel.width); canli = null; kirli = true; }
    if (m.t === 'geri') { el.cizgiler.pop(); temeliYenile(); }
    if (m.t === 'sil') hepsiniSil();
    if (m.t === 'son' && m.sira === o.sira) { canli = null; sonuc(m.bilen === uzak.ben ? uzak.ben : -1, !!m.h); }
  }

  kurulum();
  if (Uzak.cagri()) uzaktan();
  requestAnimationFrame(kare);
})();
