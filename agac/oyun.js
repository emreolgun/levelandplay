// Ağaç Süsleme'nin ekranı: görevler ve serbest tasarım.
// Kurallar motor.js, ağaçlar bolumler.js, çizim cizim.js içinde.
(() => {
  const M = AgacMotor, C = AgacCizim, BOLUMLER = AGAC_BOLUMLER, ad = Kayit.ad;
  const $ = id => document.getElementById(id);
  const tuval = $('tuval'), c = tuval.getContext('2d');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kayit = Kayit.veri.agac = { acik: 1, yildiz: {}, album: [], ...Kayit.veri.agac };
  const SKOR_NO = 40;                     // skor tablosunda bu oyunun bölümleri 41'den başlar
  const IPUCU = { hak: 3, puan: 100 };
  const ALBUM = 6;                        // en fazla kaç tasarım saklanır
  const DAL_ARA = 84, SUS_R = 30;
  const AD_EN = ['The Baker’s Tree', 'The School Tree', 'The Candy Tree', 'The Frozen Tree', 'The Tree of Lights', 'The Bell Tree', 'The Mirror Tree', 'Angry Toys', 'After the Storm', 'The Giant Tree'];
  const bolumAd = n => T(BOLUMLER[n - 1].ad, AD_EN[n - 1]);
  const BUTUN_SUSLER = ['t', 'z', 's'].flatMap(t => ['k', 'm', 's', 'p'].map(r => t + r));

  let mod = 'gorev';                      // 'gorev' | 'serbest'
  let no = 1, b, asili, duzeltme = 0, ipucuSayisi = 0, parlayan = null;
  let tasarim = { renk: 'yesil', tepe: 'yildiz', susler: [] }, gecmis = [], albumNo = -1;
  let secili = null, oynaniyor = false, sonra = null, saat = 0;
  let tasinan = null;                     // parmakla taşınan süs: { kod, x, y, id, oynadi }
  let parcalar = [], yazilar = [], yer = { x: 0, y: 0, o: 1 };

  const YENI = [
    [T('👆 Soldan bir süs seç, sonra ağaçta bir dala dokun. Süsü sürükleyebilirsin de.', '👆 Toys are balls, bells and candies. Pick one, then tap the tree.'), T('✅ Bütün dallar dolunca ve dileklerin hepsi olunca ağaç tamam!', '✅ Fill the tree and make all the wishes come true!'), T('↩️ Asılı süse dokunursan kutuya döner. Az düzeltirsen daha çok yıldız alırsın.', '↩️ Tap a toy on the tree to take it back. Change less, get more stars!'), T(`💡 İpucu cevabı söylemez, yol gösterir. ${IPUCU.hak} hakkın var, her biri ${IPUCU.puan} puan.`, `💡 Need help? Press Hint. You have ${IPUCU.hak} hints. One hint costs ${IPUCU.puan} points.`)],
    [T('🪞 Ortadan bir ayna geçiyor gibi düşün: soldaki süsün aynısı sağda da olmalı.', '🪞 Think of a mirror. The left side and the right side look the same.'), T('🎁 Kutuda fazladan süs olabilir, hepsini asman gerekmez.', '🎁 There are extra toys in the box. You don’t need all of them.')],
    [T('🍬 “Yanında” demek, aynı sırada hemen sağında ya da solunda demek.', '🍬 “Next to” means on the left or on the right, in the same row.')],
    [T(`🧊 ${ad('yeti')} hapşırınca bazı süsler dala dondu. Onlar çıkmaz ama dileklerde sayılır!`, `🧊 When ${ad('yeti')} sneezed, some toys turned to ice! You can’t move them, but they count.`)],
    [T('💡 Işık ipi süsleri birbirine bağlar. Bağlı olanlara iyi bak: çapraz da olabilir!', '💡 The light line goes from toy to toy. Follow it with your finger!')],
    [T('⬆️ “Daha yukarıda” demek, daha üst bir sırada demek. Aynı sıra olmaz!', '⬆️ “Higher” means in a row above.')],
    [T('🪞 Hem ayna hem ışık ipi var. Ortadan başlamayı dene.', '🪞 A mirror and a light line! Start in the middle.')],
    [T('😤 Toplarla şekerler küsmüş, yan yana durmak istemiyorlar.', '😤 The balls and candies are angry. They don’t want to be neighbors.')],
    [T(`🌪️ ${ad('yeti')} bu sefer çok hapşırdı, üç süs birden dondu!`, `🌪️ ${ad('yeti')} sneezed a lot! Now three toys are ice.`)],
    [T('🎄 Köyün en büyük ağacı! Herkes seni izliyor.', '🎄 The biggest tree in the village! Everyone is watching.')],
  ];

  // ---------- Panolar ----------
  function pano(html, dugmeler) {
    Pano.ac(html, dugmeler);
    oynaniyor = false; tasinan = null;
  }
  function oyunEkrani(acik) {
    $('gosterge').hidden = $('sol').hidden = !acik;
    $('dilekler').hidden = !acik || mod !== 'gorev';
  }
  const skorTablosu = () => { oyunEkrani(false); Pano.skorTablosu(menu); };
  const isimSor = () => { oyunEkrani(false); Pano.isimSor(menu); };

  function menu() {
    if (!Kayit.oyuncu()) { isimSor(); return; }
    oyunEkrani(false);
    const dugmeler = { oyuncu: isimSor, skor: skorTablosu, serbest: serbestMenu };
    const kutular = BOLUMLER.map((q, i) => {
      const n = i + 1, acik = n <= kayit.acik;
      if (acik) dugmeler['b' + n] = () => tanit(n);
      return `<button id="b${n}" ${acik ? '' : 'disabled'} class="${n === kayit.acik && !kayit.yildiz[n] ? 'siradaki' : ''}" aria-label="${n}. ${bolumAd(n)}${acik ? '' : T(', kilitli', ', locked')}">${n}<small>${acik ? '⭐'.repeat(kayit.yildiz[n] || 0) : '🔒'}</small></button>`;
    }).join('');
    pano(`<h1>${T(`Ağaç Süsleme`, `Decorate the Tree`)}</h1>
      <p>${T(`Uykucu ${ad('yeti')} öyle bir hapşırdı ki köydeki ağaçların bütün süsleri uçtu! Her komşunun bir dileği var. Ağaçları yeniden süsle.`, `Sleepy ${ad('yeti')} sneezed and all the toys flew off the trees! Everyone in the village has a wish. Can you help?`)}</p>
      <div class="oyuncu"><button class="dugme sade" id="oyuncu">✏️ ${Kayit.oyuncu()}</button>
      <button class="dugme sade" id="skor">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button></div>
      <div class="kutular">${kutular}</div>
      <div class="dugmeler"><button class="dugme" id="serbest">${T(`🎨 Kendi ağacın`, `🎨 Your own tree`)}</button>
      <a class="dugme sade" href="index.html">${T(`Ana menü`, `Main menu`)}</a></div>`, dugmeler);
  }

  function tanit(n) {
    Ses.baslat();
    oyunEkrani(false);
    const q = M.kur(BOLUMLER[n - 1]);
    pano(`<h1>${n}. ${bolumAd(n)}</h1>
      <p><b>${T(`${q.dilekler.length} dilek, ${q.dallar.length - Object.keys(q.donuk).length} boş dal var.`, `${q.dilekler.length} wishes, ${q.dallar.length - Object.keys(q.donuk).length} empty places.`)}</b></p>
      <ul class="yeni">${YENI[n - 1].map(y => `<li>${y}</li>`).join('')}</ul>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Hadi!`, `Let’s go!`)}</button>
      <button class="dugme sade" id="d2">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: () => basla(n), d2: menu });
  }

  function basla(n) {
    Ses.baslat();
    mod = 'gorev'; no = n;
    b = M.kur(BOLUMLER[n - 1]);
    asili = M.bos(b);
    duzeltme = ipucuSayisi = 0;
    temizEkran();
    kutuKur(Object.keys(b.kutu), false, [['ipucu', '', ipucu], ['bastan', T('🔄 Baştan', '🔄 Restart'), bastan]]);
    oyunEkrani(true);
    devam();
  }

  function temizEkran() { secili = parlayan = tasinan = sonra = null; parcalar = []; yazilar = []; }

  function bastan() {
    duzeltme += asili.filter((s, i) => s && !b.donuk[i]).length;
    asili = M.bos(b);
    parlayan = null;
    Ses.cal('yana');
    gosterge();
  }

  function devam() { Pano.kapat(); oynaniyor = true; gosterge(); }

  function duraklat() {
    if (!oynaniyor || sonra) return;
    const serbest = mod === 'serbest';
    pano(`<h1>${T(`Mola!`, `Break time!`)}</h1><p>${T(`${ad('paytak')} süsleri bekliyor.`, `${ad('paytak')} is waiting for you.`)}</p>
      <p><button class="dugme sade" id="d3"></button></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Devam et`, `Continue`)}</button>
      <button class="dugme sade" id="d2">${serbest ? T('Ağaçlarım', 'My trees') : T('Bölümler', 'Levels')}</button></div>`, { d1: devam, d2: serbest ? serbestMenu : menu });
    Pano.muzikDugmesi('d3');
  }

  function kazandi() {
    const son = no === BOLUMLER.length, yildiz = duzeltme <= 3 ? 3 : duzeltme <= 10 ? 2 : 1;
    const puan = Math.max(100, 500 + no * 50 - duzeltme * 10 - ipucuSayisi * IPUCU.puan);
    const eski = ((Kayit.veri.skorlar || {})[Kayit.oyuncu()] || {})[SKOR_NO + no] || 0;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length));
    Kayit.veri.yildiz += yildiz * 5;
    Kayit.sakla();
    Skor.ekle(Kayit.oyuncu(), SKOR_NO + no, puan);
    oyunEkrani(false);
    pano(`<h1>${son ? T('Bütün köy ışıl ışıl!', 'The whole village is sparkling!') : T('Ağaç tamam!', 'The tree is done!')}</h1>
      <p class="buyukYildiz" aria-label="${T(`${yildiz} yıldız`, `${yildiz} stars`)}">${'⭐'.repeat(yildiz)}<i>${'⭐'.repeat(3 - yildiz)}</i></p>
      ${son ? `<p>${T(`${ad('yeti')} ağaca hayran kaldı: “Bir daha hapşırırken ağzımı kapatacağım!” Herkes çok güldü.`, `${ad('yeti')} said: “What a beautiful tree! Next time I will cover my mouth!” Everyone laughed.`)}</p>` : ''}
      <p>${duzeltme ? `${T(`↩️ ${duzeltme} düzeltme yaptın.`, `↩️ Changes: ${duzeltme}.`)}${duzeltme > 3 ? `<br>${T(`En fazla 3 düzeltmeyle 3 yıldız alırsın.`, `For 3 stars, make only 3 changes.`)}` : ''}` : T('<b>Hiç düzeltmeden bitirdin, muhteşem!</b>', '<b>No changes! Amazing!</b>')}</p>
      <p><b>🏆 ${T(`${puan} puan`, `${puan} points`)}${eski && puan > eski ? T(' – yeni rekorun!', ' – your new record!') : ''}</b>${ipucuSayisi ? `<br>💡 ${T(`${ipucuSayisi} ipucu: -${ipucuSayisi * IPUCU.puan} puan`, `Hints used: ${ipucuSayisi}, -${ipucuSayisi * IPUCU.puan} points`)}` : ''}</p>
      <div class="dugmeler">
      ${son ? '' : `<button class="dugme" id="d1">${T(`Sonraki ağaç`, `Next tree`)}</button>`}
      <button class="dugme sade" id="d2">${T(`Tekrar oyna`, `Play again`)}</button>
      <button class="dugme sade" id="d4">${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</button>
      <button class="dugme sade" id="d3">${T(`Bölümler`, `Levels`)}</button></div>`,
    { ...(son ? {} : { d1: () => tanit(no + 1) }), d2: () => basla(no), d3: menu, d4: skorTablosu });
  }

  // ---------- Serbest tasarım ----------
  const kopya = t => JSON.parse(JSON.stringify(t));

  function serbestMenu() {
    Ses.baslat();
    oyunEkrani(false);
    const dugmeler = { yeni: () => serbestBasla(null, -1), d2: menu };
    kayit.album.forEach((t, i) => { dugmeler['a' + i] = () => albumSec(i); });
    pano(`<h1>${T(`🎨 Kendi ağacın`, `🎨 Your own tree`)}</h1>
      <p>${kayit.album.length ? T('Bir ağacına dokun ya da yenisini yap.', 'Tap one of your trees or make a new one.') : T('Dilek yok, kural yok. Nasıl istersen öyle süsle!', 'No rules here. Make the tree you want!')}</p>
      <div id="album">${kayit.album.map((_, i) => `<button id="a${i}" aria-label="${T(`${i + 1}. ağacım`, `My tree no. ${i + 1}`)}"><canvas width="220" height="270"></canvas></button>`).join('')}</div>
      <div class="dugmeler"><button class="dugme" id="yeni">${T(`Yeni ağaç`, `New tree`)}</button>
      <button class="dugme sade" id="d2">${T(`Görevler`, `Missions`)}</button></div>`, dugmeler);
    kayit.album.forEach((t, i) => resimle($('a' + i).firstChild, t));
  }

  function albumSec(i) {
    pano(`<h1>${T(`${i + 1}. ağacım`, `My tree no. ${i + 1}`)}</h1>
      <p><canvas id="buyuk" width="440" height="540" style="width:min(220px,50vw,38vh);border-radius:16px"></canvas></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Süslemeye devam`, `Keep decorating`)}</button>
      <button class="dugme sade" id="d3">${T(`📷 Fotoğraf`, `📷 Photo`)}</button>
      <button class="dugme sade" id="d4">${T(`🗑️ Sil`, `🗑️ Delete`)}</button>
      <button class="dugme sade" id="d2">${T(`Geri`, `Back`)}</button></div>`, {
      d1: () => serbestBasla(kayit.album[i], i), d2: serbestMenu, d3: () => fotograf(kayit.album[i]),
      // Yanlışlıkla silinmesin: ikinci dokunuşta siler
      d4: () => { if ($('d4').dataset.emin) { kayit.album.splice(i, 1); Kayit.sakla(); serbestMenu(); } else { $('d4').dataset.emin = 1; $('d4').textContent = T('🗑️ Emin misin?', '🗑️ Are you sure?'); } },
    });
    resimle($('buyuk'), kayit.album[i]);
  }

  function resimle(t, tas) {
    const q = t.getContext('2d'), g = q.createLinearGradient(0, 0, 0, t.height);
    g.addColorStop(0, '#14233f'); g.addColorStop(1, '#4a6a9c');
    q.fillStyle = g; q.fillRect(0, 0, t.width, t.height);
    q.fillStyle = '#f4f8ff'; q.beginPath(); q.ellipse(t.width / 2, t.height, t.width * 0.8, t.height * 0.1, 0, 0, 7); q.fill();
    const o = t.height / 710;
    q.save(); q.translate(t.width / 2, 20 * o); q.scale(o, o);
    C.tasarim(q, tas);
    q.restore();
  }

  function fotograf(t) {
    const q = document.createElement('canvas');
    q.width = 880; q.height = 1080;
    resimle(q, t);
    q.toBlob(veri => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(veri); a.download = T('agacim.png', 'my-tree.png');
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }

  function serbestBasla(t, i) {
    mod = 'serbest';
    tasarim = t ? kopya(t) : { renk: 'yesil', tepe: 'yildiz', susler: [] };
    albumNo = i; gecmis = [];
    temizEkran();
    const sirada = (liste, simdiki) => liste[(liste.indexOf(simdiki) + 1) % liste.length];
    const degis = is => () => { gecmis.push(kopya(tasarim)); is(); Ses.cal('yana'); gosterge(); };
    kutuKur(BUTUN_SUSLER, true, [
      ['renk', T('🌲 Renk', '🌲 Color'), degis(() => { tasarim.renk = sirada(Object.keys(C.AGACLAR), tasarim.renk); })],
      ['tepe', T('⭐ Tepe', '⭐ Top'), degis(() => { tasarim.tepe = sirada(C.TEPELER, tasarim.tepe); })],
      ['geri', T('↩️ Geri al', '↩️ Undo'), () => { if (gecmis.length) { tasarim = gecmis.pop(); Ses.cal('yana'); gosterge(); } }],
      ['temizle', T('🧹 Temizle', '🧹 Clear'), degis(() => { tasarim.susler = []; })],
      ['foto', T('📷 Fotoğraf', '📷 Photo'), () => fotograf(tasarim)],
      ['sakla', T('💾 Sakla', '💾 Save'), sakla],
    ]);
    oyunEkrani(true);
    devam();
  }

  function sakla() {
    if (albumNo < 0 && kayit.album.length >= ALBUM) { yaz(T('Albüm dolu! Önce bir ağacını sil.', 'Your album is full! Delete a tree first.'), '#ffb4a8'); Ses.cal('yanlis'); return; }
    if (albumNo < 0) albumNo = kayit.album.length;
    kayit.album[albumNo] = kopya(tasarim);
    Kayit.sakla();
    yaz(T('Ağacın saklandı!', 'Your tree is saved!'));
    Ses.cal('kazanma');
    sac(0, 250, 40);
  }

  // ---------- Süs kutusu ve gösterge ----------
  function kutuKur(susler, uclu, isler) {
    $('susler').innerHTML = '';
    for (const kod of susler) {
      const d = document.createElement('button'), t = document.createElement('canvas');
      t.width = t.height = 140;
      C.sus(t.getContext('2d'), kod, 70, 74, 52);
      d.dataset.kod = kod;
      d.setAttribute('aria-label', M.isim(kod, 0, Dil.kod));
      d.append(t);
      if (mod === 'gorev') d.append(document.createElement('span'));
      d.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (!oynaniyor || sonra || (mod === 'gorev' && M.kalan(b, asili)[kod] < 1)) return;
        // Dokunmatikte parmak düğmeye kilitlenmesin, ağacın üstüne kadar izlenebilsin
        if (d.hasPointerCapture?.(e.pointerId)) d.releasePointerCapture(e.pointerId);
        secili = secili === kod ? null : kod;
        tasinan = { kod, id: e.pointerId, bx: e.clientX, by: e.clientY, x: e.clientX, y: e.clientY, oynadi: false };
        Ses.cal('dur');
        gosterge();
      });
      d.addEventListener('click', e => { if (e.detail === 0 && oynaniyor) { secili = kod; gosterge(); } });
      $('susler').append(d);
    }
    $('isler').className = uclu ? 'uclu' : '';
    $('isler').innerHTML = '';
    for (const [id, yazi, is] of isler) {
      const d = document.createElement('button');
      d.id = id; d.textContent = yazi;
      d.onclick = () => { if (oynaniyor && !sonra) is(); };
      $('isler').append(d);
    }
  }

  const DURUM = { tamam: '✅', bozuk: '❌', bekliyor: '⬜' };
  function gosterge() {
    $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇';
    if (mod === 'serbest') {
      $('baslik').textContent = T('🎨 Kendi ağacın', '🎨 Your own tree');
      if ($('geri')) $('geri').disabled = !gecmis.length;
    } else {
      const k = M.kalan(b, asili);
      if (secili && k[secili] < 1) secili = null;
      $('baslik').textContent = `🎄 ${asili.filter(Boolean).length}/${asili.length}`;
      for (const d of $('susler').children) {
        d.lastChild.textContent = k[d.dataset.kod];
        d.classList.toggle('bitti', k[d.dataset.kod] < 1);
      }
      $('ipucu').textContent = T(`💡 İpucu ${IPUCU.hak - ipucuSayisi}`, `💡 Hint ${IPUCU.hak - ipucuSayisi}`);
      $('ipucu').disabled = ipucuSayisi >= IPUCU.hak;
      $('dilekler').innerHTML = b.dilekler.map(d => { const q = M.denetle(b, asili, d); return `<li class="${q}"><span>${DURUM[q]}</span><span>${M.metin(b, d, Dil.kod)}</span></li>`; }).join('');
    }
    for (const d of $('susler').children) d.classList.toggle('secili', d.dataset.kod === secili);
  }

  // ---------- Süs asma ----------
  const dalYeri = i => {
    const q = b.dallar[i], n = b.siralar.length;
    return [q.x * DAL_ARA, 190 + q.r * (325 / (n - 1))];
  };
  // ekran noktası -> ağacın ölçüsü
  const agacta = (x, y) => [(x - yer.x) / yer.o, (y - yer.y) / yer.o];
  function dalBul(x, y) {
    let iyi = -1, enYakin = 50;
    b.dallar.forEach((_, i) => { const [dx, dy] = dalYeri(i), u = Math.hypot(dx - x, dy - y); if (u < enYakin) { enYakin = u; iyi = i; } });
    return iyi;
  }

  function as(i, kod) {
    if (b.donuk[i]) { yaz(T('Buz tutmuş, çıkmaz!', 'It is ice. You can’t move it!'), '#bfe6ff'); Ses.cal('yanlis'); return; }
    const eski = asili[i];
    if (eski) duzeltme++;
    asili[i] = eski === kod ? null : kod;
    if (parlayan && parlayan.dal === i) parlayan = null;
    Ses.cal(asili[i] ? (kod[0] === 'z' ? 'can' : 'yildiz') : 'dur');
    if (asili[i]) sac(...dalYeri(i), 8);
    gosterge();
    if (asili.includes(null)) return;
    if (M.bitti(b, asili)) {
      secili = parlayan = null;
      Ses.cal('kazanma');
      for (let k = 0; k < 4; k++) sac((k - 1.5) * 110, 180 + k * 90, 25);
      sonra = { ne: saat + 2.2, is: kazandi };
      gosterge();
    } else { yaz(T('Bazı dilekler olmadı, ❌ olanlara bak!', 'Look at the ❌ and try again!'), '#ffb4a8'); Ses.cal('yanlis'); }
  }

  function ipucu() {
    const q = M.ipucu(b, asili);
    if (!q) return;
    if (!parlayan || parlayan.dal !== q.dal) ipucuSayisi++;
    parlayan = q;
    yaz(`${ad('paytak')}: ${q.sorun ? T('Şu süs işi zorlaştırıyor!', 'Try to move this toy!') : T(`Şuraya ${M.isim(q.f)} yakışır!`, `A ${M.isim(q.f, 0, 'en')} looks great here!`)}`);
    Ses.cal('yavru');
    gosterge();
  }

  // Serbest tasarımda parmağın altındaki süs
  function susBul(x, y) {
    for (let i = tasarim.susler.length - 1; i >= 0; i--) if (Math.hypot(tasarim.susler[i][1] - x, tasarim.susler[i][2] - y) < 30) return i;
    return -1;
  }
  function serbestKoy(kod, x, y) {
    if (!C.icinde(x, y)) return false;
    if (tasarim.susler.length >= 80) { yaz(T('Ağaçta yer kalmadı!', 'The tree is full!'), '#ffb4a8'); return false; }
    tasarim.susler.push([kod, Math.round(x), Math.round(y)]);
    Ses.cal(kod[0] === 'z' ? 'can' : 'yildiz');
    sac(x, y, 6);
    return true;
  }

  tuval.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!oynaniyor || sonra || tasinan) return;
    const [x, y] = agacta(e.clientX, e.clientY);
    if (mod === 'gorev') {
      const i = dalBul(x, y);
      if (i < 0) return;
      if (secili) as(i, secili);
      else if (asili[i]) as(i, asili[i]);
      else yaz(T('Önce kutudan bir süs seç!', 'Pick a toy from the box first!'));
      return;
    }
    const i = susBul(x, y);
    if (i >= 0) { // asılı süsü tut ve taşı
      gecmis.push(kopya(tasarim));
      const [[kod]] = tasarim.susler.splice(i, 1);
      tasinan = { kod, id: e.pointerId, bx: e.clientX, by: e.clientY, x: e.clientX, y: e.clientY, oynadi: true, agactan: true };
    } else if (secili) {
      gecmis.push(kopya(tasarim));
      if (!serbestKoy(secili, x, y)) gecmis.pop();
    } else yaz(T('Önce bir süs seç!', 'Pick a toy first!'));
    gosterge();
  });
  addEventListener('pointermove', e => {
    if (!tasinan || tasinan.id !== e.pointerId) return;
    tasinan.x = e.clientX; tasinan.y = e.clientY;
    if (Math.hypot(e.clientX - tasinan.bx, e.clientY - tasinan.by) > 14) { tasinan.oynadi = true; secili = tasinan.agactan ? secili : tasinan.kod; }
  });
  function birak(e, iptal) {
    if (!tasinan || tasinan.id !== e.pointerId) return;
    const t = tasinan;
    tasinan = null;
    if (!oynaniyor || !t.oynadi) return;
    const [x, y] = agacta(t.x, t.y);
    if (mod === 'gorev') {
      const i = iptal ? -1 : dalBul(x, y);
      if (i >= 0 && asili[i] !== t.kod) as(i, t.kod);
      secili = null;
    } else if (iptal) tasarim = gecmis.pop() || tasarim;
    else {
      if (!t.agactan) gecmis.push(kopya(tasarim));
      const kondu = serbestKoy(t.kod, x, y);
      if (!kondu) { if (t.agactan) Ses.cal('dur'); else gecmis.pop(); } // ağacın dışına bırakılan süs kutuya döner
      if (!t.agactan) secili = null;
    }
    gosterge();
  }
  addEventListener('pointerup', e => birak(e, false));
  addEventListener('pointercancel', e => birak(e, true));
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.code === 'Escape') duraklat(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  $('duraklat').onclick = duraklat;
  $('sesDugme').onclick = () => { Ses.baslat(); Ses.degistir(); gosterge(); };

  // ---------- Çizim ----------
  const KONFETI = ['#ffd166', '#e2343f', '#3a86ff', '#9b5de5', '#fff'];
  function sac(x, y, adet) {
    for (let i = 0; i < adet; i++) {
      const a = Math.random() * Math.PI * 2, h = 60 + Math.random() * 190;
      parcalar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 70, omur: 0.8, renk: KONFETI[i % 5] });
    }
  }
  function yaz(metin, renk = '#ffe9a8') { yazilar = [{ metin, renk, omur: 2.2 }]; }

  const kar = Array.from({ length: 50 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2.2]);

  // Ağaca kalan alan
  function alan(en, boy) {
    const s = $('sol').getBoundingClientRect(), d = $('dilekler').getBoundingClientRect(), g = $('gosterge').getBoundingClientRect();
    if (!s.width) return [0, 10, en, boy - 20];
    if (boy > en) { const ust = (d.height ? d.bottom : g.bottom) + 8; return [8, ust, en - 16, s.top - ust - 8]; }
    return [s.right + 8, 12, (d.width ? d.left : en) - s.right - 16, boy - 20];
  }

  function gorevAgaci() {
    C.agac(c, 'yesil');
    const bitti = !!sonra, ipli = b.dilekler.some(d => d.yer === 'bag');
    if (ipli) {
      for (const [p, q] of b.bag) {
        const [x1, y1] = dalYeri(p), [x2, y2] = dalYeri(q), sark = y1 === y2 ? 16 : 0;
        c.strokeStyle = '#ffe08a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sark * 2, x2, y2); c.stroke();
        c.fillStyle = bitti && Math.sin(saat * 9 + p + q) > 0 ? '#fff' : '#ffb52e';
        c.beginPath(); c.arc((x1 + x2) / 2, (y1 + y2) / 2 + sark, 6, 0, 7); c.fill();
      }
    }
    if (b.dilekler.some(d => d.t === 'simetri')) {
      c.setLineDash([4, 12]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, 90); c.lineTo(0, 565); c.stroke(); c.setLineDash([]);
    }
    asili.forEach((s, i) => {
      const [x, y] = dalYeri(i);
      if (!s) {
        c.fillStyle = 'rgba(10,30,30,.4)'; c.strokeStyle = secili || tasinan ? '#ffd166' : 'rgba(255,255,255,.8)'; c.lineWidth = 3;
        c.setLineDash([7, 6]); c.beginPath(); c.arc(x, y, 25 + (secili && !sakin ? Math.sin(saat * 5) * 2 : 0), 0, 7); c.fill(); c.stroke(); c.setLineDash([]);
        return;
      }
      if (b.donuk[i]) { c.fillStyle = 'rgba(160,215,250,.75)'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 35, y - 40, 70, 74, 14); c.fill(); c.stroke(); }
      const hop = bitti && !sakin ? Math.sin(saat * 9 + i) * 3 : 0;
      C.sus(c, s, x, y + hop, SUS_R);
      if (b.donuk[i]) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 27, y - 14); c.lineTo(x - 27, y - 32); c.lineTo(x - 12, y - 32); c.stroke(); }
    });
    if (parlayan) {
      const [x, y] = dalYeri(parlayan.dal);
      const r = 41 + (sakin ? 0 : Math.sin(saat * 5) * 3);
      c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 11; c.strokeStyle = '#1a2744'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffd166'; c.stroke();
    }
    C.tepe(c, 'yildiz', bitti, saat);
  }

  function ciz() {
    const en = tuval.clientWidth, boy = tuval.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(en * d), ph = Math.round(boy * d);
    if (tuval.width !== pw || tuval.height !== ph) { tuval.width = pw; tuval.height = ph; }
    c.setTransform(d, 0, 0, d, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, boy);
    g.addColorStop(0, '#14233f'); g.addColorStop(1, '#4a6a9c');
    c.fillStyle = g; c.fillRect(0, 0, en, boy);
    const [ax, ay, aw, ah] = alan(en, boy), o = Math.min(aw / 510, ah / 670);
    yer = { x: ax + aw / 2, y: ay + (ah - 670 * o) / 2, o };
    const taban = yer.y + 625 * o;
    c.fillStyle = '#f4f8ff'; c.beginPath(); c.ellipse(yer.x, taban + 400, en * 1.1, 400, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (const [x, y, r] of kar) {
      const z = sakin ? 0 : saat;
      c.beginPath(); c.arc(((x + Math.sin(z * 0.5 + y * 9) * 0.01 + 1) % 1) * en, ((y + z * 0.03 * r) % 1) * boy, r, 0, 7); c.fill();
    }
    c.save(); c.translate(yer.x, yer.y); c.scale(o, o);
    if (mod === 'gorev') gorevAgaci(); else C.tasarim(c, tasarim, saat);
    const hop = sonra && !sakin ? Math.abs(Math.sin(saat * 8)) * 22 : 0;
    Karakterler.karamel(c, -175, 656 - hop, 0.85, { hava: hop > 5 });
    Karakterler.paytak(c, 170, 656 - hop * 0.8, 0.95, { kanat: sonra ? Math.sin(saat * 15) * 0.8 : Math.sin(saat * 2) * 0.1 });
    for (const p of parcalar) { c.globalAlpha = Math.max(0, Math.min(1, p.omur * 2)); c.fillStyle = p.renk; c.beginPath(); c.arc(p.x, p.y, 5, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    c.restore();

    if (tasinan && tasinan.oynadi) C.sus(c, tasinan.kod, tasinan.x, tasinan.y, 30 * Math.max(o, 0.8));
    // Yazı ağacın alanına sığacak boyda ve ortada
    c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#14233f';
    for (const y of yazilar) {
      c.font = '800 24px ui-rounded, "Segoe UI", sans-serif';
      const k = Math.min(1, (aw - 16) / c.measureText(y.metin).width);
      c.font = `800 ${24 * k}px ui-rounded, "Segoe UI", sans-serif`; c.lineWidth = 7;
      c.globalAlpha = Math.min(1, y.omur * 2);
      const yy = yer.y + 112 * o;
      c.strokeText(y.metin, yer.x, yy); c.fillStyle = y.renk; c.fillText(y.metin, yer.x, yy);
    }
    c.globalAlpha = 1;
  }

  let onceki = 0;
  function dongu(ms) {
    const dt = Math.min(0.05, (ms - onceki) / 1000);
    onceki = ms;
    if (oynaniyor) {
      saat += dt;
      for (const p of parcalar) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 350 * dt; p.omur -= dt; }
      parcalar = parcalar.filter(p => p.omur > 0);
      for (const y of yazilar) y.omur -= dt;
      yazilar = yazilar.filter(y => y.omur > 0);
      if (sonra && saat >= sonra.ne) { const { is } = sonra; sonra = null; is(); }
    }
    ciz();
    requestAnimationFrame(dongu);
  }

  b = M.kur(BOLUMLER[Math.min(kayit.acik, BOLUMLER.length) - 1]);
  asili = M.bos(b);
  menu();
  requestAnimationFrame(dongu);
  // denemeler için: dalın ekrandaki yeri
  window.__agac = { durum: () => ({ b, asili, tasarim, secili, duzeltme, ipucuSayisi, oynaniyor, sonra }), dalEkran: i => { const [x, y] = dalYeri(i); return [yer.x + x * yer.o, yer.y + y * yer.o]; }, yer: () => yer };
})();
