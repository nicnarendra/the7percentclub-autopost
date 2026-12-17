// 7% Club trading Short, 19 Dec 2026 (pending owner's yes): SEBI's FY26 study of individual F&O traders.
// Business Today (21 Aug 2026): 87.7% of individual traders lost money; aggregate net loss ₹91,685 crore (FY25 ₹1,11,788 crore);
// average loss per trader ₹1.14 lakh -> ₹1.17 lakh; options were 92% of losses; average transaction cost per trader ₹31,628; 89% of under-30 traders lost.
// Moneylife (11 Aug 2026, Rajya Sabha reply): 78.6 lakh individual traders in FY26 vs 98.1 lakh in FY25 (about 20% fewer); average loss ₹1,16,654.
// Business Today (14 Nov 2026): of traders active FY22-FY26, 0.5% were profitable all five years; proprietary desks earned ₹44,000 crore in FY26.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#d93b2b', GRN = '#21945a', BLUE = '#1f5fae', DIM = '#7d8590', NAVY = '#1b2a4a', SLATE = '#2a3242';
function bg(ctx, R) {
  ctx.fillStyle = '#f6f4ee'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e7e2d6'; ctx.lineWidth = 2; // chart-paper grid
  for (let x = 0; x <= 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 1500); ctx.stroke(); }
  for (let y = 140; y <= 1500; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'TRADER KA HISAAB', 265, 98, { size: 44, c: '#ffffff' });
  R.text(ctx, 'Source: SEBI FY26 F&O study via Business Today (21 Aug, 14 Nov 2026); Rajya Sabha reply via Moneylife (11 Aug 2026).', 540, 1860, { size: 22, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, moneyBag, marks, sweat, crossMark, checkMark, doc, line } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
function candle(ctx, cx, top, h, up, seed, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  line(ctx, cx, top - 22, cx, top + h + 22, { w: 3, c: SLATE, seed }); box(ctx, cx - 16, top, 32, h, { fill: up ? GRN : RED, c: SLATE, lw: 3, seed: seed + 5 }); ctx.restore(); }
function laptop(ctx, x, y, s, seed, screen) { // x,y = centre of screen
  box(ctx, x - 190 * s, y - 120 * s, 380 * s, 240 * s, { fill: '#202733', c: SLATE, lw: 5 * s, seed });
  fillPoly(ctx, [[x - 230 * s, y + 125 * s], [x + 230 * s, y + 125 * s], [x + 260 * s, y + 160 * s], [x - 260 * s, y + 160 * s]], '#9aa3b0', seed + 1, 0.4);
  if (screen) { ctx.save(); ctx.beginPath(); ctx.rect(x - 180 * s, y - 110 * s, 360 * s, 220 * s); ctx.clip(); screen(); ctx.restore(); }
}
function head(ctx, x, y, c, seed) { strokePath(ctx, circlePts(x, y, 13, 13, 12), { w: 3.5, c, seed }); strokePath(ctx, [[x - 16, y + 34], [x, y + 16], [x + 16, y + 34]], { w: 3.5, c, seed: seed + 1 }); }

function s0(ctx, t) { // ₹1,17,000. Ek F&O trader ne, ek saal mein, average itna gawaaya.
  const u = ss(clamp((t - S(0)) / 1.2));
  text(ctx, fmt(lerp(0, 117000, u)), 540, 330, { size: 150, c: RED });
  text(ctx, 'ek saal ka average nuksaan', 540, 410, { size: 42, c: DIM, weight: 'normal', alpha: ramp(t, at(0, 'average'), 0.3) });
  laptop(ctx, 470, 760, 1, 3, () => { for (let i = 0; i < 7; i++) candle(ctx, 330 + i * 46, 650 + i * 26, 50 + (i % 3) * 14, i === 3, 10 + i, clamp((t - S(0) - 0.2) * 3 - i * 0.4)); });
  man(ctx, t, 820, 1080, t > at(0, 'gawaaya') ? 'shock' : 'worried', [[-150, -150], [-60, 20]], 21, 0.62);
  if (t > at(0, 'gawaaya')) marks(ctx, 860, 830, 1.1, 22);
  for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1, tt = t - at(0, 'ek'); if (tt <= 0) continue; // notes fly off the screen
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(560 + k * 380 + i * 12, 700 - k * 420 + Math.sin(i + k * 6) * 30); ctx.rotate(k * 3 + i);
    box(ctx, -40, -22, 80, 44, { fill: '#cfe8c9', c: GRN, lw: 3, seed: 40 + i }); text(ctx, '₹', 0, 13, { size: 32, c: GRN }); ctx.restore(); }
}
function s1(ctx, t) { // SEBI ki FY26 study. 78 lakh traders, aur 87% se zyaada nuksaan mein. Kul, ₹91,000 crore se zyaada.
  scaleIn(ctx, pop(t, S(1), 0.35), 540, 300, () => doc(ctx, -230, -110, 460, 220, 51, 'SEBI FY26 STUDY'));
  const tn = at(1, '87%'), shown = Math.floor(lerp(0, 100, ss(clamp((t - at(1, '78')) / 1.0)))); // 100 heads, 88 red
  for (let i = 0; i < shown; i++) { const x = 150 + (i % 10) * 87, y = 520 + Math.floor(i / 10) * 74;
    head(ctx, x, y, t > tn ? (i < 88 ? RED : GRN) : SLATE, 100 + i); }
  text(ctx, '100 mein se 88 nuksaan mein', 540, 1290, { size: 52, c: RED, alpha: ramp(t, tn + 0.2, 0.3) });
  stamp(ctx, '₹91,000 CR+', 540, 1420, at(1, 'kul'), t, { size: 110, c: RED, rot: 0 });
}
function s2(ctx, t) { // Traders 20% kam hue. Phir bhi, har trader ka average nuksaan, badh gaya.
  w(ctx, 'FY25  VS  FY26', 540, 300, S(2), t, { size: 70, c: NAVY, dur: 0.4 });
  const bar = (x, label, h0, h1, val0, val1, c, t0) => { const u = ss(clamp((t - t0) / 0.8));
    text(ctx, label, x + 160, 1300, { size: 44, c: CH });
    box(ctx, x, 1180 - h0, 130, h0, { fill: '#d5dae2', c: SLATE, lw: 4, seed: x }); text(ctx, val0, x + 65, 1160 - h0, { size: 36, c: DIM });
    const h = lerp(h0, h1, u); box(ctx, x + 190, 1180 - h, 130, h, { fill: c, c: SLATE, lw: 4, seed: x + 1 }); text(ctx, val1, x + 255, 1160 - h, { size: 40, c, alpha: u });
    text(ctx, 'FY25', x + 65, 1220, { size: 30, c: DIM, weight: 'normal' }); text(ctx, 'FY26', x + 255, 1220, { size: 30, c: DIM, weight: 'normal' }); };
  bar(90, 'TRADERS', 600, 480, '98 lakh', '78 lakh', BLUE, S(2) + 0.3);
  const tp = at(2, 'phir'); if (t > tp - 0.1) bar(590, 'AVG NUKSAAN', 520, 535, '₹1.14 L', '₹1.17 L', RED, tp);
  stamp(ctx, '-20%', 330, 470, at(2, '20%'), t, { size: 80, c: BLUE, rot: 0 });
  stamp(ctx, 'PHIR BHI ZYAADA', 820, 470, at(2, 'badh'), t, { size: 56, c: RED, rot: 0 });
}
function s3(ctx, t) { // Aur kamaane se pehle hi, har trader ne, ₹31,000, sirf charges mein de diye.
  w(ctx, 'TRADE SE PEHLE HI', 540, 300, S(3), t, { size: 70, c: NAVY, dur: 0.4 });
  moneyBag(ctx, 300, 900, 2.6, 61);
  const tc = at(3, 'charges'); scaleIn(ctx, pop(t, tc - 0.3, 0.35), 790, 760, () => { box(ctx, -170, -120, 340, 240, { fill: '#fff', c: SLATE, lw: 6, seed: 62 });
    text(ctx, 'CHARGES', 0, -30, { size: 56, c: SLATE }); text(ctx, 'brokerage, tax, fees', 0, 40, { size: 32, c: DIM, weight: 'normal' }); });
  const tm = at(3, '₹31'); for (let i = 0; i < 8; i++) { const f = clamp((t - tm - i * 0.15) / 0.6); if (f <= 0 || f >= 1) continue; const e = ss(f);
    coinStack(ctx, lerp(320, 790, e), lerp(760, 720, e) - Math.sin(e * Math.PI) * 220, 1, 1.1, 70 + i); }
  stamp(ctx, '₹31,000', 790, 1050, tm, t, { size: 110, c: RED, rot: 0 });
  text(ctx, 'har trader, ek saal mein', 790, 1120, { size: 38, c: DIM, weight: 'normal', alpha: ramp(t, tm + 0.3, 0.3) });
  man(ctx, t, 300, 1380, 'worried', [[-40, 20], [140, -120]], 63, 0.6);
}
function s4(ctx, t) { // 92% nuksaan, options se aaya. Aur 30 se kam umar walon mein, 89% haare.
  const u = ss(clamp((t - S(4)) / 1.0)); const cx = 330, cy = 620, r = 210; // pie: options 92%
  ctx.fillStyle = '#d5dae2'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.92 * u); ctx.fill();
  strokePath(ctx, circlePts(cx, cy, r, r, 40), { w: 5, c: SLATE, seed: 81 });
  text(ctx, Math.round(92 * u) + '%', cx, cy + 30, { size: 96, c: '#ffffff' });
  text(ctx, 'OPTIONS', 790, 560, { size: 70, c: RED, alpha: ramp(t, at(4, 'options'), 0.3) });
  text(ctx, 'se aaya nuksaan', 790, 630, { size: 42, c: DIM, weight: 'normal', alpha: ramp(t, at(4, 'options'), 0.3) });
  const ty = at(4, '30'); if (t > ty - 0.1) { text(ctx, '30 SE KAM UMAR', 540, 980, { size: 60, c: NAVY, alpha: ramp(t, ty, 0.3) });
    for (let i = 0; i < 10; i++) { const k = clamp((t - ty - i * 0.08) / 0.3); if (k <= 0) continue; const x = 140 + i * 89;
      ctx.save(); ctx.globalAlpha = k; man(ctx, t, x, 1340, i < 9 && t > at(4, '89%') ? 'sad' : 'neutral', [[-20, 10], [20, 10]], 90 + i, 0.42, { c: i < 9 && t > at(4, '89%') ? RED : GRN }); ctx.restore(); } }
  stamp(ctx, '89% HAARE', 540, 1440, at(4, '89%'), t, { size: 90, c: RED, rot: 0 });
}
function s5(ctx, t) { // Jo 5 saal lagaataar trade karte rahe, unmein sirf 0.5%, har saal profit mein rahe.
  w(ctx, '5 SAAL LAGAATAAR', 540, 300, S(5), t, { size: 70, c: NAVY, dur: 0.4 });
  const yrs = ['FY22', 'FY23', 'FY24', 'FY25', 'FY26']; const tl = S(5) + 0.4;
  yrs.forEach((y, i) => { const k = clamp((t - tl - i * 0.35) / 0.3); if (k <= 0) return; const x = 150 + i * 195;
    box(ctx, x - 70, 440, 140, 70, { fill: '#fff', c: SLATE, lw: 4, seed: 110 + i }); text(ctx, y, x, 488, { size: 36, c: SLATE, alpha: k });
    const n = Math.round(lerp(40, 1, i / 4)); // shrinking crowd per year (illustration)
    for (let j = 0; j < n; j++) { const hx = x - 60 + (j % 5) * 30, hy = 560 + Math.floor(j / 5) * 52; head(ctx, hx, hy, i === 4 ? GRN : SLATE, 130 + i * 50 + j); } });
  const tp = at(5, '0.5%'); scaleIn(ctx, pop(t, tp, 0.4), 540, 1160, () => { strokePath(ctx, circlePts(0, 0, 190, 150, 40), { w: 8, c: GRN, seed: 170 });
    text(ctx, '0.5%', 0, 20, { size: 130, c: GRN }); text(ctx, '200 mein se 1', 0, 95, { size: 40, c: DIM, weight: 'normal' }); });
  text(ctx, 'Illustration', 540, 1400, { size: 28, c: DIM, weight: 'normal' });
}
function s6(ctx, t) { // Aur usi saal, proprietary trading desks ne, ₹44,000 crore kamaaye.
  w(ctx, 'DOOSRI TARAF', 540, 300, S(6), t, { size: 76, c: NAVY, dur: 0.4 });
  const tb = at(6, 'proprietary'); scaleIn(ctx, pop(t, tb, 0.4), 780, 900, () => { // a tall trading-desk building
    box(ctx, -150, -420, 300, 420, { fill: '#2b3a55', c: SLATE, lw: 6, seed: 180 });
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c + Math.floor(t * 3)) % 3 ? '#ffd36b' : '#41506d'; ctx.fillRect(-120 + c * 64, -390 + r * 56, 40, 34); }
    text(ctx, 'PROP DESK', 0, -440, { size: 46, c: NAVY }); });
  for (let i = 0; i < 12; i++) { const k = (t * 0.7 + i / 12) % 1; if (t < tb + 0.3) continue; const e = ss(k); // money flows from the crowd to the desk
    ctx.save(); ctx.globalAlpha = 1 - Math.abs(k - 0.5) * 1.6; ctx.translate(lerp(240, 720, e), lerp(1150, 700, e) - Math.sin(e * Math.PI) * 160);
    box(ctx, -34, -18, 68, 36, { fill: '#cfe8c9', c: GRN, lw: 3, seed: 190 + i }); text(ctx, '₹', 0, 11, { size: 26, c: GRN }); ctx.restore(); }
  for (let i = 0; i < 5; i++) head(ctx, 130 + i * 55, 1200 + (i % 2) * 40, RED, 200 + i);
  stamp(ctx, '₹44,000 CR', 540, 1380, at(6, '₹44'), t, { size: 110, c: GRN, rot: 0 });
}
function s7(ctx, t) { // Aapka is saal ka F&O P&L, plus mein hai ya minus mein? Comment karo.
  w(ctx, 'AAPKA P&L?', 540, 300, S(7), t, { size: 90, c: NAVY, dur: 0.4 });
  laptop(ctx, 540, 640, 1, 210, () => { text(ctx, 'P&L', 540, 600, { size: 56, c: '#cfd6e2' });
    const tp = at(7, 'plus'), tm = at(7, 'minus'); if (t > tp) text(ctx, '+ ?', 450, 690, { size: 80, c: '#3ddc84', alpha: ramp(t, tp, 0.25) });
    if (t > tm) text(ctx, '- ?', 640, 690, { size: 80, c: '#ff6b5a', alpha: ramp(t, tm, 0.25) }); });
  const tc = at(7, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1110, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 220, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 221, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 880, 1380, 'smug', [[-150, -160], [20, 10]], 222, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
