// Ajan: Kaçış Odası'nın ekranı. Kurallar motor.js içinde.
(() => {
  const M = AjanMotor, $ = id => document.getElementById(id);
  const RENK = ['#ff3d55', '#2f8bff', '#2fc46b', '#ffb300', '#a45cff'], RENK_AD = T(['kırmızı', 'mavi', 'yeşil', 'sarı', 'mor'], ['red', 'blue', 'green', 'yellow', 'purple']);
  const SEMBOL = ['▲', '★', '●', '◆', '☾'];
  const ESYA = { anahtar: ['🔑', T('Anahtar', 'Key')], kart: ['💳', T('Giriş kartı', 'Key card')], fener: ['🔦', T('Mor ışık feneri', 'UV torch')], pil: ['🔋', T('Pil', 'Battery')], tornavida: ['🪛', T('Tornavida', 'Screwdriver')] };
  const TEMA = [['#1b2a5c', '#0c1230', '#2ee6d0'], ['#3a2136', '#170c1e', '#ffb300'], ['#123f4a', '#07181f', '#5dff9b'], ['#2c2458', '#100b2a', '#ff5cc8'], ['#40262a', '#160b12', '#ff8a3d'], ['#0e4152', '#041620', '#3dd5ff'], ['#26304f', '#090d1e', '#8f9bff'], ['#33185c', '#0a0720', '#c76bff']];
  // [ad, tür başına kısa anlatım]
  const AD = {
    poster: T('Poster', 'Poster'), gazete: T('Gazete', 'Newspaper'), masa: T('Çekmece', 'Drawer'), dolap: T('Dolap', 'Locker'), bitki: T('Saksı', 'Plant'), kitaplik: T('Kitaplık', 'Bookshelf'), kasa: T('Kasa', 'Safe'), ekran: T('Bilgisayar', 'Computer'), kutu: T('Metal kutu', 'Metal box'), duvar: T('Boş duvar', 'Empty wall'), tahta: T('Yazı tahtası', 'Whiteboard'),
    sigorta: T('Elektrik panosu', 'Power panel'), izgara: T('Havalandırma', 'Air vent'), vitrin: T('Lazerli vitrin', 'Laser case'), tablo: T('Tablo', 'Painting'), heykel: T('Heykel', 'Statue'), radyo: T('Telsiz', 'Radio'), valiz: T('Valiz', 'Suitcase'), koltuk: T('Koltuk', 'Seat'), vana: T('Kontrol panosu', 'Control panel'), periskop: T('Periskop', 'Periscope'), sandik: T('Sandık', 'Chest'), boru: T('Boru kapağı', 'Pipe cover'), kapi: T('Çıkış kapısı', 'Exit door'),
  };
  const t = { s: null, acik: null, yazilan: '' };

  const A = Tek.kur({
    id: 'ajan', skorNo: 60, simge: '🕵️', baslik: T('Ajan: Kaçış Odası', 'Agent: Escape Room'),
    anlat: T('Gizli ajansın ve içeride kilitli kaldın. İpuçlarını bul, şifreleri çöz, alarm dolmadan kaç!', 'You are a secret agent, and you are locked in. Find clues, break codes and get out before the alarm is full!'),
    adlar: T(['Eğitim Odası', 'Müdürün Ofisi', 'Gizli Laboratuvar', 'Gece Müzesi', 'Gece Treni', 'Denizaltı', 'Gökdelen', 'Yörünge Üssü'], ['Training Room', 'The Boss’s Office', 'Secret Lab', 'Night Museum', 'Night Train', 'Submarine', 'Skyscraper', 'Orbit Base']),
    yeni: n => [
      [T('👆 Odadaki eşyalara dokun, içlerine bak.', '👆 Tap the things in the room and look inside.'), T('📓 Bulduğun ipuçları ajan defterine yazılır.', '📓 Your clues go into your notebook.'), T(`🚨 Yanlış şifre alarmı yükseltir. ${M.ALARM} yanlışta yakalanırsın!`, `🚨 A wrong code raises the alarm. ${M.ALARM} wrong codes and you are caught!`)],
      [T('📚 Bazı şifreler saklanmaz, sayılır. Kitaplara iyi bak.', '📚 Some codes are for counting. Look at the books.'), T('🕐 Saati dört rakamla yaz: üçü on geçe 0310.', '🕐 Write the time with four numbers: ten past three is 0310.')],
      [T('🔦 Mor ışık feneri yine burada ama pili bitmiş. Önce pil bul!', '🔦 The UV torch is back, but it has no power. Find a battery first!'), T('▲ Sembollerin hangi sayı olduğunu hesapla.', '▲ Find the number behind each symbol.')],
      [T('💡 Elektrik panosu: bütün lambaları yak. Her düğme yanındakileri de değiştirir.', '💡 Power panel: turn on all the lamps. Each button changes the ones next to it, too.'), T('🔴 Lazer: aynalara dokunup çevir, ışığı alıcıya ulaştır.', '🔴 Laser: tap the mirrors to turn them. Send the light to the target.')],
      [T('🔤 Harfli şifre: A=1, B=2, C=3… Ama bir sır daha var, onu da bul.', '🔤 Letter code: A=1, B=2, C=3… But there is one more secret to find.')],
      [T('🌊 İki kilitli kapı ve daha büyük panolar. Sırayı sen bulacaksın.', '🌊 A door with two locks, and bigger panels. Find the right order.')],
      [T('🏙️ 80. kattasın. Şifreler uzadı, sembollerde çarpma da var.', '🏙️ You are on floor 80. Longer codes, and × with symbols.')],
      [T('🛰️ Son görev: kapıda üç kilit var. Öğrendiğin her şey lazım!', '🛰️ Last mission: three locks on the door. Use everything you know!')],
    ][n - 1],
    ekran(a) { $('oda').hidden = $('sol').hidden = !a; if (!a) $('pencere').hidden = true; },
    basla(n) { t.s = M.yeni(n); kapat(); goster(); },
    adim(dt) { t.s.sure += dt; },
    ciz(c, w, h, saat) {
      const [u, a, v] = TEMA[(t.s ? t.s.no : 1) - 1], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, u); g.addColorStop(1, a); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = v; c.globalAlpha = 0.1; c.lineWidth = 2; for (let x = 0; x < w; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = h % 90; y < h; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      // güvenlik ışığı gezer; alarm yükseldikçe kırmızılaşır
      const k = t.s ? t.s.alarm / M.ALARM : 0, x = w / 2 + Math.sin(saat * 0.5) * w * 0.4, r = Math.max(w, h) * 0.4, q = c.createRadialGradient(x, h * 0.4, 0, x, h * 0.4, r);
      q.addColorStop(0, k ? '#ff3d55' : v); q.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.16 + k * 0.25; c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    },
  });

  document.body.insertAdjacentHTML('beforeend', `<div id="oda" hidden></div>
    <div id="sol" class="yan" hidden><div class="genis"><h2>🚨 ${T('Alarm', 'Alarm')}</h2><div id="alarm" role="img"></div></div><div class="genis"><h2>🎒 ${T('Çanta', 'Bag')}</h2><div id="canta"></div></div>
    <button class="tus" id="defter"></button><button class="tus" id="ipucu"></button></div>
    <div id="pencere" hidden><div id="kart" role="dialog" aria-modal="true"></div></div>`);

  // ---------- Çizimler (120x120) ----------
  function resim(n) {
    const v = TEMA[t.s.no - 1][2], K = '#0b0f26', kilit = M.kilit(n), ac = n.acik;
    const S = (d, f = '#2a3568', e = '') => `<path d="${d}" fill="${f}" stroke="${v}" stroke-width="2.500" stroke-linejoin="round" ${e}/>`, R = (x, y, w, h, f = '#2a3568', r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${v}" stroke-width="2.500"/>`, D = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
    const CIZ = {
      poster: () => R(24, 12, 72, 96, '#f3e9c9', 3) + `<path d="M34 28H86M34 40H74M34 52H86" stroke="#7b6f54" stroke-width="5"/>` + R(38, 62, 44, 34, '#2a3568', 2) + D(60, 79, 10, v),
      cekmece: () => R(10, 44, 100, 12) + R(18, 56, 84, 50) + R(28, ac ? 68 : 62, 64, 18, '#3c4a8a') + R(28, 86, 64, 16, '#3c4a8a') + D(60, ac ? 77 : 71, 4, v) + D(60, 94, 4, v) + S('M34 44V26H48V44Z', '#ffb300') + S('M66 44L72 20L90 26', 'none'),
      dolap: () => R(28, 6, 64, 106) + `<path d="M40 22H80M40 30H80M40 38H80" stroke="${v}" stroke-width="3"/>` + (ac ? R(34, 50, 52, 54, K) : D(80, 66, 5, v) + R(74, 76, 12, 14, '#ffb300', 2)),
      bitki: () => S('M60 76C30 70 24 40 34 24C52 34 60 52 60 76Z', '#1d8a5a') + S('M60 76C90 66 98 42 90 20C70 32 60 50 60 76Z', '#2fae72') + S('M60 76C50 50 52 26 62 10C72 28 70 54 60 76Z', '#49cf8e') + S('M38 76H82L76 110H44Z', '#8a4b2c'),
      bilgisayar: () => R(14, 18, 92, 62) + R(22, 26, 76, 46, K, 2) + `<path d="M30 38H62M30 48H80M30 58H52" stroke="${v}" stroke-width="4"/>` + R(50, 80, 20, 14) + R(32, 94, 56, 10),
      kasa: () => R(16, 18, 88, 84, '#39436f') + R(26, 28, 68, 64, ac ? K : '#56629a') + (ac ? '' : `<circle cx="60" cy="60" r="20" fill="${K}" stroke="${v}" stroke-width="3"/><path d="M60 44V76M44 60H76" stroke="${v}" stroke-width="4"/>`) + R(22, 102, 14, 8) + R(84, 102, 14, 8),
      kitaplik: () => R(14, 8, 92, 104, '#5a3620') + [0, 1, 2].map(s => `<rect x="20" y="${16 + s * 32}" width="80" height="26" fill="#22120b"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${23 + i * 13}" y="${18 + s * 32 + (i * 7 + s * 5) % 6}" width="10" height="${24 - (i * 7 + s * 5) % 6}" fill="${RENK[(i * 2 + s) % 5]}"/>`).join('')).join(''),
      tahta: () => R(10, 20, 100, 70, '#eef2ff', 4) + `<path d="M24 40L40 64L54 40Z M70 42H96M70 54H90M24 76H96" fill="none" stroke="#3b4a8f" stroke-width="4"/>` + R(30, 90, 60, 7),
      duvar: () => `<rect x="12" y="16" width="96" height="88" rx="6" fill="#1a2148" stroke="${v}" stroke-width="2" stroke-dasharray="7 7"/>` + (ac ? `<text x="60" y="72" text-anchor="middle" font-size="34" font-weight="800" fill="#c76bff">✓</text>` : `<path d="M28 44H52M66 62H92M34 80H58" stroke="#2c3670" stroke-width="5"/>`),
      kutu: () => S('M14 46L30 28H90L106 46Z', '#39436f', ac ? 'transform="translate(0 -14)"' : '') + R(14, 46, 92, 56) + R(50, 52, 20, 22, ac ? K : '#ffb300', 3) + D(22, 56, 2.5, v) + D(98, 56, 2.5, v),
      sigorta: () => R(20, 12, 80, 96, '#39436f') + [0, 1, 2].map(i => D(40 + i * 20, 34, 7, ac ? '#ffe066' : ['#ffe066', K, K][i])).join('') + S('M64 50L48 78H60L54 100L76 70H63Z', '#ffe066'),
      izgara: () => R(14, 24, 92, 72, ac ? K : '#39436f') + (ac ? '' : [0, 1, 2, 3].map(i => `<path d="M26 ${40 + i * 13}H94" stroke="${K}" stroke-width="6"/>`).join('')) + [[21, 31], [99, 31], [21, 89], [99, 89]].map(([x, y]) => D(x, y, 3.5, ac ? K : '#ffb300')).join(''),
      vitrin: () => R(26, 78, 68, 30, '#39436f') + R(32, 20, 56, 58, 'rgba(120,200,255,.18)', 4) + S('M60 34L72 48L60 68L48 48Z', '#7fe9ff') + (ac ? '' : '<path d="M10 40H110M10 58H110" stroke="#ff3d55" stroke-width="3"/>'),
      heykel: () => R(34, 90, 52, 18) + S('M40 90Q42 60 54 56Q42 46 46 28Q60 12 74 28Q78 46 66 56Q78 60 80 90Z', '#8c96bd') + `<path d="M52 36H58M64 36H70" stroke="${K}" stroke-width="4"/>`,
      radyo: () => S('M88 40V8', 'none') + R(14, 40, 92, 62) + `<circle cx="42" cy="71" r="20" fill="${K}" stroke="${v}" stroke-width="3"/>` + R(70, 52, 28, 14, ac ? '#5dff9b' : K, 3) + D(76, 84, 5, v) + D(92, 84, 5, '#ffb300'),
      koltuk: () => S('M30 18H78Q84 18 84 26V66H94Q102 66 102 74V92H24V26Q24 18 30 18Z', '#8a2f4a') + R(24, 66, 78, 20, '#b13f60') + R(30, 92, 8, 16) + R(88, 92, 8, 16),
      kapi: () => R(18, 4, 84, 110, '#39436f') + R(28, 14, 64, 92, '#222c5c') + n.kilit.map((k, i) => R(66, 42 + i * 20, 20, 15, { kod: '#2ee6d0', esya: '#ffb300', lazer: '#ff3d55' }[k.t], 3)).join('') + `<rect x="36" y="20" width="48" height="14" rx="3" fill="#12b36a"/><text x="60" y="31" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${T('ÇIKIŞ', 'EXIT')}</text>`,
    };
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${CIZ[n.tur]()}</svg>`;
  }

  // ---------- Notlar ----------
  const sayfaRenk = (i, ic, ek = '') => `<span class="renk" style="background:${RENK[i]}" ${ek}>${ic}</span>`;
  function notYaz(q) {
    switch (q.t) {
      case 'renk': return `<div class="not" aria-label="${RENK_AD[q.renk]} ${q.sayi}">${sayfaRenk(q.renk, q.sayi)}</div>`;
      case 'kitap': return `<div class="not kitaplar" aria-label="${T('Kitaplar', 'Books')}: ${q.kitap.map(i => RENK_AD[i]).join(', ')}">${q.kitap.map(i => `<i style="background:${RENK[i]}"></i>`).join('')}</div>`;
      case 'saat': { const e = (a, u, k) => `<path d="M50 50L${50 + Math.sin(a) * u} ${50 - Math.cos(a) * u}" stroke="#1d1a33" stroke-width="${k}" stroke-linecap="round"/>`, da = q.d / 60 * Math.PI * 2; return `<div class="not"><svg width="130" height="130" viewBox="0 0 100 100" role="img" aria-label="${T('Saat', 'Clock')}"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#1d1a33" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<text x="${50 + Math.sin((i + 1) * Math.PI / 6) * 36}" y="${54 - Math.cos((i + 1) * Math.PI / 6) * 36}" font-size="10" text-anchor="middle" font-weight="800">${i + 1}</text>`).join('')}${e((q.s % 12 + q.d / 60) * Math.PI / 6, 20, 6)}${e(da, 31, 3.5)}</svg></div>`; }
      case 'denklem': return `<div class="not">${q.satir.map(s => `${SEMBOL[s.a]} ${s.im} ${SEMBOL[s.b]} = ${s.c}`).join('<br>')}</div>`;
      case 'dizi': return `<div class="not">${q.dizi.join(', ')}, <b>?</b></div>`;
      case 'harf': return `<div class="not">🔤 ${[...q.harf].join(' ')}</div>`;
      case 'kaydir': return `<div class="not">${T(`A=1, B=2, C=3…<br>Sonra her sayıya <b>${q.k}</b> ekle!`, `A=1, B=2, C=3…<br>Then add <b>${q.k}</b> to each number!`)}</div>`;
    }
  }
  const notlar = liste => `<div class="notlar">${liste.map(notYaz).join('')}</div>`;

  // ---------- Oda ve pencere ----------
  function goster() {
    const s = t.s, sira = Object.values(s.nesne);
    $('oda').innerHTML = [...sira.filter(n => n.id !== 'kapi').slice(0, 3), s.nesne.kapi, ...sira.filter(n => n.id !== 'kapi').slice(3)].map(n => `<button data-n="${n.id}" class="${n.id === 'kapi' ? 'kapi' : ''} ${n.acik ? 'acik' : ''}">${resim(n)}<span>${AD[n.id]}</span>${n.acik ? '<i>✓</i>' : M.kilit(n) ? '<i>🔒</i>' : ''}</button>`).join('');
    $('alarm').innerHTML = Array.from({ length: M.ALARM }, (_, i) => `<i class="${i < s.alarm ? 'dolu' : ''}"></i>`).join(''); $('alarm').setAttribute('aria-label', `${s.alarm}/${M.ALARM}`);
    $('canta').innerHTML = s.canta.map(e => `<b title="${ESYA[e][1]}" aria-label="${ESYA[e][1]}">${ESYA[e][0]}</b>`).join('') || `<small>${T('Boş', 'Empty')}</small>`;
    $('defter').textContent = T(`📓 Defter ${s.defter.length}`, `📓 Notes ${s.defter.length}`); $('ipucu').textContent = T(`💡 İpucu ${3 - s.ipucu}`, `💡 Hint ${3 - s.ipucu}`); $('ipucu').disabled = s.ipucu >= 3;
    A.ust(`🕵️ ${s.no}. ${innerWidth < 560 ? '' : T(['Eğitim Odası', 'Müdürün Ofisi', 'Gizli Laboratuvar', 'Gece Müzesi', 'Gece Treni', 'Denizaltı', 'Gökdelen', 'Yörünge Üssü'], ['Training Room', 'The Boss’s Office', 'Secret Lab', 'Night Museum', 'Night Train', 'Submarine', 'Skyscraper', 'Orbit Base'])[s.no - 1]}`);
  }
  function kapat() { $('pencere').hidden = true; t.acik = null; }
  function kart(baslik, ic, tamam = T('Tamam', 'OK')) {
    $('kart').innerHTML = `<h2>${baslik}</h2>${ic}<div class="satir"><button class="tus" id="kapatDugme">${tamam}</button></div>`; $('pencere').hidden = false; $('kapatDugme').onclick = kapat;
  }

  function bak(n) {
    const s = t.s, k = M.kilit(n); t.acik = n; t.yazilan = '';
    if (n.acik) { const q = n.icinde.filter(x => x.not).map(x => x.not); kart(AD[n.id], q.length ? notlar(q) : `<p>${T('Burada başka bir şey yok.', 'Nothing more here.')}</p>`); return; }
    if (k) { kilitli(n, k); return; }
    const ic = M.ac(s, n); goster();
    if (s.durum === 'kazandi') { kapat(); kacti(); return; }
    Ses.cal(ic.length ? 'hediye' : 'dur');
    kart(AD[n.id], ic.length ? ic.map(q => (q.esya ? `<p class="verilen">${ESYA[q.esya][0]}</p><p>${T(`${ESYA[q.esya][1]} buldun!`, `You found: ${ESYA[q.esya][1]}!`)}</p>` : `<p>${T('Bir ipucu buldun!', 'You found a clue!')}</p>${notlar([q.not])}`)).join('') : `<p>${T('Burada bir şey yok. Ajanlar her yere bakar!', 'Nothing here. Agents look everywhere!')}</p>`);
  }
  function kilitli(n, k) {
    const s = t.s, kalan = n.kilit.length > 1 ? `<p>${T(`Burada ${n.kilit.length} kilit var.`, `There are ${n.kilit.length} locks here.`)}</p>` : '';
    if (k.t === 'esya') {
      const ne = { izgara: T('Vidalı. Elle açılmaz.', 'It has screws. You can’t open it by hand.'), duvar: T('Duvar boş görünüyor… Belki özel bir ışıkla?', 'The wall looks empty… Maybe with a special light?'), radyo: T('Telsiz çalışmıyor, gücü bitmiş.', 'The radio is dead. No power.'), kapi: T('Kapıda bir kart okuyucu var.', 'The door has a card reader.') }[n.tur === 'duvar' && !k.esya.includes('fener') ? 'x' : n.tur] || (n.tur === 'duvar' ? T('Bir şey daha lazım.', 'You need one more thing.') : T('Anahtar deliği var.', 'It has a keyhole.'));
      kart(`🔒 ${AD[n.id]}`, `${kalan}<p>${ne}</p><p>${s.canta.length ? T('Çantandan ne kullanacaksın?', 'What will you use from your bag?') : T('Çantan boş. Önce odaya bak.', 'Your bag is empty. Look around first.')}</p><div class="satir">${s.canta.map(e => `<button class="tus" data-e="${e}">${ESYA[e][0]} ${ESYA[e][1]}</button>`).join('')}</div>`, T('Geri', 'Back'));
    } else if (k.t === 'kod') {
      const yuva = k.yuva.map((y, i) => `<div><u style="${y.renk !== undefined ? `background:${RENK[y.renk]}` : ''}" ${y.renk !== undefined ? `aria-label="${RENK_AD[y.renk]}"` : ''}>${y.sembol !== undefined ? SEMBOL[y.sembol] : y.simge || ''}</u><b>${t.yazilan[i] || ''}</b></div>`).join('');
      kart(`🔢 ${AD[n.id]}`, `${kalan}<div class="yuvalar">${yuva}</div><div class="tuslar">${[1, 2, 3, 4, 5, '⌫', 6, 7, 8, 9, 0, '✓'].map(x => `<button class="tus" data-t="${x}" ${x === '✓' ? 'style="background:#12805a"' : ''} aria-label="${x === '⌫' ? T('Sil', 'Delete') : x === '✓' ? T('Dene', 'Try') : x}">${x}</button>`).join('')}</div>${s.defter.length ? notlar(s.defter) : `<p>${T('Şifreyi bilmiyorsun. Önce ipucu ara.', 'You don’t know the code yet. Look for clues first.')}</p>`}`, T('Geri', 'Back'));
    } else if (k.t === 'isik') {
      kart(`💡 ${AD[n.id]}`, `<p>${T('Bütün lambaları yak!', 'Turn on all the lamps!')}</p><div class="izgara" style="grid-template-columns:repeat(${k.en},auto)">${k.hal.map((a, i) => `<button class="lamba ${a ? 'yanik' : ''}" data-b="${i}" aria-label="${i + 1}: ${a ? T('açık', 'on') : T('kapalı', 'off')}"></button>`).join('')}</div>`, T('Geri', 'Back'));
    } else kart(`🔴 ${AD[n.id]}`, `${kalan}<p>${T('Aynalara dokun, ışığı yeşil alıcıya ulaştır.', 'Tap the mirrors. Send the light to the green target.')}</p>${lazerCiz(k)}`, T('Geri', 'Back'));
  }
  function lazerCiz(k) {
    const B = 60, { iz } = M.lazerIz(k), m = v => v * B + B * 1.5, kes = ([x, y]) => `${Math.max(B * 0.5, Math.min(m(k.en) - B * 0, m(x)))} ${m(y)}`;
    let g = '';
    for (let y = 0; y < k.boy; y++) for (let x = 0; x < k.en; x++) {
      const i = y * k.en + x, a = k.ayna[i], X = m(x), Y = m(y);
      g += `<rect x="${X - 28}" y="${Y - 28}" width="56" height="56" rx="8" fill="${a ? '#26336b' : '#0d1230'}"/>`;
    }
    g += `<path d="M${iz.map(kes).join('L')}" fill="none" stroke="#ff3d55" stroke-width="12" opacity=".25"/><path d="M${iz.map(kes).join('L')}" fill="none" stroke="#ff6b7d" stroke-width="4"/>`;
    k.ayna.forEach((a, i) => { if (!a) return; const X = m(i % k.en), Y = m(Math.floor(i / k.en)); g += `<g role="button" tabindex="0" data-b="${i}" aria-label="${T('Ayna', 'Mirror')} ${a === 1 ? '/' : '\\'}"><rect x="${X - 29}" y="${Y - 29}" width="58" height="58" fill="transparent"/><path d="${a === 1 ? `M${X - 19} ${Y + 19}L${X + 19} ${Y - 19}` : `M${X - 19} ${Y - 19}L${X + 19} ${Y + 19}`}" stroke="#bfe9ff" stroke-width="9" stroke-linecap="round"/></g>`; });
    g += `<path d="M6 ${m(k.giris) - 16}H34V${m(k.giris) + 16}H6Z" fill="#ff3d55"/><circle cx="${m(k.hedef[0])}" cy="${m(k.hedef[1])}" r="17" fill="#0d1230" stroke="#2fe07f" stroke-width="7"/><circle cx="${m(k.hedef[0])}" cy="${m(k.hedef[1])}" r="6" fill="#2fe07f"/>`;
    return `<svg id="lazer" viewBox="0 0 ${(k.en + 2) * B} ${(k.boy + 2) * B}">${g}</svg>`;
  }
  function acildi(n) { Ses.cal('teslim'); goster(); bak(n); }

  $('oda').onclick = e => { const d = e.target.closest('button'); if (d && A.oynuyor()) bak(t.s.nesne[d.dataset.n]); };
  $('kart').onclick = e => {
    const d = e.target.closest('[data-e],[data-t],[data-b]'), n = t.acik, s = t.s; if (!d || !n || !A.oynuyor()) return;
    if (d.dataset.e) {
      if (!M.esyaDene(s, n, d.dataset.e)) { Ses.cal('yanlis'); A.mesaj(T('Bu burada işe yaramadı.', 'That did not work here.')); return; }
      Ses.cal('isik'); goster(); if (M.kilit(n)?.t === 'esya') kilitli(n, M.kilit(n)); else acildi(n);
    } else if (d.dataset.b) { Ses.cal('dur'); if (M.bas(s, n, +d.dataset.b)) { const k = n; A.mesaj(T('Açıldı!', 'It’s open!')); acildi(k); } else kilitli(n, M.kilit(n)); } else tus(d.dataset.t);
  };
  function tus(x) {
    const n = t.acik, k = n && M.kilit(n), s = t.s; if (k?.t !== 'kod') return;
    if (x === '⌫') t.yazilan = t.yazilan.slice(0, -1);
    else if (x === '✓') {
      if (t.yazilan.length < k.yuva.length) { A.mesaj(T('Bütün kutuları doldur.', 'Fill all the boxes.')); return; }
      if (M.kodDene(s, n, t.yazilan)) { acildi(n); return; }
      t.yazilan = ''; goster(); Ses.cal('yanlis');
      if (s.durum === 'yakalandi') { kapat(); A.kaybet({ baslik: T('🚨 Alarm çaldı!', '🚨 The alarm went off!'), yazi: [T('Güvenlik seni buldu. Ajanlar pes etmez: şifreler değişti, yeniden dene!', 'Security found you. Agents never give up: the codes are new, try again!')] }); return; }
      A.mesaj(T('Yanlış şifre! Alarm yükseldi.', 'Wrong code! The alarm went up.')); $('kart').classList.remove('sars'); void $('kart').offsetWidth; if (!A.sakin) $('kart').classList.add('sars');
    } else if (t.yazilan.length < k.yuva.length) { t.yazilan += x; Ses.cal('yana'); }
    kilitli(n, k);
  }
  addEventListener('keydown', e => {
    if (!A.oynuyor() || $('pencere').hidden) return;
    if (/^\d$/.test(e.key)) tus(e.key); else if (e.key === 'Backspace') tus('⌫'); else if (e.key === 'Enter' && M.kilit(t.acik || { kilit: [] })?.t === 'kod') { e.preventDefault(); tus('✓'); } else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.b && e.target.tagName === 'g') $('kart').onclick(e);
  });
  $('pencere').onclick = e => { if (e.target === $('pencere')) kapat(); };
  $('defter').onclick = () => { if (A.oynuyor()) kart(`📓 ${T('Ajan defteri', 'Agent notebook')}`, t.s.defter.length ? notlar(t.s.defter) : `<p>${T('Henüz ipucu yok.', 'No clues yet.')}</p>`); };
  // İpucu cevabı söylemez: nereye bakılacağını gösterir
  $('ipucu').onclick = () => {
    const q = A.oynuyor() && t.s.ipucu < 3 && M.siradaki(t.s); if (!q) return;
    t.s.ipucu++; goster(); Ses.cal('isik'); const ad = AD[q.n.id];
    const yazi = { bak: T(`Buraya daha bakmadın: ${ad}.`, `Look here: ${ad}.`), esya: T(`Çantandaki bir eşya buraya uyar: ${ad}.`, `Something in your bag works here: ${ad}.`), kod: T(`Bunun bütün ipuçları defterinde: ${ad}. Üstteki işaretlere bak.`, `You have all the clues for this: ${ad}. Look at the signs on top.`), bas: T(`Bu bulmacayı çözebilirsin: ${ad}.`, `You can solve this puzzle: ${ad}.`) }[q.is];
    A.mesaj('💡 ' + yazi, 5); document.querySelector(`#oda [data-n="${q.n.id}"]`)?.classList.add('parla');
  };
  function kacti() {
    const s = t.s, sn = Math.round(s.sure); A.sac(innerWidth / 2, innerHeight / 2, RENK, 50);
    A.gec(() => A.kazan({ yildiz: M.yildiz(s), puan: M.puan(s), baslik: s.no === M.ODA ? T('Görev tamam, süper ajan!', 'Mission complete, super agent!') : T('Kaçtın!', 'You escaped!'), yazi: [`⏱ ${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')} · 🚨 ${s.alarm} · 💡 ${s.ipucu}`, ...(M.yildiz(s) < 3 ? [T('3 yıldız için en fazla 1 yanlış ya da ipucu.', 'For 3 stars: 1 mistake or hint at most.')] : [])] }), 0.9);
  }
  addEventListener('resize', () => { if (t.s && A.oynuyor()) goster(); });
})();
