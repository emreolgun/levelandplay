// Oyunların ortak karakterleri: Karamel (ren geyiği), Paytak (penguen), Yeti.
// Hepsi ayaklarının ortası (x, y) olacak şekilde, sağa bakarak çizilir.
//
// KENDİ ÇİZİMLERİMİZ: resmi (arka planı saydam PNG) "cizimler" klasörüne koyup
// aşağıya dosya adını yazınca oyun otomatik olarak o resmi kullanır.
// Örnek: karamel: 'cizimler/karamel.png'
const CIZIMLER = {
  karamel: null,
  paytak: null,
  yeti: null,
};

const Karakterler = (() => {
  const boylar = { karamel: 96, paytak: 66, yeti: 150 };
  const resimler = {};
  for (const ad in CIZIMLER) {
    if (!CIZIMLER[ad]) continue;
    const r = new Image();
    r.src = CIZIMLER[ad];
    resimler[ad] = r;
  }

  function resimle(c, ad) {
    const r = resimler[ad];
    if (!r || !r.complete || !r.naturalWidth) return false;
    const h = boylar[ad], w = h * r.naturalWidth / r.naturalHeight;
    c.drawImage(r, -w / 2, -h, w, h);
    return true;
  }

  function elips(c, x, y, rx, ry, renk, aci = 0) {
    c.fillStyle = renk;
    c.beginPath();
    c.ellipse(x, y, rx, ry, aci, 0, Math.PI * 2);
    c.fill();
  }

  function cizgi(c, noktalar, kalinlik, renk) {
    c.strokeStyle = renk;
    c.lineWidth = kalinlik;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    noktalar.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }

  function yerlestir(c, x, y, olcek, aci, ciz) {
    c.save();
    c.translate(x, y);
    c.scale(olcek, olcek);
    if (aci) c.rotate(aci);
    ciz();
    c.restore();
  }

  // ---------- Ortak parçalar ----------
  function goz(c, x, y, r) {
    elips(c, x, y, r, r * 1.2, '#fff');
    elips(c, x + r * 0.28, y + r * 0.1, r * 0.64, r * 0.85, '#1d1420');
    elips(c, x + r * 0.5, y - r * 0.25, r * 0.25, r * 0.25, '#fff');
  }

  // Karar: burun hep siyah ve ışıl ışıl
  function burun(c, x, y, r) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    elips(c, x, y, r * 2.6, r * 2.6, g);
    elips(c, x, y, r, r * 0.87, '#0d0b12');
    elips(c, x - r * 0.3, y - r * 0.35, r * 0.33, r * 0.25, '#fff');
  }

  function bacak(c, x, ust, f, { faz, hava }, kalin, renk, ayak) {
    const s = hava ? (x > 0 ? 0.9 : -0.9) : Math.sin(faz + f) * 0.6;
    const ax = x + Math.sin(s) * ust * 0.8, ay = hava ? -ust * 0.35 : Math.min(-3, -Math.max(0, Math.cos(faz + f)) * 7);
    cizgi(c, [[x, -ust], [(x + ax) / 2 + 2, (ay - ust) / 2], [ax, ay]], kalin, renk);
    elips(c, ax + 1, ay, kalin * 0.72, kalin * 0.5, ayak);
  }

  // Kenarı yumak yumak, tüylü yuvarlak
  function yumak(c, x, y, rx, ry, renk, adet, tuy) {
    elips(c, x, y, rx, ry, renk);
    for (let i = 0; i < adet; i++) {
      const a = i / adet * Math.PI * 2;
      elips(c, x + Math.cos(a) * rx, y + Math.sin(a) * ry, tuy, tuy, renk);
    }
  }

  // ---------- Mevsimlik kıyafetler ----------
  // Kış: atkı, bere, kulaklık. İlkbahar: kep ya da çiçekli taç (oyuncu seçer). Yaz: hasır şapka, güneş gözlüğü. Sonbahar: yağmur şapkası, atkı.
  const KIS = Mevsim.ad === 'kis', ATKI = KIS || Mevsim.ad === 'sonbahar';
  // Seçim yoksa karışık: ana karakterde kep, ötekilerde çiçekli taç
  const kepli = kim => ({ kep: true, tac: false })[Kayit.veri.bahar] ?? kim === 'karamel';
  function kep(c, x, y, r, renk) {
    c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill();
    cizgi(c, [[x + r * 0.3, y], [x + r * 1.55, y + r * 0.12]], r * 0.28, renk);
    cizgi(c, [[x - r * 0.9, y - r * 0.08], [x + r * 0.9, y - r * 0.08]], r * 0.14, 'rgba(0,0,0,.2)');
    elips(c, x, y - r * 0.5, r * 0.24, r * 0.24, '#fff');
    elips(c, x, y - r, r * 0.14, r * 0.1, '#fff');
  }
  function sapka(c, x, y, r, renk, kim) {
    if (Mevsim.ad === 'ilkbahar' && kepli(kim)) { kep(c, x, y, r, renk); return; }
    if (Mevsim.ad === 'ilkbahar') {
      const cicekler = [renk, '#ffd1e0', '#ffffff', '#c39bf0', renk];
      c.strokeStyle = '#3c9a4b'; c.lineWidth = r * 0.28; c.lineCap = 'round';
      c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, Math.PI, 0); c.stroke();
      cicekler.forEach((q, i) => {
        const a = Math.PI * (1 + i / 4), fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * 0.35, b = r * 0.19;
        for (let k = 0; k < 5; k++) elips(c, fx + Math.cos(k * 1.257) * b, fy + Math.sin(k * 1.257) * b, b * 0.85, b * 0.85, q);
        elips(c, fx, fy, b * 0.7, b * 0.7, '#ffc933');
      });
    }
    if (Mevsim.ad === 'yaz') {
      elips(c, x, y, r * 1.55, r * 0.3, '#d9a94e');
      c.fillStyle = '#f0c96e'; c.beginPath(); c.ellipse(x, y, r * 0.9, r * 0.95, 0, Math.PI, 0); c.closePath(); c.fill();
      cizgi(c, [[x - r * 0.8, y - r * 0.16], [x + r * 0.8, y - r * 0.16]], r * 0.26, renk);
    }
    if (Mevsim.ad === 'sonbahar') {
      c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill();
      cizgi(c, [[x - r * 1.5, y + r * 0.28], [x - r, y], [x + r, y], [x + r * 1.35, y + r * 0.12]], r * 0.3, renk);
      cizgi(c, [[x - r * 0.95, y - r * 0.12], [x + r * 0.95, y - r * 0.12]], r * 0.13, 'rgba(0,0,0,.22)');
      elips(c, x - r * 0.35, y - r * 0.6, r * 0.2, r * 0.13, 'rgba(255,255,255,.55)', -0.5);
    }
  }
  // Yandan bakan tek gözlülerde camdan arkaya bir sap uzanır
  function gozluk(c, gozler, r, onden) {
    if (Mevsim.ad !== 'yaz') return;
    const [x, y] = gozler[0], son = gozler[gozler.length - 1];
    cizgi(c, gozler.length > 1 ? [[x, y - r * 0.3], [son[0], son[1] - r * 0.3]] : [[x + (onden ? r * 1.9 : 0), y - r * 0.3], [x - r * (onden ? 1.9 : 2.6), y - r * (onden ? 0.3 : 0.5)]], r * 0.3, '#1d1420');
    for (const [gx, gy] of gozler) { elips(c, gx, gy, r, r * 0.9, '#1d2338'); elips(c, gx - r * 0.3, gy - r * 0.3, r * 0.34, r * 0.18, 'rgba(255,255,255,.65)', -0.5); }
  }
  // Her görünüm için: şapkanın yeri [x, y, yarıçap], gözler, gözlük camı. Yeni görünüm eklersen buraya da yaz.
  const GIYSI = {
    karamel: {
      klasik: [[31, -78, 11], [[37, -71]], 6.5], tombis: [[13, -78, 18], [[18, -61], [34, -63]], 9], zarif: [[30, -91, 9], [[36, -85]], 5.5],
      pofuduk: [[29, -81, 13], [[34, -69]], 7], tilki: [[30, -79, 11], [[35, -72]], 6.5], tavsan: [[32, -77, 11], [[35, -68]], 7], kedi: [[31, -79, 12], [[26, -69], [41, -70]], 7],
    },
    paytak: {
      klasik: [null, [[-2, -42], [10, -42]], 6.5], minik: [null, [[-5, -36], [9, -36]], 7.5], imparator: [null, [[6, -62]], 5.5],
      baykus: [null, [[-9, -42], [9, -42]], 9], sincap: [null, [[-3, -45], [11, -45]], 6.5], robot: [null, [[-8, -45], [8, -45]], 7],
    },
    yeti: {
      klasik: [[0, -125, 24], [[-13, -96], [13, -96]], 11], ponpon: [[0, -118, 30], [[-12, -81], [12, -81]], 10], buzdev: [[0, -124, 30], [[-15, -91], [15, -91]], 12],
      tekgoz: [[0, -107, 28], [[0, -84]], 19], ejderha: [[0, -121, 19], [[-13, -108], [13, -108]], 10.5], kardanadam: [[0, -120, 20], [[-10, -107], [10, -107]], 9], bulut: [[4, -119, 24], [[-14, -86], [14, -86]], 11.5],
    },
  };
  const SAPKA_RENGI = { karamel: Mevsim.ad === 'sonbahar' ? '#f7b81e' : '#12a594', paytak: '#d92f3a', yeti: '#3a86ff' };
  function giydir(c, kim, gorunum, dy = 0) {
    const g = GIYSI[kim][gorunum];
    if (KIS || !g) return;
    c.save(); c.translate(0, dy);
    gozluk(c, g[1], g[2], kim === 'yeti');
    if (g[0]) sapka(c, ...g[0], SAPKA_RENGI[kim], kim);
    c.restore();
  }

  const KARAMEL = {
    tombis(c, p) {
      const g = '#d08a48', koyu = '#96592a', acik = '#f6d9b0';
      bacak(c, -14, 18, Math.PI, p, 9, koyu, '#4a2a14'); bacak(c, 8, 18, 0.6, p, 9, koyu, '#4a2a14');
      elips(c, -25, -33, 7, 6, acik);
      elips(c, -5, -26, 23, 17, g); elips(c, -3, -20, 15, 9, acik);
      bacak(c, -17, 16, 0, p, 9, g, '#4a2a14'); bacak(c, 11, 16, Math.PI + 0.6, p, 9, g, '#4a2a14');
      if (ATKI) {
        cizgi(c, [[-4, -37], [-22, -36 + Math.sin(p.faz) * 4]], 9, '#b3202c');
        cizgi(c, [[-2, -38], [26, -33]], 10, '#e2343f');
      }
      for (const x of [4, 22]) { cizgi(c, [[x, -78], [x - 3, -92]], 7, '#e3bd8b'); cizgi(c, [[x - 1, -85], [x + 7, -91]], 6, '#e3bd8b'); }
      elips(c, -9, -70, 11, 6, koyu, 0.6); elips(c, -9, -69, 7, 3.5, '#f2b8a0', 0.6);
      elips(c, 14, -59, 27, 24, g);
      elips(c, 31, -50, 14, 11, acik);
      goz(c, 17, -62, 8); goz(c, 33, -64, 6.5);
      elips(c, 12, -47, 5.5, 3.5, 'rgba(232,90,80,.5)');
      c.strokeStyle = '#7a4420'; c.lineWidth = 2; c.beginPath(); c.arc(34, -46, 5, 0.3, 2.6); c.stroke();
      burun(c, 41, -54, 7);
    },
    zarif(c, p) {
      const g = '#b9743a', koyu = '#87501f', acik = '#f3d3a6';
      bacak(c, -18, 46, Math.PI, p, 5.5, koyu, '#3c2210'); bacak(c, 15, 46, 0.6, p, 5.5, koyu, '#3c2210');
      elips(c, -27, -58, 8, 4, acik, 0.7);
      elips(c, 0, -52, 27, 13, g); elips(c, 2, -46, 19, 6, acik);
      for (const [x, y] of [[-16, -57], [-8, -60], [-10, -52], [0, -58], [8, -60]]) elips(c, x, y, 2.3, 2.3, '#fff0d8');
      bacak(c, -21, 44, 0, p, 5.5, g, '#3c2210'); bacak(c, 18, 44, Math.PI + 0.6, p, 5.5, g, '#3c2210');
      cizgi(c, [[19, -56], [28, -80]], 11, g);
      const renk = ['#ff5d5d', '#ffd166', '#5fd39a', '#6cb8ff'];
      for (const dx of [-4, 4]) {
        cizgi(c, [[28 + dx, -88], [20 + dx * 2, -102], [25 + dx * 2, -116]], 3, '#d9b07c');
        cizgi(c, [[21 + dx * 2, -101], [10 + dx * 2, -107]], 2.6, '#d9b07c');
        elips(c, 25 + dx * 2, -117, 3.4, 3.4, renk[dx > 0 ? 0 : 1]); elips(c, 10 + dx * 2, -108, 3.4, 3.4, renk[dx > 0 ? 2 : 3]);
      }
      elips(c, 18, -87, 9, 4, koyu, 0.3);
      elips(c, 33, -84, 13, 9.5, g, 0.2); elips(c, 44, -79, 9, 6, acik, 0.2);
      goz(c, 35, -86, 4.6);
      cizgi(c, [[32, -92], [29, -95]], 1.8, '#1d1420'); cizgi(c, [[35, -93], [34, -96]], 1.8, '#1d1420');
      if (ATKI) {
        cizgi(c, [[18, -62], [2, -66 + Math.sin(p.faz) * 4], [-10, -61]], 6, '#1f5fb0');
        cizgi(c, [[17, -64], [30, -60]], 8, '#3a86ff');
      }
      burun(c, 51, -82, 5.2);
    },
    pofuduk(c, p) {
      const g = '#80502e', koyu = '#5f3a20', krem = '#f1dcc0';
      for (const [x, f] of [[-15, Math.PI], [13, 0.6]]) bacak(c, x, 26, f, p, 11, koyu, '#cdb391');
      elips(c, -31, -42, 8, 8, krem);
      yumak(c, -2, -38, 24, 14, g, 14, 7);
      for (const [x, f] of [[-18, 0], [17, Math.PI + 0.6]]) bacak(c, x, 24, f, p, 11, g, krem);
      yumak(c, 17, -46, 11, 12, krem, 10, 6);
      for (const dx of [-6, 5]) {
        cizgi(c, [[27 + dx, -78], [20 + dx * 1.6, -92], [24 + dx * 1.6, -102]], 7, '#d5ab78');
        cizgi(c, [[21 + dx * 1.6, -91], [10 + dx * 1.6, -95]], 6, '#d5ab78');
      }
      yumak(c, 30, -67, 14, 12, g, 12, 5);
      elips(c, 43, -61, 11, 9, krem);
      if (KIS) { // kulaklık
        cizgi(c, [[17, -76], [24, -85], [36, -85]], 4, '#a31d27');
        elips(c, 18, -69, 9, 10, '#e2343f'); elips(c, 18, -69, 5, 6, '#ff8088');
      } else elips(c, 18, -72, 9, 5, koyu, 0.5);
      goz(c, 33, -70, 5.6);
      c.strokeStyle = '#5f3a20'; c.lineWidth = 2; c.beginPath(); c.arc(44, -58, 4.5, 0.3, 2.4); c.stroke();
      burun(c, 52, -65, 6.2);
    },
  };

  function atki(c, p, koyu, acik) {
    if (!ATKI) return;
    cizgi(c, [[17, -50], [2, -54 + Math.sin(p.faz * 0.8) * 4], [-10, -50]], 7, koyu);
    cizgi(c, [[15, -52], [31, -47]], 9, acik);
  }
  function ucgen(c, noktalar, renk) {
    c.fillStyle = renk; c.beginPath(); noktalar.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  }

  // ---------- Ren geyiği olmayan ana karakterler ----------
  Object.assign(KARAMEL, {
    tilki(c, p) {
      const g = '#ef7d2d', koyu = '#c25a15', ayak = '#4a2413', sal = Math.sin(p.faz) * 5;
      bacak(c, -15, 28, Math.PI, p, 7, koyu, ayak); bacak(c, 14, 28, 0.6, p, 7, koyu, ayak);
      c.save(); c.translate(-24, -36); c.rotate(0.35 + sal * 0.03);
      elips(c, -18, -6, 22, 11, g); elips(c, -33, -6, 9, 8, '#fff'); c.restore();
      elips(c, 0, -36, 27, 14, g); elips(c, 4, -30, 18, 8, '#fff3e4');
      bacak(c, -18, 27, 0, p, 7, g, ayak); bacak(c, 17, 27, Math.PI + 0.6, p, 7, g, ayak);
      cizgi(c, [[18, -42], [27, -56]], 15, g);
      atki(c, p, '#1f7a52', '#2f9e6e');
      ucgen(c, [[17, -76], [20, -98], [32, -80]], koyu); ucgen(c, [[28, -80], [36, -99], [44, -77]], g); ucgen(c, [[32, -81], [36, -92], [41, -79]], '#4a2413');
      elips(c, 31, -68, 17, 14, g);
      ucgen(c, [[30, -58], [34, -70], [59, -62]], '#fff3e4'); elips(c, 36, -61, 12, 6.5, '#fff3e4');
      goz(c, 34, -73, 5);
      burun(c, 57, -63, 5);
    },
    tavsan(c, p) {
      const g = '#e9e4f2', golge = '#c5bcd8', sal = Math.sin(p.faz) * 4;
      bacak(c, -13, 22, Math.PI, p, 8, golge, golge); bacak(c, 12, 22, 0.6, p, 7, golge, golge);
      elips(c, -28, -36, 9, 9, '#fff');
      elips(c, -4, -32, 26, 18, g); elips(c, 0, -25, 17, 9, '#fff');
      bacak(c, -18, 20, 0, p, 10, g, '#fff'); bacak(c, 15, 22, Math.PI + 0.6, p, 7, g, '#fff');
      cizgi(c, [[16, -42], [24, -54]], 15, g);
      for (const [x, renk, ic] of [[17, golge, '#e7a9bd'], [29, g, '#f7bfd0']]) {
        c.save(); c.translate(x, -74); c.rotate(-0.3 + sal * 0.03); elips(c, 0, -20, 7.5, 24, renk); elips(c, 1, -19, 3.8, 18, ic); c.restore();
      }
      atki(c, p, '#6a3fb0', '#8f5fd6');
      elips(c, 30, -65, 17, 15, g);
      elips(c, 42, -58, 9, 7, '#fff');
      goz(c, 33, -69, 6);
      elips(c, 28, -57, 5, 3, 'rgba(240,110,140,.45)');
      c.fillStyle = '#fff'; c.fillRect(42, -54, 4, 6); c.fillRect(47, -54, 4, 6);
      burun(c, 49, -62, 4.8);
    },
    kedi(c, p) {
      const g = '#8793a8', koyu = '#5e6a80', sal = Math.sin(p.faz * 0.7) * 6;
      bacak(c, -15, 28, Math.PI, p, 7, koyu, '#fff'); bacak(c, 14, 28, 0.6, p, 7, koyu, '#fff');
      c.strokeStyle = g; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-24, -40); c.bezierCurveTo(-48, -40, -30, -76, -46 + sal, -82); c.stroke();
      elips(c, 0, -37, 27, 14, g); elips(c, 4, -31, 18, 8, '#eef1f6');
      for (const x of [-15, -5, 5]) cizgi(c, [[x, -50], [x - 2, -41]], 4, koyu);
      bacak(c, -18, 27, 0, p, 7, g, '#fff'); bacak(c, 17, 27, Math.PI + 0.6, p, 7, g, '#fff');
      cizgi(c, [[18, -43], [27, -56]], 14, g);
      cizgi(c, [[17, -52], [33, -47]], 7, '#e2343f'); elips(c, 28, -43, 5, 5, '#ffc933'); elips(c, 28, -41, 1.5, 1.5, '#7a5a10');
      ucgen(c, [[16, -74], [17, -94], [30, -80]], koyu); ucgen(c, [[31, -80], [43, -94], [46, -74]], g); ucgen(c, [[35, -79], [42, -88], [43, -76]], '#f2a9b8');
      elips(c, 31, -67, 18, 15, g);
      for (const x of [26, 32, 38]) cizgi(c, [[x, -82], [x, -76]], 3, koyu);
      elips(c, 41, -60, 10, 7, '#eef1f6');
      for (const [x, y] of [[26, -69], [41, -70]]) { elips(c, x, y, 5, 6, '#c9f26b'); elips(c, x + 1, y, 1.9, 5, '#14181f'); elips(c, x + 2, y - 2, 1.2, 1.2, '#fff'); }
      for (const y of [-62, -58]) { cizgi(c, [[36, y], [18, y + (y + 60) * 1.5]], 1.4, '#fff'); cizgi(c, [[48, y], [64, y + (y + 60) * 1.5]], 1.4, '#fff'); }
      burun(c, 46, -63, 4.4);
    },
  });

  function bere(c, x, y, r) {
    if (!KIS) { sapka(c, x, y, r, SAPKA_RENGI.paytak, 'paytak'); return; }
    c.fillStyle = '#d92f3a'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill();
    cizgi(c, [[x - r, y], [x + r, y]], r * 0.38, '#fff');
    elips(c, x, y - r - 1, r * 0.34, r * 0.34, '#fff');
  }
  function kanatlar(c, x, y, boy, renk, kanat) {
    for (const yon of [-1, 1]) {
      c.save(); c.translate(x * yon, y); c.rotate(-yon * (0.35 + kanat)); elips(c, 0, boy * 0.6, boy * 0.35, boy, renk); c.restore();
    }
  }
  function gaga(c, x, y, r, renk = '#f7b23b') {
    c.fillStyle = renk; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.3); c.closePath(); c.fill();
  }

  const PAYTAK = {
    minik(c, p) {
      elips(c, -8, -3, 8, 4, '#f39a2b'); elips(c, 8, -3, 8, 4, '#f39a2b');
      kanatlar(c, 19, -26, 11, '#8fa0b5', p.kanat);
      yumak(c, 0, -24, 17, 17, '#a9b8ca', 14, 5);
      elips(c, 0, -18, 12, 12, '#dfe7f0');
      elips(c, -6, -36, 9, 9, '#fff'); elips(c, 8, -36, 9, 9, '#fff');
      goz(c, -5, -36, 4.6); goz(c, 8, -36, 4.6);
      elips(c, -12, -29, 3.5, 2.2, 'rgba(240,120,120,.6)'); elips(c, 14, -29, 3.5, 2.2, 'rgba(240,120,120,.6)');
      gaga(c, 2, -31, 4.5);
      bere(c, 1, -44, 15);
    },
    imparator(c, p) {
      elips(c, -8, -3, 9, 4, '#3a3f4c'); elips(c, 8, -3, 9, 4, '#3a3f4c');
      kanatlar(c, 15, -44, 17, '#14181f', p.kanat);
      elips(c, 0, -33, 17, 31, '#1f2530'); elips(c, 2, -27, 12, 24, '#fff');
      elips(c, 2, -47, 11, 6, '#ffc933');
      elips(c, 2, -60, 13, 12, '#1f2530');
      elips(c, -7, -56, 4, 6, '#ffb020', 0.3);
      goz(c, 5, -62, 4);
      gaga(c, 14, -60, 5, '#f58a2b');
      bere(c, 1, -67, 12.5);
      c.fillStyle = '#d92f3a'; c.beginPath(); c.moveTo(2, -43); c.lineTo(-7, -48); c.lineTo(-7, -38); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(2, -43); c.lineTo(11, -48); c.lineTo(11, -38); c.closePath(); c.fill();
    },
    kayakci(c, p) {
      cizgi(c, [[-22, 0], [22, 0], [29, -6]], 5, '#ff8c2b');
      elips(c, -8, -5, 8, 4, '#f39a2b'); elips(c, 8, -5, 8, 4, '#f39a2b');
      kanatlar(c, 18, -36, 14, '#2c5aa0', p.kanat);
      elips(c, 0, -29, 20, 25, '#3a73c9'); elips(c, 3, -24, 14, 19, '#fff');
      cizgi(c, [[-16, -33], [17, -33]], 8, '#ffc933'); cizgi(c, [[-12, -32], [-19, -20 + Math.sin(p.faz) * 3]], 7, '#e5ab12');
      gaga(c, 8, -40, 5.5);
      c.fillStyle = '#20293d'; c.beginPath(); c.roundRect(-13, -56, 34, 16, 8); c.fill();
      c.fillStyle = '#7fe0ff'; c.beginPath(); c.roundRect(-10, -53, 28, 10, 5); c.fill();
      cizgi(c, [[-4, -45], [1, -52]], 2.5, '#fff');
      elips(c, 1, -48, 2, 3, '#10131c'); elips(c, 11, -48, 2, 3, '#10131c');
      bere(c, 2, -56, 15);
    },
  };

  // ---------- Penguen olmayan yardımcılar ----------
  Object.assign(PAYTAK, {
    baykus(c, p) {
      for (const x of [-8, 8]) for (const q of [-4, 0, 4]) elips(c, x + q, -2, 2.4, 3.5, '#f39a2b');
      kanatlar(c, 19, -35, 15, '#6d4a2e', p.kanat);
      elips(c, 0, -28, 21, 26, '#8d6340'); elips(c, 0, -20, 14, 17, '#f0d9b5');
      for (const [x, y] of [[-6, -25], [6, -25], [0, -19], [-6, -13], [6, -13]]) { c.strokeStyle = '#b98a5a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 3.5, 0.2, Math.PI - 0.2); c.stroke(); }
      for (const x of [-9, 9]) { elips(c, x, -42, 10.5, 10.5, '#fbeed6'); elips(c, x, -42, 7.5, 7.5, '#ffc933'); elips(c, x, -42, 4.6, 5, '#14181f'); elips(c, x + 1.6, -44, 1.6, 1.6, '#fff'); }
      gaga(c, 0, -38, 4.5, '#f08a24');
      bere(c, 0, -51, 15);
    },
    sincap(c, p) {
      const g = '#b5532a', sal = Math.sin(p.faz) * 2;
      c.strokeStyle = '#8f3d1c'; c.lineWidth = 19; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-13, -12); c.bezierCurveTo(-42, -12, -36, -52, -24 + sal, -60); c.stroke();
      c.strokeStyle = '#d9814f'; c.lineWidth = 7; c.stroke();
      elips(c, -7, -4, 9, 5, g); elips(c, 9, -4, 9, 5, g);
      elips(c, 1, -20, 15, 18, g); elips(c, 3, -17, 9, 13, '#fbe3c8');
      kanatlar(c, 13, -28, 9, g, p.kanat);
      ucgen(c, [[-11, -48], [-12, -62], [-1, -54]], g); ucgen(c, [[8, -54], [17, -62], [17, -47]], g);
      elips(c, 3, -43, 16, 13, g); elips(c, 5, -37, 10, 6.5, '#fbe3c8');
      goz(c, -3, -45, 4.6); goz(c, 10, -45, 4.6);
      elips(c, 5, -40, 2.6, 2, '#3a1a0c');
      c.fillStyle = '#fff'; c.fillRect(3, -36, 2.5, 4); c.fillRect(6, -36, 2.5, 4);
      bere(c, 3, -53, 11);
    },
    robot(c, p) {
      c.fillStyle = '#3c4a66'; c.beginPath(); c.roundRect(-18, -9, 36, 9, 4.5); c.fill();
      for (const x of [-11, 0, 11]) elips(c, x, -4.5, 2.6, 2.6, '#aab6cf');
      kanatlar(c, 18, -26, 10, '#7f8ca6', p.kanat);
      c.fillStyle = '#c3cede'; c.beginPath(); c.roundRect(-16, -31, 32, 23, 6); c.fill();
      for (const [x, renk] of [[-7, '#ff5d5d'], [0, '#ffd166'], [7, '#5fd39a']]) elips(c, x, -19, 2.8, 2.8, renk);
      c.fillStyle = '#3c4a66'; c.fillRect(-4, -35, 8, 5);
      c.fillStyle = '#c3cede'; c.beginPath(); c.roundRect(-20, -55, 40, 22, 8); c.fill();
      c.fillStyle = '#14233f'; c.beginPath(); c.roundRect(-16, -52, 32, 16, 5); c.fill();
      elips(c, -7, -46, 3.2, 4, '#7fe0ff'); elips(c, 7, -46, 3.2, 4, '#7fe0ff');
      c.strokeStyle = '#7fe0ff'; c.lineWidth = 2; c.beginPath(); c.arc(0, -43, 4, 0.3, Math.PI - 0.3); c.stroke();
      bere(c, 0, -55, 13);
    },
  });

  function yetiGoz(c, uyuyor, yerler, r) {
    for (const [x, y] of yerler) {
      if (uyuyor) { c.strokeStyle = '#20344f'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0.3, Math.PI - 0.3); c.stroke(); }
      else { elips(c, x, y, r, r * 1.1, '#fff'); elips(c, x - r * 0.2, y + 1, r * 0.5, r * 0.6, '#20344f'); elips(c, x, y - r * 0.3, r * 0.2, r * 0.2, '#fff'); }
    }
  }
  function yetiAgiz(c, uyuyor, x, y, r, nefes) {
    if (uyuyor) { elips(c, x, y, r * 0.45, r * 0.4 + nefes, '#20344f'); return; }
    c.fillStyle = '#20344f'; c.beginPath(); c.arc(x, y - r * 0.4, r, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    for (const q of [-0.5, 0.5]) { c.beginPath(); c.moveTo(x + r * (q - 0.25), y - r * 0.4); c.lineTo(x + r * (q + 0.25), y - r * 0.4); c.lineTo(x + r * q, y + r * 0.1); c.fill(); }
  }

  const YETILER = {
    ponpon(c, { uyuyor, nefes }) {
      const k = '#fff6ec', gl = '#ecd5c0';
      elips(c, -22, -6, 20, 9, '#e9a9a0'); elips(c, 22, -6, 20, 9, '#e9a9a0');
      yumak(c, -54, -52, 8, 18, gl, 8, 9); yumak(c, 54, -52, 8, 18, gl, 8, 9);
      yumak(c, 0, -64, 46 + nefes, 48, k, 20, 13);
      elips(c, 0, -76, 27, 20, '#f6bfae');
      yetiGoz(c, uyuyor, [[-11, -81], [11, -81]], 6.5);
      elips(c, -20, -71, 5, 3, 'rgba(226,90,90,.5)'); elips(c, 20, -71, 5, 3, 'rgba(226,90,90,.5)');
      yetiAgiz(c, uyuyor, 0, -68, 8, nefes);
      for (const [x, y] of [[-10, -124], [6, -128], [18, -121]]) elips(c, x, y, 11, 13, k);
    },
    buzdev(c, { uyuyor, nefes }) {
      const k = '#4fb3d9', koyu = '#2c86ad', buz = '#d8f6ff';
      elips(c, -22, -7, 19, 10, koyu); elips(c, 22, -7, 19, 10, koyu);
      c.fillStyle = buz;
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i + 0.5) / 7 * Math.PI, x = Math.cos(a) * 44, y = -78 + Math.sin(a) * 50;
        c.beginPath(); c.moveTo(x + Math.sin(a) * 11, y - Math.cos(a) * 11); c.lineTo(x + Math.cos(a) * 25, y + Math.sin(a) * 25); c.lineTo(x - Math.sin(a) * 11, y + Math.cos(a) * 11); c.fill();
      }
      c.fillStyle = k; c.beginPath(); c.roundRect(-46 - nefes, -128, 92 + nefes * 2, 122, 40); c.fill();
      cizgi(c, [[-45, -72], [-60, -44]], 20, koyu); cizgi(c, [[45, -72], [60, -44]], 20, koyu);
      elips(c, 0, -34, 27, 22, '#9adcf2');
      cizgi(c, [[-27, -106], [-8, -101]], 5, koyu); cizgi(c, [[27, -106], [8, -101]], 5, koyu);
      yetiGoz(c, uyuyor, [[-15, -91], [15, -91]], 8);
      yetiAgiz(c, uyuyor, 0, -69, 14, nefes);
    },
    tekgoz(c, { uyuyor, nefes, zaman }) {
      const k = '#b79ae8', koyu = '#8a6cc4';
      elips(c, -20, -6, 18, 9, koyu); elips(c, 20, -6, 18, 9, koyu);
      cizgi(c, [[-40, -66], [-54, -30]], 15, koyu); cizgi(c, [[40, -66], [54, -30]], 15, koyu);
      yumak(c, 0, -60, 40 + nefes, 48, k, 22, 8);
      elips(c, 0, -34, 24, 20, '#dccbf7');
      if (uyuyor) yetiGoz(c, true, [[0, -84]], 14);
      else { elips(c, 0, -84, 18, 18, '#fff'); elips(c, -3, -82, 9, 10, '#2f9e6e'); elips(c, -3, -82, 5, 6, '#14233f'); elips(c, 0, -87, 3, 3, '#fff'); }
      yetiAgiz(c, uyuyor, 0, -56, 10, nefes);
      if (!KIS) return;
      // uyku şapkası
      const sal = Math.sin(zaman * 2) * 3;
      c.fillStyle = '#ffc933'; c.beginPath(); c.moveTo(-31, -108); c.quadraticCurveTo(-8, -152, 46, -126 + sal); c.quadraticCurveTo(26, -124, 31, -108); c.closePath(); c.fill();
      cizgi(c, [[-31, -107], [31, -107]], 11, '#fff'); elips(c, 47, -122 + sal, 8, 8, '#fff');
    },
  };

  // ---------- Yeti olmayan yaramazlar ----------
  const kizginKas = (c, y, renk) => { cizgi(c, [[-22, y - 6], [-7, y]], 5, renk); cizgi(c, [[22, y - 6], [7, y]], 5, renk); };
  Object.assign(YETILER, {
    ejderha(c, { uyuyor, nefes, zaman }) {
      const g = '#3fa66a', koyu = '#2a7a4b', cirp = uyuyor ? 0 : Math.sin(zaman * 9) * 0.15;
      for (const yon of [-1, 1]) {
        c.save(); c.scale(yon, 1); c.translate(28, -82); c.rotate(-cirp);
        ucgen(c, [[0, 0], [40, -36], [44, -8], [33, -12], [30, 8], [19, 2], [10, 20]], '#f0a63c'); c.restore();
      }
      cizgi(c, [[20, -12], [52, -8], [66, -22]], 13, g); ucgen(c, [[58, -22], [72, -42], [76, -18]], '#f0a63c');
      elips(c, -20, -7, 18, 9, koyu); elips(c, 20, -7, 18, 9, koyu);
      elips(c, 0, -44, 36 + nefes, 40, g); elips(c, 0, -38, 23, 31, '#d9f0a8');
      for (const y of [-54, -42, -30, -18]) cizgi(c, [[-17, y], [17, y]], 2.5, '#a9cf74');
      cizgi(c, [[-33, -56], [-44, -36]], 11, koyu); cizgi(c, [[33, -56], [44, -36]], 11, koyu);
      ucgen(c, [[-25, -116], [-31, -142], [-11, -122]], '#fbeed6'); ucgen(c, [[25, -116], [31, -142], [11, -122]], '#fbeed6');
      ucgen(c, [[-8, -124], [0, -140], [8, -124]], '#f0a63c');
      elips(c, 0, -100, 32, 26, g); elips(c, 0, -89, 24, 14, '#7fce94');
      elips(c, -8, -94, 2.6, 2, koyu); elips(c, 8, -94, 2.6, 2, koyu);
      yetiGoz(c, uyuyor, [[-13, -108], [13, -108]], 7.5);
      yetiAgiz(c, uyuyor, 0, -83, 9, nefes);
    },
    kardanadam(c, { uyuyor, nefes }) {
      const k = '#f4f8ff', gl = '#c6d8ee';
      cizgi(c, [[-30, -70], [-58, -88], [-66, -84]], 5, '#6b4526'); cizgi(c, [[-58, -88], [-60, -99]], 4, '#6b4526');
      cizgi(c, [[30, -70], [58, -88], [66, -84]], 5, '#6b4526'); cizgi(c, [[58, -88], [60, -99]], 4, '#6b4526');
      elips(c, 0, -28, 43 + nefes, 30, gl); elips(c, 0, -31, 41 + nefes, 27, k);
      elips(c, 0, -68, 32, 25, gl); elips(c, 0, -70, 30, 23, k);
      for (const y of [-74, -62, -40]) elips(c, 0, y, 3.6, 3.6, '#2a3550');
      elips(c, 0, -103, 25, 22, k);
      if (ATKI) cizgi(c, [[-23, -87], [23, -87]], 9, '#7a4fc0');
      if (ATKI) cizgi(c, [[15, -86], [21, -66]], 8, '#63409f');
      yetiGoz(c, uyuyor, [[-10, -108], [10, -108]], 6);
      if (!uyuyor) kizginKas(c, -116, '#2a3550');
      ucgen(c, [[-3, -104], [-3, -96], [-30, -97]], '#ff8c2b');
      cizgi(c, uyuyor ? [[-4, -91], [6, -91]] : [[-8, -90], [-3, -93], [3, -90], [9, -93]], 2.5, '#2a3550');
      if (!KIS) return;
      c.fillStyle = '#2a3550'; c.beginPath(); c.roundRect(-17, -149, 34, 27, 4); c.fill(); cizgi(c, [[-27, -121], [27, -121]], 6, '#2a3550');
      cizgi(c, [[-16, -127], [16, -127]], 5, '#d92f3a');
    },
    bulut(c, { uyuyor, nefes, zaman }) {
      const g = uyuyor ? '#a9b6cc' : '#7484a3', koyu = uyuyor ? '#8796b0' : '#566583', yuz = Math.sin(zaman * 2.5) * 4;
      c.save(); c.translate(0, yuz);
      if (!uyuyor) for (const [x, q] of [[-24, 0], [20, 2]]) {
        if (Math.sin(zaman * 8 + q) < -0.5) continue;
        ucgen(c, [[x, -50], [x + 13, -50], [x + 6, -32], [x + 15, -32], [x - 5, -4], [x + 1, -25], [x - 8, -25]], '#ffc933');
      }
      for (const [x, y, r] of [[-42, -66, 22], [42, -66, 22], [-20, -60, 25], [20, -60, 25]]) elips(c, x, y, r, r * 0.9, koyu);
      for (const [x, y, r] of [[-40, -74, 22], [40, -74, 22], [-20, -95, 28], [18, -99, 30], [0, -74, 36]]) elips(c, x, y, r + nefes, r + nefes, g);
      yetiGoz(c, uyuyor, [[-14, -86], [14, -86]], 8);
      if (!uyuyor) kizginKas(c, -98, '#2a3550');
      yetiAgiz(c, uyuyor, 0, -65, 10, nefes);
      c.restore();
    },
  });

  // Seçim karakterler.html sayfasında yapılır. İlk sıradaki, seçim yoksa kullanılır.
  const SECENEKLER = {
    karamel: { klasik: T('Klasik', 'Classic'), tombis: T('Tombiş', 'Round'), zarif: T('Zarif', 'Tall'), pofuduk: T('Pofuduk', 'Fluffy'), tilki: T('Tilki', 'Fox'), tavsan: T('Tavşan', 'Bunny'), kedi: T('Kedi', 'Cat') },
    paytak: { klasik: T('Klasik', 'Classic'), minik: T('Minik', 'Tiny'), imparator: T('İmparator', 'King'), kayakci: T('Kayakçı', 'Skier'), baykus: T('Baykuş', 'Owl'), sincap: T('Sincap', 'Squirrel'), robot: 'Robot' },
    yeti: { klasik: T('Klasik', 'Classic'), ponpon: T('Ponpon', 'Pompom'), buzdev: T('Buz Devi', 'Ice Giant'), tekgoz: T('Tek Göz', 'One-Eye'), ejderha: T('Ejderha', 'Dragon'), kardanadam: T('Kardan Adam', 'Snowman'), bulut: T('Huysuz Bulut', 'Angry Cloud') },
  };
  const secili = ad => {
    const g = (Kayit.veri.gorunum || {})[ad];
    return SECENEKLER[ad][g] ? g : 'klasik';
  };

  // Kurtarılan yavrular seçilen yardımcıyla aynı türden
  const YAVRU = { baykus: ['🦉', T('baykuş', 'owl')], sincap: ['🐿️', T('sincap', 'squirrel')], robot: ['🤖', 'robot'] };
  const yavru = () => YAVRU[secili('paytak')] || ['🐧', T('penguen', 'penguin')];

  // faz: koşu animasyonu (radyan), hava: zıplıyor mu
  function karamel(c, x, y, olcek = 1, { faz = 0, hava = false, aci = 0, egik = false, gorunum = secili('karamel') } = {}) {
    yerlestir(c, x, y, olcek, aci, () => {
      if (egik) c.scale(1.12, 0.58);
      if (resimle(c, 'karamel')) return;
      if (KARAMEL[gorunum]) { KARAMEL[gorunum](c, { faz, hava }); giydir(c, 'karamel', gorunum); return; }
      const koyu = '#8a4f22', govde = '#c98242', acik = '#f0cc9c';
      const bacak = (bx, f, renk) => {
        const s = hava ? (bx > 0 ? 0.9 : -0.9) : Math.sin(faz + f) * 0.75;
        const dizX = bx + Math.sin(s) * 13, dizY = -28 + Math.cos(s) * 13;
        const ayakX = dizX + Math.sin(s * 0.6 - 0.15) * 14;
        const ayakY = hava ? dizY + 9 : Math.min(-3, dizY + 14 - Math.max(0, Math.cos(faz + f)) * 6);
        cizgi(c, [[bx, -30], [dizX, dizY], [ayakX, ayakY]], 7, renk);
        elips(c, ayakX + 1, ayakY, 5, 3.5, '#4a2a14');
      };
      bacak(-16, Math.PI, koyu);
      bacak(15, 0.6, koyu);
      elips(c, -29, -45, 7, 5, acik, -0.6);
      elips(c, 0, -38, 28, 17, govde);
      elips(c, 2, -31, 20, 9, acik);
      bacak(-19, 0, govde);
      bacak(18, Math.PI + 0.6, govde);
      cizgi(c, [[18, -44], [27, -60]], 17, govde);
      // boynuzlar
      for (const [dx, renk] of [[-5, '#b98a5a'], [3, '#e3bd8b']]) {
        cizgi(c, [[28 + dx, -76], [23 + dx, -88], [25 + dx, -99]], 4, renk);
        cizgi(c, [[24 + dx, -87], [14 + dx, -93]], 3.5, renk);
        cizgi(c, [[24 + dx, -92], [33 + dx, -97]], 3, renk);
      }
      elips(c, 19, -74, 9, 5, koyu, 0.5);
      elips(c, 33, -68, 15, 13, govde);
      elips(c, 44, -62, 10, 8, acik);
      // göz ve yanak
      elips(c, 36, -71, 4.4, 5.4, '#fff');
      elips(c, 37.3, -70.5, 2.8, 3.8, '#1d1420');
      elips(c, 38.2, -72, 1.1, 1.1, '#fff');
      elips(c, 32, -62, 4, 2.6, 'rgba(232,90,80,.45)');
      c.strokeStyle = '#7a4420'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(45, -60, 4.5, 0.3, 2.2); c.stroke();
      // ışıldayan siyah burun
      const parla = c.createRadialGradient(52, -66, 2, 52, -66, 15);
      parla.addColorStop(0, 'rgba(255,255,255,.75)');
      parla.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = parla;
      c.fillRect(36, -82, 32, 32);
      elips(c, 52, -66, 6, 5.2, '#0d0b12');
      elips(c, 50.3, -68, 2, 1.5, '#fff');
      elips(c, 54, -64.6, 0.9, 0.9, 'rgba(255,255,255,.8)');
      giydir(c, 'karamel', 'klasik');
      if (!ATKI) return;
      const dalga = Math.sin(faz * 0.8) * 4;
      cizgi(c, [[17, -52], [2, -56 + dalga], [-11, -52 - dalga]], 8, '#b3202c');
      cizgi(c, [[15, -54], [31, -49]], 10, '#e2343f');
      cizgi(c, [[21, -55], [20, -48]], 2.5, '#fff');
      cizgi(c, [[28, -53], [27, -46]], 2.5, '#fff');
    });
  }

  function paytak(c, x, y, olcek = 1, { faz = 0, kanat = 0, gorunum = secili('paytak') } = {}) {
    yerlestir(c, x, y, olcek, Math.sin(faz) * 0.08, () => {
      if (resimle(c, 'paytak')) return;
      if (PAYTAK[gorunum]) { PAYTAK[gorunum](c, { faz, kanat }); giydir(c, 'paytak', gorunum); return; }
      elips(c, -9, -3, 9, 4, '#f39a2b');
      elips(c, 9, -3, 9, 4, '#f39a2b');
      c.save(); c.translate(-18, -34); c.rotate(0.35 + kanat); elips(c, 0, 9, 5.5, 15, '#1b2b45'); c.restore();
      elips(c, 0, -28, 21, 26, '#25395a');
      elips(c, 2, -23, 15, 20, '#fff');
      c.save(); c.translate(18, -34); c.rotate(-0.35 - kanat); elips(c, 0, 9, 5.5, 15, '#1b2b45'); c.restore();
      elips(c, -3, -42, 7, 7.5, '#fff');
      elips(c, 9, -42, 7, 7.5, '#fff');
      elips(c, -1.5, -42, 2.7, 3.5, '#10131c');
      elips(c, 10, -42, 2.7, 3.5, '#10131c');
      elips(c, -0.6, -43.4, 1, 1, '#fff');
      elips(c, 10.9, -43.4, 1, 1, '#fff');
      c.fillStyle = '#f7b23b';
      c.beginPath(); c.moveTo(-1, -37); c.lineTo(11, -37); c.lineTo(5, -29); c.closePath(); c.fill();
      bere(c, 1, -49, 16);
      giydir(c, 'paytak', 'klasik');
    });
  }

  function yeti(c, x, y, olcek = 1, { uyuyor = true, zaman = 0, gorunum = secili('yeti') } = {}) {
    const nefes = Math.sin(zaman * 1.8) * 1.6;
    yerlestir(c, x, y, olcek, 0, () => {
      const resimli = resimle(c, 'yeti');
      if (!resimli && YETILER[gorunum]) YETILER[gorunum](c, { uyuyor, zaman, nefes });
      else if (!resimli) {
        const kurk = '#dfeefb', golge = '#b5d0ea', yuz = '#8fb5dc';
        elips(c, -24, -6, 19, 9, golge);
        elips(c, 24, -6, 19, 9, golge);
        // tüylü gövde
        c.fillStyle = kurk;
        c.beginPath();
        for (let i = 0; i <= 44; i++) {
          const a = i / 44 * Math.PI * 2, t = i % 2 ? 1 : 0.94;
          const px = Math.cos(a) * (50 + nefes) * t, py = -68 + Math.sin(a) * 66 * t;
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.fill();
        elips(c, -45, -52, 11, 28, golge, 0.25);
        elips(c, 45, -52, 11, 28, golge, -0.25);
        cizgi(c, [[-20, -126], [-29, -142]], 9, '#8d7a6a');
        cizgi(c, [[20, -126], [29, -142]], 9, '#8d7a6a');
        elips(c, 0, -90, 31, 25, yuz);
        if (uyuyor) {
          c.strokeStyle = '#20344f'; c.lineWidth = 3.2; c.lineCap = 'round';
          for (const gx of [-12, 12]) { c.beginPath(); c.arc(gx, -97, 6, 0.3, Math.PI - 0.3); c.stroke(); }
          elips(c, 0, -79, 4.5, 4 + nefes, '#20344f');
        } else {
          for (const gx of [-12, 12]) {
            elips(c, gx, -96, 7.5, 8.5, '#fff');
            elips(c, gx - 1.5, -95, 3.8, 4.8, '#20344f');
            elips(c, gx - 0.3, -97, 1.4, 1.4, '#fff');
          }
          c.strokeStyle = '#20344f'; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.arc(0, -84, 10, 0.3, Math.PI - 0.3); c.stroke();
          c.fillStyle = '#fff'; c.fillRect(-6, -76, 4, 5); c.fillRect(2, -76, 4, 5);
        }
      }
      if (!resimli) giydir(c, 'yeti', gorunum, gorunum === 'bulut' ? Math.sin(zaman * 2.5) * 4 : 0);
      if (uyuyor) {
        c.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
          const p = (zaman * 0.35 + i / 3) % 1;
          c.globalAlpha = 1 - p;
          c.font = `bold ${14 + p * 14}px sans-serif`;
          c.fillText('z', 36 + p * 24, -118 - p * 46);
        }
        c.globalAlpha = 1;
      }
    });
  }

  return { karamel, paytak, yeti, SECENEKLER, secili, yavru };
})();
