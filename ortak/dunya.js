// Dünya skor tablosu: skor-sunucu/worker.js ile konuşur. Katılmak isteğe bağlıdır.
// Kayit.veri.dunya: { takma ad: { ad: [sıfat, ad, no], kod } }   Takma ad cihazdan çıkmaz, sunucuya gitmez.
const Dunya = (() => {
  const SITE = 'https://levelandplay-skor.levelandplay.workers.dev';   // boşken Dünya sekmesi görünmez
  const ADRES = location.hostname.endsWith('levelandplay.com') ? SITE : location.host === 'localhost:8124' ? 'http://localhost:8127' : '';
  const uyeler = () => (Kayit.veri.dunya = Kayit.veri.dunya || {});
  const uye = (o = Kayit.oyuncu()) => (Object.hasOwn(uyeler(), o) ? uyeler()[o] : null);
  const puanlar = o => { const s = Kayit.veri.skorlar || {}; return Object.hasOwn(s, o) ? s[o] : {}; };

  // Hata olursa { hata: 'cok' | 'kod' | 'dolu' | 'ag' ... } döner
  async function istek(yol, veri) {
    try {
      const y = await fetch(ADRES + yol, { ...(veri && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) }), signal: AbortSignal.timeout(10000) });
      const c = await y.json();
      return y.ok ? c : { hata: c.hata || 'ag' };
    } catch { return { hata: 'ag' }; }
  }

  // Bütün en iyi puanları yollar; internet yokken kaçanlar bir sonrakinde gider
  async function gonder(o = Kayit.oyuncu()) {
    const u = uye(o);
    if (!ADRES || !u) return null;
    const c = await istek('/skor', { kod: u.kod, bolumler: puanlar(o) });
    if (c.hata === 'kod') { delete uyeler()[o]; Kayit.sakla(); }   // sunucudan silinmiş
    return c;
  }
  async function katil([sifat, ad]) {
    const o = Kayit.oyuncu(), c = await istek('/katil', { sifat, ad, bolumler: puanlar(o) });
    if (!c.hata) { uyeler()[o] = { ad: c.ad, kod: c.kod }; Kayit.sakla(); }
    return c;
  }
  // Başka cihazdaki oyuncuyu koduyla buraya bağlar, puanları birleştirir
  async function bagla(yazilan) {
    const o = Kayit.oyuncu(), kod = yazilan.toUpperCase().replace(/[^A-Z0-9]/g, ''), c = await istek('/skor', { kod });
    if (c.hata) return c;
    const b = { ...puanlar(o) };
    for (const [no, p] of Object.entries(c.bolumler)) b[no] = Math.max(b[no] || 0, p);
    Kayit.veri.skorlar = { ...Kayit.veri.skorlar, [o]: b };
    uyeler()[o] = { ad: c.ad, kod }; Kayit.sakla();
    return gonder(o);
  }
  async function ayril() {
    const o = Kayit.oyuncu(), c = await istek('/sil', { kod: uye(o).kod });
    if (!c.hata || c.hata === 'kod') { delete uyeler()[o]; Kayit.sakla(); return {}; }
    return c;
  }
  return { acik: !!ADRES, uye, gonder, katil, bagla, ayril, tablo: () => istek('/tablo') };
})();
