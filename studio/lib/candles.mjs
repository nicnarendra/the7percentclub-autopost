// Candle-chart helpers for 7% Club trading lesson Shorts (9:16 canvas).
// mk(closes, seed): build OHLC candles from a list of closes. Each candle opens at the previous close.
// draw(ctx, cs, box, o): draw candles; box = {x0, x1, top, bot, min, max}; o.n = how many candles are shown (fractional grows the last one).
let SEEDV = 1;
const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
export function mk(closes, seed = 1, o = {}) {
  const out = []; let prev = o.open ?? closes[0] * 0.995;
  closes.forEach((c, i) => {
    const op = i === 0 ? prev : out[i - 1].c, body = Math.abs(c - op) || Math.abs(c) * 0.002;
    const up = (o.wick ?? 0.35) * body + rnd(seed + i) * body * 0.4, dn = (o.wick ?? 0.35) * body + rnd(seed + i + 77) * body * 0.4;
    out.push({ o: op, c, h: Math.max(op, c) + up, l: Math.min(op, c) - dn, v: o.vol ? o.vol[i] : 0.4 + rnd(seed + i * 3) * 0.6 });
  });
  return out;
}
export const Y = (p, b) => b.bot - (p - b.min) / (b.max - b.min) * (b.bot - b.top);
export const X = (i, b, N) => b.x0 + (i + 0.5) * (b.x1 - b.x0) / N;
export function draw(ctx, cs, b, o = {}) {
  const N = o.N || cs.length, n = o.n ?? cs.length, cw = (b.x1 - b.x0) / N * (o.bodyW || 0.62);
  const G = o.up || '#21945a', R = o.down || '#d93b2b';
  for (let i = 0; i < cs.length; i++) {
    if (n <= i) break; const k = Math.min(1, n - i), d = cs[i], x = X(i, b, N);
    const col = (o.color && o.color[i]) || (d.c >= d.o ? G : R);
    const yo = Y(d.o, b), yc = Y(d.o + (d.c - d.o) * k, b), yh = Y(d.o + (d.h - d.o) * k, b), yl = Y(d.o + (d.l - d.o) * k, b);
    ctx.save(); if (o.dim && o.dim(i)) ctx.globalAlpha *= 0.3;
    ctx.strokeStyle = col; ctx.lineWidth = o.wickW || 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, Math.min(yh, yo, yc)); ctx.lineTo(x, Math.max(yl, yo, yc)); ctx.stroke();
    ctx.fillStyle = col; const top = Math.min(yo, yc), h = Math.max(4, Math.abs(yc - yo));
    ctx.fillRect(x - cw / 2, top, cw, h);
    if (o.vol) { const vb = o.vol, vh = d.v * (vb.bot - vb.top) * k; ctx.globalAlpha *= (o.volHi && o.volHi(i)) ? 1 : 0.45; ctx.fillStyle = (o.volHi && o.volHi(i)) ? (o.volHiC || '#d99a00') : col; ctx.fillRect(x - cw / 2, vb.bot - vh, cw, vh); }
    ctx.restore();
  }
}
// horizontal level line with an optional label; prog draws it left to right
export function level(ctx, y, x0, x1, o = {}) {
  const p = o.prog ?? 1; if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = o.c || '#2a3242'; ctx.lineWidth = o.w || 4; if (o.dash !== false) ctx.setLineDash(o.dash || [18, 12]);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * p, y); ctx.stroke(); ctx.restore();
}
// a price path (polyline) through points [i, price], drawn up to fraction p
export function path(ctx, pts, b, N, o = {}) {
  const p = o.prog ?? 1, n = Math.max(1, Math.floor((pts.length - 1) * p)), f = (pts.length - 1) * p - n;
  ctx.save(); ctx.strokeStyle = o.c || '#1d1d1f'; ctx.lineWidth = o.w || 8; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= Math.min(n, pts.length - 1); i++) { const [a, v] = pts[i]; const x = X(a, b, N), y = Y(v, b); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  if (n < pts.length - 1 && f > 0) { const [a0, v0] = pts[n], [a1, v1] = pts[n + 1]; ctx.lineTo(X(a0 + (a1 - a0) * f, b, N), Y(v0 + (v1 - v0) * f, b)); }
  ctx.stroke(); ctx.restore();
}
export function tipOf(pts, p) { const n = (pts.length - 1) * p, i = Math.min(pts.length - 2, Math.floor(n)), f = n - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }
