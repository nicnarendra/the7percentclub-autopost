// 7% Club Short, 14 Dec 2026: Asli Hisaab #1, ₹15 lakh salary tax (new regime, FY 2026-27). Notebook theme, series green.
// Facts: ₹75,000 standard deduction; slabs 0-4L nil, 4-8L 5%, 8-12L 10%, 12-16L 15% ... 30% above ₹24L; 4% cess; 87A rebate only up to ₹12L.
// 15,00,000 - 75,000 = 14,25,000; 20,000 + 40,000 + 33,750 = 93,750; + 3,750 cess = 97,500 (8,125 a month).
import { kit } from '../../lib/kit.mjs';
const TH = { bg: '#fdfdfc', bg2: '#fdfdfc', ink: '#1d1d1f', acc: '#2f6fd6', neg: '#e0452f', pos: '#2f9a5a', alt: '#27406b', dim: '#8a9099', lines: '#dfe8f3', margin: '#f2b8b0' };
const SERIES = '#2f9a5a', CH = TH.ink, YEL = '#d99a00', RED = TH.neg, GRN = TH.pos, BLUE = TH.alt, DIM = TH.dim;
function board(ctx, R, t) {
  ctx.fillStyle = TH.bg; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = TH.lines; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = TH.margin; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  // series badge, top left
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 400, 84, 42) : ctx.rect(40, 40, 400, 84); ctx.fill();
  R.text(ctx, 'ASLI HISAAB #1', 240, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'FY 2026-27 · new regime · salaried · illustration, not tax advice', 540, 1860, { size: 28, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const circle = (ctx, x, y, rx, ry, t0, t, c = RED, seed = 1) => strokePath(ctx, circlePts(x, y, rx, ry, 30), { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.45)) });
const under = (ctx, x0, x1, y, t0, t, c = YEL, seed = 2) => strokePath(ctx, [[x0, y], [x1, y]], { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.3)) });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot || -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: [[-16, -12], [16, 12]] });
const slip = (ctx, x, y, k, amt) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); strokePath(ctx, [[-300, -200], [300, -200], [300, 200], [-300, 200]], { w: 7, c: CH, close: true, seed: 3 });
  text(ctx, 'SALARY SLIP', 0, -120, { size: 52, c: DIM }); text(ctx, amt, 0, 40, { size: 130, c: CH }); text(ctx, 'per year', 0, 140, { size: 48, c: DIM, weight: 'normal' }); ctx.restore(); };

function s0(ctx, t) { // ₹15 lakh ki salary. Tax kitna katega?
  const k = pop(t, S(0), 0.35); slip(ctx, 540, 520, lerp(1.4, 1, k), '₹15,00,000');
  const tt = at(0, 'tax'); stamp(ctx, 'TAX = ?', 540, 960, tt, t, { size: 170, c: RED });
  man(ctx, t, 820, 1420, t > tt ? 'shock' : 'neutral', [[-60, 40], [120, -160]], 6, 0.75);
}
function s1(ctx, t) { // Kai log sochte hain, 30%. Yaani ₹4.5 lakh.
  man(ctx, t, 300, 1420, 'sad', [[-40, 60], [120, -60]], 7, 0.8);
  const b = pop(t, S(1) + 0.1, 0.3); if (b > 0) { ctx.save(); ctx.translate(640, 640); ctx.scale(b, b);
    strokePath(ctx, circlePts(0, 0, 360, 230, 34), { w: 7, c: CH, seed: 8 }); [[-250, 300, 26], [-320, 380, 16]].forEach(([x, y, r], i) => strokePath(ctx, circlePts(x, y, r, r, 14), { w: 6, c: CH, seed: 9 + i })); ctx.restore(); }
  w(ctx, '30%', 640, 600, at(1, '30'), t, { size: 170, c: RED, dur: 0.3 });
  w(ctx, '= ₹4,50,000', 640, 760, at(1, 'yaani'), t, { size: 110, c: RED, dur: 0.4 });
}
function s2(ctx, t) { // Asal jawab? ₹1 lakh se bhi kam.
  w(ctx, 'ASAL JAWAB?', 540, 400, S(2), t, { size: 110, c: CH, dur: 0.35 });
  const tj = at(2, '₹1'); stamp(ctx, '< ₹1 lakh', 540, 760, tj, t, { size: 190, c: GRN });
  if (t > tj) circle(ctx, 540, 700, 400, 150, tj + 0.2, t, GRN, 12);
  const j = t > tj ? Math.abs(Math.sin((t - tj) * 7)) * -40 : 0; man(ctx, t, 540, 1420 + j, t > tj ? 'grin' : 'neutral', t > tj ? [[-150, -180], [150, -180]] : [[-40, 50], [40, 50]], 13, 0.8);
}
function s3(ctx, t) { // Pehle, ₹75,000 ka standard deduction hatao.
  text(ctx, 'STEP 1', 540, 230, { size: 64, c: DIM });
  w(ctx, '₹15,00,000', 540, 450, S(3), t, { size: 130, c: CH, dur: 0.35 });
  const td = at(3, 'standard'); w(ctx, '− ₹75,000', 540, 620, td - 0.3, t, { size: 130, c: RED, dur: 0.35 });
  w(ctx, 'standard deduction', 540, 720, td, t, { size: 60, c: DIM, dur: 0.4 });
  const th = at(3, 'hatao'); if (t > th) { const k = ss(clamp((t - th) / 0.4)); ctx.save(); ctx.translate(lerp(0, 300, k), lerp(0, 120, k)); ctx.rotate(k * 0.3);
    strokePath(ctx, [[700, 860], [880, 860], [880, 1000], [790, 1060], [700, 1000]], { w: 8, c: GRN, close: true, seed: 14 }); text(ctx, '₹75k', 790, 960, { size: 52, c: GRN }); ctx.restore(); }
  man(ctx, t, 300, 1420, 'neutral', [[-60, 40], [150, -120]], 15, 0.75);
}
function s4(ctx, t) { // Bache ₹14 lakh 25 hazaar.
  const k = ss(clamp((t - S(4)) / Math.max(0.6, (at(4, '₹14') - S(4)) + 0.6)));
  const v = Math.round(lerp(1500000, 1425000, k) / 1000) * 1000; const s = v.toLocaleString('en-IN');
  text(ctx, 'TAXABLE', 540, 450, { size: 70, c: DIM }); text(ctx, '₹' + s, 540, 680, { size: 160, c: k > 0.98 ? SERIES : CH });
  under(ctx, 180, 900, 730, S(4) + 0.6, t, SERIES, 16); man(ctx, t, 540, 1420, 'neutral', [[-150, -60], [150, -60]], 17, 0.75);
}
const STEPS = [['₹0-4L', '0%', '₹0', GRN], ['₹4-8L', '5%', '₹20,000', BLUE], ['₹8-12L', '10%', '₹40,000', BLUE], ['₹12-14.25L', '15%', '₹33,750', BLUE]];
function stairs(ctx, t, upto, times, climb) {
  STEPS.forEach(([lab, p, amt, c], i) => { if (i > upto) return; const t0 = times[i]; const x = 140 + i * 210, y = 1180 - i * 170;
    strokePath(ctx, [[x, y + 170], [x, y], [x + 210, y]], { w: 8, c: CH, seed: 20 + i, prog: ss(clamp((t - t0) / 0.3)) });
    w(ctx, p, x + 105, y - 25, t0 + 0.1, t, { size: 66, c, dur: 0.2 }); w(ctx, lab, x + 105, y + 60, t0 + 0.15, t, { size: 34, c: DIM, dur: 0.2 });
    if (i) w(ctx, amt, x + 105, y + 115, t0 + 0.25, t, { size: 40, c: YEL, dur: 0.25 }); });
  const st = clamp(climb); const i = Math.min(upto, Math.floor(st * (upto + 1) - 0.001)); man(ctx, t, 245 + Math.max(0, i) * 210, 1180 - Math.max(0, i) * 170 + 90, 'neutral', [[-80, -60], [80, -60]], 25, 0.45);
}
function s5(ctx, t) { // Pehle ₹4 lakh par, zero tax.
  text(ctx, 'STEP 2: SLABS', 540, 230, { size: 64, c: DIM }); stairs(ctx, t, 0, [S(5) + 0.2], 0.5);
  stamp(ctx, 'ZERO TAX', 600, 600, at(5, 'zero'), t, { size: 130, c: GRN });
}
function s6(ctx, t) { // Phir har ₹4 lakh ki seedhi par, 5, 10, 15%.
  text(ctx, 'STEP 2: SLABS', 540, 230, { size: 64, c: DIM });
  const ts = [S(6), at(6, '5'), at(6, '10'), at(6, '15')]; let c = 0.2; for (let i = 1; i < 4; i++) if (t > ts[i]) c = (i + 0.5) / 4;
  stairs(ctx, t, 3, ts, c);
}
function s7(ctx, t) { // Total, kareeb ₹97,500. 4% cess milakar.
  const tt = at(7, '₹97');
  ctx.save(); ctx.translate(540, 860); strokePath(ctx, [[-180, -220], [-160, 200], [160, 200], [180, -220]], { w: 8, c: CH, seed: 30 }); ctx.restore();
  for (let i = 0; i < 6; i++) { const t0 = S(7) + i * 0.15, f = clamp((t - t0) / 0.5); if (f <= 0) continue; ctx.save(); ctx.globalAlpha = 1; strokePath(ctx, circlePts(470 + (i % 3) * 70, lerp(300, 980 - Math.floor(i / 3) * 60, ss(f)), 34, 14, 16), { w: 6, c: YEL, seed: 31 + i }); ctx.restore(); }
  w(ctx, '₹93,750 + 4% cess', 540, 400, S(7) + 0.2, t, { size: 74, c: CH, dur: 0.5 });
  stamp(ctx, '= ₹97,500', 540, 560, tt, t, { size: 140, c: SERIES, rot: 0 });
  w(ctx, 'cess = ₹3,750', 540, 1180, at(7, 'cess'), t, { size: 60, c: DIM, dur: 0.3 });
}
function s8(ctx, t) { // Yaani mahine ke kareeb ₹8,000.
  for (let i = 0; i < 12; i++) { const t0 = S(8) + i * 0.12, k = pop(t, t0, 0.25); if (k <= 0) continue; const x = 230 + (i % 4) * 210, y = 420 + Math.floor(i / 4) * 230;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); strokePath(ctx, [[-90, -90], [90, -90], [90, 90], [-90, 90]], { w: 6, c: CH, close: true, seed: 40 + i }); text(ctx, '₹8,125', 0, 20, { size: 42, c: SERIES }); ctx.restore(); }
  stamp(ctx, '≈ ₹8,000 / mahina', 540, 1180, at(8, '₹8'), t, { size: 96, c: YEL, rot: 0 });
}
function s9(ctx, t) { // 30% sirf ₹24 lakh ke upar wale hisse par lagta hai.
  strokePath(ctx, [[640, 420], [980, 420]], { w: 9, c: RED, seed: 50, prog: ss(clamp((t - S(9)) / 0.3)) });
  w(ctx, '30%', 810, 380, S(9) + 0.1, t, { size: 110, c: RED, dur: 0.25 });
  w(ctx, 'sirf ₹24 lakh ke upar', 700, 520, at(9, '₹24'), t, { size: 56, c: CH, dur: 0.4 });
  strokePath(ctx, [[150, 1250], [480, 1250]], { w: 8, c: CH, seed: 51 }); text(ctx, '₹14.25 lakh', 315, 1320, { size: 48, c: DIM });
  const tu = at(9, 'upar'); if (t > tu) { const k = ss(clamp((t - tu) / 0.6)); strokePath(ctx, [[315, 1150], [315, lerp(1150, 520, k)]], { w: 5, c: DIM, seed: 52 }); text(ctx, 'bahut door', 380, 850, { size: 50, c: DIM, align: 'left', alpha: k }); }
  man(ctx, t, 315, 1250, 'grin', [[-40, 50], [40, 50]], 53, 0.6);
}
function s10(ctx, t) { // Aapki salary par kitna katta hai? Comment karo.
  ctx.save(); ctx.translate(540, 760); strokePath(ctx, [[-260, -480], [260, -480], [260, 480], [-260, 480]], { w: 8, c: CH, close: true, seed: 60 }); ctx.restore();
  w(ctx, 'Aapki salary par', 540, 480, S(10), t, { size: 60, c: CH, dur: 0.35 }); w(ctx, 'kitna katta hai?', 540, 560, S(10) + 0.3, t, { size: 60, c: SERIES, dur: 0.35 });
  const tc = at(10, 'comment'); const k = pop(t, tc, 0.3); if (k > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
    strokePath(ctx, [[-220, -60], [220, -60], [220, 60], [-220, 60]], { w: 7, c: CH, close: true, seed: 61 }); text(ctx, 'COMMENT KARO', 0, 20, { size: 54, c: YEL }); ctx.restore(); }
  man(ctx, t, 820, 1460, 'grin', [[-150, -100], [60, 40]], 62, 0.6);
}
function s11(ctx, t) { // Kal shaam 7 baje: Support aur Resistance kaise pehchanein. Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(11), t, { size: 84, c: BLUE, dur: 0.35 });
  const ts = at(11, 'support'); const k = ss(clamp((t - ts) / 0.8));
  const pts = [[180, 1000], [300, 820], [420, 940], [540, 700], [660, 880], [780, 640], [900, 760]]; strokePath(ctx, pts, { w: 8, c: CH, seed: 70, prog: k });
  strokePath(ctx, [[150, 960], [930, 960]], { w: 6, c: GRN, seed: 71, prog: ss(clamp((t - ts - 0.4) / 0.3)) }); strokePath(ctx, [[150, 660], [930, 660]], { w: 6, c: RED, seed: 72, prog: ss(clamp((t - ts - 0.7) / 0.3)) });
  w(ctx, 'Support / Resistance', 540, 520, ts, t, { size: 70, c: CH, dur: 0.4 });
  const tf = at(11, 'follow'); const b = pop(t, tf, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1200); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7],
  [S(8) - 0.12, s8], [S(9) - 0.12, s9], [S(10) - 0.12, s10], [S(11) - 0.12, s11]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Tax advice nahi.' });
