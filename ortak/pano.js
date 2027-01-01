// Oyunların ortak panoları: profil ve skor tablosuna geçiş, müzik düğmesi.
// Sayfada #perde içinde #pano bulunmalı.
const Pano = (() => {
  const $ = id => document.getElementById(id);

  function ac(html, dugmeler) {
    // Her panoda tek dokunuşla ana sayfa
    $('pano').innerHTML = `<a class="rozet panoEv" href="index.html" aria-label="${T('Ana sayfa', 'Home')}">🏠</a>${html}`;
    for (const [id, is] of Object.entries(dugmeler)) $(id).onclick = is;
    $('perde').hidden = false;
    $('perde').scrollTop = 0;
    Ses.muzik(false);
  }

  function kapat() {
    $('perde').hidden = true;
    Ses.muzik(true);
  }

  // Oyun menüsündeki ad ve skor düğmeleri ortak profili açar (ortak/profil.js)
  const isimSor = sonra => Profil.ac(sonra), skorTablosu = sonra => Profil.tablo(sonra);

  // Basınca sıradaki müziğe geçen düğme
  function muzikDugmesi(id) {
    const yaz = () => { const m = Ses.MUZIKLER[Ses.seciliMuzik()]; $(id).textContent = `${m.simge} ${T(`Müzik: ${m.ad}`, `Music: ${m.ad}`)}`; };
    $(id).onclick = () => {
      const adlar = Object.keys(Ses.MUZIKLER);
      Ses.muzikSec(adlar[(adlar.indexOf(Ses.seciliMuzik()) + 1) % adlar.length]);
      Ses.muzik(true);
      yaz();
    };
    yaz();
  }

  return { ac, kapat, isimSor, skorTablosu, muzikDugmesi };
})();
