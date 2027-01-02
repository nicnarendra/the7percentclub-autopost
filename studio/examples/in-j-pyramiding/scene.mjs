// 7% Club Short (13 Jan 2027): pyramiding, Jesse Livermore's rule of adding only to a winning trade. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Idea: Jesse Livermore (Reminiscences of a Stock Operator; How to Trade in Stocks). Illustrative chart. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble, fillPoly, coinStack, sweat, marks } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
const Z = [[0, 100], [1, 106], [2, 103], [3, 110], [4, 107], [5, 114], [6, 111], [7, 118], [8, 116], [9, 121]];
const B = { x0: 90, x1: 680, top: 600, bot: 1250, min: 97, max: 123 }, N = 10;
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const chart = (ctx, n, prog = 1, c = GRN) => J.zig(ctx, Z.slice(0, n), B, N, prog, { c, w: 9 });
// one pyramid block: qty label, width by qty; x = centre, y = bottom
function blk(ctx, q, x, y, k, col = GRN, seed = 700, rot = 0) { if (k <= 0) return; const wd = 60 + q * 2.2, h = 90; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  box(ctx, -wd / 2, -h, wd, h, { fill: col === GRN ? '#cfe8c9' : '#f6c9c2', c: col, lw: 5, seed }); text(ctx, String(q), 0, -h / 2 + 18, { size: 46, c: col }); ctx.restore(); }
const PX = 860, PY = 1250;
function stack(ctx, t, ks, list = [100, 50, 25], col = GRN, rot = 0) { let y = PY; list.forEach((q, i) => { blk(ctx, q, PX + Math.sin(rot) * (PY - y), y, ks[i] ?? 1, col, 710 + i, rot); y -= 90; }); }
// simple racehorse; x,y = feet line centre; dir 1 right
function horse(ctx, t, x, y, s, col, num, seed, run = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const g = Math.sin(t * 12) * 30 * run;
  [[-70, g], [-40, -g], [60, -g], [90, g]].forEach(([lx, a], i) => strokePath(ctx, [[lx, -120], [lx + Math.sin(a * 0.02) * 40, -40], [lx + Math.sin(a * 0.02) * 50, 0]], { w: 12, c: col, seed: seed + i }));
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(10, -150, 120, 55, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(100, -180); ctx.lineTo(150, -280); ctx.lineTo(200, -260); ctx.lineTo(140, -150); ctx.fill();
  ctx.beginPath(); ctx.ellipse(185, -262, 45, 24, 0.5, 0, 7); ctx.fill(); strokePath(ctx, [[-110, -160], [-160, -110 + g * 0.5]], { w: 10, c: col, seed: seed + 5 });
  box(ctx, -30, -190, 80, 70, { fill: '#fff', c: SLATE, lw: 3, seed: seed + 6 }); text(ctx, num, 10, -140, { size: 44, c: SLATE }); ctx.restore(); }

function s0(ctx, t) { // Ghaate waale share mein, aur khareedte ho? Bade trader iska ulta karte hain.
  const tk = at(0, 'khareedte'), tu = at(0, 'ulta');
  if (t < tu - 0.1) { const pts = [[0, 0.1], [0.25, 0.3], [0.4, 0.25], [0.6, 0.55], [0.75, 0.5], [1, 0.85]]; strokePath(ctx, pts.map(([a, b]) => [120 + a * 820, 620 + b * 600]), { w: 10, c: RED, seed: 11, prog: ramp(t, S(0), 1.4) });
    [[0.4, 0.25], [0.75, 0.5], [1, 0.85]].forEach(([a, b], i) => P.slip(ctx, 'BUY', 120 + a * 820, 540 + b * 600, RED, pop(t, tk - 0.3 + i * 0.25, 0.25) * 0.7, 12 + i));
    man(ctx, t, 200, 1460, 'worried', [[-20, -10], [110, 60 + wob(t, 10, 20)]], 15, 0.6, { lean: 6 }); }
  else { chart(ctx, 8, ramp(t, tu, 1)); P.whale(ctx, t, 860, 1470, 0.6, 'smug', [[-40, 30], [-100, -140]], 16); stamp(ctx, 'ULTA!', 540, 560, tu, t, { size: 110, c: GRN, rot: -0.06 }); }
  w(ctx, 'GHAATE MEIN AUR KHAREEDTE?', 540, 330, S(0), t, { size: 66, c: RED });
}
function s1(ctx, t) { // Wo jodte hain, munaafe waale trade mein. Ise kehte hain, pyramiding.
  const tm = at(1, 'munaafe'), tp = at(1, 'pyramiding');
  chart(ctx, 10, ramp(t, S(1), 1.2)); stack(ctx, t, [pop(t, S(1) + 0.3, 0.3), pop(t, tm, 0.3), pop(t, tm + 0.4, 0.3)]);
  if (t > tm) H.hit('coin', tm, 0.3);
  P.whale(ctx, t, 300, 1470, 0.55, 'grin', [[-40, 30], [100, 60]], 21);
  stamp(ctx, 'PYRAMIDING', 540, 340, tp, t, { size: 110, c: GRN }); if (t < tp) w(ctx, 'MUNAAFE MEIN JODO', 540, 330, S(1), t, { size: 90, c: GRN });
}
function s2(ctx, t) { // Jesse Livermore ka niyam tha. Pehla sauda munaafa dikhaaye, tabhi doosra.
  const tn = at(2, 'niyam'), tp = at(2, 'pehla'), td = at(2, 'doosra');
  box(ctx, 110, 560, 380, 480, { fill: '#efe6d2', c: '#8a6a4a', lw: 12, seed: 31 }); // portrait frame
  man(ctx, t, 300, 930, 'smug', [[-20, -10], [20, 10]], 32, 0.75, { c: NAVY }); box(ctx, 240, 658, 120, 30, { fill: SLATE, c: SLATE, lw: 3, seed: 33 }); box(ctx, 265, 618, 70, 44, { fill: SLATE, c: SLATE, lw: 3, seed: 34 });
  label(ctx, 'JESSE LIVERMORE', 300, 1100, NAVY, { size: 40 }); label(ctx, '(ILLUSTRATION)', 300, 1140, DIM, { size: 26, weight: 'normal' });
  if (t > tn) { P.paper(ctx, 770, 860, 420, 420, 'NIYAM', pop(t, tn, 0.35), 35, 0.04); }
  if (t > tp) { P.slip(ctx, '1', 690, 930, GRN, pop(t, tp, 0.3), 36); checkMark(ctx, 690, 1010, clamp((t - tp - 0.4) / 0.3), 1.4, 37); }
  if (t > td) { P.slip(ctx, '2', 850, 930, GRN, pop(t, td, 0.3), 38); P.arrow(ctx, 740, 930, 790, 930, GRN, 1, 8, 39); H.hit('pop', td, 0.3); }
  man(ctx, t, 760, 1470, 'neutral', [[-20, -10], [-90, -130]], 40, 0.5);
  w(ctx, 'LIVERMORE KA NIYAM', 540, 330, S(2), t, { size: 90, c: NAVY });
}
function s3(ctx, t) { // Maan lo, 100 share khareede. Bhaav upar gaya, aur naya higher low bana.
  const t1 = at(3, '100'), tu = at(3, 'upar'), th = at(3, 'higher');
  chart(ctx, 3, t < tu ? 0.02 : ramp(t, tu, 1.2)); J.dot(ctx, Z[0], B, N, GRN, pop(t, t1, 0.3), 16);
  stack(ctx, t, [pop(t, t1, 0.3), 0, 0]); if (t > t1) H.hit('click', t1, 0.3);
  if (t > th) { J.dot(ctx, Z[2], B, N, BLUE, pop(t, th, 0.3), 16); J.tag(ctx, 'HIGHER LOW', Z[2], B, N, BLUE, pop(t, th, 0.3), 70, 40); }
  J.runner(ctx, t, 200, 1470, 0.45, CH, 'grin', 41, t > tu ? 9 : 0);
  w(ctx, '100 SHARE', 540, 330, S(3), t, { size: 110, c: GRN });
}
function s4(ctx, t) { // Ab 50 aur jodo. Pehli baar se kam.
  const t5 = at(4, '50'), tk = at(4, 'kam');
  chart(ctx, 4, lerp(0.67, 1, ramp(t, S(4), 0.6))); J.dot(ctx, Z[2], B, N, BLUE, 1, 16); J.tag(ctx, '+50', Z[3], B, N, GRN, pop(t, t5, 0.3), -50, 44);
  stack(ctx, t, [1, pop(t, t5, 0.35), 0]); if (t > t5) H.hit('pop', t5, 0.3);
  if (t > tk) { text(ctx, '50 < 100', PX, 760, { size: 60, c: GRN, alpha: ramp(t, tk, 0.3) }); }
  man(ctx, t, 200, 1470, 'neutral', [[-20, -10], [100, 60]], 42, 0.5);
  w(ctx, '50 AUR JODO', 540, 330, S(4), t, { size: 110, c: GRN });
}
function s5(ctx, t) { // Phir agla higher low, to 25 aur. Neeche chauda, upar patla. Pyramid jaisa.
  const t2 = at(5, '25'), tc = at(5, 'chauda'), tp = at(5, 'pyramid');
  chart(ctx, 6, lerp(0.6, 1, ramp(t, S(5), 0.8))); J.dot(ctx, Z[4], B, N, BLUE, pop(t, S(5) + 0.3, 0.3), 16); J.tag(ctx, '+25', Z[5], B, N, GRN, pop(t, t2, 0.3), -50, 44);
  stack(ctx, t, [1, 1, pop(t, t2, 0.35)]);
  if (t > tp - 0.1) { strokePath(ctx, [[PX - 150, PY + 10], [PX, PY - 340], [PX + 150, PY + 10], [PX - 150, PY + 10]], { w: 7, c: YEL, seed: 51, prog: ramp(t, tp, 0.6) }); H.hit('pop', tp, 0.35); }
  if (t > tc) { label(ctx, 'CHAUDA', PX, PY + 60, SLATE, { size: 38 }); label(ctx, 'PATLA', PX, PY - 300, SLATE, { size: 38, alpha: ramp(t, tc + 0.5, 0.3) }); }
  w(ctx, 'PYRAMID JAISA', 540, 330, S(5), t, { size: 110, c: YEL });
}
function s6(ctx, t) { // Har baar, poore saude ka stop loss, naye higher low ke neeche khiskaao.
  const ts = at(6, 'stop'), tk = at(6, 'khiskaao');
  chart(ctx, 9); stack(ctx, t, [1, 1, 1]);
  const lvls = [[0, 99], [2, 102], [4, 106], [6, 110]]; const n = Math.min(3, Math.floor(clamp((t - ts) / Math.max(1, tk - ts + 0.6)) * 4));
  const [i0, p0] = lvls[n]; C.level(ctx, ys(p0), xs(i0), B.x1, { c: RED, w: 6 }); label(ctx, 'STOP', B.x1 - 50, ys(p0) + 46, RED, { size: 38 });
  for (let k = 0; k < n; k++) P.arrow(ctx, xs(lvls[k][0]) + 30, ys(lvls[k][1]), xs(lvls[k + 1][0]) - 10, ys(lvls[k + 1][1]) + 10, RED, 1, 6, 61 + k);
  J.pointer(ctx, t, 760, 1470, 0.45, CH, xs(lvls[n][0]), ys(lvls[n][1]), 'neutral', 65);
  w(ctx, 'STOP UPAR KHISKAO', 540, 330, S(6), t, { size: 90, c: RED });
}
function s7(ctx, t) { // Isse pehla munaafa, poore saude ki hifaazat karta hai.
  const th = at(7, 'hifaazat');
  chart(ctx, 9); C.level(ctx, ys(110), xs(6), B.x1, { c: RED, w: 5 }); stack(ctx, t, [1, 1, 1]);
  const k = pop(t, S(7) + 0.3, 0.4); scaleIn(ctx, k, PX, PY - 150, () => { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(0, -260); ctx.quadraticCurveTo(190, -230, 190, -60); ctx.quadraticCurveTo(170, 160, 0, 230); ctx.quadraticCurveTo(-170, 160, -190, -60); ctx.quadraticCurveTo(-190, -230, 0, -260); ctx.fill(); ctx.restore(); });
  label(ctx, 'PEHLA MUNAAFA', PX, 800, BLUE, { size: 40, alpha: ramp(t, S(7) + 0.5, 0.3) });
  if (t > th) { P.band(ctx, xs(0), xs(6), ys(110), ys(100), GRN, 0.18); label(ctx, 'LOCKED', xs(3), ys(104), GRN, { size: 44 }); H.hit('bell', th, 0.3); }
  P.whale(ctx, t, 300, 1470, 0.5, 'grin', [[-40, 30], [40, 30]], 71);
  w(ctx, 'HIFAAZAT', 540, 330, S(7), t, { size: 120, c: BLUE });
}
function s8(ctx, t) { // Badi galti, ulta pyramid. Har baar pehle se zyada jodna.
  const tu = at(8, 'ulta'), tz = at(8, 'zyada');
  chart(ctx, 6, 1, CH);
  const rot = t > tz ? wob(t, 5, 0.04) : 0; stack(ctx, t, [pop(t, S(8) + 0.3, 0.3), pop(t, tu, 0.3), pop(t, tz, 0.3)], [25, 50, 100], RED, rot);
  if (t > tu) { strokePath(ctx, [[PX - 150, PY - 300], [PX, PY + 10], [PX + 150, PY - 300], [PX - 150, PY - 300]], { w: 6, c: RED, seed: 81, prog: ramp(t, tu, 0.6) }); }
  man(ctx, t, 300, 1470, 'grin', [[-20, -10], [110, 60]], 82, 0.5);
  stamp(ctx, 'BADI GALTI', 540, 340, S(8) + 0.1, t, { size: 110, c: RED });
}
function s9(ctx, t) { // Tab ek chhoti giraawat bhi, saara munaafa kha jaati hai.
  const tg = at(9, 'giraawat'), ts = at(9, 'saara');
  J.zig(ctx, [...Z.slice(0, 6), [6, 110]], B, N, lerp(0.85, 1, ramp(t, tg, 0.6)), { c: t > tg ? RED : CH, w: 9 });
  const fall = ramp(t, tg + 0.3, 1.0); stack(ctx, t, [1, 1, 1], [25, 50, 100], RED, fall * 1.3);
  if (t > tg + 0.4) H.hit('drop', tg + 0.6, 0.5, 'topple');
  if (t > ts) { man(ctx, t, 300, 1470, 'cry', [[-60, -30], [60, 30]], 91, 0.5); sweat(ctx, 330, 1270, 1, t); text(ctx, '₹0', 300, 1140, { size: 80, c: RED, alpha: ramp(t, ts, 0.3) }); }
  else man(ctx, t, 300, 1470, 'shock', [[-140, -170], [140, 170]], 92, 0.5);
  w(ctx, 'SAARA MUNAAFA GAYA', 540, 330, S(9), t, { size: 90, c: RED });
}
function s10(ctx, t) { // Yaad rakho. Jeette ghode par daanv badhaao. Haarte ghode par nahi.
  const tj = at(10, 'jeette'), th = at(10, 'haarte');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  strokePath(ctx, [[40, 1020], [1040, 1020]], { w: 5, c: SLATE, seed: 101 }); strokePath(ctx, [[40, 1360], [1040, 1360]], { w: 5, c: SLATE, seed: 102 });
  const k = ramp(t, S(10) + 0.2, 3); horse(ctx, t, lerp(250, 760, k), 1000, 0.9, '#8a5a35', '1', 103); horse(ctx, t, lerp(250, 450, k), 1340, 0.9, '#6b6f75', '2', 110, 0.5);
  if (t > tj) { const n = Math.round(lerp(1, 6, ramp(t, tj, 1))); coinStack(ctx, 980, 880, n, 1, 120); label(ctx, 'DAANV', 980, 800 - n * 13, GRN, { size: 36 }); }
  if (t > th) crossMark(ctx, 980, 1200, clamp((t - th) / 0.35), 2.4, 130);
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aap averaging karte ho, ya pyramiding? Comment karo.
  w(ctx, 'AVERAGING YA PYRAMIDING?', 540, 330, S(11), t, { size: 72, c: NAVY });
  stack(ctx, t, [pop(t, S(11) + 0.2, 0.3), pop(t, S(11) + 0.4, 0.3), pop(t, S(11) + 0.6, 0.3)]);
  chart(ctx, 10, 1, GRN);
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
