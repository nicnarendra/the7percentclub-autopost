// Hinglish Short: ₹60,000 phone on no-cost EMI, phir ₹700 extra kyun? (credit pillar). Theme: CHALKBOARD.
// Facts (checked 1 Dec 2026): RBI circular RBI/2013-14/292 (17 Sep 2013): "the very concept of zero percent interest is
// non-existent"; interest is camouflaged as processing fee / merchant discount. Business Today (3 Oct 2025): interest
// 15-20% offset by matching discount, "GST is charged on interest, even if discounted (18%)", processing fees ₹100-1,000;
// missed payments -> high interest, discounts clawed back. Business Today (6 Dec 2025): fee + GST ~₹235.
// Example (illustration): ₹60,000, 6 months, 15% p.a. reducing -> interest ₹2,652; GST 18% = ₹477;
// processing fee ₹199 + 18% GST = ₹235. Extra ≈ ₹712.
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
const rect = (ctx, x, y, w, h, k, c = CH, seed = 4, wd = 7) => strokePath(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { w: wd, c, seed, close: k > 0.99, prog: k });
const box = (ctx, x, y, w, h, c, seed, k = 1) => { ctx.save(); ctx.globalAlpha = 0.08 * k; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.restore(); rect(ctx, x, y, w, h, k, c, seed); };
function bigPhone(ctx, x, y, s, k, seed = 7) { // centre
  const w = 300 * s, h = 540 * s;
  box(ctx, x - w / 2, y - h / 2, w, h, CH, seed, k);
  strokePath(ctx, [[x - 40 * s, y - h / 2 + 30 * s], [x + 40 * s, y - h / 2 + 30 * s]], { w: 6, c: CH, seed: seed + 1, prog: k });
  strokePath(ctx, circlePts(x, y + h / 2 - 40 * s, 18 * s, 18 * s, 14), { w: 5, c: CH, seed: seed + 2, prog: k });
}
function bank(ctx, x, y, s, k, seed = 20) { // y = base
  const p = (a, b) => [x + a * s, y + b * s];
  strokePath(ctx, [p(-170, -230), p(0, -330), p(170, -230)], { w: 7, c: BLUEC, seed, close: true, prog: k });
  for (let i = 0; i < 4; i++) strokePath(ctx, [p(-120 + i * 80, -210), p(-120 + i * 80, -30)], { w: 9, c: CH, seed: seed + 1 + i, prog: k });
  strokePath(ctx, [p(-190, 0), p(190, 0)], { w: 9, c: CH, seed: seed + 6, prog: k });
  if (k > 0.8) text(ctx, 'BANK', x, y - 245 * s, { size: 46 * s, c: BLUEC });
}
function shop(ctx, x, y, s, k, seed = 30) { // y = base
  const p = (a, b) => [x + a * s, y + b * s];
  strokePath(ctx, [p(-170, 0), p(-170, -230), p(170, -230), p(170, 0)], { w: 7, c: CH, seed, prog: k });
  strokePath(ctx, [p(-190, -230), p(-150, -310), p(150, -310), p(190, -230)], { w: 7, c: PINKC, seed: seed + 1, close: true, prog: k });
  strokePath(ctx, [p(-50, 0), p(-50, -140), p(50, -140), p(50, 0)], { w: 6, c: CH, seed: seed + 2, prog: k });
  if (k > 0.8) text(ctx, 'SHOP', x, y - 255 * s, { size: 46 * s, c: PINKC });
}

function hook(ctx, t) { // 0
  const t0 = S(0);
  bigPhone(ctx, 300, 560, 1.25, ss(clamp((t - t0) / 0.45)));
  chalk(ctx, '₹60,000', 300, 560, t0 + 0.05, t, { size: 84, c: YEL, dur: 0.35 });
  const tn = at(0, 'no-cost');
  stamp(ctx, 'NO-COST', 780, 420, tn, t, { size: 96, c: GRNC, rot: -0.06 });
  stamp(ctx, 'EMI', 780, 520, tn + 0.15, t, { size: 110, c: GRNC, rot: -0.06 });
  const tp = at(0, 'phir'), t7 = at(0, '₹700');
  chalk(ctx, 'phir bhi', 780, 640, tp, t, { size: 70, c: CH, dur: 0.25 });
  stamp(ctx, '+₹700?', 760, 860, t7, t, { size: 170, c: PINKC, rot: 0.04 });
  if (t > t7) circle(ctx, 760, 810, 230, 105, t7 + 0.2, t, YEL, 9);
  const shock = t > t7;
  kid(ctx, t, 540, 1420 + (shock ? Math.abs(Math.sin((t - t7) * 8)) * -25 : 0), shock ? 'shock' : 'grin', shock ? [[-150, -170], [150, -170]] : [[-60, 40], [140, -120]], 7, 0.75);
}

function rbi(ctx, t) { // 1
  const t0 = S(1);
  text(ctx, 'RBI circular, 2013', 540, 170, { size: 56, c: DIM, alpha: ramp(t, t0, 0.3) });
  chalk(ctx, '0% INTEREST', 540, 420, t0 + 0.1, t, { size: 140, c: CH, dur: 0.45 });
  const tk = at(1, 'kuch');
  if (t > tk) { const k = ss(clamp((t - tk) / 0.3)); strokePath(ctx, [[150, 400], [930, 390]], { w: 14, c: PINKC, seed: 41, prog: k }); }
  stamp(ctx, 'MYTH', 540, 650, at(1, 'hota'), t, { size: 230, c: PINKC, rot: -0.1 });
  chalk(ctx, '"zero percent interest', 540, 870, at(1, 'zero'), t, { size: 54, c: YEL, dur: 0.5 });
  chalk(ctx, 'is non-existent" - RBI', 540, 940, at(1, 'zero') + 0.4, t, { size: 54, c: YEL, dur: 0.5 });
  kid(ctx, t, 820, 1420, t > tk ? 'sad' : 'neutral', [[-120, -60], [-150, -170]], 43, 0.7);
}

function interest(ctx, t) { // 2
  const t0 = S(2);
  bank(ctx, 270, 760, 1, ss(clamp((t - t0) / 0.5)));
  const ti = at(2, 'interest');
  if (t > ti) { const k = ss(clamp((t - ti) / 0.4)); strokePath(ctx, [[470, 560], [600, 560]], { w: 8, c: YEL, seed: 51, prog: k }); if (k > 0.95) strokePath(ctx, [[580, 540], [604, 560], [580, 580]], { w: 8, c: YEL, seed: 52 }); }
  chalk(ctx, 'INTEREST', 800, 470, ti, t, { size: 72, c: CH, dur: 0.3 });
  stamp(ctx, '₹2,650', 800, 610, at(2, '₹2'), t, { size: 140, c: YEL, rot: 0 });
  text(ctx, 'Example: 15% saalana, 6 mahine', 540, 960, { size: 50, c: DIM, alpha: ramp(t, t0 + 0.4, 0.3) });
  text(ctx, '(bank ke hisaab se alag)', 540, 1030, { size: 44, c: DIM, alpha: ramp(t, t0 + 0.6, 0.3) });
  kid(ctx, t, 820, 1430, 'neutral', [[-140, -120], [60, 40]], 53, 0.7);
}

function discount(ctx, t) { // 3
  const t0 = S(3);
  strokePath(ctx, [[540, 230], [540, 900]], { w: 5, c: DIM, seed: 60, prog: ss(clamp((t - t0) / 0.4)) });
  shop(ctx, 280, 640, 0.95, ss(clamp((t - t0) / 0.45)), 30);
  bank(ctx, 800, 640, 0.95, ss(clamp((t - t0 - 0.15) / 0.45)), 20);
  const td = at(3, 'discount');
  stamp(ctx, '−₹2,650', 280, 760, td, t, { size: 96, c: GRNC, rot: 0 });
  text(ctx, 'discount', 280, 830, { size: 50, c: DIM, alpha: ramp(t, td, 0.3) });
  stamp(ctx, '+₹2,650', 800, 760, td + 0.2, t, { size: 96, c: PINKC, rot: 0 });
  text(ctx, 'interest', 800, 830, { size: 50, c: DIM, alpha: ramp(t, td + 0.2, 0.3) });
  const tz = at(3, 'zero');
  stamp(ctx, '= "₹0 interest"', 540, 1020, tz, t, { size: 110, c: YEL, rot: -0.03 });
  stamp(ctx, 'dikhta hai', 540, 1120, tz + 0.25, t, { size: 70, c: CH, rot: -0.03 });
  kid(ctx, t, 900, 1440, t > tz ? 'grin' : 'neutral', [[-60, 40], [60, 40]], 61, 0.55);
}

// receipt used by lines 4, 5, 6
const RX = 170, RW = 740, RY = 200;
function receipt(ctx, t, upto) {
  const k = ss(clamp((t - S(4)) / 0.4));
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#fff'; ctx.fillRect(RX, RY, RW, 980); ctx.restore();
  const zig = []; for (let i = 0; i <= 14; i++) zig.push([RX + i * RW / 14, RY + 980 + (i % 2 ? 24 : 0)]);
  strokePath(ctx, [[RX + RW, RY + 980], [RX + RW, RY], [RX, RY], [RX, RY + 980]], { w: 6, c: CH, seed: 70, prog: k });
  if (k > 0.95) strokePath(ctx, zig, { w: 6, c: CH, seed: 71 });
  text(ctx, 'NO-COST EMI BILL', 540, RY + 80, { size: 62, c: BLUEC, alpha: k });
  strokePath(ctx, [[RX + 40, RY + 120], [RX + RW - 40, RY + 120]], { w: 4, c: DIM, seed: 72, prog: k });
  const row = (label, val, y, t0, c = CH, sub) => {
    chalk(ctx, label, RX + 50, y, t0, t, { size: 60, c, align: 'left', dur: 0.3 });
    chalk(ctx, val, RX + RW - 50, y, t0 + 0.2, t, { size: 66, c, align: 'right', dur: 0.3 });
    if (sub) text(ctx, sub, RX + 50, y + 52, { size: 38, c: DIM, align: 'left', alpha: ramp(t, t0 + 0.3, 0.3) });
  };
  const t4 = S(4);
  row('Phone', '₹60,000', RY + 220, t4 + 0.1);
  row('Interest', '₹2,650', RY + 340, t4 + 0.3, DIM);
  row('Discount', '−₹2,650', RY + 440, t4 + 0.5, DIM);
  if (upto >= 4) {
    const tg = at(4, '18%');
    row('GST 18%', '₹477', RY + 560, tg, YEL, 'interest pe');
    const tj = at(4, 'aapki');
    if (t > tj) circle(ctx, RX + RW - 130, RY + 545, 120, 55, tj, t, PINKC, 73);
  }
  if (upto >= 5) {
    const tf = at(5, 'processing');
    row('Processing fee', '₹199', RY + 680, tf, CH, 'example; bank pe depend');
    row('GST on fee', '₹36', RY + 800, at(5, 'GST'), CH);
  }
  if (upto >= 6) {
    const ty = S(6);
    strokePath(ctx, [[RX + 40, RY + 870], [RX + RW - 40, RY + 870]], { w: 5, c: CH, seed: 74, prog: ss(clamp((t - ty) / 0.3)) });
    row('EXTRA', '₹712', RY + 940, ty + 0.1, PINKC);
  }
}
function gst(ctx, t) { receipt(ctx, t, 4); kid(ctx, t, 940, 1470, t > at(4, 'aapki') ? 'sad' : 'neutral', [[-40, 60], [40, 60]], 81, 0.5); }
function fee(ctx, t) { receipt(ctx, t, 5); kid(ctx, t, 940, 1470, 'shock', [[-150, -150], [150, -150]], 81, 0.5); }
function total(ctx, t) {
  const tm = at(6, 'aur');
  if (t < tm) { receipt(ctx, t, 6); stamp(ctx, '≈ ₹700 EXTRA', 540, 1320, at(6, '₹700'), t, { size: 110, c: PINKC, rot: -0.05 }); return; }
  // calendar with missed EMI
  const k = ss(clamp((t - tm) / 0.35));
  box(ctx, 200, 300, 680, 600, CH, 90, k);
  text(ctx, 'EMI CALENDAR', 540, 380, { size: 60, c: BLUEC, alpha: k });
  for (let i = 0; i < 6; i++) { const x = 300 + (i % 3) * 240, y = 540 + Math.floor(i / 3) * 210; text(ctx, 'M' + (i + 1), x, y, { size: 56, c: DIM, alpha: k });
    if (i < 2) R.checkMark(ctx, x, y + 60, k, 1.3, 91 + i);
    if (i === 2) { const km = ss(clamp((t - at(6, 'miss')) / 0.35)); strokePath(ctx, [[x - 50, y + 20], [x + 50, y + 110]], { w: 12, c: PINKC, seed: 95, prog: clamp(km * 2) }); strokePath(ctx, [[x + 50, y + 20], [x - 50, y + 110]], { w: 12, c: PINKC, seed: 96, prog: clamp(km * 2 - 1) }); } }
  stamp(ctx, 'PENALTY', 540, 1060, at(6, 'penalty'), t, { size: 140, c: PINKC, rot: -0.06 });
  text(ctx, '+ bhaari interest, discount bhi wapas ja sakta hai', 540, 1160, { size: 40, c: DIM, alpha: ramp(t, at(6, 'penalty') + 0.2, 0.3) });
  kid(ctx, t, 540, 1470, 'shock', [[-150, -170], [150, -170]], 97, 0.5);
}

function question(ctx, t) { // 7
  const t0 = S(7);
  chalk(ctx, 'AAPNE NO-COST EMI', 540, 280, t0, t, { size: 84, c: CH, dur: 0.35 });
  chalk(ctx, 'PE KYA LIYA?', 540, 400, t0 + 0.3, t, { size: 110, c: YEL, dur: 0.35 });
  const items = [['PHONE', 230], ['TV', 540], ['LAPTOP', 850]];
  items.forEach(([s, x], i) => { const k = pop(t, t0 + 0.5 + i * 0.2, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(x, 620); ctx.scale(k, k);
    strokePath(ctx, circlePts(0, 0, 130, 90, 24), { w: 7, c: [GRNC, BLUEC, PINKC][i], seed: 100 + i }); text(ctx, s, 0, 22, { size: 60, c: CH }); ctx.restore(); });
  const tc = at(7, 'comment');
  if (t > tc) { const k = pop(t, tc, 0.3); ctx.save(); ctx.translate(480, 900); ctx.scale(k, k);
    strokePath(ctx, [[-260, -70], [260, -70], [260, 60], [-40, 60], [-90, 120], [-90, 60], [-260, 60]], { w: 7, c: CH, close: true, seed: 110 });
    text(ctx, 'COMMENT KARO', 0, 20, { size: 66, c: YEL }); ctx.restore(); }
  kid(ctx, t, 880, 1360, 'grin', [[-70, 40], [150, -150]], 111, 0.6);
}

await K.run([[0, hook], [S(1) - 0.12, rbi], [S(2) - 0.12, interest], [S(3) - 0.12, discount], [S(4) - 0.12, gst], [S(5) - 0.05, fee], [S(6) - 0.05, total], [S(7) - 0.12, question]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Advice nahi.' });
