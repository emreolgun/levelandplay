// Buz Labirenti'nin kuralları (çizim yok). Karakter buzda bir engele çarpana kadar kayar.
//
// Haritadaki işaretler:
//   . buz      # kaya     S başlangıç   E çıkış (yavrular kurtulunca açılır)
//   y donmuş yavru        o kar (üstünde durulur)   ~ su (düşersin)
//   x ince buz (üstünden geçince kırılır)           K anahtar   D kilitli kapı
//   < > ^ v rüzgâr (yön değiştirir)                 T tünel (iki tane, birinden girip öbüründen çıkar)
// yeti: [x, y, x, y] gezdiği yolun iki ucu. Sen her hareket edince bir adım atar.
const LabirentMotor = (() => {
  const YONLER = { sol: [-1, 0], sag: [1, 0], yukari: [0, -1], asagi: [0, 1] };
  const RUZGAR = { '<': YONLER.sol, '>': YONLER.sag, '^': YONLER.yukari, v: YONLER.asagi };

  function kur(bolum) {
    const b = { ...bolum, yavrular: [], ince: [], tunel: [], yol: [] };
    b.en = b.harita[0].length;
    b.boy = b.harita.length;
    b.harita.forEach((satir, y) => [...satir].forEach((k, x) => {
      if (k === 'S') b.bas = [x, y];
      if (k === 'E') b.cikis = [x, y];
      if (k === 'y') b.yavrular.push([x, y]);
      if (k === 'x') b.ince.push([x, y]);
      if (k === 'T') b.tunel.push([x, y]);
    }));
    if (b.yeti) {
      const [x1, y1, x2, y2] = b.yeti, n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
      const gidis = Array.from({ length: n + 1 }, (_, i) => [x1 + Math.sign(x2 - x1) * i, y1 + Math.sign(y2 - y1) * i]);
      b.yol = [...gidis, ...gidis.slice(1, -1).reverse()];
    }
    return b;
  }

  const basla = b => ({ x: b.bas[0], y: b.bas[1], kurtulan: 0, anahtar: false, kirik: 0, faz: 0, hamle: 0 });
  const sira = (liste, x, y) => liste.findIndex(p => p[0] === x && p[1] === y);
  const hepsi = (b, d) => d.kurtulan === (1 << b.yavrular.length) - 1;
  const yetiYeri = (b, faz) => (b.yol.length ? b.yol[faz % b.yol.length] : null);

  // Bir yöne kay. d değişmez; yeni durum, geçilen kareler ve sonuç döner.
  // sonuc: 'yok' (kımıldamadı) | 'durdu' | 'dustu' | 'yakalandi' | 'cikti'
  function kay(b, d, yonAdi) {
    const y = { ...d }, yol = [];
    let [dx, dy] = YONLER[yonAdi], sonuc = 'durdu';
    const yeti = yetiYeri(b, d.faz);
    const kare = (kx, ky) => (b.harita[ky] && b.harita[ky][kx]) || '#';
    for (let i = 0; i < 300; i++) {
      const nx = y.x + dx, ny = y.y + dy, k = kare(nx, ny);
      if (k === '#' || (k === 'D' && !y.anahtar) || (k === 'E' && !hepsi(b, y))) break;
      const birak = sira(b.ince, y.x, y.y);
      if (birak >= 0) y.kirik |= 1 << birak; // arkamızdaki ince buz kırılır
      y.x = nx; y.y = ny;
      const adim = { x: nx, y: ny };
      yol.push(adim);
      if (yeti && yeti[0] === nx && yeti[1] === ny) { sonuc = 'yakalandi'; break; }
      const ince = sira(b.ince, nx, ny);
      if (k === '~' || (ince >= 0 && y.kirik & (1 << ince))) { sonuc = 'dustu'; break; }
      if (ince >= 0) adim.olay = 'ince';
      const yavru = sira(b.yavrular, nx, ny);
      if (yavru >= 0 && !(y.kurtulan & (1 << yavru))) { y.kurtulan |= 1 << yavru; adim.olay = 'yavru'; }
      if (k === 'K' && !y.anahtar) { y.anahtar = true; adim.olay = 'anahtar'; }
      if (k === 'D') adim.olay = 'kapi';
      if (k === 'E') { sonuc = 'cikti'; break; }
      if (k === 'o') { adim.olay = 'kar'; break; }
      if (RUZGAR[k]) { [dx, dy] = RUZGAR[k]; adim.olay = 'ruzgar'; }
      if (k === 'T') {
        const [tx, ty] = b.tunel[1 - sira(b.tunel, nx, ny)];
        adim.olay = 'tunel';
        y.x = tx; y.y = ty;
        yol.push({ x: tx, y: ty, isinla: true });
        if (yeti && yeti[0] === tx && yeti[1] === ty) { sonuc = 'yakalandi'; break; }
      }
    }
    if (!yol.length) return { durum: d, yol, sonuc: 'yok' };
    y.hamle++;
    if (b.yol.length && sonuc === 'durdu') {
      y.faz = (y.faz + 1) % b.yol.length;
      const [ex, ey] = yetiYeri(b, y.faz);
      if (ex === y.x && ey === y.y) sonuc = 'yakalandi';
    }
    return { durum: y, yol, sonuc };
  }

  // En kısa çözüm: yön listesi ya da (artık çıkılamıyorsa) null
  function coz(b, d = basla(b)) {
    const anahtar = q => `${q.x},${q.y},${q.kurtulan},${+q.anahtar},${q.kirik},${q.faz}`;
    const gorulen = new Set([anahtar(d)]);
    let kat = [{ d, onceki: null, yon: null }];
    while (kat.length && gorulen.size < 200000) {
      const yeni = [];
      for (const n of kat) {
        for (const yon in YONLER) {
          const s = kay(b, n.d, yon);
          if (s.sonuc === 'cikti') {
            const cevap = [yon];
            for (let q = n; q.onceki; q = q.onceki) cevap.unshift(q.yon);
            return cevap;
          }
          if (s.sonuc !== 'durdu') continue;
          const a = anahtar(s.durum);
          if (!gorulen.has(a)) { gorulen.add(a); yeni.push({ d: s.durum, onceki: n, yon }); }
        }
      }
      kat = yeni;
    }
    return null;
  }

  return { YONLER, kur, basla, kay, coz, hepsi, yetiYeri };
})();

if (typeof module !== 'undefined') module.exports = LabirentMotor;
