// LEVEL AND PLAY logosu. Harfler çizgilerle çizilir, cihazın yazı tipine bağlı değildir.
// LEVEL basamak basamak yükselir. Ortadaki üç harf turkuaz.
const Logo = (() => {
  // [genişlik, çizgi]; harf boyu 70
  const HARF = {
    L: [36, 'M0 0V70H36'],
    E: [36, 'M36 0H0V70H36M0 35H30'],
    V: [50, 'M0 0L25 70L50 0'],
    A: [52, 'M0 70L26 0L52 70M11 47H41'],
    N: [44, 'M0 70V0L44 70V0'],
    D: [44, 'M0 0V70H12C55 70 55 0 12 0Z'],
    P: [40, 'M0 70V0H18C48 0 48 42 18 42H0'],
    Y: [50, 'M0 0L25 36L50 0M25 36V70'],
  };
  // renk: [üst, alt, yan yüz]
  const SARI = ['#ffe694', '#ffc53d', '#d98a12'], TURKUAZ = ['#86f2dc', '#17b99a', '#0b7566'];
  const BEYAZ = ['#ffffff', '#e3ecfa', '#9db1d1'], KIRMIZI = ['#ff7a7a', '#e0323e', '#991c27'];
  const KELIMELER = [
    { harfler: 'LEVEL', renkler: [SARI, SARI, SARI, TURKUAZ, TURKUAZ], olcek: 1, basamak: -5 },
    { harfler: 'AND', renkler: [TURKUAZ, BEYAZ, BEYAZ], olcek: 0.56, basamak: 0 },
    { harfler: 'PLAY', renkler: [KIRMIZI, KIRMIZI, KIRMIZI, KIRMIZI], olcek: 1, basamak: 0 },
  ];

  let no = 0;
  function kelime({ harfler, renkler, olcek, basamak }) {
    const katlar = ['', '', ''];
    let x = 20, tanim = '';
    [...harfler].forEach((h, i) => {
      const [en, d] = HARF[h], id = 'logo' + no, y = 34 + i * basamak + (1 - olcek) * 36, [ust, alt, yan] = renkler[i];
      const yer = `transform="translate(${x} ${y.toFixed(1)}) scale(${olcek})"`, sira = `class="h" style="--n:${no++}"`;
      tanim += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="80"><stop offset=".15" stop-color="${ust}"/><stop offset=".85" stop-color="${alt}"/></linearGradient>`;
      // Önce bütün dış hatlar, sonra yan yüzler, en üstte harfler: komşu harfin hattı öbürünü örtmez
      katlar[0] += `<g ${yer}><path ${sira} d="${d}" stroke="#14233f" stroke-width="33"/><path ${sira} transform="translate(0 9)" d="${d}" stroke="#14233f" stroke-width="33"/></g>`;
      katlar[1] += `<g ${yer}><path ${sira} transform="translate(0 7)" d="${d}" stroke="${yan}" stroke-width="20"/></g>`;
      katlar[2] += `<g ${yer}><g ${sira}><path d="${d}" stroke="url(#${id})" stroke-width="20"/><path transform="translate(-1 -4.5)" d="${d}" stroke="#fff" stroke-opacity=".55" stroke-width="3.5"/></g></g>`;
      x += (en + 27) * olcek;
    });
    const w = Math.round(x - 27 * olcek + 20);
    return `<svg viewBox="0 0 ${w} 134" style="aspect-ratio:${w}/134" aria-hidden="true"><defs>${tanim}</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">${katlar.join('')}</g></svg>`;
  }

  return {
    koy(yer) {
      const [level, and, play] = KELIMELER.map(kelime);
      yer.innerHTML = `${level}<span>${and}${play}</span>`; // dar ekranda AND PLAY alt satıra geçer
    },
  };
})();
