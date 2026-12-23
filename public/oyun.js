import { AT_G, AT_Y, KARE, atKareleri } from "/at.js";

const G = 1080, Y = 1920;
// Telefonlar 9:16 yayını yanlardan kırpabiliyor; önemli her şey SOL..SAG arasında kalır.
const SOL = 112, SAG = 968;
const PIST_UST = 470, PIST_BOY = 1000, BAS = 415, BITIS = 915;
const YAZI = "Yaris, 'Segoe UI Emoji', sans-serif";
const DON = [
  { acik: "#b8733f", ana: "#8a4a22", koyu: "#56290f", yele: "#24120a" },
  { acik: "#f7f3ea", ana: "#d9d2c3", koyu: "#a39a88", yele: "#f3ead6" },
  { acik: "#4d4650", ana: "#2b262e", koyu: "#17141a", yele: "#0c0a0e" },
  { acik: "#e9b765", ana: "#c98e3a", koyu: "#8d5c1d", yele: "#fbeecb" },
  { acik: "#9aa3ad", ana: "#6f7984", koyu: "#474f58", yele: "#dfe4e8" },
];
const EYER = ["#e63946", "#1d9bf0", "#ffb703", "#8338ec", "#06b48a", "#fb5607", "#ff4d9d", "#3a5bff", "#7cb518", "#00bcd4"];

const tuval = document.getElementById("c"), c = tuval.getContext("2d", { alpha: false });
let olcek = 1, arka = null, atlar = [], v = null, test = false;
const poz = new Map(), hiz = new Map(), faz = new Map(), yukari = [], toz = [], konfeti = [], resim = new Map();
let kazanmaAn = 0, araBitis = 0, sor = null;

const kisalt = (m, n) => { const a = [...String(m)]; return a.length > n ? a.slice(0, n - 1).join("") + "…" : a.join(""); };
function img(url) {
  if (!url) return null;
  if (!resim.has(url)) { const i = new Image(); i.src = url; resim.set(url, i); }
  const i = resim.get(url);
  return i.complete && i.naturalWidth ? i : null;
}
function yaz(m, x, y, boy, renk = "#fff", { hiza = "left", kalin = 800, kontur = 0, enCok } = {}) {
  c.font = `${kalin} ${boy}px ${YAZI}`; c.textAlign = hiza; c.textBaseline = "middle";
  if (kontur) { c.lineJoin = "round"; c.lineWidth = kontur; c.strokeStyle = "#04140dcc"; c.strokeText(m, x, y, enCok); }
  c.fillStyle = renk; c.fillText(m, x, y, enCok);
}
function kutu(x, y, w, h, r, dolgu, cizgi, kal = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (dolgu) { c.fillStyle = dolgu; c.fill(); }
  if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kal; c.stroke(); }
}
function bayrak(kod, x, y, w) {
  const h = w * 0.75, i = img(`/bayrak/${kod}.svg`);
  c.save(); c.beginPath(); c.roundRect(x, y - h / 2, w, h, 5); c.clip();
  if (i) c.drawImage(i, x, y - h / 2, w, h); else { c.fillStyle = "#567"; c.fillRect(x, y - h / 2, w, h); }
  c.restore();
  c.beginPath(); c.roundRect(x, y - h / 2, w, h, 5); c.strokeStyle = "#ffffffd0"; c.lineWidth = 2.5; c.stroke();
}

const seritBoy = () => PIST_BOY / v.seritler.length;
const seritY = (i) => PIST_UST + seritBoy() * (i + 0.5);

/** Değişmeyen her şey tek resme çizilir: gökyüzü, tribün, çim, bitiş çizgisi, ülke adları. */
function arkaCiz() {
  arka = document.createElement("canvas"); arka.width = tuval.width; arka.height = tuval.height;
  const asil = c, a = arka.getContext("2d");
  a.scale(olcek, olcek);
  const gok = a.createLinearGradient(0, 0, 0, PIST_UST);
  gok.addColorStop(0, "#0d2b4e"); gok.addColorStop(0.6, "#e07a4b"); gok.addColorStop(1, "#ffd08a");
  a.fillStyle = gok; a.fillRect(0, 0, G, PIST_UST);
  a.fillStyle = "#fff3c4"; a.beginPath(); a.arc(800, 250, 60, 0, 7); a.fill();
  let t = 7; const rast = () => (t = (t * 16807) % 2147483647) / 2147483647;
  a.fillStyle = "#1b2a3a"; a.fillRect(0, 300, G, 170);
  for (let s = 0; s < 8; s++) for (let x = 0; x < G; x += 15) {
    a.fillStyle = ["#f4d35e", "#ee964b", "#f95738", "#8ecae6", "#e9ecef", "#52796f"][Math.floor(rast() * 6)];
    a.globalAlpha = 0.55; a.beginPath(); a.arc(x + rast() * 6, 312 + s * 20, 6, 0, 7); a.fill();
  }
  a.globalAlpha = 1;
  const n = v.seritler.length, h = seritBoy();
  v.seritler.forEach((s, i) => {
    const y = PIST_UST + i * h;
    a.fillStyle = i % 2 ? "#2c7a45" : "#256a3b"; a.fillRect(0, y, G, h);
    for (let k = 0; k < 90; k++) { a.fillStyle = rast() < 0.5 ? "#ffffff0c" : "#00000014"; a.fillRect(rast() * G, y + rast() * h, 14, 3); }
    a.font = `800 ${Math.min(h * 0.7, 74)}px ${YAZI}`; a.textBaseline = "middle"; a.textAlign = "center"; a.fillStyle = "#ffffff1f";
    a.fillText(s.ad.toLocaleUpperCase("tr"), 640, y + h / 2 + 3, 480);
    a.fillStyle = "#ffffff55"; a.fillRect(0, y + h - 1.5, G, 3);
  });
  const kare = 20;
  for (let y = 0; y < PIST_BOY / kare; y++) for (let x = 0; x < 2; x++) { a.fillStyle = (x + y) % 2 ? "#fff" : "#111"; a.fillRect(BITIS + x * kare, PIST_UST + y * kare, kare, kare); }
  for (const y of [PIST_UST - 14, PIST_UST + n * h]) {
    a.fillStyle = "#f7f7f2"; a.fillRect(0, y, G, 14); a.fillStyle = "#0003"; a.fillRect(0, y + 10, G, 4);
  }
  const alt = a.createLinearGradient(0, PIST_UST + PIST_BOY, 0, Y);
  alt.addColorStop(0, "#1c5230"); alt.addColorStop(1, "#07160e");
  a.fillStyle = alt; a.fillRect(0, PIST_UST + PIST_BOY + 14, G, Y);
  void asil;
}

function boyutla() {
  const kutu = tuval.getBoundingClientRect();
  tuval.width = Math.min(1080, Math.max(360, Math.round(kutu.width * devicePixelRatio)));
  tuval.height = Math.round(tuval.width * 16 / 9);
  olcek = tuval.width / G;
  hazirla();
}
function hazirla() {
  if (!v) return;
  arkaCiz();
  atlar = v.seritler.map((_, i) => atKareleri({ ...DON[i % DON.length], eyer: EYER[i % EYER.length] }, atOlcek() * olcek));
}
const atOlcek = () => Math.min(seritBoy() / 108, 1.15);

const hedefX = (puan) => BAS + (BITIS - BAS) * Math.min(1, puan / v.mesafe);

function durumAl(yeni) {
  const imza = (d) => d && d.seritler.map((s) => s.ulke).join();
  const degisti = imza(yeni) !== imza(v);
  const bitti = yeni.durum === "ara" && v?.durum !== "ara";
  v = yeni;
  for (const s of v.seritler) {
    if (!poz.has(s.ulke)) { poz.set(s.ulke, hedefX(s.puan)); faz.set(s.ulke, Math.random()); hiz.set(s.ulke, 0); }
    img(`/bayrak/${s.ulke}.svg`); img(s.gorsel);
  }
  if (degisti) hazirla();
  araBitis = performance.now() + v.araKalanMs;
  if (bitti) {
    kazanmaAn = performance.now() + 900; // önce at çizgiyi geçsin
    konfeti.length = 0;
    for (let i = 0; i < 90; i++) konfeti.push({ x: Math.random() * G, y: -Math.random() * 1200, d: Math.random() * 7, h: 260 + Math.random() * 260, r: EYER[i % 10] });
  }
}

function destekAl(d) {
  const i = v.seritler.findIndex((s) => s.ulke === d.ulke);
  if (i < 0) return;
  v.seritler[i].puan = d.puan; v.destekciler = d.destekciler;
  hiz.set(d.ulke, Math.min(1, (hiz.get(d.ulke) ?? 0) + (d.tur === "hediye" ? 1 : 0.35)));
  yukari.push({ i, m: `${kisalt(d.ad, 14)} +${+d.eklenen.toFixed(1)}`, t: performance.now(), buyuk: d.tur === "hediye" });
  if (yukari.length > 12) yukari.shift();
}

const kaynak = new EventSource("/olaylar");
kaynak.onmessage = (e) => {
  const o = JSON.parse(e.data);
  if ("test" in o) test = o.test;
  if (o.tip === "durum") durumAl(o.veri);
  else if (o.tip === "destek" && v) destekAl(o.veri);
  else if (o.tip === "ulkeSor") sor = { m: `${kisalt(o.veri.ad, 16)}, ülkeni yoruma yaz, hediyen atına gitsin!`, t: performance.now() };
};

function hediyeRozet(s, x, y, r, t) {
  const n = 1 + 0.05 * Math.sin(t / 350 + y);
  c.save(); c.translate(x, y); c.scale(n, n);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = "#fffaf0"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#ffc93c"; c.stroke();
  const i = img(s.gorsel);
  if (i) c.drawImage(i, -r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
  else {
    const e = { rose: "🌹", "gül": "🌹", "finger heart": "🫰", "ice cream cone": "🍦", "thumbs up": "👍", "cake slice": "🍰", "heart me": "💖" }[s.hediye.toLowerCase()];
    if (e) { c.font = `${r * 1.15}px 'Segoe UI Emoji','Noto Color Emoji',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(e, 0, 3); }
    else {
      // Görsel yoksa ad iki satıra bölünür, izleyici hangi hediye olduğunu okuyabilsin
      const k = (s.hediye || "?").split(" "), b = Math.ceil(k.length / 2);
      const l = k.length > 1 ? [k.slice(0, b).join(" "), k.slice(b).join(" ")] : k;
      l.forEach((m, j) => yaz(m, 0, (j - (l.length - 1) / 2) * r * 0.62 + 1, r * (l.length > 1 ? 0.6 : 0.72), "#7a1f3d", { hiza: "center", enCok: r * 1.7 }));
    }
  }
  c.restore();
}

function podyum() {
  const l = v.seritler.filter((s) => s.galibiyet > 0).sort((a, b) => b.galibiyet - a.galibiyet).slice(0, 3);
  const w = 276, bos = 14, y = 362;
  ["#ffc93c", "#d5dde3", "#e08d4f"].forEach((r, i) => {
    const x = SOL + i * (w + bos), s = l[i];
    kutu(x, y, w, 80, 16, "#0b1f2eee", r, 4);
    c.beginPath(); c.arc(x + 42, y + 40, 26, 0, 7); c.fillStyle = r; c.fill();
    yaz(String(i + 1), x + 42, y + 42, 38, "#1a1a1a", { hiza: "center" });
    if (!s) return yaz("BOŞ", x + 92, y + 42, 34, "#ffffff66");
    bayrak(s.ulke, x + 82, y + 40, 62);
    yaz(String(s.galibiyet), x + 162, y + 42, 50, "#fff");
    const gen = c.measureText(String(s.galibiyet)).width;
    yaz("galibiyet", x + 170 + gen, y + 48, 24, "#ffffffb0", { kalin: 600, enCok: w - 182 - gen });
  });
}

function altBolum(t) {
  const y = PIST_UST + PIST_BOY + 60;
  yaz("Ülkeni yoruma yaz, her hediyen ona gitsin", G / 2, y, 42, "#fff3c4", { hiza: "center", kontur: 6, enCok: SAG - SOL });
  yaz("EN ÇOK DESTEKLEYENLER", G / 2, y + 74, 32, "#ffc93c", { hiza: "center" });
  if (!v.destekciler.length) return yaz("İlk sen ol!", G / 2, y + 126, 38, `rgba(255,255,255,${0.65 + 0.35 * Math.sin(t / 400)})`, { hiza: "center" });
  v.destekciler.forEach((d, i) => {
    const s = y + 126 + i * 48;
    yaz(`${i + 1}. ${kisalt(d.ad, 20)}`, 300, s, 38, "#fff", { enCok: 360 });
    yaz(String(Math.round(d.puan)), 780, s, 38, "#ffc93c", { hiza: "right" });
  });
}

function kazananEkrani(t) {
  const k = v.kazanan, g = Math.min(1, (t - kazanmaAn) / 350);
  if (!k || g <= 0) return;
  c.fillStyle = `rgba(4,16,12,${0.6 * g})`; c.fillRect(0, PIST_UST, G, PIST_BOY);
  for (const p of konfeti) {
    const y = p.y + (t - kazanmaAn) / 1000 * p.h;
    if (y < -20 || y > Y) continue;
    c.save(); c.translate(p.x + 30 * Math.sin(t / 500 + p.d), y); c.rotate(t / 300 + p.d); c.fillStyle = p.r; c.fillRect(-9, -5, 18, 10); c.restore();
  }
  c.save(); c.translate(G / 2, 860); const b = 0.7 + 0.3 * (1 - (1 - g) ** 3); c.scale(b, b);
  kutu(-400, -270, 800, 540, 36, "#0b1f2ef5", "#ffc93c", 8);
  bayrak(k.ulke, -110, -145, 220);
  yaz(k.ad.toLocaleUpperCase("tr"), 0, 10, 104, "#fff", { hiza: "center", enCok: 720 });
  yaz("YARIŞI KAZANDI", 0, 92, 54, "#ffc93c", { hiza: "center" });
  if (k.yildiz) yaz(`En çok destekleyen: ${kisalt(k.yildiz.ad, 18)}`, 0, 158, 40, "#ffffffd0", { hiza: "center", kalin: 600, enCok: 720 });
  yaz(`Yeni yarış ${Math.max(0, Math.ceil((araBitis - t) / 1000))} saniye sonra`, 0, 218, 38, "#9be7b4", { hiza: "center", kalin: 600 });
  c.restore();
}

let onceki = 0;
function ciz(t) {
  requestAnimationFrame(ciz);
  if (!v || !arka || t - onceki < 30) return; // yaklaşık 30 kare/sn yeter
  const dt = Math.min(0.1, (t - onceki) / 1000); onceki = t;
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(arka, 0, 0); c.setTransform(olcek, 0, 0, olcek, 0, 0);

  const sorVar = sor && t - sor.t < 5000;
  yaz(sorVar ? sor.m : "HEDİYEYİ AT, ATINI KOŞTUR!", G / 2, 318, sorVar ? 42 : 54 + 2 * Math.sin(t / 400), sorVar ? "#fff" : "#fff3c4", { hiza: "center", kontur: 10, enCok: SAG - SOL });
  podyum();

  const lider = v.seritler.reduce((a, s) => (s.puan > a.puan ? s : a), { puan: 0 });
  const o = atOlcek(), w = AT_G * o, h = AT_Y * o;
  v.seritler.forEach((s, i) => {
    const y = seritY(i), hz = hiz.get(s.ulke);
    if (hz > 0.05) {
      const p = c.createLinearGradient(0, 0, BITIS, 0); p.addColorStop(0, "#fff0"); p.addColorStop(1, `rgba(255,224,130,${0.34 * hz})`);
      c.fillStyle = p; c.fillRect(0, y - seritBoy() / 2, BITIS, seritBoy() - 3);
    }
    hediyeRozet(s, SOL + 38, y, Math.min(38, seritBoy() * 0.38), t);

    const x0 = poz.get(s.ulke), hedef = hedefX(s.puan);
    const x1 = x0 + (hedef - x0) * (1 - Math.exp(-dt * 3.2));
    poz.set(s.ulke, x1);
    faz.set(s.ulke, (faz.get(s.ulke) + dt * (1.25 + 1.6 * hz)) % 1);
    hiz.set(s.ulke, Math.max(0, hz - dt * 0.45));
    // Burun x1'de; küçük salınım yalnızca görüntü, puanı değiştirmez.
    const burun = x1 + (s.puan < v.mesafe ? 5 * Math.sin(t / 700 + i * 1.7) - 5 : 0), sol = burun - 160 * o;

    c.fillStyle = "#0004"; c.beginPath(); c.ellipse(sol + 86 * o, y + h * 0.4, 62 * o, 7 * o, 0, 0, 7); c.fill();
    if (Math.random() < dt * (5 + 30 * hz)) toz.push({ x: sol + 40 * o, y: y + h * 0.38, t, b: 5 + Math.random() * 8 * (1 + hz) });
    if (hz > 0.1) {
      c.lineCap = "round";
      for (let k = 0; k < 5; k++) {
        const u = (t / 260 + k * 0.37) % 1;
        c.strokeStyle = `rgba(255,236,170,${hz * (1 - u)})`; c.lineWidth = 4;
        const yy = y - 30 * o + k * 15 * o; c.beginPath(); c.moveTo(sol + 10 - u * 90, yy); c.lineTo(sol + 40 - u * 90, yy); c.stroke();
      }
    }
    c.drawImage(atlar[i][Math.floor(faz.get(s.ulke) * KARE) % KARE], sol, y - h / 2 - 2, w, h);
    bayrak(s.ulke, sol - 50 * o, y - 4, 56 * o);
    if (s.ulke === lider.ulke) {
      const kx = sol + 128 * o, ky = y - h * 0.44 + 2 * Math.sin(t / 200);
      c.fillStyle = "#ffc93c"; c.strokeStyle = "#7a4b00"; c.lineWidth = 2; c.beginPath();
      [[-17, 9], [-20, -9], [-8, 0], [0, -14], [8, 0], [20, -9], [17, 9]].forEach(([a, b], k) => c[k ? "lineTo" : "moveTo"](kx + a, ky + b));
      c.closePath(); c.fill(); c.stroke();
    }
  });

  for (let k = toz.length - 1; k >= 0; k--) {
    const p = toz[k], u = (t - p.t) / 600;
    if (u >= 1) { toz.splice(k, 1); continue; }
    c.fillStyle = `rgba(222,205,160,${0.5 * (1 - u)})`; c.beginPath(); c.arc(p.x - 55 * u, p.y - 12 * u, p.b * (0.6 + u), 0, 7); c.fill();
  }
  for (let k = yukari.length - 1; k >= 0; k--) {
    const p = yukari[k], u = (t - p.t) / 2200, s = v.seritler[p.i];
    if (u >= 1 || !s) { yukari.splice(k, 1); continue; }
    c.globalAlpha = Math.min(1, (1 - u) * 2.5);
    yaz(p.m, Math.max(330, Math.min(800, poz.get(s.ulke) - 70)), seritY(p.i) - 26 - 34 * u, p.buyuk ? 42 : 30, p.buyuk ? "#ffe27a" : "#fff", { hiza: "center", kontur: 8 });
    c.globalAlpha = 1;
  }
  altBolum(t);
  if (v.durum === "ara") kazananEkrani(t);
  if (test) yaz("TEST", SAG, 1890, 30, "#ff7b7b", { hiza: "right" });
}

// Müzik: tek tık başlatır/durdurur, çift tık tam ekran.
let calar = null, tik = 0;
async function muzik() {
  if (calar) return void (calar.paused ? calar.play() : calar.pause());
  const l = await (await fetch("/api/muzik")).json();
  if (!l.length) return;
  let i = Math.floor(Math.random() * l.length);
  calar = new Audio(); calar.volume = 0.4;
  const cal = () => { calar.src = `/muzik/${encodeURIComponent(l[i++ % l.length])}`; void calar.play(); };
  calar.onended = cal; cal();
}
addEventListener("click", () => { clearTimeout(tik); tik = setTimeout(muzik, 260); });
addEventListener("dblclick", () => { clearTimeout(tik); void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); });

await Promise.all(["600", "800"].flatMap((k) => ["Aa", "ığşİ"].map((m) => document.fonts.load(`${k} 40px Yaris`, m))));
addEventListener("resize", boyutla);
boyutla();
requestAnimationFrame(ciz);
