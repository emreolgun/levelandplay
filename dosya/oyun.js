// Dedektif: Kayıp Dosya'nın ekranı. Kurallar motor.js içinde.
(() => {
  const M = DosyaMotor, $ = id => document.getElementById(id);
  const AD = T(['Deniz', 'Ege', 'Toprak', 'Yağmur', 'Bora', 'Işık', 'Rüzgar', 'Derin'], ['Alex', 'Sam', 'Robin', 'Max', 'Charlie', 'Jamie', 'Kit', 'Sky']);
  const SAC = ['#1c1a26', '#d8502a', '#f2c84b', '#3f8cff'], SAC_AD = T(['siyah', 'kızıl', 'sarı', 'mavi'], ['black', 'red', 'blond', 'blue']), TEN = ['#f4c9a4', '#d99a6c', '#a96a43', '#7a4a30'];
  const YEMEK = ['🍕', '🍎', '🍫', '🍿'], YEMEK_AD = T(['pizza', 'elma', 'çikolata', 'patlamış mısır'], ['pizza', 'apples', 'chocolate', 'popcorn']);
  const saat = d => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`, el = v => (v === 'sol' ? T('solak', 'left-handed') : T('sağ elli', 'right-handed'));
  const DAVA = [
    ['🏆', T('Kayıp Kupa', 'The Missing Cup'), T('Okulun şampiyonluk kupası dolabından kayboldu!', 'The school’s winning cup is gone from its case!')], ['🤖', T('Kaçan Robot', 'The Robot Is Gone'), T('Yarışmaya bir gün kala takımın robotu yok!', 'The contest is tomorrow, and the team’s robot is gone!')],
    ['🎸', T('Sessiz Gitar', 'The Silent Guitar'), T('Konserden önce solistin gitarı ortadan kayboldu!', 'The singer’s guitar disappeared before the concert!')], ['💾', T('Gizli Oyun', 'The Secret Game'), T('Daha çıkmamış bir oyunun tek kopyası alınmış!', 'Someone took the only copy of a new game!')],
    ['👑', T('Müzedeki Taç', 'The Museum Crown'), T('Müzenin altın tacının yerinde bir not var: “Ödünç aldım.”', 'The gold crown is gone. There is a note: “I borrowed it.”')], ['🗺️', T('Yarım Harita', 'Half a Map'), T('Hazine haritasının öbür yarısı nerede?', 'Where is the other half of the treasure map?')],
    ['🎬', T('Kayıp Film', 'The Lost Film'), T('Filmin son sahnesi galadan önce yok oldu. Bu kez iki kişi yalan söylüyor!', 'The last scene of the film is gone. This time two people are lying!')], ['💎', T('Büyük Dosya', 'The Big Case'), T('Mavi elmas kayıp. Sekiz şüpheli, iki yalancı, tek bir gerçek.', 'The blue diamond is gone. Eight people, two liars, one truth.')],
  ];
  const SAHTE = ['📚', '🪴', '☕', '🎲', '🧦', '🖍️', '🎈', '🔧', '🧃', '📎', '🪀', '🧩'];
  const t = { s: null, yer: 'sahne', hedef: false, esya: [], fener: { x: 0.5, y: 0.5 }, parlaK: -1, parlaI: -1 };

  const A = Tek.kur({
    id: 'dosya', skorNo: 90, simge: '🔍', baslik: T('Dedektif: Kayıp Dosya', 'Detective: The Lost File'),
    anlat: T('Olay yerini ara, şüphelileri sorgula, kimin yalan söylediğini bul!', 'Search the scene, ask questions and find out who is lying!'),
    adlar: DAVA.map(d => d[1]),
    yeni: n => [`${DAVA[n - 1][0]} ${DAVA[n - 1][2]}`, ...[
      [T('🔦 Feneri karanlıkta gezdir, parlayan ipuçlarına dokun.', '🔦 Move the torch in the dark. Tap the shining clues.'), T('🗂️ İpucuna uymayan şüpheliye dokun, üstünü çiz.', '🗂️ Tap a person to cross them out if a clue doesn’t match.')],
      [T('💬 Artık sorgu var. Suçlu hep yalan söyler, ötekiler hep doğru!', '💬 Now you can ask questions. The guilty one always lies. The others always tell the truth!')], [T('📏 Kamera boyu gösterir: suçlu en az o kadar uzun.', '📏 The camera shows height: the guilty one is that tall or taller.')],
      [T('⏰ Olay saatinde başka yerde olan kişi suçlu olamaz.', '⏰ A person who was somewhere else at that time is not guilty.')], [T('🤔 “Yalan söylüyor” diyene de dikkat: ya o yalan söylüyorsa?', '🤔 Someone says “They are lying.” But what if that person is lying?')], [T('🧠 Sekiz şüpheli. “Suçlu bu olsaydı?” diye tek tek dene.', '🧠 Eight people. Ask yourself: “What if it was this one?”')],
      [T('🎭 Suçlunun bir yardımcısı var: ikisi de yalan söyler.', '🎭 The guilty one has a helper. Both of them lie.')], [T('🎭 Yine iki yalancı. Gerçek dedektifler acele etmez!', '🎭 Two liars again. Real detectives take their time!')],
    ][n - 1]],
    ekran(a) { $('menuSol').hidden = !a; $('masa').hidden = !a || t.yer === 'sahne'; if (!a) $('onay').hidden = true; },
    basla(n) {
      const s = t.s = M.yeni(n), yer = []; t.yer = 'sahne'; t.hedef = false; t.parlaK = t.parlaI = -1; $('onay').hidden = true;
      for (let i = 0; i < 15; i++) yer.push([(i % 5 + 0.3 + Math.random() * 0.4) / 5, (Math.floor(i / 5) + 0.3 + Math.random() * 0.4) / 3]);   // 15 göz, her eşyaya ayrı göz
      yer.sort(() => Math.random() - 0.5); const sahte = [...SAHTE].sort(() => Math.random() - 0.5).slice(0, 6 + Math.min(4, n));
      t.esya = [...s.kanit.map((_, k) => ({ k })), ...sahte.map(f => ({ f }))].map((e, i) => ({ ...e, x: yer[i][0], y: yer[i][1], a: Math.random() - 0.5 }));
      $('masa').scrollTop = 0; goster();
    },
    adim(dt) { t.s.sure += dt; },
    ciz,
  });
  document.body.insertAdjacentHTML('beforeend', `<div id="masa" hidden><div id="kanitlar"></div><div id="kisiler"></div></div>
    <div id="menuSol" class="yan" hidden><button class="tus" id="yerSahne">🔦 ${T('Olay yeri', 'The scene')}</button><button class="tus" id="yerMasa">🗂️ ${T('Şüpheliler', 'People')}</button><button class="tus" id="ipucu"></button><button class="tus" id="sucla">👉 ${T('Suçla', 'Accuse')}</button></div>
    <div id="onay" hidden><div role="dialog" aria-modal="true"><h2 id="onayAd"></h2><p>${T('Suçlunun bu kişi olduğuna emin misin?', 'Are you sure this is the one?')}</p><button class="tus" id="evet">${T('Evet!', 'Yes!')}</button><button class="tus" id="hayir">${T('Biraz daha düşüneyim', 'Let me think')}</button></div></div>`);

  // ---------- Yazılar ----------
  const kanitYazi = k => ({
    sac: () => `〰️ ${T(`Saç teli: ${SAC_AD[k.v]}`, `A hair: ${SAC_AD[k.v]}`)}`, el: () => `🧤 ${T(`Eldiven: suçlu ${el(k.v)}`, `A glove: the guilty one is ${el(k.v)}`)}`, ayak: () => `👣 ${T(`Ayak izi: ${k.v} numara`, `Footprint: size ${k.v}`)}`,
    yemek: () => `${YEMEK[k.v]} ${T(`Kırıntı: ${YEMEK_AD[k.v]}`, `Crumbs: ${YEMEK_AD[k.v]}`)}`, boy: () => `📏 ${T(`Kamera: suçlu en az ${k.v} cm`, `Camera: ${k.v} cm or taller`)}`, saat: () => `⏰ ${T(`Duran saat: olay ${saat(k.v)} oldu`, `Stopped clock: it happened at ${saat(k.v)}`)}`,
  }[k.t]());
  function sozYazi(z) {
    const a = AD[t.s.kisi[z.x]?.ad], b = AD[t.s.kisi[z.y]?.ad];
    const oz = { sac: [T(`Suçlunun saçı ${SAC_AD[z.v]}.`, `The guilty one has ${SAC_AD[z.v]} hair.`), T(`Suçlunun saçı ${SAC_AD[z.v]} değil.`, `The guilty one doesn’t have ${SAC_AD[z.v]} hair.`)], el: [T(`Suçlu ${el(z.v)}.`, `The guilty one is ${el(z.v)}.`), T(`Suçlu ${el(z.v)} değil.`, `The guilty one is not ${el(z.v)}.`)], yemek: [T(`Suçlunun en sevdiği yemek ${YEMEK_AD[z.v]}.`, `The guilty one loves ${YEMEK_AD[z.v]}.`), T(`Suçlunun en sevdiği yemek ${YEMEK_AD[z.v]} değil.`, `The guilty one’s favourite food is not ${YEMEK_AD[z.v]}.`)] };
    return { degil: () => T(`${a} yapmadı.`, `${a} didn’t do it.`), ikisi: () => T(`Ya ${a} yaptı ya da ${b}.`, `It was ${a} or ${b}.`), yalan: () => T(`${a} yalan söylüyor.`, `${a} is lying.`), dogru: () => T(`${a} doğru söylüyor.`, `${a} is telling the truth.`), ozellik: () => oz[z.k][z.evet ? 0 : 1] }[z.t]();
  }
  function yuz(p) {
    const s = SAC[p.sac], d = TEN[p.ten], SACLAR = ['M14 34Q12 10 32 10Q52 10 50 34Q46 20 32 20Q18 20 14 34Z', 'M12 54Q8 8 32 8Q56 8 52 54L46 54Q50 26 40 20Q28 26 18 24Q16 36 18 54Z', 'M14 32L12 14L22 16L26 5L34 14L44 5L45 16L53 15L50 32Q44 22 32 22Q20 22 14 32Z', 'M14 34Q8 12 30 9Q56 8 50 34Q48 24 38 19Q24 24 14 34Z'];
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 64Q12 50 32 50Q52 50 54 64Z" fill="${['#2ee6d0', '#ff5cc8', '#ffb300', '#8f7bff'][(p.ad + p.bicim) % 4]}"/><path d="M26 42H38V54H26Z" fill="${d}"/><ellipse cx="32" cy="33" rx="16" ry="18" fill="${d}"/><path d="${SACLAR[p.bicim]}" fill="${s}" stroke="#fff" stroke-opacity=".25"/><circle cx="26" cy="34" r="2.300" fill="#16142a"/><circle cx="38" cy="34" r="2.300" fill="#16142a"/><path d="M27 42Q32 ${44 + p.ad % 3} 37 42" fill="none" stroke="#16142a" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  // ---------- Ekran ----------
  function goster() {
    const s = t.s, sahne = t.yer === 'sahne', tur = new Set(M.BOLUMLER[s.no - 1].tur), b = M.BOLUMLER[s.no - 1];
    if (b.soz) for (const k of ['sac', 'el', 'yemek']) if (s.kisi.some(p => p.soz?.k === k)) tur.add(k);
    $('masa').hidden = sahne; $('yerSahne').classList.toggle('secili', sahne); $('yerMasa').classList.toggle('secili', !sahne); $('sucla').classList.toggle('secili', t.hedef); $('ipucu').textContent = T(`💡 İpucu ${M.IPUCU - s.ipucu}`, `💡 Hint ${M.IPUCU - s.ipucu}`); $('ipucu').disabled = s.ipucu >= M.IPUCU;
    A.ust(`🔍 ${s.bulunan.length}/${s.kanit.length} · 👉 ${s.hak}`);
    $('kanitlar').innerHTML = s.bulunan.map(i => `<div class="${t.parlaK === i ? 'parla' : ''}">${kanitYazi(s.kanit[i])}</div>`).join('') + (s.bulunan.length < s.kanit.length ? `<div style="opacity:.75">🔦 ${T(`Olay yerinde ${s.kanit.length - s.bulunan.length} ipucu daha var`, `${s.kanit.length - s.bulunan.length} more to find at the scene`)}</div>` : '');
    $('kisiler').className = t.hedef ? 'hedef' : '';
    $('kisiler').innerHTML = s.kisi.map((p, i) => `<div class="kisi ${s.isaret[i] ? 'elendi' : ''} ${t.parlaI === i ? 'parla' : ''}" data-i="${i}" role="button" tabindex="0" aria-pressed="${s.isaret[i]}">${yuz(p)}<div><h3>${AD[p.ad]}</h3><ul>${[
      tur.has('sac') && `💇 ${SAC_AD[p.sac]}`, tur.has('el') && `✋ ${el(p.el)}`, tur.has('ayak') && `👟 ${p.ayak}`, tur.has('yemek') && `${YEMEK[p.yemek]} ${YEMEK_AD[p.yemek]}`, tur.has('boy') && `📏 ${p.boy} cm`].filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul></div>${tur.has('saat') ? `<div style="grid-column:1/-1;font-weight:700;font-size:.9rem">🕐 ${T(`${saat(p.yok[0])}–${saat(p.yok[1])} başka yerdeydi`, `Somewhere else ${saat(p.yok[0])}–${saat(p.yok[1])}`)}</div>` : ''}${p.soz ? (s.soruldu[i] ? `<div class="soz">💬 “${sozYazi(p.soz)}”</div>` : `<button class="tus sor" data-s="${i}">💬 ${T('Sorgula', 'Ask')}</button>`) : ''}${s.isaret[i] ? '<div class="carpi" aria-hidden="true">✗</div>' : ''}</div>`).join('');
  }
  $('yerSahne').onclick = () => { if (A.oynuyor()) { t.yer = 'sahne'; t.hedef = false; goster(); } }; $('yerMasa').onclick = () => { if (A.oynuyor()) { t.yer = 'masa'; goster(); } };
  $('kisiler').onclick = e => {
    if (!A.oynuyor()) return; const q = e.target.closest('[data-s]'), k = e.target.closest('.kisi'), s = t.s; if (!k) return;
    t.parlaI = t.parlaK = -1;
    if (q) { s.soruldu[+q.dataset.s] = true; Ses.cal('dur'); } else if (t.hedef) { t.secilen = +k.dataset.i; $('onayAd').textContent = `👉 ${AD[s.kisi[t.secilen].ad]}`; $('onay').hidden = false; return; } else { const i = +k.dataset.i; s.isaret[i] = !s.isaret[i]; Ses.cal(s.isaret[i] ? 'kayma' : 'dur'); }
    goster();
  };
  $('kisiler').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('kisi')) { e.preventDefault(); const i = e.target.dataset.i; e.target.click(); document.querySelector(`.kisi[data-i="${i}"]`)?.focus(); } };
  $('sucla').onclick = () => {
    if (!A.oynuyor()) return; const s = t.s;
    if (s.bulunan.length < s.kanit.length) { A.mesaj(T('Önce olay yerindeki bütün ipuçlarını bul.', 'Find all the clues at the scene first.')); return; }
    if (!M.hazir(s)) { A.mesaj(T('Önce herkesi sorgula.', 'Talk to everyone first.')); t.yer = 'masa'; goster(); return; }
    t.yer = 'masa'; t.hedef = !t.hedef; goster(); if (t.hedef) A.mesaj(T('Kimi suçluyorsun? Karta dokun.', 'Who did it? Tap a card.'));
  };
  $('hayir').onclick = () => { $('onay').hidden = true; t.hedef = false; goster(); };
  $('evet').onclick = () => {
    const s = t.s, S = s.kisi[s.suclu]; $('onay').hidden = true; t.hedef = false; const d = M.sucla(s, t.secilen); goster();
    const yrd = s.yardimci === null ? [] : [T(`🎭 Yardımcısı: ${AD[s.kisi[s.yardimci].ad]}`, `🎭 The helper: ${AD[s.kisi[s.yardimci].ad]}`)];
    if (d) { A.sac(innerWidth / 2, innerHeight / 2, ['#2ee6d0', '#ffe14d', '#ff5cc8'], 50); A.gec(() => A.kazan({ yildiz: M.yildiz(s), puan: M.puan(s), baslik: T('Dosya çözüldü!', 'Case closed!'), yazi: [T(`${DAVA[s.no - 1][0]} Suçlu: ${AD[S.ad]}. Özür diledi ve geri verdi.`, `${DAVA[s.no - 1][0]} It was ${AD[S.ad]}, who said sorry and gave it back.`), ...yrd] }), 0.8); }
    else if (s.durum === 'kapandi') A.kaybet({ baslik: T('Dosya kapandı', 'The case went cold'), yazi: [T(`Suçlu: ${AD[S.ad]}. Yeni şüphelilerle bir daha dene!`, `It was ${AD[S.ad]}. Try again with new people!`), ...yrd] });
    else { Ses.cal('yanlis'); A.mesaj(T('Suçlu o değilmiş! Son bir hakkın var.', 'Not that one! You have one more try.'), 3); }
  };
  // İpucu düşünme yolunu gösterir, suçluyu söylemez
  $('ipucu').onclick = () => {
    const s = t.s; if (!A.oynuyor() || s.ipucu >= M.IPUCU) return; const q = M.yardim(s), ad = q.i !== undefined && s.kisi[q.i] ? AD[s.kisi[q.i].ad] : ''; t.parlaI = t.parlaK = -1;
    if (q.is === 'sucla') { A.mesaj(T('Her şeyi çözdün bile. Artık suçla!', 'You already have the answer. Accuse!')); return; }
    s.ipucu++; Ses.cal('isik'); let yazi;
    if (q.is === 'ara') { const e = t.esya.find(e => e.k === q.i); t.yer = 'sahne'; t.goster = { x: e.x, y: e.y, t: 2.5 }; yazi = T('Işığın parladığı yere bak!', 'Look where the light shines!'); }
    else { t.yer = 'masa'; if (q.is === 'sor') { t.parlaI = q.i; yazi = T(`Daha konuşmadığın biri var: ${ad}.`, `You didn’t talk to ${ad} yet.`); } else if (q.is === 'kanit') { t.parlaK = q.i; yazi = T('Bu ipucunu kartlarla karşılaştır. Uymayan biri var.', 'Check this clue against the cards. Someone doesn’t match.'); } else { t.parlaI = q.i; yazi = s.yardimci === null ? T(`Diyelim suçlu ${ad}. O zaman yalnızca o yalan söylerdi. Öteki sözler tutuyor mu?`, `Say it was ${ad}. Then only ${ad} lies. Are all the others true?`) : T(`Diyelim suçlu ${ad}. O zaman tam iki yalancı olurdu. Say bakalım!`, `Say it was ${ad}. Then there are exactly two liars. Count them!`); } }
    goster(); A.mesaj('💡 ' + yazi, 6); document.querySelector('#masa .parla')?.scrollIntoView({ block: 'nearest' });
  };

  // ---------- Olay yeri: karanlık oda ve fener ----------
  let alan = { x: 0, y: 0, w: 1, h: 1 }, olcek = 40, isaretci = 0;
  const tv = $('tuval'), fener = e => { t.fener = { x: e.clientX, y: e.clientY }; isaretci = 1; };
  tv.addEventListener('pointermove', fener);
  tv.addEventListener('pointerdown', e => {
    fener(e); if (!A.oynuyor() || t.yer !== 'sahne') return; const s = t.s;
    const yakin = t.esya.map(q => ({ q, u: Math.hypot(alan.x + q.x * alan.w - e.clientX, alan.y + q.y * alan.h - e.clientY) })).sort((a, b) => a.u - b.u)[0]; if (!yakin || yakin.u > Math.max(40, olcek * 0.8)) return;
    const q = yakin.q; if (q.k === undefined) { Ses.cal('dur'); q.salla = 0.4; A.mesaj(T('Bu bir ipucu değil.', 'This is not a clue.'), 1.2); return; }
    if (!M.bul(s, q.k)) return; Ses.cal('hediye'); A.sac(e.clientX, e.clientY, ['#ffe14d', '#fff'], 22); goster();
    A.mesaj(`${kanitYazi(s.kanit[q.k])}${s.bulunan.length === s.kanit.length ? T(' — Hepsi tamam! Şimdi şüphelilere bak.', ' — That’s all! Now look at the people.') : ''}`, 3.5);
    if (s.bulunan.length === s.kanit.length) A.gec(() => { t.yer = 'masa'; goster(); }, 2.2);
  });
  function ciz(c, w, h, zaman, dt) {
    const s = t.s, dik = h > w; c.fillStyle = '#0a0f24'; c.fillRect(0, 0, w, h);
    if (!s) { c.fillStyle = '#1b2450'; for (let i = 0; i < 8; i++) c.fillRect(i * w / 8 + 10, h * 0.2, w / 8 - 20, h * 0.5); return; }
    if (t.yer !== 'sahne') return;
    alan = dik ? { x: 20, y: 90, w: w - 40, h: h - 250 } : { x: 210, y: 80, w: w - 240, h: h - 100 }; const { x, y, w: W, h: H } = alan, zem = y + H * 0.45; olcek = Math.min(W / 7, H / 4.2, 74);
    // oda
    const g = c.createLinearGradient(0, 0, 0, zem); g.addColorStop(0, '#26386e'); g.addColorStop(1, '#3a4f92'); c.fillStyle = g; c.fillRect(0, 0, w, zem); c.fillStyle = '#6b4a35'; c.fillRect(0, zem, w, h - zem); c.strokeStyle = '#54382a'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w / 2 + (i - 4) * w * 0.1, zem); c.lineTo(w / 2 + (i - 4) * w * 0.32, h); c.stroke(); }
    c.fillStyle = '#1a2450'; c.fillRect(0, zem - 10, w, 10); c.fillStyle = '#0f1738'; c.fillRect(x + W * 0.38, y, W * 0.24, H * 0.32); c.strokeStyle = '#c9d3ff'; c.lineWidth = 6; c.strokeRect(x + W * 0.38, y, W * 0.24, H * 0.32); c.beginPath(); c.moveTo(x + W * 0.5, y); c.lineTo(x + W * 0.5, y + H * 0.32); c.stroke(); c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(x + W * 0.56, y + H * 0.1, 13, 0, 7); c.fill();
    c.fillStyle = '#8a5a3c'; c.fillRect(x, y + H * 0.1, W * 0.2, zem - y - H * 0.06); c.fillStyle = '#5a3823'; for (let i = 0; i < 3; i++) c.fillRect(x + 6, y + H * (0.13 + i * 0.11), W * 0.2 - 12, H * 0.085);
    c.fillStyle = '#2c6f7a'; c.beginPath(); c.roundRect(x + W * 0.72, zem - H * 0.14, W * 0.28, H * 0.24, 16); c.fill(); c.fillStyle = '#3b8f9c'; c.beginPath(); c.roundRect(x + W * 0.74, zem - H * 0.02, W * 0.24, H * 0.1, 12); c.fill(); c.fillStyle = '#8c3b5e'; c.beginPath(); c.ellipse(x + W * 0.46, y + H * 0.78, W * 0.24, H * 0.15, 0, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${olcek * 0.72}px system-ui`;
    for (const q of t.esya) { if (q.salla > 0) q.salla -= dt; const kn = q.k !== undefined ? s.kanit[q.k] : null, al = kn && s.bulunan.includes(q.k); c.save(); c.translate(x + q.x * W, y + q.y * H); c.rotate(q.a * 0.5 + (q.salla > 0 ? Math.sin(zaman * 40) * 0.2 : 0)); if (al) c.globalAlpha = 0.25;
      c.fillStyle = '#fff'; if (kn?.t === 'sac') { c.strokeStyle = '#fff'; c.lineCap = 'round'; for (const [r, l] of [['#ffffffaa', 9], [SAC[kn.v], 5]]) { c.strokeStyle = r; c.lineWidth = l; c.beginPath(); c.moveTo(-olcek * 0.4, 0); c.bezierCurveTo(-olcek * 0.1, -olcek * 0.6, olcek * 0.1, olcek * 0.6, olcek * 0.4, -olcek * 0.1); c.stroke(); } } else c.fillText(q.f || { el: '🧤', ayak: '👣', yemek: YEMEK[kn.v], boy: '📷', saat: '⏰' }[kn.t], 0, 0); c.restore(); }
    // karanlık: fenerin çevresi açık
    if (!isaretci) t.fener = { x: x + W * (0.5 + Math.sin(zaman * 0.6) * 0.3), y: y + H * 0.5 }; const f = t.fener, R = Math.max(95, olcek * 1.9), k = c.createRadialGradient(f.x, f.y, R * 0.35, f.x, f.y, R); k.addColorStop(0, 'rgba(4,6,18,0)'); k.addColorStop(0.75, 'rgba(4,6,18,.55)'); k.addColorStop(1, 'rgba(4,6,18,.95)'); c.fillStyle = k; c.fillRect(0, 0, w, h);
    for (const q of t.esya) if (q.k !== undefined && !s.bulunan.includes(q.k)) { const X = x + q.x * W, Y = y + q.y * H, yak = Math.hypot(X - f.x, Y - f.y) < R * 0.9, p = Math.max(0, Math.sin(zaman * 2.2 + q.k * 2)); c.globalAlpha = (yak ? 0.5 : 0.12) + p * (yak ? 0.5 : 0.25); yildiz(c, X + olcek * 0.34, Y - olcek * 0.34, olcek * (yak ? 0.2 : 0.11)); } c.globalAlpha = 1;
    if (t.goster) { t.goster.t -= dt; c.strokeStyle = '#ffe14d'; c.lineWidth = 6; c.beginPath(); c.arc(x + t.goster.x * W, y + t.goster.y * H, olcek * (0.8 + Math.sin(zaman * 7) * 0.12), 0, 7); c.stroke(); if (t.goster.t <= 0) t.goster = null; }
  }
  function yildiz(c, x, y, r) { c.fillStyle = '#ffe14d'; c.beginPath(); for (let i = 0; i < 8; i++) { const u = i % 2 ? r * 0.3 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.sin(i * Math.PI / 4) * u, y - Math.cos(i * Math.PI / 4) * u); } c.fill(); }
})();
