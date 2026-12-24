// Extra props for the 7% Club Shorts of 2-8 Jan 2027: running and waiting figures, an order-book ladder, a swing-chart
// (zigzag) with labelled highs and lows, an indicator panel, a moving stop line.
import { COL } from './lesson.mjs';
import * as C from './candles.mjs';
export function jk(R, H) {
  const { text, strokePath, box, fillPoly, clamp, lerp, fig, pop, ramp } = R;
  const J = {};
  // a figure that runs (legs and arms swing); dir = 1 faces right
  J.runner = (ctx, t, x, y, s, c, mood = 'grin', seed = 900, sp = 9, dir = 1) => { const a = Math.sin(t * sp) * 38, b = Math.cos(t * sp) * 30;
    fig(ctx, { x, y: y - Math.abs(Math.sin(t * sp)) * 10 * s, s, c, mood, seed, t, lean: 14 * dir, arms: [[-a * dir, -a * dir - 40], [a * dir, a * dir + 40]], legs: [[a, a + 30 * dir], [-a, -a + 30 * dir]] }); };
  // a figure that waits: arms folded, a little foot tap
  J.waiter = (ctx, t, x, y, s, c, mood = 'neutral', seed = 920) => { const tap = Math.max(0, Math.sin(t * 5)) * 12;
    fig(ctx, { x, y, s, c, mood, seed, t, arms: [[-35, 70], [35, -70]], legs: [[-14, -10], [14 + tap, 10 + tap]] }); };
  // a figure pointing at (px, py) with the right arm
  J.pointer = (ctx, t, x, y, s, c, px, py, mood = 'neutral', seed = 940) => { const sy = y - 128 * s; const a = Math.atan2(px - x, py - sy) * 180 / Math.PI;
    fig(ctx, { x, y, s, c, mood, seed, t, arms: [[-20, -10], [a, a]], legs: [[-14, -10], [14, 10]] }); };
  // order book ladder: rows [{p, q, side:'bid'|'ask'}], each row may be eaten (k 0..1 shrinks q); returns row y of each price
  J.ladder = (ctx, x, y, rows, o = {}) => { const rh = o.rh || 74, w = o.w || 620, ys = {};
    text(ctx, 'BID', x - w / 4, y - 26, { size: 40, c: COL.GRN }); text(ctx, 'ASK', x + w / 4, y - 26, { size: 40, c: COL.RED });
    rows.forEach((r, i) => { const yy = y + i * rh; ys[r.p] = yy + rh / 2; const left = r.side === 'bid';
      box(ctx, x - w / 2, yy, w, rh - 8, { fill: '#ffffff', c: '#c9d1da', lw: 3, seed: 950 + i });
      text(ctx, '₹' + r.p.toFixed(2), x, yy + rh / 2 + 14, { size: 36, c: COL.SLATE });
      const k = r.k ?? 1; if (k <= 0) return; const bw = Math.min(w / 2 - 110, r.q * 9) * k;
      ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = left ? '#cde8d6' : '#f6d2cd';
      if (left) ctx.fillRect(x - 100 - bw, yy + 8, bw, rh - 24); else ctx.fillRect(x + 100, yy + 8, bw, rh - 24); ctx.restore();
      text(ctx, String(Math.round(r.q * k)), left ? x - 110 - bw / 2 : x + 110 + bw / 2, yy + rh / 2 + 12, { size: 30, c: left ? COL.GRN : COL.RED }); });
    return ys; };
  // zigzag swing chart: pts [[i, price], ...], drawn to prog; marks labels at chosen points
  J.zig = (ctx, pts, b, N, prog, o = {}) => C.path(ctx, pts, b, N, { prog, c: o.c || COL.CH, w: o.w || 9 });
  J.dot = (ctx, pt, b, N, col, k = 1, r = 16) => { if (k <= 0) return; ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(C.X(pt[0], b, N), C.Y(pt[1], b), r * k, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  J.tag = (ctx, s, pt, b, N, col, k = 1, dy = -50, size = 34) => { if (k <= 0) return; text(ctx, s, C.X(pt[0], b, N), C.Y(pt[1], b) + dy, { size, c: col, alpha: clamp(k) }); };
  // horizontal line through a point, from point to the right edge
  J.hline = (ctx, pt, b, N, col, prog = 1, w = 5) => C.level(ctx, C.Y(pt[1], b), C.X(pt[0], b, N), b.x1, { c: col, w, prog });
  // an indicator panel (0-100) with a line through values vals[i], drawn up to n points
  J.panel = (ctx, vals, b, N, n, o = {}) => { box(ctx, b.x0, b.top, b.x1 - b.x0, b.bot - b.top, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 980 });
    const yv = v => b.bot - v / 100 * (b.bot - b.top); [30, 70].forEach(v => C.level(ctx, yv(v), b.x0, b.x1, { c: '#c9d1da', w: 3 }));
    text(ctx, o.name || 'RSI', b.x0 + 70, b.top + 44, { size: 34, c: COL.DIM });
    const pts = vals.slice(0, Math.max(1, Math.ceil(n))).map((v, i) => [C.X(i, b, N), yv(v)]); if (pts.length > 1) strokePath(ctx, pts, { w: 7, c: o.c || '#7b4fc9', seed: 981, amp: 0.2 });
    return yv; };
  return J;
}
