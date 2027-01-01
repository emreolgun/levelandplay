// Uzaktan oynama: oda açma, kodla girme, bağlantı. İki cihaz skor-sunucu/oda.js üzerinden konuşur.
// Uzak.ac({ oyun, basla(ben), mesaj(v), koptu(), geldi(), bitti() })   ben: 0 odayı kuran, 1 konuk
// Yazışma yoktur: oyuncular birbirine yalnızca hazır simgeler yollar, ad da gitmez.
const Uzak = (() => {
  const SITE = 'https://levelandplay-skor.levelandplay.workers.dev';
  const ADRES = location.hostname.endsWith('levelandplay.com') ? SITE : location.host === 'localhost:8124' ? 'http://localhost:8127' : '';
  const TEPKI = ['👍', '😂', '🎉', '🔥', '😮', '❤️'];
  const $ = id => document.getElementById(id);
  const HATA = {
    yok: T('Bu kod yok ya da süresi bitti. Arkadaşın yeni oda açsın.', 'This code doesn’t work. Ask your friend for a new one.'),
    dolu: T('Bu oda dolu.', 'This room is full.'),
    cok: T('Çok denedin. Biraz sonra yine dene.', 'Too many tries. Try again later.'),
    ag: T('Bağlanamadık. İnternetini kontrol et.', 'We can’t connect. Check your internet.'),
  };
  let O = null, kod = '', anahtar = null, ws = null, ben = 0, bagli = false, basladi = false, kapandi = true, deneme = null, ses = 0;
  // Oyun iletileri sırayla ve eksiksiz gider: karşı taraf aldığını söyleyene kadar "giden"de bekler
  let giden = [], sonNo = 0, alinan = 0, soylenen = 0;

  // ---------- Bağlantı ----------
  function baglan(katil) {
    clearTimeout(deneme);
    const w = ws = new WebSocket(`${ADRES.replace('http', 'ws')}/oda/gir?kod=${kod}`);
    const sure = setTimeout(() => kopar(w), 9000);
    w.onopen = () => w.send(JSON.stringify({ oyun: O.oyun, ...(anahtar && { anahtar }) }));
    w.onmessage = e => {
      if (ws !== w || kapandi) return;
      ses = Date.now();
      if (e.data === 'o') return;
      if (e.data[0] === 'm') { al(e.data.slice(1)); return; }
      let m; try { m = JSON.parse(e.data); } catch { return; }
      clearTimeout(sure);
      if (m.t === 'girdin') { ben = m.kim; anahtar = m.anahtar; if (m.es) esGeldi(); else if (basladi) bekle(true); else if (ben) kodSor(T('Arkadaşın bekleniyor…', 'Waiting for your friend…')); }
      else if (m.t === 'geldi') esGeldi();
      else if (m.t === 'koptu') { bagli = false; if (basladi) { O.koptu(); bekle(true); } }
      else if (m.t === 'cikti' || m.t === 'bitti') son(m.t === 'cikti' ? T('Arkadaşın çıktı.', 'Your friend left.') : T('Oda kapandı.', 'The room is closed.'));
      else if (m.t === 'oyun' && /^[a-z]+$/.test(m.oyun)) { kapandi = true; location.href = `${m.oyun}.html#oda=${kod}`; }
      else if (m.t === 'yok' || m.t === 'dolu') { if (basladi || !katil) son(HATA[m.t]); else { birak(); kodSor(HATA[m.t]); } }
    };
    w.onclose = () => { clearTimeout(sure); kopar(w); };
  }
  // İnternet giderken tarayıcı kapanışı geç bildirebilir: beklemeden kopmuş sayılır
  function kopar(w) {
    if (ws !== w || kapandi) return;
    ws = null; w.close();
    if (!anahtar) { birak(); kodSor(HATA.ag); return; }      // hiç giremedi
    if (bagli) { bagli = false; if (basladi) { O.koptu(); bekle(true); } }
    deneme = setTimeout(baglan, 1500);
  }
  setInterval(() => {
    if (kapandi || !ws || ws.readyState === 0) return;
    if (ws.readyState > 1 || Date.now() - ses > 12000) kopar(ws); else ws.send('p');
  }, 5000);
  addEventListener('offline', () => { if (ws) kopar(ws); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !kapandi && !ws && anahtar) baglan(); });
  addEventListener('pagehide', e => { if (!kapandi && !e.persisted && ws?.readyState === 1) ws.send('x'); });

  function esGeldi() {
    bagli = true; bekle(false); tel({ y: 1 });
    if (basladi) O.geldi(); else { basladi = true; document.body.classList.add('uzakta'); O.basla(ben); }
  }
  const tel = v => { if (ws?.readyState === 1 && bagli) { soylenen = alinan; ws.send('m' + JSON.stringify({ ...v, a: alinan })); } };
  // ucucu: kaybolursa önemi yok (sürekli yenisi gidiyor)
  function gonder(v, ucucu) {
    if (kapandi) return;
    if (ucucu) { tel({ v }); return; }
    const q = { n: ++sonNo, v }; giden.push(q); tel(q);
  }
  // Karşıdan gelen yazı sayfaya konabilir: içinde HTML işareti olan ileti atılır
  const temiz = (_, x) => { if (typeof x === 'string' && (x.length > 60 || /[<>&"'`]/.test(x))) throw Error('yazı'); return x; };
  function al(metin) {
    let m; try { m = JSON.parse(metin, temiz); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (Number.isInteger(m.a)) giden = giden.filter(q => q.n > m.a);
    if (m.y) { for (const q of giden) tel(q); }
    if (m.n !== undefined) {
      if (m.n <= alinan) return;
      if (m.n !== alinan + 1) { tel({ i: 1 }); return; }      // arada eksik var: yeniden iste
      alinan = m.n;
      if (alinan - soylenen >= 15) tel({});
    }
    if (m.i) for (const q of giden) tel(q);
    const v = m.v;
    if (!v || typeof v !== 'object') return;
    if (v.t === 'e') { goster(v.e); return; }
    try { O.mesaj(v); } catch (hata) { console.error(hata); }
  }

  // ---------- Panolar ----------
  const dugme = () => (ADRES ? `<button class="dugme sade" id="uzakAc">${T('🌍 Uzaktan oyna', '🌍 Play online')}</button>` : '');
  function ac(o) {
    O = o;
    const d = /^#oda=([1-9]\d{5})$/.exec(location.hash);
    if (d) {
      history.replaceState(null, '', location.pathname + location.search);
      Pano.ac(`<h1>${T('👋 Arkadaşın seni çağırıyor!', '👋 Your friend is calling you!')}</h1><div class="dugmeler"><button class="dugme" id="d1">${T('Katıl!', 'Join!')}</button><button class="dugme sade" id="d2">${T('Hayır', 'No')}</button></div>`,
        { d1: () => { Ses.baslat(); gir(d[1]); }, d2: () => O.bitti() });
      return;
    }
    Pano.ac(`<h1>${T('🌍 Uzaktan oyna', '🌍 Play online')}</h1><p>${T('Sen burada, arkadaşın kendi evinde!', 'You are here, your friend is at home!')}</p>
      <div class="dugmeler alta"><button class="dugme" id="d1">${T('✨ Oda aç', '✨ Make a room')}</button><button class="dugme sade" id="d2">${T('🔢 Kodum var', '🔢 I have a code')}</button><button class="dugme sade" id="d3">${T('Geri', 'Back')}</button></div>`,
    { d1: kur, d2: () => kodSor(), d3: () => O.bitti() });
  }
  function sifirla(k) { kod = k; anahtar = null; kapandi = false; basladi = bagli = false; giden = []; sonNo = alinan = soylenen = 0; ses = Date.now(); }

  async function kur() {
    Ses.baslat(); $('d1').disabled = true;
    let c;
    try {
      const y = await fetch(ADRES + '/oda/ac', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ oyun: O.oyun }), signal: AbortSignal.timeout(10000) });
      c = await y.json();
    } catch { c = { hata: 'ag' }; }
    if (!/^\d{6}$/.test(c.kod)) { Pano.ac(`<h1>😕</h1><p>${HATA[c.hata] || HATA.ag}</p><div class="dugmeler"><button class="dugme" id="d1">${T('Tamam', 'OK')}</button></div>`, { d1: () => ac(O) }); return; }
    sifirla(c.kod); anahtar = c.anahtar;
    Pano.ac(`<h1>${T('Oda kodun', 'Your room code')}</h1><p class="odaKod">${kod.slice(0, 3)} ${kod.slice(3)}</p>
      <p>${T('Bu kodu arkadaşına söyle. O da bu oyunda <b>🌍 Uzaktan oyna</b>, sonra <b>🔢 Kodum var</b> desin.', 'Tell your friend this code. In this game they tap <b>🌍 Play online</b>, then <b>🔢 I have a code</b>.')}</p>
      <p><small>${T('🔒 Kodu yalnızca tanıdığın birine ver.', '🔒 Give the code only to someone you know.')}</small></p>
      <p id="odaBekle" role="status">⏳ ${T('Arkadaşın bekleniyor…', 'Waiting for your friend…')}</p>
      <div class="dugmeler"><button class="dugme" id="d1">${T('📤 Kodu gönder', '📤 Send the code')}</button><button class="dugme sade" id="d2">${T('Vazgeç', 'Cancel')}</button></div>`,
    { d1: paylas, d2: cik });
    baglan();
  }
  async function paylas() {
    const url = `${location.origin}${location.pathname}#oda=${kod}`, text = T(`Level & Play oyununa gel! Oda kodu: ${kod}`, `Come and play on Level & Play! Room code: ${kod}`);
    try {
      if (navigator.share) await navigator.share({ text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); $('d1').textContent = T('✅ Kopyalandı', '✅ Copied'); }
    } catch { /* vazgeçti */ }
  }
  function kodSor(not = '') {
    Pano.ac(`<h1>${T('Kodu yaz', 'Type the code')}</h1><form id="kodForm"><input id="odaKod" class="odaKod" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" aria-label="${T('Oda kodu', 'Room code')}">
      <p role="status" id="odaNot">${not}</p><div class="dugmeler"><button class="dugme" type="submit" id="d1">${T('Katıl!', 'Join!')}</button><button class="dugme sade" type="button" id="d2">${T('Geri', 'Back')}</button></div></form>`,
    { d2: () => { if (!kapandi) { ws?.send('x'); birak(); } ac(O); } });
    if (!kapandi) { $('odaKod').value = kod; $('odaKod').disabled = $('d1').disabled = true; }
    $('odaKod').oninput = e => { const r = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.value = r.length > 3 ? `${r.slice(0, 3)} ${r.slice(3)}` : r; };
    $('kodForm').onsubmit = e => {
      e.preventDefault(); const r = $('odaKod').value.replace(/\D/g, '');
      if (!/^[1-9]\d{5}$/.test(r)) { $('odaNot').textContent = T('Kod 6 rakam olmalı.', 'The code has 6 numbers.'); return; }
      Ses.baslat(); gir(r);
    };
  }
  function gir(k) { sifirla(k); kodSor(T('⏳ Bağlanıyor…', '⏳ Connecting…')); baglan(true); }

  function birak() {
    kapandi = true; basladi = bagli = false; anahtar = null; clearTimeout(deneme); bekle(false);
    const w = ws; ws = null; w?.close(); document.body.classList.remove('uzakta');
  }
  function cik() { if (ws?.readyState === 1) ws.send('x'); birak(); O.bitti(); }
  function son(yazi) {
    O.koptu(); birak();
    Pano.ac(`<h1>👋</h1><p>${yazi}</p><div class="dugmeler"><button class="dugme" id="d1">${T('Tamam', 'OK')}</button></div>`, { d1: () => O.bitti() });
  }
  // Bağlantı gelene kadar her şeyin üstünde durur
  function bekle(acik) {
    let p = $('uzakPerde');
    if (!acik) { p?.remove(); return; }
    if (p) return;
    p = document.createElement('div'); p.id = 'uzakPerde'; p.className = 'perde';
    p.innerHTML = `<div class="pano"><h1>${T('📡 Bağlantı koptu', '📡 Connection lost')}</h1><p>${T('Merak etme, yeniden bağlanıyoruz…', 'Don’t worry, we are trying again…')}</p><div class="dugmeler"><button class="dugme sade" id="uzakCik">${T('Oyundan çık', 'Leave the game')}</button></div></div>`;
    document.body.append(p); $('uzakCik').onclick = cik;
  }

  // ---------- Hazır simgeler ----------
  const tepkiler = () => `<div class="tepkiler">${TEPKI.map((t, i) => `<button data-tepki="${i}" aria-label="${t}">${t}</button>`).join('')}</div>`;
  let sonTepki = 0;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-tepki]'); if (!b || Date.now() - sonTepki < 400) return;
    sonTepki = Date.now(); gonder({ t: 'e', e: +b.dataset.tepki }); goster(+b.dataset.tepki, true);
  });
  function goster(i, benden) {
    if (!Object.hasOwn(TEPKI, i)) return;
    const d = document.createElement('div'); d.className = 'tepki' + (benden ? ' benden' : ''); d.textContent = TEPKI[i];
    document.body.append(d); setTimeout(() => d.remove(), 1600);
    if (!benden) Ses.cal('yildiz');
  }

  return { acik: !!ADRES, dugme, ac, gonder, cik, tepkiler, cagri: () => !!ADRES && /^#oda=[1-9]\d{5}$/.test(location.hash) };
})();
