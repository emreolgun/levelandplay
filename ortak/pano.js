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

  const madalya = i => ['🥇', '🥈', '🥉'][i] || i + 1 + '.';
  const sekmeler = dunya => (Dunya.acik ? `<div class="sekmeler"><button id="s1" class="${dunya ? '' : 'secili'}">${T('📱 Bu cihaz', '📱 This device')}</button><button id="s2" class="${dunya ? 'secili' : ''}">${T('🌍 Dünya', '🌍 World')}</button></div>` : '');

  async function skorTablosu(geri) {
    ac(`<h1>${T(`🏆 Skor tablosu`, `🏆 Scoreboard`)}</h1>${sekmeler(false)}<div id="tablo"><p>${T(`Yükleniyor…`, `Loading…`)}</p></div><div class="dugmeler"><button class="dugme" id="d1">${T(`Bölümler`, `Levels`)}</button></div>`,
      { d1: geri, ...(Dunya.acik && { s1: () => {}, s2: () => dunyaTablosu(geri) }) });
    const yer = $('tablo'), { ortak, satirlar } = await Skor.liste();
    if ($('tablo') !== yer) return;
    // adlar Kayit.temizle'den geçtiği için içinde HTML olamaz
    yer.innerHTML = satirlar.length
      ? `<table class="skor">${satirlar.slice(0, 10).map((k, i) => `<tr class="${k.ad === Kayit.oyuncu() ? 'ben' : ''}"><td>${madalya(i)}</td><td>${k.ad}</td><td>${k.puan}</td></tr>`).join('')}</table>
        <p>${T(`Bütün oyunlarda, her bölümdeki en iyi puanların toplanır.`, `We add your best scores from all the games.`)}${ortak || Dunya.acik ? '' : T(' Şu an yalnızca bu cihazdaki skorlar görünüyor.', ' You can only see scores from this device now.')}</p>`
      : T('<p>Henüz skor yok. Bir bölümü bitir, ilk sen gir!</p>', '<p>No scores yet. Finish a level and be the first!</p>');
  }

  // ---------- Dünya tablosu ----------
  const HATA = {
    cok: T('Çok fazla deneme oldu. Biraz sonra yeniden dene.', 'Too many tries. Please try again later.'),
    kod: T('Bu kod bulunamadı. Harfleri kontrol et.', 'We can’t find this code. Check the letters.'),
    dolu: T('Bu ad çok sevilmiş! 🎲 ile başka bir ad seç.', 'Many players have this name! Press 🎲 for a new one.'),
  };
  const hataYazi = h => HATA[h] || T('Dünya tablosuna ulaşılamıyor. İnternetini kontrol et.', 'We can’t reach the world scoreboard. Check your internet.');
  const kodYaz = k => k.slice(0, 4) + '-' + k.slice(4);
  // Düğmeye basılınca işi yapar, sürerken düğmeyi kapatır, hatayı #hata'ya yazar
  async function yap(dugme, is, tamam) {
    dugme.disabled = true;
    const c = await is();
    if (!dugme.isConnected) return;
    dugme.disabled = false;
    if (c?.hata) $('hata').textContent = hataYazi(c.hata); else tamam(c);
  }

  async function dunyaTablosu(geri) {
    const u = Dunya.uye();
    ac(`<h1>${T('🏆 Skor tablosu', '🏆 Scoreboard')}</h1>${sekmeler(true)}<div id="tablo"><p>${T('Yükleniyor…', 'Loading…')}</p></div>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Bölümler', 'Levels')}</button>${u ? `<button class="dugme sade" id="d2">${T('🔑 Kodum', '🔑 My code')}</button>` : `<button class="dugme sade" id="d2">${T('🌍 Ben de katılayım', '🌍 Join')}</button>`}</div>`,
    { d1: geri, s1: () => skorTablosu(geri), s2: () => {}, d2: () => (u ? kodGoster(geri) : dunyaKatil(geri)) });
    const yer = $('tablo'), ben = u && await Dunya.gonder(), t = await Dunya.tablo();
    if ($('tablo') !== yer) return;
    if (ben?.hata === 'kod') { dunyaTablosu(geri); return; }
    if (t.hata) { yer.innerHTML = `<p>${hataYazi(t.hata)}</p>`; return; }
    const benMi = s => !!u && s.ad.join() === u.ad.join();
    // Adlar hazır kelimelerden kurulur, puanlar sayıya çevrilir: sunucudan gelen yazı sayfaya girmez
    yer.innerHTML = (u && ben && !ben.hata ? `<p class="dunyaAdi">${Adlar.yaz(u.ad)}<br><small>${ben.sira ? T(`Dünyada ${+ben.sira}. sıradasın! ${+ben.toplam} puan`, `You are number ${+ben.sira} in the world! ${+ben.toplam} points`) : T('Bir bölüm bitir, sıralamaya gir!', 'Finish a level to get a place!')}</small></p>` : '') +
      (t.satirlar.length ? `<table class="skor">${t.satirlar.slice(0, 20).map((s, i) => `<tr class="${benMi(s) ? 'ben' : ''}"><td>${madalya(i)}</td><td>${Adlar.yaz(s.ad)}</td><td>${+s.toplam}</td></tr>`).join('')}</table>`
        : `<p>${T('Dünya tablosu henüz boş. İlk sen ol!', 'The world scoreboard is empty. Be the first!')}</p>`);
  }

  function dunyaKatil(geri) {
    let ad = Adlar.rastgele();
    ac(`<h1>${T('🌍 Dünya adını seç', '🌍 Pick your world name')}</h1>
      <p class="dunyaAdi" id="secilen"></p>
      <p>${T('Bu adı ve puanlarını herkes görür. Takma adın bu cihazda kalır, kimseye gösterilmez.', 'Everybody can see this name and your points. Your nickname stays on this device.')}</p>
      <p>${T('👨‍👩‍👧 Katılmadan önce bir büyüğüne sor.', '👨‍👩‍👧 Ask a grown-up before you join.')}</p>
      <p id="hata" role="alert"></p>
      <div class="dugmeler"><button class="dugme sade" id="d2">${T('🎲 Başka ad', '🎲 New name')}</button><button class="dugme" id="d1">${T('Katıl!', 'Join!')}</button></div>
      <div class="dugmeler"><button class="dugme sade" id="d3">${T('🔑 Kodum var', '🔑 I have a code')}</button><button class="dugme sade" id="d4">${T('Geri', 'Back')}</button></div>`,
    { d1: () => yap($('d1'), () => Dunya.katil(ad), () => kodGoster(geri, true)), d2: () => { ad = Adlar.rastgele(); yaz(); }, d3: () => kodSor(geri), d4: () => dunyaTablosu(geri) });
    // Sayıyı sunucu verir, o yüzden burada ?? görünür
    const yaz = () => { $('secilen').textContent = Adlar.yaz([...ad, 0]).slice(0, -1) + '??'; $('hata').textContent = ''; };
    yaz();
  }

  function kodGoster(geri, ilk) {
    const u = Dunya.uye();
    ac(`<h1>${ilk ? T('🎉 Dünya tablosundasın!', '🎉 You are on the world scoreboard!') : T('🔑 Gizli kodun', '🔑 Your secret code')}</h1>
      <p class="dunyaAdi">${Adlar.yaz(u.ad)}</p><p class="gizliKod">${kodYaz(u.kod.replace(/[^A-Z0-9]/g, ''))}</p>
      <p>${T('Bu kodu bir kâğıda yaz ve sakla. Başka tablette ya da telefonda bu kodla devam edersin. Kimseye söyleme!', 'Write this code on paper and keep it. Use it to play on another tablet or phone. Don’t tell anyone!')}</p>
      <p id="hata" role="alert"></p>
      <div class="dugmeler"><button class="dugme" id="d1">${ilk ? T('Yazdım!', 'I wrote it down!') : T('Geri', 'Back')}</button>${ilk ? '' : `<button class="dugme sade" id="d2">${T('Tablodan çık', 'Leave')}</button>`}</div>`,
    { d1: () => dunyaTablosu(geri), ...(!ilk && { d2: () => ayrilSor(geri) }) });
  }

  function ayrilSor(geri) {
    ac(`<h1>${T('Tablodan çıkmak istiyor musun?', 'Do you want to leave?')}</h1>
      <p>${T('Dünya adın ve oradaki puanların silinir, geri gelmez. Bu cihazdaki puanların kalır.', 'Your world name and points go away forever. Your points on this device stay.')}</p><p id="hata" role="alert"></p>
      <div class="dugmeler"><button class="dugme sade" id="d1">${T('Hayır, kalayım', 'No, stay')}</button><button class="dugme" id="d2">${T('Evet, sil', 'Yes, delete')}</button></div>`,
    { d1: () => kodGoster(geri), d2: () => yap($('d2'), Dunya.ayril, () => dunyaTablosu(geri)) });
  }

  function kodSor(geri) {
    ac(`<h1>${T('🔑 Kodunu yaz', '🔑 Write your code')}</h1><p>${T('Öbür cihazdaki puanların buraya gelir.', 'Your points from the other device will come here.')}</p>
      <input id="kod" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345" aria-label="${T('Gizli kodun', 'Your secret code')}"><p id="hata" role="alert"></p>
      <div class="dugmeler"><button class="dugme" id="d1">${T('Devam et', 'Go on')}</button><button class="dugme sade" id="d2">${T('Geri', 'Back')}</button></div>`,
    { d1: () => yap($('d1'), () => Dunya.bagla($('kod').value), () => dunyaTablosu(geri)), d2: () => dunyaKatil(geri) });
    $('kod').onkeydown = e => { if (e.key === 'Enter') $('d1').click(); };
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
