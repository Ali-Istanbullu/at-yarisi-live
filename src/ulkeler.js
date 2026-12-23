import { readdirSync } from "node:fs";
import { join } from "node:path";
import { KOK, sade } from "./ayarlar.js";

const tr = new Intl.DisplayNames("tr", { type: "region" });
const en = new Intl.DisplayNames("en", { type: "region" });

/** Yorumda sık geçen, resmî addan farklı yazımlar. */
const EK = { tr: ["turkey", "turk", "turkiyem"], az: ["azeri", "can azerbaycan"], us: ["amerika", "abd", "usa"], gb: ["ingiltere", "uk"], de: ["germany"] };

const KISA = { cz: "Çekya", us: "ABD", gb: "İngiltere", ae: "BAE" };

export const ulkeler = readdirSync(join(KOK, "node_modules/flag-icons/flags/4x3"))
  .map((d) => d.replace(".svg", ""))
  .filter((k) => /^[a-z]{2}$/.test(k) && tr.of(k.toUpperCase()) !== k.toUpperCase())
  .map((kod) => ({ kod, ad: KISA[kod] ?? tr.of(kod.toUpperCase()) }))
  .sort((a, b) => a.ad.localeCompare(b.ad, "tr"));

const adlar = new Map(ulkeler.map((u) => [u.kod, u.ad]));
export const ulkeAdi = (kod) => adlar.get(kod) ?? kod;
export const ulkeVar = (kod) => adlar.has(kod);

/** Yorumda yarıştaki bir ülkenin adı (ya da bayrak emojisi) geçiyorsa kodunu döndürür. */
export function yorumdanUlke(metin, kodlar) {
  const temiz = ` ${sade(metin)} `;
  for (const kod of kodlar) {
    const bayrak = String.fromCodePoint(...[...kod.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));
    if (metin.includes(bayrak)) return kod;
    const K = kod.toUpperCase();
    const isimler = [ulkeAdi(kod), tr.of(K), en.of(K), ...(EK[kod] ?? [])];
    if (isimler.some((i) => temiz.includes(` ${sade(i)} `))) return kod;
  }
  return null;
}
