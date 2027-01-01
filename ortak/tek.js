// Tek kişilik yeni oyunların ortak iskeleti: bölüm menüsü, tanıtım, mola, sonuç, yıldız, skor, çizim döngüsü.
// Tek.kur({ id, skorNo, simge, baslik, anlat, adlar, yeni(n), basla(n), adim(dt), ciz(c, en, boy, saat, dt), ekran(acik), dur(), devam(), muzik })
const Tek = {
  kur(O) {
    const $ = id => document.getElementById(id);
    document.body.insertAdjacentHTML('afterbegin', `<canvas id="tuval" aria-label="${O.baslik}"></canvas>
      <div class="gosterge" id="gosterge" hidden><span class="rozet" id="ust"></span><span class="bosluk"></span>
      <a class="rozet ev" href="index.html" aria-label="${T('Ana sayfa', 'Home')}">🏠</a><button class="rozet" id="sesDugme" aria-label="${T('Sesi aç veya kapat', 'Sound on or off')}"></button><button class="rozet" id="duraklat" aria-label="${T('Duraklat', 'Pause')}">⏸</button></div>
      <p id="mesaj" role="status" hidden></p>`);
    document.body.insertAdjacentHTML('beforeend', '<div class="perde" id="perde"><div class="pano" id="pano"></div></div>');
    const tuval = $('tuval'), c = tuval.getContext('2d'), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kayit = Kayit.veri[O.id] = { acik: 1, yildiz: {}, ...Kayit.veri[O.id] }, SON = O.adlar.length;
    let no = 1, oynuyor = false, acik = false, saat = 0, tur = 0, parcalar = [], sonra = [], mesajSure = 0;

    const pano = (html, dugmeler) => { if (oynuyor) O.dur?.(); oynuyor = false; Pano.ac(html, dugmeler); };
    function ekran(a) { acik = a; $('gosterge').hidden = !a; if (!a) $('mesaj').hidden = true; O.ekran?.(a); }
    const skorTablosu = () => { ekran(false); Pano.skorTablosu(menu); }, isimSor = () => { ekran(false); Pano.isimSor(menu); };

    function menu() {
      if (!Kayit.oyuncu()) { isimSor(); return; }
      ekran(false); tur++; sonra = [];
      const dugmeler = { oyuncu: isimSor, skor: skorTablosu };
      const satirlar = O.adlar.map((ad, i) => {
        const n = i + 1, a = n <= kayit.acik;
        if (a) dugmeler['b' + n] = () => tanit(n);
        return `<button id="b${n}" ${a ? '' : 'disabled'} class="${n === kayit.acik && !kayit.yildiz[n] ? 'siradaki' : ''}"><span>${n}.</span><span>${ad}</span><span>${a ? '⭐'.repeat(kayit.yildiz[n] || 0) || T('Oyna', 'Play') : '🔒'}</span></button>`;
      }).join('');
      if (O.ek) dugmeler.ek = () => basla(0);                           // bölümsüz, serbest oyun (bölüm no 0)
      pano(`<h1>${O.simge} ${O.baslik}</h1><p>${O.anlat}</p>
        <div class="oyuncu"><button class="dugme sade" id="oyuncu">✏️ ${Kayit.oyuncu()}</button><button class="dugme sade" id="skor">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button></div>
        ${O.ek ? `<p><button class="dugme" id="ek">${O.ek}</button></p>` : ''}<div class="bolumler">${satirlar}</div><a class="dugme sade" href="index.html">${T('Ana menü', 'Main menu')}</a>`, dugmeler);
    }
    function tanit(n) {
      Ses.baslat(); ekran(false); no = n;
      pano(`<h1>${n}. ${O.adlar[n - 1]}</h1><ul class="yeni">${O.yeni(n).map(y => `<li>${y}</li>`).join('')}</ul>
        <div class="dugmeler"><button class="dugme" id="d1">${T('Başla!', 'Start!')}</button><button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`, { d1: () => basla(n), d2: menu });
    }
    function basla(n) {
      Ses.baslat(); no = n; tur++; sonra = []; parcalar = []; $('mesaj').hidden = true;
      O.basla(n); ekran(true); devam();
    }
    function devam() { Pano.kapat(); if (O.muzik === false) Ses.muzik(false); oynuyor = true; O.devam?.(); }
    function duraklat() {
      if (!oynuyor) return;
      pano(`<h1>${T('Mola!', 'Break time!')}</h1>${O.muzik === false ? '' : '<p><button class="dugme sade" id="d3"></button></p>'}
        <div class="dugmeler"><button class="dugme" id="d1">${T('Devam et', 'Continue')}</button><button class="dugme sade" id="d4">${T('Baştan başla', 'Start again')}</button><button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`,
      { d1: devam, d2: menu, d4: () => basla(no) });
      if (O.muzik !== false) Pano.muzikDugmesi('d3');
    }

    // yazi: panoda görünecek satırlar (HTML)
    function kazan({ yildiz, puan, baslik = T('Başardın!', 'You did it!'), yazi = [] }) {
      const son = no === SON, sira = O.skorNo + no, eski = ((Kayit.veri.skorlar || {})[Kayit.oyuncu()] || {})[sira] || 0;
      puan = Math.max(100, Math.min(1000, Math.round(puan)));
      kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
      kayit.acik = Math.max(kayit.acik, Math.min(no + 1, SON));
      Kayit.veri.yildiz += yildiz * 5; Kayit.sakla();
      Skor.ekle(Kayit.oyuncu(), sira, puan);
      Ses.cal('kazanma'); ekran(false);
      pano(`<h1>${baslik}</h1><p class="buyukYildiz" aria-label="${T(`${yildiz} yıldız`, `${yildiz} stars`)}">${'⭐'.repeat(yildiz)}<i>${'⭐'.repeat(3 - yildiz)}</i></p>
        ${yazi.map(y => `<p>${y}</p>`).join('')}<p><b>🏆 ${T(`${puan} puan`, `${puan} points`)}${eski && puan > eski ? T(' – yeni rekorun!', ' – your new record!') : ''}</b></p>
        <div class="dugmeler">${son ? '' : `<button class="dugme" id="d1">${T('Sonraki bölüm', 'Next level')}</button>`}<button class="dugme sade" id="d2">${T('Tekrar oyna', 'Play again')}</button><button class="dugme sade" id="d3">${T('Bölümler', 'Levels')}</button></div>`,
      { ...(!son && { d1: () => tanit(no + 1) }), d2: () => basla(no), d3: menu });
    }
    function kaybet({ baslik, yazi = [] }) {
      Ses.cal('dusme'); ekran(false);
      pano(`<h1>${baslik}</h1>${yazi.map(y => `<p>${y}</p>`).join('')}<div class="dugmeler"><button class="dugme" id="d1">${T('Tekrar dene', 'Try again')}</button><button class="dugme sade" id="d2">${T('Bölümler', 'Levels')}</button></div>`, { d1: () => basla(no), d2: menu });
    }

    $('duraklat').onclick = duraklat;
    const sesYaz = () => { $('sesDugme').textContent = Kayit.veri.ses ? '🔊' : '🔇'; };
    $('sesDugme').onclick = () => { Ses.baslat(); Ses.degistir(); sesYaz(); }; sesYaz();
    addEventListener('keydown', e => { if (e.key === 'Escape') duraklat(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { duraklat(); Ses.muzik(false); } });

    let onceki = 0;
    function dongu(ms) {
      requestAnimationFrame(dongu);
      const dt = Math.min(0.05, Math.max(0, (ms - onceki) / 1000)); onceki = ms; saat += dt;
      if (oynuyor) {
        O.adim?.(dt);
        for (const q of sonra) q.t -= dt;
        const hazir = sonra.filter(q => q.t <= 0); sonra = sonra.filter(q => q.t > 0);
        for (const q of hazir) if (q.tur === tur) q.is();
      }
      if (mesajSure > 0 && (mesajSure -= dt) <= 0) $('mesaj').hidden = true;
      const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), pw = Math.round(w * d), ph = Math.round(h * d);
      if (tuval.width !== pw || tuval.height !== ph) { tuval.width = pw; tuval.height = ph; }
      c.setTransform(d, 0, 0, d, 0, 0);
      O.ciz(c, w, h, sakin ? 0 : saat, dt, acik);
      for (const q of parcalar) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.omur -= dt; c.globalAlpha = Math.max(0, Math.min(1, q.omur * 2)); c.fillStyle = q.renk; c.fillRect(q.x - 3, q.y - 3, 6, 6); }
      c.globalAlpha = 1; parcalar = parcalar.filter(q => q.omur > 0);
    }
    const api = {
      $, kayit, sakin, menu, kazan, kaybet, duraklat, oynuyor: () => oynuyor, no: () => no,
      ust(yazi) { if ($('ust').textContent !== yazi) $('ust').textContent = yazi; },
      mesaj(yazi, sure = 2.4) { $('mesaj').textContent = yazi; $('mesaj').hidden = false; mesajSure = sure; },
      gec(is, sn) { sonra.push({ is, t: sn, tur }); },                  // yalnızca oyun sürerken sayar, bölüm değişince iptal olur
      sac(x, y, renkler, adet = 14) { if (!sakin) for (let i = 0; i < adet; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 170; parcalar.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, omur: 0.5 + Math.random() * 0.5, renk: renkler[i % renkler.length] }); } },
    };
    queueMicrotask(() => { requestAnimationFrame(dongu); menu(); });
    return api;
  },
};
