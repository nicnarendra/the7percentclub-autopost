// 7% Club Short (12 Jan 2027): expectancy (Van Tharp, "Trade Your Way to Financial Freedom"): 40% win rate, still profitable. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Idea: Van K. Tharp, Trade Your Way to Financial Freedom. Example numbers. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble, fillPoly, coinStack, moneyBag, sweat, marks, doc } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;
const P = props(R); const J = jk(R, H);
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
const WINS = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0]; // 4 wins, 6 losses
// a trade card: win (green, +amount) or loss (red, -amount)
function tcard(ctx, x, y, win, k, amt, seed, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s);
  box(ctx, -60, -80, 120, 160, { fill: win ? '#dff3e6' : '#fbe3df', c: win ? GRN : RED, lw: 5, seed });
  if (win) checkMark(ctx, 0, -20, 1, 1.5, seed + 1); else crossMark(ctx, 0, -20, 1, 1.4, seed + 1);
  if (amt) text(ctx, amt, 0, 50, { size: 30, c: win ? GRN : RED }); ctx.restore(); }
function counter(ctx, s, x, y, col, k = 1) { if (k <= 0) return; box(ctx, x - 230, y - 70, 460, 120, { fill: '#fff', c: col, lw: 7, seed: 880 }); text(ctx, s, x, y + 20, { size: 70, c: col }); }
function bucket(ctx, x, y, col, lab, seed) { fillPoly(ctx, [[x - 130, y - 140], [x + 130, y - 140], [x + 100, y + 60], [x - 100, y + 60]], col === GRN ? '#dff3e6' : '#fbe3df', seed, 0.3);
  strokePath(ctx, [[x - 130, y - 140], [x - 100, y + 60], [x + 100, y + 60], [x + 130, y - 140]], { w: 6, c: col, seed: seed + 1 }); text(ctx, lab, x, y + 20, { size: 40, c: col }); }
// balance scale tilted by tilt (-1 left down .. 1 right down)
function scale(ctx, x, y, tilt, L, Rr, seed) { const a = -tilt * 0.25; strokePath(ctx, [[x, y], [x, y + 420]], { w: 10, c: SLATE, seed }); strokePath(ctx, [[x - 120, y + 420], [x + 120, y + 420]], { w: 10, c: SLATE, seed: seed + 1 });
  const lx = x - Math.cos(a) * 320, ly = y + Math.sin(-a) * 320 * -1, rx = x + Math.cos(a) * 320, ry = y - Math.sin(-a) * 320 * -1;
  const yl = y - Math.sin(a) * 320 * -1, yr = y + Math.sin(a) * 320 * -1;
  strokePath(ctx, [[x - Math.cos(a) * 320, y + Math.sin(a) * 320], [x + Math.cos(a) * 320, y - Math.sin(a) * 320]], { w: 9, c: SLATE, seed: seed + 2 });
  [[x - Math.cos(a) * 320, y + Math.sin(a) * 320, L], [x + Math.cos(a) * 320, y - Math.sin(a) * 320, Rr]].forEach(([px, py, f], i) => {
    strokePath(ctx, [[px, py], [px - 90, py + 160]], { w: 4, c: SLATE, seed: seed + 3 + i }); strokePath(ctx, [[px, py], [px + 90, py + 160]], { w: 4, c: SLATE, seed: seed + 5 + i });
    strokePath(ctx, [[px - 110, py + 160], [px + 110, py + 160]], { w: 8, c: SLATE, seed: seed + 7 + i }); if (f) f(px, py + 150); }); }

function s0(ctx, t) { // 10 mein se 6 trade haarkar bhi, koi trader munaafe mein kaise hai?
  const th = at(0, 'haarkar'), tm = at(0, 'munaafe');
  WINS.forEach((wn, i) => tcard(ctx, 150 + (i % 5) * 195, 700 + Math.floor(i / 5) * 210, wn, pop(t, S(0) + 0.1 + i * 0.12, 0.25), '', 11 + i, 0.9));
  if (t > th) text(ctx, '6 HAAR', 300, 1060, { size: 54, c: RED, alpha: ramp(t, th, 0.3) });
  if (t > tm - 0.2) { man(ctx, t, 760, 1460, 'grin', [[-30, -20], [70, 40]], 21, 0.55); moneyBag(ctx, 880, 1400, 1.2, 22); text(ctx, '?', 700, 1180, { size: 110, c: YEL, alpha: ramp(t, tm, 0.3) }); H.hit('coin', tm, 0.3); }
  w(ctx, '60% HAAR, PHIR BHI PROFIT?', 540, 330, S(0), t, { size: 70, c: NAVY });
}
function s1(ctx, t) { // Iska jawaab ek kitaab mein hai. Van Tharp ki, Trade Your Way to Financial Freedom.
  const tv = at(1, 'van'), tt = at(1, 'trade');
  const k = pop(t, S(1) + 0.2, 0.4); scaleIn(ctx, k, 620, 930, () => book(ctx, 0, 0, 1.15, 31, ['TRADE YOUR', 'WAY TO', 'FINANCIAL', 'FREEDOM'], 'VAN K. THARP', '#2f4f7a'));
  if (t > tt) { ctx.save(); ctx.globalAlpha = 0.25 + wob(t, 4, 0.1); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(620, 930, 320, 0, 7); ctx.fill(); ctx.restore(); }
  J.pointer(ctx, t, 220, 1460, 0.55, CH, 480, 900, 'neutral', 32);
  label(ctx, 'VAN THARP', 620, 1260, NAVY, { size: 50, alpha: ramp(t, tv, 0.3) });
  w(ctx, 'JAWAAB, EK KITAAB', 540, 330, S(1), t, { size: 96, c: NAVY });
}
function s2(ctx, t) { // Tharp kehte hain, jeet ka percent mat dekho. Dekho, expectancy.
  const tm = at(2, 'mat'), te = at(2, 'expectancy');
  P.pill(ctx, 'WIN %', 300, 760, DIM, pop(t, S(2) + 0.3, 0.3), 70); if (t > tm) crossMark(ctx, 300, 760, clamp((t - tm) / 0.35), 3.2, 41);
  if (t > te - 0.1) { P.pill(ctx, 'EXPECTANCY', 700, 980, GRN, pop(t, te, 0.35), 70); H.hit('pop', te, 0.35);
    const gx = 700 + wob(t, 2, 40); strokePath(ctx, R.circlePts(gx, 980, 110, 110, 40), { w: 12, c: SLATE, seed: 42, close: true }); strokePath(ctx, [[gx + 80, 1060], [gx + 190, 1170]], { w: 18, c: SLATE, seed: 43 }); }
  man(ctx, t, 300, 1460, 'smug', [[-20, -10], [100, 140]], 44, 0.55);
  w(ctx, 'EXPECTANCY DEKHO', 540, 330, S(2), t, { size: 96, c: GRN });
}
function s3(ctx, t) { // Pehle apna risk tay karo. Maan lo, har trade mein ₹500. Ise kehte hain, 1R.
  const t5 = at(3, '₹500'), tr = at(3, '1r');
  box(ctx, 600, 820, 340, 300, { fill: '#e7eef7', c: BLUE, lw: 7, seed: 51 }); text(ctx, 'RISK', 770, 900, { size: 50, c: BLUE });
  const k = ramp(t, t5 - 0.2, 0.9); const nx = lerp(300, 770, k), ny = lerp(1200, 1000, k) - Math.sin(k * 3.14) * 120;
  box(ctx, nx - 110, ny - 50, 220, 100, { fill: '#cfe8c9', c: GRN, lw: 5, seed: 52 }); text(ctx, '₹500', nx, ny + 18, { size: 50, c: GRN });
  man(ctx, t, 260, 1460, 'neutral', [[-20, -10], [lerp(120, 60, k), lerp(100, 40, k)]], 53, 0.6);
  stamp(ctx, '= 1R', 770, 1250, tr, t, { size: 110, c: BLUE });
  w(ctx, 'PEHLE RISK TAY', 540, 330, S(3), t, { size: 104, c: BLUE });
}
function s4(ctx, t) { // Ab 10 trade. 6 mein haar, har baar ₹500 gaye. Kul ₹3,000.
  const t6 = at(4, '6'), tk = at(4, 'kul');
  bucket(ctx, 540, 1220, RED, '', 61);
  for (let i = 0; i < 6; i++) { const k = ramp(t, t6 + i * 0.22, 0.5); const x = lerp(120 + i * 165, 540 + (i - 2.5) * 30, k), y = lerp(720, 1140 - (i % 2) * 20, k); tcard(ctx, x, y, 0, 1, '-₹500', 62 + i, lerp(0.9, 0.55, k)); if (k > 0.95) H.hit('drop', t6 + i * 0.22 + 0.5, 0.2); }
  counter(ctx, '-₹' + (Math.round(clamp((t - t6) / Math.max(1, tk - t6)) * 6) * 500).toLocaleString('en-IN'), 540, 1440 - 60, RED, ramp(t, t6, 0.3));
  w(ctx, '6 HAAR', 540, 330, S(4), t, { size: 120, c: RED });
}
function s5(ctx, t) { // 4 mein jeet, aur har jeet, risk ki doguni. Yaani ₹1,000. Kul ₹4,000.
  const td = at(5, 'doguni'), tk = at(5, 'kul');
  bucket(ctx, 540, 1220, GRN, '', 71);
  if (t < td + 0.6) { tcard(ctx, 360, 760, 0, 1, '1R', 72, 0.9); text(ctx, '×2', 540, 790, { size: 80, c: GRN, alpha: ramp(t, td, 0.3) }); tcard(ctx, 720, 760, 1, pop(t, td, 0.3), '2R', 73, 1.1); }
  else for (let i = 0; i < 4; i++) { const k = ramp(t, td + 0.6 + i * 0.25, 0.5); tcard(ctx, lerp(200 + i * 230, 540 + (i - 1.5) * 40, k), lerp(760, 1140, k), 1, 1, '+₹1,000', 74 + i, lerp(0.9, 0.55, k)); if (k > 0.95) H.hit('coin', td + 1.1 + i * 0.25, 0.25); }
  counter(ctx, '+₹' + (Math.round(clamp((t - td - 0.6) / Math.max(1, tk - td)) * 4) * 1000).toLocaleString('en-IN'), 540, 1380, GRN, ramp(t, td + 0.5, 0.3));
  w(ctx, '4 JEET, DOGUNI', 540, 330, S(5), t, { size: 104, c: GRN });
}
function s6(ctx, t) { // Hisaab saaf hai. 40% jeet, phir bhi ₹1,000 ka munaafa.
  const t4 = at(6, '40%'), tm = at(6, 'munaafa');
  const tl = lerp(0, -1, ramp(t, S(6) + 0.3, 0.9));
  scale(ctx, 540, 700, tl, (x, y) => { box(ctx, x - 90, y - 90, 180, 90, { fill: '#dff3e6', c: GRN, lw: 5, seed: 81 }); text(ctx, '₹4,000', x, y - 32, { size: 40, c: GRN }); },
    (x, y) => { box(ctx, x - 80, y - 70, 160, 70, { fill: '#fbe3df', c: RED, lw: 5, seed: 82 }); text(ctx, '₹3,000', x, y - 22, { size: 36, c: RED }); }, 83);
  P.pill(ctx, '40% JEET', 540, 560, DIM, pop(t, t4, 0.3), 54);
  if (t > tm - 0.1) { stamp(ctx, '+₹1,000', 540, 1270, tm, t, { size: 110, c: GRN }); }
  w(ctx, 'HISAAB SAAF', 540, 330, S(6), t, { size: 110, c: NAVY });
}
function s7(ctx, t) { // Yaani har trade par ausatan, 0.2R ki kamaai.
  const ta = at(7, 'ausatan'), tr = at(7, '0.2r');
  text(ctx, '₹1,000 ÷ 10', 540, 760, { size: 90, c: SLATE, alpha: ramp(t, S(7) + 0.2, 0.3) });
  text(ctx, '= ₹100 / TRADE', 540, 900, { size: 80, c: GRN, alpha: ramp(t, ta, 0.3) });
  for (let i = 0; i < 10; i++) { const k = ramp(t, ta + i * 0.12, 0.35); if (k > 0) coinStack(ctx, 150 + i * 87, lerp(1000, 1130, k), 1, 0.9, 91 + i); }
  stamp(ctx, '= 0.2R', 540, 1300, tr, t, { size: 120, c: BLUE });
  J.runner(ctx, t, 110, 1470, 0.4, CH, 'grin', 102, 0);
  w(ctx, 'HAR TRADE PAR', 540, 330, S(7), t, { size: 104, c: NAVY });
}
function s8(ctx, t) { // Ulta bhi hota hai. 70% jeet, par chhoti jeet aur bade loss, to khaata khaali.
  const t7 = at(8, '70%'), tb = at(8, 'bade'), tk = at(8, 'khaali');
  const tl = lerp(0, 1, ramp(t, tb, 0.9));
  scale(ctx, 540, 700, tl, (x, y) => { for (let i = 0; i < 7; i++) coinStack(ctx, x - 75 + (i % 4) * 50, y - 10 - Math.floor(i / 4) * 26, 1, 0.55, 111 + i); },
    (x, y) => { if (t > tb - 0.2) for (let i = 0; i < 3; i++) { fillPoly(ctx, [[x - 90 + i * 60, y], [x - 80 + i * 60, y - 90], [x - 20 + i * 60, y - 100], [x + 10 + i * 60, y]], '#8b5e5a', 118 + i, 0.6); } }, 121);
  P.pill(ctx, '70% JEET', 540, 560, GRN, pop(t, t7, 0.3), 54);
  if (t > tk - 0.1) { man(ctx, t, 820, 1470, 'cry', [[-60, -30], [60, 30]], 122, 0.5); box(ctx, 160, 1320, 220, 140, { fill: '#a78159', c: SLATE, lw: 5, seed: 123 }); text(ctx, '₹0', 270, 1410, { size: 60, c: RED }); H.hit('error', tk, 0.35); }
  w(ctx, 'ULTA BHI HOTA HAI', 540, 330, S(8), t, { size: 96, c: RED });
}
function s9(ctx, t) { // Isliye apne pichhle 20 trade likho. Aur expectancy nikaalo.
  const tl = at(9, 'likho'), tn = at(9, 'nikaalo');
  box(ctx, 380, 560, 560, 780, { fill: '#fff8de', c: SLATE, lw: 6, seed: 131 }); text(ctx, 'TRADE DIARY', 660, 630, { size: 46, c: NAVY });
  const n = Math.floor(clamp((t - tl + 0.4) / 1.6) * 20);
  for (let i = 0; i < n; i++) { const y = 680 + i * 30; text(ctx, String(i + 1), 430, y + 10, { size: 22, c: DIM, weight: 'normal' }); strokePath(ctx, [[470, y], [470 + 120 + (i * 37) % 180, y]], { w: 5, c: WINS[i % 10] ? GRN : RED, seed: 132 + i }); }
  man(ctx, t, 200, 1460, 'neutral', [[-20, -10], [130 + wob(t, 14, 10), 60]], 160, 0.6, { lean: 10 });
  if (t > tn) { box(ctx, 100, 900, 220, 300, { fill: '#2a3242', c: SLATE, lw: 5, seed: 161 }); box(ctx, 120, 920, 180, 70, { fill: '#cfe8c9', c: SLATE, lw: 3, seed: 162 }); text(ctx, '+0.2R', 210, 972, { size: 40, c: GRN }); H.hit('click', tn, 0.3); }
  w(ctx, 'PICHHLE 20 TRADE', 540, 330, S(9), t, { size: 96, c: NAVY });
}
function s10(ctx, t) { // Yaad rakho. Kitni baar jeete, ye nahi. Jeet aur haar ka size, ye gino.
  const tn = at(10, 'nahi'), ts = at(10, 'size');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  text(ctx, 'KITNI BAAR', 290, 700, { size: 54, c: DIM }); for (let i = 0; i < 7; i++) tcard(ctx, 170 + (i % 4) * 80, 840 + Math.floor(i / 4) * 120, 1, pop(t, S(10) + 0.3 + i * 0.06, 0.25), '', 171 + i, 0.5);
  if (t > tn) crossMark(ctx, 290, 900, clamp((t - tn) / 0.35), 3, 180);
  if (t > ts - 0.1) { text(ctx, 'KITNA BADA', 790, 700, { size: 54, c: GRN }); const k = ramp(t, ts, 0.6); box(ctx, 640, 1150 - 380 * k, 130, 380 * k, { fill: GRN, c: SLATE, lw: 5, seed: 181 }); box(ctx, 800, 1150 - 160 * k, 130, 160 * k, { fill: RED, c: SLATE, lw: 5, seed: 182 }); checkMark(ctx, 790, 1240, clamp((t - ts - 0.5) / 0.3), 2.5, 183); }
  man(ctx, t, 540, 1480, 'smug', [[-20, -10], [90, 130]], 184, 0.5);
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aapki win rate kitni hai? Comment karo.
  w(ctx, 'AAPKI WIN RATE?', 540, 330, S(11), t, { size: 100, c: NAVY });
  WINS.forEach((wn, i) => tcard(ctx, 150 + (i % 5) * 195, 700 + Math.floor(i / 5) * 210, wn, pop(t, S(11) + 0.1 + i * 0.05, 0.25), '', 191 + i, 0.6));
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
