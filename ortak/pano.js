// Oyunların ortak panoları: bölüm menüsü, ana sayfa düğmesi, müzik düğmesi.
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

  // Bütün oyunların menüsü aynı: büyük "Oyna" düğmesi sıradaki bölümü açar, altında bölüm kutuları.
  // Ad ve skor tablosu yalnızca ana ekranda. { html, d } döner; oyun kendi başlığını ekler.
  function bolumler({ adlar, acik, isaret, git, goster = true }) {
    const SON = adlar.length, n = Math.min(acik, SON), d = { oyna: () => git(n) };
    const kutu = adlar.map((ad, i) => {
      const k = i + 1, a = k <= acik;
      if (a) d['b' + k] = () => git(k);
      return `<button id="b${k}" ${a ? '' : 'disabled'} class="${goster && k === n && !isaret(k) ? 'siradaki' : ''}" aria-label="${k}. ${ad}${a ? '' : T(', kilitli', ', locked')}">${k}<small>${a ? isaret(k) || '' : '🔒'}</small></button>`;
    }).join('');
    const sira = SON <= 6 ? [3, 6] : SON === 8 ? [4, 8] : SON === 10 ? [5, 10] : [4, 6];
    return { d, html: `<button class="dugme oyna" id="oyna">▶ ${T('Oyna', 'Play')}${goster ? `<small>${n}. ${adlar[n - 1]}</small>` : ''}</button><div class="kutular" style="--k:${sira[0]};--g:${sira[1]}">${kutu}</div>` };
  }

  // Karakterleri kullanan oyunların menüsünde: seçim sayfasını açar, "Tamam" aynı oyuna döner
  const karakterDugmesi = () => `<a class="dugme sade" href="karakterler.html?oyun=${(/([a-z]+)\.html$/.exec(location.pathname) || [])[1] || ''}">${T('🦸 Karakterini seç', '🦸 Pick your character')}</a>`;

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

  return { ac, kapat, bolumler, karakterDugmesi, muzikDugmesi };
})();
