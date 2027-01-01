// Dil: Türkçe ve İngilizce. Her sayfada ilk yüklenen dosya.
//   Kodda:  T('Merhaba', 'Hello')
//   HTML'de: <p data-en="Hello">Merhaba</p>, aria-label için data-en-label="..."
// Yeni yazı eklerken ikisini birlikte yaz.
const Dil = (() => {
  let secilen;
  try { secilen = JSON.parse(localStorage.getItem('karamel-dunyasi') || '{}').dil; } catch { /* kayıt okunamadı */ }
  // Seçilmediyse cihazın dili: Türkçe değilse İngilizce
  const kod = ['tr', 'en'].includes(secilen) ? secilen : (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  document.documentElement.lang = kod;
  if (kod === 'en') {
    for (const e of document.querySelectorAll('[data-en]')) e.innerHTML = e.dataset.en;
    for (const e of document.querySelectorAll('[data-en-label]')) e.setAttribute('aria-label', e.dataset.enLabel);
  }
  return { kod, sec(k) { Kayit.veri.dil = k; Kayit.sakla(); location.reload(); } };
})();
const T = (tr, en) => (Dil.kod === 'en' ? en : tr);
