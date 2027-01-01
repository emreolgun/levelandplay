// Bu dosyayı uret.js yazdı. Yazılışın anlamı motor.js'nin başında.
const AGAC_BOLUMLER = [
  {
    ad: 'Fırıncının Ağacı', siralar: [2, 3, 4],
    kutu: { tk: 5, tm: 6, ts: 2 },
    dilekler: [
      { t: 'farkli', ne: 'renk', yer: 'yan' },
      { t: 'sirasiz', sira: 0, f: '*k' },
      { t: 'adet', f: '*k', n: 3 },
    ],
  },
  {
    ad: 'Okulun Ağacı', siralar: [1, 3, 5],
    kutu: { tm: 3, ts: 2, zk: 4, zs: 2 },
    dilekler: [
      { t: 'simetri' },
      { t: 'farkli', ne: 'renk', yer: 'yan' },
      { t: 'adet', f: 'z*', n: 4 },
    ],
  },
  {
    ad: 'Şekercinin Ağacı', siralar: [2, 3, 4],
    kutu: { zk: 4, zs: 2, sk: 1, sm: 3, tm: 1, ts: 1 },
    dilekler: [
      { t: 'eslik', a: 'z*', b: 's*' },
      { t: 'farkli', ne: 'tur', yer: 'yan' },
      { t: 'adet', f: '*m', n: 3 },
    ],
  },
  {
    ad: 'Buz Tutmuş Ağaç', siralar: [2, 3, 4], donuk: { 3: 'tk', 6: 'tm' },
    kutu: { tk: 3, ts: 2, tp: 1, zk: 1, zm: 2 },
    dilekler: [
      { t: 'farkli', ne: 'renk', yer: 'ayniSira' },
      { t: 'adet', f: 'z*', n: 3 },
      { t: 'sirasiz', sira: -1, f: 'z*' },
    ],
  },
  {
    ad: 'Işıklı Ağaç', siralar: [1, 2, 3, 4],
    kutu: { tk: 1, tm: 3, ts: 5, zk: 4, zm: 1 },
    dilekler: [
      { t: 'farkli', ne: 'renk', yer: 'bag' },
      { t: 'adet', f: 'z*', n: 3 },
      { t: 'sirada', sira: 0, f: '*s' },
    ],
  },
  {
    ad: 'Zilcinin Ağacı', siralar: [2, 3, 4],
    kutu: { zk: 2, zm: 4, tk: 1, tm: 2, ts: 1, sk: 2 },
    dilekler: [
      { t: 'uclar', f: 'z*' },
      { t: 'ust', a: '*k', b: '*s' },
      { t: 'farkli', ne: 'renk', yer: 'yan' },
      { t: 'adet', f: 's*', n: 2 },
    ],
  },
  {
    ad: 'Aynalı Ağaç', siralar: [1, 3, 5], donuk: { 2: 'zm' },
    kutu: { tk: 3, tm: 1, zm: 1, ss: 2, sp: 4 },
    dilekler: [
      { t: 'simetri' },
      { t: 'farkli', ne: 'renk', yer: 'bag' },
      { t: 'adet', f: '*k', n: 2 },
    ],
  },
  {
    ad: 'Küs Süsler', siralar: [1, 2, 3, 4],
    kutu: { tk: 1, tm: 3, zk: 3, zs: 2, sk: 1, sm: 2, sp: 1 },
    dilekler: [
      { t: 'uzak', a: 't*', b: 's*' },
      { t: 'farkli', ne: 'renk', yer: 'bag' },
      { t: 'adet', f: 's*', n: 3 },
    ],
  },
  {
    ad: 'Fırtınadan Sonra', siralar: [2, 3, 4, 3], donuk: { 1: 'zp', 7: 'tm', 10: 'ss' },
    kutu: { tk: 1, tm: 3, ts: 1, zk: 4, zp: 1, ss: 1, sp: 1 },
    dilekler: [
      { t: 'farkli', ne: 'renk', yer: 'bag' },
      { t: 'eslik', a: 's*', b: 'z*' },
      { t: 'adet', f: '*k', n: 4 },
    ],
  },
  {
    ad: 'Meydandaki Dev Ağaç', siralar: [1, 2, 3, 4, 5], donuk: { 4: 'sp' },
    kutu: { tk: 2, tm: 2, ts: 1, zk: 3, zm: 4, zs: 3, sk: 1, sp: 1 },
    dilekler: [
      { t: 'farkli', ne: 'renk', yer: 'bag' },
      { t: 'uclar', f: 'z*' },
      { t: 'sirada', sira: 0, f: '*s' },
      { t: 'adet', f: 's*', n: 3 },
    ],
  },
];

if (typeof module !== 'undefined') module.exports = AGAC_BOLUMLER;
