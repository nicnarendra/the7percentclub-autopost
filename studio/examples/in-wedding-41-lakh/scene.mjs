// 7% Club trend Short, 17 Dec 2026: what an Indian wedding costs. WedMeGood Annual Wedding Report 2026 (Business Today, 10 Dec 2026):
// average ₹40.9 lakh (up 4%), 11.5 months of household income (12.4 months for families under ₹50 lakh a year), about 300 guests,
// 81% pay mainly from savings, 9% take a bank loan, nearly five years to save it at a 20% savings rate;
// couples cut guest lists (47%) but spend more on food (46%) and venues (44%). ₹40.9 lakh / 300 guests = ₹13,633 a guest.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', BLUE = '#1f5fae', DIM = '#8a9099', PINK = '#c2366b', MARI = '#f29f1d', MAROON = '#7a1f3d';
function bg(ctx, R) {
  ctx.fillStyle = '#fdf7f0'; ctx.fillRect(0, 0, 1080, 1920);
  // faint marigold garland along the top
  ctx.strokeStyle = '#f3dcc0'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x <= 1080; x += 20) ctx.lineTo(x, 170 + Math.sin(x / 1080 * Math.PI * 3) * 26); ctx.stroke();
  ctx.fillStyle = '#f6d7a8'; for (let x = 20; x < 1080; x += 60) { ctx.beginPath(); ctx.arc(x, 170 + Math.sin(x / 1080 * Math.PI * 3) * 26, 11, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'TRENDING HISAAB', 265, 98, { size: 46, c: '#ffffff' });
  R.text(ctx, 'Source: WedMeGood Annual Wedding Report 2026, via Business Today (10 Dec 2026). ₹13,600 = ₹40.9 lakh ÷ 300.', 540, 1860, { size: 23, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: PINK, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, moneyBag, marks, sweat, crossMark, doc } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
function mandap(ctx, x, y, s = 1, seed = 1) { // y = floor
  for (const sx of [-1, 1]) strokePath(ctx, [[x + sx * 220 * s, y], [x + sx * 220 * s, y - 380 * s]], { w: 12 * s, c: MAROON, seed: seed + sx });
  strokePath(ctx, [[x - 260 * s, y - 380 * s], [x, y - 470 * s], [x + 260 * s, y - 380 * s]], { w: 10 * s, c: MAROON, seed: seed + 3 });
  for (let i = 0; i <= 10; i++) { const u = i / 10, gx = lerp(x - 220 * s, x + 220 * s, u), gy = y - 370 * s + Math.sin(u * Math.PI) * 60 * s;
    ctx.fillStyle = i % 2 ? MARI : '#e8541d'; ctx.beginPath(); ctx.arc(gx, gy, 14 * s, 0, Math.PI * 2); ctx.fill(); }
  for (const sx of [-1, 1]) for (let j = 0; j < 6; j++) { ctx.fillStyle = j % 2 ? MARI : '#e8541d'; ctx.beginPath(); ctx.arc(x + sx * 190 * s, y - 340 * s + j * 40 * s, 11 * s, 0, Math.PI * 2); ctx.fill(); }
}
function tag(ctx, x, y, s, label, c = PINK, seed = 1) { // a price tag on a string
  strokePath(ctx, [[x, y - 60 * s], [x, y - 30 * s]], { w: 3 * s, c: CH, seed });
  fillPoly(ctx, [[x - 70 * s, y - 30 * s], [x + 70 * s, y - 30 * s], [x + 70 * s, y + 30 * s], [x - 70 * s, y + 30 * s]], c, seed + 1, 0.3);
  text(ctx, label, x, y + 12 * s, { size: 34 * s, c: '#ffffff' });
}
// a year of 12 month boxes, filled up to n
function months(ctx, t, x0, y0, n, t0, o = {}) {
  for (let i = 0; i < (o.boxes || 12); i++) { const cx = x0 + (i % 4) * 170, cy = y0 + Math.floor(i / 4) * 150;
    box(ctx, cx, cy, 140, 120, { lw: 5, seed: 200 + i, fill: '#ffffff', c: i >= 12 ? RED : CH });
    const f = clamp((lerp(0, n, ss(clamp((t - t0) / (o.dur || 1.6)))) - i)); if (f > 0) fillPoly(ctx, [[cx + 6, cy + 114], [cx + 6 + 128 * f, cy + 114], [cx + 6 + 128 * f, cy + 6], [cx + 6, cy + 6]], (i >= 12 ? RED : PINK) + '99', 220 + i, 0.2);
    text(ctx, ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC', '+', '+'][i], cx + 70, cy + 72, { size: 34, c: CH }); }
}

function s0(ctx, t) { // ₹41 lakh ki ek shaadi. Yaani har mehmaan pe, kareeb ₹13,600.
  mandap(ctx, 540, 900, 1, 1);
  man(ctx, t, 480, 880, 'happy', [[-20, 10], [60, -40]], 2, 0.75, { c: MAROON }); man(ctx, t, 600, 880, 'happy', [[-60, -40], [20, 10]], 3, 0.72, { c: PINK });
  stamp(ctx, '₹41 LAKH', 540, 300, S(0), t, { size: 130, c: MAROON, rot: 0 });
  const th = at(0, 'har'); for (let i = 0; i < 5; i++) { const k = clamp((t - th - i * 0.12) / 0.25); if (k <= 0) continue;
    const x = 180 + i * 180; man(ctx, t, x, 1330, 'neutral', [[-20, 10], [20, 10]], 10 + i, 0.55); scaleIn(ctx, k, x, 1050, () => tag(ctx, 0, 0, 0.95, '₹13,600', PINK, 20 + i)); }
}
function s1(ctx, t) { // WedMeGood ki is saal ki report: average Indian shaadi, ₹40.9 lakh. Mehmaan, kareeb 300.
  scaleIn(ctx, pop(t, S(1), 0.4), 540, 520, () => { doc(ctx, -300, -230, 600, 460, 31, 'WEDDING REPORT 2026');
    text(ctx, 'WedMeGood', 0, -90, { size: 44, c: DIM, weight: 'normal' }); const u = ss(clamp((t - at(1, 'average')) / 0.9));
    text(ctx, 'Average shaadi', 0, 0, { size: 46, c: CH }); text(ctx, '₹' + lerp(0, 40.9, u).toFixed(1) + ' lakh', 0, 100, { size: 92, c: MAROON }); });
  text(ctx, 'pichhle saal se 4% zyaada', 540, 830, { size: 42, c: DIM, weight: 'normal', alpha: ramp(t, at(1, 'average') + 1, 0.3) });
  const tm = at(1, 'mehmaan'); const n = Math.floor(lerp(0, 60, ss(clamp((t - tm) / 1.2)))); // 60 heads, each for 5 guests
  for (let i = 0; i < n; i++) { const x = 150 + (i % 12) * 70, y = 980 + Math.floor(i / 12) * 80; strokePath(ctx, circlePts(x, y, 22, 22, 14), { w: 4, c: [MAROON, PINK, BLUE, GRN][i % 4], seed: 300 + i }); strokePath(ctx, [[x - 26, y + 50], [x, y + 26], [x + 26, y + 50]], { w: 4, c: [MAROON, PINK, BLUE, GRN][i % 4], seed: 400 + i }); }
  text(ctx, '~300 mehmaan', 540, 1440, { size: 64, c: CH, alpha: ramp(t, tm + 0.8, 0.3) });
}
function s2(ctx, t) { // Ye ek parivaar ki, saadhe 11 mahine ki kamaai hai.
  w(ctx, 'EK SAAL KI KAMAAI', 540, 290, S(2), t, { size: 66, c: MAROON, dur: 0.4 });
  months(ctx, t, 205, 380, 11.5, S(2) + 0.2, { dur: 2.0 });
  stamp(ctx, '11.5 MAHINE', 540, 940, at(2, 'kamaai'), t, { size: 100, c: PINK, rot: 0 });
  man(ctx, t, 540, 1330, 'shock', [[-150, -165], [150, -165]], 41, 0.75); if (t > at(2, 'kamaai')) marks(ctx, 600, 1080, 1.2, 42);
}
function s3(ctx, t) { // Aur jinki saalaana kamaai ₹50 lakh se kam hai, unke liye, 12 mahine se bhi zyaada.
  w(ctx, 'KAMAAI ₹50 LAKH SE KAM?', 540, 290, S(3), t, { size: 62, c: MAROON, dur: 0.4 });
  months(ctx, t, 205, 380, 12.4, S(3) + 0.3, { boxes: 13, dur: 2.6 });
  stamp(ctx, '12.4 MAHINE', 540, 1110, at(3, 'zyaada') , t, { size: 96, c: RED, rot: 0 });
  text(ctx, '₹50 lakh+ kamaane walon ke liye: 8-9 mahine', 540, 1200, { size: 40, c: DIM, weight: 'normal', alpha: ramp(t, at(3, 'zyaada') + 0.5, 0.3) });
  man(ctx, t, 900, 1360, 'worried', [[-30, 20], [150, -160]], 43, 0.6); sweat(ctx, 950, 1130, 1.1, t);
}
function s4(ctx, t) { // 20% bachat karein, to itna jodne mein lagenge, kareeb 5 saal.
  scaleIn(ctx, pop(t, S(4), 0.4), 540, 330, () => { box(ctx, -330, -75, 660, 150, { lw: 6, seed: 51, fill: '#ffffff' }); text(ctx, 'Har mahine 20% bachat', 0, 20, { size: 56, c: GRN }); });
  // a jar fills while the years tick up
  const tj = at(4, 'jodne'), u = ss(clamp((t - tj) / 2.0));
  strokePath(ctx, [[400, 600], [400, 1180], [680, 1180], [680, 600]], { w: 8, c: CH, seed: 52 }); strokePath(ctx, [[380, 600], [700, 600]], { w: 10, c: CH, seed: 53 });
  if (u > 0) fillPoly(ctx, [[408, 1172], [672, 1172], [672, 1172 - 560 * u], [408, 1172 - 560 * u]], MARI + 'aa', 54, 0.3);
  for (let i = 0; i < Math.floor(u * 9); i++) coinStack(ctx, 450 + (i % 3) * 90, 1150 - Math.floor(i / 3) * 60, 3, 0.9, 55 + i);
  text(ctx, '₹41 LAKH', 540, 560, { size: 56, c: MAROON, alpha: u });
  const yr = Math.max(1, Math.ceil(u * 5)); if (u > 0) { text(ctx, 'SAAL', 860, 800, { size: 48, c: DIM }); text(ctx, String(yr), 860, 940, { size: 170, c: yr >= 5 ? RED : CH }); }
  stamp(ctx, '~5 SAAL', 860, 1110, at(4, 'kareeb') + 0.2, t, { size: 76, c: RED, rot: 0 });
  man(ctx, t, 210, 1330, 'neutral', [[-30, 20], [100, -60]], 57, 0.65);
}
function s5(ctx, t) { // Isliye 81% couples, apni bachat se kharch karte hain. 9%, bank loan lete hain.
  const tb = at(5, '81%'), u = ss(clamp((t - tb) / 1.0)); // pie: 81% savings
  ctx.save(); ctx.translate(380, 650); ctx.fillStyle = '#efe7da'; ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.fill();
  if (u > 0) { ctx.fillStyle = GRN + 'cc'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 250, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.81 * u); ctx.fill(); }
  const tl = at(5, '9%'), v = ss(clamp((t - tl) / 0.6)); if (v > 0) { ctx.fillStyle = RED + 'dd'; ctx.beginPath(); ctx.moveTo(0, 0); const a0 = -Math.PI / 2 + Math.PI * 2 * 0.81; ctx.arc(0, 0, 250, a0, a0 + Math.PI * 2 * 0.09 * v); ctx.fill(); }
  ctx.restore(); strokePath(ctx, circlePts(380, 650, 250, 250, 40), { w: 7, c: CH, seed: 61 });
  text(ctx, '81%', 330, 720, { size: 110, c: '#ffffff', alpha: u });
  scaleIn(ctx, pop(t, tb + 0.3, 0.35), 820, 560, () => { moneyBag(ctx, 0, 60, 1.6, 62); text(ctx, 'BACHAT', 0, 120, { size: 46, c: GRN }); });
  scaleIn(ctx, pop(t, tl, 0.35), 820, 900, () => { box(ctx, -130, -80, 260, 160, { lw: 6, seed: 63, fill: '#ffffff', c: RED }); text(ctx, 'BANK LOAN', 0, -15, { size: 40, c: RED }); text(ctx, '9%', 0, 55, { size: 70, c: CH }); });
  man(ctx, t, 540, 1360, 'smug', [[-30, 20], [-150, -160]], 64, 0.6);
}
function s6(ctx, t) { // Par trend badal raha hai: log mehmaan kam kar rahe hain, khaane aur venue pe nahi.
  w(ctx, 'TREND BADAL RAHA HAI', 540, 290, S(6), t, { size: 64, c: MAROON, dur: 0.4 });
  const tm = at(6, 'mehmaan'); const gone = ss(clamp((t - tm) / 1.0));
  for (let i = 0; i < 8; i++) { const x = 150 + i * 110, a = i >= 4 ? 1 - gone : 1; if (a <= 0.02) continue; ctx.save(); ctx.globalAlpha = a; man(ctx, t, x, 700, 'neutral', [[-20, 10], [20, 10]], 70 + i, 0.45); ctx.restore(); }
  text(ctx, 'MEHMAAN KAM', 540, 880, { size: 60, c: RED, alpha: ramp(t, tm + 0.3, 0.3) });
  const tk = at(6, 'khaane'); scaleIn(ctx, pop(t, tk, 0.35), 320, 1040, () => { // a thali
    strokePath(ctx, circlePts(0, 0, 130, 60, 30), { w: 7, c: CH, seed: 81 }); [[-60, -10, MARI], [0, -25, GRN], [60, -10, RED], [-25, 20, YEL], [35, 22, '#e8541d']].forEach(([x, y, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 26, 12, 0, 0, Math.PI * 2); ctx.fill(); });
    text(ctx, 'KHAANA: ZYAADA', 0, 130, { size: 52, c: GRN }); });
  const tv = at(6, 'venue'); scaleIn(ctx, pop(t, tv, 0.35), 770, 1040, () => { mandap(ctx, 0, 60, 0.4, 82); text(ctx, 'VENUE: ZYAADA', 0, 130, { size: 52, c: GRN }); });
}
function s7(ctx, t) { // Aapke hisaab se, shaadi pe kitna kharch sahi hai? Comment karo.
  w(ctx, 'SHAADI PE KITNA KHARCH SAHI?', 540, 300, S(7), t, { size: 56, c: MAROON, dur: 0.5 });
  const k = pop(t, at(7, 'kitna'), 0.4); scaleIn(ctx, k, 540, 680, () => { // a balance: rupee vs heart
    strokePath(ctx, [[0, 220], [0, -40]], { w: 10, c: CH, seed: 91 }); strokePath(ctx, [[-90, 230], [90, 230]], { w: 10, c: CH, seed: 93 }); const a = Math.sin(t * 2) * 0.12; ctx.save(); ctx.rotate(a);
    strokePath(ctx, [[-260, -40], [260, -40]], { w: 9, c: CH, seed: 92 }); text(ctx, '₹', -260, 60, { size: 120, c: MAROON });
    ctx.fillStyle = PINK; ctx.beginPath(); ctx.moveTo(260, 90); ctx.bezierCurveTo(180, 30, 210, -30, 260, 10); ctx.bezierCurveTo(310, -30, 340, 30, 260, 90); ctx.fill(); ctx.restore(); });
  const tc = at(7, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1110, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 120, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 121, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 860, 1380, 'smug', [[-150, -160], [20, 10]], 122, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
