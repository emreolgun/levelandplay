// Tek profil: kullanıcı adı + şifre, bütün oyunlarda aynı. Ana ekranda ve oyun menülerinde aynı pencere açılır.
// Profil.ac(sonra), Profil.tablo(sonra): pencere kapanınca sonra() çağrılır.
const Profil = (() => {
  const HATA = {
    ag: T('İnternete ulaşılamıyor. Biraz sonra yeniden dene.', 'No internet. Please try again later.'),
    cok: T('Çok fazla deneme oldu. Bir saat sonra yeniden dene.', 'Too many tries. Please try again in an hour.'),
    dolu: T('Bu ad alınmış. Başka bir ad dene ya da sonuna sayı ekle.', 'This name is taken. Try another name or add a number.'),
    giris: T('Ad ya da şifre yanlış.', 'Wrong name or password.'),
    kurtar: T('Ad ya da kurtarma kodu yanlış.', 'Wrong name or rescue code.'),
    adBicim: T('Ad 3–14 harf olsun ve harfle başlasın. Harf, sayı ve boşluk kullanabilirsin.', 'Use 3–14 letters. Start with a letter. You can use letters, numbers and spaces.'),
    adSayi: T('Adda en çok 4 sayı olabilir. Telefon numarası ya da doğum tarihi yazma!', 'Use 4 numbers at most. Don’t use your phone number or birthday!'),
    adKotu: T('Bu ad olmaz. Başka bir ad seç.', 'You can’t use this name. Pick another one.'),
    sifreKisa: T('Şifre en az 6 karakter olsun.', 'Use 6 or more characters for your password.'),
    sifreKolay: T('Bu şifre çok kolay bulunur. İki kelime dene, “mavi kedi” gibi.', 'This password is too easy. Try two words, like “blue cat”.'),
    sifreAd: T('Şifren adınla aynı olmasın.', 'Your password can’t be your name.'),
  };
  const yazi = h => HATA[h] || T('Bir sorun oldu. Biraz sonra yeniden dene.', 'Something went wrong. Please try again later.');
  const madalya = i => ['🥇', '🥈', '🥉'][i] || i + 1 + '.';
  const kacis = s => String(s).replace(/[&<>"']/g, k => `&#${k.charCodeAt(0)};`);
  let d = null, bitince = null;
  const $ = id => d.querySelector('#' + id);

  function pencere(html) {
    if (!d) {
      d = document.createElement('dialog'); d.className = 'profil';
      d.addEventListener('close', () => { const b = bitince; d.remove(); d = bitince = null; b?.(); dispatchEvent(new Event('profil')); });
      // Oyunun klavye tuşları yazarken çalışmasın
      for (const o of ['keydown', 'keyup']) d.addEventListener(o, e => e.stopPropagation());
      document.body.append(d); d.showModal();
    }
    d.innerHTML = `<button type="button" class="kapat" id="pKapat" aria-label="${T('Kapat', 'Close')}">✕</button>${html}`;
    d.scrollTop = 0; $('pKapat').onclick = () => d.close();
  }
  const bagla = isler => { for (const [id, is] of Object.entries(isler)) $(id).onclick = is; };
  const alan = (id, ad, tur, tamamla, ek = '') => `<label for="${id}">${ad}</label><span class="alan"><input id="${id}" name="${id}" type="${tur}" autocomplete="${tamamla}" autocapitalize="none" spellcheck="false" required ${ek}>${tur === 'password' ? `<button type="button" class="goz" data-goz="${id}" aria-label="${T('Şifreyi göster', 'Show password')}">👁</button>` : ''}</span>`;
  // Formu gönderir; sürerken düğme kapanır, hata #pHata'ya yazılır
  function form(is, tamam) {
    for (const g of d.querySelectorAll('[data-goz]')) g.onclick = () => { const i = $(g.dataset.goz); i.type = i.type === 'password' ? 'text' : 'password'; g.classList.toggle('acik', i.type === 'text'); };
    const f = d.querySelector('form');
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('[type=submit]'); if (b.disabled) return;
      b.disabled = true; $('pHata').textContent = '';
      const c = await is(); if (!f.isConnected) return;
      b.disabled = false; if (c.hata) $('pHata').textContent = yazi(c.hata); else tamam(c);
    };
  }
  const misafirKutusu = () => { const m = Dunya.misafir(); if (!m) return ''; const p = Object.values(m.bolumler).reduce((a, x) => a + x, 0); return `<label class="sec"><input type="checkbox" id="pMisafir" checked> ${T(`Bu cihazdaki puanları da ekle (${kacis(m.ad)}: ${p})`, `Add the points from this device, too (${kacis(m.ad)}: ${p})`)}</label>`; };
  const misafirMi = () => !!$('pMisafir')?.checked;

  function ac(sonra) { bitince = sonra || null; if (!Dunya.acik) takmaAd(); else if (Dunya.profil()) profilim(); else yeni(); }

  function yeni() {
    pencere(`<h2>${T('👤 Profilini oluştur', '👤 Make your profile')}</h2><p>${T('Bütün oyunlarda ve skor tablosunda bu ad görünür.', 'You will use this name in all the games and on the scoreboard.')}</p>
      <form>${alan('username', T('Kullanıcı adı', 'Username'), 'text', 'username', 'maxlength="14"')}<small>${T('Gerçek adını ve soyadını yazma, bir takma ad bul. Herkes görür!', 'Don’t use your real name. Everybody can see it!')}</small>
      ${alan('password', T('Şifre', 'Password'), 'password', 'new-password', 'minlength="6" maxlength="64"')}<small>${T('En az 6 karakter. Başka yerde kullandığın bir şifre olmasın.', '6 or more characters. Don’t use a password from another site.')}</small>
      ${misafirKutusu()}<p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Profili oluştur', 'Make profile')}</button></form>
      <p><button class="baglanti" id="pGiris">${T('Profilim var, giriş yap', 'I have a profile. Log in')}</button></p><p><small>${T('👨‍👩‍👧 Önce bir büyüğüne sor. E‑posta ya da telefon istemiyoruz.', '👨‍👩‍👧 Ask a grown-up first. We don’t ask for your email or phone number.')}</small></p>`);
    bagla({ pGiris: giris });
    form(() => Dunya.kayit($('username').value, $('password').value, misafirMi()), c => kurtarma(c, true));
  }
  function giris() {
    pencere(`<h2>${T('👋 Giriş yap', '👋 Log in')}</h2><form>${alan('username', T('Kullanıcı adı', 'Username'), 'text', 'username', 'maxlength="14"')}${alan('password', T('Şifre', 'Password'), 'password', 'current-password', 'maxlength="64"')}
      ${misafirKutusu()}<p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Giriş yap', 'Log in')}</button></form>
      <p><button class="baglanti" id="pUnut">${T('Şifremi unuttum', 'I forgot my password')}</button> · <button class="baglanti" id="pYeni">${T('Yeni profil', 'New profile')}</button></p>`);
    bagla({ pUnut: unuttum, pYeni: yeni });
    form(() => Dunya.giris($('username').value, $('password').value, misafirMi()), profilim);
  }
  function unuttum() {
    pencere(`<h2>${T('🔑 Yeni şifre', '🔑 New password')}</h2><p>${T('Profilini açarken verdiğimiz kurtarma kodunu yaz.', 'Write the rescue code we gave you with your profile.')}</p>
      <form>${alan('username', T('Kullanıcı adı', 'Username'), 'text', 'username', 'maxlength="14"')}${alan('kod', T('Kurtarma kodu', 'Rescue code'), 'text', 'off', 'maxlength="12" placeholder="ABCD-2345"')}${alan('password', T('Yeni şifre', 'New password'), 'password', 'new-password', 'minlength="6" maxlength="64"')}
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Şifreyi değiştir', 'Change password')}</button></form><p><button class="baglanti" id="pGeri">${T('Geri', 'Back')}</button></p>`);
    bagla({ pGeri: giris });
    form(() => Dunya.sifre({ ad: $('username').value, kurtar: $('kod').value, yeni: $('password').value }), c => kurtarma(c));
  }
  function degistir() {
    pencere(`<h2>${T('🔑 Şifremi değiştir', '🔑 Change my password')}</h2><form><input type="text" autocomplete="username" value="${kacis(Dunya.profil().ad)}" hidden>${alan('eski', T('Şimdiki şifre', 'Password now'), 'password', 'current-password', 'maxlength="64"')}${alan('password', T('Yeni şifre', 'New password'), 'password', 'new-password', 'minlength="6" maxlength="64"')}
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Değiştir', 'Change')}</button></form><p><button class="baglanti" id="pGeri">${T('Geri', 'Back')}</button></p>`);
    bagla({ pGeri: profilim });
    form(() => Dunya.sifre({ ad: Dunya.profil().ad, sifre: $('eski').value, yeni: $('password').value }), c => kurtarma(c));
  }
  function kurtarma(c, ilk) {
    pencere(`<h2>${ilk ? T('🎉 Profilin hazır!', '🎉 Your profile is ready!') : T('✅ Şifren değişti', '✅ Your password is new')}</h2><p class="buyukAd">${kacis(c.ad)}</p>
      <p>${T('Şifreni unutursan bu kurtarma kodu gerekir. Bir kâğıda yaz ya da bir büyüğüne ver. Bir daha gösteremeyiz!', 'If you forget your password, you need this rescue code. Write it on paper or give it to a grown-up. We can’t show it again!')}</p>
      <p class="gizliKod">${kacis(c.kurtar.slice(0, 4) + '-' + c.kurtar.slice(4))}</p><button class="dugme" id="pTamam">${T('Yazdım!', 'I wrote it down!')}</button>`);
    bagla({ pTamam: () => d.close() });
  }
  function profilim() {
    const p = Dunya.profil(); if (!p) { giris(); return; }
    pencere(`<h2>👤 ${T('Profilim', 'My profile')}</h2><p class="buyukAd">${kacis(p.ad)}<br><small id="pSira">…</small></p>
      <div class="dugmeler"><button class="dugme" id="pOyna">${T('Oyna!', 'Play!')}</button><button class="dugme sade" id="pTablo">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button></div>
      <p><button class="baglanti" id="pCik">${T('Çıkış yap', 'Log out')}</button> · <button class="baglanti" id="pDegis">${T('Şifremi değiştir', 'Change password')}</button> · <button class="baglanti" id="pSil">${T('Profilimi sil', 'Delete profile')}</button></p>`);
    bagla({ pOyna: () => d.close(), pTablo: tabloGoster, pDegis: degistir, pSil: silSor, pCik: () => { Dunya.cikis(); dispatchEvent(new Event('profil')); giris(); } });
    const yer = $('pSira');
    Dunya.gonder().then(c => { if (!yer.isConnected) return; if (c?.hata === 'jeton') { giris(); return; } yer.textContent = !c || c.hata ? yazi(c?.hata) : c.sira ? T(`Dünyada ${+c.sira}. sıradasın · ${+c.toplam} puan`, `Number ${+c.sira} in the world · ${+c.toplam} points`) : T('Bir bölüm bitir, sıralamaya gir!', 'Finish a level to get a place!'); });
  }
  function silSor() {
    pencere(`<h2>${T('Profilin silinsin mi?', 'Delete your profile?')}</h2><p>${T('Adın ve bütün puanların silinir, geri gelmez. Emin misin? Şifreni yaz.', 'Your name and all your points go away forever. Are you sure? Write your password.')}</p>
      <form><input type="text" autocomplete="username" value="${kacis(Dunya.profil().ad)}" hidden>${alan('password', T('Şifre', 'Password'), 'password', 'current-password', 'maxlength="64"')}<p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Evet, sil', 'Yes, delete')}</button></form><p><button class="baglanti" id="pGeri">${T('Hayır, kalsın', 'No, keep it')}</button></p>`);
    bagla({ pGeri: profilim });
    form(() => Dunya.sil($('password').value), () => d.close());
  }

  function tablo(sonra) { bitince = sonra || null; tabloGoster(); }
  async function tabloGoster() {
    const p = Dunya.profil();
    pencere(`<h2>${T('🏆 Skor tablosu', '🏆 Scoreboard')}</h2><div id="pListe"><p>${T('Yükleniyor…', 'Loading…')}</p></div><p><small>${T('Bütün oyunlarda, her bölümdeki en iyi puanların toplanır.', 'We add your best scores from all the games.')}</small></p>
      <div class="dugmeler">${Dunya.acik && !p ? `<button class="dugme" id="pAc">${T('👤 Profil aç, sen de katıl', '👤 Make a profile and join')}</button>` : ''}<button class="dugme sade" id="pTamam">${T('Kapat', 'Close')}</button></div>`);
    bagla({ pTamam: () => d.close(), ...($('pAc') && { pAc: yeni }) });
    const yer = $('pListe'); let ben = null, c;
    if (Dunya.acik) { ben = await Dunya.gonder(); c = await Dunya.tablo(); } else c = { satirlar: (await Skor.liste()).satirlar.map(s => ({ ad: s.ad, toplam: s.puan })) };
    if (!yer.isConnected) return;
    if (c.hata) { yer.innerHTML = `<p>${yazi(c.hata)}</p>`; return; }
    const adim = Dunya.acik ? p?.ad : Kayit.oyuncu(), liste = c.satirlar.slice(0, 20);
    const satir = (i, s) => `<tr class="${s.ad === adim ? 'ben' : ''}"><td>${madalya(i)}</td><td>${kacis(s.ad)}</td><td>${+s.toplam}</td></tr>`;
    yer.innerHTML = liste.length ? `<table class="skor">${liste.map((s, i) => satir(i, s)).join('')}${ben && !ben.hata && ben.sira > liste.length ? satir(ben.sira - 1, ben) : ''}</table>` : `<p>${T('Tablo henüz boş. Bir bölüm bitir, ilk sen ol!', 'The scoreboard is empty. Finish a level and be the first!')}</p>`;
  }
  // Evdeki sunucuda profil yok: yalnızca takma ad
  function takmaAd() {
    pencere(`<h2>${T('Kim oynuyor?', 'Who is playing?')}</h2><form>${alan('username', T('Takma adın', 'Your nickname'), 'text', 'off', 'maxlength="14"')}<p class="hata" id="pHata"></p><button class="dugme" type="submit">${T('Tamam', 'OK')}</button></form><p><button class="baglanti" id="pTablo">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button></p>`);
    $('username').value = Kayit.oyuncu(); bagla({ pTablo: tabloGoster });
    form(async () => { Kayit.oyuncuKoy($('username').value); return {}; }, () => d.close());
  }
  return { ac, tablo };
})();
