// 7% Club week Short (27 Dec): 7 chart patterns cheat-sheet. Pattern cheat-sheets are among the most saved Hindi trading Shorts
// (e.g. "chart patterns jo har trader ko pata hone chahiye"); own lines, own drawings. Each pattern is drawn as a price path on its own
// card, its key line appears, then the breakout, and a trader reacts.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Chart patterns: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);

// pts = [x, y] in 0..10 / 0..10 space; line = [y] level (neckline / resistance); brk = breakout segment; side = buy|sell
const PT = [
  { name: 'HEAD & SHOULDERS', key: 'head', pts: [[0, 3], [1.2, 6], [2, 4.6], [3.4, 8.6], [4.8, 4.5], [6, 6.1], [7, 4.4]], line: 4.5, brk: [[7, 4.4], [8.2, 2.4], [8.8, 3], [10, 1.2]], side: 'sell', mean: 'GIRAAVAT KA SANKET' },
  { name: 'INVERSE H&S', key: 'inverse', pts: [[0, 7], [1.2, 4], [2, 5.4], [3.4, 1.4], [4.8, 5.5], [6, 3.9], [7, 5.6]], line: 5.5, brk: [[7, 5.6], [8.2, 7.6], [8.8, 7], [10, 8.8]], side: 'buy', mean: 'TEZI KA SANKET' },
  { name: 'DOUBLE TOP', key: 'double', pts: [[0, 2], [2, 7.8], [3.6, 5], [5.4, 7.8], [7, 4.9]], line: 5, brk: [[7, 4.9], [8.4, 3], [10, 1.6]], side: 'sell', mean: 'KHAREEDAAR THAKE', top: 7.8 },
  { name: 'DOUBLE BOTTOM', key: 'double', pts: [[0, 8], [2, 2.2], [3.6, 5], [5.4, 2.2], [7, 5.1]], line: 5, brk: [[7, 5.1], [8.4, 7], [10, 8.4]], side: 'buy', mean: 'BECHNE WAALE THAKE', top: 2.2 },
  { name: 'BULL FLAG', key: 'bull', pts: [[0, 1.5], [2.6, 7.2], [3.4, 6.6], [4.2, 6.9], [5, 6.2], [5.8, 6.5], [6.6, 5.9]], flag: [[2.6, 7.2], [6.6, 6.5], [6.6, 5.9], [2.6, 6.6]], brk: [[6.6, 5.9], [8.2, 8.4], [10, 9.4]], side: 'buy', mean: 'CHAAL AAGE' },
  { name: 'ASCENDING TRIANGLE', key: 'ascending', pts: [[0, 2], [1.4, 7], [2.4, 3.6], [3.8, 7], [4.8, 4.8], [6, 7], [6.8, 5.8], [7.6, 7]], line: 7, rising: [[2.4, 3.6], [6.8, 5.8]], brk: [[7.6, 7], [8.8, 8.8], [10, 9.6]], side: 'buy', mean: 'DABAAV BAN RAHA' },
  { name: 'CUP & HANDLE', key: 'cup', pts: [[0, 7.4], [0.8, 5.6], [1.8, 3.4], [3, 2.6], [4.2, 3.2], [5.2, 5.2], [6, 7.2], [6.6, 6.4], [7.2, 6.6], [7.8, 7.2]], line: 7.3, brk: [[7.8, 7.2], [9, 9], [10, 9.6]], side: 'buy', mean: 'HANDLE KE UPAR' },
];
const NUMW = ['EK', 'DO', 'TEEN', 'CHAAR', 'PAANCH', 'CHHAH', 'SAAT'];
const CARD = { x0: 90, x1: 990, top: 470, bot: 1230 };
const mx = x => lerp(CARD.x0 + 50, CARD.x1 - 50, x / 10), my = y => lerp(CARD.bot - 50, CARD.top + 60, y / 10);
function trace(ctx, pts, prog, col, wd = 10) { if (prog <= 0) return; strokePath(ctx, pts.map(([x, y]) => [mx(x), my(y)]), { w: wd, c: col, seed: 7, prog, amp: 0.4 }); }
function mini(ctx, p, x, y, s) { const q = p.pts.concat(p.brk.slice(1)); strokePath(ctx, q.map(([a, b]) => [x + (a - 5) * s, y - (b - 5) * s]), { w: 5, c: p.side === 'buy' ? GRN : RED, seed: 9, amp: 0.3 }); }

function s0(ctx, t) { // Ye 7 chart pattern pehchaan lo, aur badi chaal se pehle hi taiyaar rahoge. Video save kar lo.
  stamp(ctx, '7 PATTERNS', 540, 310, S(0), t, { size: 120, c: NAVY });
  PT.forEach((p, i) => { H.hit('click', S(0) + 0.32 + i * 0.2, 0.15); const k = pop(t, S(0) + 0.3 + i * 0.2, 0.3); const cx = i === 6 ? 540 : 200 + (i % 3) * 340, cy = 520 + Math.floor(i / 3) * 260;
    scaleIn(ctx, k, cx, cy, () => { box(ctx, -150, -110, 300, 220, { fill: '#ffffff', c: '#c9d2dc', lw: 4, seed: 30 + i }); mini(ctx, p, 0, -10, 22); text(ctx, p.name, 0, 92, { size: p.name.length > 14 ? 20 : 26, c: SLATE }); }); });
  const tv = at(0, 'save'); H.hit('page', tv + 0.05, 0.4); if (t > tv - 0.1) scaleIn(ctx, pop(t, tv, 0.35), 880, 1330, () => { fillPoly(ctx, [[-60, -90], [60, -90], [60, 90], [0, 50], [-60, 90]], YEL, 3, 0.4); text(ctx, 'SAVE', 0, 10, { size: 40, c: '#ffffff' }); });
}
function pat(i) {
  const p = PT[i], L = i + 1, col = p.side === 'buy' ? GRN : RED;
  return (ctx, t) => {
    const tn = at(L, p.key), tline = at(L, i === 6 ? 'handle' : i >= 4 ? (i === 4 ? 'aaraam' : 'rukaavat') : i < 2 ? 'neckline' : 'lauta'), tb = Math.max(tline + 0.6, S(L) + (E(L) - S(L)) * 0.7);
    H.hit('pop', S(L) + 0.04, 0.32, 'turn'); H.hit('drop', tb + 0.05, 0.35);
    // card swings in from the side
    const k = ramp(t, S(L) - 0.05, 0.45); ctx.save(); ctx.translate(lerp(i % 2 ? 600 : -600, 0, k), 0); ctx.globalAlpha *= k;
    box(ctx, CARD.x0, CARD.top, CARD.x1 - CARD.x0, CARD.bot - CARD.top, { fill: '#ffffff', c: '#c9d2dc', lw: 5, seed: 80 + i });
    trace(ctx, p.pts, clamp((t - S(L) - 0.2) / Math.max(0.8, tline - S(L) - 0.3)), SLATE);
    if (p.line != null && t > tline - 0.1) C.level(ctx, my(p.line), CARD.x0 + 30, CARD.x1 - 30, { c: BLUE, w: 7, prog: ramp(t, tline, 0.5) });
    if (p.top != null && t > tline - 0.1) { const xs = p.pts.filter(q => q[1] === p.top).map(q => mx(q[0])); xs.forEach(x => { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, my(p.top), 44 * ramp(t, tline, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }); }
    if (p.flag && t > tline - 0.1) { ctx.save(); ctx.globalAlpha *= 0.25 * ramp(t, tline, 0.4); fillPoly(ctx, p.flag.map(([x, y]) => [mx(x), my(y)]), YEL, 8, 0.2); ctx.restore(); }
    if (p.rising && t > tline - 0.1) strokePath(ctx, p.rising.map(([x, y]) => [mx(x), my(y)]), { w: 7, c: BLUE, seed: 11, prog: ramp(t, tline + 0.3, 0.5) });
    if (i === 6 && t > at(L, 'katori') - 0.1) label(ctx, 'KATORI', mx(3), my(1.6), DIM, { size: 44, alpha: ramp(t, at(L, 'katori'), 0.3) });
    trace(ctx, p.brk, clamp((t - tb) / 0.8), col, 12);
    ctx.restore();
    scaleIn(ctx, pop(t, S(L), 0.3), 130, 300, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill(); text(ctx, String(L), 0, 28, { size: 86, c: '#ffffff' }); });
    w(ctx, p.name, 590, 310, Math.max(S(L), tn - 0.1), t, { size: p.name.length > 15 ? 60 : 76, c: NAVY, dur: 0.45 });
    P.pill(ctx, p.mean, 540, 1330, col, pop(t, tb + 0.3, 0.35), 50);
    const x = i % 2 ? 960 : 120; man(ctx, t, x, 1490, t > tb ? (p.side === 'buy' ? 'grin' : 'shock') : 'neutral', t > tb ? (p.side === 'buy' ? [[-130, -160], [130, -160]] : [[-90, -150], [90, -150]]) : [[-20, -10], [20, 10]], 60 + i, 0.48, { c: col });
  };
}
function s8(ctx, t) { // Par dhyaan rahe. Pattern tabhi poora, jab candle line ke paar band ho. Aadha bana pattern, andaaza hai, signal nahi.
  H.hit('drop', S(8) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'DHYAAN RAHE', 540, 310, S(8), t, { size: 96, c: RED });
  const B = { x0: 120, x1: 960, top: 480, bot: 1080, min: 100, max: 110 }, ly = C.Y(104, B);
  const cs = C.mk([106, 108.2, 105.6, 104.2, 106.4, 108.1, 105.4, 104.4], 3, { open: 103, wick: 0.3 });
  const tc = at(8, 'band'); const last = { o: 104.4, c: lerp(104.4, 102.6, ramp(t, tc, 0.7)), h: 104.6, l: lerp(104.4, 102.3, ramp(t, tc, 0.7)) };
  C.draw(ctx, [...cs, last], B, { n: 8 + clamp((t - tc + 0.1) / 0.7), N: 10, bodyW: 0.55 }); C.level(ctx, ly, 120, 960, { c: BLUE, w: 6 }); label(ctx, 'LINE', 920, ly - 20, BLUE, { size: 36, align: 'right' });
  if (t > tc + 0.5) { checkMark(ctx, 900, C.Y(101.8, B) + 40, clamp((t - tc - 0.5) / 0.3), 1.6, 91); label(ctx, 'CLOSE PAAR = POORA', 540, 1150, GRN, { size: 48 }); }
  const ta = at(8, 'aadha'), ts = at(8, 'signal'); if (t > ta - 0.1) { scaleIn(ctx, pop(t, ta, 0.35), 330, 1360, () => { box(ctx, -190, -90, 380, 180, { fill: '#ffffff', c: '#c9d2dc', lw: 4, seed: 92 }); strokePath(ctx, [[-150, 40], [-80, -40], [-10, 10], [50, -40]], { w: 6, c: SLATE, seed: 93 }); strokePath(ctx, [[50, -40], [150, 40]], { w: 6, c: DIM, seed: 94, dash: true }); text(ctx, '?', 120, -10, { size: 70, c: YEL }); });
    label(ctx, 'ANDAAZA', 330, 1490, YEL, { size: 44, alpha: ramp(t, at(8, 'andaaza'), 0.3) }); }
  if (t > ts) { P.pill(ctx, 'SIGNAL', 780, 1360, GRN, pop(t, ts - 0.1, 0.3), 54); crossMark(ctx, 920, 1360, clamp((t - ts - 0.1) / 0.3), 1.4, 95); }
}
function s9(ctx, t) { // Aapko inmein se kaun sa sabse zyaada dikhta hai? Comment karo.
  w(ctx, 'AAPKO KAUN SA?', 540, 310, S(9), t, { size: 90, c: NAVY });
  PT.forEach((p, i) => { const k = ramp(t, S(9) + i * 0.06, 0.2); const cx = 200 + (i % 3) * 340, cy = 520 + Math.floor(i / 3) * 140; ctx.save(); ctx.globalAlpha *= k; mini(ctx, p, cx - 80, cy, 9); text(ctx, String(i + 1), cx + 40, cy + 16, { size: 50, c: SLATE }); ctx.restore(); });
  cta(ctx, t, at(9, 'comment'));
}
await K.run([s0, ...PT.map((_, i) => pat(i)), s8, s9]);
