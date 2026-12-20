// 7% Club trading lesson, 1 Jan 2027 (pending owner's yes): John Bollinger, Bollinger on Bollinger Bands (2001).
// Bollinger's rules: tags of the bands are just that, tags, not signals; in strong trends price can walk the band;
// a squeeze (narrow bands) often comes before a big move, and the breakout shows the direction. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: John Bollinger, Bollinger on Bollinger Bands (2001). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, box, crossMark, checkMark } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const bands = (cl, p = 10, m = 2) => cl.map((_, i) => { const s = cl.slice(Math.max(0, i - p + 1), i + 1); const a = s.reduce((x, y) => x + y, 0) / s.length; const sd = Math.sqrt(s.reduce((x, y) => x + (y - a) ** 2, 0) / s.length); return { mid: a, up: a + m * sd, lo: a - m * sd }; });
const nz = (i) => Math.sin(i * 2.3) * 0.6 + Math.sin(i * 0.9) * 0.4;
// trend that walks the upper band: 8 quiet bars, then a steady climb
const TC = []; for (let i = 0; i < 34; i++) TC.push(i < 8 ? 100 + nz(i) : 100 + (i - 7) * 1.9 + (i - 7) ** 1.25 * 0.25 + nz(i) * 0.5);
const TS = C.mk(TC, 71, { wick: 0.35 }); const TB = bands(TC); const TN = TC.length;
const BT = { x0: 50, x1: 1030, top: 470, bot: 1350, min: Math.min(...TB.map(b => b.lo)) - 2, max: Math.max(...TB.map(b => b.up)) + 3 };
// squeeze: chop that narrows, then a breakout up
const SC = []; for (let i = 0; i < 34; i++) SC.push(i < 22 ? 100 + (4.5 - i * 0.19) * Math.sin(i * 1.35) : 100 + (i - 21) * 2.6 + nz(i) * 0.6);
const SS = C.mk(SC, 73, { wick: 0.3 }); const SB = bands(SC); const SN = SC.length;
const BS = { x0: 50, x1: 1030, top: 470, bot: 1350, min: Math.min(...SB.map(b => b.lo)) - 2, max: Math.max(...SB.map(b => b.up)) + 3 };
const BQ = { ...BS, top: 560, bot: 1300, min: Math.min(...SB.slice(0, 22).map(b => b.lo)) - 1, max: Math.max(...SB.slice(0, 22).map(b => b.up)) + 1 }, QN = 22;
const bandLines = (ctx, bb, b, N, n, o = {}) => { const m = Math.max(2, Math.ceil(n)); const P = (k) => bb.slice(0, m).map((v, i) => [i, v[k]]);
  if (o.fill !== false) { ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = BLUE; ctx.beginPath(); bb.slice(0, m).forEach((v, i) => { const x = C.X(i, b, N), y = C.Y(v.up, b); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); for (let i = m - 1; i >= 0; i--) ctx.lineTo(C.X(i, b, N), C.Y(bb[i].lo, b)); ctx.fill(); ctx.restore(); }
  C.path(ctx, P('up'), b, N, { c: o.upC || BLUE, w: o.upW || 6 }); C.path(ctx, P('lo'), b, N, { c: BLUE, w: 6 }); C.path(ctx, P('mid'), b, N, { c: '#9aa7b4', w: 4 }); };
const TOUCH = 14;

function s0(ctx, t) { // Keemat upar waala Bollinger band chhooti hai, aur aap bech dete ho? John Bollinger khud kehte hain, yeh signal nahi hai.
  const tj = at(0, 'john');
  if (t < tj - 0.2) { const n = 6 + 9 * clamp((t - S(0)) / 2.2); bandLines(ctx, TB, BT, TN, n); C.draw(ctx, TS, BT, { n, N: TN });
    const tb = at(0, 'bech'); if (t > at(0, 'chhooti')) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(C.X(TOUCH, BT, TN), C.Y(TS[TOUCH].h, BT), 60, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    stamp(ctx, 'SELL?', C.X(TOUCH, BT, TN) - 120, C.Y(TS[TOUCH].h, BT) - 150, tb, t, { size: 90, c: RED });
    w(ctx, 'BAND CHHUA = SELL?', 540, 320, S(0), t, { size: 78, c: NAVY, dur: 0.45 }); return; }
  scaleIn(ctx, pop(t, tj, 0.4), 540, 820, () => book(ctx, 0, 0, 1.3, 14, ['BOLLINGER', 'ON', 'BOLLINGER', 'BANDS'], 'JOHN BOLLINGER, 2001', '#3a2a5c'));
  w(ctx, 'JOHN BOLLINGER', 540, 320, tj, t, { size: 86, c: NAVY, dur: 0.4 });
  stamp(ctx, 'SIGNAL NAHI', 540, 1400, at(0, 'signal'), t, { size: 96, c: RED });
}
function s1(ctx, t) { // Unka niyam: band ko chhoona, sirf chhoona hai.
  const pts = []; for (let i = 0; i <= 40; i++) pts.push([90 + i * 22.5, 900 - Math.sin(i / 40 * Math.PI) * 220]);
  strokePath(ctx, pts, { w: 10, c: BLUE, seed: 5 }); label(ctx, 'UPPER BAND', 540, 610, BLUE, { size: 48 });
  const tc = at(1, 'chhoona'); const k = clamp((t - tc + 0.4) / 0.6); const y = lerp(1200, 680 + 12, k);
  ctx.save(); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(540, y, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (k >= 1) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 680, 70 + 20 * Math.sin((t - tc) * 8), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  w(ctx, 'TAG ≠ SIGNAL', 540, 320, S(1), t, { size: 96, c: NAVY, dur: 0.4 });
  w(ctx, 'CHHOONA = SIRF CHHOONA', 540, 1380, at(1, 'sirf'), t, { size: 70, c: YEL, dur: 0.4 });
}
const lerp = (a, b, k) => a + (b - a) * k;
function s2(ctx, t) { // Tez uptrend mein keemat, kai din upar waale band ke saath chalti hai. Ise kehte hain, walking the band.
  const k = clamp((t - S(2)) / 3.2), n = 10 + (TN - 10) * k; bandLines(ctx, TB, BT, TN, n, { upC: t > at(2, 'band') ? YEL : BLUE, upW: t > at(2, 'band') ? 10 : 6 }); C.draw(ctx, TS, BT, { n, N: TN });
  const tw = at(2, 'walking'); if (t > tw) { const i = Math.min(TN - 1, Math.floor(n) - 1); man(ctx, t, C.X(i, BT, TN) - 30, C.Y(TB[i].up, BT) - 10, 'happy', [[-60, -40], [60, -40]], 21, 0.45, { legs: [[-22 * Math.sin(t * 9), -12], [22 * Math.sin(t * 9), 12]] }); }
  w(ctx, 'WALKING THE BAND', 540, 320, tw, t, { size: 86, c: GRN, dur: 0.45 });
  if (t < tw) w(ctx, 'TEZ UPTREND', 540, 320, S(2), t, { size: 86, c: NAVY, dur: 0.4 });
}
function s3(ctx, t) { // Wahan bechna, matlab trend ke khilaaf jaana.
  bandLines(ctx, TB, BT, TN, TN); C.draw(ctx, TS, BT, { n: TN, N: TN });
  const i = 20, x = C.X(i, BT, TN), y = C.Y(TS[i].h, BT); stamp(ctx, 'SELL', x - 60, y - 110, S(3), t, { size: 74, c: RED });
  C.level(ctx, C.Y(TC[i], BT), x, BT.x1, { c: RED, w: 5, prog: ramp(t, S(3) + 0.4, 0.6) });
  const tk = at(3, 'khilaaf'); if (t > tk) { scaleIn(ctx, pop(t, tk, 0.35), 760, 1150, () => { box(ctx, -230, -70, 460, 140, { fill: '#fbe1df', c: RED, lw: 6, seed: 31 }); text(ctx, 'TREND KE KHILAAF', 0, 22, { size: 52, c: RED }); }); }
  w(ctx, 'WAHAN BECHNA?', 540, 320, S(3), t, { size: 86, c: RED, dur: 0.4 });
}
function s4(ctx, t) { // Asli ishaara tab, jab bands sikud ke patle ho jaayein. Ise squeeze kehte hain.
  const n = 6 + 16 * clamp((t - S(4)) / 2.6); bandLines(ctx, SB, BQ, QN, n); C.draw(ctx, SS, BQ, { n, N: QN });
  const ts = at(4, 'sikud'); if (t > ts) { const x = C.X(19, BQ, QN), yU = C.Y(SB[19].up, BQ), yL = C.Y(SB[19].lo, BQ), d = 40 + 20 * Math.sin((t - ts) * 6);
    strokePath(ctx, [[x, yU - 170 - d], [x, yU - 30 - d]], { w: 8, c: YEL, seed: 41 }); strokePath(ctx, [[x - 25, yU - 65 - d], [x, yU - 30 - d], [x + 25, yU - 65 - d]], { w: 8, c: YEL, seed: 42 });
    strokePath(ctx, [[x, yL + 170 + d], [x, yL + 30 + d]], { w: 8, c: YEL, seed: 43 }); strokePath(ctx, [[x - 25, yL + 65 + d], [x, yL + 30 + d], [x + 25, yL + 65 + d]], { w: 8, c: YEL, seed: 44 }); }
  stamp(ctx, 'SQUEEZE', 540, 1440, at(4, 'squeeze'), t, { size: 96, c: YEL });
  w(ctx, 'ASLI ISHAARA', 540, 320, S(4), t, { size: 90, c: GRN, dur: 0.4 });
}
function s5(ctx, t) { // Squeeze ke baad, aksar badi chaal aati hai. Disha, breakout batata hai.
  const tb = at(5, 'badi'); const n = 22 + 12 * clamp((t - tb + 0.3) / 2.0); bandLines(ctx, SB, BS, SN, n); C.draw(ctx, SS, BS, { n, N: SN });
  const td = at(5, 'disha'); if (t > td) { const x = 160, y = 760; ctx.save(); ctx.globalAlpha = ramp(t, td, 0.3);
    strokePath(ctx, [[x, y], [x, y - 140]], { w: 9, c: GRN, seed: 51 }); strokePath(ctx, [[x - 30, y - 105], [x, y - 140], [x + 30, y - 105]], { w: 9, c: GRN, seed: 52 });
    strokePath(ctx, [[x, y + 40], [x, y + 180]], { w: 9, c: RED, seed: 53 }); strokePath(ctx, [[x - 30, y + 145], [x, y + 180], [x + 30, y + 145]], { w: 9, c: RED, seed: 54 }); ctx.restore();
    label(ctx, '?', x + 70, y + 30, NAVY, { size: 80, alpha: t < at(5, 'breakout') ? 1 : 0 }); }
  stamp(ctx, 'BREAKOUT', C.X(26, BS, SN) - 60, C.Y(SB[26].up, BS) - 190, at(5, 'breakout'), t, { size: 80, c: GRN });
  w(ctx, 'BADI CHAAL', 540, 320, S(5), t, { size: 96, c: GRN, dur: 0.4 });
}
function s6(ctx, t) { // Aap Bollinger bands use karte ho? Comment karo.
  bandLines(ctx, SB, { ...BS, top: 520, bot: 1000 }, SN, SN); C.draw(ctx, SS, { ...BS, top: 520, bot: 1000 }, { n: SN, N: SN });
  w(ctx, 'BOLLINGER BANDS USE KARTE HO?', 540, 320, S(6), t, { size: 62, c: NAVY, dur: 0.5 });
  cta(ctx, t, at(6, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
