// 7% Club Short, 19 Dec 2026: Chart Seekho #2, 50 and 200 DMA, Nifty golden cross. Navy series colour.
// Facts (nifty.json): Nifty 50 daily closes from NSE bhavcopy; simple moving averages of closes computed by us.
// 50 DMA fell below 200 DMA on 17 Mar 2026 (death cross) and rose above it on 8 Dec 2026 (golden cross: 24,015.7 vs 24,004.5).
// Concept only, no buy/sell call. Moving averages lag because they are built from past prices.
import { kit } from '../../lib/kit.mjs';
import fs from 'fs';
const SERIES = '#27406b', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', DIM = '#8a9099', GOLD = '#d4a017';
function board(ctx, R) {
  ctx.fillStyle = '#fdfdfc'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e6ebf2'; ctx.lineWidth = 2; for (let x = 0; x < 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = 0; y < 1920; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 440, 84, 42) : ctx.rect(40, 40, 440, 84); ctx.fill();
  R.text(ctx, 'CHART SEEKHO #2', 260, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'NSE closing data · seekhne ke liye · buy/sell signal nahi', 540, 1860, { size: 28, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, marks, sweat, crossMark, checkMark } = R;
const D = JSON.parse(fs.readFileSync(new URL('./nifty.json', import.meta.url))).rows; // [date, close, sma50, sma200]
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.6, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const idx = d => D.findIndex(r => r[0] >= d);
// real chart: rows a..b in box (x,y,w,h); k = how far it has drawn (0..1)
function nifty(ctx, a, b, x, y, wd, h, k, o = {}) {
  const rows = D.slice(a, b + 1); const lo = o.lo ?? Math.min(...rows.flatMap(r => [r[1], r[2], r[3]])) - 150, hi = o.hi ?? Math.max(...rows.flatMap(r => [r[1], r[2], r[3]])) + 150;
  const X = i => x + (i / (rows.length - 1)) * wd, Y = v => y + h - (v - lo) / (hi - lo) * h;
  strokePath(ctx, [[x, y], [x, y + h], [x + wd, y + h]], { w: 4, c: DIM, seed: 3 });
  const n = Math.max(2, Math.round(rows.length * k));
  const pr = rows.slice(0, n);
  if (o.price !== false) { ctx.save(); ctx.globalAlpha = o.priceAlpha ?? 0.55; strokePath(ctx, pr.map((r, i) => [X(i), Y(r[1])]), { w: 4, c: '#6b7280', seed: 4, amp: 0.15 }); ctx.restore(); }
  if (o.m50 !== false) strokePath(ctx, pr.map((r, i) => [X(i), Y(r[2])]), { w: 9, c: GRN, seed: 5, amp: 0.2 });
  if (o.m200 !== false) strokePath(ctx, pr.map((r, i) => [X(i), Y(r[3])]), { w: 9, c: SERIES, seed: 6, amp: 0.2 });
  return { X: i => X(i - a), Y, at: d => { const i = rows.findIndex(r => r[0] >= d); return [X(i), Y(rows[i][2])]; } };
}
const legend = (ctx, x, y, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  strokePath(ctx, [[x, y], [x + 60, y]], { w: 9, c: GRN, seed: 7 }); text(ctx, '50 DMA', x + 75, y + 14, { size: 42, c: GRN, align: 'left' });
  strokePath(ctx, [[x + 280, y], [x + 340, y]], { w: 9, c: SERIES, seed: 8 }); text(ctx, '200 DMA', x + 355, y + 14, { size: 42, c: SERIES, align: 'left' });
  ctx.globalAlpha = k * 0.55; strokePath(ctx, [[x + 600, y], [x + 660, y]], { w: 4, c: '#6b7280', seed: 9 }); ctx.globalAlpha = k; text(ctx, 'Nifty', x + 675, y + 14, { size: 42, c: DIM, align: 'left' }); ctx.restore(); };
const tag = (ctx, s, x, y, c, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; box(ctx, x - 200, y - 46, 400, 70, { lw: 4, seed: 66, fill: '#ffffff', c }); text(ctx, s, x, y + 2, { size: 42, c }); ctx.restore(); };
const star = (ctx, x, y, r, k, c = GOLD) => { if (k <= 0) return; const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr * k, y + Math.sin(a) * rr * k]); }
  fillPoly(ctx, p, c, 11, 0.3); strokePath(ctx, p, { w: 4, c: CH, seed: 12, close: true, amp: 0.3 }); };

function s0(ctx, t) { // Nifty mein 8 December ko, golden cross bana. Iska matlab kya hai?
  const k = ss(clamp((t - S(0)) / 1.6));
  text(ctx, 'NIFTY 50', 540, 260, { size: 96, c: CH, alpha: clamp(k * 3) });
  const a = idx('2026-09-01'); const C = nifty(ctx, a, D.length - 1, 120, 360, 860, 560, k);
  legend(ctx, 130, 1000, ramp(t, S(0) + 0.4, 0.4));
  const tg = at(0, 'golden'); const [gx, gy] = C.at('2026-12-08');
  if (t > tg) { strokePath(ctx, circlePts(gx, gy, 70, 70, 26), { w: 8, c: GOLD, seed: 14, prog: ss(clamp((t - tg) / 0.4)) }); star(ctx, gx - 10, gy - 120, 50, pop(t, tg + 0.1, 0.35)); }
  stamp(ctx, 'GOLDEN CROSS', 420, 1170, tg, t, { size: 104, c: GOLD });
  const tm = at(0, 'matlab'); const km = pop(t, tm, 0.3);
  man(ctx, t, 880, 1450, t > tm ? 'worried' : 'neutral', t > tm ? [[-60, 40], [-150, -170]] : [[-60, 40], [60, 40]], 15);
  if (km > 0) { ctx.save(); ctx.translate(760, 1080); ctx.scale(km, km); text(ctx, '?', 0, 0, { size: 130, c: SERIES }); ctx.restore(); }
}
function s1(ctx, t) { // 50 DMA yaani, pichhle 50 din ke closing daam ka ausat.
  w(ctx, '50 DMA = 50 DIN KA AUSAT', 540, 280, S(1), t, { size: 70, c: GRN, dur: 0.5 });
  // 50 real closing prices as bars, then they level to their average
  const a = D.length - 50, rows = D.slice(a), lo = Math.min(...rows.map(r => r[1])) - 300, hi = Math.max(...rows.map(r => r[1])) + 100;
  const avg = rows.reduce((s, r) => s + r[1], 0) / 50;
  const tl = at(1, 'ausat'); const kl = ss(clamp((t - tl) / 0.8));
  for (let i = 0; i < 50; i++) { const kb = clamp((t - S(1) - 0.3 - i * 0.03) / 0.2); if (kb <= 0) continue;
    const v = lerp(rows[i][1], avg, kl), hh = (v - lo) / (hi - lo) * 520 * kb, x = 150 + i * 16;
    fillPoly(ctx, [[x, 940], [x + 11, 940], [x + 11, 940 - hh], [x, 940 - hh]], (kl > 0.9 ? GRN : '#9aa5b4') + 'cc', 20 + i, 0.15); }
  strokePath(ctx, [[140, 942], [960, 942]], { w: 4, c: DIM, seed: 21 });
  text(ctx, 'pichhle 50 din ke close', 540, 1010, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, S(1) + 0.6, 0.3) });
  if (kl > 0.6) { const yA = 940 - (avg - lo) / (hi - lo) * 520; strokePath(ctx, [[140, yA], [960, yA]], { w: 8, c: GRN, seed: 22, prog: ss(clamp((t - tl - 0.5) / 0.3)) });
    stamp(ctx, '≈ ' + Math.round(avg).toLocaleString('en-IN'), 540, yA - 40, tl + 0.6, t, { size: 70, c: GRN, rot: 0 }); }
  man(ctx, t, 220, 1450, t > tl ? 'smug' : 'neutral', t > tl ? [[-60, 40], [150, -160]] : [[-60, 40], [60, 40]], 24);
  text(ctx, 'roz naya din judta,', 680, 1180, { size: 46, c: CH, weight: 'normal', alpha: ramp(t, tl + 0.3, 0.3) });
  text(ctx, 'sabse purana hat-ta', 680, 1240, { size: 46, c: CH, weight: 'normal', alpha: ramp(t, tl + 0.5, 0.3) });
}
function s2(ctx, t) { // 50 wali line jaldi mudti hai. 200 wali, dheere.
  const a = idx('2026-03-01'), b = idx('2026-06-15'); const k = ss(clamp((t - S(2) + 0.2) / 1.2));
  nifty(ctx, a, b, 120, 260, 860, 520, k);
  legend(ctx, 130, 850, 1);
  // two runners: 50 sprints and turns, 200 trudges
  const tj = at(2, 'jaldi'), td = at(2, 'dheere'); const u = t - S(2);
  const x50 = 200 + 500 * ss(clamp(u / 1.4)), x200 = 200 + 220 * clamp(u / 3.5); const ph = t * 14, ph2 = t * 4;
  fig(ctx, { x: x50, y: 1180, s: 0.85, seed: 30, t, c: GRN, mood: 'grin', lean: 12, arms: [[-60 + 50 * Math.sin(ph), 40], [60 - 50 * Math.sin(ph), 40]], legs: [[-40 * Math.sin(ph), 20], [40 * Math.sin(ph), -20]] });
  text(ctx, '50', x50, 1000, { size: 64, c: GRN });
  fig(ctx, { x: x200, y: 1180, s: 0.85, seed: 31, t, c: SERIES, mood: 'neutral', arms: [[-30, 40], [30, 40]], legs: [[-15 * Math.sin(ph2), 10], [15 * Math.sin(ph2), -10]] });
  text(ctx, '200', x200, 1000, { size: 64, c: SERIES, alpha: ramp(t, td - 0.6, 0.3) });
  stamp(ctx, 'TEZ', 820, 960, tj, t, { size: 90, c: GRN, rot: 0 }); stamp(ctx, 'DHEERE', 420, 1360, td, t, { size: 80, c: SERIES, rot: 0 });
  strokePath(ctx, [[120, 1300], [980, 1300]], { w: 4, c: DIM, seed: 33 });
}
function s3(ctx, t) { // 50, 200 ke upar jaaye, toh golden cross. Neeche jaaye, toh death cross.
  const panel = (y, up, t0, lab, c, sd) => { const k = ss(clamp((t - t0) / 1.0)); if (k <= 0) return; box(ctx, 140, y, 800, 420, { lw: 5, seed: sd, fill: '#ffffff' });
    const sl = [[180, y + 250], [900, y + 170]]; strokePath(ctx, sl, { w: 9, c: SERIES, seed: sd + 1, prog: k });
    const f = up ? [[180, y + 360], [450, y + 300], [620, y + 190], [900, y + 70]] : [[180, y + 60], [450, y + 120], [620, y + 250], [900, y + 360]];
    strokePath(ctx, f, { w: 9, c: GRN, seed: sd + 2, prog: k });
    const tc = t0 + 0.6; if (up) star(ctx, 560, y + 215, 45, pop(t, tc, 0.3)); else crossMark(ctx, 560, y + 215, ss(clamp((t - tc) / 0.4)), 2.2, sd + 3);
    text(ctx, lab, 540, y + 400 + 70, { size: 76, c, alpha: ramp(t, tc, 0.3) }); };
  panel(220, true, at(3, 'upar') - 0.5, 'GOLDEN CROSS', GOLD, 40);
  panel(830, false, at(3, 'neeche') - 0.4, 'DEATH CROSS', RED, 50);
  text(ctx, '50 upar', 860, 300, { size: 40, c: GRN, align: 'right', alpha: ramp(t, at(3, 'upar'), 0.3) });
  text(ctx, '50 neeche', 860, 1180, { size: 40, c: GRN, align: 'right', alpha: ramp(t, at(3, 'neeche'), 0.3) });
}
function s4(ctx, t) { // Nifty mein March mein death cross bana tha. Ab ulta hua.
  text(ctx, 'NIFTY 50 · 2026', 540, 250, { size: 80, c: CH, alpha: ramp(t, S(4), 0.3) });
  const k = ss(clamp((t - S(4)) / 2.6)); const C = nifty(ctx, 0, D.length - 1, 110, 330, 870, 620, k, { priceAlpha: 0.4 });
  legend(ctx, 130, 1000, 1);
  const tm = at(4, 'march'), tu = at(4, 'ulta');
  const [mx, my] = C.at('2026-03-17'); if (t > tm) { strokePath(ctx, circlePts(mx, my, 55, 55, 24), { w: 8, c: RED, seed: 60, prog: ss(clamp((t - tm) / 0.4)) }); tag(ctx, '17 MAR: death cross', 290, 1110, RED, ramp(t, tm + 0.2, 0.3)); strokePath(ctx, [[mx + 20, my + 50], [290, 1064]], { w: 4, c: RED, seed: 64, prog: ss(clamp((t - tm - 0.2) / 0.3)) }); }
  const [gx, gy] = C.at('2026-12-08'); if (t > tu) { strokePath(ctx, circlePts(gx, gy, 55, 55, 24), { w: 8, c: GOLD, seed: 61, prog: ss(clamp((t - tu) / 0.4)) }); star(ctx, gx - 20, gy - 110, 38, pop(t, tu + 0.15, 0.3)); tag(ctx, '8 DEC: golden cross', 700, 1210, GOLD, ramp(t, tu + 0.2, 0.3)); strokePath(ctx, [[gx - 10, gy + 60], [760, 1164]], { w: 4, c: GOLD, seed: 65, prog: ss(clamp((t - tu - 0.2) / 0.3)) }); }
  man(ctx, t, 975, 1480, t > tu ? 'shock' : 'neutral', t > tu ? [[-150, -170], [150, -170]] : [[-60, 40], [60, 40]], 62, 0.5); if (t > tu) marks(ctx, 1030, 1150, 1, 63);
}
function s5(ctx, t) { // Par ye lines der se batati hain. Akela signal nahi.
  // price arrow runs ahead, the moving average trails behind: lag
  const u = clamp((t - S(5)) / 2.0); const px = lerp(200, 880, ss(u)), ax = lerp(150, 560, ss(clamp((t - S(5) - 0.7) / 2.2)));
  strokePath(ctx, [[150, 820], [px, lerp(820, 360, ss(u))]], { w: 7, c: '#6b7280', seed: 70 });
  strokePath(ctx, [[px - 40, lerp(820, 360, ss(u)) + 10], [px, lerp(820, 360, ss(u))], [px - 5, lerp(820, 360, ss(u)) + 45]], { w: 7, c: '#6b7280', seed: 71 });
  text(ctx, 'DAAM', px, lerp(820, 360, ss(u)) - 40, { size: 48, c: '#6b7280' });
  strokePath(ctx, [[150, 860], [ax, lerp(860, 640, ss(clamp((t - S(5) - 0.7) / 2.2)))]], { w: 10, c: GRN, seed: 72 });
  fig(ctx, { x: ax - 10, y: lerp(860, 640, ss(clamp((t - S(5) - 0.7) / 2.2))) - 10, s: 0.8, seed: 73, t, c: GRN, mood: 'sad', lean: 20, arms: [[-40, 40], [40, -10]], legs: [[-25 * Math.sin(t * 9), 15], [25 * Math.sin(t * 9), -15]] }); sweat(ctx, ax + 25, lerp(860, 640, ss(clamp((t - S(5) - 0.7) / 2.2))) - 300, 1, t);
  text(ctx, '50 DMA', ax + 90, lerp(860, 640, ss(clamp((t - S(5) - 0.7) / 2.2))) + 60, { size: 44, c: GRN });
  stamp(ctx, 'DER SE', 300, 1040, at(5, 'der'), t, { size: 110, c: RED });
  const ta = at(5, 'akela'); const kc = pop(t, ta, 0.35); if (kc > 0) { ctx.save(); ctx.translate(430, 1250); ctx.scale(kc, kc); box(ctx, -340, -90, 680, 180, { lw: 6, seed: 75, fill: '#fff8de' });
    text(ctx, 'AKELA SIGNAL NAHI', 0, 25, { size: 64, c: SERIES }); ctx.restore(); }
  man(ctx, t, 920, 1450, 'worried', [[-120, -150], [60, 40]], 76, 0.5);
}
function s6(ctx, t) { // Kal: tax kaise ghate. Roz shaam 7 baje... Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(6), t, { size: 84, c: SERIES, dur: 0.35 });
  const k = pop(t, at(6, '₹15'), 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(k, k);
    box(ctx, -320, -180, 640, 360, { lw: 7, seed: 90, fill: '#ffffff' }); text(ctx, '₹15 LAKH', 0, -50, { size: 90, c: CH }); text(ctx, 'tax kaise ghate?', 0, 70, { size: 62, c: GRN }); ctx.restore(); }
  const tr = at(6, 'roz'); const b = pop(t, tr, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); text(ctx, 'Roz shaam 7 baje, paise ka asli hisaab', 0, 130, { size: 50, c: CH }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
