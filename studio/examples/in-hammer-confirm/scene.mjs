// 7% Club trading lesson, 27 Dec 2026 (pending owner's yes): a hammer needs confirmation.
// Steve Nison, Japanese Candlestick Charting Techniques (1991): a hammer in a downtrend is stronger with bullish confirmation
// in the next session (a close above the hammer's real body); a later close under the hammer's low voids it. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Steve Nison, Japanese Candlestick Charting Techniques (1991). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, marks, sweat } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const FALL = C.mk([131, 128.4, 129.2, 125.6, 122.8, 123.6, 119.4, 116.2, 117, 112.8, 109.6, 110.2, 106.4, 104.4], 27, { wick: 0.25, open: 130 });
const HAM = { o: 104.4, c: 105.6, h: 106.1, l: 96.2 };
const GOOD = { o: 105.8, c: 110.8, h: 111.6, l: 105.2 }, BAD = { o: 105.2, c: 94.6, h: 105.8, l: 93.8 };
const B = { x0: 40, x1: 1040, top: 520, bot: 1320, min: 92, max: 133 }, N = 17;
const chart = (ctx, n, extra = [], o = {}) => C.draw(ctx, [...FALL, HAM, ...extra], B, { n, N, ...o });
const XH = C.X(FALL.length, B, N);
// one big hammer drawn by hand, x = centre, s = pixels per price unit, base price 100 at y0
const bigHam = (ctx, x, y0, s, k = 1, d = HAM) => { const Yp = p => y0 - (p - 100) * s; const lo = lerp(d.o, d.l, k);
  ctx.save(); ctx.strokeStyle = GRN; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, Yp(d.h)); ctx.lineTo(x, Yp(Math.min(lo, d.o))); ctx.stroke();
  ctx.fillStyle = GRN; ctx.fillRect(x - 70, Yp(d.c), 140, Math.max(8, Yp(d.o) - Yp(d.c))); ctx.restore(); return Yp; };

function s0(ctx, t) { // Girte share mein hammer candle dikhi, aur aapne turant khareed liya? Yahin trap hai.
  const th = at(0, 'hammer'), n = Math.min(FALL.length + 1, 4 + clamp((t - S(0)) / Math.max(0.6, th - S(0))) * (FALL.length - 3));
  chart(ctx, n); w(ctx, 'GIRTA SHARE', 540, 320, S(0), t, { size: 80, c: RED, dur: 0.4 });
  if (t > th) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(XH, C.Y(101, B), 100 * pop(t, th, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    label(ctx, 'HAMMER', XH, C.Y(HAM.l, B) + 140, YEL, { size: 50, alpha: ramp(t, th, 0.3) }); }
  const tk = at(0, 'khareed'); if (t > tk - 0.2) { man(ctx, t, 300, 1430, t > at(0, 'trap') ? 'shock' : 'grin', [[-140, -160], [40, 10]], 11, 0.6);
    scaleIn(ctx, pop(t, tk, 0.3), 330, 1080, () => { box(ctx, -110, -50, 220, 100, { fill: GRN, c: GRN, lw: 4, seed: 12 }); text(ctx, 'BUY', 0, 18, { size: 56, c: '#ffffff' }); }); }
  stamp(ctx, 'TRAP!', 760, 1100, at(0, 'trap'), t, { size: 140, c: RED, rot: -0.08 });
}
function s1(ctx, t) { // Hammer mein body chhoti hoti hai, aur neeche lambi poonchh.
  const k = clamp((t - S(1)) / 0.6), Yp = bigHam(ctx, 540, 900, 60, k);
  w(ctx, 'HAMMER KI BANAAVAT', 540, 320, S(1), t, { size: 72, c: NAVY, dur: 0.45 });
  const tb = at(1, 'body'); if (t > tb) { strokePath(ctx, [[640, Yp(HAM.c)], [700, Yp(HAM.c) - 40], [760, Yp(HAM.c) - 40]], { w: 6, c: BLUE, seed: 21, prog: ramp(t, tb, 0.3) });
    label(ctx, 'BODY CHHOTI', 860, Yp(HAM.c) - 30, BLUE, { size: 48, alpha: ramp(t, tb + 0.2, 0.3) }); }
  const tp = at(1, 'lambi'); if (t > tp) { const x = 620; strokePath(ctx, [[x, Yp(HAM.o)], [x + 30, Yp(HAM.o)], [x + 30, Yp(HAM.l)], [x, Yp(HAM.l)]], { w: 6, c: YEL, seed: 22, prog: ramp(t, tp, 0.4) });
    label(ctx, 'LAMBI', 760, (Yp(HAM.o) + Yp(HAM.l)) / 2 - 10, YEL, { size: 52, alpha: ramp(t, tp + 0.2, 0.3) }); label(ctx, 'POONCHH', 790, (Yp(HAM.o) + Yp(HAM.l)) / 2 + 50, YEL, { size: 52, alpha: ramp(t, tp + 0.3, 0.3) }); }
}
function s2(ctx, t) { // Matlab neeche bikvaali aayi, par khareedaar, keemat wapas upar le aaye.
  const tb = at(2, 'bikvaali'), tk = at(2, 'khareedaar'), Yp = p => 900 - (p - 100) * 60;
  const p = t < tk ? lerp(HAM.o, HAM.l, ss(clamp((t - tb + 0.2) / Math.max(0.5, tk - tb)))) : lerp(HAM.l, HAM.c, ss(clamp((t - tk) / 1.2)));
  ctx.save(); ctx.strokeStyle = GRN; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, Yp(Math.max(p, HAM.h))); ctx.lineTo(540, Yp(Math.min(t < tk ? p : HAM.l, HAM.o))); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = p >= HAM.o ? GRN : RED; ctx.fillRect(470, Yp(Math.max(p, HAM.o)), 140, Math.max(8, Math.abs(Yp(p) - Yp(HAM.o)))); ctx.restore();
  if (t > tb && t < tk + 0.4) { man(ctx, t, 220, 1460, 'angry', [[-40, 120], [40, 120]], 31, 0.6, { lean: 15, c: RED }); label(ctx, 'BECHNE WAALE', 220, 1150, RED, { size: 40 });
    fillPoly(ctx, [[330, 1250], [390, 1250], [360, 1320]], RED, 33, 0.2); }
  if (t > tk) { man(ctx, t, 860, 1460, 'grin', [[-150, -170], [150, -170]], 41, 0.6, { c: GRN }); label(ctx, 'KHAREEDAAR', 860, 1150, GRN, { size: 40 });
    fillPoly(ctx, [[690, 1320], [750, 1320], [720, 1250]], GRN, 43, 0.2); }
  w(ctx, t < tk ? 'NEECHE BIKVAALI' : 'WAPAS UPAR', 540, 320, t < tk ? tb : tk, t, { size: 84, c: t < tk ? RED : GRN, dur: 0.4 });
}
function s3(ctx, t) { // Par Steve Nison, jinhone candlestick ko Paschim mein mashhoor kiya, kehte hain: confirmation ka wait karo.
  w(ctx, 'STEVE NISON', 540, 320, at(3, 'steve'), t, { size: 90, c: NAVY, dur: 0.45 });
  scaleIn(ctx, pop(t, at(3, 'candlestick'), 0.4), 330, 820, () => book(ctx, 0, 0, 1.05, 50, ['JAPANESE', 'CANDLESTICK', 'CHARTING', 'TECHNIQUES'], 'STEVE NISON, 1991', '#7a2f2f'));
  const tw = at(3, 'confirmation'); if (t > tw - 0.2) scaleIn(ctx, pop(t, tw, 0.4), 780, 820, () => { // hourglass
    const f = clamp((t - tw) / 2.5); fillPoly(ctx, [[-90, -170], [90, -170], [0, 0]], '#ead9a6', 61, 0.2); fillPoly(ctx, [[0, 0], [-90, 170], [90, 170]], '#ead9a6', 62, 0.2);
    ctx.save(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(-90 * (1 - f), -170 + 170 * f); ctx.lineTo(90 * (1 - f), -170 + 170 * f); ctx.lineTo(0, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-90 * f, 170 - 170 * f); ctx.lineTo(90 * f, 170 - 170 * f); ctx.lineTo(90, 170); ctx.lineTo(-90, 170); ctx.fill(); ctx.restore();
    strokePath(ctx, [[-110, -175], [110, -175]], { w: 10, c: SLATE, seed: 63 }); strokePath(ctx, [[-110, 175], [110, 175]], { w: 10, c: SLATE, seed: 64 }); });
  w(ctx, 'CONFIRMATION KA WAIT', 540, 1240, tw, t, { size: 66, c: BLUE, dur: 0.5 });
}
function s4(ctx, t) { // Agli candle, hammer ki body ke upar band ho, tabhi signal pakka.
  const ta = at(4, 'agli'), k = clamp((t - ta) / 1.0); chart(ctx, FALL.length + 1 + k, [GOOD], { dim: i => i < FALL.length - 4 });
  const yb = C.Y(HAM.c, B); C.level(ctx, yb, XH - 80, XH + 200, { c: BLUE, w: 6, prog: ramp(t, at(4, 'body'), 0.4) });
  label(ctx, 'BODY KE UPAR', XH - 150, yb + 80, BLUE, { size: 42, alpha: ramp(t, at(4, 'body'), 0.3) });
  const tp = at(4, 'pakka'); checkMark(ctx, 760, 620, clamp((t - tp) / 0.35), 1.6, 71); label(ctx, 'SIGNAL PAKKA', 760, 800, GRN, { size: 56, alpha: ramp(t, tp, 0.3) });
  w(ctx, 'AGLI CANDLE', 540, 320, S(4), t, { size: 84, c: GRN, dur: 0.4 });
}
function s5(ctx, t) { // Aur agli candle, hammer ka low tod de, to woh trap tha. Wahin bahar.
  const ta = at(5, 'agli'), k = clamp((t - ta) / 1.0); chart(ctx, FALL.length + 1 + k, [BAD], { dim: i => i < FALL.length - 4 });
  const yl = C.Y(HAM.l, B); C.level(ctx, yl, XH - 120, XH + 200, { c: RED, w: 6, prog: ramp(t, at(5, 'low'), 0.4) });
  label(ctx, 'HAMMER KA LOW', XH - 230, yl + 10, RED, { size: 42, alpha: ramp(t, at(5, 'low'), 0.3) });
  stamp(ctx, 'TRAP', 700, 700, at(5, 'trap'), t, { size: 130, c: RED, rot: -0.06 });
  const tb = at(5, 'bahar'); if (t > tb) { man(ctx, t, lerp(560, 300, ss(clamp((t - tb) / 0.8))), 1460, 'worried', [[-120, -40], [-140, 20]], 81, 0.55, { lean: -12 }); label(ctx, 'BAHAR', 300, 1180, RED, { size: 60, alpha: ramp(t, tb, 0.3) }); }
  w(ctx, 'LOW TOOTA', 540, 320, S(5), t, { size: 84, c: RED, dur: 0.4 });
}
function s6(ctx, t) { // Aap hammer pe turant khareedte ho, ya agli candle ka wait karte ho? Comment karo.
  w(ctx, 'TURANT YA WAIT?', 540, 320, S(6), t, { size: 84, c: NAVY, dur: 0.45 });
  bigHam(ctx, 300, 820, 28, clamp((t - S(6)) / 0.5));
  scaleIn(ctx, pop(t, at(6, 'turant'), 0.35), 720, 600, () => { box(ctx, -190, -70, 380, 140, { fill: '#ffffff', c: SLATE, lw: 6, seed: 91 }); text(ctx, 'TURANT', 0, 20, { size: 60, c: SLATE }); });
  scaleIn(ctx, pop(t, at(6, 'wait'), 0.35), 720, 820, () => { box(ctx, -190, -70, 380, 140, { fill: '#e6f4ec', c: GRN, lw: 6, seed: 92 }); text(ctx, 'WAIT', 0, 20, { size: 60, c: GRN }); });
  cta(ctx, t, at(6, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
