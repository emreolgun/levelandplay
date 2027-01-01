// Çatıdan Çatıya'nın kuralları (çizim yok). Zorluk ayarları burada.
const CatiMotor = (() => {
  const YERCEKIMI = 2200, ZIPLA = 820, ZIPLA2 = 720, TRAMBOLIN = 1130, CAN = 3;
  const BACA = { gen: 34, yuk: 44 };
  // Alttan gelen: üstünden zıpla. Üstten gelen: kocaman, altından eğilerek geç.
  const KARTOPU = { hiz: 0.45, alt: { r: 20, y: 20, bas: 0, son: 32 }, ust: { r: 50, y: 110, bas: 62, son: 150 } };
  const BOY = 85, EGIK_BOY = 50;
  // Çığ: basmayınca saniyede 'yaklas' kadar gelir, hızlı koşunca 'uzaklas' kadar geride kalır
  const CIG = { bas: 400, enUzak: 300, yaklas: 45, uzaklas: 110, hizli: 1.25 };
  // Yeti: önce karşına çıkar, kaçarsan peşine düşer, yetişince üstüne atlar.
  // gorunme: karşılaşmadan kaç saniye önce belirir, yana: yana kaçma kaç saniye sürer
  // mesafe: kovalamaya kaç adım geriden başlar, yaklas: saniyede ne kadar yaklaşır
  const YETI = { boy: 80, en: 30, gorunme: 2.3, mesafe: 200, yaklas: 34, geri: 70, sersem: 1, vurAra: 0.7, yana: 1.1 };
  const BUZ_SURE = 0.55;        // buz çatı, üstünde bu kadar saniye durunca kırılır
  const GORUNMEZ_SURE = 5;
  const YUKSEK = 150;           // zıplayınca alınan şeylerin yüksekliği
  const RENKLER = ['kirmizi', 'mavi', 'sari'];

  // hiz: saniyede kaç adım, sure: yaklaşık saniye
  // nefes: her çatının sonunda fazladan kaç saniye boş koşu (büyütünce oyun rahatlar)
  // bosluk: çatı araları (en dar, en geniş; 0.55'i geçmesin)
  // gorevler: teslim, yavru, can, isik. oran: görevin ne kadarı yeterli
  // tunel: [kaç açık çatıdan sonra, kaç çatı boyunca] karanlık tünel
  // yeti: yetiyi kaçırmak için kaç kartopu gerekir
  // torba: çatılar bu torbadan karıştırılıp çekilir. Bir şeyi çok yazarsan çok çıkar.
  const BOLUMLER = [
    { ad: 'Bacadan Hediye', hiz: 270, sure: 46, nefes: 0.4, bosluk: [0.32, 0.46], gorevler: ['teslim'], oran: 0.5,
      torba: ['teslim', 'teslim', 'trambolin', 'teslim', 'kalkan'] },
    { ad: 'Kayıp Yavrular', hiz: 290, sure: 52, nefes: 0.4, bosluk: [0.33, 0.48], gorevler: ['yavru'], oran: 0.55, tunel: [6, 2],
      yeti: 2,
      torba: ['yavru', 'yavru', 'yeti', 'buz', 'yavru', 'trambolin', 'baca', 'kalkan'] },
    { ad: 'Çan Şifresi', hiz: 305, sure: 56, nefes: 0.35, bosluk: [0.34, 0.5], gorevler: ['can'], oran: 0.6,
      yeti: 2,
      torba: ['can', 'can', 'yeti', 'kartopu', 'can', 'buz', 'can', 'gorunmez', 'kartopu'] },
    { ad: 'Karanlık Tüneller', hiz: 320, sure: 60, nefes: 0.3, bosluk: [0.35, 0.5], gorevler: ['isik'], oran: 0.6, tunel: [2, 4],
      yeti: 2,
      torba: ['isik', 'burun', 'yeti', 'isik', 'kartopu', 'isik', 'buz', 'baca'] },
    { ad: 'Büyük Kurtarma', hiz: 335, sure: 66, nefes: 0.25, bosluk: [0.36, 0.52], gorevler: ['teslim', 'yavru'], oran: 0.6, tunel: [5, 3],
      yeti: 3,
      torba: ['teslim', 'yavru', 'yeti', 'kartopu', 'teslim', 'buz', 'yavru', 'trambolin', 'gorunmez', 'kartopu', 'teslim', 'yavru', 'kalkan'] },
    { ad: 'Çığdan Kaçış', hiz: 350, sure: 70, nefes: 0.2, bosluk: [0.37, 0.53], gorevler: ['isik', 'can'], oran: 0.6, cig: true, tunel: [5, 3],
      yeti: 2,
      torba: ['isik', 'can', 'yeti', 'kartopu', 'buz', 'isik', 'baca', 'can', 'trambolin', 'gorunmez', 'kartopu', 'buz', 'kalkan'] },
  ];

  function rastgele(tohum) {
    return () => {
      tohum = (tohum + 0x6d2b79f5) | 0;
      let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Aynı bölüm her seferinde aynı kurulur, böylece ezberlenebilir.
  function kur(no) {
    const b = BOLUMLER[no - 1], h = b.hiz, r = rastgele(no * 1000 + 7);
    const ara = (a, z) => a + r() * (z - a);
    const catilar = [{ tur: 'bas', x: -600, w: 600 + h * 1.6, y: 390, renk: 0, baca: null }];
    const nesneler = [], canlar = [], kartoplari = [], tuneller = [], yetiler = [];
    const toplam = { teslim: 0, yavru: 0, can: 0, isik: 0 };
    let torba = [], sonKod = -1, yuksekMi = true, ustten = true;

    const cek = () => {
      if (!torba.length) {
        torba = [...b.torba];
        for (let i = torba.length - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1));
          [torba[i], torba[j]] = [torba[j], torba[i]];
        }
        // Bölüm hep görevle başlasın
        if (catilar.length === 1) torba.push(...torba.splice(torba.indexOf(b.gorevler[0]), 1));
      }
      return torba.pop();
    };

    while (true) {
      const o = catilar[catilar.length - 1];
      const bosluk = h * (o.tur === 'trambolin' ? ara(0.74, 0.82) : o.tur === 'buz' ? ara(0.32, 0.4) : ara(...b.bosluk));
      const x = o.x + o.w + bosluk;
      const son = x > h * b.sure;
      let tur = son ? 'son' : cek();
      const sira = b.tunel && (catilar.length - 1) % (b.tunel[0] + b.tunel[1]);
      const tunelde = !son && !!b.tunel && sira >= b.tunel[0];
      if (tunelde && tur === 'trambolin') tur = 'bos'; // tavana çarpmasın
      // İki zor geçiş art arda gelmesin
      if ((o.tur === 'trambolin' || o.tur === 'buz') && tur === 'buz') { torba.unshift(tur); tur = 'bos'; }
      const oynama = tur === 'buz' || o.tur === 'buz' || o.tur === 'trambolin' ? 18 : 45;
      const y = Math.max(330, Math.min(430, o.y + ara(-oynama, oynama)));
      const c = { tur, x, y, w: h * ara(1.1, 1.5), renk: catilar.length, baca: null };
      const koy = (ad, sn, yukseklik) => {
        const n = { tur: ad, x: x + h * sn, y: y - yukseklik, yuksek: yukseklik > 100 };
        nesneler.push(n);
        return n;
      };

      // Çatı arasındaki yıldızlar zıplama yolunu gösterir
      if (o.tur === 'trambolin') {
        for (const t of [0.22, 0.36, 0.5, 0.64, 0.78]) {
          nesneler.push({
            tur: t === 0.5 ? 'hediye' : 'yildiz', x: o.trambolin + h * t, yuksek: true, gokte: true,
            y: o.y - TRAMBOLIN * t + YERCEKIMI / 2 * t * t - 40,
          });
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const t = (i + 0.5) / 3;
          nesneler.push({
            tur: 'yildiz', x: o.x + o.w + bosluk * t,
            y: o.y + (y - o.y) * t - 95 - Math.sin(t * Math.PI) * 55,
          });
        }
      }

      if (tur === 'son') {
        c.w = 1500;
      } else if (tur === 'teslim') {
        // Önce hediyeyi al, sonra bacaya bırak
        const yuksek = no > 1 && r() < 0.5, baca = yuksek ? ara(1.75, 1.85) : ara(1.05, 1.2);
        koy('hediye', yuksek ? 0.85 : 0.6, yuksek ? YUKSEK : 22);
        c.baca = x + h * baca; c.bekliyor = true;
        c.w = h * (baca + ara(0.85, 1.1));
        toplam.teslim++;
      } else if (tur === 'yavru' || tur === 'isik') {
        yuksekMi = !yuksekMi;
        let n;
        if (yuksekMi) {
          n = koy(tur, 0.85, YUKSEK);
          c.w = h * ara(1.45, 1.7);
        } else {
          c.baca = x + h * 0.98;
          n = koy(tur, 1.58, 26);
          c.w = h * ara(2, 2.25);
        }
        if (tur === 'isik') c.isik = n;
        toplam[tur]++;
      } else if (tur === 'can') {
        const kod = (sonKod + 1 + Math.floor(r() * (sonKod < 0 ? 3 : 2))) % 3;
        sonKod = kod;
        canlar.push({ x: x + h * 0.9, y, kod, yanlisRenk: (kod + 1 + Math.floor(r() * 2)) % 3, ustte: r() < 0.5 });
        c.w = h * ara(1.5, 1.75);
        toplam.can++;
      } else if (tur === 'kartopu') {
        ustten = !ustten;
        kartoplari.push({ x: x + h * 1.3, y, yol: h * 0.5, yon: ustten ? 'ust' : 'alt' });
        c.w = h * ara(1.95, 2.1);
        if (no > 3 && r() < 0.5) {
          ustten = !ustten;
          kartoplari.push({ x: x + h * 2.6, y, yol: h * 0.5, yon: ustten ? 'ust' : 'alt' });
          c.w = h * 3.3;
        }
      } else if (tur === 'yeti') {
        yetiler.push({ x: x + h * 1.5, y, can: b.yeti, durum: 'bekle', sersem: 0, mesafe: 0 });
        c.w = h * ara(2.2, 2.35);
      } else if (tur === 'buz') {
        c.w = h * 1.05; c.buz = true; c.temas = 0;
      } else if (tur === 'trambolin') {
        c.w = h * 1.2; c.trambolin = x + c.w - 32;
      } else if (tur === 'baca') {
        c.baca = x + h * ara(1, 1.15); c.w = c.baca - x + h * ara(0.85, 1.1);
        koy('hediye', (c.baca - x) / h, YUKSEK);
      } else if (tur === 'kalkan' || tur === 'gorunmez' || tur === 'burun') {
        koy(tur, 0.85, YUKSEK);
        c.w = h * ara(1.45, 1.6);
      }
      if (!son && tur !== 'buz' && tur !== 'trambolin') c.w += h * b.nefes;
      catilar.push(c);
      if (tunelde) {
        if (sira === b.tunel[0]) tuneller.push({ x1: x - 50 });
        tuneller[tuneller.length - 1].x2 = x + c.w + 50;
      }
      if (son) {
        const hedef = {};
        for (const g of b.gorevler) hedef[g] = Math.ceil(toplam[g] * b.oran);
        return { no, ...b, catilar, nesneler, canlar, kartoplari, tuneller, yetiler, toplam, hedef, bitis: x + 420 };
      }
    }
  }

  function yeni(no) {
    return {
      bolum: kur(no), x: 0, y: 390, vy: 0, yerde: true, havaSuresi: 0, istek: 0,
      ikinci: true, kesilebilir: false, can: CAN, korunma: 0, kurtarma: 0, zaman: 0,
      canta: 0, yildiz: 0, sayac: { teslim: 0, yavru: 0, can: 0, isik: 0 },
      kalkan: false, gorunmezHak: 1, gorunmez: 0, isik: 1, cig: CIG.bas, kos: false, egil: false, yana: 0, yanaAra: 0, vurAra: 0, atis: null, durum: 'kosuyor', olaylar: [],
    };
  }

  function zipla(s) { s.istek = 0.12; }

  // Parmağı erken kaldırınca biraz daha alçak zıplar.
  function birak(s) { if (s.kesilebilir && s.vy < -450) s.vy *= 0.65; s.kesilebilir = false; }

  // Düğmeye basınca 5 saniye görünmez olur. Her bölüme 1 hakla başlanır.
  function gorunmezOl(s) {
    if (s.durum !== 'kosuyor' || s.gorunmez > 0 || s.gorunmezHak < 1) return;
    s.gorunmezHak--;
    s.gorunmez = GORUNMEZ_SURE;
    s.olaylar.push('gorunmezOldu');
  }

  const tunelde = s => s.bolum.tuneller.some(t => s.x > t.x1 && s.x < t.x2);

  // Düğme basılı kalsa da yalnızca yerdeyken eğilir, böylece eğilirken zıplanabilir.
  const egik = s => s.egil && s.yerde;

  const aktifYeti = s => s.bolum.yetiler.find(k => k.durum === 'karsida' || k.durum === 'kovala');
  const yetiX = (k, s) => k.durum === 'kovala' ? s.x - 55 - k.mesafe * 0.7 : k.x + (k.x - s.x) * 0.1;

  function yanaKac(s) {
    if (s.durum !== 'kosuyor' || !s.yerde || s.yanaAra > 0) return;
    s.yana = YETI.yana;
    s.yanaAra = YETI.yana + 0.4;
    s.olaylar.push('yana');
  }

  function vur(s) {
    const k = aktifYeti(s);
    if (s.durum !== 'kosuyor' || !k || s.vurAra > 0) return;
    s.vurAra = YETI.vurAra;
    s.atis = { k, kalan: 0.2 };
    s.olaylar.push('atis');
  }

  function yetiAdim(s, dt) {
    const b = s.bolum;
    if (s.atis && (s.atis.kalan -= dt) <= 0) {
      const k = s.atis.k;
      s.atis = null;
      if (k.durum === 'karsida' || k.durum === 'kovala') {
        k.can--;
        k.sersem = k.durum === 'karsida' ? 2 : YETI.sersem;
        s.olaylar.push(k.can > 0 ? 'vurdu' : 'yetiKacti');
        if (k.can <= 0) { k.durum = 'kacti'; k.son = s.zaman; k.sonX = yetiX({ ...k, durum: k.sersem === 2 ? 'karsida' : 'kovala' }, s); }
      }
    }
    const yeniGelen = b.yetiler.find(k => k.durum === 'bekle' && k.x - s.x < b.hiz * YETI.gorunme);
    if (yeniGelen) {
      const eski = aktifYeti(s);
      if (eski) eski.durum = 'bitti';
      yeniGelen.durum = s.x > yeniGelen.x ? 'bitti' : 'karsida';
      if (yeniGelen.durum === 'karsida') s.olaylar.push('yetiGeldi');
    }
    const k = aktifYeti(s);
    if (!k) return;
    k.sersem -= dt;
    if (k.durum === 'karsida') {
      if (k.sersem <= 0 && Math.abs(yetiX(k, s) - s.x - 8) < YETI.en && k.y - s.y < YETI.boy && k.y - s.y > -5) carp(s);
      if (s.x > k.x + 70) {
        // Çığlı bölümde zaten kovalayan var
        k.durum = b.cig ? 'bitti' : 'kovala';
        k.mesafe = YETI.mesafe;
        k.sersem = 0;
        if (!b.cig) s.olaylar.push('yetiKovala');
      }
    } else if (s.kurtarma <= 0) {
      k.mesafe += (k.sersem > 0 ? YETI.geri : -YETI.yaklas) * dt;
      if (k.mesafe < 60 && !k.uyardi) { k.uyardi = true; s.olaylar.push('yetiAtliyor'); }
      if (k.mesafe >= 90) k.uyardi = false;
      if (k.mesafe <= 0) {
        // Havadaysan altından, yana kaçtıysan yanından geçip gider
        if (s.yerde) carp(s);
        k.durum = 'gecti'; k.son = s.zaman;
      }
    }
  }

  const gorevTamam = s => s.bolum.gorevler.every(g => s.sayac[g] >= s.bolum.hedef[g]);

  // Kartopunun yeri Karamel'e bağlı: hep aynı noktada karşılaşırlar.
  const kartopuX = (k, s) => k.x + (k.x - s.x) * KARTOPU.hiz;

  function canGitti(s, olay) {
    s.can--;
    s.korunma = 2;
    s.olaylar.push(olay);
    if (s.bolum.cig) s.cig -= 90;
    if (s.can <= 0) s.durum = 'kaybetti';
  }

  function carp(s) {
    if (s.korunma > 0 || s.gorunmez > 0 || s.yana > 0) return;
    if (s.kalkan) {
      s.kalkan = false; s.korunma = 1.5;
      s.olaylar.push('kalkanKirildi');
    } else canGitti(s, 'carpma');
  }

  function adim(s, dt) {
    if (s.durum !== 'kosuyor') return;
    const b = s.bolum, eskiY = s.y;
    s.zaman += dt;
    s.istek -= dt;
    s.korunma -= dt;
    s.kurtarma -= dt;
    s.gorunmez -= dt;
    s.yana -= dt;
    s.yanaAra -= dt;
    s.vurAra -= dt;
    // Burnunun ışığı tünelde azalır, dışarıda dolar
    s.isik = tunelde(s) ? Math.max(0, s.isik - dt / 9) : Math.min(1, s.isik + dt / 2);
    s.havaSuresi = s.yerde ? 0 : s.havaSuresi + dt;

    if (s.istek > 0) {
      if (s.havaSuresi < 0.1) {
        s.vy = -ZIPLA; s.yerde = false; s.havaSuresi = 1; s.istek = 0; s.ikinci = true; s.kesilebilir = true;
        s.olaylar.push('ziplama');
      } else if (s.ikinci && s.vy > -ZIPLA2) {
        s.vy = -ZIPLA2; s.istek = 0; s.ikinci = false; s.kurtarma = 0; s.kesilebilir = true;
        s.olaylar.push('ziplama2');
      }
    }

    const hizli = !!b.cig && s.kos;
    s.x += b.hiz * (hizli ? CIG.hizli : 1) * dt;
    s.vy += YERCEKIMI * dt;
    if (s.kurtarma > 0) s.vy = Math.min(s.vy, 130); // Paytak yavaşça indiriyor
    s.y += s.vy * dt;

    s.yerde = false;
    const cati = b.catilar.find(c => s.x > c.x - 16 && s.x < c.x + c.w + 16);
    if (cati && !cati.kirik && s.vy >= 0 && eskiY <= cati.y + 18 && s.y >= cati.y) {
      s.y = cati.y; s.vy = 0; s.yerde = true; s.ikinci = true; s.kurtarma = 0;
    }

    if (cati && s.yerde && cati.buz) {
      if (!cati.temas) s.olaylar.push('catlama');
      cati.temas += dt;
      if (cati.temas > BUZ_SURE) { cati.kirik = true; s.yerde = false; s.havaSuresi = 1; s.olaylar.push('kirilma'); }
    }
    if (cati && s.yerde && cati.trambolin && Math.abs(s.x - cati.trambolin) < 24) {
      s.vy = -TRAMBOLIN; s.yerde = false; s.havaSuresi = 1; s.istek = 0; s.kesilebilir = false;
      cati.zipladi = s.zaman;
      s.olaylar.push('trambolin');
    }

    if (cati && cati.baca !== null) {
      const uzak = Math.abs(s.x + 8 - cati.baca);
      if (uzak < BACA.gen / 2 + 14 && s.y > cati.y - BACA.yuk + 6) carp(s);
      else if (cati.bekliyor && uzak < 24 && s.canta > 0 && s.y <= cati.y - BACA.yuk + 6) {
        cati.bekliyor = false; cati.teslim = s.zaman;
        s.canta--; s.sayac.teslim++;
        s.olaylar.push('teslim');
      }
    }

    const boy = egik(s) ? EGIK_BOY : BOY;
    for (const k of b.kartoplari) {
      const t = KARTOPU[k.yon], ayak = k.y - s.y;
      if (Math.abs(kartopuX(k, s) - s.x - 8) < t.r * 0.8 + 16 && ayak > -5 && ayak < t.son && ayak + boy > t.bas) carp(s);
    }

    yetiAdim(s, dt);

    if (s.y > 700) {
      if (s.kalkan) { s.kalkan = false; s.olaylar.push('kalkanKirildi'); } else canGitti(s, 'dusme');
      const hedef = b.catilar.find(c => !c.kirik && c.x + c.w > s.x + b.hiz * 0.8);
      s.x = Math.max(s.x, hedef.x + 50);
      s.y = hedef.y - 140; s.vy = 0; s.kurtarma = 3; s.ikinci = true;
      // Kurtarınca bacanın üstüne bırakma
      s.korunma = 3;
    }

    const degdi = (x, y, yaricap) => Math.hypot(x - s.x - 8, y - (s.y - 40)) < yaricap;
    for (const n of b.nesneler) {
      if (n.alindi || Math.abs(n.x - s.x) > 60 || !degdi(n.x, n.y, 50)) continue;
      n.alindi = true;
      s.olaylar.push(n.tur);
      if (n.tur === 'yildiz') s.yildiz++;
      else if (n.tur === 'hediye') { if (b.gorevler.includes('teslim')) s.canta++; else s.yildiz += 3; }
      else if (n.tur === 'kalkan') s.kalkan = true;
      else if (n.tur === 'gorunmez') s.gorunmezHak++;
      else if (n.tur === 'burun') s.isik = 1;
      else s.sayac[n.tur]++;
    }

    for (const n of b.canlar) {
      if (n.alindi || Math.abs(n.x - s.x) > 60) continue;
      const ust = degdi(n.x, n.y - YUKSEK, 46), alt = degdi(n.x, n.y - 35, 42);
      if (!ust && !alt) continue;
      n.alindi = ust ? 'ust' : 'alt';
      if (ust === n.ustte) { s.sayac.can++; s.olaylar.push('can'); } else s.olaylar.push('yanlis');
    }

    if (b.cig) {
      if (hizli) s.cig = Math.max(s.cig, Math.min(CIG.enUzak, s.cig + CIG.uzaklas * dt));
      else if (s.kurtarma <= 0) s.cig -= CIG.yaklas * dt;
      if (s.cig <= 0 && s.durum === 'kosuyor') { s.durum = 'kaybetti'; s.olaylar.push('yakalandi'); }
    }

    if (s.durum === 'kosuyor' && s.x >= b.bitis) {
      s.durum = 'kazandi';
      s.olaylar.push('kazanma');
    }
  }

  return { BOLUMLER, BACA, KARTOPU, CIG, BUZ_SURE, GORUNMEZ_SURE, YUKSEK, RENKLER, CAN, kur, yeni, zipla, birak, gorunmezOl, tunelde, egik, yanaKac, vur, aktifYeti, yetiX, YETI, adim, gorevTamam, kartopuX };
})();

if (typeof module !== 'undefined') module.exports = CatiMotor;
