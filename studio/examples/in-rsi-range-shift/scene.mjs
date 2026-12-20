// 7% Club trading lesson, 29 Dec 2026 (pending owner's yes): RSI range shift.
// Constance Brown, Technical Analysis for the Trading Professional (1999), building on Andrew Cardwell: in bull markets RSI tends to
// hold roughly 40-80 (40 acts as support), in bear markets roughly 20-60 (60 acts as resistance). Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Constance Brown, Technical Analysis for the Trading Professional (1999). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, marks } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const PU = [100, 104, 108, 106, 111, 116, 113, 118, 124, 121, 127, 133, 129, 135, 141, 138, 144, 150];
const RU = [55, 66, 74, 62, 70, 77, 58, 68, 78, 54, 66, 79, 56, 69, 80, 57, 70, 78];
const PD = [150, 146, 141, 144, 137, 131, 134, 127, 121, 125, 118, 112, 116, 109, 103, 107, 101, 96];
const RD = [45, 36, 27, 52, 34, 24, 58, 38, 26, 59, 35, 23, 57, 33, 22, 60, 31, 24];
const PB = { x0: 70, x1: 1010, top: 440, bot: 900 }, RB = { x0: 70, x1: 1010, top: 1000, bot: 1380 };
const px = (i, n, b) => b.x0 + i / (n - 1) * (b.x1 - b.x0);
const py = (v, b, lo, hi) => b.bot - (v - lo) / (hi - lo) * (b.bot - b.top);
const series = (ctx, arr, b, lo, hi, c, prog, seed, w = 8) => { const n = arr.length, m = Math.max(2, Math.ceil(n * clamp(prog)));
  strokePath(ctx, arr.slice(0, m).map((v, i) => [px(i, n, b), py(v, b, lo, hi)]), { w, c, seed }); };
const panel = (ctx, lv = [30, 70], band = null, bc = GRN) => { box(ctx, RB.x0 - 20, RB.top - 10, RB.x1 - RB.x0 + 40, RB.bot - RB.top + 20, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 3 });
  if (band) { ctx.save(); ctx.globalAlpha = 0.16 * band[2]; ctx.fillStyle = bc; const y1 = py(band[1], RB, 0, 100), y0 = py(band[0], RB, 0, 100); ctx.fillRect(RB.x0, y1, RB.x1 - RB.x0, y0 - y1); ctx.restore(); }
  for (const v of lv) { const y = py(v, RB, 0, 100); ctx.save(); ctx.strokeStyle = '#9aa4b2'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(RB.x0, y); ctx.lineTo(RB.x1, y); ctx.stroke(); ctx.restore();
    label(ctx, String(v), RB.x0 + 28, y - 8, DIM, { size: 40 }); }
  label(ctx, 'RSI', RB.x1 - 40, RB.top + 50, BLUE, { size: 40 }); };

function s0(ctx, t) { // RSI 70 pe pahuncha, aapne bech diya, aur share chalta hi gaya?
  const tb = at(0, 'bech'), k = clamp((t - S(0)) / 1.2) * 0.35 + clamp((t - at(0, 'chalta')) / 1.4) * 0.65;
  series(ctx, PU, PB, 95, 152, CH, k, 1, 9); panel(ctx); series(ctx, RU, RB, 0, 100, BLUE, k, 2, 7);
  if (t > at(0, '70')) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px(2, 18, RB), py(74, RB, 0, 100), 50 * pop(t, at(0, '70'), 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (t > tb) { scaleIn(ctx, pop(t, tb, 0.3), px(2, 18, PB), py(108, PB, 95, 152) - 90, () => { box(ctx, -90, -45, 180, 90, { fill: RED, c: RED, lw: 4, seed: 4 }); text(ctx, 'SELL', 0, 18, { size: 50, c: '#ffffff' }); }); }
  if (t > tb) man(ctx, t, 860, 1460, t > at(0, 'chalta') + 0.6 ? 'shock' : 'smug', [[-150, -120], [150, -120]], 5, 0.5);
  w(ctx, 'RSI 70 = BECHO?', 540, 320, S(0), t, { size: 84, c: NAVY, dur: 0.45 });
}
function s1(ctx, t) { // RSI ka 30 aur 70 waala rule, har market mein kaam nahi karta.
  panel(ctx); series(ctx, RU, RB, 0, 100, BLUE, 1, 2, 7);
  w(ctx, '30 / 70 RULE', 540, 320, S(1), t, { size: 96, c: NAVY, dur: 0.4 });
  const tn = at(1, 'nahi'); if (t > tn) { crossMark(ctx, 540, 640, clamp((t - tn) / 0.3), 2.2, 11); label(ctx, 'HAR BAAR NAHI', 540, 860, RED, { size: 60, alpha: ramp(t, tn, 0.3) }); }
  else scaleIn(ctx, pop(t, S(1) + 0.4, 0.4), 540, 640, () => { box(ctx, -250, -110, 500, 220, { fill: '#ffffff', c: SLATE, lw: 6, seed: 12 }); text(ctx, '30 KHAREEDO', 0, -20, { size: 52, c: GRN }); text(ctx, '70 BECHO', 0, 60, { size: 52, c: RED }); });
}
function s2(ctx, t) { // Constance Brown ne apni kitaab mein dikhaya: tez uptrend mein RSI, 40 aur 80 ke beech ghoomta hai.
  const tu = at(2, 'uptrend'), tg = at(2, '40');
  if (t < tu) { w(ctx, 'CONSTANCE BROWN', 540, 320, S(2), t, { size: 80, c: NAVY, dur: 0.45 });
    scaleIn(ctx, pop(t, at(2, 'kitaab'), 0.4), 540, 860, () => book(ctx, 0, 0, 1.2, 21, ['TECHNICAL', 'ANALYSIS FOR', 'THE TRADING', 'PROFESSIONAL'], 'CONSTANCE BROWN, 1999', '#2f4f7a')); return; }
  series(ctx, PU, PB, 95, 152, GRN, clamp((t - tu) / 1.2), 21, 9); panel(ctx, [40, 80], [40, 80, ramp(t, tg, 0.4)]);
  series(ctx, RU, RB, 0, 100, BLUE, clamp((t - tu) / 1.6), 22, 7);
  w(ctx, 'UPTREND: 40 SE 80', 540, 320, tu, t, { size: 80, c: GRN, dur: 0.45 });
}
function s3(ctx, t) { // Wahan 70 ka matlab mehenga nahi, taakat hai.
  const tm = at(3, 'mehenga'), tt = at(3, 'taakat');
  scaleIn(ctx, pop(t, tm, 0.35), 540, 560, () => { box(ctx, -230, -70, 460, 140, { fill: '#ffffff', c: SLATE, lw: 6, seed: 31 }); text(ctx, '70 = MEHENGA', 0, 22, { size: 58, c: SLATE }); });
  crossMark(ctx, 540, 560, clamp((t - tm - 0.4) / 0.3), 1.6, 32);
  if (t > tt - 0.1) { stamp(ctx, '70 = TAAKAT', 540, 860, tt, t, { size: 110, c: GRN });
    const fl = Math.sin(t * 8) * 10; man(ctx, t, 540, 1420, 'grin', [[-120, -100 + fl], [120, -100 - fl]], 33, 0.8); }
  w(ctx, 'TREND MEIN', 540, 320, S(3), t, { size: 84, c: NAVY, dur: 0.4 });
}
function s4(ctx, t) { // Aur khareedne ka mauka, 30 pe nahi, 40 ke aas paas aata hai.
  series(ctx, PU, PB, 95, 152, CH, 1, 41, 9); panel(ctx, [30, 40, 80], [40, 80, 1]); series(ctx, RU, RB, 0, 100, BLUE, 1, 42, 7);
  const t30 = at(4, '30'); crossMark(ctx, 160, py(30, RB, 0, 100), clamp((t - t30) / 0.3), 0.9, 43);
  const t40 = at(4, '40'); [3, 6, 9, 12, 15].forEach((i, j) => { const k = pop(t, t40 + j * 0.15, 0.3); if (k <= 0) return;
    for (const [b, v, lo, hi] of [[RB, RU[i], 0, 100], [PB, PU[i], 95, 152]]) { ctx.save(); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(px(i, 18, b), py(v, b, lo, hi), 18 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } });
  label(ctx, 'MAUKA', 540, 960, GRN, { size: 52, alpha: ramp(t, t40 + 0.6, 0.3) });
  w(ctx, 'KHAREEDNA: 40 PE', 540, 320, S(4), t, { size: 84, c: GRN, dur: 0.45 });
}
function s5(ctx, t) { // Downtrend mein ulta. RSI, 20 aur 60 ke beech, aur 60 se hi wapas girta hai.
  const tr = at(5, 'rsi'); series(ctx, PD, PB, 92, 152, RED, clamp((t - S(5)) / 1.4), 51, 9);
  panel(ctx, [20, 60], [20, 60, ramp(t, at(5, '20'), 0.4)], RED); series(ctx, RD, RB, 0, 100, BLUE, clamp((t - tr) / 1.8), 52, 7);
  const tg = at(5, 'girta'); [6, 9, 12, 15].forEach((i, j) => { const k = clamp((t - tg - j * 0.15) / 0.25); if (k > 0) crossMark(ctx, px(i, 18, RB), py(RD[i], RB, 0, 100) - 40, k, 0.7, 53 + j); });
  label(ctx, '60 = DEEWAAR', 540, 960, RED, { size: 52, alpha: ramp(t, at(5, '60'), 0.3) });
  w(ctx, 'DOWNTREND: ULTA', 540, 320, S(5), t, { size: 84, c: RED, dur: 0.45 });
}
function s6(ctx, t) { // Aap RSI ka kaun sa level dekhte ho? Comment karo.
  w(ctx, 'AAPKA RSI LEVEL?', 540, 320, S(6), t, { size: 84, c: NAVY, dur: 0.45 });
  ['30', '40', '60', '70', '80'].forEach((s, i) => scaleIn(ctx, pop(t, S(6) + 0.3 + i * 0.15, 0.3), 160 + i * 190, 620, () => { box(ctx, -75, -60, 150, 120, { fill: '#ffffff', c: BLUE, lw: 6, seed: 60 + i }); text(ctx, s, 0, 22, { size: 64, c: BLUE }); }));
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1460, 'happy', [[-150, -160], [20, 10]], 65, 0.5);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
