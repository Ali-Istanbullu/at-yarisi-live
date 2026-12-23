import { sade } from "./ayarlar.js";
import { GORSELLER } from "./gorseller.js";
import { ulkeAdi, yorumdanUlke } from "./ulkeler.js";

/** TikTok'un İngilizce adları ile telefonda görünen Türkçe adlar. */
const ES_AD = { gul: "rose", "parmak kalp": "finger heart", "dondurma kulahi": "ice cream cone", dondurma: "ice cream cone" };
const hediyeAnahtari = (ad) => ES_AD[sade(ad)] ?? sade(ad);

/**
 * Yarış kuralları. Atlar yalnızca izleyici desteğiyle ilerler; şans yok.
 * - Şeridin hediyesi gelirse o ülke ilerler.
 * - Başka hediye gelirse, gönderenin yorumda yazdığı ülke ilerler.
 * - Ülke yazmamışsa puanı bekletilir, ülkesini yazınca eklenir.
 * - Arada (kazanan ekranı) gelen destek kaybolmaz, sonraki yarışa eklenir.
 * Olaylar tek tek işlendiği için bitişe ilk varan tektir, beraberlik olmaz.
 */
export class Oyun {
  constructor({ ayar, skor, yay, kaydet, ayarKaydet = () => {}, simdi = Date.now }) {
    Object.assign(this, { ayar, skor, yay, kaydet, ayarKaydet, simdi });
    this.taraf = new Map();
    this.bekleyen = new Map();
    this.sonYorum = new Map();
    this.sira = [];
    this.gorseller = new Map(Object.entries(GORSELLER).map(([ad, url]) => [hediyeAnahtari(ad), url]));
    this.hediyeler = [];
    this.baglanti = "bekliyor";
    this.yeniYaris();
  }

  yeniYaris() {
    this.durum = "yaris";
    this.kazanan = null;
    this.araBitis = 0;
    this.puan = Object.fromEntries(this.ayar.seritler.map((s) => [s.ulke, 0]));
    this.yarisDestek = new Map();
    const sira = this.sira;
    this.sira = [];
    this.yay("durum", this.goruntu());
    for (const d of sira) this.ilerlet(d);
  }

  tik() {
    if (this.durum === "ara" && this.simdi() >= this.araBitis) this.yeniYaris();
  }

  goruntu() {
    const { ayar, skor } = this;
    return {
      durum: this.durum,
      yarisNo: skor.yaris + (this.durum === "yaris" ? 1 : 0),
      mesafe: ayar.mesafe,
      kazanan: this.kazanan,
      araKalanMs: Math.max(0, this.araBitis - this.simdi()),
      seritler: ayar.seritler.map((s) => ({
        ulke: s.ulke, ad: ulkeAdi(s.ulke), hediye: s.hediye,
        gorsel: this.gorseller.get(hediyeAnahtari(s.hediye)) ?? null,
        puan: this.puan[s.ulke], galibiyet: skor.galibiyet[s.ulke] ?? 0,
      })),
      destekciler: this.enIyiler(),
    };
  }

  enIyiler() {
    return Object.values(this.skor.destek).sort((a, b) => b.puan - a.puan).slice(0, 5);
  }

  yorum({ kisi, ad, metin }) {
    const ulke = yorumdanUlke(metin, this.ayar.seritler.map((s) => s.ulke));
    if (ulke) this.taraf.set(kisi, ulke);
    const hedef = this.gecerliTaraf(kisi);
    if (!hedef) return;

    const bekleyen = this.bekleyen.get(kisi);
    if (bekleyen) {
      this.bekleyen.delete(kisi);
      this.ilerlet({ ...bekleyen, ulke: hedef });
    }
    const simdi = this.simdi();
    if (this.ayar.yorumPuani <= 0 || simdi - (this.sonYorum.get(kisi) ?? -Infinity) < this.ayar.yorumBeklemeSn * 1000) return;
    this.sonYorum.set(kisi, simdi);
    this.ilerlet({ kisi, ad, ulke: hedef, puan: this.ayar.yorumPuani, tur: "yorum" });
  }

  hediye({ kisi, ad, hediye, elmas, adet, gorsel }) {
    const anahtar = hediyeAnahtari(hediye);
    if (gorsel && !this.gorseller.has(anahtar)) {
      this.gorseller.set(anahtar, gorsel);
      this.yay("durum", this.goruntu());
    }
    const puan = Math.min(Math.max(elmas, 1) * adet * this.ayar.elmasPuani, this.ayar.hediyeTavani);
    const serit = this.ayar.seritler.find((s) => s.hediye && hediyeAnahtari(s.hediye) === anahtar);
    const ulke = serit?.ulke ?? this.gecerliTaraf(kisi);
    const destek = { kisi, ad, puan, tur: "hediye", hediye, adet };
    if (ulke) return this.ilerlet({ ...destek, ulke });

    const onceki = this.bekleyen.get(kisi);
    this.bekleyen.set(kisi, { ...destek, puan: puan + (onceki?.puan ?? 0) });
    this.yay("ulkeSor", { ad, hediye });
  }

  gecerliTaraf(kisi) {
    const u = this.taraf.get(kisi);
    return u && this.ayar.seritler.some((s) => s.ulke === u) ? u : null;
  }

  ilerlet(d) {
    if (this.durum !== "yaris") return void this.sira.push(d);
    if (!(d.ulke in this.puan)) return; // ülke arada panelden çıkarılmış

    this.puan[d.ulke] = Math.min(this.puan[d.ulke] + d.puan, this.ayar.mesafe);
    const y = this.yarisDestek.get(d.kisi) ?? { ad: d.ad, puan: 0, ulke: d.ulke };
    y.puan += d.puan;
    y.ulke = d.ulke;
    this.yarisDestek.set(d.kisi, y);
    const t = (this.skor.destek[d.kisi] ??= { ad: d.ad, puan: 0 });
    t.ad = d.ad;
    t.puan += d.puan;
    this.yay("destek", { ulke: d.ulke, ad: d.ad, eklenen: d.puan, tur: d.tur, hediye: d.hediye, adet: d.adet, puan: this.puan[d.ulke], destekciler: this.enIyiler() });

    if (this.puan[d.ulke] >= this.ayar.mesafe) this.bitir(d.ulke);
    else this.kaydet(this.skor);
  }

  bitir(ulke) {
    this.durum = "ara";
    this.skor.yaris += 1;
    this.skor.galibiyet[ulke] = (this.skor.galibiyet[ulke] ?? 0) + 1;
    const enIyi = [...this.yarisDestek.values()].filter((k) => k.ulke === ulke).sort((a, b) => b.puan - a.puan)[0];
    this.kazanan = { ulke, ad: ulkeAdi(ulke), yildiz: enIyi ? { ad: enIyi.ad, puan: enIyi.puan } : null };
    this.araBitis = this.simdi() + this.ayar.araSn * 1000;
    this.kaydet(this.skor);
    this.yay("durum", this.goruntu());
  }

  /** Yayının gerçek hediye listesi gelince: görselleri al, listede olmayan şerit hediyelerini değiştir. */
  hediyeListesi(liste) {
    if (!liste.length) return;
    this.hediyeler = liste.toSorted((a, b) => a.elmas - b.elmas);
    // Şerit hediyesinin değeri saklanır; hediye kalkarsa aynı değerdeki bulunabilsin
    for (const s of this.ayar.seritler) {
      const h = liste.find((x) => hediyeAnahtari(x.ad) === hediyeAnahtari(s.hediye));
      if (h) s.elmas = h.elmas;
    }
    for (const h of liste) if (h.gorsel) this.gorseller.set(hediyeAnahtari(h.ad), h.gorsel);
    const var_ = new Set(liste.map((h) => hediyeAnahtari(h.ad)));
    const dolu = new Set(this.ayar.seritler.map((s) => hediyeAnahtari(s.hediye)).filter((a) => var_.has(a)));
    let degisti = false;
    for (const s of this.ayar.seritler) {
      if (var_.has(hediyeAnahtari(s.hediye))) continue;
      // Önce aynı değerdeki hediye; o değerde boşta hediye kalmadıysa en ucuzu
      const bos = this.hediyeler.filter((h) => !dolu.has(hediyeAnahtari(h.ad)));
      const yeni = bos.find((h) => h.elmas === (s.elmas ?? 1)) ?? bos[0];
      if (!yeni) break;
      console.log(`[hediye] ${ulkeAdi(s.ulke)}: "${s.hediye}" bu yayında yok, "${yeni.ad}" (${yeni.elmas} elmas) verildi`);
      s.hediye = yeni.ad;
      s.elmas = yeni.elmas;
      dolu.add(hediyeAnahtari(yeni.ad));
      degisti = true;
    }
    if (degisti) this.ayarKaydet(this.ayar);
    this.yay("durum", this.goruntu());
  }

  ayarDegistir(yeni) {
    const ayni = yeni.mesafe === this.ayar.mesafe && yeni.seritler.map((s) => s.ulke).join() === this.ayar.seritler.map((s) => s.ulke).join();
    this.ayar = yeni;
    this.ayarKaydet(yeni);
    if (ayni) this.yay("durum", this.goruntu());
    else this.yeniYaris();
  }

  skorSifirla() {
    Object.assign(this.skor, { yaris: 0, galibiyet: {}, destek: {} });
    this.kaydet(this.skor);
    this.yeniYaris();
  }
}
