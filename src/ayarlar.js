import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const KOK = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERI = join(KOK, "veri");

/**
 * Şeritler: ulke = ISO ülke kodu, hediye = TikTok'un gönderdiği hediye adı.
 * Hediye adları yayına bağlanınca gerçek listeyle karşılaştırılır; listede olmayan şerit
 * hediyesi, listedeki boşta duran en ucuz hediyeyle değiştirilir (bkz. Oyun.hediyeListesi).
 */
export const VARSAYILAN = {
  kullanici: "",
  seritler: [
    { ulke: "tr", hediye: "Rose" },
    { ulke: "uz", hediye: "TikTok" },
    { ulke: "eg", hediye: "Lightning Bolt" },
    { ulke: "fr", hediye: "Love you so much" },
    { ulke: "az", hediye: "GG" },
    { ulke: "sy", hediye: "Pop" },
    { ulke: "tm", hediye: "Ice Cream Cone" },
    { ulke: "de", hediye: "Oldies" },
    { ulke: "iq", hediye: "You're awesome" },
    { ulke: "kz", hediye: "Freestyle" },
    { ulke: "ir", hediye: "Cake Slice" },
    { ulke: "kg", hediye: "Heart Me" },
  ],
  /** Bitişe kadar gereken puan. Büyütürsen yarış uzar. */
  mesafe: 100,
  /** 1 elmaslık hediyenin ilerlettiği puan. */
  elmasPuani: 4,
  /** Tek hediye olayının verebileceği en fazla puan. */
  hediyeTavani: 60,
  yorumPuani: 1,
  yorumBeklemeSn: 10,
  /** Kazanan ekranından yeni yarışa kadar geçen süre. */
  araSn: 10,
};

function oku(ad, yedek) {
  const yol = join(VERI, ad);
  if (!existsSync(yol)) return yedek;
  try {
    return JSON.parse(readFileSync(yol, "utf8"));
  } catch (e) {
    // Bozuk dosyanın üstüne yazıp kaydı kaybetmemek için kenara al.
    renameSync(yol, `${yol}.bozuk-${Date.now()}`);
    console.error(`[kayıt] ${ad} okunamadı, kenara alındı: ${e.message}`);
    return yedek;
  }
}

function yaz(ad, veri) {
  mkdirSync(VERI, { recursive: true });
  const yol = join(VERI, ad);
  // Önce geçici dosya: yazarken elektrik giderse eski kayıt sağlam kalır.
  writeFileSync(`${yol}.tmp`, JSON.stringify(veri, null, 2));
  renameSync(`${yol}.tmp`, yol);
}

export const ayarOku = () => ({ ...structuredClone(VARSAYILAN), ...oku("ayar.json", {}) });
export const ayarYaz = (a) => yaz("ayar.json", a);
export const skorOku = () => ({ yaris: 0, galibiyet: {}, destek: {}, ...oku("skor.json", {}) });
export const skorYaz = (s) => yaz("skor.json", s);

const SAYILAR = {
  mesafe: [20, 100000], elmasPuani: [0.1, 1000], hediyeTavani: [1, 100000],
  yorumPuani: [0, 1000], yorumBeklemeSn: [0, 3600], araSn: [5, 60],
};

/** Panelden gelen ayarı doğrular; hatalıysa Error fırlatır. */
export function ayarDogrula(gelen, ulkeVar) {
  const a = {};
  a.kullanici = String(gelen.kullanici ?? "").trim().replace(/^@/, "");
  if (!/^[\w.]{0,30}$/.test(a.kullanici)) throw new Error("Kullanıcı adı geçersiz");
  for (const [k, [enAz, enCok]] of Object.entries(SAYILAR)) {
    const n = Number(gelen[k]);
    if (!Number.isFinite(n) || n < enAz || n > enCok) throw new Error(`${k} ${enAz} ile ${enCok} arasında olmalı`);
    a[k] = n;
  }
  if (!Array.isArray(gelen.seritler) || gelen.seritler.length < 2 || gelen.seritler.length > 12)
    throw new Error("2 ile 12 arasında şerit olmalı");
  a.seritler = gelen.seritler.map((s) => ({ ulke: String(s.ulke), hediye: String(s.hediye ?? "").trim().slice(0, 60) }));
  if (a.seritler.some((s) => !ulkeVar(s.ulke))) throw new Error("Bilinmeyen ülke kodu");
  if (new Set(a.seritler.map((s) => s.ulke)).size !== a.seritler.length) throw new Error("Aynı ülke iki kez seçilmiş");
  const h = a.seritler.map((s) => sade(s.hediye)).filter(Boolean);
  if (new Set(h).size !== h.length) throw new Error("Aynı hediye iki ülkeye verilmiş");
  return a;
}

/** Büyük/küçük harf, Türkçe karakter ve boşluk farkını yok sayar. */
export function sade(m) {
  return String(m).toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
