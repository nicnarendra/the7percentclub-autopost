// 7% Club Short, 20 Dec 2026: Asli Hisaab #1 Part 2, employer NPS on the same ₹15 lakh salary (new regime, FY 2026-27).
// Facts: slabs unchanged in Budget 2026 (0-4L nil, 4-8 5%, 8-12 10%, 12-16 15%...), ₹75,000 standard deduction, 4% cess.
// Employer NPS deduction (old 80CCD(2), now section 124 of the Income-tax Act 2025) allowed in the new regime: up to 14% of basic + DA.
// 14 Dec: 15,00,000 - 75,000 = 14,25,000 -> tax 97,500. Basic assumed 50% = 7,50,000; 14% = 1,05,000.
// 15,00,000 - 75,000 - 1,05,000 = 13,20,000 -> 20,000 + 40,000 + 18,000 = 78,000 + 3,120 cess = 81,120. Saving 16,380 a year.
// NPS money stays invested till 60 (tier I); only if the employer offers corporate NPS.
import { kit } from '../../lib/kit.mjs';
const SERIES = '#2f9a5a', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', BLUE = '#27406b', DIM = '#8a9099';
function board(ctx, R) {
  ctx.fillStyle = '#fdfdfc'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#dfe8f3'; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = '#f2b8b0'; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 560, 84, 42) : ctx.rect(40, 40, 560, 84); ctx.fill();
  R.text(ctx, 'ASLI HISAAB #1 · PART 2', 320, 98, { size: 46, c: '#ffffff' });
  R.text(ctx, 'FY 2026-27 · new regime · basic 50% maana · illustration, tax advice nahi', 540, 1860, { size: 26, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, marks, sweat, checkMark, crossMark, doc } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.6, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const slip = (ctx, x, y, k, amt) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); box(ctx, -300, -190, 600, 380, { lw: 7, seed: 3, fill: '#ffffff' });
  text(ctx, 'SALARY SLIP', 0, -110, { size: 50, c: DIM }); text(ctx, amt, 0, 40, { size: 120, c: CH }); text(ctx, 'per year', 0, 130, { size: 46, c: DIM, weight: 'normal' }); ctx.restore(); };
// NPS jar: x, y = bottom centre, fill 0..1
function jar(ctx, x, y, f, k = 1, lock = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const p = [[-120, -300], [-130, -260], [-130, -10], [-110, 0], [110, 0], [130, -10], [130, -260], [120, -300]];
  if (f > 0) fillPoly(ctx, [[-124, -260 * f], [124, -260 * f], [124, -6], [-124, -6]], YEL + 'aa', 80, 0.3);
  strokePath(ctx, p, { w: 7, c: CH, seed: 81 }); strokePath(ctx, [[-140, -300], [140, -300]], { w: 9, c: CH, seed: 82 });
  text(ctx, 'NPS', 0, -150, { size: 84, c: BLUE });
  if (lock > 0) { ctx.save(); ctx.globalAlpha = lock; box(ctx, -60, -380, 120, 100, { lw: 6, seed: 83, fill: '#d9b45f' }); strokePath(ctx, Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i * Math.PI / 12; return [Math.cos(a) * 38, -380 + Math.sin(a) * 55]; }), { w: 9, c: CH, seed: 84 }); ctx.restore(); }
  ctx.restore(); }
const counter = (ctx, v, x, y, c, size = 120) => text(ctx, inr(v), x, y, { size, c });

function s0(ctx, t) { // ₹15 lakh ki salary par, ₹97 hazaar tax. Aaj ise ghatate hain.
  slip(ctx, 540, 470, lerp(1.3, 1, pop(t, S(0), 0.35)), '₹15,00,000');
  const tt = at(0, 'tax'); const kt = pop(t, tt - 0.4, 0.3); if (kt > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(kt, kt); box(ctx, -260, -90, 520, 170, { lw: 7, seed: 10, fill: '#fde3df' }); text(ctx, 'TAX ' + inr(97500), 0, 25, { size: 76, c: RED }); ctx.restore(); }
  text(ctx, 'pichhle hafte ka hisaab', 540, 1030, { size: 40, c: DIM, weight: 'normal', alpha: ramp(t, tt, 0.3) });
  const tg = at(0, 'ghatate'); const kg = ss(clamp((t - tg) / 0.5));
  if (kg > 0) { strokePath(ctx, [[860, 820], [860, lerp(820, 1000, kg)]], { w: 12, c: GRN, seed: 11 }); strokePath(ctx, [[820, lerp(820, 1000, kg) - 40], [860, lerp(820, 1000, kg)], [900, lerp(820, 1000, kg) - 40]], { w: 12, c: GRN, seed: 12 }); }
  man(ctx, t, 260, 1450, t > tg ? 'grin' : 'worried', t > tg ? [[-60, 40], [150, -170]] : [[-120, -150], [60, 40]], 14); if (t > tt && t < tg) sweat(ctx, 300, 1100, 1, t);
}
function s1(ctx, t) { // Company, aapki basic ka 14% tak, NPS mein daal sakti hai. Wo hissa, tax se bahar.
  // company building on the left, jar on the right, coins fly over
  const kb = pop(t, S(1), 0.35); if (kb > 0) { ctx.save(); ctx.translate(250, 760); ctx.scale(kb, kb); box(ctx, -150, -260, 300, 360, { lw: 7, seed: 20, fill: '#eef2f8' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) box(ctx, -100 + c * 120, -220 + r * 100, 80, 60, { lw: 4, seed: 21 + r * 2 + c, fill: '#ffffff' }); text(ctx, 'COMPANY', 0, 160, { size: 52, c: BLUE }); ctx.restore(); }
  const t14 = at(1, '14'); stamp(ctx, '14% of BASIC', 540, 330, t14, t, { size: 84, c: BLUE, rot: 0 });
  const tn = at(1, 'nps'); jar(ctx, 820, 900, lerp(0, 0.35, ss(clamp((t - tn) / 1.2))), pop(t, tn - 0.4, 0.3));
  for (let i = 0; i < 5; i++) { const u = clamp((t - tn + 0.3 - i * 0.18) / 0.7); if (u <= 0 || u >= 1) continue; const x = lerp(380, 820, u), y = 640 - Math.sin(u * Math.PI) * 260 + u * 120; coinStack(ctx, x, y, 1, 1.4, 30 + i); }
  const tb = at(1, 'bahar'); const kx = pop(t, tb, 0.35); if (kx > 0) { ctx.save(); ctx.translate(500, 1090); ctx.scale(kx, kx); box(ctx, -330, -70, 660, 130, { lw: 6, seed: 40, fill: '#e6f4ea' }); text(ctx, 'TAX SE BAHAR', 0, 22, { size: 72, c: GRN }); ctx.restore(); }
  man(ctx, t, 950, 1450, t > tb ? 'happy' : 'neutral', t > tb ? [[-150, -170], [150, -170]] : [[-60, 40], [60, 40]], 41, 0.5);
}
function s2(ctx, t) { // Basic ₹7.5 lakh maano, toh ₹1 lakh 5 hazaar bahar.
  const kd = pop(t, S(2), 0.35); if (kd > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(kd, kd); box(ctx, -380, -230, 760, 460, { lw: 7, seed: 50, fill: '#ffffff' });
    text(ctx, 'BASIC (maan lo)', -340, -140, { size: 48, c: DIM, align: 'left' }); text(ctx, '₹7,50,000', 340, -140, { size: 60, c: CH, align: 'right' });
    if (t > at(2, 'toh') - 0.3) { text(ctx, '× 14%', 340, -40, { size: 60, c: BLUE, align: 'right' }); strokePath(ctx, [[-340, 20], [340, 20]], { w: 5, c: CH, seed: 51 }); }
    if (t > at(2, 'lakh', 0) && t > at(2, 'toh')) text(ctx, '= ₹1,05,000', 340, 130, { size: 84, c: GRN, align: 'right' }); ctx.restore(); }
  // the slice moves out of the taxable pile into the jar
  const tb = at(2, 'bahar'); const u = ss(clamp((t - tb + 0.6) / 1.0));
  fillPoly(ctx, [[150, 1300], [470, 1300], [470, 900], [150, 900]], RED + '33', 52, 0.3); strokePath(ctx, [[150, 900], [150, 1300], [470, 1300], [470, 900]], { w: 6, c: RED, seed: 53 });
  text(ctx, 'TAXABLE', 310, 870, { size: 50, c: RED });
  const by = lerp(960, 1000, u), bx = lerp(310, 820, u); box(ctx, bx - 110, by - 40, 220, 80, { lw: 5, seed: 54, fill: YEL + 'cc' }); text(ctx, '₹1.05L', bx, by + 20, { size: 48, c: CH });
  jar(ctx, 820, 1300, 0.35 + 0.25 * u, 1);
}
function s3(ctx, t) { // Tax ghatkar, kareeb ₹81 hazaar. Saal ke kareeb ₹16 hazaar bache.
  text(ctx, 'NAYA TAX', 540, 300, { size: 70, c: DIM, alpha: ramp(t, S(3), 0.3) });
  const u = ss(clamp((t - S(3) - 0.2) / 1.4)); counter(ctx, lerp(97500, 81120, u), 540, 470, u > 0.98 ? GRN : RED, 140);
  if (u > 0.98) { text(ctx, inr(97500), 540, 590, { size: 60, c: DIM }); strokePath(ctx, [[400, 575], [680, 575]], { w: 6, c: RED, seed: 60 }); }
  text(ctx, '13,20,000 taxable · 4% cess ke saath', 540, 670, { size: 38, c: DIM, weight: 'normal', alpha: ramp(t, S(3) + 1, 0.3) });
  const tb = at(3, 'saal'); for (let i = 0; i < 8; i++) { const k = clamp((t - tb - i * 0.08) / 0.2); if (k <= 0) continue; coinStack(ctx, 300 + (i % 4) * 30, 1150 - Math.floor(i / 4) * 0, 2 + i, 1.4, 61 + i); }
  stamp(ctx, '+ ₹16,380 / saal', 620, 1000, at(3, '₹16'), t, { size: 84, c: GRN, rot: 0 });
  man(ctx, t, 820, 1450, t > tb ? 'grin' : 'happy', t > tb ? [[-150, -170], [150, -170]] : [[-60, 40], [60, 40]], 64, 0.55); if (t > tb) marks(ctx, 880, 1110, 1, 65);
}
function s4(ctx, t) { // Par ye paisa, 60 ki umar tak lock rehta hai. Aur company ye option de, tabhi.
  const tl = at(4, 'lock'); jar(ctx, 300, 900, 0.6, 1, ss(clamp((t - tl) / 0.4)));
  const t60 = at(4, '60'); const kc = pop(t, t60, 0.35); if (kc > 0) { ctx.save(); ctx.translate(300, 300); ctx.scale(kc, kc); box(ctx, -150, -100, 300, 200, { lw: 6, seed: 70, fill: '#ffffff' });
    fillPoly(ctx, [[-150, -100], [150, -100], [150, -50], [-150, -50]], BLUE + '99', 71, 0.3); text(ctx, 'UMAR 60', 0, 60, { size: 70, c: CH }); ctx.restore(); }
  text(ctx, 'haath mein kam,', 300, 1020, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, tl + 0.3, 0.3) }); text(ctx, 'retirement mein zyada', 300, 1075, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, tl + 0.5, 0.3) });
  // HR desk on the right: he asks if corporate NPS exists
  const to = at(4, 'option'); const kd = pop(t, at(4, 'company') - 0.2, 0.35); if (kd > 0) { ctx.save(); ctx.translate(790, 900); ctx.scale(kd, kd); box(ctx, -170, -60, 340, 120, { lw: 6, seed: 72, fill: '#f3efe6' }); text(ctx, 'HR', 0, 20, { size: 60, c: BLUE }); ctx.restore(); }
  const kq = pop(t, to, 0.35); if (kq > 0) { ctx.save(); ctx.translate(780, 560); ctx.scale(kq, kq); box(ctx, -230, -80, 460, 150, { lw: 5, seed: 73, fill: '#ffffff' }); text(ctx, 'Corporate NPS hai?', 0, 15, { size: 50, c: CH }); ctx.restore(); }
  fig(ctx, { x: 620, y: 1210, s: 0.85, seed: 74, t, c: CH, mood: t > to ? 'neutral' : 'worried', arms: [[90, -60], [-40, 40]], legs: [[-16, -12], [16, 12]] });
  fig(ctx, { x: 920, y: 1210, s: 0.85, seed: 75, t, c: BLUE, mood: 'neutral', arms: [[-60, 40], [60, 40]], legs: [[-16, -12], [16, 12]] });
}
function s5(ctx, t) { // Kal: ₹20 lakh CTC, haath mein kitna? Roz shaam 7 baje... Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(5), t, { size: 84, c: SERIES, dur: 0.35 });
  const k = pop(t, at(5, '₹20'), 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(k, k);
    box(ctx, -320, -180, 640, 360, { lw: 7, seed: 90, fill: '#ffffff' }); text(ctx, '₹20 LAKH CTC', 0, -50, { size: 84, c: CH }); text(ctx, 'haath mein kitna?', 0, 70, { size: 62, c: RED }); ctx.restore(); }
  const tr = at(5, 'roz'); const b = pop(t, tr, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); text(ctx, 'Roz shaam 7 baje, paise ka asli hisaab', 0, 130, { size: 50, c: CH }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Tax advice nahi.' });
