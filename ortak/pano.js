// Oyunların ortak panoları: takma ad, skor tablosu, müzik düğmesi.
// Sayfada #perde içinde #pano bulunmalı.
const Pano = (() => {
  const $ = id => document.getElementById(id);

  function ac(html, dugmeler) {
    $('pano').innerHTML = html;
    for (const [id, is] of Object.entries(dugmeler)) $(id).onclick = is;
    $('perde').hidden = false;
    $('perde').scrollTop = 0;
    Ses.muzik(false);
  }

  function kapat() {
    $('perde').hidden = true;
    Ses.muzik(true);
  }

  // Takma adı bir kere sorar, menüden değiştirilebilir
  function isimSor(sonra) {
    ac(`<h1>${T(`Kim oynuyor?`, `Who is playing?`)}</h1>
      <p>${T(`Takma adını yaz, skor tablosunda görünsün.`, `Write a nickname. Don’t use your real name!`)}</p>
      <input id="isim" maxlength="14" autocomplete="off" aria-label="${T('Takma adın', 'Your nickname')}" placeholder="${T('Takma adın', 'Your nickname')}">
      <div class="dugmeler"><button class="dugme" id="d1">${T(`Tamam`, `OK`)}</button></div>`,
    { d1: () => { Kayit.oyuncuKoy($('isim').value); sonra(); } });
    $('isim').value = Kayit.oyuncu();
    $('isim').onkeydown = e => { if (e.key === 'Enter') $('d1').click(); };
  }

  async function skorTablosu(geri) {
    ac(`<h1>${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</h1><div id="tablo"><p>${T(`Yükleniyor…`, `Loading…`)}</p></div><div class="dugmeler"><button class="dugme" id="d1">${T(`Bölümler`, `Levels`)}</button></div>`, { d1: geri });
    const { ortak, satirlar } = await Skor.liste();
    if (!$('tablo')) return;
    // adlar Kayit.temizle'den geçtiği için içinde HTML olamaz
    $('tablo').innerHTML = satirlar.length
      ? `<table class="skor">${satirlar.slice(0, 10).map((k, i) => `<tr class="${k.ad === Kayit.oyuncu() ? 'ben' : ''}"><td>${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}</td><td>${k.ad}</td><td>${k.puan}</td></tr>`).join('')}</table>
        <p>${T(`Bütün oyunlarda, her bölümdeki en iyi puanların toplanır.`, `We add your best scores from all the games.`)}${ortak ? '' : T(' Şu an yalnızca bu cihazdaki skorlar görünüyor.', ' You can only see scores from this device now.')}</p>`
      : T('<p>Henüz skor yok. Bir bölümü bitir, ilk sen gir!</p>', '<p>No scores yet. Finish a level and be the first!</p>');
  }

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
