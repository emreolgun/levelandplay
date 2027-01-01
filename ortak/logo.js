// LEVEL AND PLAY logosu: amblem (ortak/simge.svg) ve eğik yazı. Harfler çizgilerle çizilir, cihazın yazı tipine bağlı değildir.
// Amblemi değiştirmek için: node tasarim/logo.js 1|2|3|4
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
  const BEYAZ = '#ffffff', TURKUAZ = '#2ee6d0', PEMBE = '#ff4f8b';
  // [harfler, x, y, ölçek, renkler]
  const KELIMELER = [
    ['LEVEL', 40, 20, 1, [BEYAZ, BEYAZ, BEYAZ, TURKUAZ, TURKUAZ]],
    ['A', 384, 20, 1, [TURKUAZ]],        // E ve L ile aynı boyda, yan yana
    ['ND', 460, 50, 0.57, [BEYAZ, BEYAZ]],
    ['PLAY', 148, 114, 1.2, [PEMBE, PEMBE, PEMBE, PEMBE]],
  ];
  return {
    koy(yer) {
      let hat = '', yuz = '', no = 1;
      for (const [harfler, x0, y, o, renkler] of KELIMELER) {
        let x = x0;
        [...harfler].forEach((h, i) => {
          const g = `<g transform="translate(${x} ${y}) scale(${o})"><path class="h" style="--n:${no++}" d="${HARF[h][1]}"`;
          // Önce bütün koyu hatlar, üstüne harfler: komşu harfin hattı öbürünü örtmez
          hat += `${g}/></g>`; yuz += `${g} stroke="${renkler[i]}"/></g>`;
          x += (HARF[h][0] + 25) * o;
        });
      }
      yer.innerHTML = `<img class="h" src="ortak/simge.svg" alt=""><svg viewBox="0 0 540 224" aria-hidden="true"><g transform="skewX(-9) translate(14 0)" fill="none" stroke-linecap="square">
        <g stroke="#070b20" stroke-width="30" transform="translate(0 5)">${hat}</g><g stroke-width="17">${yuz}</g></g></svg>`;
    },
  };
})();
