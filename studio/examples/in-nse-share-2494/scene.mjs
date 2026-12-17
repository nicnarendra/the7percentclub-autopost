// 7% Club trading Short, 18 Dec 2026 (pending owner's yes): NSE's own share.
// Outlook Money (28 Sep 2026): IPO ₹1,785, listed 24 Sep, slid to ₹1,640.25; FY26 transaction charges ₹13,057 cr of ₹16,601 cr operating revenue (78.65%), F&O the largest part.
// Angel One (14 Dec 2026): record ₹2,494 on 14 Dec. ₹2,494 - ₹1,640 = ₹854 a share.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#d93b2b', GRN = '#21945a', BLUE = '#1f5fae', DIM = '#7d8590', NAVY = '#1b2a4a', SLATE = '#2a3242';
function bg(ctx, R) {
  ctx.fillStyle = '#f6f4ee'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e7e2d6'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 1500); ctx.stroke(); }
  for (let y = 140; y <= 1500; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'MARKET KI BAAT', 265, 98, { size: 44, c: '#ffffff' });
  R.text(ctx, 'Source: Outlook Money (28 Sep 2026), Angel One (14 Dec 2026). Prices per share.', 540, 1860, { size: 22, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, marks, doc, line, phone } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
function cert(ctx, x, y, s, seed, label = 'NSE SHARE') { // a share certificate, x,y = centre
  box(ctx, x - 120 * s, y - 75 * s, 240 * s, 150 * s, { fill: '#fff8e1', c: '#b08a2e', lw: 5 * s, seed });
  box(ctx, x - 104 * s, y - 60 * s, 208 * s, 120 * s, { c: '#d8b86a', lw: 2.5 * s, seed: seed + 1 });
  text(ctx, label, x, y - 8 * s, { size: 34 * s, c: '#7a5a12' }); text(ctx, '1 share', x, y + 34 * s, { size: 24 * s, c: DIM, weight: 'normal' });
}
function exchange(ctx, x, y, s, seed) { // a columned exchange building, x,y = bottom centre
  fillPoly(ctx, [[x - 260 * s, y - 380 * s], [x, y - 500 * s], [x + 260 * s, y - 380 * s]], '#dfe4ec', seed, 0.4);
  strokePath(ctx, [[x - 260 * s, y - 380 * s], [x, y - 500 * s], [x + 260 * s, y - 380 * s], [x - 260 * s, y - 380 * s]], { w: 6 * s, c: SLATE, seed: seed + 1 });
  for (let i = 0; i < 5; i++) box(ctx, x - 220 * s + i * 100 * s, y - 360 * s, 40 * s, 330 * s, { fill: '#eef1f6', c: SLATE, lw: 4 * s, seed: seed + 2 + i });
  box(ctx, x - 280 * s, y - 30 * s, 560 * s, 30 * s, { fill: '#cfd6e2', c: SLATE, lw: 5 * s, seed: seed + 9 });
  text(ctx, 'EXCHANGE', x, y - 405 * s, { size: 40 * s, c: NAVY });
}
// price path: IPO 1785 -> 1640 low -> 2494 record (illustrative shape, real end points)
const PX = [[0, 1785], [0.12, 1760], [0.22, 1700], [0.32, 1640], [0.45, 1720], [0.58, 1880], [0.7, 2050], [0.82, 2210], [0.92, 2380], [1, 2494]];
const yOf = (p, top, bot) => lerp(bot, top, (p - 1500) / (2600 - 1500));
function chart(ctx, x0, x1, top, bot, upto, seed) {
  strokePath(ctx, [[x0, top - 20], [x0, bot], [x1, bot]], { w: 4, c: SLATE, seed });
  const pts = PX.filter(p => p[0] <= upto).map(([f, p]) => [lerp(x0 + 20, x1 - 20, f), yOf(p, top, bot)]);
  if (pts.length > 1) strokePath(ctx, pts, { w: 8, c: upto > 0.4 ? GRN : RED, seed: seed + 1, amp: 0.4 });
  const ly = yOf(1785, top, bot); ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = DIM; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x1, ly); ctx.stroke(); ctx.restore();
  text(ctx, 'IPO ₹1,785', x1 - 110, ly - 14, { size: 30, c: DIM, weight: 'normal' });
}

function s0(ctx, t) { // Har share pe, ₹850, chhoot gaye.
  const u = ss(clamp((t - S(0)) / 1.0));
  text(ctx, fmt(lerp(0, 850, u)), 540, 330, { size: 170, c: RED });
  text(ctx, 'har share pe chhoot gaye', 540, 420, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, at(0, 'chhoot'), 0.3) });
  const k = clamp((t - S(0) - 0.3) / 1.6), e = ss(k); // the certificate slips out of his hand and flies up-right
  ctx.save(); ctx.translate(lerp(470, 820, e), lerp(820, 600, e) - Math.sin(e * Math.PI) * 120); ctx.rotate(e * 0.5); cert(ctx, 0, 0, 1, 3); ctx.restore();
  man(ctx, t, 380, 1220, k > 0.5 ? 'shock' : 'worried', [[-120, -100], [130, -150]], 21, 0.75);
  if (k > 0.5) marks(ctx, 420, 900, 1.1, 22);
  const ka = clamp((t - S(0) - 0.8) * 2); strokePath(ctx, [[860, 1000], [860, 760]], { w: 10, c: GRN, seed: 30, prog: ka }); if (ka > 0.95) strokePath(ctx, [[810, 810], [860, 750], [910, 810]], { w: 10, c: GRN, seed: 31 }); // up arrow
  text(ctx, '₹1,640 se ₹2,494', 820, 1080, { size: 48, c: GRN, alpha: ramp(t, S(0) + 1.0, 0.3) });
}
function s1(ctx, t) { // NSE ka IPO, ₹1,785 pe aaya. Listing ke baad, share ₹1,640 tak phisal gaya.
  scaleIn(ctx, pop(t, S(1), 0.35), 540, 300, () => doc(ctx, -230, -100, 460, 200, 51, 'NSE IPO'));
  stamp(ctx, '₹1,785', 540, 470, at(1, '₹1,785'), t, { size: 100, c: NAVY, rot: 0 });
  const tl = at(1, 'listing'), up = lerp(0, 0.32, ss(clamp((t - tl) / 1.6)));
  if (t > tl - 0.1) { chart(ctx, 120, 960, 620, 1300, up, 60); text(ctx, '24 SEP: LISTING', 300, 1350, { size: 34, c: DIM, weight: 'normal' }); }
  const tp = at(1, '₹1,640'); if (t > tp) { const x = lerp(140, 940, 0.32), y = yOf(1640, 620, 1300); stamp(ctx, '₹1,640', x + 150, y - 60, tp, t, { size: 90, c: RED, rot: 0 }); }
  man(ctx, t, 880, 1300, t > tp ? 'sad' : 'worried', [[-30, 10], [30, -10]], 52, 0.5);
}
function s2(ctx, t) { // Ghabraakar bechne wale, nikal gaye. Aur 14 December ko, yahi share, ₹2,494 ke record pe pahunch gaya.
  const tr = at(2, 'aur'), up = t < tr ? 0.32 : lerp(0.32, 1, ss(clamp((t - tr) / 2.2)));
  chart(ctx, 120, 960, 480, 1180, up, 70);
  const run = clamp((t - S(2)) / 1.6); if (run < 1) { ctx.save(); ctx.globalAlpha = 1 - clamp((run - 0.7) / 0.3);
    man(ctx, t, lerp(320, -60, ss(run)), 1300, 'worried', [[-120, -40], [120, 40]], 80, 0.55, { lean: -0.2, legs: Math.floor(t * 8) % 2 ? [[-40, -10], [30, 20]] : [[30, 20], [-40, -10]] });
    if (t > S(2) + 0.2) text(ctx, 'BECH DIYA!', lerp(320, -60, ss(run)), 940, { size: 44, c: RED }); ctx.restore(); }
  stamp(ctx, '14 DEC', 640, 470, at(2, '14'), t, { size: 70, c: NAVY, rot: 0 });
  stamp(ctx, 'RECORD ₹2,494', 640, 380, at(2, '₹2,494'), t, { size: 90, c: GRN, rot: 0 });
  if (t > at(2, 'record')) man(ctx, t, 860, 1320, 'happy', [[-150, -160], [150, -160]], 81, 0.5);
}
function s3(ctx, t) { // Ab asli baat. NSE ki kamaai ka, lagbhag 79%, sirf transaction charges se aata hai.
  w(ctx, 'AB ASLI BAAT', 540, 300, S(3), t, { size: 84, c: NAVY, dur: 0.4 });
  const tk = S(3) + 0.4; if (t > tk - 0.1) text(ctx, 'NSE KI KAMAAI (FY26)', 540, 430, { size: 50, c: SLATE, alpha: ramp(t, tk, 0.3) });
  const u = ss(clamp((t - Math.min(at(3, 'lagbhag'), S(3) + 0.9)) / 1.2)); const cx = 540, cy = 830, r = 290;
  if (t > tk) { ctx.fillStyle = '#d5dae2'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.7865 * u); ctx.fill();
    strokePath(ctx, circlePts(cx, cy, r, r, 40), { w: 5, c: SLATE, seed: 81 });
    text(ctx, Math.round(80 * u) + '%', cx, cy + 40, { size: 130, c: '#ffffff' }); }
  const tc = at(3, 'transaction'); if (t > tc - 0.1) { text(ctx, 'TRANSACTION CHARGES', 540, 1230, { size: 58, c: BLUE, alpha: ramp(t, tc, 0.3) });
    text(ctx, '₹13,057 cr / ₹16,601 cr', 540, 1300, { size: 40, c: DIM, weight: 'normal', alpha: ramp(t, tc + 0.3, 0.3) }); }
}
function s4(ctx, t) { // Aur usmein sabse bada hissa, F&O ka hai.
  w(ctx, 'SABSE BADA HISSA', 540, 300, S(4), t, { size: 76, c: NAVY, dur: 0.4 });
  const tf = Math.min(at(4, 'F&O'), S(4) + 0.6), u = ss(clamp((t - S(4) - 0.15) / 1.0));
  const bar = (x, label, h, c, k) => { box(ctx, x, 1250 - h * k, 220, h * k, { fill: c, c: SLATE, lw: 5, seed: x }); text(ctx, label, x + 110, 1310, { size: 48, c }); };
  bar(160, 'F&O', 700, RED, u); bar(460, 'CASH', 170, BLUE, ss(clamp((t - S(4) - 0.3) / 0.6))); bar(760, 'BAAKI', 110, DIM, ss(clamp((t - S(4) - 0.5) / 0.6)));
  if (u > 0.9) stamp(ctx, 'F&O', 270, 500, tf + 0.6, t, { size: 110, c: RED, rot: 0 });
  text(ctx, 'Illustration: bars not to scale', 540, 1400, { size: 28, c: DIM, weight: 'normal' });
}
function s5(ctx, t) { // Yaani aap jis exchange pe har din trade karte ho, aapka har trade, usi ki kamaai hai.
  exchange(ctx, 760, 1000, 0.9, 120);
  const ph = [[150, 1220], [300, 1330], [150, 1440 - 30]]; ph.forEach(([x, y], i) => phone(ctx, x, y, 0.75, 130 + i, (px, py, pw, phh) => {
    text(ctx, (Math.floor(t * 2 + i) % 2) ? 'BUY' : 'SELL', px, py + 10, { size: 30, c: (Math.floor(t * 2 + i) % 2) ? GRN : RED }); }));
  const tt = at(5, 'trade'); for (let i = 0; i < 14; i++) { if (t < tt) break; const k = (t * 0.8 + i / 14) % 1, e = ss(k), src = ph[i % 3];
    ctx.save(); ctx.globalAlpha = 1 - Math.abs(k - 0.5) * 1.6; ctx.translate(lerp(src[0], 760, e), lerp(src[1] - 80, 760, e) - Math.sin(e * Math.PI) * 180);
    coinStack(ctx, 0, 0, 1, 0.9, 140 + i); ctx.restore(); }
  stamp(ctx, 'HAR TRADE = KAMAAI', 540, 330, at(5, 'kamaai'), t, { size: 76, c: GRN, rot: 0 });
  man(ctx, t, 330, 1060, 'neutral', [[-30, 20], [120, -60]], 150, 0.55);
}
function s6(ctx, t) { // Aapne NSE ke IPO mein apply kiya tha? Comment karo.
  w(ctx, 'IPO MEIN APPLY KIYA THA?', 540, 320, S(6), t, { size: 64, c: NAVY, dur: 0.5 });
  scaleIn(ctx, pop(t, S(6) + 0.3, 0.4), 540, 680, () => cert(ctx, 0, 0, 1.6, 200));
  const tc = at(6, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1110, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 220, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 221, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 880, 1380, 'smug', [[-150, -160], [20, 10]], 222, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
