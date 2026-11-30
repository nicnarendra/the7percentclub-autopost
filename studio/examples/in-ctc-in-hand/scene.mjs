// Hinglish Short: ₹12 lakh CTC, in-hand kitna? (salary/career pillar). Theme: CHALKBOARD (payslip/receipt layout).
// Facts (checked 30 Nov 2026): new labour codes, wages (basic+DA) >= 50% of CTC (Business Today, Apr 2026);
// EPF 12% employee + 12% employer of basic (EPFO); gratuity = basic x 15/26 per year = 4.81% of basic (Payment of
// Gratuity Act formula); professional tax ₹200/month (e.g. Karnataka; state-wise, max ₹2,500/yr);
// new regime FY 2026-27 slabs unchanged, 87A rebate up to ₹12 lakh taxable + ₹75,000 std deduction (Business Today, Budget 2026).
// Example: ₹1,00,000/month CTC, basic ₹50,000, PF on full basic: 1,00,000 - 6,000 - 2,404 - 6,000 - 200 = ₹85,396.
import { kit } from '../../lib/kit.mjs';

const TH = { bg: '#1f3a2c', bg2: '#2a4a39', ink: '#f3f0e6', acc: '#f6d860', neg: '#f4a6a0', pos: '#a8e6a3', alt: '#9fd3f0', dim: '#b9c4bb', frame: '#7a5230' };
const CH = TH.ink, YEL = TH.acc, PINKC = TH.neg, GRNC = TH.pos, BLUEC = TH.alt, DIM = TH.dim;
function board(ctx, R, t) {
  const g = ctx.createRadialGradient(540, 820, 200, 540, 960, 1300);
  g.addColorStop(0, TH.bg2); g.addColorStop(1, TH.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = TH.frame; ctx.fillRect(0, 0, 1080, 26); ctx.fillRect(0, 0, 26, 1920); ctx.fillRect(1054, 0, 26, 1920); ctx.fillRect(0, 1700, 1080, 40);
}
const K = await kit(import.meta.url, { lead: 0.3, tail: 1.3, bg: board, cap: { c: CH, num: YEL, y: 1590, size: 80 } });
const { S, E, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp } = R;
const chalk = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const circle = (ctx, x, y, rx, ry, t0, t, c = PINKC, seed = 1) => strokePath(ctx, circlePts(x, y, rx, ry, 30), { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.45)) });
const under = (ctx, x0, x1, y, t0, t, c = YEL, seed = 2) => strokePath(ctx, [[x0, y], [x1, y]], { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.3)) });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot || -0.04 }); };
const kid = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85) => fig(ctx, { x, y: y - 90, s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: [[-16, -12], [16, 12]] });
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

function hook(ctx, t) { // 0
  chalk(ctx, '₹12 LAKH', 540, 330, S(0) + 0.02, t, { size: 170, c: YEL, dur: 0.4 });
  chalk(ctx, 'CTC', 540, 450, S(0) + 0.3, t, { size: 90, dur: 0.25 });
  const tm = at(0, 'matlab');
  chalk(ctx, '= ₹1,00,000', 540, 680, tm, t, { size: 120, dur: 0.45 });
  chalk(ctx, 'har mahine?', 540, 790, tm + 0.35, t, { size: 70, c: DIM, dur: 0.35 });
  const tb = at(0, 'bilkul');
  if (t > tb) { const k = ss(clamp((t - tb) / 0.3)); strokePath(ctx, [[200, 610], [880, 720]], { w: 12, c: PINKC, seed: 4, prog: k }); }
  stamp(ctx, 'NAHI!', 540, 1010, tb + 0.1, t, { size: 190, c: PINKC, rot: -0.06 });
  kid(ctx, t, 850, 1340, t > tb ? 'shock' : 'neutral', t > tb ? [[-150, -170], [150, -170]] : [[-30, 30], [140, -120]], 7, 0.8);
}

function basic(ctx, t) { // 1
  chalk(ctx, 'NAYA LABOUR CODE', 540, 200, S(1), t, { size: 76, c: BLUEC, dur: 0.4 });
  // CTC bar
  const x0 = 110, w = 860, y = 420, h = 150, k = ss(clamp((t - S(1) - 0.2) / 0.5));
  strokePath(ctx, [[x0, y], [x0 + w * k, y], [x0 + w * k, y + h], [x0, y + h]], { w: 7, c: CH, seed: 11, close: k > 0.99 });
  text(ctx, 'CTC ₹1,00,000 / mahina', 540, y - 30, { size: 54, c: DIM, alpha: ramp(t, S(1) + 0.4, 0.3) });
  const tb = at(1, 'basic');
  if (t > tb) {
    const kk = ss(clamp((t - tb) / 0.5));
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = YEL; ctx.fillRect(x0 + 6, y + 6, (w / 2 - 6) * kk, h - 12); ctx.restore();
    strokePath(ctx, [[x0 + w / 2, y - 20], [x0 + w / 2, y + h + 20]], { w: 6, c: YEL, seed: 12, prog: kk });
    text(ctx, 'BASIC', x0 + w / 4, y + 95, { size: 70, c: CH, alpha: kk });
    text(ctx, 'baaki', x0 + w * 0.75, y + 95, { size: 60, c: DIM, alpha: kk });
  }
  const ta = at(1, 'aadha');
  chalk(ctx, 'basic ≥ 50% CTC', 540, 720, ta - 0.1, t, { size: 82, c: YEL, dur: 0.5 });
  const ty = at(1, 'yaani');
  stamp(ctx, '₹50,000', 540, 930, ty + 0.2, t, { size: 160, c: YEL, rot: 0 });
  text(ctx, 'basic / mahina', 540, 1020, { size: 52, c: DIM, alpha: ramp(t, ty + 0.4, 0.3) });
  kid(ctx, t, 230, 1360, 'neutral', [[-40, 40], [150, -140]], 13, 0.75);
}

// payslip: lines 2-6 share one receipt that fills up
const ROWS = [
  { i: 2, w: 'company', lab: 'Company ka PF', note: 'CTC ke andar', amt: 6000 },
  { i: 3, w: 'gratuity', lab: 'Gratuity', note: '5 saal baad milegi', amt: 2404 },
  { i: 4, w: 'phir', lab: 'Aapka PF', note: '12% of basic', amt: 6000 },
  { i: 5, w: 'professional', lab: 'Professional tax', note: 'state ke hisaab se', amt: 200 },
  { i: 5, w: 'income', lab: 'Income tax', note: 'new regime', amt: 0 },
];
function payslip(ctx, t) {
  const L = 90, Rr = 990, top = 150;
  // paper slip
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(L, top, Rr - L, 1100); ctx.restore();
  strokePath(ctx, [[L, top], [Rr, top], [Rr, top + 1100], [L, top + 1100]], { w: 5, c: DIM, seed: 21, close: true });
  text(ctx, 'SALARY SLIP', 540, top + 90, { size: 72, c: BLUEC });
  text(ctx, 'CTC / mahina', L + 40, top + 200, { size: 60, c: CH, align: 'left' });
  text(ctx, '₹1,00,000', Rr - 40, top + 200, { size: 66, c: CH, align: 'right' });
  under(ctx, L + 30, Rr - 30, top + 240, S(2), t, DIM, 22);
  let left = 100000;
  ROWS.forEach((r, j) => {
    const t0 = at(r.i, r.w) - 0.05, y = top + 330 + j * 125;
    if (t < t0) return;
    chalk(ctx, '− ' + r.lab, L + 40, y, t0, t, { size: 56, align: 'left', dur: 0.35 });
    text(ctx, r.note, L + 80, y + 44, { size: 36, c: DIM, align: 'left', alpha: ramp(t, t0 + 0.4, 0.3) });
    const ap = ss(clamp((t - t0 - 0.2) / 0.4));
    text(ctx, r.amt ? '− ' + inr(r.amt) : '₹0', Rr - 40, y, { size: 60, c: r.amt ? PINKC : GRNC, align: 'right', alpha: ap, scale: lerp(1.3, 1, ap) });
    left -= r.amt * ss(clamp((t - t0 - 0.2) / 0.6));
  });
  // running counter at the bottom of the slip
  const tz = at(5, 'zero');
  if (t > tz) { const k = pop(t, tz, 0.3); ctx.save(); ctx.translate(Rr - 150, top + 830); ctx.scale(k, k); strokePath(ctx, circlePts(0, 0, 105, 62, 24), { w: 6, c: GRNC, seed: 23 }); ctx.restore(); }
  const t6 = S(6);
  under(ctx, L + 30, Rr - 30, top + 960, t6 - 0.1, t, CH, 24);
  text(ctx, t > t6 ? 'IN-HAND' : 'bacha', L + 40, top + 1050, { size: 64, c: t > t6 ? YEL : DIM, align: 'left' });
  if (t > t6) stamp(ctx, '≈ ₹85,400', Rr - 210, top + 1052, at(6, 'kareeb'), t, { size: 92, c: YEL, rot: 0 });
  else text(ctx, inr(left), Rr - 40, top + 1050, { size: 70, c: CH, align: 'right' });
  text(ctx, 'Example: PF poori basic pe. Company ke hisaab se alag.', 540, top + 1160, { size: 36, c: DIM, alpha: ramp(t, S(2) + 0.5, 0.4) });
  // small reacting figure under the slip
  const sad = t > at(3, 'gratuity');
  kid(ctx, t, 900, 1540, t > t6 ? 'shock' : sad ? 'sad' : 'neutral', t > t6 ? [[-150, -170], [150, -170]] : [[-40, 50], [40, 50]], 25, 0.42);
}

function pfJar(ctx, t) { // 7
  const t0 = S(7);
  chalk(ctx, 'GHABRAO MAT', 540, 220, t0, t, { size: 96, c: CH, dur: 0.4 });
  const tj = at(7, '₹12');
  // jar
  const jx = 700, jy = 1180;
  strokePath(ctx, [[jx - 170, jy - 480], [jx - 190, jy - 40], [jx - 150, jy], [jx + 150, jy], [jx + 190, jy - 40], [jx + 170, jy - 480]], { w: 8, c: CH, seed: 31 });
  strokePath(ctx, [[jx - 200, jy - 480], [jx + 200, jy - 480]], { w: 10, c: CH, seed: 32 });
  text(ctx, 'PF', jx, jy - 300, { size: 110, c: BLUEC });
  // coins fall into jar
  const n = Math.floor(clamp((t - tj) / 1.6) * 12);
  for (let i = 0; i < 12; i++) {
    const tf = tj + i * 0.13; if (t < tf) continue;
    const fall = clamp((t - tf) / 0.45), yy = lerp(jy - 700, jy - 40 - Math.floor(i / 3) * 34, ss(fall)), xx = jx - 90 + (i % 3) * 90;
    ctx.save(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.ellipse(xx, yy, 38, 13, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  stamp(ctx, '₹12,000', 300, 560, tj, t, { size: 120, c: YEL, rot: -0.05 });
  text(ctx, '/ mahina', 300, 640, { size: 50, c: DIM, alpha: ramp(t, tj + 0.3, 0.3) });
  const ta = at(7, 'aapke');
  chalk(ctx, 'aapka hi paisa', 300, 780, ta, t, { size: 66, c: GRNC, dur: 0.5 });
  chalk(ctx, '(₹6,000 + ₹6,000)', 300, 860, ta + 0.4, t, { size: 46, c: DIM, dur: 0.4 });
  kid(ctx, t, 260, 1340, t > ta ? 'happy' : 'neutral', [[-40, 50], [150, -110]], 33, 0.75);
}

function question(ctx, t) { // 8
  const t0 = S(8);
  chalk(ctx, 'CTC', 290, 330, t0, t, { size: 120, c: CH, dur: 0.3 });
  chalk(ctx, 'IN-HAND', 790, 330, at(8, 'in-hand') - 0.1, t, { size: 110, c: YEL, dur: 0.35 });
  const tg = at(8, 'gap');
  if (t > tg) { const k = ss(clamp((t - tg) / 0.4)); strokePath(ctx, [[290, 400], [290 + 500 * k, 400]], { w: 8, c: PINKC, seed: 41 }); text(ctx, 'GAP?', 540, 530, { size: 110, c: PINKC, alpha: k }); }
  const tc = at(8, 'comment');
  if (t > tc) { const k = pop(t, tc, 0.3); ctx.save(); ctx.translate(540, 760); ctx.scale(k, k);
    strokePath(ctx, [[-300, -80], [300, -80], [300, 70], [-40, 70], [-100, 140], [-100, 70], [-300, 70]], { w: 7, c: CH, close: true, seed: 43 });
    text(ctx, 'COMMENT KARO', 0, 22, { size: 72, c: YEL }); ctx.restore(); }
  kid(ctx, t, 860, 1330, 'grin', [[-70, 40], [150, -150]], 44, 0.65);
}

await K.run([[0, hook], [S(1) - 0.12, basic], [S(2) - 0.12, payslip], [S(7) - 0.12, pfJar], [S(8) - 0.12, question]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
