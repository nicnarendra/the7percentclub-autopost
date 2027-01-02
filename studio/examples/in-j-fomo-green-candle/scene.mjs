// 7% Club Short (9 Jan 2027): the FOMO trap on a big green candle, and the 50% retrace entry. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Illustrative chart. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble, fillPoly, coinStack, sweat, marks } = R;
const { w, stamp, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const B = { x0: 90, x1: 990, top: 560, bot: 1300, min: 96, max: 122 }, N = 11;
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const K0 = [{ o: 100, c: 100.8, h: 101.3, l: 99.6 }, { o: 100.8, c: 100.3, h: 101.2, l: 99.8 }, { o: 100.3, c: 101.2, h: 101.6, l: 100 }, { o: 101.2, c: 100.9, h: 101.7, l: 100.5 }, { o: 100.9, c: 102, h: 102.4, l: 100.7 }];
const BIG = { o: 102, c: 114, h: 115, l: 101.5 }, MID = 108;
const TRAP = [{ o: 114, c: 110.5, h: 114.6, l: 110 }, { o: 110.5, c: 105, h: 111, l: 104.2 }];
const HOLD = [{ o: 114, c: 110, h: 114.5, l: 109.6 }, { o: 110, c: 108.6, h: 110.4, l: 107.9 }, { o: 108.6, c: 109.6, h: 110, l: 108.1 }, { o: 109.6, c: 114.5, h: 115, l: 109.3 }, { o: 114.5, c: 118.5, h: 119.2, l: 114 }];
const FAIL = [{ o: 114, c: 110, h: 114.5, l: 109.6 }, { o: 110, c: 106, h: 110.4, l: 105.6 }, { o: 106, c: 103, h: 106.6, l: 102.4 }];
const cds = (ctx, list, n = list.length, o = {}) => C.draw(ctx, list, B, { N, n, ...o });
const base = (ctx, t, t0 = -9, dur = 0.8) => cds(ctx, [...K0, BIG], 5 + clamp((t - t0) / dur));
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
// a city bus; x,y = centre of the body
function bus(ctx, x, y, s, label, col, seed) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -230, -110, 460, 190, { fill: col, c: SLATE, lw: 6, seed });
  for (let i = 0; i < 4; i++) box(ctx, -205 + i * 100, -90, 80, 70, { fill: '#dff0fb', c: SLATE, lw: 4, seed: seed + 1 + i });
  ctx.fillStyle = '#1f2633'; [[-140, 82], [140, 82]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 34, 0, 7); ctx.fill(); });
  text(ctx, label, 0, 50, { size: 44, c: '#ffffff' }); ctx.restore(); }
// a rope net dropping over someone
function net(ctx, x, y, k) { if (k <= 0) return; const yy = lerp(y - 500, y, clamp(k)); ctx.save(); ctx.strokeStyle = SLATE; ctx.lineWidth = 5;
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 45, yy - 260); ctx.quadraticCurveTo(x + i * 52, yy - 80, x + i * 40, yy + 20); ctx.stroke(); }
  for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.moveTo(x - 190 + j * 6, yy - 240 + j * 50); ctx.quadraticCurveTo(x, yy - 210 + j * 52, x + 190 - j * 6, yy - 240 + j * 50); ctx.stroke(); }
  ctx.restore(); }

function s0(ctx, t) { // Badi hari candle dekhkar khareeda, aur agle hi minute, market palat gaya? Ye ek jaal hai.
  const tk = at(0, 'khareeda'), tp = at(0, 'palat'), tj = at(0, 'jaal');
  base(ctx, t, S(0) + 0.2, 0.9); if (t > tp - 0.1) { cds(ctx, [...K0, BIG, ...TRAP], 6 + clamp((t - tp + 0.1) / 0.9) * 2); H.hit('drop', tp, 0.4, 'turn'); }
  const top = [xs(5), ys(115)];
  if (t > tk - 0.2) { const k = ramp(t, tk - 0.2, 0.5); J.runner(ctx, t, lerp(160, top[0] - 90, k), lerp(1460, top[1] - 10, k), 0.45, CH, t > tp ? 'shock' : 'grin', 11); P.slip(ctx, 'BUY', top[0] + 80, top[1] - 120, GRN, pop(t, tk, 0.3), 12, -0.1); }
  if (t > tp) sweat(ctx, top[0] - 50, top[1] - 180, 1, t);
  net(ctx, top[0] - 90, top[1] + 10, ramp(t, tj - 0.1, 0.4)); if (t > tj) H.hit('drop', tj, 0.45);
  w(ctx, 'BADI CANDLE PAR KHAREEDA?', 540, 330, S(0), t, { size: 68, c: NAVY });
}
function s1(ctx, t) { // Iska naam hai, FOMO trap. Chhoot jaane ka darr.
  const tc = at(1, 'chhoot');
  const k = ramp(t, S(1), 3.2); bus(ctx, lerp(560, 1250, k), 1050, 1, 'RALLY', GRN, 21);
  J.runner(ctx, t, lerp(240, 480, k), 1270, 0.6, CH, t > tc ? 'worried' : 'shock', 22, 12);
  if (t > tc) { sweat(ctx, lerp(240, 480, k) - 30, 1120, 1.2, t); bubble(ctx, 330, 800, 320, 100, 'RUKO! MAIN BHI!', pop(t, tc, 0.3), '#fff8de', 23, 38); }
  stamp(ctx, 'FOMO TRAP', 540, 340, S(1) + 0.1, t, { size: 130, c: RED });
  label(ctx, 'FEAR OF MISSING OUT', 540, 470, DIM, { size: 44, alpha: ramp(t, S(1) + 0.5, 0.3) });
}
function s2(ctx, t) { // Badi candle tab banti hai, jab bahut se log ek saath khareedte hain.
  const tb = at(2, 'bahut'), tk = at(2, 'khareedte');
  cds(ctx, [...K0, BIG], 5 + clamp((t - tb) / 1.4));
  P.crowd(ctx, t, 150, 1470, 7, 130, 0.42, GRN, 'grin', t > tb ? 18 : 0, 31);
  for (let i = 0; i < 7; i++) P.slip(ctx, 'BUY', 150 + i * 130, 1270 - (i % 2) * 50, GRN, pop(t, tk + i * 0.08, 0.25) * 0.6, 32 + i, (i - 3) * 0.05);
  if (t > tk) H.hit('coin', tk, 0.3);
  w(ctx, 'SAB EK SAATH', 540, 330, S(2), t, { size: 100, c: GRN });
}
function s3(ctx, t) { // Par jo sabse aakhir mein khareedta hai, wo sabse oonche bhaav par phansta hai.
  const ta = at(3, 'aakhir'), tp = at(3, 'phansta');
  base(ctx, t);
  const x5 = xs(5), yT = ys(115);
  [0, 1, 2].forEach(i => man(ctx, t, x5 - 160 - i * 110, lerp(1300, 1000, i / 3) + 180, 'grin', [[-30, -20], [60, 90]], 41 + i, 0.42));
  const k = ramp(t, ta, 0.9); const y = lerp(1240, yT - 10, k);
  man(ctx, t, x5 + 40, y, t > tp ? 'shock' : 'grin', t > tp ? [[-130, -160], [130, 160]] : [[-50, -100], [50, 100]], 45, 0.45);
  if (t > ta) J.tag(ctx, 'AAKHRI KHAREEDAAR', [5, 115], B, N, RED, pop(t, ta + 0.4, 0.3), -180, 40);
  if (t > tp) { marks(ctx, x5 + 90, y - 140, 1.2, 46); H.hit('error', tp, 0.3); }
  w(ctx, 'SABSE OONCHA BHAAV', 540, 330, S(3), t, { size: 88, c: RED });
}
function s4(ctx, t) { // Usi waqt pehle waale, munaafa book karte hain. Aur bhaav wapas aata hai.
  const tm = at(4, 'munaafa'), tw = at(4, 'wapas');
  cds(ctx, [...K0, BIG, ...TRAP], 6 + clamp((t - tw + 0.2) / 1) * 2);
  for (let i = 0; i < 3; i++) { const k = ramp(t, tm + i * 0.15, 1.4); man(ctx, t, lerp(300 - i * 100, -80 - i * 100, k), 1470, 'happy', [[-20, -10], [70, 40]], 51 + i, 0.42); coinStack(ctx, lerp(300 - i * 100, -80 - i * 100, k) + 45, 1400, 4, 0.7, 55 + i); }
  if (t > tm) H.hit('coin', tm, 0.35, 'profit');
  const yy = t > tw ? lerp(ys(115), 1400, ramp(t, tw, 0.9)) : ys(115);
  man(ctx, t, xs(5) + 40, yy, 'cry', [[-150, -170], [150, 170]], 57, 0.45);
  w(ctx, 'PEHLE WAALE BECH GAYE', 540, 330, S(4), t, { size: 80, c: NAVY });
}
function s5(ctx, t) { // To candle ke peechhe mat bhaago. Uska aadha hissa naapo.
  const tm = at(5, 'mat'), ta = at(5, 'aadha');
  base(ctx, t);
  if (t < ta - 0.1) { J.runner(ctx, t, lerp(120, 500, ramp(t, S(5), 1.2)), 1470, 0.5, CH, 'worried', 61, 12); if (t > tm) { crossMark(ctx, 700, 1300, clamp((t - tm) / 0.3), 3, 62); P.pill(ctx, 'MAT BHAAGO', 700, 1430, RED, pop(t, tm, 0.3), 46); } }
  else { const k = ramp(t, ta, 0.7); const x = xs(5) + 110; // a ruler held up beside the candle
    box(ctx, x - 22, ys(115), 44, (ys(101.5) - ys(115)) * k, { fill: '#f3d98a', c: SLATE, lw: 4, seed: 63 });
    for (let i = 0; i <= 10; i++) if (i / 10 <= k) strokePath(ctx, [[x - 22, lerp(ys(115), ys(101.5), i / 10)], [x - 4, lerp(ys(115), ys(101.5), i / 10)]], { w: 3, c: SLATE, seed: 64 + i });
    if (k > 0.98) { C.level(ctx, ys(MID), xs(2), B.x1, { c: BLUE, w: 6, prog: ramp(t, ta + 0.7, 0.5) }); label(ctx, '50%', xs(2) - 10, ys(MID) - 16, BLUE, { size: 54, alpha: ramp(t, ta + 0.8, 0.3) }); }
    J.pointer(ctx, t, 820, 1470, 0.5, CH, x, ys(MID), 'neutral', 65); }
  w(ctx, 'AADHA NAAPO', 540, 330, S(5), t, { size: 110, c: BLUE });
}
function s6(ctx, t) { // Agar bhaav aadhe tak lautkar, wahan tik jaaye, to khareedaar ab bhi mazboot hain.
  const tt = at(6, 'tik'), tm = at(6, 'mazboot');
  cds(ctx, [...K0, BIG, ...HOLD], 6 + clamp((t - S(6)) / Math.max(0.8, tt - S(6))) * 3);
  C.level(ctx, ys(MID), xs(2), B.x1, { c: BLUE, w: 6 }); label(ctx, '50%', xs(2) - 10, ys(MID) - 16, BLUE, { size: 54 });
  if (t > tt) { P.band(ctx, xs(5.5), xs(9), ys(MID - 0.6), ys(MID + 0.6), GRN, 0.3); J.tag(ctx, 'TIK GAYA', [7, 107.9], B, N, GRN, pop(t, tt, 0.3), 80, 44); }
  if (t > tm - 0.2) { const f = Math.abs(Math.sin(t * 4)) * 20; man(ctx, t, 540, 1480, 'grin', [[-100 - f, -160 - f], [100 + f, 160 + f]], 66, 0.55); H.hit('pop', tm, 0.3); }
  w(ctx, 'KHAREEDAAR MAZBOOT', 540, 330, S(6), t, { size: 86, c: GRN });
}
function s7(ctx, t) { // Wahan entry lo. Aur stop loss, badi candle ke neeche.
  const te = at(7, 'entry'), ts = at(7, 'stop');
  const n = 9 + clamp((t - ts - 0.6) / 1.4) * 2; cds(ctx, [...K0, BIG, ...HOLD], n);
  C.level(ctx, ys(MID), xs(2), B.x1, { c: BLUE, w: 5 });
  if (t > te) { J.dot(ctx, [8, 109], B, N, GRN, pop(t, te, 0.3), 18); P.slip(ctx, 'ENTRY', xs(8), ys(109) + 110, GRN, pop(t, te, 0.3), 71); H.hit('click', te, 0.3); }
  if (t > ts) { C.level(ctx, ys(101.2), xs(4), B.x1, { c: RED, w: 6, prog: ramp(t, ts, 0.5) }); label(ctx, 'STOP LOSS', xs(8), ys(101.2) + 60, RED, { size: 46, alpha: ramp(t, ts + 0.3, 0.3) }); }
  J.runner(ctx, t, 200, 1470, 0.45, CH, 'grin', 72, t > te ? 9 : 0);
  w(ctx, 'ENTRY YAHAN', 540, 330, S(7), t, { size: 110, c: GRN });
}
function s8(ctx, t) { // Agar bhaav aadhe se bhi neeche gir jaaye, to ye chaal thak chuki thi. Aap bach gaye.
  const tg = at(8, 'gir'), tt = at(8, 'thak'), tb = at(8, 'bach');
  cds(ctx, [...K0, BIG, ...FAIL], 6 + clamp((t - S(8)) / Math.max(0.8, tg - S(8) + 0.5)) * 3);
  C.level(ctx, ys(MID), xs(2), B.x1, { c: BLUE, w: 5 }); label(ctx, '50%', xs(2) - 10, ys(MID) - 16, BLUE, { size: 54 });
  if (t > tt) { const f = Math.sin(t * 3) * 6; man(ctx, t, 760, 1490, 'dizzy', [[-10, 10 + f], [10, -10 - f]], 81, 0.5, { lean: 24 }); label(ctx, 'CHAAL THAKI', 760, 1180, RED, { size: 40 }); sweat(ctx, 800, 1260, 1, t); }
  if (t > tb - 0.1) { man(ctx, t, 280, 1490, 'happy', [[-30, -20], [110, 150]], 82, 0.5); checkMark(ctx, 280, 1180, clamp((t - tb) / 0.3), 2.4, 83); H.hit('bell', tb, 0.3, 'relief'); }
  w(ctx, t > tb - 0.1 ? 'AAP BACH GAYE' : 'AADHE SE NEECHE', 540, 330, t > tb - 0.1 ? tb : S(8), t, { size: 96, c: t > tb - 0.1 ? GRN : RED });
}
function s9(ctx, t) { // Yaad rakho. Bus chhoot jaaye, to agli aati hai. Galat bus mein, mat chadho.
  const tc = at(9, 'chhoot'), ta = at(9, 'agli'), tg = at(9, 'galat');
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 });
  strokePath(ctx, [[40, 1330], [1040, 1330]], { w: 8, c: SLATE, seed: 91 }); // road
  box(ctx, 840, 820, 24, 510, { fill: SLATE, c: SLATE, lw: 3, seed: 92 }); box(ctx, 760, 800, 190, 90, { fill: YEL, c: SLATE, lw: 4, seed: 93 }); text(ctx, 'BUS STOP', 855, 860, { size: 36, c: SLATE });
  if (t < ta) bus(ctx, lerp(420, -420, ramp(t, tc, 1.2)), 1150, 1, 'RALLY 1', RED, 94);
  else bus(ctx, lerp(1400, 440, ramp(t, ta, 1.1)), 1150, 1, 'RALLY 2', GRN, 95);
  man(ctx, t, 940, 1330, t > ta ? 'grin' : 'neutral', [[-20, -10], [20, 10]], 96, 0.55);
  if (t > tg) { crossMark(ctx, 240, 640, clamp((t - tg) / 0.3), 2.5, 97); label(ctx, 'JALDI KI BUS', 240, 760, RED, { size: 40 }); }
  w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 100, c: NAVY });
}
function s10(ctx, t) { // Aap badi candle par entry lete ho, ya intezaar? Comment karo.
  w(ctx, 'ENTRY YA INTEZAAR?', 540, 330, S(10), t, { size: 90, c: NAVY });
  P.pill(ctx, 'TURANT ENTRY', 300, 700, RED, pop(t, S(10) + 0.2, 0.3), 46); P.pill(ctx, '50% PAR', 780, 700, GRN, pop(t, at(10, 'intezaar'), 0.3), 46);
  J.waiter(ctx, t, 780, 1000, 0.5, CH, 'smug', 101); J.runner(ctx, t, 300 + wob(t, 3, 20), 1000, 0.5, CH, 'worried', 102);
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
