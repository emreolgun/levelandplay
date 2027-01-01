// Profil ve dünya skor tablosu: skor-sunucu/worker.js ile konuşur.
// Kayit.veri.profil: { ad, jeton }   Bütün oyunlar bu adı kullanır. Şifre cihazda saklanmaz.
// Profil yoksa misafir oynar; puanları yalnızca bu cihazda durur.
const Dunya = (() => {
  const SITE = 'https://levelandplay-skor.levelandplay.workers.dev';
  const ADRES = location.hostname.endsWith('levelandplay.com') ? SITE : location.host === 'localhost:8124' ? 'http://localhost:8127' : '';   // boşsa (evdeki sunucu) profil yok, yalnızca takma ad
  const puanlar = o => { const s = Kayit.veri.skorlar || {}; return Object.hasOwn(s, o) ? s[o] : {}; };
  const profil = () => Kayit.veri.profil || null;

  // Hata olursa { hata: 'cok' | 'giris' | 'dolu' | 'ag' ... } döner
  async function istek(yol, veri) {
    try {
      const y = await fetch(ADRES + yol, { ...(veri && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) }), signal: AbortSignal.timeout(10000) });
      const c = await y.json();
      return y.ok ? c : { hata: c.hata || 'ag' };
    } catch { return { hata: 'ag' }; }
  }
  // Sunucudaki puanları bu cihazdakilerle birleştirir
  function yaz(c) {
    const b = { ...puanlar(c.ad) };
    for (const [no, p] of Object.entries(c.bolumler || {})) b[no] = Math.max(b[no] || 0, +p || 0);
    Kayit.veri.skorlar = { ...Kayit.veri.skorlar, [c.ad]: b };
    if (c.jeton) Kayit.veri.profil = { ad: c.ad, jeton: c.jeton };
    Kayit.sakla();
  }
  // Profilsizken bu cihazda kazanılan puanlar
  const misafir = () => { const ad = Kayit.misafir(), b = puanlar(ad), d = (Kayit.veri.dunya || {})[ad]; return Object.keys(b).length || d ? { ad, bolumler: b, kod: d && d.kod } : null; };

  async function gir(yol, ad, sifre, misafirle) {
    const m = misafirle ? misafir() : null, c = await istek(yol, { ad, sifre, ...(m && { bolumler: m.bolumler, kod: m.kod }) });
    if (c.hata) return c;
    if (m) { delete Kayit.veri.skorlar?.[m.ad]; if (Kayit.veri.dunya) delete Kayit.veri.dunya[m.ad]; delete Kayit.veri.oyuncu; }
    yaz(c); return c;
  }
  // Bütün en iyi puanları yollar; internet yokken kaçanlar bir sonrakinde gider
  async function gonder() {
    const p = profil();
    if (!ADRES || !p) return null;
    const c = await istek('/puan', { jeton: p.jeton, bolumler: puanlar(p.ad) });
    if (profil()?.jeton !== p.jeton) return null;                     // bu arada çıkış yapılmış
    if (c.hata === 'jeton') { delete Kayit.veri.profil; Kayit.veri.oyuncu = p.ad; Kayit.sakla(); }   // başka cihazda şifre değişti: yeniden girilecek
    else if (!c.hata) yaz(c);
    return c;
  }
  async function sifre(g) { const c = await istek('/sifre', g); if (!c.hata) yaz(c); return c; }
  function cikis() { const p = profil(); if (!p) return; gonder().finally(() => istek('/cikis', { jeton: p.jeton })); delete Kayit.veri.profil; Kayit.sakla(); }
  async function sil(s) {
    const p = profil(), c = await istek('/uyeSil', { ad: p.ad, sifre: s });
    if (!c.hata) { delete Kayit.veri.profil; delete Kayit.veri.skorlar?.[p.ad]; Kayit.sakla(); }
    return c;
  }
  return { acik: !!ADRES, profil, misafir, adBak: ad => istek('/adBak', { ad }), kayit: (a, s, m) => gir('/kayit', a, s, m), giris: (a, s, m) => gir('/giris', a, s, m), gonder, sifre, cikis, sil, tablo: () => istek('/liste') };
})();
