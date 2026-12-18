// 7% Club trading lesson, 24 Dec 2026 (pending owner's yes): Jesse Livermore's pivotal points.
// Jesse Livermore, How to Trade in Stocks (1940): wait for the pivotal point; a break past an old high marks the line of least
// resistance; if price falls back, he took it as being wrong and got out. About $100 million in the 1929 crash (Wikipedia).
// "The big money was made by the sitting" is from Reminiscences of a Stock Operator (1923). Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Jesse Livermore, How to Trade in Stocks (1940); Reminiscences of a Stock Operator (1923). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const BASE = [108, 112, 116, 119.4, 116.5, 113, 115, 117.6, 115.8, 118.6, 117, 119.1];
const UP = C.mk([...BASE, 123.4, 126, 124.8, 129, 132.6, 135], 61);
const DN = C.mk([...BASE, 122.6, 119, 115.8, 113.4], 61);
const N = 18, PV = 120;
const B = { x0: 60, x1: 1020, top: 500, bot: 1300, min: 104, max: 138 };
const PY = C.Y(PV, B);
const pivot = (ctx, k, c = YEL, lab = true) => { C.level(ctx, PY, B.x0, B.x1, { c, w: 7, prog: k }); if (k > 0.9 && lab) label(ctx, 'PIVOTAL POINT', 190, PY - 30, c, { size: 40 }); };
const hourglass = (ctx, x, y, s, f, seed) => { // sand runs from top to bottom as f goes 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillPoly(ctx, [[-60, -100 + 100 * f], [60, -100 + 100 * f], [0, 0]], '#e8c46a', seed, 0.2);
  fillPoly(ctx, [[-60 * f, 100 - 100 * f], [60 * f, 100 - 100 * f], [60, 100], [-60, 100]].map(([a, b]) => [a + (b > 99 ? 0 : 0), b]), '#e8c46a', seed + 1, 0.2);
  strokePath(ctx, [[-70, -110], [70, -110], [0, 0], [70, 110], [-70, 110], [0, 0], [-70, -110]], { w: 8, c: SLATE, seed: seed + 2 });
  ctx.restore(); };

function s0(ctx, t) { // 1929 ke crash mein, ek aadmi ne, lagbhag 10 crore dollar kamaye. Jesse Livermore.
  const crash = [[0, 134], [2, 136], [4, 131], [5, 133], [7, 122], [8, 125], [10, 112], [12, 108], [14, 110], [17, 105]];
  C.path(ctx, crash, { ...B, top: 560, bot: 1000 }, N, { prog: clamp((t - S(0)) / 1.2), w: 10, c: RED });
  stamp(ctx, '1929 CRASH', 540, 330, S(0) + 0.1, t, { size: 110, c: RED, rot: -0.04 });
  const tk = at(0, 'kamaye'); const u = ss(clamp((t - tk + 0.6) / 1.1));
  if (t > tk - 0.6) { text(ctx, '$' + Math.round(lerp(0, 100000000, u)).toLocaleString('en-US'), 540, 1150, { size: 104, c: GRN }); label(ctx, '= LAGBHAG 10 CRORE DOLLAR', 540, 1240, DIM, { size: 44, alpha: ramp(t, tk, 0.3) }); }
  man(ctx, t, 860, 1470, t > tk ? 'smug' : 'calm', [[-130, -150], [40, 10]], 5, 0.5);
  w(ctx, 'JESSE LIVERMORE', 540, 460, at(0, 'jesse'), t, { size: 76, c: NAVY, dur: 0.45 });
}
function s1(ctx, t) { // Unka sabse bada niyam tha, trade mein jaldi mat ghuso. Pivotal point ka intezaar karo.
  const tj = at(1, 'jaldi'), tp = at(1, 'pivotal');
  w(ctx, 'SABSE BADA NIYAM', 540, 300, S(1), t, { size: 76, c: NAVY, dur: 0.45 });
  if (t <= tj - 0.1) man(ctx, t, 140, 1150, 'calm', [[-40, 20], [40, 20]], 11, 0.55);
  if (t > tj - 0.1) { const k = pop(t, tj, 0.35); scaleIn(ctx, k, 540, 560, () => { box(ctx, -360, -80, 720, 160, { fill: '#fdeceb', c: RED, lw: 7, seed: 10 }); text(ctx, 'JALDI MAT GHUSO', 0, 26, { size: 70, c: RED }); });
    const f = ss(clamp((t - tj) / 0.6)); man(ctx, t, lerp(140, 330, f), 1150, t > tp ? 'calm' : 'shock', t > tp ? [[-40, 20], [40, 20]] : [[140, -60], [100, -80]], 11, 0.55, { lean: t > tp ? 0 : 12 });
  }
  if (t > tp - 0.1) { hourglass(ctx, 760, 1010, 1.1, clamp((t - tp) / 2.2), 20); label(ctx, 'INTEZAAR', 760, 1220, YEL, { size: 56, alpha: ramp(t, tp, 0.3) }); }
}
function s2(ctx, t) { // Pivotal point, woh level hai, jahan keemat saaf bata deti hai, ki use kis taraf jaana hai.
  C.draw(ctx, UP, B, { n: 4 + clamp((t - S(2)) / 2.2) * 8, N });
  pivot(ctx, clamp((t - S(2) - 0.2) / 0.6));
  const tt = at(2, 'taraf'); if (t > tt - 0.2) { const k = ss(clamp((t - tt + 0.2) / 0.6)), x = C.X(12.5, B, N);
    strokePath(ctx, [[x, PY], [x + 120 * k, PY - 220 * k]], { w: 10, c: GRN, seed: 30 }); strokePath(ctx, [[x, PY], [x + 120 * k, PY + 220 * k]], { w: 10, c: RED, seed: 31 });
    stamp(ctx, '?', x + 240, PY, tt + 0.3, t, { size: 160, c: NAVY }); }
  w(ctx, 'KIS TARAF?', 540, 320, at(2, 'saaf'), t, { size: 90, c: NAVY, dur: 0.4 });
}
function s3(ctx, t) { // Jaise pichhla ooncha level. Keemat use paar kare, to wahi, sabse kam rukaawat ki disha hai.
  const tpk = at(3, 'paar'), tr = at(3, 'rukaawat');
  const n = t < tpk ? 12 : 12 + clamp((t - tpk) / 1.4) * 6; C.draw(ctx, UP, B, { n, N }); pivot(ctx, 1, YEL, false);
  const hx = C.X(3, B, N), hy = C.Y(UP[3].h, B); if (t > S(3) + 0.1) { const k = pop(t, S(3) + 0.1, 0.4); ctx.save(); ctx.strokeStyle = BLUE; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(hx, hy, 60 * k, 0, 6.3); ctx.stroke(); ctx.restore(); label(ctx, 'PICHHLA HIGH', hx + 40, hy - 90, BLUE, { size: 40, alpha: k }); }
  if (t > tpk + 0.6) stamp(ctx, 'PAAR!', C.X(13, B, N), C.Y(133, B) - 40, tpk + 0.6, t, { size: 90, c: GRN, rot: -0.05 });
  w(ctx, 'SABSE KAM RUKAAWAT', 540, 320, tr, t, { size: 74, c: GRN, dur: 0.5 });
}
function s4(ctx, t) { // Aur paar karke wapas neeche aa jaaye, to Livermore maan lete the ki woh galat hain, aur turant bahar.
  const tw = at(4, 'wapas'), tg = at(4, 'galat'), tb = at(4, 'bahar');
  const n = 12 + clamp((t - S(4)) / Math.max(0.8, tw - S(4) + 0.8)) * 4; C.draw(ctx, DN, B, { n, N }); pivot(ctx, 1);
  label(ctx, 'AGAR...', 200, 330, DIM, { size: 60 });
  if (t > tw) label(ctx, 'WAPAS NEECHE', C.X(14, B, N) + 40, C.Y(112, B) + 40, RED, { size: 44, alpha: ramp(t, tw, 0.3) });
  stamp(ctx, 'MAIN GALAT', 620, 360, tg, t, { size: 96, c: RED, rot: -0.04 });
  if (t > tb - 0.2) { const f = ss(clamp((t - tb) / 1)); man(ctx, t, lerp(560, 1160, f), 1470, 'calm', [[-40, 20], [40, 20]], 40, 0.55, { lean: 10, legs: Math.floor(t * 6) % 2 ? [[-30, 10], [30, -10]] : [[-10, -10], [20, 10]] }); label(ctx, 'TURANT BAHAR', 340, 1440, RED, { size: 54, alpha: ramp(t, tb, 0.3) }); }
}
function s5(ctx, t) { // Unke shabdon mein, bada paisa, sochne se nahi, baithe rehne se bana.
  const ts = at(5, 'sochne'), tb = at(5, 'baithe');
  const rise = [[0, 108], [3, 112], [5, 110], [8, 118], [10, 116], [13, 126], [15, 124], [17, 134]];
  C.path(ctx, rise, { ...B, top: 620, bot: 1080 }, N, { prog: clamp((t - S(5)) / 3), w: 10, c: GRN });
  if (t > ts) { label(ctx, 'SOCHNE SE', 300, 360, DIM, { size: 66, alpha: ramp(t, ts, 0.3) }); if (t > ts + 0.5) strokePath(ctx, [[130, 350], [470, 340]], { w: 9, c: RED, seed: 50, prog: clamp((t - ts - 0.5) / 0.3) }); }
  if (t > tb - 0.1) { stamp(ctx, 'BAITHE REHNE SE', 600, 470, tb, t, { size: 78, c: GRN });
    box(ctx, 380, 1340, 200, 20, { fill: '#8a5a2b', c: SLATE, lw: 5, seed: 51 }); strokePath(ctx, [[400, 1360], [400, 1460]], { w: 8, c: SLATE, seed: 52 }); strokePath(ctx, [[560, 1360], [560, 1460]], { w: 8, c: SLATE, seed: 53 });
    man(ctx, t, 480, 1350, 'smug', [[-50, 20], [50, 20]], 54, 0.55, { legs: [[60, 0], [70, 10]] }); }
  else man(ctx, t, 480, 1460, 'tired', [[60, -150], [-40, 10]], 55, 0.55);
  label(ctx, 'BADA PAISA', 540, 1250, NAVY, { size: 54, alpha: ramp(t, at(5, 'bada'), 0.3) });
}
function s6(ctx, t) { // Aap trade mein, intezaar kar paate ho? Comment karo.
  w(ctx, 'INTEZAAR KAR PAATE HO?', 540, 320, S(6), t, { size: 66, c: NAVY, dur: 0.45 });
  hourglass(ctx, 540, 700, 1.4, clamp((t - S(6)) / 2.4), 60);
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1460, 'grin', [[-150, -160], [20, 10]], 85, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
