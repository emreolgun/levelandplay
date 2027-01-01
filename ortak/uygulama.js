// Siteyi uygulama gibi ekleme: destekleyen tarayıcıda düğme kurulumu açar, ötekilerde nasıl ekleneceğini anlatır.
// Açık bir ekleme yolu yoksa (bilgisayarda Firefox gibi) hiç görünmez.
(() => {
  const yer = document.getElementById('uygulama');
  const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (kurulu) return;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  let istek = null;

  yer.innerHTML = `<img src="ortak/simge.svg" alt=""><p><b>${T('Uygulama gibi ekle', 'Add it like an app')}</b><small>${T('Tam ekran açılır, internetsiz de oynanır.', 'Full screen. You can play offline too.')}</small></p>
    <button class="dugme" id="uygEkle">${T('Ekle', 'Add')}</button><button id="uygKapat" aria-label="${T('Kapat', 'Close')}">✕</button>`;
  // Kapatılınca sayfanın altına iner, kaybolmaz
  const asagi = () => { document.querySelector('main').append(yer); document.getElementById('uygKapat').hidden = true; };
  const goster = () => { if (Kayit.veri.uygAsagi) asagi(); yer.hidden = false; };

  const adimlar = apple
    ? T(['<b>Paylaş</b> düğmesine dokun (oklu kare <span aria-hidden="true">⬆️</span>).', '<b>Ana Ekrana Ekle</b> yazısını bul. Görmüyorsan listeyi aşağı kaydır.', '<b>Ekle</b> düğmesine dokun.'],
      ['Tap the <b>Share</b> button (a square with an arrow <span aria-hidden="true">⬆️</span>).', 'Find <b>Add to Home Screen</b>. Scroll down if you can’t see it.', 'Tap <b>Add</b>.'])
    : T(['Tarayıcının <b>⋮</b> menüsünü aç.', '<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b> yazısına dokun.', '<b>Yükle</b> ya da <b>Ekle</b> düğmesine dokun.'],
      ['Open the browser menu <b>⋮</b>.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.', 'Tap <b>Install</b> or <b>Add</b>.']);
  function anlat() {
    const d = document.createElement('dialog');
    d.className = 'uygAnlat';
    d.innerHTML = `<h2>${T('Ana ekrana ekle', 'Add to your home screen')}</h2><ol>${adimlar.map(a => `<li>${a}</li>`).join('')}</ol><form method="dialog"><button class="dugme">${T('Tamam', 'OK')}</button></form>`;
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); istek = e; goster(); });
  addEventListener('appinstalled', () => { yer.hidden = true; });
  document.getElementById('uygEkle').onclick = async () => {
    if (!istek) return anlat();
    const i = istek; istek = null;   // her istek bir kez kullanılabilir
    i.prompt();
    if ((await i.userChoice).outcome === 'accepted') yer.hidden = true;
  };
  document.getElementById('uygKapat').onclick = () => { Kayit.veri.uygAsagi = true; Kayit.sakla(); asagi(); };
  if (apple || android) goster();
})();
