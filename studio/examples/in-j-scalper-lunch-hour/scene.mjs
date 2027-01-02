// 7% Club Short (15 Jan 2027): scalpers and the slow midday hours (12 to 2 PM IST). Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Intraday volume pattern and costs: general idea, illustrative chart. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, fillPoly, coinStack, moneyBag, sweat } = R;
const { w, stamp, scaleIn, man, label, monitor, book, cta } = H;
const P = props(R); const J = jk(R, H);
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
// volume bars across the day: 9:15 .. 3:30 in 13 half-hour slots, a U shape
const VOL = [1, 0.8, 0.6, 0.45, 0.35, 0.22, 0.18, 0.2, 0.24, 0.35, 0.5, 0.75, 0.95];
const HRS = ['9:15', '', '10:15', '', '11:15', '', '12:15', '', '1:15', '', '2:15', '', '3:15'];
function vbars(ctx, n, o = {}) { const { x0 = 100, x1 = 980, bot = 1250, h = 520, hi = null } = o; const bw = (x1 - x0) / VOL.length;
  for (let i = 0; i < Math.min(n, VOL.length); i++) { const k = clamp(n - i), on = hi && hi(i); box(ctx, x0 + i * bw + 8, bot - VOL[i] * h * k, bw - 16, VOL[i] * h * k, { fill: on ? '#f6c9c2' : '#d7ebf7', c: on ? RED : BLUE, lw: 4, seed: 100 + i }); if (HRS[i]) text(ctx, HRS[i], x0 + (i + 0.5) * bw, bot + 44, { size: 28, c: SLATE }); } }
function sun(ctx, t, x, y, r, sleepy = false, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 0.4; strokePath(ctx, [[Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2], [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5]], { w: 7, c: YEL, seed: 30 + i }); }
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  if (sleepy) { strokePath(ctx, [[-r * .45, -r * .1], [-r * .15, -r * .05]], { w: 6, c: SLATE, seed: 41 }); strokePath(ctx, [[r * .15, -r * .05], [r * .45, -r * .1]], { w: 6, c: SLATE, seed: 42 }); text(ctx, 'z', r * 1.1, -r * .9 - wob(t, 2, 10), { size: 50, c: SLATE }); text(ctx, 'z', r * 1.5, -r * 1.4 - wob(t, 2, 10), { size: 38, c: SLATE }); }
  else { ctx.fillStyle = SLATE; ctx.beginPath(); ctx.arc(-r * .3, -r * .1, 7, 0, 7); ctx.arc(r * .3, -r * .1, 7, 0, 7); ctx.fill(); strokePath(ctx, [[-r * .3, r * .25], [0, r * .4], [r * .3, r * .25]], { w: 6, c: SLATE, seed: 43 }); }
  ctx.restore(); }
// a narrow range chart with an optional fake breakout spike
const RB = { x0: 90, x1: 990, top: 620, bot: 1250, min: 96, max: 106 };
function rangeLine(ctx, t, prog, fake = 0, col = CH) { const pts = []; const N = 40; for (let i = 0; i <= N; i++) { const f = i / N; let p = 100.5 + Math.sin(i * 1.7) * 0.9 + (rnd(i) - 0.5) * 0.6; if (fake && i >= 22 && i <= 27) p = 101.2 + (1 - Math.abs(i - 24.5) / 2.5) * 2.6 * fake; pts.push([RB.x0 + f * (RB.x1 - RB.x0), C.Y(p, RB)]); }
  strokePath(ctx, pts, { w: 8, c: col, seed: 51, prog }); return pts; }
function snail(ctx, t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.ellipse(0, 0, 110, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d99a00'; ctx.beginPath(); ctx.arc(-10, -50, 60, 0, 7); ctx.fill(); strokePath(ctx, R.circlePts(-10, -50, 35, 35, 20), { w: 6, c: SLATE, seed: 61 });
  strokePath(ctx, [[90, -10], [110, -60]], { w: 5, c: SLATE, seed: 62 }); strokePath(ctx, [[80, -10], [90, -64]], { w: 5, c: SLATE, seed: 63 }); ctx.restore(); }

function s0(ctx, t) { // Scalper ho? To dopahar 12 se 2 baje ke beech, ye galti mat karna.
  const t12 = at(0, '12'), tg = at(0, 'galti');
  monitor(ctx, 700, 1000, 420, 300, 11, (px, py, pw, ph) => { strokePath(ctx, [...Array(14)].map((_, i) => [px + 20 + i * (pw - 40) / 13, py + ph / 2 + Math.sin(i * 1.9 + t * 3) * 50]), { w: 6, c: GRN, seed: 12 }); });
  man(ctx, t, 330, 1470, 'grin', [[90, 40 + wob(t, 14, 18)], [110, 60 - wob(t, 14, 18)]], 13, 0.55, { lean: 6 });
  if (t > t12) { P.clock(ctx, 250, 760, 120, 12, lerp(0, 120, ramp(t, t12, 1.2)) % 60, pop(t, t12, 0.3), 14); label(ctx, '12 - 2', 250, 940, RED, { size: 50 }); }
  if (t > tg) { scaleIn(ctx, pop(t, tg, 0.35), 540, 600, () => { fillPoly(ctx, [[0, -90], [95, 70], [-95, 70]], '#ffd34d'); text(ctx, '!', 0, 50, { size: 110, c: CH }); }); H.hit('error', tg, 0.35); }
  w(ctx, 'SCALPER HO?', 540, 330, S(0), t, { size: 120, c: NAVY });
}
function s1(ctx, t) { // Subah ka market, tez chalta hai. Khabrein, gap, aur bhaari volume.
  const tk = at(1, 'khabrein'), tg = at(1, 'gap'), tv = at(1, 'volume');
  sun(ctx, t, 160, 620, 60);
  J.runner(ctx, t, lerp(120, 360, ramp(t, S(1), 1.6)), 1470, 0.45, GRN, 'grin', 15, 14);
  if (t > tk) P.paper(ctx, 760, 780, 340, 300, ['NEWS!'], pop(t, tk, 0.3), 16, 0.06);
  if (t > tg) { box(ctx, 560, 1020, 60, 200, { fill: GRN, c: GRN, lw: 3, seed: 17 }); box(ctx, 700, 900, 60, 110, { fill: GRN, c: GRN, lw: 3, seed: 18 }); P.band(ctx, 560, 820, 1020, 1010, YEL, 0.5); label(ctx, 'GAP', 760, 1070, YEL, { size: 44, alpha: ramp(t, tg, 0.3) }); }
  if (t > tv) { vbars(ctx, 3 * ramp(t, tv, 0.6), { x0: 480, x1: 880, bot: 1400, h: 160 }); }
  w(ctx, 'SUBAH TEZ', 540, 330, S(1), t, { size: 120, c: GRN });
}
function s2(ctx, t) { // Aakhri ghante mein phir, bade khilaadi position banaate aur kaatte hain.
  const tb = at(2, 'bade'), tn = at(2, 'banaate'), tk = at(2, 'kaatte');
  P.clock(ctx, 800, 700, 120, 2, 30 + 60 * ramp(t, S(2), 3), 1, 21); label(ctx, '2:30 - 3:30', 800, 880, NAVY, { size: 44 });
  P.whale(ctx, t, 330, 1470, 0.6, 'smug', [[60, -20], [100, 40]], 22, pop(t, tb, 0.4));
  const n = t > tk ? 3 - Math.floor(clamp((t - tk) / 1.0) * 2.99) : Math.round(lerp(0, 4, ramp(t, tn, 1.0)));
  for (let i = 0; i < n; i++) box(ctx, 560, 1400 - (i + 1) * 90, 200, 80, { fill: '#d7ebf7', c: BLUE, lw: 5, seed: 23 + i });
  if (t > tk) P.arrow(ctx, 780, 1150, 960, 1250, RED, ramp(t, tk, 0.4), 8, 28);
  w(ctx, 'AAKHRI GHANTA', 540, 330, S(2), t, { size: 110, c: NAVY });
}
function s3(ctx, t) { // Par beech ka waqt, aksar sust hota hai. Volume kam, aur bhaav ek chhoti range mein.
  const ts = at(3, 'sust'), tv = at(3, 'volume'), tr = at(3, 'range');
  if (t < tv) { sun(ctx, t, 540, 800, 90, t > ts); snail(ctx, t, lerp(200, 420, ramp(t, ts, 3)), 1300, 0.9); }
  else if (t < tr) vbars(ctx, 13 * ramp(t, tv, 0.8), { hi: i => i >= 5 && i <= 8 });
  else { P.band(ctx, RB.x0, RB.x1, C.Y(101.6, RB), C.Y(99.4, RB), YEL, 0.3, ramp(t, tr, 0.4)); rangeLine(ctx, t, ramp(t, tr, 1.2)); label(ctx, 'CHHOTI RANGE', 540, 860, SLATE, { size: 44 }); }
  w(ctx, 'DOPAHAR SUST', 540, 330, S(3), t, { size: 110, c: YEL });
}
function s4(ctx, t) { // Isi range mein, nakli breakout bante hain. Thoda upar, phir wapas.
  const tn = at(4, 'nakli'), tu = at(4, 'upar'), tw = at(4, 'wapas');
  P.band(ctx, RB.x0, RB.x1, C.Y(101.6, RB), C.Y(99.4, RB), YEL, 0.3);
  const fake = t < tu ? 0 : t < tw ? ramp(t, tu, 0.4) : 1; rangeLine(ctx, t, t < tu ? 0.55 : t < tw ? 0.62 : lerp(0.62, 1, ramp(t, tw, 0.6)), fake);
  if (t > tu) P.slip(ctx, 'BUY', 620, 700, GRN, pop(t, tu, 0.3), 41);
  if (t > tw) { crossMark(ctx, 620, 700, ramp(t, tw, 0.3), 2, 42); man(ctx, t, 860, 1470, 'shock', [[-140, -170], [140, -170]], 43, 0.45); }
  else man(ctx, t, 860, 1470, 'grin', [[-40, -20], [-100, -120]], 44, 0.45);
  stamp(ctx, 'NAKLI BREAKOUT', 540, 340, tn, t, { size: 96, c: RED });
}
function s5(ctx, t) { // Scalper har halchal ko mauka samajhta hai. Aur baar baar andar bahar hota hai.
  const tm = at(5, 'mauka'), ta = at(5, 'andar');
  box(ctx, 420, 760, 240, 440, { fill: '#e9ddc8', c: '#8a6a4a', lw: 8, seed: 51 }); label(ctx, 'MARKET', 540, 740, NAVY, { size: 40 });
  const cyc = t > ta ? ((t - ta) * 1.4) % 1 : 0; const x = t > ta ? lerp(260, 820, Math.abs(cyc * 2 - 1)) : 260;
  J.runner(ctx, t, x, 1470, 0.45, GRN, 'grin', 52, 14, cyc < 0.5 ? 1 : -1);
  const n = t > ta ? Math.floor((t - ta) * 2.8) : 0; text(ctx, 'TRADES: ' + n, 540, 1330, { size: 56, c: RED });
  if (t > tm && t < ta) { bubbleTxt(ctx, 'MAUKA!', 300, 1060, pop(t, tm, 0.3)); }
  w(ctx, 'BAAR BAAR TRADE', 540, 330, S(5), t, { size: 100, c: RED });
}
function bubbleTxt(ctx, s, x, y, k) { if (k <= 0) return; R.bubble(ctx, x, y, 260, 100, s, k, '#ffffff', 55, 46, GRN); }
function s6(ctx, t) { // Har trade par brokerage aur tax katta hai. Chhote chhote loss, judte jaate hain.
  const tb = at(6, 'brokerage'), tl = at(6, 'loss');
  box(ctx, 700, 760, 260, 300, { fill: '#eef1f4', c: SLATE, lw: 6, seed: 61 }); label(ctx, 'BROKERAGE', 830, 740, SLATE, { size: 34 }); label(ctx, '+ TAX', 830, 1100, SLATE, { size: 34 });
  if (t > tb) { for (let i = 0; i < 5; i++) { const f = ((t - tb) * 1.2 + i / 5) % 1; if (t - tb > i * 0.2) { ctx.fillStyle = '#e8b400'; ctx.beginPath(); ctx.arc(lerp(330, 820, f), lerp(1000, 820, f) - Math.sin(f * 3.14) * 180, 24, 0, 7); ctx.fill(); } } H.hit('coin', tb, 0.3); }
  coinStack(ctx, 830, 1040, Math.round(lerp(0, 7, ramp(t, tb, 2.5))), 1, 62);
  man(ctx, t, 300, 1470, t > tl ? 'worried' : 'neutral', [[-20, -10], [100, -60]], 63, 0.5);
  if (t > tl) { for (let i = 0; i < Math.round(lerp(1, 6, ramp(t, tl, 1.2))); i++) P.slip(ctx, '-₹' + (80 + i * 20), 180 + (i % 3) * 170, 640 + Math.floor(i / 3) * 110, RED, 0.75, 64 + i, wob(i, 1, 0.08)); }
  w(ctx, 'HAR TRADE PAR KHARCHA', 540, 330, S(6), t, { size: 84, c: RED });
}
function s7(ctx, t) { // Aur subah ka saara munaafa, dopahar mein hi khatam.
  const ts = at(7, 'subah'), td = at(7, 'dopahar'), tk = at(7, 'khatam');
  const pts = [[0, 0], [0.15, 0.3], [0.3, 0.55], [0.45, 0.6], [0.55, 0.45], [0.65, 0.35], [0.75, 0.2], [0.85, 0.05], [1, 0]];
  const prog = t < td ? lerp(0, 0.45, ramp(t, ts, 0.8)) : lerp(0.45, 1, ramp(t, td, 1.2));
  strokePath(ctx, [[100, 1250], [980, 1250]], { w: 4, c: DIM, seed: 71 }); label(ctx, '₹0', 60, 1260, DIM, { size: 34 });
  strokePath(ctx, pts.map(([a, b]) => [100 + a * 880, 1250 - b * 600]), { w: 10, c: t > td ? RED : GRN, seed: 72, prog });
  label(ctx, 'SUBAH', 300, 1310, GRN, { size: 38 }); label(ctx, 'DOPAHAR', 760, 1310, RED, { size: 38, alpha: ramp(t, td, 0.3) });
  moneyBag(ctx, 860, 820, lerp(2.6, 0.9, ramp(t, td, 1.5)), 73);
  if (t > tk) { stamp(ctx, 'KHATAM', 540, 560, tk, t, { size: 110, c: RED, rot: -0.06 }); man(ctx, t, 300, 1470, 'cry', [[-60, -30], [60, 30]], 74, 0.45); }
  w(ctx, 'MUNAAFA GAYA', 540, 330, S(7), t, { size: 110, c: RED });
}
function s8(ctx, t) { // To niyam banaao. Sust ghanton mein, ya to size aadha, ya trade band.
  const tn = at(8, 'niyam'), ta = at(8, 'aadha'), tb = at(8, 'band');
  P.paper(ctx, 300, 820, 380, 360, 'NIYAM', pop(t, tn, 0.35), 81, -0.04); if (t > tn) P.clock(ctx, 300, 900, 70, 12, 30, 1, 82);
  if (t > ta) { const sh = ramp(t, ta, 0.5); box(ctx, 650, 700, 300, 120, { fill: '#d7ebf7', c: BLUE, lw: 5, seed: 83 }); ctx.save(); ctx.globalAlpha = 1 - sh * 0.7; box(ctx, 800, 700, 150, 120, { fill: '#ffffff', c: BLUE, lw: 5, seed: 84 }); ctx.restore(); text(ctx, 'SIZE ½', 800, 870, { size: 50, c: BLUE }); }
  if (t > tb) { const on = ramp(t, tb, 0.3); box(ctx, 700, 960, 200, 90, { fill: on > 0.5 ? '#f6c9c2' : '#cfe8c9', c: SLATE, lw: 5, seed: 85 }); ctx.fillStyle = SLATE; ctx.beginPath(); ctx.arc(lerp(860, 740, on), 1005, 34, 0, 7); ctx.fill(); text(ctx, 'OFF', 800, 1110, { size: 50, c: RED, alpha: on }); H.hit('click', tb + 0.1, 0.35); }
  man(ctx, t, 540, 1470, 'smug', [[-60, -80], [60, -80]], 86, 0.5);
  w(ctx, 'NIYAM BANAAO', 540, 330, S(8), t, { size: 110, c: GRN });
}
function s9(ctx, t) { // Apni diary dekho. Kis ghante mein aap sabse zyada haarte ho.
  const td = at(9, 'diary'), th = at(9, 'haarte');
  book(ctx, 250, 820, 1.1, 91, 'DIARY', '', '#7a4f2f'); man(ctx, t, 250, 1470, 'neutral', [[40, -100], [60, -80]], 92, 0.45);
  const L = [0.3, 0.2, 0.25, 0.45, 0.9, 0.8, 0.35]; const lab = ['9', '10', '11', '12', '1', '2', '3'];
  for (let i = 0; i < L.length; i++) { const k = ramp(t, td + 0.2 + i * 0.12, 0.4), hi = i === 4 || i === 5; box(ctx, 470 + i * 75, 1250 - L[i] * 480 * k, 55, L[i] * 480 * k, { fill: hi && t > th ? '#f6c9c2' : '#eef1f4', c: hi && t > th ? RED : SLATE, lw: 4, seed: 93 + i }); text(ctx, lab[i], 497 + i * 75, 1300, { size: 32, c: SLATE }); }
  label(ctx, 'LOSS / GHANTA', 720, 720, SLATE, { size: 36, alpha: ramp(t, td, 0.3) });
  if (t > th) { strokePath(ctx, R.circlePts(840, 900, 110, 190, 30), { w: 7, c: RED, seed: 99, prog: ramp(t, th, 0.5), close: true }); }
  w(ctx, 'APNI DIARY DEKHO', 540, 330, S(9), t, { size: 96, c: NAVY });
}
function s10(ctx, t) { // Yaad rakho. Scalping mein, kab trade nahi karna, ye bhi ek skill hai.
  const tn = at(10, 'nahi'), ts = at(10, 'skill');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  monitor(ctx, 760, 1000, 360, 260, 101, (px, py, pw, ph) => { ctx.fillStyle = '#2b3440'; ctx.fillRect(px, py, pw, ph); if (t > tn) text(ctx, 'OFF', px + pw / 2, py + ph / 2 + 20, { size: 60, c: '#8a96a3' }); });
  man(ctx, t, 330, 1470, 'happy', [[70, -60], [-30, -10]], 102, 0.55);
  box(ctx, 400, 1150, 60, 70, { fill: '#ffffff', c: SLATE, lw: 4, seed: 103 }); for (let i = 0; i < 3; i++) strokePath(ctx, [[415 + i * 14, 1130 - wob(t + i, 2, 6)], [420 + i * 14, 1090]], { w: 3, c: DIM, seed: 104 + i });
  P.clock(ctx, 240, 760, 90, 1, 0, 1, 105);
  if (t > ts) stamp(ctx, 'SKILL', 760, 700, ts, t, { size: 110, c: GRN, rot: -0.05 });
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aap dopahar mein trade karte ho? Comment karo.
  w(ctx, 'DOPAHAR MEIN TRADE?', 540, 330, S(11), t, { size: 84, c: NAVY });
  P.clock(ctx, 540, 800, 150, 12, (t * 20) % 60, pop(t, S(11) + 0.2, 0.3), 111);
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
