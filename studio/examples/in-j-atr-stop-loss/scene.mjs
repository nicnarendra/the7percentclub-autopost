// 7% Club Short (7 Jan 2027): ATR-based stop loss and position size. Numbers are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Illustrative numbers. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble } = R;
const { w, stamp, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const nz = (i, s) => Math.sin(i * 1.7 + s) * 0.55 + Math.sin(i * 0.63 + s * 2) * 0.35 + Math.sin(i * 3.1 + s * 3) * 0.25;
const wig = (n, base, amp, s, drift = 0) => Array.from({ length: n }, (_, i) => [i, base + nz(i, s) * amp + drift * i]);
const N = 40, B = { x0: 90, x1: 990, top: 600, bot: 1300, min: 186, max: 212 };
const yv = p => C.Y(p, B), xv = i => C.X(i, B, N);
const stop = (ctx, p, c, lab, k = 1, dash = false) => { if (k <= 0) return; C.level(ctx, yv(p), B.x0, B.x1, { c, w: 8, dash: dash ? [18, 12] : false, prog: k }); P.pill(ctx, lab, 840, yv(p) + 58, c, k, 36); };
function s0(ctx, t) { // Aapka stop loss baar baar hit hota hai? Shaayad wo bahut paas hai. Ise naapne ka tareeka hai, ATR.
  const tp = at(0, 'paas'), ta = at(0, 'atr'); const W = wig(N, 201, 3.6, 1);
  C.path(ctx, W, B, N, { prog: ramp(t, S(0), 2.4), c: CH, w: 7 }); stop(ctx, 199, RED, 'STOP', 1);
  [8, 17, 27].forEach((i, k) => { const ti = S(0) + 2.4 * i / N; if (t > ti) { crossMark(ctx, xv(i), yv(199), clamp((t - ti) / 0.25), 1, 11 + k); H.hit('pop', ti, 0.25); } });
  if (t > tp) label(ctx, 'BAHUT PAAS', 300, yv(199) + 70, RED, { size: 40, alpha: ramp(t, tp, 0.3) });
  man(ctx, t, 160, 1480, t > S(0) + 1 ? 'angry' : 'neutral', [[-60, -150], [60, 150]], 15, 0.45);
  stamp(ctx, t > ta - 0.1 ? 'ATR' : 'STOP HIT, PHIR HIT', 540, 330, t > ta - 0.1 ? ta : S(0) + 0.1, t, { size: t > ta - 0.1 ? 140 : 90, c: t > ta - 0.1 ? BLUE : RED });
}
function s1(ctx, t) { // ATR yaani, average true range. Ek candle aam taur par, kitna hilti hai.
  const b = { x0: 90, x1: 990, top: 620, bot: 1240, min: 194, max: 208 }; const cs = C.mk([200, 201.5, 200.4, 202.6, 201, 203, 201.8], 21, { open: 199, wick: 0.9 });
  C.draw(ctx, cs, b, { n: clamp((t - S(1)) / 1) * 7, N: 7, bodyW: 0.5 });
  cs.forEach((d, i) => { const k = ramp(t, at(1, 'kitna') + i * 0.12, 0.25); if (k <= 0) return; const x = C.X(i, b, 7) + 50; strokePath(ctx, [[x, C.Y(d.h, b)], [x, C.Y(d.l, b)]], { w: 5, c: BLUE, seed: 22 + i }); });
  label(ctx, 'AVERAGE TRUE RANGE', 540, 1370, BLUE, { size: 52, alpha: ramp(t, at(1, 'average'), 0.3) });
  w(ctx, 'ATR = AAM HILNA', 540, 330, S(1), t, { size: 100, c: BLUE });
}
function s2(ctx, t) { // Har share ki chaal alag. Koi din mein ₹10 hilta hai, koi ₹100.
  const t10 = at(2, '10'), t100 = at(2, '100');
  const b1 = { x0: 90, x1: 990, top: 600, bot: 860, min: -1, max: 1 }, b2 = { x0: 90, x1: 990, top: 960, bot: 1340, min: -1, max: 1 };
  if (t > t10 - 0.3) { C.path(ctx, wig(N, 0, 0.12, 3), b1, N, { prog: ramp(t, t10 - 0.3, 1.2), c: GRN, w: 7 }); P.pill(ctx, '₹10', 900, 650, GRN, pop(t, t10, 0.3), 40); man(ctx, t, 150, 860, 'happy', [[-20, -10], [20, 10]], 23, 0.35, { c: GRN }); }
  if (t > t100 - 0.3) { C.path(ctx, wig(N, 0, 0.85, 4), b2, N, { prog: ramp(t, t100 - 0.3, 1.2), c: RED, w: 7 }); P.pill(ctx, '₹100', 900, 1010, RED, pop(t, t100, 0.3), 40); man(ctx, t, 150, 1340, 'dizzy', [[-90, -120], [90, 120]], 24, 0.35, { c: RED }); }
  w(ctx, 'HAR SHARE ALAG', 540, 330, S(2), t, { size: 100, c: NAVY });
}
function s3(ctx, t) { // ₹200 ke share ka ATR, ₹4. Aur aapne stop loss, ₹2 par lagaaya.
  const t4 = at(3, '4'), t2 = at(3, '2');
  C.level(ctx, yv(200), B.x0, B.x1, { c: SLATE, w: 4 }); P.pill(ctx, '₹200', 200, yv(200) - 50, SLATE, pop(t, S(3), 0.3), 40);
  if (t > t4 - 0.1) { P.band(ctx, B.x0, B.x1, yv(204), yv(196), BLUE, 0.15, ramp(t, t4, 0.4)); label(ctx, 'ATR ₹4', 540, yv(204) - 20, BLUE, { size: 44, alpha: ramp(t, t4, 0.3) }); }
  if (t > t2 - 0.1) stop(ctx, 198, RED, 'STOP ₹198', ramp(t, t2, 0.5));
  w(ctx, 'ATR ₹4, STOP ₹2', 540, 330, S(3), t, { size: 100, c: RED });
}
function s4(ctx, t) { // To roz ka aam shor hi, aapko bahar kar dega.
  const tb = at(4, 'bahar'); const W = wig(N, 201, 3.2, 5);
  P.band(ctx, B.x0, B.x1, yv(204), yv(196), BLUE, 0.1); stop(ctx, 198, RED, 'STOP ₹198');
  C.path(ctx, W, B, N, { prog: ramp(t, S(4), Math.max(1, tb - S(4))), c: CH, w: 7 });
  if (t > tb - 0.1) { J.runner(ctx, t, lerp(500, 980, ramp(t, tb, 1)), 1480, 0.5, CH, 'shock', 41, 12); crossMark(ctx, 540, yv(198), clamp((t - tb) / 0.3), 1.5, 42); }
  stamp(ctx, 'SHOR NE BAHAR KIYA', 540, 330, tb, t, { size: 84, c: RED }); if (t < tb) w(ctx, 'ROZ KA SHOR', 540, 330, S(4), t, { size: 100, c: NAVY });
}
function s5(ctx, t) { // Isliye bahut se trader, stop loss ATR ke dedh se do guna door rakhte hain.
  const td = at(5, 'dedh'), tg = at(5, 'do');
  box(ctx, 160, 760, 760, 120, { fill: '#f6e7b8', c: '#b38b2e', lw: 6, seed: 51 }); for (let i = 0; i <= 8; i++) strokePath(ctx, [[180 + i * 90, 760], [180 + i * 90, i % 2 ? 800 : 830]], { w: 4, c: '#7a5d1e', seed: 52 + i });
  [[1, '1x', SLATE, S(5) + 0.3], [1.5, '1.5x', BLUE, td], [2, '2x', GRN, tg]].forEach(([m, s, c, t0]) => { const x = 180 + m * 360; P.arrow(ctx, x, 1020, x, 900, c, ramp(t, t0, 0.4), 10, 53); text(ctx, s, x, 1090, { size: 52, c, alpha: ramp(t, t0, 0.3) }); });
  man(ctx, t, 540, 1470, 'smug', [[-20, -10], [160, 170]], 54, 0.5);
  w(ctx, '1.5 SE 2 GUNA DOOR', 540, 330, S(5), t, { size: 90, c: BLUE });
}
function s6(ctx, t) { // ₹4 ka ATR, to stop loss, ₹6 se ₹8 door.
  const t6 = at(6, '6'); const W = wig(N, 201, 3.2, 5);
  C.level(ctx, yv(200), B.x0, B.x1, { c: SLATE, w: 4 }); P.band(ctx, B.x0, B.x1, yv(194), yv(192), GRN, 0.25, ramp(t, t6, 0.5));
  stop(ctx, 193, GRN, 'STOP ₹192-194', ramp(t, t6, 0.5)); C.path(ctx, W, B, N, { prog: ramp(t, S(6), 2), c: CH, w: 7 });
  if (t > t6 + 1) checkMark(ctx, 900, 760, clamp((t - t6 - 1) / 0.3), 1.6, 61);
  w(ctx, '₹6 SE ₹8 DOOR', 540, 330, S(6), t, { size: 100, c: GRN });
}
function stack(ctx, x, y, n, col, k, seed) { for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), c = i % 5; if (k * 20 < i) break; box(ctx, x + c * 62, y - r * 46, 56, 40, { fill: col, c: SLATE, lw: 3, seed: seed + i }); } }
function s7(ctx, t) { // Par door stop loss ka matlab, har share par zyada risk. To quantity kam karo.
  const tz = at(7, 'zyada'), tq = at(7, 'quantity');
  stack(ctx, 120, 1150, 20, '#cde8d6', ramp(t, S(7), 0.8), 71); label(ctx, '200 SHARE', 270, 1250, SLATE, { size: 40 });
  if (t > tz - 0.1) { P.pill(ctx, 'RISK ZYADA', 540, 700, RED, pop(t, tz, 0.3), 44); }
  if (t > tq - 0.1) { P.arrow(ctx, 470, 1000, 610, 1000, BLUE, ramp(t, tq, 0.4), 12, 72); stack(ctx, 660, 1150, 10, '#d6e2f5', ramp(t, tq + 0.2, 0.6), 81); label(ctx, '100 SHARE', 810, 1250, BLUE, { size: 40 }); }
  stamp(ctx, 'QUANTITY KAM', 540, 330, tq, t, { size: 110, c: BLUE }); if (t < tq) w(ctx, 'DOOR STOP = ZYADA RISK', 540, 330, S(7), t, { size: 76, c: RED });
}
function s8(ctx, t) { // Ek trade mein jitna ganwaana tay kiya, use stop ki doori se bhaag do. Utne hi share.
  const tb = at(8, 'bhaag'), tu = at(8, 'utne');
  box(ctx, 150, 600, 780, 700, { fill: '#ffffff', c: SLATE, lw: 6, seed: 91 });
  text(ctx, 'RISK  ₹1,000', 540, 720, { size: 70, c: RED, alpha: ramp(t, S(8) + 0.3, 0.3) });
  strokePath(ctx, [[250, 790], [830, 790]], { w: 6, c: CH, seed: 92, prog: ramp(t, tb, 0.4) });
  text(ctx, '÷  STOP ₹8', 540, 900, { size: 70, c: BLUE, alpha: ramp(t, tb, 0.3) });
  text(ctx, '= 125 SHARE', 540, 1080, { size: 90, c: GRN, alpha: ramp(t, tu, 0.3) }); if (t > tu) H.hit('pop', tu, 0.35);
  man(ctx, t, 1000, 1480, 'grin', [[-140, -150], [20, 10]], 93, 0.42);
  w(ctx, 'KITNE SHARE?', 540, 330, S(8), t, { size: 100, c: NAVY });
}
function s9(ctx, t) { // Yaad rakho. Stop loss aapki marzi se nahi, share ki chaal se lagta hai.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 100, c: NAVY });
  const tm = at(9, 'marzi'), tc = at(9, 'chaal');
  if (t > tm - 0.1) { box(ctx, 80, 600, 430, 620, { fill: '#fbe9e7', c: RED, lw: 6, seed: 94 }); text(ctx, 'MARZI SE', 295, 690, { size: 56, c: RED }); man(ctx, t, 295, 1040, 'smug', [[-20, -10], [140, 160]], 95, 0.55); crossMark(ctx, 295, 1130, clamp((t - tm) / 0.3), 1.5, 96); }
  if (t > tc - 0.1) { box(ctx, 570, 600, 430, 620, { fill: '#e7f4ea', c: GRN, lw: 6, seed: 97 }); text(ctx, 'CHAAL SE', 785, 690, { size: 56, c: GRN }); C.path(ctx, wig(20, 0, 0.7, 2), { x0: 600, x1: 970, top: 780, bot: 1000, min: -1, max: 1 }, 20, { c: BLUE, w: 6 }); checkMark(ctx, 785, 1130, clamp((t - tc) / 0.3), 1.5, 98); }
}
function s10(ctx, t) { // Aap stop loss kaise tay karte ho? Comment karo.
  w(ctx, 'AAPKA STOP KAISE?', 540, 330, S(10), t, { size: 96, c: NAVY });
  [['% SE', SLATE], ['ATR SE', BLUE], ['CHART SE', GRN]].forEach(([s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(10) + 0.3 + i * 0.2, 0.3), 46));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
