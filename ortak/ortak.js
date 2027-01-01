// Bütün oyunların paylaştığı kayıt ve ses.
const Kayit = (() => {
  const ANAHTAR = 'karamel-dunyasi';
  let veri = { yildiz: 0, ses: true, cati: { acik: 1, enIyi: {} } };
  try {
    veri = { ...veri, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') };
  } catch { /* kayıt okunamazsa baştan başla */ }
  // Skor tablosu sıfırlandığında SIFIR bir artırılır: her cihaz eski puanları ve oyuncu adını bir kez siler.
  // Açılan bölümler, yıldızlar, karakter ve müzik seçimi kalır.
  const SIFIR = 1;
  if (veri.sifir !== SIFIR) {
    for (const k of ['skorlar', 'oyuncu', 'dunya', 'profil']) delete veri[k];
    veri.sifir = SIFIR;
    try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch { /* gizli sekme */ }
  }
  // Misafirin adı seçilen dildedir: dil değişince eskisi ("Guest" / "Misafir") puanlarıyla birlikte yenisine geçer
  {
    const yeni = T('Misafir', 'Guest'), eski = T('Guest', 'Misafir');
    if ([yeni, eski].includes(veri.oyuncu)) delete veri.oyuncu;
    const s = veri.skorlar;
    if (s && Object.hasOwn(s, eski)) { const b = { ...s[yeni] }; for (const [no, p] of Object.entries(s[eski])) b[no] = Math.max(b[no] || 0, p); s[yeni] = b; delete s[eski]; }
    if (veri.dunya && Object.hasOwn(veri.dunya, eski)) { veri.dunya[yeni] = veri.dunya[yeni] || veri.dunya[eski]; delete veri.dunya[eski]; }
  }
  // Oyuncu isim koymadıysa kullanılan genel adlar
  const VARSAYILAN = { karamel: T('Kahraman', 'Hero'), paytak: T('Yardımcı', 'Helper'), yeti: T('Yaramaz', 'Troublemaker') };
  const temizle = ad => String(ad || '').replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  return {
    veri,
    temizle,
    // Karakterin adı. Çıkan yazı temizlenmiştir, sayfaya güvenle konabilir.
    ad: k => temizle((veri.adlar || {})[k]) || VARSAYILAN[k],
    adVar: k => !!temizle((veri.adlar || {})[k]),
    adKoy(k, ad) { veri.adlar = { ...veri.adlar, [k]: temizle(ad) }; this.sakla(); },
    // Bütün oyunlardaki ad: profil varsa onun adı, yoksa misafir
    misafir: () => temizle(veri.oyuncu) || T('Misafir', 'Guest'),
    oyuncu() { return veri.profil ? veri.profil.ad : this.misafir(); },
    oyuncuKoy(ad) { veri.oyuncu = temizle(ad) || T('Misafir', 'Guest'); this.sakla(); },
    sakla() {
      try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch { /* gizli sekme */ }
    },
  };
})();

const Ses = (() => {
  let ctx, ana, zamanlayici;

  function baslat() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      ana = ctx.createGain();
      ana.gain.value = Kayit.veri.ses ? 1 : 0;
      ana.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function nota(frekans, ne, sure, { tur = 'triangle', guc = 0.15, bitis = frekans } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(frekans, ne);
    o.frequency.exponentialRampToValueAtTime(bitis, ne + sure);
    g.gain.setValueAtTime(guc, ne);
    g.gain.exponentialRampToValueAtTime(0.001, ne + sure);
    o.connect(g).connect(ana);
    o.start(ne);
    o.stop(ne + sure);
  }

  const efektler = {
    ziplama: t => nota(330, t, 0.16, { bitis: 620 }),
    ziplama2: t => nota(480, t, 0.18, { bitis: 900 }),
    yildiz: t => nota(1320, t, 0.18, { tur: 'sine', guc: 0.12 }),
    hediye: t => [660, 880, 1100].forEach((f, i) => nota(f, t + i * 0.06, 0.18)),
    carpma: t => nota(200, t, 0.25, { tur: 'square', guc: 0.07, bitis: 80 }),
    dusme: t => nota(600, t, 0.5, { bitis: 120 }),
    teslim: t => [784, 988, 1319].forEach((f, i) => nota(f, t + i * 0.08, 0.25)),
    isik: t => [440, 880, 1760].forEach((f, i) => nota(f, t + i * 0.05, 0.3, { tur: 'sine' })),
    yavru: t => [1200, 1500, 1200].forEach((f, i) => nota(f, t + i * 0.09, 0.1, { bitis: f * 1.3 })),
    can: t => [1047, 2093].forEach(f => nota(f, t, 0.9, { tur: 'sine', guc: 0.12 })),
    yanlis: t => nota(220, t, 0.35, { tur: 'square', guc: 0.05, bitis: 160 }),
    trambolin: t => nota(180, t, 0.45, { bitis: 1100 }),
    catlama: t => nota(1800, t, 0.08, { tur: 'square', guc: 0.03, bitis: 500 }),
    kirilma: t => [1500, 1100, 700].forEach((f, i) => nota(f, t + i * 0.05, 0.12, { tur: 'square', guc: 0.04, bitis: f / 2 })),
    guc: t => [523, 784, 1047, 1568].forEach((f, i) => nota(f, t + i * 0.05, 0.2)),
    yetiGeldi: t => [150, 110].forEach((f, i) => nota(f, t + i * 0.16, 0.25, { tur: 'sawtooth', guc: 0.07 })),
    atis: t => nota(700, t, 0.15, { bitis: 1300 }),
    vurdu: t => nota(500, t, 0.18, { tur: 'square', guc: 0.07, bitis: 150 }),
    yetiKacti: t => [392, 523, 784].forEach((f, i) => nota(f, t + i * 0.09, 0.25)),
    kayma: t => nota(900, t, 0.3, { tur: 'sine', guc: 0.07, bitis: 1500 }),
    dur: t => nota(260, t, 0.09, { guc: 0.1, bitis: 170 }),
    yana: t => nota(420, t, 0.15, { tur: 'sine', bitis: 800 }),
    gorunmezOldu: t => nota(1400, t, 0.6, { tur: 'sine', bitis: 300 }),
    kazanma: t => [523, 659, 784, 1047].forEach((f, i) => nota(f, t + i * 0.13, 0.4)),
  };

  // Her müzik: vurus (saniye), ezgi ve bas. "C5:2" = 5. oktav Do, 2 vuruş. R = sus.
  // Jingle Bells 1857'den, telifsiz. Diğerleri bu oyun için yazıldı.
  const MUZIKLER = {
    jingle: {
      ad: 'Jingle Bells', simge: '🎄', vurus: 0.3, tur: 'sine',
      ezgi: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 ' +
        'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4',
      bas: 'C3:4 C3:4 C3:4 C3:4 F3:4 C3:4 D3:4 G3:4 C3:4 C3:4 C3:4 C3:4 F3:4 C3:4 G3:4 C3:4',
    },
    neseli: {
      ad: T('Neşeli', 'Cheerful'), simge: '😄', vurus: 0.21, tur: 'triangle',
      ezgi: 'C5 E5 G5 E5 F5 A5 G5:2 E5 G5 C6 G5 A5 F5 D5:2 C5 E5 G5 E5 F5 D5 E5:2 D5 F5 E5 D5 C5:2 R:2',
      bas: 'C3:2 G3:2 F3:2 C3:2 C3:2 G3:2 D3:2 G3:2 C3:2 G3:2 F3:2 C3:2 G3:2 G3:2 C3:2 C3:2',
    },
    sakin: {
      ad: T('Sakin', 'Calm'), simge: '🌙', vurus: 0.42, tur: 'sine',
      ezgi: 'E5:2 G5 C6:3 B5:2 A5 G5:3 F5:2 A5 G5:2 E5 D5:2 E5 C5:3',
      bas: 'C3:3 E3:3 G3:3 E3:3 F3:3 C3:3 G3:3 C3:3',
    },
    macera: {
      ad: T('Macera', 'Adventure'), simge: '⚡', vurus: 0.19, tur: 'triangle',
      ezgi: 'A4 C5 E5 A5 G5:2 E5:2 F5 E5 D5 C5 B4:2 E5:2 A4 C5 E5 A5 B5:2 C6:2 B5 A5 G5 B4 A4:4',
      bas: 'A2:2 A2:2 C3:2 C3:2 F3:2 F3:2 E3:2 E3:2 A2:2 A2:2 E3:2 C3:2 E3:2 E3:2 A2:2 A2:2',
    },
    yok: { ad: T('Müzik yok', 'No music'), simge: '🔕' },
  };
  const YARIM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const coz = metin => metin.split(' ').map(n => {
    const [ad, sure = 1] = n.split(':');
    return [ad === 'R' ? 0 : 440 * 2 ** ((YARIM[ad[0]] + 12 * (+ad[1] + 1) - 69) / 12), +sure];
  });
  const seciliMuzik = () => (MUZIKLER[Kayit.veri.muzik] ? Kayit.veri.muzik : 'jingle');

  return {
    baslat,
    nota,                                 // nota(frekans, ne zaman, süre, {tur, guc, bitis})
    ses: () => (ctx ? { ctx, ana } : null), // kendi müziğini çalan oyunlar için
    cal(ad) { if (ctx && ctx.state === 'running') efektler[ad]?.(ctx.currentTime); },
    MUZIKLER,
    seciliMuzik,
    muzikSec(ad) { Kayit.veri.muzik = ad; Kayit.sakla(); },
    muzik(acik) {
      clearInterval(zamanlayici);
      const m = MUZIKLER[seciliMuzik()];
      if (!acik || !ctx || !m.ezgi) return;
      const bas = ctx.currentTime + 0.1;
      const sesler = [
        { notalar: coz(m.ezgi), tur: m.tur, guc: m.tur === 'sine' ? 0.06 : 0.045, i: 0, ne: bas },
        { notalar: coz(m.bas), tur: 'triangle', guc: 0.05, i: 0, ne: bas },
      ];
      zamanlayici = setInterval(() => {
        for (const v of sesler) {
          // Sekme uzun süre uyuduysa kaçan notaları üst üste çalma
          if (v.ne < ctx.currentTime - 1) { sesler.forEach(q => { q.i = 0; q.ne = ctx.currentTime + 0.1; }); }
          while (v.ne < ctx.currentTime + 0.3) {
            const [f, vurus] = v.notalar[v.i];
            if (f) nota(f, v.ne, Math.max(0.3, vurus * m.vurus * 0.95), { tur: v.tur, guc: v.guc });
            v.ne += vurus * m.vurus;
            v.i = (v.i + 1) % v.notalar.length;
          }
        }
      }, 100);
    },
    degistir() {
      Kayit.veri.ses = !Kayit.veri.ses;
      Kayit.sakla();
      if (ana) ana.gain.value = Kayit.veri.ses ? 1 : 0;
      return Kayit.veri.ses;
    },
  };
})();

// Skor tablosu: her oyuncunun her bölümdeki en iyi puanı. Oyun sunucu.js ile açıldıysa
// evdeki bütün cihazlar aynı tabloyu görür, yoksa yalnızca bu cihazdaki skorlar görünür.
const Skor = (() => {
  const yerel = () => (Kayit.veri.skorlar = Kayit.veri.skorlar || {});

  // Ortak tablo yalnızca evdeki sunucuda var. İnternetteki sitede adlar ve skorlar cihazdan hiç çıkmaz.
  const evde = location.protocol === 'http:' && /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);

  async function istek(gonder) {
    if (!evde) return null;
    try {
      const y = await fetch('/api/skorlar', gonder && {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gonder),
      });
      return y.ok ? await y.json() : null;
    } catch { return null; }
  }

  return {
    // bolum numaraları: Çatı Koşusu 1-6, Çip Ekibi 11-18, Buz Kaçışı 21-32, Ağaç Stüdyosu 41-50, Şifre Kırıcı 51-60,
    // Kaçış Odası 61-68, Neon Ritim 71-78, Uzay Üssü 81-88, Kayıp Dosya 91-98 (sunucu 1-99 kabul eder)
    async ekle(oyuncu, bolum, puan) {
      const hepsi = yerel(), b = Object.hasOwn(hepsi, oyuncu) ? hepsi[oyuncu] : {};
      const rekor = puan > (b[bolum] || 0);
      if (rekor) b[bolum] = puan;
      hepsi[oyuncu] = b;
      Kayit.sakla();
      istek({ oyuncu, bolumler: b });
      if (typeof Dunya !== 'undefined') Dunya.gonder();
      return rekor;
    },
    async liste() {
      const uzak = await istek(), tablo = new Map();
      for (const kaynak of [uzak || {}, yerel()]) {
        for (const [ham, bolumler] of Object.entries(kaynak)) {
          const ad = Kayit.temizle(ham), b = tablo.get(ad) || {};
          for (const [no, p] of Object.entries(bolumler)) b[no] = Math.max(b[no] || 0, Number(p) || 0);
          if (ad) tablo.set(ad, b);
        }
      }
      const satirlar = [...tablo].map(([ad, b]) => ({ ad, puan: Object.values(b).reduce((a, p) => a + p, 0), bolum: Object.keys(b).length }));
      return { ortak: !!uzak, satirlar: satirlar.sort((a, b) => b.puan - a.puan) };
    },
  };
})();

// İnternetsiz oynama (sw.js); yalnızca https'te ya da localhost'ta çalışır
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
