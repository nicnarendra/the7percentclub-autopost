// 7% Club trading lesson, 20 Dec 2026 (pending owner's yes): Elder's Triple Screen, the higher-timeframe rule.
// Dr Alexander Elder, Trading for a Living (Wiley, 1993): pick the long-term chart about five times the trading chart, trade only in its direction.
// Charts are illustrations, not a real stock.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Dr Alexander Elder, Trading for a Living (1993). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, checkMark, crossMark, circlePts } = R;
const { w, stamp, scaleIn, man, label, monitor, book, cta } = H;

const UP = C.mk([100, 103, 101.5, 105, 108, 106, 110, 113, 111, 115, 118, 116.5, 120, 123], 3);
const DN = C.mk([123, 120, 121.5, 117, 114, 115.5, 111, 108, 109.5, 105, 102, 103.5, 99, 96], 5);
const SMALL_UP = C.mk([110, 111.2, 110.4, 109.2, 108.5, 109.8, 111.5, 112.8, 112, 110.9, 110.2, 111.6, 113.4, 114.8], 7); // dips inside an uptrend
const SMALL_DN = C.mk([110, 108.8, 109.6, 110.8, 111.5, 110.2, 108.5, 107.2, 108, 109.1, 109.8, 108.4, 106.6, 105.2], 9);
const fast = C.mk([100, 100.8, 100.2, 101.1, 100.4, 99.6, 100.5, 101.3, 100.7, 101.6, 100.9, 101.8], 13);

function s0(ctx, t) { // Scalper ho? To trade se pehle, yeh ek kaam zaroor karo.
  w(ctx, 'SCALPER HO?', 540, 300, S(0), t, { size: 104, c: NAVY, dur: 0.35 });
  monitor(ctx, 540, 760, 760, 480, 3, (px, py, pw, ph) => { const b = { x0: px + 20, x1: px + pw - 20, top: py + 30, bot: py + ph - 30, min: 99, max: 102.4 };
    C.draw(ctx, fast, b, { n: 4 + ((t * 6) % 8) }); text(ctx, '1 MIN', px + 70, py + 40, { size: 30, c: DIM }); });
  man(ctx, t, 300, 1420, 'worried', [[60, -60], [120, -40]], 4, 0.65, { lean: 8 });
  const tk = at(0, 'ek'); stamp(ctx, '1 KAAM', 760, 1250, tk, t, { size: 120, c: YEL, rot: -0.05 });
  if (t > tk) marks(ctx, 330, 1180, 0.9, 5);
}
function s1(ctx, t) { // 5 minute ka chart kholne se pehle, usse lagbhag 5 guna bada chart dekho.
  const tb = at(1, 'bada'), z = ss(clamp((t - tb + 0.2) / 1.0));
  const big = { x0: 90, x1: 990, top: 520, bot: 1300, min: 97, max: 126 };
  // small 5-min window sits inside the big chart, then the big chart is revealed around it
  const sx0 = lerp(140, C.X(9, big, 14) - 40, z), sx1 = lerp(940, C.X(11, big, 14) + 40, z), sy0 = lerp(560, C.Y(119.5, big) - 40, z), sy1 = lerp(1260, C.Y(110, big) + 40, z);
  if (z > 0) { ctx.save(); ctx.globalAlpha = z; C.draw(ctx, UP, big); ctx.restore(); text(ctx, '25 MIN', 200, 560, { size: 44, c: BLUE, alpha: z }); }
  ctx.save(); ctx.globalAlpha = 1 - z * 0.5; box(ctx, sx0, sy0, sx1 - sx0, sy1 - sy0, { c: YEL, lw: 6, seed: 20, fill: z < 0.05 ? '#ffffff' : null }); ctx.restore();
  if (z < 0.9) { ctx.save(); ctx.beginPath(); ctx.rect(sx0, sy0, sx1 - sx0, sy1 - sy0); ctx.clip(); C.draw(ctx, SMALL_UP, { x0: sx0 + 10, x1: sx1 - 10, top: sy0 + 20, bot: sy1 - 20, min: 107.5, max: 115.5 }); ctx.restore(); }
  text(ctx, '5 MIN', sx0 + 70, sy0 - 16, { size: 40, c: YEL });
  stamp(ctx, '× 5 BADA', 540, 330, at(1, '5', ) > S(1) + 0.4 ? at(1, 'guna') : tb, t, { size: 110, c: BLUE });
}
function s2(ctx, t) { // Doctor Alexander Elder ne, apni kitaab, Trading for a Living mein, ise Triple Screen kaha.
  scaleIn(ctx, pop(t, S(2), 0.4), 290, 640, () => book(ctx, 0, 0, 1, 30, ['TRADING', 'FOR A', 'LIVING'], 'DR ALEXANDER ELDER'));
  text(ctx, '1993', 290, 920, { size: 44, c: DIM, alpha: ramp(t, S(2) + 0.4, 0.3) });
  const tt = at(2, 'triple');
  for (let i = 0; i < 3; i++) { const k = pop(t, tt + i * 0.18, 0.35); scaleIn(ctx, k, 0, 0, () => monitor(ctx, 780, 460 + i * 300, 330, 210, 40 + i * 3, (px, py, pw, ph) => {
    const data = [UP, SMALL_UP, fast][i]; const b = { x0: px + 10, x1: px + pw - 10, top: py + 14, bot: py + ph - 14, min: [97, 107.5, 99][i], max: [126, 115.5, 102.4][i] }; C.draw(ctx, data, b, { wickW: 3 });
    text(ctx, String(i + 1), px + 30, py + 40, { size: 40, c: NAVY }); })); }
  stamp(ctx, 'TRIPLE SCREEN', 540, 1360, tt + 0.6, t, { size: 92, c: NAVY });
}
function split(ctx, t, bigData, smallData, bigMin, bigMax, smMin, smMax, dir) {
  const big = { x0: 90, x1: 990, top: 450, bot: 820, min: bigMin, max: bigMax }, sm = { x0: 90, x1: 990, top: 960, bot: 1340, min: smMin, max: smMax };
  text(ctx, 'BADA CHART', 220, 430, { size: 38, c: BLUE }); C.draw(ctx, bigData, big, { n: 1 + clamp((t - S(dir ? 4 : 3)) / 1.0) * 13 });
  const ka = clamp((t - S(dir ? 4 : 3) - 0.6) / 0.6); strokePath(ctx, dir ? [[150, 470], [950, 800]] : [[150, 800], [950, 470]], { w: 12, c: dir ? RED : GRN, seed: 50 + dir, prog: ka });
  text(ctx, 'CHHOTA CHART', 240, 940, { size: 38, c: YEL }); C.draw(ctx, smallData, sm, { wickW: 4 });
}
function s3(ctx, t) { // Niyam seedha hai. Bada chart upar ja raha hai, to chhote chart pe, sirf khareed ke mauke dhoondo.
  w(ctx, 'NIYAM', 540, 300, S(3), t, { size: 96, c: NAVY, dur: 0.3 });
  split(ctx, t, UP, SMALL_UP, 97, 126, 107.5, 115.5, 0);
  const tk = at(3, 'khareed'); [4, 10].forEach((i, j) => { const k = pop(t, tk + j * 0.25, 0.35); scaleIn(ctx, k, C.X(i, { x0: 90, x1: 990 }, 14), C.Y(SMALL_UP[i].l, { top: 960, bot: 1340, min: 107.5, max: 115.5 }) + 70, () => {
    box(ctx, -60, -30, 120, 60, { fill: GRN, c: GRN, lw: 3, seed: 60 + j }); text(ctx, 'BUY', 0, 16, { size: 36, c: '#ffffff' }); }); });
  if (t > tk) text(ctx, 'SIRF KHAREED', 780, 300, { size: 52, c: GRN, alpha: ramp(t, tk, 0.3) });
}
function s4(ctx, t) { // Aur bada chart neeche ja raha hai, to sirf bechne ke.
  split(ctx, t, DN, SMALL_DN, 93, 126, 104.5, 112.5, 1);
  const tk = at(4, 'bechne'); [4, 10].forEach((i, j) => { const k = pop(t, tk + j * 0.25, 0.35); scaleIn(ctx, k, C.X(i, { x0: 90, x1: 990 }, 14), C.Y(SMALL_DN[i].h, { top: 960, bot: 1340, min: 104.5, max: 112.5 }) - 70, () => {
    box(ctx, -70, -30, 140, 60, { fill: RED, c: RED, lw: 3, seed: 70 + j }); text(ctx, 'SELL', 0, 16, { size: 36, c: '#ffffff' }); }); });
  w(ctx, 'ULTA BHI SACH', 540, 300, S(4), t, { size: 80, c: NAVY, dur: 0.4 });
  if (t > tk) text(ctx, 'SIRF BECHNA', 780, 380, { size: 50, c: RED, alpha: ramp(t, tk, 0.3) });
}
function s5(ctx, t) { // Kyunki chhote chart ki giraawat, bade trend mein, aksar bas ek chhota sa pullback hoti hai.
  const big = { x0: 90, x1: 990, top: 480, bot: 1300, min: 97, max: 126 };
  C.draw(ctx, UP, big, { dim: i => i < 4 || i > 6 });
  const cx = C.X(5, big, 14), cy = C.Y(107, big), k = ss(clamp((t - S(5) - 0.2) / 0.6));
  if (k > 0) { strokePath(ctx, circlePts(cx, cy, 150 * k, 150 * k, 40), { w: 10, c: YEL, seed: 80 }); strokePath(ctx, [[cx + 106 * k, cy + 106 * k], [cx + 200 * k, cy + 200 * k]], { w: 16, c: YEL, seed: 81 }); }
  text(ctx, 'CHHOTI GIRAAWAT', 640, 1260, { size: 48, c: RED, alpha: ramp(t, S(5) + 0.4, 0.3) });
  const tp = at(5, 'pullback'); stamp(ctx, 'BAS PULLBACK', 540, 330, tp, t, { size: 96, c: GRN });
  const ka = clamp((t - S(5) - 1.0) / 1.2); strokePath(ctx, [[C.X(0, big, 14), C.Y(98, big)], [C.X(13, big, 14), C.Y(121, big)]], { w: 8, c: GRN, seed: 82, prog: ka, amp: 0.3 });
  if (ka > 0.9) label(ctx, 'BADA TREND UPAR', 760, 540, GRN, { size: 44 });
}
function s6(ctx, t) { // Aap kaun sa timeframe dekhte ho? Comment karo.
  w(ctx, 'AAPKA TIMEFRAME?', 540, 320, S(6), t, { size: 80, c: NAVY, dur: 0.4 });
  ['1 MIN', '5 MIN', '15 MIN', '1 HOUR', 'DAILY'].forEach((s, i) => { const k = pop(t, S(6) + 0.3 + i * 0.12, 0.3); scaleIn(ctx, k, 200 + (i % 3) * 340, 560 + Math.floor(i / 3) * 170, () => {
    box(ctx, -140, -55, 280, 110, { fill: '#ffffff', c: SLATE, lw: 5, seed: 90 + i }); text(ctx, s, 0, 16, { size: 50, c: NAVY }); }); });
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1420, 'grin', [[-150, -160], [20, 10]], 95, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
