// Ağaç Stüdyosu'nin kuralları (çizim yok).
// Süs iki harfle yazılır: tür + renk. 'tk' = kırmızı top. Dileklerde * "ne olursa" demek: '*k' = kırmızı herhangi bir süs.
// Bölüm: siralar [2,3,4] = yukarıdan aşağı dal sayıları, kutu {tk: 3} = eldeki süsler,
//        donuk {4: 'zm'} = yerinden çıkmayan süs (dal numarası: süs), dilekler = aşağıdaki kurallar.
const AgacMotor = (() => {
  const TUR = { t: ['top', 'topun', 'toplar', 'toplardan'], z: ['zil', 'zilin', 'ziller', 'zillerden'], s: ['şeker', 'şekerin', 'şekerler', 'şekerlerden'] };
  const RENK = { k: 'kırmızı', m: 'mavi', s: 'sarı', p: 'mor' };
  const SUS = ['süs', 'süsün', 'süsler', 'süslerden'];

  const EN = { t: 'ball', z: 'bell', s: 'candy', '*': 'toy', renk: { k: 'red', m: 'blue', s: 'yellow', p: 'purple' } };
  const isimEn = (f, cok) => [EN.renk[f[1]], cok ? { t: 'balls', z: 'bells', s: 'candies', '*': 'toys' }[f[0]] : EN[f[0]]].filter(Boolean).join(' ');

  const uyar = (f, sus) => (f[0] === '*' || f[0] === sus[0]) && (f[1] === '*' || f[1] === sus[1]);
  const isim = (f, hal = 0, dil = 'tr') => (dil === 'en' ? isimEn(f, hal > 1) : [RENK[f[1]], f[0] === '*' ? SUS[hal] : TUR[f[0]][hal]].filter(Boolean).join(' '));
  const sifat = f => (f[0] === '*' ? RENK[f[1]] : isim(f));
  const buyuk = m => m[0].toLocaleUpperCase('tr') + m.slice(1);

  function kur(bolum) {
    const b = { donuk: {}, ...bolum, dallar: [], yan: [], bag: [], ayna: [], ayniSira: [] };
    b.siralar.forEach((n, r) => { for (let i = 0; i < n; i++) b.dallar.push({ r, i, n, x: i - (n - 1) / 2 }); });
    b.dallar.forEach((p, a) => b.dallar.forEach((q, k) => {
      if (k <= a) return;
      if (p.r === q.r) {
        b.ayniSira.push([a, k]);
        if (q.i === p.i + 1) { b.yan.push([a, k]); b.bag.push([a, k]); }
        if (p.i + q.i === p.n - 1) b.ayna.push([a, k]);
      }
      if (q.r === p.r + 1 && Math.abs(p.x - q.x) <= 0.5) b.bag.push([a, k]); // ışık ipi
    }));
    return b;
  }
  const bos = b => b.dallar.map((_, i) => b.donuk[i] || null);

  // Dilek şu an ne durumda: 'tamam' | 'bozuk' (böyle kalırsa olmaz) | 'bekliyor'
  function denetle(b, asili, d) {
    const ciftler = (liste, kotu) => {
      let eksik = false;
      for (const [p, q] of liste) {
        if (!asili[p] || !asili[q]) eksik = true;
        else if (kotu(asili[p], asili[q])) return 'bozuk';
      }
      return eksik ? 'bekliyor' : 'tamam';
    };
    const hepsi = (sec, iyi) => {
      let eksik = false;
      for (let i = 0; i < asili.length; i++) {
        if (!sec(b.dallar[i])) continue;
        if (!asili[i]) eksik = true;
        else if (!iyi(asili[i])) return 'bozuk';
      }
      return eksik ? 'bekliyor' : 'tamam';
    };
    const sira = d.sira === -1 ? b.siralar.length - 1 : d.sira;
    switch (d.t) {
      case 'adet': {
        let var_ = 0, eksik = 0;
        asili.forEach((s, i) => {
          if (sira !== undefined && b.dallar[i].r !== sira) return;
          if (!s) eksik++; else if (uyar(d.f, s)) var_++;
        });
        return var_ > d.n || var_ + eksik < d.n ? 'bozuk' : eksik ? 'bekliyor' : 'tamam';
      }
      case 'sirada': return hepsi(q => q.r === sira, s => uyar(d.f, s));
      case 'sirasiz': return hepsi(q => q.r === sira, s => !uyar(d.f, s));
      case 'uclar': return hepsi(q => q.i === 0 || q.i === q.n - 1, s => uyar(d.f, s));
      case 'farkli': { const k = d.ne === 'renk' ? 1 : 0; return ciftler(b[d.yer], (p, q) => p[k] === q[k]); }
      case 'simetri': return ciftler(b.ayna, (p, q) => p !== q);
      case 'uzak': return ciftler(b.yan, (p, q) => (uyar(d.a, p) && uyar(d.b, q)) || (uyar(d.a, q) && uyar(d.b, p)));
      case 'ust': {
        let enAlt = -1, enUst = 99;
        asili.forEach((s, i) => {
          if (!s) return;
          if (uyar(d.a, s)) enAlt = Math.max(enAlt, b.dallar[i].r);
          if (uyar(d.b, s)) enUst = Math.min(enUst, b.dallar[i].r);
        });
        return enAlt >= enUst ? 'bozuk' : asili.includes(null) ? 'bekliyor' : 'tamam';
      }
      case 'eslik': {
        let eksik = asili.includes(null);
        for (let i = 0; i < asili.length; i++) {
          if (!asili[i] || !uyar(d.a, asili[i])) continue;
          let olur = false;
          for (const [p, q] of b.yan) {
            const k = p === i ? q : q === i ? p : -1;
            if (k >= 0 && (!asili[k] || uyar(d.b, asili[k]))) olur = true;
          }
          if (!olur) return 'bozuk';
        }
        return eksik ? 'bekliyor' : 'tamam';
      }
    }
    throw new Error('Bilinmeyen dilek: ' + d.t);
  }

  function metinEn(b, d) {
    const sonda = d.sira === -1 || d.sira === b.siralar.length - 1, tek = b.siralar[sonda ? b.siralar.length - 1 : d.sira] === 1;
    const sira = d.sira === undefined ? '' : d.sira === 0 ? 'the top row' : sonda ? 'the bottom row' : `row ${d.sira + 1} from the top`;
    const ne = d.ne === 'renk' ? 'color' : 'kind';
    const gibi = f => (f[0] === '*' ? EN.renk[f[1]] : 'a ' + isimEn(f));
    switch (d.t) {
      case 'adet': return `Put only ${d.n} ${isimEn(d.f, d.n > 1)} ${sira ? 'in ' + sira : 'on the tree'}.`;
      case 'sirada': return `${tek ? 'The toy' : 'Everything'} in ${sira} is ${gibi(d.f)}.`;
      case 'sirasiz': return `No ${isimEn(d.f, true)} in ${sira}.`;
      case 'uclar': return `Every row starts and ends with a ${isimEn(d.f)}.`;
      case 'farkli': return { yan: 'Toys next to each other', bag: 'Toys on the same light line', ayniSira: 'Toys in the same row' }[d.yer] + ` are different ${ne}s.`;
      case 'simetri': return 'The left side and the right side look the same.';
      case 'uzak': return `${buyuk(isimEn(d.a, true))} and ${isimEn(d.b, true)} are not neighbors.`;
      case 'ust': return `All ${isimEn(d.a, true)} are higher than the ${isimEn(d.b, true)}.`;
      case 'eslik': return `Every ${isimEn(d.a)} has a ${isimEn(d.b)} next to it.`;
    }
  }

  function metin(b, d, dil = 'tr') {
    if (dil === 'en') return metinEn(b, d);
    const sira = d.sira === undefined ? '' : d.sira === 0 ? 'En üst sırada' : d.sira === -1 ? 'En alt sırada' : `Üstten ${d.sira + 1}. sırada`;
    const tek = b.siralar[d.sira === -1 ? b.siralar.length - 1 : d.sira] === 1;
    const ne = d.ne === 'renk' ? 'renkte' : 'türde';
    switch (d.t) {
      case 'adet': return sira ? `${sira} tam ${d.n} ${isim(d.f)} olsun.` : `Ağaçta tam ${d.n} ${isim(d.f)} olsun.`;
      case 'sirada': return tek ? `${sira}daki`.replace('sıradadaki', 'sıradaki') + ` süs ${sifat(d.f)} olsun.` : `${sira} hepsi ${sifat(d.f)} olsun.`;
      case 'sirasiz': return `${sira} ${isim(d.f)} olmasın.`;
      case 'uclar': return `Her sıranın iki ucunda ${isim(d.f)} olsun.`;
      case 'farkli': return { yan: 'Yan yana duranlar', bag: 'Işık ipiyle bağlı olanlar', ayniSira: 'Aynı sıradakilerin hepsi' }[d.yer] + ` farklı ${ne} olsun.`;
      case 'simetri': return 'Sağ taraf, sol tarafın aynadaki hâli gibi olsun.';
      case 'uzak': return `${buyuk(isim(d.a))} ile ${isim(d.b)} yan yana durmasın.`;
      case 'ust': return `Bütün ${isim(d.a, 2)}, ${isim(d.b, 3)} daha yukarıda olsun.`;
      case 'eslik': return `Her ${isim(d.a, 1)} yanında ${isim(d.b)} olsun.`;
    }
  }

  function kalan(b, asili) {
    const k = { ...b.kutu };
    asili.forEach((s, i) => { if (s && !b.donuk[i]) k[s]--; });
    return k;
  }
  const bozukVar = (b, asili) => b.dilekler.some(d => denetle(b, asili, d) === 'bozuk');
  const bitti = (b, asili) => !asili.includes(null) && b.dilekler.every(d => denetle(b, asili, d) === 'tamam');

  // Bu dala şu an asılabilecek, hiçbir dileği hemen bozmayan süsler
  function adaylar(b, asili, i, k = kalan(b, asili)) {
    const liste = [];
    for (const s in k) {
      if (k[s] <= 0) continue;
      asili[i] = s;
      if (!bozukVar(b, asili)) liste.push(s);
      asili[i] = null;
    }
    return liste;
  }

  // Ağacı tamamlar. Dönen: dolu ağaç | null (bu hâliyle tamamlanamaz)
  function coz(b, bas, rasgele = null) {
    const asili = [...bas];
    if (bozukVar(b, asili)) return null;
    const k = kalan(b, asili);
    const ilerle = () => {
      let dal = -1, sec = null;
      for (let i = 0; i < asili.length; i++) {
        if (asili[i]) continue;
        const l = adaylar(b, asili, i, k);
        if (!l.length) return false;
        if (!sec || l.length < sec.length) { dal = i; sec = l; }
        if (l.length === 1) break;
      }
      if (dal < 0) return true;
      if (rasgele) sec.sort(() => rasgele() - 0.5);
      for (const s of sec) {
        asili[dal] = s; k[s]--;
        if (ilerle()) return true;
        asili[dal] = null; k[s]++;
      }
      return false;
    };
    return ilerle() ? asili : null;
  }

  // İpucu cevabı söylemez. Dönen:
  //   { dal, f }          -> o dala uyan süsün yalnızca rengi ya da türü
  //   { dal, sorun:true } -> o dalda asılı süs işi bozuyor
  function ipucu(b, asili) {
    const cozum = coz(b, asili);
    if (cozum) {
      let iyi = null;
      asili.forEach((s, i) => {
        if (s) return;
        const l = adaylar(b, [...asili], i), n = l.length;
        if (!iyi || n < iyi.n) iyi = { i, n, l };
      });
      if (!iyi) return null;
      const s = cozum[iyi.i], renkler = new Set(iyi.l.map(q => q[1])).size;
      return { dal: iyi.i, f: renkler > 1 ? '*' + s[1] : s[0] + '*' };
    }
    const sokulen = asili.map((s, i) => i).filter(i => asili[i] && !b.donuk[i]);
    for (const i of sokulen) {
      const q = [...asili]; q[i] = null;
      if (coz(b, q)) return { dal: i, sorun: true };
    }
    const q = [...asili];
    for (const i of sokulen) { q[i] = null; if (coz(b, q)) return { dal: i, sorun: true }; }
    return null;
  }

  return { TUR, RENK, uyar, isim, buyuk, kur, bos, denetle, metin, kalan, adaylar, bozukVar, bitti, coz, ipucu };
})();

if (typeof module !== 'undefined') module.exports = AgacMotor;
