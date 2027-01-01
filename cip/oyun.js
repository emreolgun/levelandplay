// Çip Ekibi: robotlara ses çipi takarak müzik kurma. Kurallar motor.js, sesler sesler.js içinde.
(() => {
  const M = CipMotor, S = CipSes;
  const AILE = {
    davul: { renk: '#ff5f6b', simge: '🥁', ad: T('davul', 'drum') }, bas: { renk: '#ffb52e', simge: '🔊', ad: T('bas', 'bass') }, ezgi: { renk: '#2ee6d0', simge: '🎹', ad: T('ezgi', 'tune') },
    sinyal: { renk: '#9c8bff', simge: '📡', ad: T('sinyal', 'signal') }, ses: { renk: '#ff6fe0', simge: '🎤', ad: T('ses', 'voice') },
  };
  const CIP = [['🥁', 'Güm', 'Boom'], ['👏', 'Şak', 'Clap'], ['✨', 'Zil', 'Hi-hat'], ['🪘', 'Tom', 'Tom'], ['🔊', 'Derin', 'Deep'], ['🦘', 'Zıpzıp', 'Hop'], ['⚙️', 'Motor', 'Motor'], ['🛝', 'Kaydırak', 'Slide'],
    ['🎹', 'Piyano', 'Piano'], ['🎮', 'Piksel', 'Pixel'], ['🪈', 'Flüt', 'Flute'], ['🎸', 'Gitar', 'Guitar'], ['⚡', 'Lazer', 'Laser'], ['🫧', 'Balon', 'Bubble'], ['🌬️', 'Rüzgâr', 'Wind'], ['📡', 'Radar', 'Radar'],
    ['👻', 'Uuu', 'Ooh'], ['😮', 'Aaa', 'Aah'], ['📣', 'Hey!', 'Hey!'], ['🎤', 'Dumda', 'Dum-da'],
    ['🔔', 'Çan', 'Bell'], ['🧂', 'Tuzluk', 'Shaker'], ['🐸', 'Kurbağa', 'Frog'], ['🎺', 'Tuba', 'Tuba'], ['🎻', 'Keman', 'Violin'], ['🦴', 'Kemik', 'Bones'], ['🚨', 'Siren', 'Siren'], ['💿', 'Plak', 'Scratch'], ['🐱', 'Miyav', 'Meow'], ['🤖', 'Bip bop', 'Bip-bop']].map(([simge, tr, en]) => ({ simge, ad: T(tr, en) }));
  const DUNYA = [{ ad: T('Neon Şehir', 'Neon City'), simge: '🌃', renk: ['#14083c', '#ff4fd8', '#2ee6d0'] }, { ad: T('Derin Uzay', 'Deep Space'), simge: '🪐', renk: ['#04142e', '#8f7bff', '#ffe14d'] }, { ad: T('Lav Partisi', 'Lava Party'), simge: '🌋', renk: ['#2a0717', '#ff7a3d', '#ffd02e'] }];
  const GIZLI = [
    { ad: T('Gece Treni', 'Night Train'), ipucu: T('Güm güm kalkar, zili çalar; yolu derin, gitarı yanında.', 'It goes boom, rings its hi-hat, rides deep and brings a guitar.') },
    { ad: T('Orman Şenliği', 'Jungle Party'), ipucu: T('Tom çalar, kaydıraktan kayar, balon patlatır, “dumda” der.', 'It plays the tom, goes down a slide, pops a bubble and says “dum-da”.') },
    { ad: T('Hayalet Gemi', 'Ghost Ship'), ipucu: T('Rüzgârla gider, radarda görünür. Flüt çalan “uuu” diyor.', 'The wind moves it, the radar sees it. A flute plays and someone says “ooh”.') },
    { ad: T('Robot Maçı', 'Robot Match'), ipucu: T('Seyirci alkışlar, “hey!” diye bağırır. Motor çalışır, lazer parlar.', 'Fans clap and shout “hey!”. The motor runs and the laser shines.') },
    { ad: T('Çiftlik Diskosu', 'Farm Disco'), ipucu: T('Çan çalar, kurbağa vıraklar, kedi miyavlar. Kemancı da gelmiş!', 'A bell rings, a frog sings, a cat says meow. The violin player is here, too!') },
    { ad: T('Uzaylı Polis', 'Alien Police'), ipucu: T('Siren çalar, plak döner. Kemikler tıkırdar, robot “bip bop” der.', 'The siren is on and the DJ makes a scratch. Bones click and a robot says “bip-bop”.') },
  ];
  const t = { s: null, dunya: 0, sira: 0, ne: 0, kuyruk: [], saat: 0, parla: [0, 0, 0, 0, 0, 0], vurus: 0, hedef: false, secCip: -1, secRobot: -1, sov: 0, kay: null, cal: null, bekle: false };

  const A = Tek.kur({
    id: 'cip', skorNo: 10, simge: '🤖', baslik: T('Çip Ekibi', 'Chip Crew'), muzik: false, ek: T('🎛️ Serbest sahne', '🎛️ Free stage'),
    anlat: T('Her çipin bir sesi var. Çipleri robotlara tak, kendi grubunu kur!', 'Every chip has a sound. Plug chips into the robots and build your band!'),
    adlar: T(['İlk Prova', 'Kulağını Aç', 'Yan Yana', 'B Ritmi', 'Büyük Sahne', 'Gece Konseri', 'Sessiz Casus', 'Dünya Turu'], ['First Practice', 'Open Your Ears', 'Side by Side', 'Beat B', 'Big Stage', 'Night Concert', 'Secret Listener', 'World Tour']),
    yeni: n => [
      [T('👆 Bir çipe dokun, sıradaki robota takılır. Sürükleyebilirsin de.', '👆 Tap a chip to plug it into the next robot. You can also drag it.'), T('📋 Seyircinin bütün isteklerini yeşil yap.', '📋 Turn all the wishes green.'), T('👂 Gizli parçayı dinle, aynısını kur.', '👂 Listen to the secret song and build the same one.')],
      [T('🎨 Karanlık robotların rengi, çipin türünü gösterir.', '🎨 The colors of the dark robots show the kind of chip.'), T('❌ 4 kontrol hakkın var. Önce iyice dinle!', '❌ You can check 4 times. Listen well first!')],
      [T('↔️ Artık yer de önemli: robotu sürükleyip yerini değiştir.', '↔️ Now the place matters: drag a robot to move it.')],
      [T('🅰️🅱️ Her çipin iki ritmi var. Robotun altındaki A/B düğmesiyle değiştir.', '🅰️🅱️ Every chip has two beats. Change them with the A/B button.'), T('🟡 Sarı ışık: çip doğru, ritim yanlış.', '🟡 Yellow light: right chip, wrong beat.')],
      [T('🎪 Daha çok çip, daha çok istek!', '🎪 More chips and more wishes!')], [T('🌙 Uzun istek listesi. Önce kesin olanları bul.', '🌙 A long list of wishes. Start with the easy ones.')],
      [T('🕵️ Dört ses birden. Her seferinde tek bir sese odaklan.', '🕵️ Four sounds together. Listen to one sound at a time.')], [T('🌍 30 çipin hepsi sahnede. Bir turda renkler de gizli!', '🌍 All 30 chips are here. In one round, the colors are hidden!')],
    ][n - 1],
    ekran(a) { kutu.hidden = !a; birak(); },
    basla(n) { t.s = M.yeni(n); t.dunya = n ? (n - 1) % 3 : A.kayit.dunya || 0; t.sira = 0; t.sov = 0; t.cal = null; t.kay = null; t.acilan = -1; t.bekle = false; turKur(); },
    devam() { t.ne = 0; t.kuyruk = []; yaz(); },
    dur() { t.kuyruk = []; },
    adim, ciz,
  });

  document.body.insertAdjacentHTML('beforeend', `<div id="cip" hidden><div id="gorev"></div><div id="islem"></div><div id="robotlar">${Array.from({ length: M.ROBOT }, (_, i) => `<div class="robot" data-i="${i}"><button class="govde"></button><div><button class="ab" hidden></button><button class="cik" hidden aria-label="${T('Çipi çıkar', 'Take the chip out')}">✕</button></div></div>`).join('')}</div><div id="raf"></div></div>`);
  const kutu = document.getElementById('cip'), gorevEl = document.getElementById('gorev'), islem = document.getElementById('islem'), raf = document.getElementById('raf'), robotEl = [...document.querySelectorAll('.robot')];

  // ---------- Yazılar ----------
  function kuralYaz(k) {
    const a = k.a && `${AILE[k.a].simge} ${AILE[k.a].ad}`, b = k.b && `${AILE[k.b].simge} ${AILE[k.b].ad}`;
    switch (k.t) {
      case 'adet': return T(`🤖 Tam ${k.n} robot çalsın`, `🤖 Exactly ${k.n} robots play`);
      case 'aile': return k.n ? T(`Tam ${k.n} ${a}`, `Exactly ${k.n} ${a}`) : T(`${a} yok`, `No ${a}`);
      case 'yer': return T(`${k.i + 1}. robot ${a}`, `Robot ${k.i + 1} is ${a}`);
      case 'bos': return T(`${k.i + 1}. robot boş`, `Robot ${k.i + 1} is empty`);
      case 'yan': return T(`${a} ile ${b} yan yana`, `${a} next to ${b}`);
      case 'uzak': return T(`${a} ile ${b} var, yan yana değil`, `${a} and ${b}, but not side by side`);
      case 'ritim': return k.n ? T(`Tam ${k.n} robot B ritminde`, `Exactly ${k.n} on beat B`) : T('Herkes A ritminde', 'Everyone on beat A');
    }
  }
  function turKur() {
    const s = t.s, g = s.gorev; kutu.classList.toggle('ritimli', !!s.b.ritim); t.hedef = !!s.no && g.tur === 'dinle'; t.secCip = t.secRobot = -1;
    raf.innerHTML = s.b.cip.map(c => `<button data-c="${c}" style="--aile:${AILE[M.aile(c)].renk}" aria-label="${CIP[c].ad}"><span>${CIP[c].simge}</span><small>${CIP[c].ad}</small></button>`).join('');
    islem.innerHTML = !s.no ? `<button class="tus" data-is="dunya"></button><button class="tus" data-is="kay"></button><button class="tus" data-is="cal"></button><button class="tus" data-is="temiz">${T('🧹 Temizle', '🧹 Clear')}</button>`
      : g.tur === 'dinle' ? `<button class="tus" data-is="hedef"></button><button class="tus ana" data-is="kontrol"></button><button class="tus" data-is="ipucu"></button>` : `<button class="tus" data-is="ipucu"></button><button class="tus" data-is="temiz">${T('🧹 Temizle', '🧹 Clear')}</button>`;
    yaz();
  }
  const isDugme = ad => islem.querySelector(`[data-is=${ad}]`);
  function yaz() {
    const s = t.s, g = s.gorev;
    if (!s.no) {
      const b = A.kayit.gizli || [], sonraki = GIZLI.findIndex((_, i) => !b.includes(i));
      gorevEl.innerHTML = `<span>🎆 ${T('Gizli şov', 'Secret show')} ${b.length}/${GIZLI.length}</span><span class="not">${sonraki < 0 ? T('Hepsini buldun! 🏆', 'You found them all! 🏆') : `💭 ${GIZLI[sonraki].ipucu}`}</span>`;
      isDugme('dunya').textContent = `${DUNYA[t.dunya].simge} ${DUNYA[t.dunya].ad}`;
      isDugme('kay').textContent = t.kay ? T('⏹ Bitir', '⏹ Stop') : T('⏺ Kaydet', '⏺ Record'); isDugme('kay').classList.toggle('secili', !!t.kay); isDugme('kay').disabled = !!t.cal;
      isDugme('cal').textContent = t.cal ? T('⏹ Dur', '⏹ Stop') : T('▶ Şarkım', '▶ My song'); isDugme('cal').disabled = !!t.kay || !A.kayit.sarki;
    } else if (g.tur === 'istek') gorevEl.innerHTML = g.kural.map(k => { const ok = M.uyar(k, s.robot); return `<span class="${ok ? 'tamam' : ''}">${ok ? '✅' : '⬜'} ${kuralYaz(k)}</span>`; }).join('');
    else {
      gorevEl.innerHTML = `<span>👂 ${T(`Gizli parçada ${g.hedef.length} robot var. Aynısını kur!`, `The secret song has ${g.hedef.length} robots. Build the same!`)}</span><span>${T('Hak', 'Checks')} ${'💙'.repeat(g.hak)}${'🖤'.repeat(M.HAK - g.hak)}</span>`;
      isDugme('hedef').textContent = t.hedef ? T('🎛️ Benimkini çal', '🎛️ Play mine') : T('👂 Gizliyi dinle', '👂 Hear secret'); isDugme('hedef').classList.toggle('secili', t.hedef);
      isDugme('kontrol').textContent = T('✔ Kontrol et', '✔ Check');
    }
    if (s.no) { isDugme('ipucu').textContent = `💡 ${T('İpucu', 'Hint')} ${s.ipucu}`; isDugme('ipucu').disabled = !s.ipucu; A.ust(`${s.no}. ${T('Tur', 'Round')} ${Math.min(s.tur + 1, s.b.tur.length)}/${s.b.tur.length}`); } else A.ust(T('🎛️ Serbest', '🎛️ Free'));
    document.getElementById('mesaj').style.top = gorevEl.getBoundingClientRect().bottom + 8 + 'px';   // yazı istekleri örtmesin
    for (const d of raf.children) { d.classList.toggle('takili', M.takili(s, +d.dataset.c) >= 0); d.classList.toggle('secili', +d.dataset.c === t.secCip); }
    robotEl.forEach((e, i) => {
      const q = s.robot[i], gor = q && !t.hedef, [govde, alt] = e.children, [ab, cik] = alt.children;
      govde.setAttribute('aria-label', T(`${i + 1}. robot: ${q ? CIP[q.c].ad : 'boş'}`, `Robot ${i + 1}: ${q ? CIP[q.c].ad : 'empty'}`)); govde.classList.toggle('hedefte', t.secRobot === i);
      ab.hidden = !gor || !s.b.ritim; cik.hidden = !gor; if (q) { ab.textContent = 'AB'[q.b]; ab.classList.toggle('bb', !!q.b); ab.setAttribute('aria-label', T(`Ritim ${'AB'[q.b]}, değiştir`, `Beat ${'AB'[q.b]}, change`)); }
    });
  }

  // ---------- Oyuncunun yaptıkları ----------
  const serbest = () => A.oynuyor() && !t.bekle && !t.cal;
  function degisti() {
    const s = t.s; t.hedef = false; yaz();
    if (!s.no) { const g = M.gizliBul(s.robot); if (g >= 0 && g !== t.acilan) { const b = A.kayit.gizli = A.kayit.gizli || [], ilk = !b.includes(g); if (ilk) { b.push(g); Kayit.sakla(); } t.sov = 10; kutla(); Ses.cal('guc'); A.mesaj(`🎆 ${GIZLI[g].ad}!${ilk ? T(' Gizli şovu buldun!', ' You found a secret show!') : ''}`, 3.5); yaz(); } t.acilan = g; }
    else if (s.gorev.tur === 'istek' && M.istekTamam(s)) turBitti();
  }
  const kutla = () => { for (let i = 0; i < 6; i++) { const r = yer(i); A.sac(r.x, r.y - r.b * 0.5, [AILE.ezgi.renk, AILE.ses.renk, '#ffe14d'], 9); } };
  function turBitti() {
    const s = t.s; t.bekle = true; t.sov = 5; t.hedef = false; kutla(); Ses.cal('guc'); yaz();
    A.mesaj(s.tur + 1 < s.b.tur.length ? T('🎉 Harika! Şimdi tadını çıkar…', '🎉 Great! Enjoy your music…') : T('🎉 Konser tamam! Son bir kez…', '🎉 What a concert! One more time…'), 3.6);
    A.gec(() => { M.turGec(s); t.bekle = false; if (s.durum === 'kazandi') A.kazan({ yildiz: M.yildiz(s), puan: M.puan(s), baslik: T('Seyirci ayakta!', 'The crowd goes wild!'), yazi: [T(`Yanlış kontrol: ${s.hata} · İpucu: ${M.IPUCU - s.ipucu}`, `Wrong checks: ${s.hata} · Hints: ${M.IPUCU - s.ipucu}`), T('Serbest sahnede kendi şarkını da kur!', 'Go to the free stage and make your own song, too!')] }); else turKur(); }, 4.2);
  }
  function takRobota(i, c) {
    if (!serbest()) return;
    const s = t.s, eski = M.takili(s, c);
    if (eski >= 0) { if (eski !== i) M.degis(s, eski, i); } else { if (s.robot[i]) M.cikar(s, i); if (!M.tak(s, i, c)) return; }
    Ses.cal('dur'); t.parla[i] = 1; t.secCip = t.secRobot = -1; degisti();
  }
  function cipeDokun(c) {
    if (!serbest()) return;
    const s = t.s, n = M.takili(s, c);
    if (n >= 0) { M.cikar(s, n); degisti(); return; }
    if (t.secRobot >= 0) { takRobota(t.secRobot, c); return; }
    const bos = s.robot.findIndex(q => !q);
    if (bos >= 0) takRobota(bos, c); else { t.secCip = t.secCip === c ? -1 : c; A.mesaj(T('Robotlar dolu. Hangisine takalım? Ona dokun.', 'All robots are full. Tap one to change its chip.')); yaz(); }
  }
  function robotaDokun(i) { if (!serbest()) return; if (t.secCip >= 0) { takRobota(i, t.secCip); return; } if (t.hedef) { t.hedef = false; } t.secRobot = t.secRobot === i ? -1 : i; yaz(); }
  const yap = {
    hedef() { t.hedef = !t.hedef; t.sira = 0; t.kuyruk = []; yaz(); },
    kontrol() {
      const s = t.s, k = M.kontrol(s); if (!k) return;
      if (k.eksik) { A.mesaj(k.eksik > 0 ? T(`${k.eksik} robot daha tak.`, `Plug in ${k.eksik} more.`) : T(`${-k.eksik} robot fazla.`, `${-k.eksik} too many robots.`)); return; }
      t.hedef = false; yaz();
      if (k.tamam) { turBitti(); return; }
      Ses.cal('yanlis');
      if (s.durum === 'bitti') { t.bekle = true; A.gec(() => { t.bekle = false; A.kaybet({ baslik: T('Parça kaçtı!', 'The song got away!'), yazi: [T(`Gizli parça: ${s.gorev.hedef.map(h => CIP[h.c].simge + ' ' + CIP[h.c].ad + (s.b.ritim ? ' ' + 'AB'[h.b] : '')).join(', ')}`, `The secret song: ${s.gorev.hedef.map(h => CIP[h.c].simge + ' ' + CIP[h.c].ad + (s.b.ritim ? ' ' + 'AB'[h.b] : '')).join(', ')}`), T('Yeni denemede başka bir parça gelecek. Bir bir dinle!', 'Next time you will hear a new song. Listen to one sound at a time!')] }); }, 1.8); } else A.mesaj(T(`${k.dogru}/${s.gorev.hedef.length} doğru. Robotların ışıklarına bak.`, `${k.dogru}/${s.gorev.hedef.length} right. Look at the robots’ lights.`), 3.5);
    },
    ipucu() { const e = M.ipucuVer(t.s); if (!e) return; const r = t.s.b.ritim ? T(`, ritim ${'AB'[e.b]}`, `, beat ${'AB'[e.b]}`) : '', c = `${CIP[e.c].simge} ${CIP[e.c].ad}`; A.mesaj(e.i === undefined ? T(`💡 Parçada ${c} var${r}.`, `💡 You need ${c}${r}.`) : T(`💡 ${e.i + 1}. robota ${c} tak${r}.`, `💡 Plug ${c} into robot ${e.i + 1}${r}.`), 6); Ses.cal('isik'); yaz(); },
    temiz() { for (let i = 0; i < M.ROBOT; i++) M.cikar(t.s, i); t.secRobot = t.secCip = -1; degisti(); },
    dunya() { t.dunya = (t.dunya + 1) % DUNYA.length; A.kayit.dunya = t.dunya; Kayit.sakla(); yaz(); },
    kay() { if (t.kay) kayitBitir(); else { t.kay = { dunya: t.dunya, olay: [], uzun: 0 }; t.sira = 0; A.mesaj(T('⏺ Kayıt başladı. Çipleri tak, çıkar, değiştir!', '⏺ Recording. Add, remove and change chips!')); yaz(); } },
    cal() { if (t.cal) calBitir(); else { const q = A.kayit.sarki; t.cal = { q, robot: t.s.robot, dunya: t.dunya }; t.dunya = q.dunya; t.sira = 0; t.s.robot = M.bos(); yaz(); } },
  };
  const ENUZUN = 48;                                                   // ölçü
  function kayitBitir() { const k = t.kay; t.kay = null; if (k.olay.some(o => o.r.some(Boolean))) { A.kayit.sarki = k; Kayit.sakla(); A.mesaj(T('💾 Şarkın kaydedildi. ▶ ile dinle!', '💾 Saved. Press ▶ to hear your song!')); } else A.mesaj(T('Kayıtta ses yok. Önce bir çip tak.', 'There is no sound. Plug in a chip first.')); yaz(); }
  function calBitir() { t.s.robot = t.cal.robot; t.dunya = t.cal.dunya; t.cal = null; t.sira = 0; yaz(); }
  function olcuBasi(olcu) {
    if (t.kay) { const r = t.s.robot.map(q => q && { ...q }), son = t.kay.olay.at(-1); if (!son || JSON.stringify(son.r) !== JSON.stringify(r)) t.kay.olay.push({ o: olcu, r }); t.kay.dunya = t.dunya; t.kay.uzun = olcu + 1; if (olcu >= ENUZUN - 1) kayitBitir(); }
    if (t.cal) { if (olcu >= t.cal.q.uzun) { calBitir(); return; } const e = t.cal.q.olay.findLast ? t.cal.q.olay.findLast(x => x.o <= olcu) : [...t.cal.q.olay].reverse().find(x => x.o <= olcu); if (e) { t.s.robot = e.r.map(q => q && { ...q }); yaz(); } }
  }

  islem.addEventListener('click', e => { const d = e.target.closest('button'); if (!d || !A.oynuyor() || t.bekle || (t.cal && d.dataset.is !== 'cal')) return; yap[d.dataset.is](); });
  // Çip ya da robot: dokunmak seçer, sürüklemek taşır
  let tut = null, gorunen = null;
  function birak() { tut = null; gorunen?.remove(); gorunen = null; robotEl.forEach(e => e.firstChild.classList.remove('hedefte')); }
  const altinda = (x, y) => robotEl.findIndex(e => { const r = e.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 20 && y <= r.bottom; });
  kutu.addEventListener('pointerdown', e => {
    const d = e.target.closest('button'); if (!d || tut || islem.contains(d)) return;
    const r = d.closest('.robot'), i = r ? +r.dataset.i : -1;
    if (d.dataset.c) tut = { id: e.pointerId, c: +d.dataset.c, x: e.clientX, y: e.clientY };
    else if (d.classList.contains('govde')) tut = { id: e.pointerId, i, c: t.s.robot[i] && !t.hedef ? t.s.robot[i].c : -1, x: e.clientX, y: e.clientY };
  });
  addEventListener('pointermove', e => {
    if (!tut || e.pointerId !== tut.id || tut.c < 0 || !serbest()) return;
    if (!gorunen && Math.hypot(e.clientX - tut.x, e.clientY - tut.y) > 14) { gorunen = document.createElement('div'); gorunen.id = 'tasinan'; gorunen.textContent = CIP[tut.c].simge; document.body.append(gorunen); }
    if (gorunen) { gorunen.style.left = e.clientX + 'px'; gorunen.style.top = e.clientY + 'px'; const n = altinda(e.clientX, e.clientY); robotEl.forEach((q, i) => q.firstChild.classList.toggle('hedefte', i === n)); }
  });
  addEventListener('pointerup', e => {
    if (!tut || e.pointerId !== tut.id) return; const q = tut, surukle = !!gorunen; birak();
    if (!surukle) { if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 24) { if (q.i === undefined) cipeDokun(q.c); else robotaDokun(q.i); } return; }
    const n = altinda(e.clientX, e.clientY);
    if (n >= 0) takRobota(n, q.c); else if (q.i !== undefined && serbest()) { M.cikar(t.s, q.i); degisti(); } else yaz();
  });
  addEventListener('pointercancel', e => { if (tut && e.pointerId === tut.id) { birak(); yaz(); } });
  // Klavye ve ekran okuyucu tıklamaları (pointer'sız)
  kutu.addEventListener('click', e => {
    const d = e.target.closest('button'), r = d && d.closest('.robot'); if (!d || islem.contains(d)) return;
    if (r && !d.classList.contains('govde')) { if (!serbest()) return; const i = +r.dataset.i; if (d.classList.contains('ab')) { M.ritim(t.s, i); t.parla[i] = 1; } else M.cikar(t.s, i); degisti(); return; }
    if (e.detail === 0) { if (d.dataset.c) cipeDokun(+d.dataset.c); else robotaDokun(+r.dataset.i); }
  });

  // ---------- Zaman: adımlar ses saatine göre önceden sıraya konur ----------
  const calanlar = () => (t.hedef ? t.s.gorev.hedef : t.s.robot);
  function adim(dt) {
    const s = t.s, q = Ses.ses(), sesli = q && q.ctx.state === 'running', ileri = sesli ? 0.16 : 0;
    t.saat += dt; const simdi = sesli ? q.ctx.currentTime : t.saat;
    if (t.sesli !== sesli) { t.sesli = sesli; t.ne = 0; t.kuyruk = []; }
    if (!t.ne || t.ne < simdi - 0.3) t.ne = simdi + 0.06;
    while (t.ne < simdi + ileri + 0.02) {
      if (t.sira % 16 === 0 && !s.no) olcuBasi(t.sira / 16);
      const ne = Math.max(t.ne, simdi), vur = [];
      calanlar().forEach((r, i) => { if (!r) return; const id = M.CIP[r.c].id, n = S.adim(id, r.b, t.sira); if (n >= 0) { if (sesli) S.cal(id, n, ne, t.dunya, t.sira); vur.push(i); } });
      t.kuyruk.push({ ne, vur, tam: t.sira % 4 === 0 });
      t.sira++; t.ne += 15 / S.DUNYA[t.dunya].hiz;
    }
    while (t.kuyruk.length && t.kuyruk[0].ne <= simdi) { const k = t.kuyruk.shift(); for (const i of k.vur) t.parla[i] = 1; if (k.tam) t.vurus = 1; }
    if (s.no && !t.bekle) s.sure += dt;
  }

  // ---------- Çizim ----------
  function yer(i) { const r = robotEl[i].firstChild.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - 4, g: r.width, b: r.height }; }
  const yildizlar = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  function ciz(c, w, h, saat, dt, acik) {
    const [zemin, r1, r2] = DUNYA[t.dunya].renk;
    for (let i = 0; i < 6; i++) t.parla[i] = Math.max(0, t.parla[i] - dt * 4.5); t.vurus = Math.max(0, t.vurus - dt * 3); t.sov = Math.max(0, t.sov - dt);
    const v = A.sakin ? 0.2 : t.vurus, sov = t.sov > 0 && !A.sakin;
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05040f'); g.addColorStop(0.7, zemin); g.addColorStop(1, '#05040f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const taban = acik ? yer(0).y : h * 0.7, boy = acik ? yer(0).b : h * 0.4;
    if (t.dunya === 1) { c.fillStyle = '#fff'; for (const [x, y, p] of yildizlar) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(saat + p * 9)); c.fillRect(x * w, y * taban, 1 + p * 2, 1 + p * 2); } c.globalAlpha = 0.5; c.fillStyle = r1; c.beginPath(); c.arc(w * 0.82, taban - boy * 0.9, 46, 0, 7); c.fill(); c.strokeStyle = r2; c.lineWidth = 5; c.beginPath(); c.ellipse(w * 0.82, taban - boy * 0.9, 78, 17, -0.3, 0, 7); c.stroke(); c.globalAlpha = 1; }
    else { const n = 22; for (let i = 0; i < n; i++) { const [p, q] = yildizlar[i], x = i / n * w, bw = w / n + 1, bh = boy * (0.35 + p * 0.75); if (t.dunya === 0) { c.fillStyle = '#0d0828'; c.fillRect(x, taban - bh, bw, bh); c.fillStyle = q < 0.5 ? r1 : r2; c.globalAlpha = 0.25 + v * 0.35; for (let y = taban - bh + 8; y < taban - 8; y += 14) for (let k = 5; k < bw - 6; k += 10) if ((k * 7 + y * 3 + i * 13) % 5 < 2) c.fillRect(x + k, y, 4, 6); c.globalAlpha = 1; } else { c.fillStyle = '#3a0d16'; c.beginPath(); c.moveTo(x - bw * 1.5, taban); c.lineTo(x + bw / 2, taban - bh); c.lineTo(x + bw * 2.5, taban); c.fill(); c.fillStyle = r1; c.globalAlpha = 0.35 + v * 0.3; c.beginPath(); c.arc(p * w, taban - ((saat * 30 + q * 400) % (boy * 1.2)), 2 + q * 3, 0, 7); c.fill(); c.globalAlpha = 1; } } }
    // sahne ışıkları: açık ve kapalı arası yumuşak
    for (let i = 0; i < 5; i++) { const x = w * (i + 0.5) / 5, a = Math.sin(saat * (sov ? 2.4 : 0.6) + i * 1.3) * w * 0.12, lg = c.createLinearGradient(0, 0, 0, taban); lg.addColorStop(0, sov ? `hsl(${(saat * 60 + i * 70) % 360} 90% 65%)` : i % 2 ? r1 : r2); lg.addColorStop(1, 'transparent'); c.globalAlpha = 0.12 + v * 0.1 + (sov ? 0.14 : 0); c.fillStyle = lg; c.beginPath(); c.moveTo(x - 8, 0); c.lineTo(x + 8, 0); c.lineTo(x + a + w * 0.09, taban); c.lineTo(x + a - w * 0.09, taban); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#0a0720'; c.fillRect(0, taban, w, h - taban); c.fillStyle = r2; c.globalAlpha = 0.5 + v * 0.5; c.fillRect(0, taban, w, 3); c.globalAlpha = 1;
    if (!acik || !t.s) return;
    const s = t.s, g2 = s.gorev;
    for (let i = 0; i < 6; i++) {
      const r = yer(i), o = Math.min(r.g / 118, r.b / 178), q = t.hedef ? g2.hedef[i] : s.robot[i];
      if (o <= 0) continue; c.save(); c.translate(r.x, r.y); c.scale(o, o);
      robot(c, i, q, saat + i * 0.7, t.parla[i], t.hedef, g2 && g2.gizli, v); c.restore();
      if (!t.hedef) { const ss = s.sonuc && s.sonuc[i]; if (ss) { c.font = `900 ${Math.max(20, 30 * o)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = r.y - 168 * o; c.fillStyle = { tam: '#37d67a', ritim: '#ffd02e', yok: '#ff5f6b' }[ss]; c.beginPath(); c.arc(r.x + 34 * o, y + 10 * o, Math.max(13, 17 * o), 0, 7); c.fill(); c.fillStyle = '#0b1026'; c.font = `900 ${Math.max(16, 21 * o)}px system-ui`; c.fillText({ tam: '✓', ritim: '~', yok: '✕' }[ss], r.x + 34 * o, y + 11 * o); } }
    }
  }
  // Taban (0,0), boy yaklaşık 170. Aile gövdeyi, çip yüzü ve aksesuarı belirler.
  function robot(c, i, q, saat, p, karanlik, gizli, v) {
    c.lineCap = c.lineJoin = 'round';
    const a = q ? M.aile(q.c) : null, renk = a && !(karanlik && gizli) ? AILE[a].renk : '#6d78ad', k = q ? M.kacinci(q.c) : 0;
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 0, 40, 7, 0, 0, 7); c.fill();
    if (!q) {                                                          // uyuyan robot
      c.globalAlpha = 0.75; c.strokeStyle = '#6d78ad'; c.fillStyle = '#141a3c'; c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.roundRect(-28, -72, 56, 58, 14); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-25, -124, 50, 42, 14); c.fill(); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#aeb9ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 26px system-ui'; c.fillText(i + 1, 0, -42); c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -103); c.lineTo(-5, -103); c.moveTo(5, -103); c.lineTo(14, -103); c.stroke(); c.globalAlpha = 1; return;
    }
    const ziplama = A.sakin ? 0 : p * 9 + v * 3, ez = A.sakin ? 0 : p * 0.07, yat = A.sakin ? 0 : Math.sin(saat * 2.6) * 0.035;
    if (p > 0) { c.globalAlpha = p * 0.35; c.fillStyle = renk; c.beginPath(); c.arc(0, -85, 62 + (1 - p) * 26, 0, 7); c.fill(); c.globalAlpha = 1; }
    const koyu = karanlik ? '#0a0d22' : '#1b2450', acikR = karanlik ? '#10142f' : '#dfe6ff';
    c.translate(0, -ziplama); c.rotate(yat); c.scale(1 + ez, 1 - ez);
    c.strokeStyle = koyu; c.lineWidth = 11; c.beginPath(); c.moveTo(-15, -20); c.lineTo(-16, -3); c.moveTo(15, -20); c.lineTo(16, -3); c.stroke();
    // kollar: kendi sesi çalınca kalkar
    const kol = p * 34; c.strokeStyle = renk; c.lineWidth = 8; c.globalAlpha = karanlik ? 0.5 : 1; c.beginPath(); c.moveTo(-28, -60); c.lineTo(-43, -45 - kol); c.moveTo(28, -60); c.lineTo(43, -45 - kol); c.stroke();
    c.globalAlpha = 1; c.fillStyle = acikR; c.strokeStyle = renk; c.lineWidth = 4;
    const govde = { davul: [-30, -76, 60, 60, 12], bas: [-34, -76, 68, 62, 28], ezgi: [-26, -78, 52, 62, 8], sinyal: [-26, -76, 52, 60, 20], ses: [-28, -76, 56, 62, 22] }[a];
    c.beginPath(); c.roundRect(...(karanlik && gizli ? [-28, -76, 56, 60, 14] : govde)); c.fill(); c.stroke();
    if (!karanlik) {                                                   // göğüste ailenin çalgısı
      c.fillStyle = koyu;
      if (a === 'davul') { c.beginPath(); c.ellipse(0, -46, 20, 20, 0, 0, 7); c.fill(); c.fillStyle = renk; c.beginPath(); c.arc(0, -46, 9 + p * 8, 0, 7); c.fill(); }
      else if (a === 'bas') { c.beginPath(); c.arc(0, -45, 23, 0, 7); c.fill(); c.strokeStyle = renk; c.beginPath(); c.arc(0, -45, 11 + p * 8, 0, 7); c.stroke(); c.fillStyle = renk; c.beginPath(); c.arc(0, -45, 5, 0, 7); c.fill(); }
      else if (a === 'ezgi') { c.fillRect(-20, -60, 40, 28); for (let n = 0; n < 5; n++) { c.fillStyle = p > 0.3 && n === k % 5 ? renk : '#fff'; c.fillRect(-18 + n * 7.4, -58, 6, 24); } }
      else if (a === 'sinyal') { c.beginPath(); c.roundRect(-19, -62, 38, 32, 6); c.fill(); c.strokeStyle = renk; c.lineWidth = 3; c.beginPath(); for (let x = -16; x <= 16; x += 2) c.lineTo(x, -46 + Math.sin(x * 0.45 + saat * 7) * (3 + p * 9)); c.stroke(); }
      else { for (let n = -1; n <= 1; n++) { c.beginPath(); const b = 8 + p * 16 * (n ? 0.6 : 1); c.roundRect(n * 12 - 4, -46 - b / 2, 8, b, 4); c.fill(); } }
    }
    // kafa
    c.translate(0, -82); c.rotate(-yat * 2 + (A.sakin ? 0 : p * (i % 2 ? 0.07 : -0.07))); c.strokeStyle = renk; c.lineWidth = 4; c.fillStyle = acikR;
    const ak = karanlik ? -1 : a === 'davul' ? 0 : a === 'bas' ? 1 : a === 'ezgi' ? 2 : a === 'sinyal' ? 3 : 4;
    if (ak === 0) { c.fillStyle = renk; for (const x of [-1, 1]) { c.beginPath(); c.roundRect(x * 31 - 6, -34, 12, 22, 5); c.fill(); } c.fillStyle = acikR; }
    if (ak === 3) { c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -60); c.stroke(); c.fillStyle = renk; c.beginPath(); c.arc(0, -66, 15, 0.1 + Math.sin(saat * 2) * 0.4, Math.PI + 0.1 + Math.sin(saat * 2) * 0.4); c.fill(); c.fillStyle = acikR; }
    if (ak === 2) { c.beginPath(); c.moveTo(-14, -48); c.lineTo(-20, -64); c.moveTo(14, -48); c.lineTo(20, -64); c.stroke(); c.fillStyle = p > 0.2 ? '#fff' : renk; c.beginPath(); c.arc(-20, -66, 5, 0, 7); c.arc(20, -66, 5, 0, 7); c.fill(); c.fillStyle = acikR; }
    c.beginPath(); if (ak === 1) c.ellipse(0, -24, 34, 25, 0, 0, 7); else if (ak === 4) c.ellipse(0, -25, 28, 28, 0, 0, 7); else c.roundRect(-29, -49, 58, 48, ak === 2 ? 8 : 15); c.fill(); c.stroke();
    if (ak === 1) { c.beginPath(); c.arc(0, -32, 30, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 7; c.stroke(); }
    if (ak === 4) { c.fillStyle = renk; c.beginPath(); c.arc(0, -53, 9, 0, 7); c.arc(-12, -49, 7, 0, 7); c.arc(12, -49, 7, 0, 7); c.fill(); }
    if (karanlik) { c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 34px system-ui'; c.fillText('?', 0, -24); return; }
    // ekran yüz: göz biçimi çipe göre, ağız sesle açılır
    c.fillStyle = '#0b1026'; c.beginPath(); c.roundRect(-22, -41, 44, 33, 11); c.fill(); c.fillStyle = c.strokeStyle = renk; c.lineWidth = 3.5;
    for (const x of [-10, 10]) { c.beginPath(); if (k === 0) { c.arc(x, -30, 4.5, 0, 7); c.fill(); } else if (k === 1) { c.arc(x, -28, 5, Math.PI, 0); c.stroke(); } else if (k === 2) { c.fillRect(x - 5, -33, 10, 6); } else if (k === 4) { c.arc(x, -30, 5, 0, 7); c.stroke(); } else if (k === 5) { c.moveTo(x, -36); c.lineTo(x + 5, -30); c.lineTo(x, -24); c.lineTo(x - 5, -30); c.fill(); } else { c.moveTo(x - 4, -34); c.lineTo(x + (x < 0 ? 4 : -4), -30); c.lineTo(x - 4, -26); if (x > 0) { c.beginPath(); c.moveTo(x + 4, -34); c.lineTo(x - 4, -30); c.lineTo(x + 4, -26); } c.stroke(); } }
    c.beginPath(); c.ellipse(0, -16, a === 'ses' ? 6 + p * 4 : 8, 1.6 + p * (a === 'ses' ? 7 : 4), 0, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '20px system-ui'; c.fillText(CIP[q.c].simge, 30, 2);   // takılı çip
    if (q.b) { c.fillStyle = '#ffb300'; c.beginPath(); c.arc(-31, 2, 10, 0, 7); c.fill(); c.fillStyle = '#0b1026'; c.font = '900 14px system-ui'; c.fillText('B', -31, 3); }
  }
})();
