// 7% Club Short (11 Jan 2027): Fair Value Gap (FVG), the three-candle gap price often comes back to fill. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Illustrative chart. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble, fillPoly, sweat, marks } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const B = { x0: 90, x1: 990, top: 560, bot: 1300, min: 96, max: 122 }, N = 11;
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const CS = [{ o: 100, c: 101.5, h: 102, l: 99.6 }, { o: 101.5, c: 101, h: 102.1, l: 100.4 }, { o: 101, c: 102.5, h: 103, l: 100.8 }, { o: 102.5, c: 103.4, h: 104, l: 102 },
  { o: 103.4, c: 111.5, h: 112, l: 103.2 }, { o: 111.5, c: 113, h: 113.8, l: 108 }, { o: 113, c: 115.5, h: 116.2, l: 112.6 }, { o: 115.5, c: 114, h: 116, l: 113.4 }];
const BACK = [{ o: 114, c: 109.5, h: 114.4, l: 109 }, { o: 109.5, c: 107, h: 109.8, l: 105.8 }, { o: 107, c: 113, h: 113.6, l: 106.6 }];
const FAILC = [{ o: 114, c: 109.5, h: 114.4, l: 109 }, { o: 109.5, c: 102.5, h: 109.8, l: 102 }];
const GT = 108, GB = 104; // gap top (low of candle 3) and bottom (high of candle 1)
const cds = (ctx, list, n = list.length, o = {}) => C.draw(ctx, list, B, { N, n, ...o });
const gap = (ctx, k = 1, col = BLUE, a = 0.22, x0 = xs(3.6)) => P.band(ctx, x0, B.x1, ys(GT), ys(GB), col, a, k);
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;

function s0(ctx, t) { // Chart par kuch khaali jagahein hoti hain. Bhaav aksar, unhein bharne wapas aata hai.
  const tk = at(0, 'khaali'), tw = at(0, 'wapas');
  cds(ctx, [...CS, ...BACK], t > tw ? 8 + clamp((t - tw) / 1) * 2 : 1 + clamp((t - S(0)) / Math.max(1, tk - S(0))) * 7);
  if (t > tk) { gap(ctx, ramp(t, tk, 0.6), YEL, 0.35 + wob(t, 5, 0.08)); text(ctx, '?', xs(9), ys(106) + 24, { size: 90, c: YEL, alpha: t < tw ? ramp(t, tk + 0.4, 0.3) : 0 }); }
  if (t > tw) { J.runner(ctx, t, lerp(xs(7), xs(9), ramp(t, tw, 1)), lerp(ys(114), ys(107), ramp(t, tw, 1)) - 20, 0.42, CH, 'grin', 11, 9, 1); }
  else man(ctx, t, 820, 1470, 'neutral', [[-20, -10], [-100, -140]], 12, 0.5);
  w(ctx, 'CHART KI KHAALI JAGAH', 540, 330, S(0), t, { size: 80, c: NAVY });
}
function s1(ctx, t) { // Inhein kehte hain, Fair Value Gap. FVG.
  const tf = at(1, 'fair'), tv = at(1, 'fvg');
  cds(ctx, CS, 8); gap(ctx, ramp(t, S(1), 0.5), BLUE, 0.28);
  label(ctx, 'FAIR VALUE GAP', xs(8), ys(106) + 14, BLUE, { size: 46, alpha: ramp(t, tf, 0.3) });
  J.pointer(ctx, t, 760, 1470, 0.5, CH, xs(8), ys(106), 'smug', 13);
  stamp(ctx, 'FVG', 540, 340, tv, t, { size: 160, c: BLUE });
  if (t < tv) w(ctx, 'NAAM HAI...', 540, 330, S(1), t, { size: 100, c: NAVY });
}
// zoomed three candles
const Z = { x0: 240, x1: 840, top: 560, bot: 1300, min: 101, max: 115 };
function three(ctx, t, k4 = 1, o = {}) { const L = [CS[3], CS[4], CS[5]]; C.draw(ctx, L, Z, { N: 3, n: 1 + k4 + (o.third ?? 1), bodyW: 0.5, wickW: 7 });
  ['1', '2', '3'].forEach((s, i) => P.pill(ctx, s, C.X(i, Z, 3), 1380, i === 1 ? GRN : SLATE, o.nums ?? 1, 46)); }
function s2(ctx, t) { // Teen candle dekho. Beech mein ek badi, tez hari candle.
  const tb = at(2, 'beech'), tz = at(2, 'tez');
  const k4 = ramp(t, tb, Math.max(0.5, tz - tb)); three(ctx, t, k4, { third: t > tz + 0.4 ? 1 : 0, nums: pop(t, S(2) + 0.2, 0.3) });
  if (t > tz - 0.2 && t < tz + 0.6) for (let i = 0; i < 4; i++) strokePath(ctx, [[C.X(1, Z, 3) - 100 - i * 14, lerp(1100, 700, i / 3)], [C.X(1, Z, 3) - 170 - i * 14, lerp(1150, 750, i / 3)]], { w: 6, c: GRN, seed: 21 + i });
  if (t > tz) H.hit('pop', tz, 0.35);
  w(ctx, 'TEEN CANDLE', 540, 330, S(2), t, { size: 110, c: NAVY });
}
function s3(ctx, t) { // Pehli candle ka high, aur teesri candle ka low. Inke beech ka khaali hissa.
  const th = at(3, 'high'), tl = at(3, 'low'), tk = at(3, 'khaali');
  three(ctx, t);
  const yh = C.Y(GB, Z), yl = C.Y(GT, Z);
  C.level(ctx, yh, C.X(0, Z, 3) - 60, 1000, { c: SLATE, w: 6, prog: ramp(t, th, 0.5) }); label(ctx, '1 KA HIGH', 930, yh + 50, SLATE, { size: 38, alpha: ramp(t, th, 0.3) });
  C.level(ctx, yl, C.X(2, Z, 3) - 60, 1000, { c: SLATE, w: 6, prog: ramp(t, tl, 0.5) }); label(ctx, '3 KA LOW', 930, yl - 24, SLATE, { size: 38, alpha: ramp(t, tl, 0.3) });
  if (t > tk) { P.band(ctx, C.X(0, Z, 3) - 60, 1000, yl, yh, BLUE, 0.3, ramp(t, tk, 0.6)); label(ctx, 'FVG', 180, (yh + yl) / 2 + 16, BLUE, { size: 54 }); H.hit('pop', tk, 0.3); }
  w(ctx, 'KHAALI HISSA', 540, 330, S(3), t, { size: 110, c: BLUE });
}
function s4(ctx, t) { // Yahan bhaav itni tezi se gaya, ki bechne waalon ko mauka hi nahi mila.
  const tb = at(4, 'bechne'), tm = at(4, 'mauka');
  for (let i = 0; i < 3; i++) { man(ctx, t, 200 + i * 150, 1440, t > tm ? 'shock' : 'neutral', [[-20, -10], [110, 70]], 41 + i, 0.5, { c: RED }); P.slip(ctx, 'SELL', 270 + i * 150, 1240, RED, pop(t, tb + i * 0.1, 0.3) * 0.6, 44 + i); }
  const k = ramp(t, S(4) + 0.2, 1.3); const x = lerp(140, 980, k), y = lerp(1250, 620, k);
  strokePath(ctx, [[140, 1250], [x, y]], { w: 10, c: GRN, seed: 47 }); J.runner(ctx, t, x, y - 20, 0.45, GRN, 'grin', 48, 14);
  for (let i = 0; i < 3; i++) strokePath(ctx, [[x - 90 - i * 30, y + 40 + i * 20], [x - 160 - i * 30, y + 70 + i * 20]], { w: 5, c: GRN, seed: 49 + i });
  if (t > tm) { bubble(ctx, 360, 1080, 380, 100, 'ARRE, GAYA?', pop(t, tm, 0.3), '#fde7e4', 52, 42); marks(ctx, 400, 1250, 1.2, 53); }
  w(ctx, 'ITNI TEZI', 540, 330, S(4), t, { size: 110, c: GRN });
}
function s5(ctx, t) { // Isliye baad mein bhaav, aksar is gap mein lautta hai.
  const tl = at(5, 'lautta');
  cds(ctx, [...CS, ...BACK], 8 + clamp((t - S(5) - 0.3) / Math.max(0.8, tl - S(5))) * 2); gap(ctx, 1, BLUE, 0.25);
  P.arrow(ctx, xs(7), ys(118), xs(9), ys(110), BLUE, ramp(t, S(5) + 0.2, 0.8), 10, 54);
  if (t > tl) { J.tag(ctx, 'GAP BHARA', [9, 105.8], B, N, BLUE, pop(t, tl, 0.3), 80, 44); H.hit('click', tl, 0.3); }
  man(ctx, t, 220, 1470, 'neutral', [[-20, -10], [100, 130]], 55, 0.5);
  w(ctx, 'BHAAV LAUTA', 540, 330, S(5), t, { size: 110, c: BLUE });
}
function s6(ctx, t) { // Uptrend mein, yahi gap, khareedne ka zone banta hai.
  const tu = at(6, 'uptrend'), tz = at(6, 'zone');
  cds(ctx, CS, 8); P.arrow(ctx, xs(0), ys(99), xs(7), ys(119), GRN, ramp(t, tu, 0.8), 12, 61);
  gap(ctx, 1, GRN, t > tz ? 0.35 + wob(t, 5, 0.06) : 0.2);
  if (t > tz) { label(ctx, 'BUY ZONE', xs(8.5), ys(106) + 14, GRN, { size: 50 }); H.hit('pop', tz, 0.3); }
  J.waiter(ctx, t, 820, 1470, 0.5, GRN, 'smug', 62);
  w(ctx, 'KHAREEDNE KA ZONE', 540, 330, S(6), t, { size: 88, c: GRN });
}
function s7(ctx, t) { // Bhaav gap mein aaye, aur wahan se uchhle, to entry. Stop loss, gap ke neeche.
  const tu = at(7, 'uchhle'), te = at(7, 'entry'), ts = at(7, 'stop');
  cds(ctx, [...CS, ...BACK], 10 + clamp((t - tu) / 0.8)); gap(ctx, 1, GRN, 0.25);
  if (t > te) { J.dot(ctx, [10, 107.5], B, N, GRN, pop(t, te, 0.3), 18); P.slip(ctx, 'ENTRY', xs(10) - 40, ys(107.5) + 100, GRN, pop(t, te, 0.3), 71); H.hit('click', te, 0.3); }
  if (t > ts) { C.level(ctx, ys(GB - 0.8), xs(3.6), B.x1, { c: RED, w: 6, prog: ramp(t, ts, 0.5) }); label(ctx, 'STOP LOSS', xs(6), ys(GB - 0.8) + 56, RED, { size: 44, alpha: ramp(t, ts, 0.3) }); }
  if (t > tu) { const b = Math.abs(Math.sin((t - tu) * 6)) * 60 * Math.max(0, 1 - (t - tu)); J.runner(ctx, t, xs(9.5), ys(107) - b - 10, 0.35, GRN, 'grin', 72, 0); }
  w(ctx, 'UCHHLA TO ENTRY', 540, 330, S(7), t, { size: 96, c: GRN });
}
function s8(ctx, t) { // Par dhyaan rahe. Agar candle gap ke neeche band ho jaaye, to gap fail.
  const tb = at(8, 'band'), tf = at(8, 'fail');
  cds(ctx, [...CS, ...FAILC], 8 + clamp((t - S(8) - 0.3) / Math.max(0.8, tb - S(8))) * 2); gap(ctx, 1, t > tf ? RED : BLUE, 0.25);
  if (t > tb) { J.dot(ctx, [9, 102.5], B, N, RED, pop(t, tb, 0.3), 18); J.tag(ctx, 'NEECHE BAND', [9, 102.5], B, N, RED, pop(t, tb, 0.3), 70, 40); }
  if (t > tf) { crossMark(ctx, xs(8.3), ys(106), clamp((t - tf) / 0.3), 3, 81); H.hit('error', tf, 0.35); }
  man(ctx, t, 220, 1470, t > tf ? 'worried' : 'neutral', [[-20, -10], [-60, -120]], 82, 0.5);
  stamp(ctx, 'GAP FAIL', 540, 340, tf, t, { size: 120, c: RED }); if (t < tf) w(ctx, 'DHYAAN RAHE', 540, 330, S(8), t, { size: 100, c: NAVY });
}
// small mini chart with a gap in the trend's direction or against it
function mini(ctx, x, y, up, k, seed) { const pts = up ? [[0, 0], [0.3, 0.25], [0.45, 0.2], [0.7, 0.6], [1, 0.8]] : [[0, 0.8], [0.3, 0.55], [0.45, 0.6], [0.55, 0.3], [0.7, 0.4], [1, 0.05]];
  box(ctx, x - 200, y - 190, 400, 380, { fill: '#fff', c: '#c9d1da', lw: 4, seed });
  strokePath(ctx, pts.map(([a, b]) => [x - 170 + a * 340, y + 150 - b * 300]), { w: 8, c: up ? GRN : RED, seed: seed + 1, prog: k });
  P.band(ctx, x - 170 + (up ? 0.5 : 0.4) * 340, x + 170, y + 150 - (up ? 0.45 : 0.62) * 300, y + 150 - (up ? 0.3 : 0.5) * 300, BLUE, 0.3, k); }
function s9(ctx, t) { // Har gap par trade mat karo. Sirf wo, jo trend ki disha mein ho.
  const tm = at(9, 'mat'), td = at(9, 'disha');
  mini(ctx, 290, 860, true, ramp(t, S(9), 0.8), 91); mini(ctx, 790, 860, false, ramp(t, S(9) + 0.2, 0.8), 95);
  label(ctx, 'UPTREND', 290, 1110, GRN, { size: 40 }); label(ctx, 'DOWNTREND', 790, 1110, RED, { size: 40 });
  if (t > tm) crossMark(ctx, 790, 860, clamp((t - tm) / 0.35), 3, 98); if (t > td) { checkMark(ctx, 290, 860, clamp((t - td) / 0.35), 3, 99); H.hit('pop', td, 0.3); }
  J.pointer(ctx, t, 540, 1470, 0.5, CH, t > td ? 290 : 790, 1000, 'neutral', 100);
  w(ctx, 'TREND KI DISHA', 540, 330, S(9), t, { size: 104, c: NAVY });
}
function s10(ctx, t) { // Yaad rakho. Tez chaal nishaan chhodti hai. Samajhdaar trader, wahin intezaar karta hai.
  const tn = at(10, 'nishaan'), ts = at(10, 'samajhdaar');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  const k = ramp(t, S(10) + 0.2, 1.6); strokePath(ctx, [[60, 1330], [1020, 1330]], { w: 6, c: SLATE, seed: 101 });
  for (let i = 0; i < 8; i++) if (k > i / 8) { const x = 120 + i * 110; ctx.save(); ctx.globalAlpha = t > tn ? 1 : 0.4; ctx.fillStyle = YEL; ctx.beginPath(); ctx.ellipse(x, 1310 - (i % 2) * 24, 26, 12, 0, 0, 7); ctx.fill(); ctx.restore(); }
  J.runner(ctx, t, lerp(120, 1150, k), 1320, 0.5, GRN, 'grin', 102, 14);
  if (t > ts) { box(ctx, 380, 1230, 140, 20, { fill: '#b98552', c: SLATE, lw: 4, seed: 103 }); man(ctx, t, 450, 1240, 'smug', [[-20, -10], [60, 30]], 104, 0.55, { legs: [[-80, -10], [80, 10]] }); label(ctx, 'INTEZAAR', 450, 1000, BLUE, { size: 44 }); }
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aap FVG istemaal karte ho? Comment karo.
  w(ctx, 'FVG ISTEMAAL KARTE HO?', 540, 330, S(11), t, { size: 80, c: NAVY });
  cds(ctx, CS, 8, { dim: () => true }); gap(ctx, 1, BLUE, 0.25);
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
