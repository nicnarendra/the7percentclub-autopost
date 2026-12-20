// Shared look for 7% Club trading-lesson Shorts: grid paper background, badge, source line, common props.
import { kit } from './kit.mjs';
export const COL = { BADGE: '#2f6b8f', CH: '#1d1d1f', YEL: '#d99a00', RED: '#d93b2b', GRN: '#21945a', BLUE: '#1f5fae', DIM: '#7d8590', NAVY: '#1b2a4a', SLATE: '#2a3242' };
export async function lesson(url, source) {
  const { BADGE, DIM, CH, RED } = COL;
  function bg(ctx, R) {
    ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = '#e3e8ee'; ctx.lineWidth = 2;
    for (let x = 0; x <= 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 1500); ctx.stroke(); }
    for (let y = 140; y <= 1500; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
    ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect(40, 40, 470, 84, 42); ctx.fill();
    R.text(ctx, 'TRADING KA SABAK', 275, 98, { size: 42, c: '#ffffff' });
    R.text(ctx, source, 540, 1860, { size: 22, c: DIM, weight: 'normal' });
  }
  const K = await kit(url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
  const R = K.R; const { fig, text, writeText, pop, lerp, clamp, box, fillPoly, strokePath } = R;
  // sound cues: every stamp lands with a hit, and scenes can add their own with H.hit(); written to cues.json after a full render
  const HITS = new Map();
  const hit = (sfx, t0, gain = 0.4, why = 'hit', extra = {}) => { const k = sfx + ':' + t0.toFixed(2); if (!HITS.has(k)) HITS.set(k, { t: +t0.toFixed(3), sfx, gain, why, ...extra }); };
  const H = {
    hit,
    w: (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o }),
    stamp: (ctx, s, x, y, t0, t, o = {}) => { if (o.sfx !== false) hit(o.sfx || 'drop', t0 + 0.06, o.gain ?? 0.5, o.why || 'hit', o.cut ? { cut: o.cut } : {}); const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || COL.YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? 0 }); },
    scaleIn: (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); },
    man: (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 }),
    label: (ctx, s, x, y, c, o = {}) => text(ctx, s, x, y, { size: o.size || 36, c, weight: o.weight || 'bold', alpha: o.alpha ?? 1, align: o.align || 'center' }),
    // a computer monitor; draw(px, py, pw, ph) paints the screen (screen box in absolute coords)
    monitor: (ctx, x, y, w, h, seed, draw) => {
      box(ctx, x - w / 2, y - h / 2, w, h, { fill: '#1f2633', c: COL.SLATE, lw: 6, seed });
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28);
      strokePath(ctx, [[x, y + h / 2], [x, y + h / 2 + 50]], { w: 10, c: COL.SLATE, seed: seed + 1 });
      strokePath(ctx, [[x - 70, y + h / 2 + 52], [x + 70, y + h / 2 + 52]], { w: 10, c: COL.SLATE, seed: seed + 2 });
      if (draw) { ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28); ctx.clip(); draw(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28); ctx.restore(); }
    },
    book: (ctx, x, y, s, seed, title, sub, cover = '#2f4f7a') => { // closed book standing, x,y = centre
      box(ctx, x - 150 * s, y - 210 * s, 300 * s, 420 * s, { fill: cover, c: COL.SLATE, lw: 6 * s, seed });
      box(ctx, x - 150 * s, y - 210 * s, 36 * s, 420 * s, { fill: 'rgba(0,0,0,.18)', c: COL.SLATE, lw: 4 * s, seed: seed + 1 });
      const lines = Array.isArray(title) ? title : [title];
      lines.forEach((l, i) => text(ctx, l, x + 18 * s, y - 90 * s + i * 58 * s, { size: 46 * s, c: '#ffffff' }));
      if (sub) text(ctx, sub, x + 18 * s, y + 150 * s, { size: 25 * s, c: '#f3d98a' });
    },
    cta: (ctx, t, t0) => { hit('pop', t0 + 0.05, 0.35); const k = pop(t, t0, 0.4); H.scaleIn(ctx, k, 540, 1180, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 240, fill: BADGE, c: BADGE });
      fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 241, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); }); },
  };
  const run = async scenes => { await K.run(scenes.map((f, i) => [i ? K.S(i) - 0.12 : 0, f]), { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
    if (process.argv[2] !== '--stills') { const fs = await import('fs'); fs.writeFileSync(new URL('./cues.json', url), JSON.stringify([...HITS.values()].sort((a, b) => a.t - b.t), null, 1)); } };
  return { ...K, H, run };
}
