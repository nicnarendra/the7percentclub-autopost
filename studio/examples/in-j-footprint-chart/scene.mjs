// 7% Club Short (14 Jan 2027): footprint chart, delta and absorption at the top of a green candle. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Order-flow (footprint) idea. Illustrative numbers, not real market data. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, fillPoly, coinStack, sweat } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
const ROWS = [[108, 310, 620], [107, 240, 580], [106, 150, 320], [105, 120, 260], [104, 90, 210], [103, 80, 150], [102, 60, 130], [101, 40, 90], [100, 20, 50]];
const FX = 540, FY = 600, RH = 66, CW = 200;
// the candle as one green block at FX, spanning the rows
function candle(ctx, k = 1, x = FX, y = FY, s = 1, wick = true) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= clamp(k);
  if (wick) { ctx.strokeStyle = GRN; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, ROWS.length * RH + 40); ctx.stroke(); }
  ctx.fillStyle = GRN; ctx.fillRect(-110, 0, 220, ROWS.length * RH); ctx.restore(); }
// footprint: split 0..1 separates rows; nums 0..1 reveals bid x ask; delta shows the delta column; hi = set of highlighted rows
function fp(ctx, t, o = {}) { const { split = 1, nums = 1, delta = 0, hi = null, k = 1, x = FX, y = FY, dim = null } = o; if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(k);
  ROWS.forEach(([p, b, a], i) => { const yy = y + i * (RH + 10 * split); const on = hi && hi.includes(i);
    ctx.save(); if (dim && !on) ctx.globalAlpha *= 0.35;
    box(ctx, x - CW, yy, CW, RH, { fill: on ? '#f6c9c2' : '#fbe6e3', c: on ? RED : '#d8a39b', lw: on ? 5 : 3, seed: 100 + i });
    box(ctx, x, yy, CW, RH, { fill: on ? '#bfe3b6' : '#e3f2df', c: on ? GRN : '#9fcf95', lw: on ? 5 : 3, seed: 120 + i });
    const nk = clamp(nums * ROWS.length - i); if (nk > 0) { text(ctx, String(b), x - CW / 2, yy + RH / 2 + 15, { size: 42, c: RED, alpha: nk }); text(ctx, String(a), x + CW / 2, yy + RH / 2 + 15, { size: 42, c: GRN, alpha: nk }); }
    text(ctx, String(p), x - CW - 60, yy + RH / 2 + 12, { size: 32, c: SLATE });
    const dk = clamp(delta * ROWS.length - i); if (dk > 0) { box(ctx, x + CW + 20, yy + 6, 150 * dk, RH - 12, { fill: '#d7ebf7', c: BLUE, lw: 3, seed: 140 + i }); if (dk > 0.6) text(ctx, '+' + (a - b), x + CW + 95, yy + RH / 2 + 14, { size: 38, c: BLUE }); }
    ctx.restore(); });
  ctx.restore(); }
const rowY = i => FY + i * (RH + 10);
function cage(ctx, x, y, w, h, k, seed) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); for (let i = 0; i <= 6; i++) strokePath(ctx, [[x + i * w / 6, y - h * k], [x + i * w / 6, y]], { w: 7, c: SLATE, seed: seed + i }); strokePath(ctx, [[x - 10, y - h], [x + w + 10, y - h]], { w: 9, c: SLATE, seed: seed + 9 }); strokePath(ctx, [[x - 10, y], [x + w + 10, y]], { w: 9, c: SLATE, seed: seed + 10 }); ctx.restore(); }

function s0(ctx, t) { // Ek hi hari candle. Par andar, khareedaar jeet rahe the, ya phans rahe the?
  const ta = at(0, 'andar'), tj = at(0, 'jeet'), tp = at(0, 'phans');
  candle(ctx, pop(t, S(0) + 0.1, 0.4), 540, 620, 0.9);
  if (t > ta) { text(ctx, '?', 540, 960, { size: 200, c: '#ffffff', alpha: ramp(t, ta, 0.3) }); }
  if (t > tj) man(ctx, t, 220, 1470, 'happy', [[-100, -150], [100, -150]], 11, 0.5 * pop(t, tj, 0.3));
  if (t > tp) { man(ctx, t, 860, 1470, 'shock', [[-40, -20], [40, -20]], 12, 0.5 * pop(t, tp, 0.3)); cage(ctx, 780, 1480, 160, 300, ramp(t, tp + 0.2, 0.4), 13); H.hit('slam', tp + 0.3, 0.35, 'cage'); }
  w(ctx, 'EK HARI CANDLE', 540, 330, S(0), t, { size: 100, c: GRN });
}
function s1(ctx, t) { // Ye dikhaata hai, footprint chart. Candle ke andar ki kahaani.
  const tf = at(1, 'footprint'), tk = at(1, 'kahaani');
  const o = ramp(t, tf, 0.8); candle(ctx, 1 - o, FX, FY); fp(ctx, t, { split: 0, nums: o, k: o });
  // magnifier sweeping over
  const mx = lerp(300, 760, ramp(t, S(1), 2.5)), my = 900; ctx.save(); ctx.strokeStyle = NAVY; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(mx, my, 110, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 78, my + 78); ctx.lineTo(mx + 170, my + 170); ctx.stroke(); ctx.restore();
  if (t > tk) label(ctx, 'ANDAR KI KAHAANI', 540, 1300, NAVY, { size: 46, alpha: ramp(t, tk, 0.3) });
  stamp(ctx, 'FOOTPRINT CHART', 540, 340, tf, t, { size: 90, c: NAVY });
}
function s2(ctx, t) { // Ye candle ko, har bhaav ki ek patti mein tod deta hai.
  const tt = at(2, 'tod'), tb = at(2, 'bhaav');
  const sp = ramp(t, tt - 0.2, 0.7); fp(ctx, t, { split: sp, nums: 0 });
  if (t > tt) H.hit('crack', tt, 0.35, 'split');
  if (t > tb) { const i = Math.floor(clamp((t - tb) / 1.2) * 8.99); J.pointer(ctx, t, 900, 1470, 0.45, CH, FX - CW - 60, rowY(i) + 30, 'neutral', 21); }
  w(ctx, 'HAR BHAAV KI PATTI', 540, 330, S(2), t, { size: 90, c: NAVY });
}
function s3(ctx, t) { // Har patti par do number. Baayein, kitna becha gaya. Daayein, kitna khareeda gaya.
  const tl = at(3, 'baayein'), tr = at(3, 'daayein');
  fp(ctx, t, { nums: ramp(t, S(3) + 0.3, 1.5) });
  if (t > tl) { label(ctx, 'BECHA', FX - CW / 2, FY - 40, RED, { size: 46, alpha: ramp(t, tl, 0.3) }); P.arrow(ctx, 180, 1330, FX - CW / 2, rowY(8) + RH + 10, RED, ramp(t, tl, 0.4), 7, 31); man(ctx, t, 160, 1500, 'neutral', [[60, -60], [-20, -10]], 32, 0.42, { c: RED }); }
  if (t > tr) { label(ctx, 'KHAREEDA', FX + CW / 2, FY - 40, GRN, { size: 46, alpha: ramp(t, tr, 0.3) }); P.arrow(ctx, 900, 1330, FX + CW / 2, rowY(8) + RH + 10, GRN, ramp(t, tr, 0.4), 7, 33); man(ctx, t, 920, 1500, 'grin', [[-60, -60], [20, -10]], 34, 0.42, { c: GRN }); }
  w(ctx, 'DO NUMBER', 540, 330, S(3), t, { size: 110, c: NAVY });
}
function s4(ctx, t) { // Dono ka fark kehlaata hai, delta. Plus matlab, khareedaar haavi.
  const td = at(4, 'delta'), tp = at(4, 'plus');
  fp(ctx, t, { x: FX - 90, delta: ramp(t, td, 1.4) });
  if (t > tp) { const k = pop(t, tp, 0.35); scaleIn(ctx, k, 540, 1380, () => { strokePath(ctx, [[-240, 0], [240, 0]], { w: 10, c: SLATE, seed: 41 }); fillPoly(ctx, [[-30, 60], [30, 60], [0, 0]], SLATE); });
    const tilt = 0.18 * ramp(t, tp + 0.3, 0.5); ctx.save(); ctx.translate(540, 1380); ctx.rotate(tilt); box(ctx, -240, -70, 120, 70, { fill: '#fbe6e3', c: RED, lw: 4, seed: 42 }); box(ctx, 120, -70, 120, 70, { fill: '#e3f2df', c: GRN, lw: 4, seed: 43 }); text(ctx, '+', 180, -20, { size: 60, c: GRN }); ctx.restore(); }
  stamp(ctx, 'DELTA', 540, 340, td, t, { size: 120, c: BLUE });
}
function s5(ctx, t) { // Ab asli khel. Candle ke top par, bhaari khareedaari hui.
  const tt = at(5, 'top'), tb = at(5, 'bhaari');
  fp(ctx, t, { hi: t > tt ? [0, 1] : null, dim: t > tt });
  if (t > tb) { P.crowd(ctx, t, 760, rowY(1) + 30, 4, 55, 0.5, GRN, 'grin', 10, 51); text(ctx, '620', FX + CW / 2, rowY(0) - 20, { size: 60, c: GRN, alpha: ramp(t, tb, 0.3) }); H.hit('pop', tb, 0.3); }
  w(ctx, 'ASLI KHEL', 540, 330, S(5), t, { size: 120, c: YEL });
}
function s6(ctx, t) { // Par bhaav usse upar, nahi ja paaya.
  const tn = at(6, 'nahi');
  fp(ctx, t, { hi: [0, 1], dim: true });
  strokePath(ctx, [[120, FY - 14], [960, FY - 14]], { w: 14, c: NAVY, seed: 61, prog: ramp(t, S(6), 0.5) }); label(ctx, 'CHHAT', 900, FY - 40, NAVY, { size: 40 });
  const bump = t > tn ? Math.abs(Math.sin((t - tn) * 9)) * 30 * Math.max(0, 1 - (t - tn)) : 0;
  J.runner(ctx, t, 260, FY - 20 + bump, 0.4, GRN, t > tn ? 'dizzy' : 'grin', 62, t > tn ? 0 : 9); if (t > tn) { H.hit('bonk', tn, 0.4); }
  P.arrow(ctx, 540, FY - 30, 540, FY - 150, RED, ramp(t, S(6) + 0.2, 0.4), 8, 63); if (t > tn) crossMark(ctx, 600, FY - 110, ramp(t, tn, 0.3), 1.4, 64);
  w(ctx, 'UPAR NAHI GAYA', 540, 330, S(6), t, { size: 100, c: RED });
}
function s7(ctx, t) { // Matlab upar koi bada bechne waala, saara maal sokh raha tha. Ise kehte hain, absorption.
  const tb = at(7, 'bada'), ts = at(7, 'sokh'), ta = at(7, 'absorption');
  fp(ctx, t, { hi: [0, 1], dim: true, y: FY + 150 });
  P.whale(ctx, t, 820, FY + 80, 0.55, 'smug', [[-80, 40], [-140, 60]], 71, pop(t, tb, 0.4));
  if (t > ts) { for (let i = 0; i < 6; i++) { const f = ((t - ts) * 0.9 + i / 6) % 1; P.arrow(ctx, 420 + i * 30, FY + 260 - f * 200, 420 + i * 30 + 10, FY + 200 - f * 200, GRN, 1, 5, 72 + i); }
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = YEL; ctx.beginPath(); ctx.ellipse(540, FY + 20, 180 + wob(t, 4, 10), 60, 0, 0, 7); ctx.fill(); ctx.restore(); label(ctx, 'SPONGE', 540, FY + 34, SLATE, { size: 40 }); }
  stamp(ctx, 'ABSORPTION', 540, 340, ta, t, { size: 110, c: YEL });
  if (t < ta) w(ctx, 'BADA BECHNE WAALA', 540, 330, S(7), t, { size: 90, c: RED });
}
function s8(ctx, t) { // Jo khareedaar top par ghuse, wo ab phanse hue hain.
  const tp = at(8, 'phanse');
  fp(ctx, t, { hi: [0, 1], dim: true, y: FY + 250 });
  P.crowd(ctx, t, 360, FY + 160, 6, 75, 0.6, GRN, t > tp ? 'shock' : 'grin', t > tp ? 0 : 8, 81);
  if (t > tp) { cage(ctx, 310, FY + 190, 470, 260, ramp(t, tp, 0.35), 82); H.hit('slam', tp + 0.2, 0.4, 'cage'); }
  stamp(ctx, 'PHANSE!', 540, 340, tp, t, { size: 120, c: RED }); if (t < tp) w(ctx, 'TOP PAR KHAREEDAAR', 540, 330, S(8), t, { size: 90, c: GRN });
}
const FALL = C.mk([108, 106.5, 104, 101, 98, 96.5], 91, { open: 107.5 }); FALL[0].h = 108.6;
const FB = { x0: 100, x1: 760, top: 600, bot: 1300, min: 95.5, max: 109.5 };
function s9(ctx, t) { // Jab wo ghabraakar bechenge, to bhaav aur tezi se girega.
  const tg = at(9, 'ghabraakar'), tt = at(9, 'tezi');
  C.draw(ctx, FALL, FB, { N: 6, n: t < tg ? 1 : t < tt ? 2 : 2 + ramp(t, tt, 0.8) * 4, bodyW: 0.6, wickW: 7 });
  if (t > tg) { for (let i = 0; i < 4; i++) J.runner(ctx, t, 820 + i * 50, 1100 + i * 80, 0.32, GRN, 'cry', 92 + i, 12, -1); P.slip(ctx, 'SELL', 880, 880, RED, pop(t, tg, 0.3), 96); }
  if (t > tt) { P.arrow(ctx, C.X(1, FB, 6) + 60, C.Y(106, FB) , C.X(5, FB, 6) + 40, C.Y(96.5, FB), RED, ramp(t, tt, 0.8), 10, 97); H.hit('whoosh', tt, 0.4); }
  w(ctx, 'TEZ GIRAAWAT', 540, 330, S(9), t, { size: 110, c: RED });
}
function s10(ctx, t) { // Yaad rakho. Candle bataati hai, kya hua. Footprint bataata hai, kisne kiya.
  const tc = at(10, 'candle'), tf = at(10, 'footprint');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  box(ctx, 60, 560, 450, 760, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 101 }); box(ctx, 570, 560, 450, 760, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 102 });
  if (t > tc) { candle(ctx, pop(t, tc, 0.3), 285, 700, 0.6); label(ctx, 'KYA HUA', 285, 1250, NAVY, { size: 50, alpha: ramp(t, tc + 0.5, 0.3) }); }
  if (t > tf) { ctx.save(); ctx.translate(795, 700); ctx.scale(0.5, 0.5); ctx.translate(-FX, -FY); fp(ctx, t, { hi: [0, 1], k: pop(t, tf, 0.3) }); ctx.restore(); label(ctx, 'KISNE KIYA', 795, 1250, BLUE, { size: 50, alpha: ramp(t, tf + 0.5, 0.3) }); man(ctx, t, 940, 1500, 'smug', [[-60, -80], [20, 10]], 103, 0.4); }
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aapne kabhi footprint chart dekha hai? Comment karo.
  w(ctx, 'FOOTPRINT DEKHA HAI?', 540, 330, S(11), t, { size: 80, c: NAVY });
  fp(ctx, t, { hi: [0, 1], k: pop(t, S(11) + 0.2, 0.4) });
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
