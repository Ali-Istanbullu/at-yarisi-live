/** Atı kodla çizer. Koşu 12 karede bir kez hazırlanır; ekran kartı olmayan PC'yi yormaz. */
export const KARE = 12;
export const AT_G = 190, AT_Y = 130;

function bacak(c, x, y, ust, diz, renk, kalin) {
  const U = 23, A = 25;
  const kx = x + Math.sin(ust) * U, ky = y + Math.cos(ust) * U;
  const a = ust + diz, fx = kx + Math.sin(a) * A, fy = ky + Math.cos(a) * A;
  c.strokeStyle = c.fillStyle = renk;
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = kalin; c.beginPath(); c.moveTo(x, y); c.lineTo((x + kx) / 2, (y + ky) / 2); c.stroke();
  c.lineWidth = kalin * 0.62; c.beginPath(); c.moveTo((x + kx) / 2, (y + ky) / 2); c.lineTo(kx, ky); c.stroke();
  c.lineWidth = kalin * 0.42; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
  c.save(); c.translate(fx, fy); c.rotate(-a * 0.7);
  c.fillStyle = "#14100e"; c.beginPath(); c.moveTo(-3, -2); c.lineTo(3, -2); c.lineTo(6, 5); c.lineTo(-3, 5); c.fill();
  c.restore();
}

/** p: 0..1 koşu evresi */
function atCiz(c, p, r) {
  const T = Math.PI * 2, s = (f) => Math.sin(T * (p + f)), k = (f) => Math.max(0, Math.cos(T * (p + f)));
  c.save();
  c.translate(84, 66 - 4 * s(0.1));
  c.rotate(0.05 * s(0.3));

  // Uzak bacaklar koyu
  bacak(c, -26, 8, 0.85 * s(0.1) , -0.25 - 1.15 * k(0.1), r.koyu, 15);
  bacak(c, 25, 9, 0.85 * s(0.62), -0.1 - 1.35 * k(0.62), r.koyu, 12);

  // Kuyruk
  const d = 5 * s(0.2);
  c.fillStyle = r.yele;
  c.beginPath(); c.moveTo(-36, -10);
  c.bezierCurveTo(-52, -22 + d, -66, -10 - d, -80, -14 + d);
  c.bezierCurveTo(-70, -4 + d, -60, 6 - d, -36, 0); c.fill();

  // Gövde, boyun, baş tek parça
  const g = c.createLinearGradient(0, -45, 0, 22);
  g.addColorStop(0, r.acik); g.addColorStop(0.55, r.ana); g.addColorStop(1, r.koyu);
  c.fillStyle = g;
  const b = 3 * s(0.45);
  c.beginPath();
  c.moveTo(-37, -8);
  c.bezierCurveTo(-34, -21, -16, -20, -4, -15);
  c.bezierCurveTo(8, -13, 16, -17, 24, -25);
  c.bezierCurveTo(31, -33, 38, -42 + b, 46, -47 + b);
  c.lineTo(48, -54 + b); c.lineTo(53, -47 + b);
  c.bezierCurveTo(60, -44 + b, 68, -36 + b, 74, -30 + b);
  c.bezierCurveTo(76, -25 + b, 71, -22 + b, 67, -24 + b);
  c.bezierCurveTo(60, -28 + b, 55, -30 + b, 51, -30 + b);
  c.bezierCurveTo(46, -22 + b, 41, -10, 36, 0);
  c.bezierCurveTo(33, 13, 22, 16, 12, 14);
  c.bezierCurveTo(0, 13, -8, 10, -17, 12);
  c.bezierCurveTo(-31, 16, -40, 6, -37, -8);
  c.fill();

  // Yele
  c.fillStyle = r.yele;
  c.beginPath(); c.moveTo(49, -50 + b);
  c.bezierCurveTo(36, -52 + b - d * 0.6, 26, -40, 12, -30 + d);
  c.bezierCurveTo(20, -27, 20, -22, 17, -18);
  c.bezierCurveTo(30, -25, 38, -38 + b, 49, -46 + b); c.fill();

  // Yakın bacaklar
  bacak(c, -27, 6, 0.9 * s(0), -0.25 - 1.15 * k(0), r.ana, 18);
  bacak(c, 26, 8, 0.9 * s(0.5), -0.1 - 1.35 * k(0.5), r.ana, 14);

  // Göz, burun, dizgin
  c.fillStyle = "#14100e";
  c.beginPath(); c.arc(56, -41 + b, 1.9, 0, T); c.fill();
  c.beginPath(); c.arc(71, -28 + b, 1.2, 0, T); c.fill();
  c.strokeStyle = r.eyer; c.lineWidth = 2; c.lineCap = "round";
  c.beginPath(); c.moveTo(63, -40 + b); c.lineTo(60, -28 + b); c.moveTo(61.5, -34 + b); c.quadraticCurveTo(38, -14 + b, 8, -14); c.stroke();

  // Eyer örtüsü
  c.fillStyle = r.eyer;
  c.beginPath(); c.moveTo(-12, -18); c.lineTo(8, -15); c.lineTo(9, 3); c.quadraticCurveTo(-2, 7, -13, 3); c.fill();
  c.strokeStyle = "#ffffffcc"; c.lineWidth = 1.5; c.stroke();
  c.restore();
}

export function atKareleri(r, olcek) {
  return Array.from({ length: KARE }, (_, i) => {
    const t = document.createElement("canvas");
    t.width = Math.ceil(AT_G * olcek); t.height = Math.ceil(AT_Y * olcek);
    const c = t.getContext("2d");
    c.scale(olcek, olcek);
    // İnce açık kontur: koyu at da çimde seçilsin
    c.shadowColor = "#fff8e0"; c.shadowBlur = 5 * olcek;
    const ic = document.createElement("canvas");
    ic.width = t.width; ic.height = t.height;
    const cc = ic.getContext("2d");
    cc.scale(olcek, olcek);
    atCiz(cc, i / KARE, r);
    c.drawImage(ic, 0, 0, AT_G, AT_Y);
    return t;
  });
}
