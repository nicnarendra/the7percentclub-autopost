// 7% Club week Short (24 Dec): liquidity sweep / stop hunt. Own script and drawings; topic is one of the most viewed in Hindi
// trading Shorts ("stop loss hit hote hi market ulta kyon jaata hai"). One scene per sentence: the hit, the crowd's stops, the pool,
// the big buyer, the sweep, the rocket, how to spot it, waiting, better stops, the honest exception, CTA.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Stop hunt: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);

// base chart: a down-swing that makes a clear low, a bounce, then a drift back to the low
const BASE = C.mk([108, 106.4, 104.2, 102.6, 101.2, 103, 104.6, 105.2, 104, 103.1, 102.4], 21, { open: 109, wick: 0.3 });
const LOW = 100.7; // low of candle 4
const SWEEP = { o: 102.4, c: 102.0, h: 102.9, l: 98.4 };
const UP = C.mk([104.2, 106.6, 108.8, 110.4], 33, { open: 102.0, wick: 0.25 });
const CB = { x0: 80, x1: 1000, top: 460, bot: 1280, min: 97, max: 112 }, N = 18;
const yy = p => C.Y(p, CB);
const slx = i => 150 + i * 92;
function pills(ctx, t, t0, n, y, popAt = 1e9) { for (let i = 0; i < n; i++) { const k = pop(t, t0 + i * 0.07, 0.25); if (k <= 0) continue; const gone = clamp((t - popAt - i * 0.05) / 0.25);
  if (gone >= 1) { ctx.save(); ctx.globalAlpha *= 0.5; crossMark(ctx, slx(i), y + (i % 2) * 34, 1, 0.7, 700 + i); ctx.restore(); continue; }
  P.pill(ctx, 'SL', slx(i), y + (i % 2) * 34, RED, k * (1 + gone * 0.6), 26); } }

function s0(ctx, t) { // Aapka stop loss hit hua, aur theek uske baad bhaav aapki disha mein bhaag gaya? Ye ittefaaq nahi hai.
  const th = at(0, 'hit'), tb = at(0, 'bhaag'), ti = at(0, 'ittefaaq');
  C.draw(ctx, [...BASE, SWEEP, ...UP], CB, { n: clamp((t - S(0)) / 0.7) * 11 + clamp((t - th + 0.4) / 0.5) + clamp((t - tb + 0.2) / 0.9) * 4, N, bodyW: 0.6 });
  if (t > th - 0.2) { C.level(ctx, yy(100.2), 80, 1000, { c: RED, w: 6, prog: 1 }); P.pill(ctx, 'STOP LOSS HIT', 300, yy(100.2) + 60, RED, pop(t, th, 0.3), 36); H.hit('error', th + 0.05, 0.35); }
  man(ctx, t, 860, 1460, t > tb ? 'angry' : t > th ? 'sad' : 'neutral', t > tb ? [[-60, -170], [70, -170]] : [[-20, -10], [20, 10]], 7, 0.6);
  stamp(ctx, 'ITTEFAAQ NAHI', 540, 360, ti, t, { size: 100, c: RED, rot: -0.05, why: 'turn' });
}
function s1(ctx, t) { // Zyaadatar trader, stop loss ek hi jagah lagaate hain. Pichhle low ke theek neeche.
  C.draw(ctx, BASE, CB, { n: 11, N, bodyW: 0.6 });
  const tl = at(1, 'low'); if (t > tl - 0.1) { C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 6, prog: ramp(t, tl, 0.5) }); label(ctx, 'PICHHLA LOW', 870, yy(LOW) - 22, SLATE, { size: 38, alpha: ramp(t, tl, 0.3) }); }
  const te = at(1, 'ek'); pills(ctx, t, te, 9, yy(LOW) + 60);
  if (t > te) H.hit('click', te + 0.05, 0.18);
  P.crowd(ctx, t, 150, 1470, 6, 150, 0.45, CH, 'neutral', 0, 430);
  w(ctx, 'SAB EK HI JAGAH', 540, 330, S(1), t, { size: 76, c: NAVY });
}
function s2(ctx, t) { // Wahan saikdon bechne ke order jama hote hain. Ise kehte hain, liquidity.
  C.draw(ctx, BASE, CB, { n: 11, N, bodyW: 0.6, dim: () => true });
  C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 5 });
  // a pool fills up under the low with sell orders floating in it
  const tf = S(2) + 0.2, f = ramp(t, tf, 1.4); ctx.save(); ctx.fillStyle = 'rgba(31,95,174,.20)'; ctx.fillRect(80, yy(LOW) + 30, 920, 260 * f); ctx.restore();
  for (let i = 0; i < 18; i++) { const k = pop(t, tf + i * 0.06, 0.25); if (k <= 0) continue; P.slip(ctx, 'SELL', 150 + (i % 6) * 156, yy(LOW) + 90 + Math.floor(i / 6) * 80 + Math.sin(t * 3 + i) * 6, RED, 0.62 * k, 500 + i, (i % 3 - 1) * 0.08); }
  stamp(ctx, 'LIQUIDITY', 540, 380, at(2, 'liquidity'), t, { size: 120, c: BLUE, why: 'turn' });
}
function s3(ctx, t) { // Bade khiladi ko bahut bada khareedna hai. Aur bada khareedne ke liye, use bahut saare bechne waale chahiye.
  P.whale(ctx, t, 330, 1250, 1.5, 'smug', [[-70, -30], [90, 40]], 421, ramp(t, S(3), 0.4));
  const tk = at(3, 'khareedna'); scaleIn(ctx, pop(t, tk, 0.4), 620, 760, () => { box(ctx, -160, -110, 320, 220, { fill: '#ffffff', c: GRN, lw: 7, seed: 61 }); text(ctx, 'BUY', 0, -10, { size: 70, c: GRN }); text(ctx, '10 LAKH SHARE', 0, 60, { size: 38, c: SLATE }); });
  const tc = at(3, 'chahiye'); if (t > at(3, 'bechne') - 0.1) { R.bubble(ctx, 760, 420, 520, 130, 'BECHNE WAALE KAHAN?', pop(t, at(3, 'bechne'), 0.35), '#fff3d6', 62, 40);
    P.crowd(ctx, t, 640, 1470, 4, 110, 0.45, RED, 'neutral', 0, 440); label(ctx, 'SIRF 4 SELLER', 800, 1100, RED, { size: 40, alpha: ramp(t, tc, 0.3) }); }
}
function s4(ctx, t) { // To bhaav us low ke neeche jaata hai. Saare stop loss ek saath katte hain. Unki bikwaali, bade khiladi ki khareed ban jaati hai.
  const tn = at(4, 'neeche'), tk = at(4, 'katte'), tb = at(4, 'khareed');
  C.draw(ctx, [...BASE, SWEEP], CB, { n: 11 + clamp((t - tn + 0.2) / 0.8), N, bodyW: 0.6 });
  C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 5 }); pills(ctx, t, S(4) - 1, 9, yy(LOW) + 60, tk);
  if (t > tk) { H.hit('drop', tk + 0.02, 0.5, 'turn'); for (let i = 0; i < 9; i++) P.arrow(ctx, slx(i), yy(LOW) + 90, 850, 1300, RED, ramp(t, tb + i * 0.04, 0.45), 6, 600 + i); }
  if (t > tb - 0.2) { P.whale(ctx, t, 880, 1480, 0.7, 'grin', [[-80, -120], [80, -120]], 422); label(ctx, 'KHAREED!', 880, 1060, GRN, { size: 54, alpha: ramp(t, tb, 0.3) }); }
  w(ctx, 'LOW KE NEECHE', 540, 330, tn - 0.2, t, { size: 80, c: RED });
}
function s5(ctx, t) { // Aur phir, bhaav tezi se upar. Ise kehte hain, liquidity sweep, ya stop hunt.
  const tu = at(5, 'tezi'); C.draw(ctx, [...BASE, SWEEP, ...UP], CB, { n: 12 + clamp((t - tu + 0.3) / 1.2) * 4, N, bodyW: 0.6 });
  C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 5 }); P.arrow(ctx, 760, 1100, 900, 560, GRN, ramp(t, tu, 0.7), 14, 611);
  stamp(ctx, 'LIQUIDITY SWEEP', 540, 330, at(5, 'sweep'), t, { size: 84, c: BLUE });
  stamp(ctx, 'STOP HUNT', 540, 1440, at(5, 'hunt'), t, { size: 110, c: RED, rot: -0.04, why: 'turn' });
}
function s6(ctx, t) { // Pehchaan kaise karein? Low ke neeche ek lambi poonchh, aur candle wapas low ke upar band.
  w(ctx, 'PEHCHAAN KAISE?', 540, 300, S(6), t, { size: 84, c: NAVY });
  const B = { x0: 260, x1: 820, top: 420, bot: 1350, min: 97.6, max: 103.6 }, ly = C.Y(LOW, B);
  C.level(ctx, ly, 120, 960, { c: SLATE, w: 6 }); label(ctx, 'LOW', 160, ly - 22, SLATE, { size: 40 });
  const tp = at(6, 'lambi'), tb = at(6, 'band'); const k = clamp((t - S(6) - 0.4) / Math.max(0.6, tb - S(6) - 0.4));
  // candle draws its dive and then its recovery
  const dive = clamp(k * 2), back = clamp(k * 2 - 1); const c = { o: 102.4, c: dive < 1 ? lerp(102.4, 98.4, dive) : lerp(98.4, 102.0, back), h: 102.9, l: lerp(102.4, 98.4, dive) };
  C.draw(ctx, [c], B, { N: 1, bodyW: 0.3, wickW: 12, color: [back > 0.6 ? RED : RED] });
  if (t > tp) { P.arrow(ctx, 900, C.Y(98.6, B), 600, C.Y(98.6, B), YEL, ramp(t, tp, 0.4), 10, 621); label(ctx, 'LAMBI POONCHH', 860, C.Y(98.6, B) + 70, YEL, { size: 44, alpha: ramp(t, tp, 0.3) }); }
  if (t > tb - 0.1) { checkMark(ctx, 860, C.Y(102.2, B), clamp((t - tb) / 0.35), 1.8, 622); label(ctx, 'CLOSE UPAR', 860, C.Y(102.2, B) - 70, GRN, { size: 46, alpha: ramp(t, tb, 0.3) }); H.hit('pop', tb + 0.05, 0.3); }
}
function s7(ctx, t) { // Jaldbaazi mein becho mat. Sweep ke baad ki pehli mazboot hari candle ka intezaar karo.
  const tm = at(7, 'mat'); man(ctx, t, 230, 1460, t > tm ? 'worried' : 'shock', [[90, -60], [70, -20]], 9, 0.62, { lean: t > tm ? -8 : 6 });
  P.slip(ctx, 'SELL', 430, 1170, RED, pop(t, S(7) + 0.1, 0.3), 631, 0.1); crossMark(ctx, 430, 1170, clamp((t - tm) / 0.35), 2.2, 632); if (t > tm) H.hit('error', tm + 0.05, 0.3);
  const B = { x0: 460, x1: 1000, top: 420, bot: 1000, min: 97, max: 107 };
  const th = at(7, 'hari'); C.draw(ctx, [SWEEP, { o: 102.0, c: 105.8, h: 106.2, l: 101.8 }], B, { n: 1 + clamp((t - th + 0.2) / 0.7), N: 3, bodyW: 0.55, wickW: 8 });
  C.level(ctx, C.Y(LOW, B), 460, 1000, { c: SLATE, w: 5 });
  if (t > th + 0.4) { checkMark(ctx, 900, 480, clamp((t - th - 0.4) / 0.35), 1.8, 633); label(ctx, 'MAZBOOT HARI', 730, 1080, GRN, { size: 50, alpha: ramp(t, th + 0.3, 0.3) }); }
  w(ctx, 'JALDBAAZI NAHI', 540, 300, S(7), t, { size: 80, c: RED });
}
function s8(ctx, t) { // Aur apna stop loss, sabki tarah theek low ke neeche mat rakho. Thodi jagah do, aur position chhoti rakho.
  C.draw(ctx, BASE, CB, { n: 11, N, bodyW: 0.6, dim: () => true }); C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 5 });
  const ts = at(8, 'sabki'), tj = at(8, 'jagah'), tc = at(8, 'chhoti');
  pills(ctx, t, S(8), 6, yy(LOW) + 40); crossMark(ctx, 820, yy(LOW) + 50, clamp((t - ts - 0.4) / 0.35), 1.6, 641); label(ctx, 'SABKI TARAH', 820, yy(LOW) + 130, RED, { size: 36, alpha: ramp(t, ts, 0.3) });
  if (t > tj - 0.1) { const y2 = yy(97.8); C.level(ctx, y2, 80, 1000, { c: GRN, w: 7, prog: ramp(t, tj, 0.5) }); P.pill(ctx, 'AAPKA SL', 820, y2 + 2, GRN, pop(t, tj, 0.3), 34);
    P.arrow(ctx, 640, yy(LOW) + 8, 640, y2 - 10, YEL, ramp(t, tj + 0.2, 0.4), 6, 642); label(ctx, 'JAGAH', 740, (yy(LOW) + y2) / 2 + 12, YEL, { size: 38, alpha: ramp(t, tj + 0.3, 0.3) }); }
  if (t > tc - 0.1) { const k = ramp(t, tc, 0.6); scaleIn(ctx, 1, 260, 1400, () => { box(ctx, -170 * lerp(1, 0.55, k), -90 * lerp(1, 0.55, k), 340 * lerp(1, 0.55, k), 180 * lerp(1, 0.55, k), { fill: '#e8f3ec', c: GRN, lw: 6, seed: 643 }); text(ctx, 'QTY', 0, 16, { size: 50 * lerp(1, 0.7, k), c: GRN }); });
    label(ctx, 'CHHOTI POSITION', 680, 1420, GRN, { size: 44, alpha: ramp(t, tc, 0.3) }); }
}
function s9(ctx, t) { // Har baar aisa nahi hota. Kabhi low sach mein toot'ta hai. Isliye candle band hone ka intezaar hi aapki suraksha hai.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 });
  const DN = C.mk([101.6, 100.2, 99, 98.1], 44, { open: 102.4, wick: 0.25 }); const ts = at(9, 'sach');
  C.draw(ctx, [...BASE, ...DN], CB, { n: 11 + clamp((t - ts + 0.3) / 1.0) * 4, N, bodyW: 0.6 }); C.level(ctx, yy(LOW), 80, 1000, { c: SLATE, w: 5 });
  w(ctx, 'HAR BAAR NAHI', 540, 330, S(9), t, { size: 84, c: NAVY });
  if (t > ts) label(ctx, 'SACH MEIN TOOTA', 760, yy(97.4) + 70, RED, { size: 44, alpha: ramp(t, ts, 0.3) });
  const tr = at(9, 'suraksha'); if (t > at(9, 'isliye') - 0.1) { const k = pop(t, at(9, 'isliye'), 0.4); P.stopwatch(ctx, 230, 1240, 110, clamp((t - at(9, 'isliye')) / 1.6), 'CLOSE', k, 651);
    if (t > tr - 0.1) scaleIn(ctx, pop(t, tr, 0.35), 520, 1240, () => { fillPoly(ctx, [[0, -110], [90, -70], [80, 40], [0, 110], [-80, 40], [-90, -70]], BLUE, 652, 0.3); }); if (t > tr + 0.2) { checkMark(ctx, 520, 1240, clamp((t - tr - 0.2) / 0.3), 2, 653); label(ctx, 'SURAKSHA', 520, 1420, BLUE, { size: 48 }); } }
}
function s10(ctx, t) { // Aapka stop loss kitni baar aise kata hai? Comment karo.
  w(ctx, 'KITNI BAAR?', 540, 320, S(10), t, { size: 96, c: NAVY });
  for (let i = 0; i < 5; i++) { const k = pop(t, S(10) + 0.2 + i * 0.12, 0.25); P.pill(ctx, 'SL HIT', 180 + i * 180, 620, RED, k, 28); }
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
