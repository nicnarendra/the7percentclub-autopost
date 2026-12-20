// 7% Club week Short (31 Dec): the 1% risk rule and position sizing. "Scalper, do this one thing before a trade" is a proven
// hook in Hindi trading Shorts; own script and drawings, the sum is worked out on screen.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Risk and position size: education only. Numbers are an example.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark, moneyBag, coinStack } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
// a calculator with a display
function calc(ctx, x, y, s, disp, k = 1, seed = 1) { if (k <= 0) return; scaleIn(ctx, k, x, y, () => { ctx.scale(s, s);
  box(ctx, -130, -190, 260, 380, { fill: '#2f3b4a', c: SLATE, lw: 6, seed }); box(ctx, -105, -165, 210, 80, { fill: '#cfe3c9', c: SLATE, lw: 3, seed: seed + 1 });
  text(ctx, disp, 90, -112, { size: 40, c: '#1f3a1f', align: 'right' });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(ctx, -100 + c * 72, -60 + r * 62, 56, 46, { fill: r === 3 && c === 2 ? YEL : '#dfe6ee', c: SLATE, lw: 2, seed: seed + 10 + r * 3 + c }); }); }
// a capital "tank": a jar filled to frac
function jar(ctx, x, y, wd, h, frac, col, lab, seed = 1) { const f = clamp(frac); ctx.save(); ctx.fillStyle = col; ctx.globalAlpha *= 0.85; ctx.fillRect(x - wd / 2 + 8, y - h * f, wd - 16, h * f - 6); ctx.restore();
  strokePath(ctx, [[x - wd / 2, y - h - 20], [x - wd / 2, y], [x + wd / 2, y], [x + wd / 2, y - h - 20]], { w: 7, c: SLATE, seed }); if (lab) text(ctx, lab, x, y + 60, { size: 44, c: SLATE }); }

function s0(ctx, t) { // Agar aap scalper ho, ya koi bhi trader, to trade se pehle ye ek hisaab zaroor karo.
  const ts = at(0, 'scalper'); P.stopwatch(ctx, 230, 560, 110, (t * 0.7) % 1, 'SCALP', pop(t, ts, 0.35), 11);
  man(ctx, t, 560, 1450, t > at(0, 'hisaab') ? 'neutral' : 'grin', t > at(0, 'trade') ? [[110, -70], [80, -40]] : [[-20, -10], [20, 10]], 12, 0.8);
  box(ctx, 640, 900, 340, 230, { fill: '#ffffff', c: SLATE, lw: 6, seed: 13 }); C.draw(ctx, C.mk([100, 102, 101, 104, 103, 106, 105, 108], 14), { x0: 660, x1: 960, top: 920, bot: 1110, min: 98, max: 110 }, { N: 8, bodyW: 0.6, wickW: 3 });
  const th = at(0, 'hisaab'); if (t > th - 0.1) { calc(ctx, 830, 560, 0.85, '?', pop(t, th, 0.35), 15); stamp(ctx, 'PEHLE HISAAB', 540, 330, th, t, { size: 96, c: NAVY }); }
  else w(ctx, 'TRADE SE PEHLE', 540, 330, S(0), t, { size: 90, c: NAVY });
}
function s1(ctx, t) { // Is trade mein, galat hone par, main kitna khoonga?
  const B = { x0: 120, x1: 960, top: 520, bot: 1150, min: 94, max: 108 }; const cs = C.mk([100, 101, 103, 102, 104, 105, 104, 103, 101, 99, 97, 96], 21);
  const n = 1 + Math.floor(clamp((t - S(1)) / Math.max(1, E(1) - S(1) - 0.6)) * 12); C.draw(ctx, cs, B, { n, N: 12, bodyW: 0.6, wickW: 4 });
  const tg = at(1, 'galat'); if (t > tg) { label(ctx, 'GALAT', 820, 480, RED, { size: 60, alpha: ramp(t, tg, 0.3) }); man(ctx, t, 860, 1460, 'worried', [[-60, -150], [60, -150]], 22, 0.6); }
  w(ctx, 'KITNA KHOONGA?', 540, 330, at(1, 'kitna'), t, { size: 96, c: RED });
}
function s2(ctx, t) { // Bade trader ek niyam maante hain. Ek trade mein, poori poonji ka 1 percent se zyaada nuksaan nahi.
  w(ctx, 'NIYAM', 540, 320, S(2), t, { size: 110, c: NAVY });
  // 100 squares = the capital; one turns red
  const tp = at(2, 'poonji'), t1 = at(2, '1'); for (let i = 0; i < 100; i++) { const k = ramp(t, tp - 0.3 + i * 0.008, 0.2); if (k <= 0) continue; const x = 190 + (i % 10) * 72, y = 520 + Math.floor(i / 10) * 72;
    ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = (i === 99 && t > t1) ? RED : '#cde8d6'; ctx.fillRect(x, y, 60, 60); ctx.restore(); }
  label(ctx, 'POONJI = 100', 540, 1300, GRN, { size: 52, alpha: ramp(t, tp, 0.3) });
  if (t > t1) stamp(ctx, 'MAX 1%', 540, 1400, t1, t, { size: 100, c: RED, why: 'turn' });
}
function s3(ctx, t) { // Maan lo poonji hai 1 lakh. To ek trade ka nuksaan, zyaada se zyaada ₹1,000.
  const tl = at(3, '1'); P.pill(ctx, 'POONJI ₹1,00,000', 540, 360, GRN, pop(t, tl, 0.35), 64);
  for (let i = 0; i < 5; i++) coinStack(ctx, 260 + i * 140, 980, Math.floor(8 * ramp(t, tl + i * 0.1, 0.4)), 1.4, 31 + i);
  const tm = at(3, '₹1,000'); if (t > tm - 0.1) { const k = ramp(t, tm, 0.6); coinStack(ctx, lerp(820, 540, k), lerp(980, 1240, k), 2, 1.4, 40); P.pill(ctx, 'MAX NUKSAAN ₹1,000', 540, 1380, RED, pop(t, tm, 0.35), 58); H.hit('coin', tm + 0.05, 0.4); }
}
function s4(ctx, t) { // Ab share hai ₹500 ka, aur stop loss ₹490 par. Yaani ek share par, ₹10 ka risk.
  const B = { x0: 120, x1: 760, top: 480, bot: 1260, min: 484, max: 512 }; const cs = C.mk([496, 499, 497, 501, 500, 503, 500], 41);
  C.draw(ctx, cs, B, { n: 7, N: 8, bodyW: 0.6, wickW: 4 });
  const te = at(4, '₹500'), tsl = at(4, '₹490'), tr = at(4, '₹10');
  if (t > te - 0.1) { C.level(ctx, C.Y(500, B), 120, 900, { c: BLUE, w: 6, prog: ramp(t, te, 0.5) }); P.pill(ctx, 'ENTRY ₹500', 900, C.Y(500, B), BLUE, pop(t, te, 0.3), 44); }
  if (t > tsl - 0.1) { C.level(ctx, C.Y(490, B), 120, 900, { c: RED, w: 6, dash: [18, 12], prog: ramp(t, tsl, 0.5) }); P.pill(ctx, 'SL ₹490', 900, C.Y(490, B), RED, pop(t, tsl, 0.3), 44); }
  if (t > tr - 0.1) { P.band(ctx, 120, 760, C.Y(500, B), C.Y(490, B), RED, 0.18, ramp(t, tr, 0.4)); stamp(ctx, '₹10 RISK / SHARE', 540, 1380, tr, t, { size: 76, c: RED }); }
}
function s5(ctx, t) { // To kitne share? 1,000 bhaag 10. Yaani 100 share. Isse zyaada nahi.
  w(ctx, 'KITNE SHARE?', 540, 320, S(5), t, { size: 100, c: NAVY });
  const td = at(5, '1,000'), ty = at(5, '100'); const disp = t > ty ? '100' : t > td ? '1000÷10' : '';
  calc(ctx, 300, 820, 1.2, disp, pop(t, S(5) + 0.2, 0.35), 51);
  if (t > td - 0.1) { label(ctx, '₹1,000', 800, 640, RED, { size: 64, alpha: ramp(t, td, 0.3) }); label(ctx, '÷ ₹10', 800, 740, SLATE, { size: 64, alpha: ramp(t, td + 0.4, 0.3) }); }
  if (t > ty - 0.1) { stamp(ctx, '= 100 SHARE', 780, 900, ty, t, { size: 84, c: GRN, why: 'turn' }); }
  if (t > at(5, 'isse') - 0.1) { P.pill(ctx, 'ISSE ZYAADA NAHI', 540, 1300, RED, pop(t, at(5, 'isse'), 0.3), 56); }
}
function s6(ctx, t) { // Stop loss door hai, to share kam. Stop loss paas hai, to share zyaada. Risk hamesha wahi ₹1,000.
  const td = at(6, 'door'), tp = at(6, 'paas'), tw = at(6, 'risk');
  const side = (x, gap, qty, k, seed) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k;
    box(ctx, x - 210, 470, 420, 640, { fill: '#ffffff', c: '#c9d2dc', lw: 4, seed });
    strokePath(ctx, [[x - 170, 620], [x + 170, 620]], { w: 6, c: BLUE, seed: seed + 1 }); strokePath(ctx, [[x - 170, 620 + gap], [x + 170, 620 + gap]], { w: 6, c: RED, seed: seed + 2, dash: [16, 10] });
    P.arrow(ctx, x, 630, x, 610 + gap, SLATE, 1, 5, seed + 3); text(ctx, 'SL', x + 150, 600 + gap, { size: 36, c: RED });
    const n = Math.round(qty / 10); for (let i = 0; i < n; i++) box(ctx, x - 170 + (i % 8) * 44, 980 - Math.floor(i / 8) * 40, 36, 30, { fill: '#cde8d6', c: GRN, lw: 2, seed: seed + 10 + i });
    text(ctx, qty + ' SHARE', x, 1060, { size: 44, c: GRN }); ctx.restore(); };
  side(290, 300, 50, ramp(t, td - 0.2, 0.4), 61); label(ctx, 'DOOR SL', 290, 430, SLATE, { size: 50, alpha: ramp(t, td, 0.3) });
  side(790, 80, 200, ramp(t, tp - 0.2, 0.4), 81); label(ctx, 'PAAS SL', 790, 430, SLATE, { size: 50, alpha: ramp(t, tp, 0.3) });
  if (t > tw - 0.1) { P.pill(ctx, 'RISK ₹1,000', 290, 1200, RED, pop(t, tw, 0.3), 46); P.pill(ctx, 'RISK ₹1,000', 790, 1200, RED, pop(t, tw + 0.1, 0.3), 46); stamp(ctx, 'HAMESHA WAHI', 540, 1340, at(6, 'hamesha'), t, { size: 80, c: NAVY }); }
}
// equity after n straight losses
const left = (r, n) => Math.pow(1 - r, n);
function s7(ctx, t) { // Faayda dekho. Lagaataar 10 trade bhi galat ho jaayein, to poonji ka lagbhag 90 percent bacha rehta hai.
  w(ctx, '10 GALAT TRADE', 540, 320, S(7), t, { size: 90, c: NAVY });
  const tl = at(7, 'lagaataar'), n = clamp((t - tl) / Math.max(1.2, at(7, 'poonji') - tl)) * 10;
  for (let i = 0; i < 10; i++) if (i < n) crossMark(ctx, 150 + i * 86, 470, 1, 2.2, 71 + i);
  jar(ctx, 540, 1250, 300, 600, left(0.01, n), GRN, '1% RISK', 79);
  const tb = at(7, '90'); if (t > tb - 0.1) stamp(ctx, '~90% BACHA', 540, 1400, tb, t, { size: 86, c: GRN, why: 'turn' }); else label(ctx, Math.round(left(0.01, n) * 100) + '%', 540, 900, SLATE, { size: 70 });
}
function s8(ctx, t) { // Aur jo 10 percent lagaakar trade karta hai? 10 galat trade ke baad, lagbhag do tihaai paisa gaayab.
  jar(ctx, 300, 1180, 260, 560, left(0.01, 10), GRN, '1% RISK', 81);
  const tt = at(8, '10'), tg = at(8, 'galat'), n = clamp((t - tg) / Math.max(1, at(8, 'gaayab') - tg)) * 10;
  if (t > tt - 0.2) { jar(ctx, 780, 1180, 260, 560, left(0.1, n), RED, '10% RISK', 82); label(ctx, Math.round(left(0.1, n) * 100) + '%', 780, 520, RED, { size: 64 }); }
  label(ctx, '90%', 300, 520, GRN, { size: 64 });
  const tq = at(8, 'gaayab'); if (t > tq - 0.1) { stamp(ctx, '2/3 GAAYAB', 540, 330, tq, t, { size: 100, c: RED, sfx: 'error' }); man(ctx, t, 1000, 1460, 'cry', [[-40, -150], [40, -150]], 83, 0.5); }
  else w(ctx, '10% WAALA?', 540, 330, S(8), t, { size: 100, c: NAVY });
}
function s9(ctx, t) { // Yaad rakho. Bazaar mein tike rahoge, tabhi jeetoge.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 320, S(9), t, { size: 96, c: NAVY });
  // a figure standing firm on a rock while waves pass
  const tt = at(9, 'tike'); fillPoly(ctx, [[300, 1300], [420, 1120], [660, 1110], [780, 1300]], '#9aa9b8', 91, 0.4);
  for (let i = 0; i < 3; i++) { const x = ((t * 180 + i * 360) % 1300) - 100; strokePath(ctx, [[x - 120, 1330], [x - 60, 1290], [x, 1330], [x + 60, 1290], [x + 120, 1330]], { w: 8, c: BLUE, seed: 92 + i }); }
  man(ctx, t, 540, 1110, t > at(9, 'jeetoge') ? 'grin' : 'smug', t > at(9, 'jeetoge') ? [[-120, -170], [120, -170]] : [[-40, -10], [40, 10]], 95, 0.8);
  if (t > tt - 0.1) P.pill(ctx, 'TIKE RAHO', 540, 620, GRN, pop(t, tt, 0.3), 70);
  if (t > at(9, 'jeetoge') - 0.1) stamp(ctx, 'TABHI JEETOGE', 540, 1420, at(9, 'jeetoge'), t, { size: 84, c: GRN });
}
function s10(ctx, t) { // Aap ek trade mein kitna risk lete ho? Comment karo.
  w(ctx, 'AAPKA RISK?', 540, 330, S(10), t, { size: 100, c: NAVY });
  [['1%', GRN], ['2%', BLUE], ['5%+', RED]].forEach(([s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(10) + 0.3 + i * 0.15, 0.3), 60));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
