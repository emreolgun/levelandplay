// Tek profil: oyuncu adı + şifre, bütün oyunlarda aynı. Ana ekrandan açılır.
// 9 yaşındaki bir çocuk tek başına kullanabilmeli: her adımda tek soru, tek büyük düğme, kısa cümle.
// Profil.ac(sonra), Profil.tablo(sonra): pencere kapanınca sonra() çağrılır.
const Profil = (() => {
  const HATA = {
    ag: T('İnternet yok gibi. Biraz sonra yine dene.', 'No internet. Try again later.'),
    cok: T('Çok denedin. Bir saat sonra yine dene.', 'Too many tries. Try again in an hour.'),
    dolu: T('Bu adı başkası almış. Başka bir ad dene!', 'Someone has this name. Try another one!'),
    giris: T('Ad ya da şifre yanlış.', 'Wrong name or password.'),
    kurtar: T('Ad ya da kod yanlış.', 'Wrong name or code.'),
    adBicim: T('3–14 harf yaz. Harfle başla, emoji koyma.', 'Use 3–14 letters. Start with a letter. No emojis.'),
    adSayi: T('En çok 4 sayı yazabilirsin. Telefon numaranı yazma!', 'Use 4 numbers at most. Don’t write your phone number!'),
    adKotu: T('Bu ad olmaz. Başka bir ad dene.', 'You can’t use this name. Try another one.'),
    sifreKisa: T('Şifren çok kısa. En az 6 harf yaz.', 'Too short. Use 6 or more letters.'),
    sifreKolay: T('Bu şifreyi herkes bulur! Aklına gelen iki komik kelime yaz.', 'This one is too easy! Write two funny words.'),
    sifreAd: T('Şifren adınla aynı olmasın.', 'Your password can’t be your name.'),
  };
  const yazi = h => HATA[h] || T('Bir sorun oldu. Biraz sonra yine dene.', 'Something went wrong. Try again later.');
  const madalya = i => ['🥇', '🥈', '🥉'][i] || i + 1 + '.';
  const kacis = s => String(s).replace(/[&<>"']/g, k => `&#${k.charCodeAt(0)};`);
  let d = null, bitince = null;
  const $ = id => d.querySelector('#' + id);

  function kapat() {
    const e = d, b = bitince; if (!e) return;
    d = bitince = null; e.close(); e.remove(); b?.(); dispatchEvent(new Event('profil'));
  }
  function pencere(html) {
    if (!d) {
      d = document.createElement('dialog'); d.className = 'profil';
      d.addEventListener('close', e => { if (e.target === d) kapat(); });   // Esc ile kapanınca
      // Oyunun klavye tuşları yazarken çalışmasın
      for (const o of ['keydown', 'keyup']) d.addEventListener(o, e => e.stopPropagation());
      document.body.append(d); d.showModal();
    }
    d.innerHTML = `<button type="button" class="kapat" id="pKapat" aria-label="${T('Kapat', 'Close')}">✕</button>${html}`;
    d.scrollTop = 0; $('pKapat').onclick = () => kapat();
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
  // Şifre kuralları ekranda durur, yazdıkça ✅ olur. Son sözü sunucu söyler (skor-sunucu/kurallar.js).
  const KOLAY = ['123456', '1234567', '12345678', '123456789', '1234567890', 'password', 'sifrem', 'parola', 'qwerty', 'qwertyui', 'asdfgh', 'abcdef', 'abc123', '123abc', '123123', '121212', '112233', '654321', 'iloveyou', 'levelandplay', 'sifre123', 'password1', '1q2w3e', 'mavikedi', 'bluecat', 'kirmizielma', 'redapple'];
  const duz = x => x.replace(/[İI]/g, 'i').toLowerCase().replace(/[çğıöşüâîû]/g, h => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[h]).replace(/[^a-z0-9]/g, '');
  const KURAL = [
    [T('En az 6 harf ya da sayı', '6 or more letters or numbers'), x => x.length >= 6],
    [T('Kolay olmasın: 123456 olmaz', 'Not too easy: 123456 is no good'), x => new Set(x).size > 2 && !KOLAY.includes(duz(x))],
    [T('Oyuncu adınla aynı olmasın', 'Not the same as your player name'), (x, ad) => !!x && (!duz(x) || duz(x).replace(/\d+$/, '') !== duz(ad).replace(/\d+$/, ''))],
  ];
  const kurallar = () => `<ul class="kurallar" id="pKural" aria-label="${T('Şifre kuralları', 'Password rules')}">${KURAL.map(k => `<li><i>⚪</i> ${k[0]}</li>`).join('')}</ul>`;
  function kuralBagla(ad) {
    const bak = () => KURAL.forEach((k, i) => { const li = $('pKural').children[i], tamam = k[1]($('password').value, ad()); li.classList.toggle('tamam', tamam); li.firstChild.textContent = tamam ? '✅' : '⚪'; });
    d.querySelector('form').addEventListener('input', bak); bak();
  }
  const misafirPuan = () => Object.values(Dunya.misafir()?.bolumler || {}).reduce((a, x) => a + x, 0);
  const altDugme = (id, yazi) => `<button class="dugme sade" id="${id}">${yazi}</button>`;
  const geriDugme = is => { d.insertAdjacentHTML('afterbegin', `<button type="button" class="geri" id="pGeri" aria-label="${T('Geri', 'Back')}">◀</button>`); $('pGeri').onclick = is; };

  function ac(sonra) { bitince = sonra || null; if (!Dunya.acik) takmaAd(); else if (Dunya.profil()) profilim(); else karsila(); }

  function karsila() {
    pencere(`<h2>${T('👋 Merhaba!', '👋 Hi!')}</h2><div class="alta">
      <button class="dugme" id="pYeni">${T('✨ Yeni oyuncuyum', '✨ I’m new')}</button>${altDugme('pGiris', T('🔑 Daha önce oynadım', '🔑 I played before'))}</div>`);
    bagla({ pYeni: () => yeniAd(), pGiris: giris });
  }
  // Ad önerisi: iki kelime yan yana
  const BIR = T('Hızlı Gizli Süper Neon Kozmik Buzlu Çılgın Uçan Altın Mavi', 'Fast Secret Super Neon Cosmic Icy Crazy Flying Golden Blue').split(' '), IKI = T('Roket Tilki Ninja Panda Kaplan Robot Yıldız Ejder Baykuş Kurt', 'Rocket Fox Ninja Panda Tiger Robot Star Dragon Owl Wolf').split(' ');
  const sec = l => l[Math.floor(Math.random() * l.length)];
  function oneri() { let a; do a = sec(BIR) + ' ' + sec(IKI); while (a.length > 12); return a + (Math.floor(Math.random() * 90) + 10 + '').slice(0, 14 - a.length); }

  // 1. adım: ad, 2. adım: şifre, 3. adım: kod
  function yeniAd(ad = '') {
    pencere(`<p class="adim">1 / 2</p><h2>${T('Oyuncu adın ne olsun?', 'Pick your player name')}</h2>
      <form>${alan('username', T('Oyuncu adı', 'Player name'), 'text', 'username', 'maxlength="14"')}<button type="button" class="baglanti" id="pZar">${T('🎲 Bana bir ad bul', '🎲 Find me a name')}</button>
      <p class="not">${T('🙈 Gerçek adını yazma. Bunu herkes görür!', '🙈 Don’t use your real name. Everyone can see it!')}</p>
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Devam', 'Next')}</button></form>`);
    geriDugme(karsila); $('username').value = ad;
    bagla({ pZar: () => { $('username').value = oneri(); $('pHata').textContent = ''; } });
    form(() => Dunya.adBak($('username').value), () => yeniSifre($('username').value.trim()));
  }
  function yeniSifre(ad) {
    pencere(`<p class="adim">2 / 2</p><h2>${T('Gizli şifreni yaz', 'Write a secret password')}</h2><p class="buyukAd">${kacis(ad)}</p>
      <form><input type="text" name="username" autocomplete="username" value="${kacis(ad)}" hidden>${alan('password', T('Şifre', 'Password'), 'password', 'new-password', 'maxlength="64"')}${kurallar()}
      <p class="not">${T('🤫 Aklında kalacak iki komik kelime yaz. Kimseye söyleme!', '🤫 Write two funny words you can remember. Don’t tell anyone!')}</p>
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Bitti!', 'Done!')}</button></form>`);
    geriDugme(() => yeniAd(ad)); kuralBagla(() => ad);
    form(() => Dunya.kayit(ad, $('password').value, true), c => kurtarma(c, true));
  }
  function kurtarma(c, ilk) {
    pencere(`<h2>${ilk ? T('🎉 Hazırsın!', '🎉 You’re ready!') : T('✅ Şifren değişti', '✅ Password changed')}</h2><p class="buyukAd">${kacis(c.ad)}</p>
      <p>${T('👨‍👩‍👧 Bu kodu bir büyüğüne ver, saklasın. Şifreni unutursan lazım olur.', '👨‍👩‍👧 Give this code to a grown-up. You need it if you forget your password.')}</p>
      <p class="gizliKod">${kacis(c.kurtar.slice(0, 4) + '-' + c.kurtar.slice(4))}</p><div class="alta"><button class="dugme" id="pTamam">${T('Kodu sakladık', 'We kept the code')}</button></div>`);
    bagla({ pTamam: () => kapat() });
  }
  function giris() {
    const puan = misafirPuan();
    pencere(`<h2>${T('🔑 Giriş', '🔑 Log in')}</h2><form>${alan('username', T('Oyuncu adı', 'Player name'), 'text', 'username', 'maxlength="14"')}${alan('password', T('Şifre', 'Password'), 'password', 'current-password', 'maxlength="64"')}
      ${puan ? `<label class="sec"><input type="checkbox" id="pMisafir" checked> ${T(`Misafirken kazandığım ${puan} puanı da ekle`, `Add my ${puan} guest points, too`)}</label>` : ''}
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Gir', 'Go')}</button></form><p><button class="baglanti" id="pUnut">${T('Şifremi unuttum', 'I forgot my password')}</button></p>`);
    geriDugme(karsila); bagla({ pUnut: unuttum });
    form(() => Dunya.giris($('username').value, $('password').value, !!$('pMisafir')?.checked), profilim);
  }
  function unuttum() {
    pencere(`<h2>${T('🔑 Yeni şifre', '🔑 New password')}</h2><p>${T('Büyüğündeki kodu iste, buraya yaz.', 'Ask your grown-up for the code.')}</p>
      <form>${alan('username', T('Oyuncu adı', 'Player name'), 'text', 'username', 'maxlength="14"')}${alan('kod', T('Kod', 'Code'), 'text', 'off', 'maxlength="12" placeholder="ABCD-2345"')}${alan('password', T('Yeni şifre', 'New password'), 'password', 'new-password', 'maxlength="64"')}${kurallar()}
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Değiştir', 'Change')}</button></form>`);
    geriDugme(giris); kuralBagla(() => $('username').value);
    form(() => Dunya.sifre({ ad: $('username').value, kurtar: $('kod').value, yeni: $('password').value }), c => kurtarma(c));
  }
  function profilim() {
    const p = Dunya.profil(); if (!p) { giris(); return; }
    pencere(`<h2>${T('👤 Ben', '👤 Me')}</h2><p class="buyukAd">${kacis(p.ad)}<br><small id="pSira">…</small></p>
      <div class="alta"><button class="dugme" id="pTablo">${T('🏆 Skor tablosu', '🏆 Scoreboard')}</button>${altDugme('pAyar', T('⚙️ Ayarlar', '⚙️ Settings'))}</div>`);
    bagla({ pTablo: tabloGoster, pAyar: ayarlar });
    const yer = $('pSira');
    Dunya.gonder().then(c => { if (!yer.isConnected) return; if (c?.hata === 'jeton') { giris(); return; } yer.textContent = !c || c.hata ? yazi(c?.hata) : siraYaz(c); });
  }
  const siraYaz = c => (c.sira ? T(`${+c.sira}. sıradasın · ${+c.toplam} puan`, `You are number ${+c.sira} · ${+c.toplam} points`) : T('Bir bölüm bitir, listeye gir!', 'Finish a level and join the list!'));
  function ayarlar() {
    pencere(`<h2>${T('⚙️ Ayarlar', '⚙️ Settings')}</h2><div class="alta">${altDugme('pCik', T('👋 Çıkış yap', '👋 Log out'))}${altDugme('pDegis', T('🔑 Şifremi değiştir', '🔑 Change password'))}${altDugme('pSil', T('🗑️ Adımı sil', '🗑️ Delete my name'))}</div>`);
    geriDugme(profilim);
    bagla({ pDegis: degistir, pSil: silSor, pCik: () => { Dunya.cikis(); dispatchEvent(new Event('profil')); karsila(); } });
  }
  const gizliAd = () => `<input type="text" name="username" autocomplete="username" value="${kacis(Dunya.profil().ad)}" hidden>`;
  function degistir() {
    pencere(`<h2>${T('🔑 Şifremi değiştir', '🔑 Change password')}</h2><form>${gizliAd()}${alan('eski', T('Eski şifre', 'Old password'), 'password', 'current-password', 'maxlength="64"')}${alan('password', T('Yeni şifre', 'New password'), 'password', 'new-password', 'maxlength="64"')}${kurallar()}
      <p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Değiştir', 'Change')}</button></form>`);
    geriDugme(ayarlar); kuralBagla(() => Dunya.profil().ad);
    form(() => Dunya.sifre({ ad: Dunya.profil().ad, sifre: $('eski').value, yeni: $('password').value }), c => kurtarma(c));
  }
  function silSor() {
    pencere(`<h2>${T('🗑️ Adın silinsin mi?', '🗑️ Delete your name?')}</h2><p>${T('Adın ve bütün puanların gider, geri gelmez. Silmek için şifreni yaz.', 'Your name and points go away forever. To delete, write your password.')}</p>
      <form>${gizliAd()}${alan('password', T('Şifre', 'Password'), 'password', 'current-password', 'maxlength="64"')}<p class="hata" id="pHata" role="alert"></p><button class="dugme" type="submit">${T('Evet, sil', 'Yes, delete')}</button></form>`);
    geriDugme(ayarlar);
    form(() => Dunya.sil($('password').value), () => kapat());
  }

  function tablo(sonra) { bitince = sonra || null; tabloGoster(); }
  async function tabloGoster() {
    const p = Dunya.profil();
    pencere(`<h2>${T('🏆 Skor tablosu', '🏆 Scoreboard')}</h2><div id="pListe"><p>${T('Geliyor…', 'Loading…')}</p></div>
      ${Dunya.acik && !p ? `<div class="alta"><button class="dugme" id="pAc">${T('Ben de gireyim!', 'I want to join!')}</button></div>` : ''}`);
    if ($('pAc')) bagla({ pAc: karsila });
    const yer = $('pListe'); let ben = null, c;
    if (Dunya.acik) { ben = await Dunya.gonder(); c = await Dunya.tablo(); } else c = { satirlar: (await Skor.liste()).satirlar.map(s => ({ ad: s.ad, toplam: s.puan })) };
    if (!yer.isConnected) return;
    if (c.hata) { yer.innerHTML = `<p>${yazi(c.hata)}</p>`; return; }
    const adim = Dunya.acik ? p?.ad : Kayit.oyuncu(), liste = c.satirlar.slice(0, 10);
    const satir = (i, s) => `<tr class="${s.ad === adim ? 'ben' : ''}"><td>${madalya(i)}</td><td>${kacis(s.ad)}</td><td>${+s.toplam}</td></tr>`;
    yer.innerHTML = (ben?.sira ? `<p><b>${siraYaz(ben)}</b></p>` : '') + (liste.length ? `<table class="skor">${liste.map((s, i) => satir(i, s)).join('')}${ben && !ben.hata && ben.sira > liste.length ? satir(ben.sira - 1, ben) : ''}</table>` : `<p>${T('Liste boş. İlk sen ol!', 'The list is empty. Be the first!')}</p>`);
  }
  // Evdeki sunucuda profil yok: yalnızca takma ad
  function takmaAd() {
    pencere(`<h2>${T('Kim oynuyor?', 'Who is playing?')}</h2><form>${alan('username', T('Takma adın', 'Your nickname'), 'text', 'off', 'maxlength="14"')}<p class="hata" id="pHata"></p><button class="dugme" type="submit">${T('Tamam', 'OK')}</button></form>`);
    $('username').value = Kayit.oyuncu();
    form(async () => { Kayit.oyuncuKoy($('username').value); return {}; }, () => kapat());
  }
  return { ac, tablo };
})();
