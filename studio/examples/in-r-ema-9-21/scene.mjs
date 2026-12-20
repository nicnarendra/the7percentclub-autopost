// 7% Club week Short (26 Dec): the 9/21 EMA and where it fails. Moving-average rules are a top-viewed Hindi trading Shorts topic;
// own script, own drawings. The lines on screen are real EMAs computed from the drawn candles.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'EMA 9 and 21: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const ema = (xs, n) => { const k = 2 / (n + 1); const o = []; xs.forEach((x, i) => o.push(i ? o[i - 1] + k * (x - o[i - 1]) : x)); return o; };
const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
// three regimes: up (0-29), range (30-75), down (76-105)
const CL = []; let v = 100; for (let i = 0; i < 106; i++) { if (i < 30) v += 0.55 + (rnd(i) - 0.5) * 1.6 - (i % 7 === 5 ? 1.6 : 0); else if (i < 76) v = 115.5 + Math.sin((i - 30) * 0.45) * 3 + (rnd(i) - 0.5) * 1.0; else v -= 0.55 + (rnd(i) - 0.5) * 1.6 - (i % 7 === 3 ? 1.5 : 0); CL.push(v); }
const CS = C.mk(CL, 5, { open: 99.6, wick: 0.35 }), E9 = ema(CL, 9), E21 = ema(CL, 21);
function win(ctx, a, b, o = {}) { // draw candles a..b-1 and both EMAs in a box
  const cs = CS.slice(a, b), lo = Math.min(...cs.map(d => d.l), ...E21.slice(a, b)), hi = Math.max(...cs.map(d => d.h), ...E21.slice(a, b)), pad = (hi - lo) * 0.1;
  const B = { x0: 70, x1: 1010, top: o.top ?? 480, bot: o.bot ?? 1300, min: lo - pad, max: hi + pad }, N = b - a;
  C.draw(ctx, cs, B, { n: o.n ?? N, N, bodyW: 0.6, wickW: 4, dim: o.dim });
  const line = (arr, col, wd, p) => C.path(ctx, arr.slice(a, b).map((y, i) => [i, y]), B, N, { prog: p, c: col, w: wd });
  if ((o.p21 ?? 1) > 0) line(E21, BLUE, 9, o.p21 ?? 1); if ((o.p9 ?? 1) > 0) line(E9, YEL, 7, o.p9 ?? 1);
  return { B, N, x: i => C.X(i - a, B, N), y: p => C.Y(p, B) };
}
const key = (ctx, t, t0) => { P.pill(ctx, '9 EMA', 820, 420, YEL, pop(t, t0, 0.3), 36); P.pill(ctx, '21 EMA', 820, 490, BLUE, pop(t, t0 + 0.15, 0.3), 36); };

function s0(ctx, t) { // Sirf 2 line, aur chart par trend saaf dikhne lagega. 9 aur 21 EMA.
  const tl = at(0, 'line'); win(ctx, 0, 30, { top: 520, n: clamp((t - S(0)) / 0.8) * 30, p21: ramp(t, tl, 1.2), p9: ramp(t, tl + 0.3, 1.2) });
  stamp(ctx, '2 LINE', 300, 340, S(0) + 0.1, t, { size: 120, c: NAVY }); stamp(ctx, '9 + 21 EMA', 540, 1420, at(0, '9'), t, { size: 110, c: YEL, why: 'turn' });
}
function s1(ctx, t) { // EMA yaani, pichhle bhaavon ka ausat, jismein haal ke bhaavon ko zyaada wazan milta hai.
  w(ctx, 'AUSAT', 540, 320, S(1), t, { size: 110, c: NAVY });
  const ta = at(1, 'pichhle'), tw = at(1, 'wazan'); const vals = [104, 106, 103, 108, 110, 109, 112];
  vals.forEach((p, i) => { const k = pop(t, ta + i * 0.08, 0.3); if (k <= 0) return; const x = 150 + i * 130; const B = { x0: 0, x1: 1, top: 520, bot: 900, min: 100, max: 114 };
    scaleIn(ctx, k, x, C.Y(p, B), () => { ctx.fillStyle = SLATE; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); });
    const wgt = (0.3 + i * 0.12) * ramp(t, tw + i * 0.06, 0.4); box(ctx, x - 40, 1300 - 300 * wgt, 80, 300 * wgt, { fill: i > 4 ? '#f3d98a' : '#dfe6ee', c: i > 4 ? YEL : SLATE, lw: 4, seed: 30 + i }); });
  if (t > tw) { label(ctx, 'WAZAN', 150, 1360, DIM, { size: 40 }); label(ctx, 'HAAL KE = ZYAADA', 680, 1380, YEL, { size: 48, alpha: ramp(t, tw, 0.3) }); }
  label(ctx, 'PURANE', 220, 960, DIM, { size: 36, alpha: ramp(t, ta + 0.6, 0.3) }); label(ctx, 'NAYE', 880, 960, DIM, { size: 36, alpha: ramp(t, ta + 0.6, 0.3) });
}
function s2(ctx, t) { // 9 EMA tez hai, har chhoti halchal pakadti hai. 21 EMA dheemi hai, bada rukh dikhaati hai.
  const t9 = S(2), t21 = at(2, '21'); const o = win(ctx, 50, 76, { top: 560, bot: 1000, p9: ramp(t, t9 + 0.2, 1.0), p21: ramp(t, t21, 1.0), dim: () => true });
  key(ctx, t, S(2));
  // racers: the fast one zig-zags, the slow one walks
  const xf = 120 + ((t - t9) * 260) % 820; if (t > t9) { man(ctx, t, xf, 1440 - Math.abs(Math.sin(t * 9)) * 30, 'grin', [[-60, -40], [60, 20]], 11, 0.5, { c: YEL, lean: 14 }); label(ctx, 'TEZ', 220, 440, YEL, { size: 70 }); }
  if (t > t21) { man(ctx, t, 140 + (t - t21) * 90, 1440, 'neutral', [[-20, -10], [20, 10]], 12, 0.62, { c: BLUE, lean: 4 }); label(ctx, 'DHEEMI', 460, 440, BLUE, { size: 70, alpha: ramp(t, t21, 0.3) }); }
}
function s3(ctx, t) { // Jab 9, 21 ke upar ho, aur dono upar ki or jhuki hon, to trend upar ka hai. Khareed ke mauke dhoondho, bechne ke nahi.
  const o = win(ctx, 0, 30, { top: 520 }); key(ctx, t, S(3));
  const tu = at(3, 'upar'); if (t > tu) P.arrow(ctx, 160, 1260, 900, 640, GRN, ramp(t, tu, 0.6), 10, 41);
  stamp(ctx, 'TREND UPAR', 300, 360, at(3, 'trend'), t, { size: 90, c: GRN, why: 'turn' });
  const tk = at(3, 'khareed'), tb = at(3, 'bechne'); P.pill(ctx, 'BUY', 360, 1420, GRN, pop(t, tk, 0.3), 56); checkMark(ctx, 480, 1420, clamp((t - tk - 0.2) / 0.3), 1.4, 42);
  P.pill(ctx, 'SELL', 760, 1420, RED, pop(t, tb, 0.3), 56); crossMark(ctx, 900, 1420, clamp((t - tb - 0.2) / 0.3), 1.6, 43);
}
function s4(ctx, t) { // Jab 9, 21 ke neeche ho, aur dono neeche jhuki hon, to ulta.
  win(ctx, 74, 104, { top: 520, n: clamp((t - S(4)) / 0.8) * 30 }); key(ctx, t, S(4));
  P.arrow(ctx, 160, 640, 900, 1260, RED, ramp(t, at(4, 'jhuki'), 0.6), 10, 44); stamp(ctx, 'ULTA', 540, 360, at(4, 'ulta'), t, { size: 140, c: RED, sfx: 'pop' });
}
function s5(ctx, t) { // Entry kahan? Upar ke trend mein, bhaav wapas in lines tak aaye, aur wahan se hari candle bane.
  w(ctx, 'ENTRY KAHAN?', 540, 320, S(5), t, { size: 90, c: NAVY });
  // find the deepest pullback to the 9 EMA in the up leg
  let pb = 10; for (let i = 10; i < 28; i++) if (CS[i].l - E9[i] < CS[pb].l - E9[pb]) pb = i;
  const tw = at(5, 'wapas'), th = at(5, 'hari'); const o = win(ctx, 0, 30, { top: 520, n: pb - 1 + clamp((t - tw) / 0.8) + clamp((t - th) / 0.6) + clamp((t - th - 0.6) / 1.0) * 3 });
  if (t > tw + 0.5) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(o.x(pb), o.y(CS[pb].l), 56 * ramp(t, tw + 0.5, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (t > th) { P.pill(ctx, 'ENTRY', o.x(pb + 1), o.y(CS[pb + 1].h) - 90, GRN, pop(t, th + 0.2, 0.3), 44); H.hit('pop', th + 0.25, 0.3); }
}
function s6(ctx, t) { // Par iski ek badi kamzori hai. Jab bazaar ek range mein ghoomta hai, dono lines baar baar ek doosre ko kaat'ti hain.
  stamp(ctx, 'KAMZORI', 540, 330, S(6), t, { size: 120, c: RED, why: 'turn' });
  const tr = at(6, 'range'), tk = at(6, 'baar'); const o = win(ctx, 50, 76, { top: 540, bot: 1250, p21: ramp(t, tr, 1.2), p9: ramp(t, tr, 1.2) });
  let n = 0; for (let i = 51; i < 76; i++) if ((E9[i] - E21[i]) * (E9[i - 1] - E21[i - 1]) < 0) { const k = pop(t, tk + n * 0.15, 0.3); n++; if (k <= 0) continue;
    ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(o.x(i - 0.5), o.y(E21[i]), 40 * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); H.hit('click', tk + n * 0.15, 0.15); }
}
function s7(ctx, t) { // Har cross par trade liya, to chhote chhote nuksaan judte jaate hain.
  const o = win(ctx, 50, 76, { top: 480, bot: 1000, dim: () => true });
  const tn = at(7, 'nuksaan'); for (let i = 0; i < 6; i++) { const k = pop(t, S(7) + 0.4 + i * 0.25, 0.3); P.pill(ctx, '-₹500', 160 + (i % 3) * 200, 1120 + Math.floor(i / 3) * 90, RED, k, 38); }
  const tot = Math.min(6, Math.floor(clamp((t - S(7) - 0.4) / 1.5) * 6)); if (t > tn) { P.pill(ctx, '-₹' + (tot * 500).toLocaleString('en-IN'), 540, 1340, RED, pop(t, tn, 0.3), 60); }
  man(ctx, t, 880, 1460, t > tn ? 'cry' : 'worried', [[-40, 60], [40, 60]], 13, 0.6);
}
function s8(ctx, t) { // Pehchaan aasaan hai. Agar dono lines sapaat hain, aur aapas mein uljhi hui hain, to koi trade nahi.
  const o = win(ctx, 50, 76, { top: 520, bot: 1200, dim: () => true });
  const ts = at(8, 'sapaat'), tu = at(8, 'uljhi'); if (t > ts) { P.band(ctx, 70, 1010, o.y(118.2), o.y(112.8), YEL, 0.25, ramp(t, ts, 0.6)); label(ctx, 'SAPAAT', 220, o.y(118.2) - 30, YEL, { size: 48, alpha: ramp(t, ts, 0.3) }); }
  if (t > tu) label(ctx, 'ULJHI HUI', 820, o.y(118.2) - 30, RED, { size: 48, alpha: ramp(t, tu, 0.3) });
  stamp(ctx, 'NO TRADE', 540, 1400, at(8, 'trade'), t, { size: 130, c: RED, rot: -0.05, sfx: 'error', gain: 0.4 });
  w(ctx, 'PEHCHAAN', 540, 330, S(8), t, { size: 90, c: NAVY });
}
function s9(ctx, t) { // Yaad rakho. EMA trend batati hai, trend banati nahi.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 320, S(9), t, { size: 96, c: NAVY });
  // a weather vane shows the wind, it doesn't make it
  const tb = at(9, 'batati'), tn = at(9, 'banati'); const wind = 0.5 + 0.5 * Math.sin(t * 1.4);
  strokePath(ctx, [[330, 1300], [330, 760]], { w: 10, c: SLATE, seed: 51 }); ctx.save(); ctx.translate(330, 760); ctx.rotate(-0.25 + wind * 0.5);
  P.arrow(ctx, -150, 0, 150, 0, YEL, 1, 12, 52); ctx.restore(); label(ctx, 'EMA', 330, 1360, YEL, { size: 60 });
  for (let i = 0; i < 4; i++) { const x = 560 + ((t * 300 + i * 120) % 420); strokePath(ctx, [[x, 680 + i * 50], [x + 90, 680 + i * 50]], { w: 5, c: DIM, seed: 60 + i }); }
  label(ctx, 'BATATI', 800, 1000, GRN, { size: 60, alpha: ramp(t, tb, 0.3) }); checkMark(ctx, 980, 980, clamp((t - tb - 0.1) / 0.3), 1.4, 53);
  label(ctx, 'BANATI NAHI', 780, 1180, RED, { size: 60, alpha: ramp(t, tn, 0.3) }); crossMark(ctx, 1010, 1160, clamp((t - tn - 0.1) / 0.3), 1.2, 54);
}
function s10(ctx, t) { // Aap kaun si EMA istemaal karte ho? Comment karo.
  w(ctx, 'AAPKI EMA?', 540, 320, S(10), t, { size: 100, c: NAVY });
  [['9 / 21', YEL], ['20 / 50', BLUE], ['50 / 200', GRN]].forEach(([s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(10) + 0.3 + i * 0.15, 0.3), 50));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
