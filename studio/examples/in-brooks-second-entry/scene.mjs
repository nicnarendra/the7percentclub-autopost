// 7% Club trading lesson, 22 Dec 2026 (pending owner's yes): Al Brooks' second entry.
// Al Brooks, Trading Price Action (Trends / Trading Ranges / Reversals, Wiley 2012): most attempts to break out of a trading range fail;
// second entries are more reliable because traders trapped on the first attempt have to get out. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Al Brooks, Trading Price Action series (Wiley). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const B = { x0: 70, x1: 1010, top: 520, bot: 1300, min: 94, max: 118 };
const LV = 110, LY = C.Y(LV, B);
const FAKE = C.mk([103, 107.5, 102.5, 108.4, 104, 107, 112.6, 108.2, 104.5, 101.8], 31); // first breakout fails
const PATH = [[0, 102], [1.2, 107.5], [2.4, 103], [3.6, 108.5], [4.8, 111.8], [6, 105.6], [7.2, 112.2], [8.4, 109.6], [9.6, 114], [11, 117]];
const NP = 12;
const jumper = (ctx, t, x, y, k, seed, mood) => man(ctx, t, x, y - Math.sin(clamp(k) * Math.PI) * 120, mood, k > 0 && k < 1 ? [[-120, -150], [120, -150]] : [[-30, 10], [30, -10]], seed, 0.5);

function s0(ctx, t) { // Breakout dekhkar trade liya, aur keemat wapas gir gayi?
  const tg = at(0, 'gir'), n = t < tg ? lerp(5, 7, clamp((t - S(0)) / Math.max(0.4, tg - S(0) - 0.3))) : 7 + clamp((t - tg) / 0.9) * 3;
  C.level(ctx, LY, B.x0, B.x1, { c: SLATE }); label(ctx, 'RESISTANCE', 880, LY - 22, SLATE, { size: 32 });
  C.draw(ctx, FAKE, B, { n, N: 10 });
  if (n > 6.5) label(ctx, 'BREAKOUT!', C.X(6, B, 10), C.Y(115, B) - 30, GRN, { size: 52 });
  jumper(ctx, t, 230, 1470, (t - S(0) - 0.6) / 0.7, 3, t > tg ? 'shock' : 'grin');
  if (t > tg) { stamp(ctx, 'WAPAS GIRA', 660, 330, tg + 0.2, t, { size: 100, c: RED }); marks(ctx, 230, 1270, 0.9, 4); }
  else text(ctx, 'BREAKOUT = BUY?', 540, 330, { size: 84, c: NAVY, alpha: ramp(t, S(0), 0.3) });
}
function s1(ctx, t) { // Price action ke mashhoor trader, Al Brooks kehte hain, range se bahar nikalne ki zyaadatar koshishein, fail hoti hain.
  w(ctx, 'AL BROOKS', 540, 290, S(1), t, { size: 96, c: NAVY, dur: 0.35 });
  const tb = S(1) + 0.3; ['TRENDS', 'RANGES', 'REVERSALS'].forEach((s, i) => { const k = pop(t, tb + i * 0.15, 0.35); scaleIn(ctx, k, 540, 470 + i * 86, () => {
    box(ctx, -300, -38, 600, 76, { fill: ['#2f4f7a', '#7a2f2f', '#2f6b4f'][i], c: SLATE, lw: 5, seed: 10 + i }); text(ctx, 'TRADING PRICE ACTION: ' + s, 0, 14, { size: 30, c: '#ffffff' }); }); });
  const tz = at(1, 'zyaadatar'); // five tries hit a wall, only one gets through
  box(ctx, 120, 820, 840, 30, { fill: '#cfd6e2', c: SLATE, lw: 5, seed: 20 }); label(ctx, 'RANGE KI CHHAT', 540, 900, SLATE, { size: 34 });
  for (let i = 0; i < 5; i++) { const t0 = tz + i * 0.22, f = clamp((t - t0) / 0.6); if (f <= 0) continue; const x = 200 + i * 170, ok = i === 3;
    const y = ok ? lerp(1260, 760, ss(f)) : f < 0.5 ? lerp(1260, 860, ss(f * 2)) : lerp(860, 1140, ss((f - 0.5) * 2));
    strokePath(ctx, [[x, 1270], [x, y]], { w: 10, c: ok ? GRN : RED, seed: 30 + i }); fillPoly(ctx, [[x - 26, y + 30], [x, y - 8], [x + 26, y + 30]], ok ? GRN : RED, 40 + i, 0.3);
    if (!ok && f >= 1) crossMark(ctx, x, 1320, 1, 1.2, 50 + i); if (ok && f >= 1) checkMark(ctx, x, 1320, 1, 1.2, 55); }
  stamp(ctx, 'ZYAADATAR FAIL', 540, 1490, at(1, 'fail'), t, { size: 84, c: RED });
}
function s2(ctx, t) { // Pehli koshish mein, jaldbaaz trader phanste hain.
  C.level(ctx, LY, B.x0, B.x1, { c: SLATE }); C.draw(ctx, FAKE, B, { N: 10 });
  text(ctx, '1', C.X(6, B, 10), C.Y(115, B) - 20, { size: 90, c: YEL });
  const tj = at(2, 'jaldbaaz'); for (let i = 0; i < 3; i++) { const k = (t - tj - i * 0.15) / 0.6; jumper(ctx, t, 600 + i * 140, 1480, k, 60 + i, k > 1 ? 'dizzy' : 'grin'); }
  stamp(ctx, 'PHANS GAYE', 540, 330, at(2, 'phanste'), t, { size: 100, c: RED });
  if (t < at(2, 'phanste')) w(ctx, 'PEHLI KOSHISH', 540, 330, S(2), t, { size: 90, c: NAVY, dur: 0.35 });
}
function s3(ctx, t) { // Isliye woh, second entry dekhte hain. Keemat level todne ki koshish karti hai, peeche aati hai, aur phir dobara koshish karti hai.
  w(ctx, 'SECOND ENTRY', 540, 300, S(3), t, { size: 100, c: GRN, dur: 0.4 });
  C.level(ctx, LY, B.x0, B.x1, { c: SLATE }); label(ctx, 'LEVEL', 940, LY - 22, SLATE, { size: 34 });
  const tk = at(3, 'keemat'), td = at(3, 'dobara');
  const p = t < tk ? 0.05 : t < td ? lerp(0.1, 0.6, clamp((t - tk) / Math.max(0.5, td - tk))) : lerp(0.6, 0.85, clamp((t - td) / 0.9));
  C.path(ctx, PATH, B, NP, { prog: p, w: 10, c: CH });
  if (p > 0.42) { const [i, v] = PATH[4]; label(ctx, '1', C.X(i, B, NP), C.Y(v, B) - 40, RED, { size: 70 }); }
  if (p > 0.55) label(ctx, 'PEECHE', C.X(6, B, NP), C.Y(105.6, B) + 60, DIM, { size: 40 });
  if (p > 0.7) { const [i, v] = PATH[6]; stamp(ctx, '2', C.X(i, B, NP), C.Y(v, B) - 50, td + 0.4, t, { size: 110, c: GRN }); }
}
function s4(ctx, t) { // Doosri baar, pehli baar phanse log, galat taraf hote hain. Unke nikalne se, chaal ko aur taakat milti hai.
  C.level(ctx, LY, B.x0, B.x1, { c: SLATE });
  const tn = at(4, 'nikalne'); C.path(ctx, PATH, B, NP, { prog: t < tn ? 0.85 : lerp(0.85, 1, clamp((t - tn) / 0.8)), w: 10, c: CH });
  label(ctx, '2', C.X(7.2, B, NP), C.Y(112.2, B) - 50, GRN, { size: 80 });
  const tg = at(4, 'galat'); for (let i = 0; i < 3; i++) { const f = clamp((t - tn - i * 0.15) / 1.2); ctx.save(); ctx.globalAlpha = 1 - f;
    man(ctx, t, lerp(300 + i * 150, -100, ss(f)), 1470, t > tg ? 'worried' : 'neutral', [[-120, -40], [120, 40]], 70 + i, 0.5, { c: RED, lean: f > 0 ? -12 : 0 }); ctx.restore(); }
  if (t > tg) text(ctx, 'GALAT TARAF', 380, 1160, { size: 50, c: RED, alpha: ramp(t, tg, 0.3) * (1 - clamp((t - tn - 0.6) / 0.6)) });
  const tt = at(4, 'taakat'); if (t > tt - 0.2) { const k = clamp((t - tt + 0.2) / 0.6); strokePath(ctx, [[C.X(9, B, NP), C.Y(110, B)], [C.X(11, B, NP), C.Y(122, B)]], { w: 16, c: GRN, seed: 80, prog: k }); }
  stamp(ctx, 'AUR TAAKAT', 540, 330, tt, t, { size: 100, c: GRN });
}
function s5(ctx, t) { // To pehli candle pe mat koodo. Doosri koshish ka intezaar karo.
  const tm = at(5, 'mat'), td = at(5, 'doosri');
  scaleIn(ctx, pop(t, S(5) + 0.1, 0.4), 540, 480, () => { box(ctx, -420, -110, 840, 220, { fill: '#fde8e6', c: RED, lw: 6, seed: 3 }); text(ctx, 'Pehli candle pe koodna', 40, 18, { size: 54, c: RED }); crossMark(ctx, -360, 0, clamp((t - tm) * 2.5), 1.8, 4); });
  scaleIn(ctx, pop(t, td, 0.4), 540, 820, () => { box(ctx, -420, -110, 840, 220, { fill: '#e3f4ea', c: GRN, lw: 6, seed: 5 }); text(ctx, 'Doosri koshish ka wait', 40, 18, { size: 54, c: GRN }); checkMark(ctx, -360, 0, clamp((t - td - 0.3) * 2.5), 1.8, 6); });
  // hourglass
  const hx = 540, hy = 1240, f = clamp((t - td) / 2.4); strokePath(ctx, [[hx - 110, hy - 170], [hx + 110, hy - 170], [hx + 10, hy], [hx + 110, hy + 170], [hx - 110, hy + 170], [hx - 10, hy], [hx - 110, hy - 170]], { w: 7, c: SLATE, seed: 9 });
  fillPolySand(ctx, hx, hy, f);
  man(ctx, t, 230, 1450, 'smug', [[-30, 20], [120, -80]], 14, 0.55);
}
function fillPolySand(ctx, hx, hy, f) { ctx.save(); ctx.fillStyle = YEL; const a = 1 - f;
  ctx.beginPath(); ctx.moveTo(hx - 100 * a, hy - 10 - 150 * a); ctx.lineTo(hx + 100 * a, hy - 10 - 150 * a); ctx.lineTo(hx, hy - 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 100, hy + 165); ctx.lineTo(hx + 100, hy + 165); ctx.lineTo(hx + 100 * (1 - f * 0.6), hy + 165 - 150 * f); ctx.lineTo(hx - 100 * (1 - f * 0.6), hy + 165 - 150 * f); ctx.closePath(); ctx.fill(); ctx.restore(); }
function s6(ctx, t) { // Aap pehli candle pe koodte ho, ya rukte ho? Comment karo.
  w(ctx, 'AAP KYA KARTE HO?', 540, 320, S(6), t, { size: 76, c: NAVY, dur: 0.4 });
  [['KOODTE HO', RED, at(6, 'koodte')], ['RUKTE HO', GRN, at(6, 'rukte')]].forEach(([s, c, t0], i) => scaleIn(ctx, pop(t, t0, 0.35), 300 + i * 480, 620, () => {
    box(ctx, -200, -80, 400, 160, { fill: '#ffffff', c, lw: 7, seed: 90 + i }); text(ctx, s, 0, 20, { size: 64, c }); }));
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1420, 'grin', [[-150, -160], [20, 10]], 95, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
