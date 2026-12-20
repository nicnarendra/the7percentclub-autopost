// Extra props for the 7% Club week Shorts (23 Dec - 1 Jan): clock, stopwatch, newspaper, tag pill, arrow, crowd, big player, zone band.
import { COL } from './lesson.mjs';
export function props(R) {
  const { text, strokePath, box, fillPoly, clamp, lerp, mini, fig } = R;
  const P = {};
  // wall clock; hh:mm shown by hands, spin = extra turns of the minute hand
  P.clock = (ctx, x, y, r, hh, mm, k = 1, seed = 300) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    strokePath(ctx, R.circlePts(0, 0, r, r, 40), { w: 8, c: COL.SLATE, seed, close: true });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; strokePath(ctx, [[Math.sin(a) * r * .8, -Math.cos(a) * r * .8], [Math.sin(a) * r * .9, -Math.cos(a) * r * .9]], { w: 5, c: COL.SLATE, seed: seed + i }); }
    const am = mm / 60 * Math.PI * 2, ah = (hh % 12 + mm / 60) / 12 * Math.PI * 2;
    strokePath(ctx, [[0, 0], [Math.sin(ah) * r * .5, -Math.cos(ah) * r * .5]], { w: 10, c: COL.CH, seed: seed + 20 });
    strokePath(ctx, [[0, 0], [Math.sin(am) * r * .75, -Math.cos(am) * r * .75]], { w: 7, c: COL.RED, seed: seed + 21 });
    ctx.fillStyle = COL.CH; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  // stopwatch filling up to frac (0..1) with a label in the middle
  P.stopwatch = (ctx, x, y, r, frac, lab, k = 1, seed = 320) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    box(ctx, -22, -r - 46, 44, 34, { fill: COL.SLATE, c: COL.SLATE, lw: 4, seed });
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(217,154,0,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .92, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.closePath(); ctx.fill();
    strokePath(ctx, R.circlePts(0, 0, r, r, 40), { w: 9, c: COL.SLATE, seed: seed + 1, close: true });
    const a = frac * Math.PI * 2; strokePath(ctx, [[0, 0], [Math.sin(a) * r * .8, -Math.cos(a) * r * .8]], { w: 7, c: COL.RED, seed: seed + 2 });
    if (lab) text(ctx, lab, 0, r * .55, { size: r * .32, c: COL.NAVY }); ctx.restore(); };
  // folded newspaper with a headline
  P.paper = (ctx, x, y, w, h, head, k = 1, seed = 340, rot = -0.05) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);
    box(ctx, -w / 2, -h / 2, w, h, { fill: '#f3efe4', c: COL.SLATE, lw: 5, seed });
    text(ctx, 'BAZAAR TIMES', 0, -h / 2 + 56, { size: 38, c: COL.SLATE, weight: 'bold' });
    strokePath(ctx, [[-w / 2 + 24, -h / 2 + 76], [w / 2 - 24, -h / 2 + 76]], { w: 4, c: COL.SLATE, seed: seed + 1 });
    const hl = Array.isArray(head) ? head : [head]; hl.forEach((l, i) => text(ctx, l, 0, -h / 2 + 140 + i * 62, { size: 54, c: COL.CH, weight: 'bold' }));
    for (let i = 0; i < 4; i++) strokePath(ctx, [[-w / 2 + 30, -h / 2 + 150 + hl.length * 62 + i * 30], [w / 2 - 30 - (i % 2) * 60, -h / 2 + 150 + hl.length * 62 + i * 30]], { w: 3, c: '#b9b2a0', seed: seed + 5 + i });
    ctx.restore(); };
  // rounded tag / pill
  P.pill = (ctx, s, x, y, col, k = 1, size = 50, fg = '#ffffff') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const w = Math.max(160, s.length * size * 0.62 + 70), h = size * 1.6; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
    text(ctx, s, 0, size * 0.36, { size, c: fg }); ctx.restore(); };
  // fat arrow from (x0,y0) to (x1,y1), drawn up to prog
  P.arrow = (ctx, x0, y0, x1, y1, col, prog = 1, wd = 12, seed = 360) => { if (prog <= 0) return; const x = lerp(x0, x1, prog), y = lerp(y0, y1, prog);
    strokePath(ctx, [[x0, y0], [x, y]], { w: wd, c: col, seed }); if (prog < 0.98) return; const a = Math.atan2(y1 - y0, x1 - x0), L = wd * 3.2;
    fillPoly(ctx, [[x1 + Math.cos(a) * wd, y1 + Math.sin(a) * wd], [x1 - Math.cos(a - 0.5) * L, y1 - Math.sin(a - 0.5) * L], [x1 - Math.cos(a + 0.5) * L, y1 - Math.sin(a + 0.5) * L]], col, seed + 1, 0.2); };
  // a crowd of small traders; mood per person, jump makes them bob
  P.crowd = (ctx, t, x0, y, n, gap, s, col, mood = 'neutral', jump = 0, seed = 400) => { for (let i = 0; i < n; i++) { const b = jump ? Math.abs(Math.sin(t * 6 + i)) * jump : 0; mini(ctx, x0 + i * gap, y - b, s, col, mood, seed + i, t); } };
  // the big player: a large dark figure in a suit with sunglasses
  P.whale = (ctx, t, x, y, s, mood = 'smug', arms, seed = 420, k = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k;
    fig(ctx, { x, y, s, c: COL.NAVY, mood, seed, t, arms: arms || [[-40, 30], [40, 30]], legs: [[-18, -10], [18, 10]] });
    const hy = y - 128 * s - 14 * s - 36 * s; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(x - 34 * s, hy - 16 * s, 30 * s, 18 * s, 6 * s); ctx.roundRect(x + 4 * s, hy - 16 * s, 30 * s, 18 * s, 6 * s); ctx.fill();
    ctx.restore(); };
  // shaded horizontal band between two y values
  P.band = (ctx, x0, x1, ya, yb, col, alpha = 0.18, prog = 1) => { if (prog <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = col; ctx.fillRect(x0, Math.min(ya, yb), (x1 - x0) * prog, Math.abs(yb - ya)); ctx.restore(); };
  // order slip (BUY / SELL ticket)
  P.slip = (ctx, s, x, y, col, k = 1, seed = 440, rot = 0) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    box(ctx, -80, -46, 160, 92, { fill: '#ffffff', c: col, lw: 5, seed }); text(ctx, s, 0, 16, { size: 42, c: col }); ctx.restore(); };
  return P;
}
