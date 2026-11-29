// Hinglish Short I1: ₹12.75 lakh salary = zero tax (new regime, FY 2025-26). Theme: CHALKBOARD.
// Facts: ClearTax / Business Standard — ₹75,000 standard deduction, slabs 0-4L nil, 4-8L 5%, 8-12L 10%, 87A rebate ₹60,000
// (new regime); old regime 87A rebate ₹12,500 up to ₹5 lakh.
import { kit } from '../../lib/kit.mjs';

const BOARD = '#1f3a2c', CH = '#f3f0e6', YEL = '#f6d860', PINKC = '#f4a6a0', BLUEC = '#9fd3f0', GRNC = '#a8e6a3', DIM = '#b9c4bb';
function board(ctx, R, t) {
  const g = ctx.createRadialGradient(540, 820, 200, 540, 960, 1300);
  g.addColorStop(0, '#2a4a39'); g.addColorStop(1, BOARD);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  // old chalk smudges (fixed, subtle)
  ctx.save(); ctx.globalAlpha = 0.06; ctx.fillStyle = CH;
  for (let i = 0; i < 14; i++) { const x = (i * 337) % 1080, y = 120 + (i * 541) % 1600; ctx.beginPath(); ctx.ellipse(x, y, 160, 40, (i % 5) * 0.4, 0, 7); ctx.fill(); }
  ctx.restore();
  // wooden frame + chalk ledge
  ctx.fillStyle = '#7a5230'; ctx.fillRect(0, 0, 1080, 26); ctx.fillRect(0, 0, 26, 1920); ctx.fillRect(1054, 0, 26, 1920);
  ctx.fillStyle = '#8b5e37'; ctx.fillRect(0, 1700, 1080, 40); ctx.fillStyle = '#e9e4d6'; ctx.fillRect(160, 1690, 70, 14); ctx.fillStyle = YEL; ctx.fillRect(820, 1690, 60, 14);
}

const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: YEL, y: 1590, size: 80 } });
const { S, E, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, line } = R;
const chalk = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const circle = (ctx, x, y, rx, ry, t0, t, c = PINKC, seed = 1) => strokePath(ctx, circlePts(x, y, rx, ry, 30), { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.45)) });
const under = (ctx, x0, x1, y, t0, t, c = YEL, seed = 2) => strokePath(ctx, [[x0, y], [x1, y]], { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.3)) });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot || -0.04 }); };
const kid = (ctx, t, x, y, mood, arms, seed = 5, s = 0.85) => fig(ctx, { x, y, s, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: [[-16, -12], [16, 12]] });

function hookFrame(ctx, t, i) { // used by line 0 and the loop line 6
  const t0 = S(i);
  chalk(ctx, '₹12,75,000', 540, 330, t0 + 0.02, t, { size: 150, c: YEL, dur: 0.45 });
  chalk(ctx, 'SALARY', 540, 450, t0 + 0.35, t, { size: 80, c: CH, dur: 0.3 });
  const tt = at(i, 'tax');
  chalk(ctx, 'TAX =', 400, 760, tt, t, { size: 130, c: CH, dur: 0.3 });
  const tz = at(i, 'zero');
  stamp(ctx, '₹0', 760, 770, tz, t, { size: 190, c: GRNC });
  if (t > tz) circle(ctx, 760, 715, 170, 110, tz + 0.15, t, PINKC, 11);
  const jump = t > tz ? Math.abs(Math.sin((t - tz) * 7)) * -40 : 0;
  kid(ctx, t, 540, 1290 + jump, t > tz ? 'shock' : 'neutral', t > tz ? [[-150, -175], [150, -175]] : [[-30, 20], [30, 20]]);
  const th = at(i, 'haan');
  if (i === 0 && t > th) { stamp(ctx, 'ZERO.', 540, 1000, th, t, { size: 120, c: PINKC, rot: 0.05 }); }
  if (i === 6 && t > at(6, 'phir')) stamp(ctx, 'PHIR SE ZERO', 540, 1000, at(6, 'phir'), t, { size: 100, c: PINKC, rot: 0.04 });
}
function hook(ctx, t) { hookFrame(ctx, t, 0); }

function deduction(ctx, t) { // 1
  text(ctx, 'STEP 1', 540, 180, { size: 64, c: DIM });
  chalk(ctx, '₹12,75,000', 680, 430, S(1), t, { size: 120, c: CH, align: 'right', dur: 0.35 });
  const td = at(1, 'standard');
  chalk(ctx, '−  ₹75,000', 680, 580, td - 0.3, t, { size: 120, c: PINKC, align: 'right', dur: 0.35 });
  chalk(ctx, 'standard deduction', 540, 680, td, t, { size: 58, c: DIM, dur: 0.5 });
  const tx = at(1, 'taxable');
  under(ctx, 220, 860, 730, tx - 0.15, t, CH, 21);
  chalk(ctx, '₹12,00,000', 680, 880, tx, t, { size: 130, c: YEL, align: 'right', dur: 0.4 });
  chalk(ctx, 'taxable', 860, 880, tx + 0.3, t, { size: 56, c: DIM, align: 'left', dur: 0.3 });
  kid(ctx, t, 230, 1330, 'neutral', [[-60, 40], [150, -120]], 22, 0.8);
}

function slabs(ctx, t) { // 2
  text(ctx, 'STEP 2: SLAB', 540, 180, { size: 64, c: DIM });
  const rows = [['₹0 – 4 lakh', '0%', '₹0'], ['₹4 – 8 lakh', '5%', '₹20,000'], ['₹8 – 12 lakh', '10%', '₹40,000']];
  rows.forEach((r, i) => {
    const t0 = S(2) + 0.15 + i * 0.45, y = 380 + i * 170;
    chalk(ctx, r[0], 110, y, t0, t, { size: 72, align: 'left', dur: 0.3 });
    chalk(ctx, r[1], 640, y, t0 + 0.15, t, { size: 72, c: BLUEC, dur: 0.2 });
    chalk(ctx, r[2], 970, y, t0 + 0.25, t, { size: 72, c: YEL, align: 'right', dur: 0.3 });
  });
  const t6 = at(2, '₹60');
  under(ctx, 600, 980, 890, t6 - 0.2, t, CH, 31);
  stamp(ctx, '₹60,000', 780, 1040, t6, t, { size: 140, c: YEL, rot: 0 });
  text(ctx, 'tax', 400, 1040, { size: 90, c: CH, alpha: ramp(t, t6, 0.2) });
  kid(ctx, t, 540, 1380, t > t6 ? 'sad' : 'neutral', t > t6 ? [[-40, 60], [40, 60]] : [[-150, -80], [60, 40]], 32, 0.8);
}

function rebate(ctx, t) { // 3
  text(ctx, 'STEP 3', 540, 180, { size: 64, c: DIM });
  chalk(ctx, 'Tax  ₹60,000', 540, 400, S(3), t, { size: 110, c: CH, dur: 0.35 });
  const ts = at(3, 'section');
  chalk(ctx, '− 87A rebate ₹60,000', 540, 570, ts, t, { size: 92, c: GRNC, dur: 0.6 });
  const tk = at(3, 'tax', ); const tkk = at(3, 'khatam');
  under(ctx, 150, 930, 640, ts + 0.6, t, CH, 41);
  stamp(ctx, '= ₹0', 540, 860, tkk - 0.15, t, { size: 220, c: YEL });
  if (t > tkk) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t, rr = 260 + Math.sin(t * 6 + i) * 20; const x = 540 + Math.cos(a) * rr, y = 800 + Math.sin(a) * rr * 0.55; ctx.save(); ctx.globalAlpha = ramp(t, tkk, 0.3); strokePath(ctx, [[x - 16, y], [x + 16, y]], { w: 6, c: YEL, seed: 80 + i }); strokePath(ctx, [[x, y - 16], [x, y + 16]], { w: 6, c: YEL, seed: 90 + i }); ctx.restore(); }
  const j = t > tkk ? Math.abs(Math.sin((t - tkk) * 7)) * -45 : 0;
  kid(ctx, t, 540, 1360 + j, t > tkk ? 'grin' : 'neutral', t > tkk ? [[-150, -180], [150, -180]] : [[-40, 50], [40, 50]], 42);
}

function regimes(ctx, t) { // 4
  const to = at(4, 'old');
  // two doors
  [[300, 'NEW', GRNC], [780, 'OLD', PINKC]].forEach(([x, lab, c], i) => {
    const t0 = S(4) + i * 0.35 + (i ? Math.max(0, to - S(4) - 0.6) : 0);
    strokePath(ctx, [[x - 170, 1120], [x - 170, 420], [x + 170, 420], [x + 170, 1120]], { w: 7, c, seed: 50 + i, prog: ss(clamp((t - t0) / 0.5)) });
    chalk(ctx, lab + ' REGIME', x, 360, t0, t, { size: 62, c, dur: 0.3 });
  });
  const tn = at(4, 'new');
  if (t > tn) { const kk = ss(clamp((t - tn - 0.1) / 0.4)); strokePath(ctx, [[220, 800], [280, 880], [400, 700]], { w: 18, c: GRNC, seed: 71, prog: kk }); chalk(ctx, '₹0 tax', 300, 1020, tn + 0.3, t, { size: 66, c: YEL }); }
  if (t > to) { const kx = ss(clamp((t - to - 0.1) / 0.4)); strokePath(ctx, [[700, 700], [860, 880]], { w: 18, c: PINKC, seed: 72, prog: clamp(kx * 2) }); strokePath(ctx, [[860, 700], [700, 880]], { w: 18, c: PINKC, seed: 73, prog: clamp(kx * 2 - 1) }); chalk(ctx, '87A: max ₹12,500', 780, 1020, to + 0.4, t, { size: 52, c: CH, dur: 0.5 }); }
  kid(ctx, t, 540, 1420, 'neutral', [[-150, -60], [150, -60]], 52, 0.75);
}

function question(ctx, t) { // 5
  chalk(ctx, 'AAP KAUNSE', 540, 300, S(5), t, { size: 110, c: CH, dur: 0.35 });
  chalk(ctx, 'REGIME MEIN?', 540, 430, S(5) + 0.3, t, { size: 110, c: YEL, dur: 0.35 });
  const tn = at(5, 'new'), to = at(5, 'old');
  [[300, 'NEW', GRNC, tn], [780, 'OLD', PINKC, to]].forEach(([x, lab, c, t0], i) => {
    const k = pop(t, t0, 0.3); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 720); ctx.scale(k, k);
    strokePath(ctx, circlePts(0, 0, 170, 120, 26), { w: 8, c, seed: 60 + i }); text(ctx, lab, 0, 30, { size: 110, c });
    ctx.restore();
  });
  const tc = at(5, 'comment');
  if (t > tc) { const k = pop(t, tc, 0.3); ctx.save(); ctx.translate(540, 1010); ctx.scale(k, k);
    strokePath(ctx, [[-260, -70], [260, -70], [260, 60], [-40, 60], [-90, 120], [-90, 60], [-260, 60]], { w: 7, c: CH, close: true, seed: 63 });
    text(ctx, 'COMMENT KARO', 0, 20, { size: 66, c: YEL }); ctx.restore(); }
  kid(ctx, t, 540, 1420, 'grin', [[-70, 40], [150, -150]], 64, 0.8);
}
function loop(ctx, t) { hookFrame(ctx, t, 6); }

await K.run([[0, hook], [S(1) - 0.12, deduction], [S(2) - 0.12, slabs], [S(3) - 0.12, rebate], [S(4) - 0.12, regimes], [S(5) - 0.12, question], [S(6) - 0.12, loop]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
