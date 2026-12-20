// 7% Club remake test (not queued): 10 candlestick patterns cheat-sheet. Modelled on the format of viral Hindi Shorts
// (Chart Mantra "10 Candlestick Patterns Har Trader Ko Pata Hone Chahiye", Maharaj Trades "Top 8"); own lines, own drawings.
// Every pattern gets its own scene: a small trend for context, then the pattern drawn candle by candle, with buyers or sellers reacting.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Candlestick patterns: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;

// patterns: ctx = closes before the pattern (trend), pat = the pattern candles
const P = [
  { name: 'HAMMER', ctx: [121, 119, 120, 116, 113, 114, 110], pat: [{ o: 108.6, c: 110.8, h: 111.2, l: 102.8 }], side: 'buy', mean: 'KHAREEDAAR LAUT AAYE' },
  { name: 'SHOOTING STAR', ctx: [100, 102.5, 101.8, 105, 107.5, 106.8, 110.5], pat: [{ o: 111, c: 108.9, h: 117.6, l: 108.6 }], side: 'sell', mean: 'BECHNE WAALE HAAVI' },
  { name: 'DOJI', ctx: [100, 103, 102, 104.5, 103.6, 105.2], pat: [{ o: 105.2, c: 105.3, h: 109, l: 101.6 }], side: 'both', mean: 'BAZAAR ULJHAN MEIN' },
  { name: 'MARUBOZU', ctx: [100, 101.2, 99.6, 100.8, 99.9, 100.4], pat: [{ o: 100.4, c: 109.6, h: 109.6, l: 100.4 }], side: 'buy', mean: 'POORI TAAQAT' },
  { name: 'SPINNING TOP', ctx: [100, 102, 101, 103, 102.2, 103.4], pat: [{ o: 103.2, c: 104, h: 107.4, l: 99.6 }], side: 'both', mean: 'KOI NAHI JEET RAHA' },
  { name: 'BULLISH ENGULFING', ctx: [113, 111, 111.8, 109, 107.4], pat: [{ o: 107.4, c: 105.2, h: 107.8, l: 104.8 }, { o: 104.8, c: 109.2, h: 109.6, l: 104.4 }], side: 'buy', mean: 'POORA NIGAL GAYI' },
  { name: 'BEARISH ENGULFING', ctx: [100, 102, 101.2, 104, 105.6], pat: [{ o: 105.6, c: 107.8, h: 108.2, l: 105.2 }, { o: 108.2, c: 103.8, h: 108.6, l: 103.4 }], side: 'sell', mean: 'POORA NIGAL GAYI' },
  { name: 'MORNING STAR', ctx: [115, 113, 113.8, 111], pat: [{ o: 111, c: 105.6, h: 111.4, l: 105.2 }, { o: 105, c: 104.6, h: 105.8, l: 103.6 }, { o: 105, c: 110.4, h: 110.8, l: 104.6 }], side: 'buy', mean: 'GIRAAVAT THAKI' },
  { name: 'EVENING STAR', ctx: [100, 102, 101.2, 104], pat: [{ o: 104, c: 109.4, h: 109.8, l: 103.6 }, { o: 109.8, c: 110.2, h: 111.2, l: 109.2 }, { o: 109.8, c: 104.6, h: 110, l: 104.2 }], side: 'sell', mean: 'TEZI THAKI' },
  { name: '3 WHITE SOLDIERS', ctx: [107, 105.4, 106, 104, 102.8], pat: [{ o: 102.8, c: 105.6, h: 106, l: 102.4 }, { o: 105.2, c: 108.4, h: 108.8, l: 104.8 }, { o: 108, c: 111.6, h: 112, l: 107.6 }], side: 'buy', mean: 'KHAREEDAAR CONTROL MEIN' },
];
const CAND = P.map((p, i) => { const pre = C.mk(p.ctx, 11 + i * 7, { wick: 0.3 }); return [...pre, ...p.pat]; });
const NPRE = P.map(p => p.ctx.length);
const box_ = cs => { const lo = Math.min(...cs.map(d => d.l)), hi = Math.max(...cs.map(d => d.h)), pad = (hi - lo) * 0.12; return { x0: 80, x1: 1000, top: 560, bot: 1260, min: lo - pad, max: hi + pad }; };
const NUMW = ['EK', 'DO', 'TEEN', 'CHAAR', 'PAANCH', 'CHHAH', 'SAAT', 'AATH', 'NAU', 'DAS'];

// mini candle icon for the cheat-sheet grid; d = OHLC centred around 0, s = px per unit
function icon(ctx, x, y, cs, s = 9, cw = 26, k = 1) {
  const all = cs.flatMap(d => [d.h, d.l]), mid = (Math.max(...all) + Math.min(...all)) / 2, gap = cw * 1.5;
  s = Math.min(16, 118 / (Math.max(...all) - Math.min(...all)));
  cs.forEach((d, j) => { const xx = x + (j - (cs.length - 1) / 2) * gap, Y = p => y - (p - mid) * s * k, col = d.c >= d.o ? GRN : RED;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xx, Y(d.h)); ctx.lineTo(xx, Y(d.l)); ctx.stroke();
    ctx.fillRect(xx - cw / 2, Math.min(Y(d.o), Y(d.c)), cw, Math.max(4, Math.abs(Y(d.o) - Y(d.c)))); ctx.restore(); });
}

function s0(ctx, t) { // Sirf 10 candle pehchaan lo ... Video save kar lo
  stamp(ctx, '10 CANDLES', 540, 300, S(0), t, { size: 120, c: NAVY });
  P.forEach((p, i) => { H.hit('click', S(0) + 0.27 + i * 0.22, 0.16); const k = pop(t, S(0) + 0.25 + i * 0.22, 0.3); if (k <= 0) return;
    const cx = i === 9 ? 540 : 200 + (i % 3) * 340, cy = 470 + Math.floor(i / 3) * 225; scaleIn(ctx, k, cx, cy, () => {
      box(ctx, -150, -95, 300, 190, { fill: '#ffffff', c: '#c9d2dc', lw: 4, seed: 30 + i }); icon(ctx, 0, -20, p.pat, 7, 22);
      text(ctx, p.name, 0, 72, { size: p.name.length > 12 ? 22 : 28, c: SLATE }); }); });
  const tv = at(0, 'save'); H.hit('page', tv + 0.05, 0.4); if (t > tv - 0.1) scaleIn(ctx, pop(t, tv, 0.35), 880, 1190, () => { // bookmark
    fillPoly(ctx, [[-60, -90], [60, -90], [60, 90], [0, 50], [-60, 90]], YEL, 3, 0.4); text(ctx, 'SAVE', 0, 10, { size: 40, c: '#ffffff' }); });
  if (t > at(0, 'chart')) man(ctx, t, 220, 1440, 'grin', [[-60, -150], [60, -40]], 4, 0.55);
}
// one pattern scene builder
function pat(i) {
  const p = P[i], cs = CAND[i], B = box_(cs), N = cs.length + 1, L = i + 1, n0 = NPRE[i];
  return (ctx, t) => {
    const tn = at(L, p.name.split(' ')[0].toLowerCase().replace('3', 'three')), tm = S(L) + (E(L) - S(L)) * 0.72;
    // number badge + name; a pop as each new pattern lands, a soft click when its meaning appears
    H.hit('pop', S(L) + 0.04, 0.32, 'turn'); H.hit('click', tm + 0.04, 0.2);
    scaleIn(ctx, pop(t, S(L), 0.3), 130, 280, () => { ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill(); text(ctx, String(i + 1), 0, 28, { size: 90, c: '#ffffff' }); });
    w(ctx, p.name, 600, 300, Math.max(S(L), tn - 0.1), t, { size: p.name.length > 13 ? 64 : 80, c: NAVY, dur: 0.45 });
    // trend first, then the pattern grows candle by candle
    const grow = clamp((t - S(L) + 0.1) / 0.6) * n0 + clamp((t - (S(L) + 0.6)) / Math.max(0.8, (tm - S(L) - 0.9))) * p.pat.length;
    C.draw(ctx, cs, B, { n: grow, N, dim: j => j < n0, bodyW: 0.66, wickW: 7 });
    // highlight ring around the pattern
    if (grow > n0 + 0.2) { const xa = C.X(n0, B, N) - 55, xb = C.X(cs.length - 1, B, N) + 55, ya = C.Y(Math.max(...p.pat.map(d => d.h)), B) - 40, yb = C.Y(Math.min(...p.pat.map(d => d.l)), B) + 40;
      box(ctx, xa, ya, xb - xa, yb - ya, { c: YEL, lw: 6, seed: 50 + i, prog: ramp(t, S(L) + 0.7, 0.5) }); }
    // what it means
    const mk = ramp(t, tm, 0.35); if (mk > 0) { const col = p.side === 'buy' ? GRN : p.side === 'sell' ? RED : BLUE;
      scaleIn(ctx, pop(t, tm, 0.35), 540, 1370, () => { box(ctx, -330, -62, 660, 124, { fill: col, c: col, lw: 4, seed: 70 + i }); text(ctx, p.mean, 0, 20, { size: p.mean.length > 18 ? 44 : p.mean.length > 14 ? 52 : 60, c: '#ffffff' }); }); }
    // buyers / sellers react
    const x = i % 2 ? 965 : 115;
    if (p.side === 'buy') man(ctx, t, x, 1470, t > tm ? 'grin' : 'neutral', t > tm ? [[-140, -170], [140, -170]] : [[-20, -10], [20, 10]], 81 + i, 0.62, { c: GRN });
    else if (p.side === 'sell') man(ctx, t, x, 1470, t > tm ? 'angry' : 'neutral', t > tm ? [[-60, 120], [60, 120]] : [[-20, -10], [20, 10]], 81 + i, 0.62, { c: RED, lean: t > tm ? 14 : 0 });
    else { man(ctx, t, 115, 1470, 'worried', [[-120, -60], [40, 10]], 81 + i, 0.58, { c: GRN }); man(ctx, t, 965, 1470, 'worried', [[-40, 10], [120, -60]], 91 + i, 0.58, { c: RED });
      if (t > tm) text(ctx, '?', 540, 1500 - 20 * Math.sin(t * 4), { size: 120, c: BLUE }); }
  };
}
function s11(ctx, t) { // Par yaad rakho, candle akeli kuch nahi. Support ya resistance par bane, tabhi dhyaan do.
  H.hit('drop', S(11) + 0.02, 0.55, 'turn', { cut: 0.7 }); w(ctx, 'AKELI CANDLE = KUCH NAHI', 540, 300, S(11), t, { size: 62, c: RED, dur: 0.5 });
  const B = { x0: 80, x1: 1000, top: 520, bot: 1300, min: 96, max: 124 }, N = 14;
  const cs = [...C.mk([121, 118, 119.5, 115, 112, 113, 108.6, 105.2], 7, { wick: 0.3 }), { o: 104.6, c: 105.4, h: 105.8, l: 100.2 }];
  const ts = at(11, 'support'); C.draw(ctx, cs, B, { n: 4 + clamp((t - S(11)) / 1.5) * 5, N, bodyW: 0.55 });
  // floating hammer in mid-air on the left (no level) = cross
  if (t < ts) { crossMark(ctx, 860, 700, clamp((t - at(11, 'akeli')) / 0.3), 1.3, 3); label(ctx, 'BEECH HAVA MEIN', 820, 860, RED, { size: 44, alpha: ramp(t, at(11, 'akeli'), 0.3) }); }
  if (t > ts - 0.1) { const y = C.Y(100.4, B); C.level(ctx, y, 80, 1000, { c: BLUE, w: 7, prog: ramp(t, ts, 0.5) }); label(ctx, 'SUPPORT', 200, y + 70, BLUE, { size: 52, alpha: ramp(t, ts, 0.3) });
    const td = at(11, 'dhyaan'); checkMark(ctx, 860, 700, clamp((t - td) / 0.35), 1.5, 4); label(ctx, 'AB DHYAAN DO', 820, 880, GRN, { size: 50, alpha: ramp(t, td, 0.3) }); }
}
function s12(ctx, t) { // Inmein se aapki pasandeeda candle kaunsi hai? Comment karo.
  w(ctx, 'AAPKI FAVOURITE?', 540, 300, S(12), t, { size: 84, c: NAVY, dur: 0.45 });
  P.forEach((p, i) => { const cx = 200 + (i % 3) * 340, cy = 520 + Math.floor(i / 3) * 140; const k = ramp(t, S(12) + i * 0.06, 0.2);
    ctx.save(); ctx.globalAlpha *= k; icon(ctx, cx - 90, cy, p.pat, 4, 12); text(ctx, p.name, cx + 30, cy + 12, { size: 26, c: SLATE }); ctx.restore(); });
  cta(ctx, t, at(12, 'comment'));
}
await K.run([s0, ...P.map((_, i) => pat(i)), s11, s12]);
