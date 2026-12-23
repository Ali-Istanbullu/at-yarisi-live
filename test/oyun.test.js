import assert from "node:assert/strict";
import { test } from "node:test";
import { VARSAYILAN, ayarDogrula } from "../src/ayarlar.js";
import { Oyun } from "../src/Oyun.js";
import { SeriSayaci } from "../src/SeriSayaci.js";
import { ulkeVar, yorumdanUlke } from "../src/ulkeler.js";

function kur() {
  const olay = [];
  let t = 1000;
  const o = new Oyun({ ayar: structuredClone(VARSAYILAN), skor: { yaris: 0, galibiyet: {}, destek: {} }, yay: (tip, veri) => olay.push({ tip, veri }), kaydet() {}, simdi: () => t });
  return { o, olay, ilerle: (ms) => { t += ms; o.tik(); } };
}
const gul = { kisi: "1", ad: "Ali", hediye: "Rose", elmas: 1, adet: 1 };

test("şerit hediyesi kendi ülkesini ilerletir, Türkçe ad da geçer", () => {
  const { o } = kur();
  o.hediye(gul);
  o.hediye({ ...gul, hediye: "Gül" });
  assert.equal(o.puan.tr, 8);
});

test("şeritte olmayan hediye yazılan ülkeye gider; yazmadıysa bekler", () => {
  const { o, olay } = kur();
  o.hediye({ ...gul, hediye: "Perfume", elmas: 5 });
  assert.equal(olay.at(-1).tip, "ulkeSor");
  o.yorum({ kisi: "1", ad: "Ali", metin: "AZERBAYCAN" });
  assert.equal(o.puan.az, 21);
  o.hediye({ ...gul, hediye: "Perfume", elmas: 5 });
  assert.equal(o.puan.az, 41);
});

test("yorum bekleme süresi", () => {
  const { o, ilerle } = kur();
  const y = { kisi: "1", ad: "Ali", metin: "türkiye" };
  o.yorum(y); o.yorum(y);
  assert.equal(o.puan.tr, 1);
  ilerle(10_000); o.yorum({ ...y, metin: "hadi" });
  assert.equal(o.puan.tr, 2);
});

test("ilk varan kazanır, arada gelen hediye sonraki yarışa yazılır", () => {
  const { o, ilerle } = kur();
  o.hediye({ ...gul, adet: 100 }); o.hediye({ ...gul, adet: 100 });
  assert.equal(o.durum, "ara");
  assert.deepEqual(o.kazanan, { ulke: "tr", ad: "Türkiye", yildiz: { ad: "Ali", puan: 120 } });
  assert.equal(o.skor.galibiyet.tr, 1);
  o.hediye({ ...gul, hediye: "GG" });
  assert.equal(o.puan.az, 0);
  ilerle(10_000);
  assert.equal(o.durum, "yaris");
  assert.equal(o.puan.az, 4);
  assert.equal(o.puan.tr, 0);
});

test("gerçek listede olmayan şerit hediyesi değiştirilir", () => {
  const { o } = kur();
  o.hediyeListesi([{ ad: "Rose", elmas: 1 }, { ad: "Pahalı", elmas: 99 }, { ad: "Ucuz", elmas: 1 }]);
  assert.equal(o.ayar.seritler[0].hediye, "Rose");
  assert.equal(o.ayar.seritler[1].hediye, "Ucuz");
  assert.equal(o.ayar.seritler[2].hediye, "Pahalı");
});

test("seri hediye iki kez sayılmaz", () => {
  const s = new SeriSayaci();
  assert.deepEqual([[1, false], [3, false], [3, true]].map(([n, b]) => s.eklenen("a", n, true, b)), [1, 2, 0]);
});

test("ülke tanıma", () => {
  const k = ["tr", "de", "iq", "ir"];
  assert.equal(yorumdanUlke("TÜRKİYE!!", k), "tr");
  assert.equal(yorumdanUlke("turkiye", k), "tr");
  assert.equal(yorumdanUlke("IRAK", k), "iq");
  assert.equal(yorumdanUlke("İran", k), "ir");
  assert.equal(yorumdanUlke("🇩🇪", k), "de");
  assert.equal(yorumdanUlke("biranda", k), null);
});

test("ayar doğrulama", () => {
  assert.equal(ayarDogrula({ ...VARSAYILAN, kullanici: "@ali" }, ulkeVar).kullanici, "ali");
  assert.throws(() => ayarDogrula({ ...VARSAYILAN, mesafe: 1 }, ulkeVar));
  assert.throws(() => ayarDogrula({ ...VARSAYILAN, seritler: [{ ulke: "tr", hediye: "Rose" }, { ulke: "de", hediye: "rose" }] }, ulkeVar));
});

test("kalkan hediyenin yerine aynı değerdeki gelir", () => {
  const { o } = kur();
  o.ayar.seritler = [{ ulke: "tr", hediye: "Rose" }, { ulke: "az", hediye: "Finger Heart" }];
  o.hediyeListesi([{ ad: "Rose", elmas: 1 }, { ad: "Finger Heart", elmas: 5 }]);
  o.hediyeListesi([{ ad: "Rose", elmas: 1 }, { ad: "GG", elmas: 1 }, { ad: "Mic", elmas: 5 }]);
  assert.equal(o.ayar.seritler[1].hediye, "Mic");
});
