import { ControlEvent, TikTokLiveConnection, WebcastEvent } from "tiktok-live-connector";
import { SeriSayaci } from "./SeriSayaci.js";

const BEKLE_MS = 10_000;
const gorselUrl = (g) => {
  const i = g?.image ?? g?.icon;
  const u = (i?.urlList ?? i?.url_list ?? i?.url ?? [])[0];
  return typeof u === "string" && u.startsWith("https://") ? u : null;
};

/** Yayını yalnızca dinler; sohbete hiçbir şey yazmaz. Yayın kapalıysa 10 sn'de bir yeniden dener. */
export class TikTok {
  constructor(oyun) {
    this.oyun = oyun;
    this.seri = new SeriSayaci();
    this.nesil = 0;
  }

  /** Kullanıcı adı değişince de çağrılır; eski bağlantının olayları nesil numarasıyla yok sayılır. */
  baslat(kullanici) {
    this.durdur();
    if (!kullanici) return this.durumYaz("Kullanıcı adı girilmemiş (panelden gir)");
    void this.baglan(kullanici, this.nesil);
  }

  durdur() {
    this.nesil++;
    clearTimeout(this.zaman);
    this.zaman = null;
    try { this.b?.disconnect(); } catch { /* zaten kapalı */ }
    this.b = null;
  }

  durumYaz(m) {
    this.oyun.baglanti = m;
    console.log(`[tiktok] ${m}`);
  }

  async baglan(kullanici, nesil) {
    const b = new TikTokLiveConnection(kullanici, {});
    this.b = b;
    const guncel = () => nesil === this.nesil;

    b.on(WebcastEvent.CHAT, (m) => {
      if (!guncel() || !m.user) return;
      this.oyun.yorum({ kisi: m.user.id, ad: m.user.nickname || m.user.displayId, metin: m.content ?? "" });
    });
    b.on(WebcastEvent.GIFT, (m) => {
      if (!guncel() || !m.user || !m.gift) return;
      const adet = this.seri.eklenen(`${m.user.id}:${m.giftId}:${m.groupId}`, m.repeatCount, m.gift.type === 1, Boolean(m.repeatEnd));
      if (!adet) return;
      console.log(`[hediye] ${m.user.nickname}: ${m.gift.name} x${adet} (${m.gift.diamondCount} elmas)`);
      this.oyun.hediye({
        kisi: m.user.id, ad: m.user.nickname || m.user.displayId,
        hediye: m.gift.name, elmas: m.gift.diamondCount, adet, gorsel: gorselUrl(m.gift),
      });
    });
    b.on(ControlEvent.DISCONNECTED, () => guncel() && this.tekrar(kullanici, nesil, "Bağlantı koptu"));
    b.on(ControlEvent.ERROR, (e) => guncel() && console.error("[tiktok] hata:", e?.info ?? e?.message ?? e));

    try {
      await b.connect();
      if (!guncel()) return void b.disconnect();
      this.durumYaz(`@${kullanici} yayınına bağlandı`);
    } catch (e) {
      if (guncel()) this.tekrar(kullanici, nesil, `Bağlanamadı (yayın kapalı olabilir): ${e.message}`);
      return;
    }
    try {
      const r = await b.fetchAvailableGifts();
      const liste = (Array.isArray(r) ? r : (r?.gifts ?? r?.data?.gifts ?? []))
        .map((g) => ({ ad: g.name, elmas: Number(g.diamond_count ?? g.diamondCount), gorsel: gorselUrl(g) }))
        .filter((g) => g.ad && g.elmas > 0);
      if (guncel()) this.oyun.hediyeListesi(liste);
      console.log(`[tiktok] hediye listesi: ${liste.length} hediye`);
    } catch (e) {
      console.warn(`[tiktok] hediye listesi alınamadı, paneldeki adlar kullanılacak: ${e.message}`);
    }
  }

  tekrar(kullanici, nesil, sebep) {
    if (this.zaman) return;
    this.durumYaz(`${sebep}. 10 sn sonra yeniden denenecek`);
    this.zaman = setTimeout(() => {
      this.zaman = null;
      if (nesil === this.nesil) void this.baglan(kullanici, nesil);
    }, BEKLE_MS);
  }
}
