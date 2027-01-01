// Siteyi uygulama gibi ekleme: destekleyen tarayıcıda düğme kurulumu açar, ötekilerde nasıl ekleneceğini anlatır.
// Açık bir ekleme yolu yoksa (bilgisayarda Firefox gibi) hiç görünmez.
(() => {
  const yer = document.getElementById('uygulama');
  const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (kurulu) return;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  // iPhone ve iPad'de site kendini ekleyemez, yalnızca yolu gösterebilir. Uygulama içi tarayıcılarda (WhatsApp, Instagram) bu yol da yoktur.
  const uygIci = apple && !/Safari\//.test(navigator.userAgent);
  let istek = null;

  yer.innerHTML = `<img src="ortak/simge.svg" alt=""><p><b>${T('Uygulama gibi ekle', 'Add it like an app')}</b><small>${T('Tam ekran açılır, internetsiz de oynanır.', 'Full screen. You can play offline too.')}</small></p>
    <button class="dugme" id="uygEkle">${apple ? T('Nasıl?', 'How?') : T('Ekle', 'Add')}</button><button id="uygKapat" aria-label="${T('Kapat', 'Close')}">✕</button>`;
  // Kapatılınca sayfanın altına iner, kaybolmaz
  const asagi = () => { document.querySelector('main').append(yer); document.getElementById('uygKapat').hidden = true; };
  const goster = () => { if (Kayit.veri.uygAsagi) asagi(); yer.hidden = false; };

  const adimlar = apple
    ? T([...(uygIci ? ['Önce bu sayfayı <b>Safari</b>’de aç.'] : []), 'Safari’nin <b>Paylaş</b> düğmesine dokun (oklu kare <span aria-hidden="true">⬆️</span>). Adres çubuğunun yanında ya da ekranın altında. Yoksa <b>•••</b> düğmesinin içinde.', 'Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b> yazısına dokun.', '“Web Uygulaması Olarak Aç” yazısı varsa açık kalsın. Sağ üstteki <b>Ekle</b> düğmesine dokun.', 'Oyun kolu simgesi ana ekranına gelir. Son sayfaya da bak!'],
      [...(uygIci ? ['First, open this page in <b>Safari</b>.'] : []), 'Tap <b>Share</b> in Safari (a square with an arrow <span aria-hidden="true">⬆️</span>). It is next to the address bar or at the bottom. If not, look inside <b>•••</b>.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'If you see “Open as Web App”, leave it on. Tap <b>Add</b> at the top right.', 'You will see the gamepad icon on your home screen. Check the last page too!'])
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
