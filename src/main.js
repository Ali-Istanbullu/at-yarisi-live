import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { KOK, ayarDogrula, ayarOku, ayarYaz, skorOku, skorYaz } from "./ayarlar.js";
import { Oyun } from "./Oyun.js";
import { TikTok } from "./tiktok.js";
import { ulkeler, ulkeVar } from "./ulkeler.js";

const TEST = process.argv.includes("--test");
const PORT = Number(process.env.PORT ?? 5190);
const TUR = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4",
};
const SES = [".mp3", ".ogg", ".wav", ".m4a"];

const dinleyen = new Set();
const yay = (tip, veri) => {
  const satir = `data: ${JSON.stringify({ tip, veri })}\n\n`;
  for (const r of dinleyen) r.write(satir);
};

// Test modunda skor diske yazılmaz: deneme puanları gerçek tabloya karışmasın.
const skor = TEST ? { yaris: 0, galibiyet: {}, destek: {} } : skorOku();
let kirli = false;
const kaydet = () => { kirli = !TEST; };
const bosalt = () => { if (kirli) { kirli = false; skorYaz(skor); } };

const oyun = new Oyun({ ayar: ayarOku(), skor, yay, kaydet, ayarKaydet: ayarYaz });
const tiktok = new TikTok(oyun);
setInterval(() => oyun.tik(), 200);
setInterval(bosalt, 2000);
setInterval(() => { for (const r of dinleyen) r.write(": canli\n\n"); }, 15000);

const KOKLER = {
  "/bayrak/": join(KOK, "node_modules/flag-icons/flags/4x3"),
  "/font/": join(KOK, "node_modules/@fontsource/barlow-condensed/files"),
  "/muzik/": join(KOK, "muzik"),
  "/": join(KOK, "public"),
};

function dosya(res, yol) {
  const [on, kok] = Object.entries(KOKLER).find(([o]) => yol.startsWith(o));
  const tam = normalize(join(kok, yol === "/" ? "oyun.html" : yol === "/panel" ? "panel.html" : yol.slice(on.length)));
  if (!tam.startsWith(kok + sep) || !existsSync(tam) || !statSync(tam).isFile()) return res.writeHead(404).end("Yok");
  res.writeHead(200, { "content-type": TUR[extname(tam).toLowerCase()] ?? "application/octet-stream", "cache-control": "no-cache" });
  createReadStream(tam).pipe(res);
}

const json = (res, kod, v) => res.writeHead(kod, { "content-type": "application/json; charset=utf-8" }).end(JSON.stringify(v));

async function govde(req) {
  let s = "";
  for await (const p of req) if ((s += p).length > 100_000) throw new Error("İstek çok büyük");
  return JSON.parse(s || "{}");
}

const sunucu = createServer(async (req, res) => {
  try {
    // Yalnızca bu bilgisayar: başka bir sitenin panele istek yollamasını da engeller.
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host)) return res.writeHead(403).end();
    const yol = decodeURIComponent(new URL(req.url, "http://x").pathname);

    if (req.method === "GET") {
      if (yol === "/olaylar") {
        res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
        res.write(`data: ${JSON.stringify({ tip: "durum", veri: oyun.goruntu(), test: TEST })}\n\n`);
        dinleyen.add(res);
        return req.on("close", () => dinleyen.delete(res));
      }
      if (yol === "/api/panel")
        return json(res, 200, { ayar: oyun.ayar, ulkeler, hediyeler: oyun.hediyeler, baglanti: TEST ? "TEST MODU (TikTok'a bağlanmaz)" : oyun.baglanti, test: TEST });
      if (yol === "/api/muzik")
        return json(res, 200, existsSync(KOKLER["/muzik/"]) ? readdirSync(KOKLER["/muzik/"]).filter((d) => SES.includes(extname(d).toLowerCase())) : []);
      return dosya(res, yol);
    }

    if (req.method !== "POST" || !req.headers["content-type"]?.startsWith("application/json")) return res.writeHead(405).end();
    const g = await govde(req);
    if (yol === "/api/ayar") {
      const eski = oyun.ayar.kullanici;
      oyun.ayarDegistir(ayarDogrula(g, ulkeVar));
      if (!TEST && oyun.ayar.kullanici !== eski) tiktok.baslat(oyun.ayar.kullanici);
      return json(res, 200, { tamam: true });
    }
    if (yol === "/api/sifirla") { oyun.skorSifirla(); return json(res, 200, { tamam: true }); }
    if (yol === "/api/test") {
      if (!TEST) return json(res, 409, { hata: "Deneme yalnızca TEST.bat ile açılınca çalışır" });
      if (g.tip === "yorum") oyun.yorum({ kisi: `t:${g.ad}`, ad: String(g.ad), metin: String(g.metin) });
      else oyun.hediye({ kisi: `t:${g.ad}`, ad: String(g.ad), hediye: String(g.hediye), elmas: Number(g.elmas) || 1, adet: Number(g.adet) || 1 });
      return json(res, 200, { tamam: true });
    }
    res.writeHead(404).end();
  } catch (e) {
    if (!res.headersSent) json(res, 400, { hata: e.message });
  }
});

sunucu.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? "Oyun zaten açık. Önce diğer siyah pencereyi kapat." : e.message);
  process.exit(1);
});
sunucu.listen(PORT, "127.0.0.1", () => {
  console.log(`Yayın ekranı: http://127.0.0.1:${PORT}\nPanel:        http://127.0.0.1:${PORT}/panel${TEST ? "\n*** TEST MODU ***" : ""}`);
  if (!TEST) tiktok.baslat(oyun.ayar.kullanici);
});

for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => { bosalt(); process.exit(0); });
