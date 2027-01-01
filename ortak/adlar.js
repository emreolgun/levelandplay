// Dünya tablosundaki adlar: sıfat + ad + iki basamaklı sayı, "Hızlı Roket 42" gibi.
// Tabloda yalnızca sıra numaraları saklanır, herkes adı kendi dilinde görür.
// SIRAYI DEĞİŞTİRME, yeni kelimeyi sona ekle: yoksa oyuncuların adı değişir. Sayılar skor-sunucu/worker.js ile aynı olmalı.
const Adlar = (() => {
  const SIFAT = 'Hızlı/Fast,Cesur/Brave,Neşeli/Happy,Süper/Super,Parlak/Shiny,Gizli/Secret,Altın/Golden,Gümüş/Silver,Mavi/Blue,Kırmızı/Red,Yeşil/Green,Mor/Purple,Turuncu/Orange,Sessiz/Quiet,Akıllı/Clever,Komik/Funny,Güçlü/Strong,Uçan/Flying,Zıplayan/Jumping,Dans Eden/Dancing,Meraklı/Curious,Şanslı/Lucky,Sihirli/Magic,Kozmik/Cosmic,Minik/Tiny,Dev/Giant,Çevik/Quick,Karlı/Snowy,Güneşli/Sunny,Fırtınalı/Stormy'
    .split(',').map(k => k.split('/'));
  const AD = 'Roket/Rocket,Yıldız/Star,Robot/Robot,Ejderha/Dragon,Kaptan/Captain,Panda/Panda,Kaplan/Tiger,Şimşek/Lightning,Gezegen/Planet,Kâşif/Explorer,Ninja/Ninja,Yunus/Dolphin,Kartal/Eagle,Tilki/Fox,Baykuş/Owl,Sihirbaz/Wizard,Kuyruklu Yıldız/Comet,Dağ/Mountain,Korsan/Pirate,Penguen/Penguin,Astronot/Astronaut,Dedektif/Detective,Ressam/Artist,Kurt/Wolf,Kelebek/Butterfly,Dinozor/Dinosaur,Pilot/Pilot,Dalga/Wave,Meteor/Meteor,Gökkuşağı/Rainbow'
    .split(',').map(k => k.split('/'));
  const d = () => (typeof Dil !== 'undefined' && Dil.kod === 'en' ? 1 : 0);
  return {
    SIFAT, AD,
    yaz: ([s, a, n]) => (SIFAT[s] && AD[a] && Number.isInteger(n) ? `${SIFAT[s][d()]} ${AD[a][d()]} ${n}` : '?'),
    rastgele: () => [Math.floor(Math.random() * SIFAT.length), Math.floor(Math.random() * AD.length)],
  };
})();
if (typeof module !== 'undefined') module.exports = Adlar;
