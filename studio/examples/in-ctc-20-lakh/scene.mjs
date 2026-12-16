// 7% Club Short, 21 Dec 2026: Asli Hisaab #4, ₹20 lakh CTC in-hand (Part 2 of the 2 Dec ₹12 lakh CTC Short). Series green.
// Same structure as 2 Dec: new labour codes, basic (wages) 50% of CTC = 10,00,000.
// Employer PF 12% = 1,20,000; gratuity 4.81% of basic = 48,100 -> 1,68,100 inside CTC. Gross = 18,31,900.
// Employee PF 12% = 1,20,000. Professional tax 2,500 a year (Karnataka). New regime FY 2026-27 (slabs unchanged in Budget 2026):
// taxable 18,31,900 - 75,000 = 17,56,900 -> 20,000 + 40,000 + 60,000 + 31,380 = 1,51,380 + 4% cess 6,055 = 1,57,435.
// In-hand 18,31,900 - 1,20,000 - 1,57,435 - 2,500 = 15,51,965 a year = 1,29,330 a month. PF: 10,000 + 10,000 = 20,000 a month.
import { kit } from '../../lib/kit.mjs';
const SERIES = '#2f9a5a', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', BLUE = '#27406b', DIM = '#8a9099', PUR = '#7a5aa6', ORG = '#c9752e';
function board(ctx, R) {
  ctx.fillStyle = '#fdfdfc'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#dfe8f3'; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = '#f2b8b0'; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 400, 84, 42) : ctx.rect(40, 40, 400, 84); ctx.fill();
  R.text(ctx, 'ASLI HISAAB #4', 240, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'Example: basic 50% of CTC, PF on full basic, Karnataka PT, new regime FY 2026-27', 540, 1860, { size: 25, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, moneyBag, marks, sweat, crossMark, doc, phone } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.6, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
// The CTC bar: 20 lakh = 900 px tall, from y 380 to 1280. Pieces leave from the top in order.
const BX = 170, BW = 260, TOP = 380, PX = 900 / 2000000;
const PIECES = [ // [amount, colour, label, line where it leaves]
  [168100, ORG, 'Company PF + gratuity', 1], [120000, BLUE, 'Aapka PF', 2], [157435, RED, 'Income tax', 3], [2500, PUR, 'Prof. tax', 3]];
function bar(ctx, t, upto) { // draw the CTC bar with pieces that have already left removed; returns y of the top
  let y = TOP; const out = [];
  PIECES.forEach(([a, c, lab, ln], i) => { const h = a * PX; const tl = ln === 3 && i === 3 ? at(3, 'professional') : S(ln) + 0.4; const gone = ln <= upto ? ss(clamp((t - tl) / 0.9)) : 0;
    out.push({ y, h, c, lab, gone, a }); y += h; });
  const rest = 1280 - y; fillPoly(ctx, [[BX, y], [BX + BW, y], [BX + BW, 1280], [BX, 1280]], GRN + '55', 90, 0.2);
  text(ctx, 'IN-HAND', BX + BW / 2, y + rest / 2, { size: 46, c: GRN, alpha: upto >= 3 ? 1 : 0.0 });
  out.forEach(({ y: yy, h, c, gone }, i) => { if (gone >= 1) return; const dx = gone * 520, dy = gone * (TOP - 40 - yy + i * 10) * 0; ctx.save(); ctx.globalAlpha = 1 - gone * 0.15;
    fillPoly(ctx, [[BX + dx, yy + dy], [BX + BW + dx, yy + dy], [BX + BW + dx, yy + h + dy], [BX + dx, yy + h + dy]], c + 'aa', 91 + i, 0.2); ctx.restore(); });
  strokePath(ctx, [[BX, TOP], [BX + BW, TOP], [BX + BW, 1280], [BX, 1280]], { w: 6, c: CH, seed: 95, close: true, amp: 0.4 });
  text(ctx, 'CTC ₹20 LAKH', BX + BW / 2, TOP - 30, { size: 50, c: CH });
  return out;
}
const dest = (ctx, x, y, k, c, title, amt) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); box(ctx, -210, -90, 420, 180, { lw: 6, seed: 96, fill: '#ffffff', c });
  text(ctx, title, 0, -25, { size: 42, c }); text(ctx, amt, 0, 50, { size: 60, c: CH }); ctx.restore(); };

function s0(ctx, t) { // ₹20 lakh CTC. Yaani har mahine, ₹1 lakh 67 hazaar? Bilkul nahi.
  const k = pop(t, S(0), 0.4); if (k > 0) { ctx.save(); ctx.translate(540, 420); ctx.scale(k, k); box(ctx, -330, -150, 660, 300, { lw: 7, seed: 1, fill: '#ffffff' });
    text(ctx, 'OFFER LETTER', 0, -70, { size: 46, c: DIM }); text(ctx, 'CTC ₹20,00,000', 0, 50, { size: 92, c: CH }); ctx.restore(); }
  const th = at(0, 'har'); const kb = pop(t, th, 0.35);
  if (kb > 0) { ctx.save(); ctx.translate(640, 860); ctx.scale(kb, kb); strokePath(ctx, circlePts(0, 0, 330, 150, 34), { w: 6, c: CH, seed: 2 });
    [[-230, 190, 26], [-300, 250, 16]].forEach(([x, y, r], i) => strokePath(ctx, circlePts(x, y, r, r, 14), { w: 5, c: CH, seed: 3 + i }));
    text(ctx, '₹1,67,000 / mahina', 0, 25, { size: 70, c: GRN }); ctx.restore(); }
  const tn = at(0, 'bilkul'); if (t > tn) { crossMark(ctx, 640, 860, ss(clamp((t - tn) / 0.4)), 4, 5); }
  stamp(ctx, 'NAHI!', 820, 1140, tn + 0.15, t, { size: 120, c: RED });
  man(ctx, t, 320, 1450, t > tn ? 'shock' : 'grin', t > tn ? [[-150, -170], [150, -170]] : [[-60, 40], [120, -160]], 6, 0.65); if (t > tn) marks(ctx, 380, 1110, 1, 7);
}
function s1(ctx, t) { // Pehle, company ka PF aur gratuity: kareeb ₹1 lakh 68 hazaar.
  const P = bar(ctx, t, 1); const tg = S(1) + 0.4;
  dest(ctx, 760, 520, pop(t, tg + 0.6, 0.35), ORG, 'PF + GRATUITY', '₹1,68,100');
  text(ctx, 'CTC ke andar,', 760, 690, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, tg + 0.9, 0.3) });
  text(ctx, 'haath mein nahi', 760, 745, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, tg + 1.1, 0.3) });
  // a little vault for gratuity
  const kv = pop(t, at(1, 'gratuity'), 0.35); if (kv > 0) { ctx.save(); ctx.translate(760, 1000); ctx.scale(kv, kv); box(ctx, -110, -100, 220, 200, { lw: 7, seed: 9, fill: '#e9e4d8' });
    strokePath(ctx, circlePts(0, 0, 50, 50, 20), { w: 7, c: CH, seed: 10 }); strokePath(ctx, [[0, 0], [Math.cos(t * 3) * 40, Math.sin(t * 3) * 40]], { w: 6, c: CH, seed: 11 }); text(ctx, '5 saal baad', 0, 150, { size: 38, c: DIM, weight: 'normal' }); ctx.restore(); }
  man(ctx, t, 930, 1450, 'worried', [[-120, -150], [60, 40]], 12, 0.5);
}
function s2(ctx, t) { // Phir aapka apna PF, ₹1 lakh 20 hazaar.
  bar(ctx, t, 2);
  dest(ctx, 760, 520, 1, ORG, 'PF + GRATUITY', '₹1,68,100');
  const kp = pop(t, S(2) + 0.6, 0.35); if (kp > 0) { ctx.save(); ctx.translate(760, 820); ctx.scale(kp, kp); doc(ctx, -170, -120, 340, 240, 20, 'PF PASSBOOK'); ctx.restore(); }
  stamp(ctx, '₹1,20,000', 760, 1060, at(2, '₹1') || S(2) + 0.8, t, { size: 84, c: BLUE, rot: 0 });
  man(ctx, t, 930, 1450, 'neutral', [[-60, 40], [-120, -160]], 21, 0.5);
}
function s3(ctx, t) { // Income tax, kareeb ₹1 lakh 57 hazaar. Professional tax, ₹2,500.
  bar(ctx, t, 3);
  const kg = pop(t, S(3) + 0.3, 0.35); if (kg > 0) { ctx.save(); ctx.translate(760, 560); ctx.scale(kg, kg); // govt building
    fillPoly(ctx, [[-220, -120], [0, -230], [220, -120]], '#e9e4d8', 30, 0.3); strokePath(ctx, [[-220, -120], [0, -230], [220, -120]], { w: 6, c: CH, seed: 31, close: true });
    for (let i = 0; i < 5; i++) strokePath(ctx, [[-180 + i * 90, -110], [-180 + i * 90, 90]], { w: 10, c: CH, seed: 32 + i }); strokePath(ctx, [[-230, 100], [230, 100]], { w: 8, c: CH, seed: 38 });
    text(ctx, 'INCOME TAX', 0, -140, { size: 36, c: RED }); ctx.restore(); }
  stamp(ctx, '₹1,57,435', 760, 790, at(3, 'kareeb'), t, { size: 84, c: RED, rot: 0 });
  text(ctx, 'new regime, 4% cess ke saath', 760, 850, { size: 36, c: DIM, weight: 'normal', alpha: ramp(t, at(3, 'kareeb') + 0.3, 0.3) });
  const tp = at(3, 'professional'); dest(ctx, 760, 1060, pop(t, tp, 0.35), PUR, 'PROFESSIONAL TAX', '₹2,500 / saal');
}
function s4(ctx, t) { // Haath mein bache, mahine ke kareeb ₹1 lakh 29 hazaar.
  bar(ctx, t, 3);
  const u = ss(clamp((t - S(4) - 0.2) / 1.3)); text(ctx, 'HAATH MEIN', 760, 420, { size: 60, c: DIM });
  text(ctx, inr(lerp(0, 129330, u)), 760, 560, { size: 110, c: GRN }); text(ctx, 'har mahine', 760, 640, { size: 48, c: DIM, weight: 'normal', alpha: u });
  const kw = pop(t, at(4, 'mahine'), 0.35); if (kw > 0) { ctx.save(); ctx.translate(760, 860); ctx.scale(kw, kw); phone(ctx, 0, 0, 1.4, 40, (x, y) => { text(ctx, 'CREDITED', x, y - 40, { size: 34, c: GRN }); text(ctx, '1,29,330', x, y + 25, { size: 44, c: CH }); }); ctx.restore(); }
  fig(ctx, { x: 850, y: 1210, s: 0.75, seed: 41, t, c: CH, mood: u > 0.9 ? 'happy' : 'neutral', arms: [[-120, -150], [60, 40]], legs: [[-16, -12], [16, 12]] });
  text(ctx, '₹1,67,000 nahi', 560, 1380, { size: 46, c: RED, alpha: ramp(t, S(4) + 1.4, 0.3) });
}
function s5(ctx, t) { // Par har mahine ₹20,000, aapke PF mein jama hote hain. Wo bhi aapka paisa hai.
  stamp(ctx, 'PAR RUKO!', 540, 300, S(5), t, { size: 110, c: BLUE });
  const kd = pop(t, S(5) + 0.3, 0.35); if (kd > 0) { ctx.save(); ctx.translate(540, 640); ctx.scale(kd, kd); doc(ctx, -300, -180, 600, 360, 50, 'PF PASSBOOK'); ctx.restore(); }
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN']; const t2 = at(5, '₹20,000');
  months.forEach((m, i) => { const k = clamp((t - t2 - i * 0.25) / 0.2); if (k <= 0) return; text(ctx, m, 330 + i * 85, 600, { size: 30, c: DIM, alpha: k }); coinStack(ctx, 330 + i * 85, 740, 2 + i * 2, 0.9, 51 + i); });
  text(ctx, '₹10,000 aap + ₹10,000 company', 540, 880, { size: 44, c: CH, alpha: ramp(t, t2 + 0.4, 0.3) });
  stamp(ctx, 'AAPKA HI PAISA', 540, 1080, at(5, 'aapka'), t, { size: 96, c: GRN, rot: 0 });
  man(ctx, t, 880, 1450, t > at(5, 'aapka') ? 'grin' : 'smug', [[-150, -100], [60, 40]], 55, 0.55);
}
function s6(ctx, t) { // Kal: volume kaise padhein. Roz shaam 7 baje... Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(6), t, { size: 84, c: SERIES, dur: 0.35 });
  const k = pop(t, at(6, 'volume'), 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(k, k);
    box(ctx, -320, -180, 640, 360, { lw: 7, seed: 90, fill: '#ffffff' }); text(ctx, 'CHART SEEKHO', 0, -70, { size: 56, c: BLUE });
    for (let i = 0; i < 7; i++) { const h = [60, 90, 50, 130, 80, 150, 70][i]; fillPoly(ctx, [[-210 + i * 60, 140], [-170 + i * 60, 140], [-170 + i * 60, 140 - h], [-210 + i * 60, 140 - h]], BLUE + '99', 91 + i, 0.2); }
    text(ctx, 'VOLUME', 0, 10, { size: 64, c: CH }); ctx.restore(); }
  const tr = at(6, 'roz'); const b = pop(t, tr, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); text(ctx, 'Roz shaam 7 baje, paise ka asli hisaab', 0, 130, { size: 50, c: CH }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Tax advice nahi.' });
