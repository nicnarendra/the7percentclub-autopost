// 7% Club trading lesson, 30 Dec 2026 (pending owner's yes): Linda Raschke's Holy Grail setup.
// Laurence Connors and Linda Bradford Raschke, Street Smarts (1995): with ADX above 30, wait for the first pullback to the
// 20-period EMA, enter on a break above the high of the bar that touched it, stop under the pullback low. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Connors and Raschke, Street Smarts (1995). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, marks } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const CL = [100, 101.2, 103, 104.6, 106.8, 109.4, 111.2, 113.8, 116.6, 118.8, 121.6, 124.4, 123.2, 121.4, 120.2, 119.4, 122.2, 125.6, 128.4, 131.6, 134.2];
const CS = C.mk(CL, 30, { wick: 0.25 }); const N = CS.length;
CS[15] = { o: 120.2, c: 119.6, h: 120.8, l: 117.2, v: 0.5 }; // the bar that touches the EMA
const EMA = []; CL.forEach((c, i) => EMA.push(i ? EMA[i - 1] + (c - EMA[i - 1]) * (2 / 7) : c - 2)); // faster EMA so the drawing reads at this scale
const TOUCH = 15;
const B = { x0: 50, x1: 1030, top: 480, bot: 1180, min: 97, max: 137 }, AB = { x0: 50, x1: 1030, top: 1230, bot: 1420 };
const ADX = [14, 16, 19, 22, 25, 28, 31, 34, 36, 38, 40, 41, 40, 38, 36, 35, 36, 38, 40, 42, 43];
const emaLine = (ctx, upto, prog = 1, c = BLUE) => { const pts = EMA.slice(0, upto + 1).map((v, i) => [C.X(i, B, N), C.Y(v, B)]); strokePath(ctx, pts.slice(0, Math.max(2, Math.ceil(pts.length * prog))), { w: 7, c, seed: 9 }); };
const adxPanel = (ctx, k) => { box(ctx, AB.x0 - 10, AB.top - 10, AB.x1 - AB.x0 + 20, AB.bot - AB.top + 20, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 3 });
  const y30 = AB.bot - 30 / 50 * (AB.bot - AB.top); ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(AB.x0, y30); ctx.lineTo(AB.x1, y30); ctx.stroke(); ctx.restore();
  label(ctx, '30', AB.x0 + 30, y30 - 8, YEL, { size: 40 }); label(ctx, 'ADX', AB.x1 - 50, AB.top + 45, NAVY, { size: 40 });
  const m = Math.max(2, Math.ceil(N * k)); strokePath(ctx, ADX.slice(0, m).map((v, i) => [C.X(i, AB, N), AB.bot - v / 50 * (AB.bot - AB.top)]), { w: 7, c: NAVY, seed: 4 }); };
const grail = (ctx, x, y, s, seed) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillPoly(ctx, [[-120, -200], [120, -200], [90, -60], [30, -20], [30, 80], [90, 120], [-90, 120], [-30, 80], [-30, -20], [-90, -60]], '#e8c46a', seed, 0.25);
  strokePath(ctx, [[-120, -200], [120, -200], [90, -60], [30, -20], [30, 80], [90, 120], [-90, 120], [-30, 80], [-30, -20], [-90, -60], [-120, -200]], { w: 7, c: SLATE, seed: seed + 1 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; strokePath(ctx, [[Math.cos(a) * 160, -240 + Math.sin(a) * 60], [Math.cos(a) * 200, -250 + Math.sin(a) * 80]], { w: 5, c: YEL, seed: seed + 5 + i }); }
  ctx.restore(); };

function s0(ctx, t) { // Tez trend mein entry kahan lein? Linda Raschke ka setup, naam hai Holy Grail.
  const k = clamp((t - S(0)) / 1.5); C.draw(ctx, CS, B, { n: 12 * k, N }); 
  w(ctx, 'ENTRY KAHAN?', 540, 320, S(0), t, { size: 90, c: NAVY, dur: 0.4 });
  const tl = at(0, 'linda'); if (t > tl - 0.2) { ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0, 400, 1080, 1100); ctx.restore();
    label(ctx, 'LINDA RASCHKE', 540, 520, NAVY, { size: 64, alpha: ramp(t, tl, 0.3) });
    scaleIn(ctx, pop(t, at(0, 'holy'), 0.45), 340, 1000, () => grail(ctx, 0, 0, 1.2, 11));
    scaleIn(ctx, pop(t, at(0, 'setup'), 0.4), 800, 960, () => book(ctx, 0, 0, 0.9, 15, ['STREET', 'SMARTS', '', ''], 'CONNORS & RASCHKE, 1995', '#2f4f7a'));
    w(ctx, 'HOLY GRAIL', 540, 1380, at(0, 'holy'), t, { size: 96, c: YEL, dur: 0.4 }); }
}
function s1(ctx, t) { // Pehle dekho, trend sach mein tez hai ya nahi. Iske liye ADX, 30 ke upar.
  C.draw(ctx, CS, B, { n: 12, N }); const ta = at(1, 'adx'); adxPanel(ctx, t > ta ? 0.25 + 0.32 * clamp((t - ta) / 1.2) : 0.2);
  if (t > at(1, '30')) { const i = 7, x = C.X(i, AB, N), y = AB.bot - ADX[i] / 50 * (AB.bot - AB.top); checkMark(ctx, x + 40, y - 80, clamp((t - at(1, '30') - 0.2) / 0.3), 2.2, 21); }
  w(ctx, 'ADX > 30 = TEZ TREND', 540, 320, S(1), t, { size: 74, c: NAVY, dur: 0.5 });
}
function s2(ctx, t) { // Phir wait karo. Keemat, jab pehli baar, 20 EMA tak wapas aaye.
  const k = clamp((t - S(2)) / 2.4); C.draw(ctx, CS, B, { n: 12 + 4 * k, N }); adxPanel(ctx, 0.57 + 0.2 * k);
  const te = at(2, 'ema'); emaLine(ctx, 15, clamp((t - te + 0.5) / 0.8));
  label(ctx, '20 EMA', C.X(5, B, N), C.Y(EMA[5], B) + 70, BLUE, { size: 46, alpha: ramp(t, te, 0.3) });
  if (t > at(2, 'wapas')) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(C.X(TOUCH, B, N), C.Y(118.6, B), 70 * pop(t, at(2, 'wapas'), 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  w(ctx, 'PEHLA PULLBACK', 540, 320, S(2), t, { size: 86, c: BLUE, dur: 0.45 });
}
function s3(ctx, t) { // Yeh trend ka khatam hona nahi, trend ki saans hai.
  const br = 1 + 0.08 * Math.sin((t - S(3)) * 4);
  scaleIn(ctx, pop(t, S(3), 0.4), 540, 900, () => { ctx.save(); ctx.scale(br, br); man(ctx, t, 0, 300, 'happy', [[-60, 60], [60, 60]], 31, 1.2); ctx.restore(); });
  const ts = at(3, 'saans'); if (t > ts) for (let i = 0; i < 3; i++) { const f = ((t - ts) * 0.8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - f; strokePath(ctx, [[600 + f * 160, 990 - i * 30], [660 + f * 200, 970 - i * 30]], { w: 6, c: BLUE, seed: 32 + i }); ctx.restore(); }
  scaleIn(ctx, pop(t, at(3, 'khatam'), 0.35), 540, 470, () => { box(ctx, -220, -60, 440, 120, { fill: '#ffffff', c: SLATE, lw: 6, seed: 33 }); text(ctx, 'KHATAM?', 0, 22, { size: 60, c: SLATE }); });
  crossMark(ctx, 540, 470, clamp((t - at(3, 'khatam') - 0.4) / 0.3), 2.6, 34);
  w(ctx, 'TREND KI SAANS', 540, 1490, ts, t, { size: 96, c: GRN, dur: 0.4 });
}
function s4(ctx, t) { // Jis candle ne EMA chhua, uska high toote, wahin entry.
  const th = at(4, 'high'), k = clamp((t - th) / 1.2); C.draw(ctx, CS, B, { n: 16 + 2 * k, N, color: { [TOUCH]: YEL } }); emaLine(ctx, Math.min(N - 1, 15 + Math.ceil(2 * k)));
  const yh = C.Y(CS[TOUCH].h, B); C.level(ctx, yh, C.X(TOUCH, B, N) - 40, C.X(19, B, N), { c: GRN, w: 6, prog: ramp(t, th, 0.4) });
  label(ctx, 'HIGH', C.X(TOUCH, B, N) - 20, yh - 34, GRN, { size: 42, alpha: ramp(t, th, 0.3) });
  stamp(ctx, 'ENTRY', C.X(17, B, N), yh - 160, at(4, 'entry'), t, { size: 90, c: GRN });
  w(ctx, 'HIGH TOOTE = ENTRY', 540, 320, S(4), t, { size: 76, c: GRN, dur: 0.45 });
}
function s5(ctx, t) { // Aur stop loss, us pullback ke low ke neeche.
  C.draw(ctx, CS, B, { n: 18 + 3 * clamp((t - S(5)) / 1.6), N, color: { [TOUCH]: YEL } }); emaLine(ctx, N - 1);
  const yl = C.Y(CS[TOUCH].l, B) + 30; C.level(ctx, yl, C.X(11, B, N), C.X(20, B, N), { c: RED, w: 7, prog: ramp(t, at(5, 'low'), 0.4) });
  label(ctx, 'STOP LOSS', C.X(14, B, N), yl + 60, RED, { size: 52, alpha: ramp(t, at(5, 'stop'), 0.3) });
  w(ctx, 'STOP: PULLBACK LOW', 540, 320, S(5), t, { size: 76, c: RED, dur: 0.45 });
}
function s6(ctx, t) { // Aap trend mein, pullback ka wait karte ho? Comment karo.
  w(ctx, 'PULLBACK KA WAIT?', 540, 320, S(6), t, { size: 80, c: NAVY, dur: 0.45 });
  scaleIn(ctx, pop(t, S(6) + 0.2, 0.4), 300, 760, () => grail(ctx, 0, 0, 0.9, 61));
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 820, 1460, 'smug', [[-150, -160], [20, 10]], 65, 0.5);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
