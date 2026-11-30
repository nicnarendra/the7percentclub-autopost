// Hinglish Short: ₹5 lakh health insurance, phir bhi ₹70,000 jeb se? Room rent limit (insurance pillar). Theme: CHALKBOARD.
// Facts (checked 30 Nov 2026): proportionate deduction = eligible room rent / actual room rent applied to "associated"
// charges (room, nursing, doctor/surgeon fees, OT); IRDAI 2020 guidelines (standardisation, applied from 1 Oct 2020):
// not on pharmacy, implants/medical devices, diagnostics; not on ICU (Business Standard 12 Jun 2020; Ditto; RTI wiki).
// Room cap e.g. 1% of sum insured per day (common, varies by policy).
// Example (illustration): cap ₹5,000/day, room ₹10,000/day x 4 days = ₹40,000 -> pays ₹20,000;
// doctor + OT + nursing ₹1,00,000 -> pays ₹50,000; medicines + tests ₹50,000 -> paid in full.
// Bill ₹1,90,000, insurer ₹1,20,000, out of pocket ₹70,000.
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
const check = (ctx, x, y, k, c = GRNC, seed = 3) => strokePath(ctx, [[x - 26, y], [x - 6, y + 22], [x + 32, y - 30]], { w: 10, c, seed, prog: k });
function shield(ctx, x, y, s, k, seed = 5) {
  const p = [[0, -150], [120, -100], [110, 40], [0, 150], [-110, 40], [-120, -100]].map(([a, b]) => [x + a * s, y + b * s]);
  strokePath(ctx, p, { w: 8, c: BLUEC, seed, close: k > 0.99, prog: k });
  strokePath(ctx, [[x, y - 60 * s], [x, y + 60 * s]], { w: 14, c: CH, seed: seed + 1, prog: k }); strokePath(ctx, [[x - 60 * s, y], [x + 60 * s, y]], { w: 14, c: CH, seed: seed + 2, prog: k });
}
function bed(ctx, x, y, s, c = CH, seed = 9) { // x,y = bottom centre
  strokePath(ctx, [[x - 150 * s, y], [x - 150 * s, y - 150 * s]], { w: 7, c, seed }); strokePath(ctx, [[x + 150 * s, y], [x + 150 * s, y - 80 * s]], { w: 7, c, seed: seed + 1 });
  strokePath(ctx, [[x - 150 * s, y - 60 * s], [x + 150 * s, y - 60 * s], [x + 150 * s, y - 95 * s], [x - 150 * s, y - 95 * s]], { w: 7, c, seed: seed + 2, close: true });
  strokePath(ctx, circlePts(x - 100 * s, y - 120 * s, 34 * s, 20 * s, 14), { w: 6, c, seed: seed + 3 });
}

function hookFrame(ctx, t) { // 0
  const t0 = S(0);
  shield(ctx, 250, 420, 1.1, ss(clamp((t - t0) / 0.5)), 5);
  chalk(ctx, '₹5 LAKH', 700, 380, t0 + 0.05, t, { size: 130, c: YEL, dur: 0.35 });
  chalk(ctx, 'insurance', 700, 470, t0 + 0.35, t, { size: 66, c: DIM, dur: 0.3 });
  const tp = at(0, 'phir');
  chalk(ctx, 'PHIR BHI', 540, 700, tp, t, { size: 80, c: CH, dur: 0.3 });
  stamp(ctx, '−₹70,000', 540, 860, at(0, '₹70') , t, { size: 160, c: PINKC, rot: -0.05 });
  chalk(ctx, 'apni jeb se?', 540, 950, at(0, 'apni'), t, { size: 66, c: DIM, dur: 0.4 });
  const tr = at(0, 'room');
  if (t > tr) { const k = pop(t, tr, 0.35); ctx.save(); ctx.translate(320, 1340); ctx.scale(k, k); bed(ctx, 0, 0, 1.2, YEL); ctx.restore();
    text(ctx, 'ROOM?', 320, 1110, { size: 90, c: YEL, alpha: k }); }
  kid(ctx, t, 800, 1360, t > tr ? 'shock' : 'sad', t > tr ? [[-150, -170], [150, -170]] : [[-40, 60], [40, 60]], 7, 0.75);
}

function policy(ctx, t) { // 1
  const t0 = S(1);
  // policy document
  const x = 170, y = 220, w = 740, h = 700, k = ss(clamp((t - t0) / 0.4));
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x, y, w, h); ctx.restore();
  strokePath(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { w: 6, c: CH, seed: 11, close: true, prog: k });
  text(ctx, 'POLICY', 540, y + 90, { size: 70, c: BLUEC, alpha: k });
  for (let i = 0; i < 3; i++) strokePath(ctx, [[x + 60, y + 170 + i * 60], [x + w - 60 - i * 90, y + 170 + i * 60]], { w: 5, c: DIM, seed: 12 + i, prog: ss(clamp((t - t0 - 0.2 - i * 0.12) / 0.3)) });
  const tl = at(1, 'limit');
  chalk(ctx, 'Room rent limit:', 540, y + 430, tl - 0.1, t, { size: 66, dur: 0.4 });
  const tj = at(1, 'jaise');
  chalk(ctx, '₹5,000 / din', 540, y + 560, tj, t, { size: 104, c: YEL, dur: 0.45 });
  circle(ctx, 540, y + 525, 300, 90, tj + 0.5, t, PINKC, 13);
  text(ctx, '(aksar cover ka 1%, policy ke hisaab se)', 540, y + 790, { size: 40, c: DIM, alpha: ramp(t, tj + 0.4, 0.3) });
  kid(ctx, t, 540, 1420, 'neutral', [[-40, 50], [150, -150]], 14, 0.65);
}

function doors(ctx, t) { // 2
  const t0 = S(2);
  [[290, '₹5,000', GRNC, 'limit'], [790, '₹10,000', PINKC, 'aapka room']].forEach(([x, lab, c, sub], i) => {
    const td = t0 + i * 0.3;
    strokePath(ctx, [[x - 180, 1150], [x - 180, 460], [x + 180, 460], [x + 180, 1150]], { w: 7, c, seed: 20 + i, prog: ss(clamp((t - td) / 0.45)) });
    chalk(ctx, lab, x, 400, td, t, { size: 84, c, dur: 0.3 });
    text(ctx, sub, x, 1220, { size: 50, c: DIM, alpha: ramp(t, td + 0.3, 0.3) });
    ctx.save(); ctx.globalAlpha = ramp(t, td + 0.3, 0.3); bed(ctx, x, 1060, 0.9, c, 25 + i * 5); ctx.restore();
  });
  // stickman walks to the expensive door
  const walk = ss(clamp((t - t0 - 0.4) / 1.2)), x = lerp(540, 790, walk);
  kid(ctx, t, x, 1150 + Math.abs(Math.sin(t * 9)) * -10 * (walk < 1 ? 1 : 0), 'happy', [[-30, 30], [30, 30]], 27, 0.55);
  stamp(ctx, '2x', 540, 640, at(2, 'double'), t, { size: 170, c: YEL, rot: -0.08 });
}

function halfRow(ctx, label, full, y, t0, t, seed) {
  chalk(ctx, label, 110, y, t0, t, { size: 62, align: 'left', dur: 0.35 });
  const bw = 500, k = ss(clamp((t - t0 - 0.3) / 0.4)), h = ss(clamp((t - t0 - 1.0) / 0.5));
  const x0 = 110, yb = y + 40;
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = GRNC; ctx.fillRect(x0, yb, bw * k * (1 - 0.5 * h), 60); ctx.fillStyle = PINKC; ctx.globalAlpha = 0.5 * h; ctx.fillRect(x0 + bw / 2, yb, bw / 2 * h, 60); ctx.restore();
  text(ctx, full, 990, y, { size: 62, c: CH, align: 'right', alpha: k });
  if (h > 0) { strokePath(ctx, [[760, y - 20], [990, y - 20]], { w: 6, c: PINKC, seed, prog: h });
    text(ctx, 'milega ' + '₹' + (parseInt(full.replace(/\D/g, '')) / 2).toLocaleString('en-IN'), 990, y + 90, { size: 54, c: YEL, align: 'right', alpha: h }); }
}
function roomHalf(ctx, t) { // 3
  text(ctx, 'BILL (4 din)', 540, 200, { size: 70, c: BLUEC, alpha: ramp(t, S(3), 0.3) });
  halfRow(ctx, 'Room', '₹40,000', 420, S(3), t, 31);
  const ta = at(3, 'aadha');
  stamp(ctx, 'SIRF 50%', 540, 820, ta, t, { size: 140, c: PINKC, rot: -0.05 });
  kid(ctx, t, 540, 1400, t > ta ? 'sad' : 'neutral', [[-40, 60], [40, 60]], 33, 0.7);
}
function twist(ctx, t) { // 4
  stamp(ctx, 'TWIST', 540, 220, S(4), t, { size: 130, c: YEL, rot: -0.06 });
  const td = at(4, 'doctor');
  halfRow(ctx, 'Doctor + OT + nursing', '₹1,00,000', 470, td, t, 41);
  text(ctx, 'ye bhi aadha!', 540, 830, { size: 80, c: PINKC, alpha: ramp(t, at(4, 'aadhi'), 0.3) });
  // scissors-ish cut line
  const tk = at(4, 'kategi');
  if (t > tk) { const k = ss(clamp((t - tk) / 0.4)); strokePath(ctx, [[110, 600], [110 + 880 * k, 600]], { w: 5, c: PINKC, seed: 44 }); }
  chalk(ctx, 'PROPORTIONATE DEDUCTION', 540, 1010, td + 0.9, t, { size: 66, c: YEL, dur: 0.5 });
  text(ctx, '₹5,000 ÷ ₹10,000 = 50%', 540, 1090, { size: 52, c: DIM, alpha: ramp(t, td + 1.3, 0.3) });
  kid(ctx, t, 820, 1440, t > tk ? 'shock' : 'sad', t > tk ? [[-150, -170], [150, -170]] : [[-40, 60], [40, 60]], 45, 0.7);
}
function term(ctx, t) { // 5
  const t0 = S(5);
  chalk(ctx, 'PROPORTIONATE', 540, 360, t0 + 0.2, t, { size: 110, c: YEL, dur: 0.5 });
  chalk(ctx, 'DEDUCTION', 540, 490, t0 + 0.5, t, { size: 110, c: YEL, dur: 0.4 });
  under(ctx, 140, 940, 530, t0 + 0.8, t, PINKC, 51);
  chalk(ctx, '₹5,000 ÷ ₹10,000 = 50%', 540, 720, t0 + 0.9, t, { size: 76, c: CH, dur: 0.6 });
  text(ctx, 'jitna mehnga room, utni badi katauti', 540, 830, { size: 50, c: DIM, alpha: ramp(t, t0 + 1.4, 0.3) });
  kid(ctx, t, 540, 1400, 'neutral', [[-150, -100], [40, 60]], 53, 0.7);
}
function exempt(ctx, t) { // 5
  const items = [['Dawaiyan', 'dawaiyan'], ['Tests', 'tests'], ['Implants', 'tests'], ['ICU', 'icu']];
  items.forEach(([lab, w], i) => {
    const t0 = at(5, w) + (lab === 'Implants' ? 0.35 : 0), y = 300 + i * 150;
    chalk(ctx, lab, 300, y, t0, t, { size: 84, align: 'left', dur: 0.3 });
    check(ctx, 220, y - 28, ss(clamp((t - t0 - 0.1) / 0.3)), GRNC, 60 + i);
  });
  const tn = at(5, 'nahi');
  stamp(ctx, 'NO CUT', 540, 980, tn, t, { size: 130, c: GRNC, rot: -0.04 });
  text(ctx, 'IRDAI rule (2020)', 540, 1080, { size: 56, c: BLUEC, alpha: ramp(t, tn + 0.3, 0.3) });
  kid(ctx, t, 850, 1400, 'happy', [[-40, 60], [150, -150]], 63, 0.6);
}
function total(ctx, t) { // 6
  const t0 = S(6);
  const rows = [['Bill', '₹1,90,000', CH], ['Insurance ne diya', '₹1,20,000', GRNC]];
  rows.forEach(([l, v, c], i) => { const y = 330 + i * 140; chalk(ctx, l, 110, y, t0 + i * 0.3, t, { size: 66, align: 'left', dur: 0.3 }); text(ctx, v, 990, y, { size: 70, c, align: 'right', alpha: ramp(t, t0 + i * 0.3 + 0.2, 0.2) }); });
  under(ctx, 100, 990, 540, t0 + 0.7, t, CH, 71);
  const tj = at(6, '₹70');
  chalk(ctx, 'Aapki jeb', 110, 660, tj - 0.3, t, { size: 70, align: 'left', dur: 0.3 });
  stamp(ctx, '−₹70,000', 760, 670, tj, t, { size: 120, c: PINKC, rot: -0.04 });
  text(ctx, 'Example. Aapka bill aur policy alag hogi.', 540, 820, { size: 42, c: DIM, alpha: ramp(t, t0 + 0.5, 0.3) });
  kid(ctx, t, 540, 1400, 'cry', [[-40, 60], [40, 60]], 73, 0.7);
}
function fix(ctx, t) { // 7
  stamp(ctx, 'FIX', 540, 230, S(7), t, { size: 150, c: GRNC, rot: -0.05 });
  const tc = at(7, 'policy'), tl = at(7, 'limit', ), tw = at(7, 'ya');
  chalk(ctx, '1. Policy mein', 110, 450, tc, t, { size: 66, align: 'left', dur: 0.3 });
  chalk(ctx, '"room rent limit" dekho', 150, 540, tc + 0.3, t, { size: 66, c: YEL, align: 'left', dur: 0.5 });
  chalk(ctx, '2. Limit wala room lo', 110, 700, tw, t, { size: 66, align: 'left', dur: 0.5 });
  text(ctx, 'ya "no room rent cap" wali policy', 540, 850, { size: 48, c: DIM, alpha: ramp(t, tw + 0.8, 0.3) });
  check(ctx, 60, 430, ss(clamp((t - tc - 0.6) / 0.3)), GRNC, 81); check(ctx, 60, 680, ss(clamp((t - tw - 0.5) / 0.3)), GRNC, 82);
  kid(ctx, t, 540, 1400, 'grin', [[-70, 40], [150, -150]], 83, 0.7);
}
function question(ctx, t) { // 8
  chalk(ctx, 'AAPKI POLICY MEIN', 540, 300, S(8), t, { size: 84, c: CH, dur: 0.45 });
  chalk(ctx, 'ROOM LIMIT HAI?', 540, 420, S(8) + 0.4, t, { size: 100, c: YEL, dur: 0.45 });
  ctx.save(); ctx.globalAlpha = ramp(t, S(8) + 0.3, 0.3); bed(ctx, 540, 730, 1.1, CH, 91); ctx.restore();
  const tc = at(8, 'comment');
  if (t > tc) { const k = pop(t, tc, 0.3); ctx.save(); ctx.translate(540, 940); ctx.scale(k, k);
    strokePath(ctx, [[-300, -80], [300, -80], [300, 70], [-40, 70], [-100, 140], [-100, 70], [-300, 70]], { w: 7, c: CH, close: true, seed: 93 });
    text(ctx, 'COMMENT KARO', 0, 22, { size: 72, c: YEL }); ctx.restore(); }
  kid(ctx, t, 860, 1400, 'grin', [[-70, 40], [150, -150]], 94, 0.6);
}

await K.run([[0, hookFrame], [S(1) - 0.12, policy], [S(2) - 0.12, doors], [S(3) - 0.12, roomHalf], [S(4) - 0.12, twist], 
  [S(5) - 0.12, exempt], [S(6) - 0.12, total], [S(7) - 0.12, fix], [S(8) - 0.12, question]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Insurance advice nahi.' });
