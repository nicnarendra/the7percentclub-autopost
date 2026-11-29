// Hinglish Short: Why Gen Z can't save money (₹200/day = ₹6,000/month = ₹72,000/yr; ₹6,000 SIP, 12%/yr assumed, 10 yrs ≈ ₹13.9 lakh; pay yourself first)
import { kit } from '../../lib/kit.mjs';
const K = await kit(import.meta.url, { lead: 0.3 });
const { S, E, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, box, card, fillPoly, coinStack, phone, pop, ramp, ss, lerp, clamp, crossMark, checkMark, marks, sweat, line, bubble, doc, mini, moneyBag } = R;
const INK = '#1d1d1f', RED = '#e0452f', GREEN = '#2f9a5a', NAVY = '#27406b', GREY = '#9aa0a6', PINK = '#f9d6cf', MINT = '#d9ecdd', CREAM = '#fff8de';
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

function hook(ctx, t) { // 0
  text(ctx, 'SALARY ZYADA,', 540, 200, { size: 100, c: NAVY });
  text(ctx, 'SAVING ZERO?', 540, 320, { size: 108, c: RED, scale: 1 + Math.sin(t * 5) * 0.02 });
  // bank balance draining
  const d = ss(clamp((t - at(0, 'month') + 0.2) / 1.0));
  card(ctx, 290, 450, 500, 200, '#ffffff', 3);
  text(ctx, 'Bank balance', 540, 520, { size: 48, c: GREY, weight: 'normal' });
  text(ctx, inr(lerp(48000, 0, d)), 540, 610, { size: 80, c: d > 0.95 ? RED : GREEN });
  if (d > 0.95) marks(ctx, 800, 470, 1, 4);
  // young earner (big bag) vs parents (small bag)
  fig(ctx, { x: 300, y: 1200, s: 0.8, seed: 5, t, mood: d > 0.9 ? 'shock' : 'happy', arms: [[-25, -10], [140, 160]], legs: [[-14, -10], [14, 10]] });
  moneyBag(ctx, 450, 1250, 1.3, 6); text(ctx, 'aaj', 300, 1360, { size: 52, c: GREY });
  fig(ctx, { x: 720, y: 1200, s: 0.65, seed: 7, t, mood: 'neutral', arms: [[-25, -10], [25, 10]], legs: [[-14, -10], [14, 10]] });
  fig(ctx, { x: 860, y: 1200, s: 0.65, seed: 8, t, mood: 'neutral', arms: [[-25, -10], [25, 10]], legs: [[-14, -10], [14, 10]] });
  moneyBag(ctx, 960, 1250, 0.7, 9); text(ctx, 'mummy papa', 800, 1360, { size: 48, c: GREY });
  const ka = ramp(t, at(0, 'akele'), 0.4);
  if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; for (let i = 0; i < 9; i++) mini(ctx, 120 + i * 105, 900 + (i % 2) * 20, 0.38, GREY, 'shock', 10 + i, t); ctx.restore();
    text(ctx, 'tum akele nahi ho', 540, 760, { size: 60, c: NAVY, alpha: ka }); }
}

function delivery(ctx, t) { // 1: scooter rider with 10 MIN timer
  writeText(ctx, 'SALARY PROBLEM NAHI', 540, 200, S(1) + 0.05, t, { size: 84, c: NAVY, dur: 0.4 });
  const k = pop(t, at(1, '10') - 0.2, 0.4);
  if (k > 0) { ctx.save(); ctx.translate(540, 360); ctx.rotate(-0.04); ctx.scale(k, k); card(ctx, -330, -70, 660, 130, PINK, 21); text(ctx, '10 MIN DELIVERY', 0, 22, { size: 72, c: RED }); ctx.restore(); }
  const u = ((t - S(1)) * 0.45) % 1, x = lerp(-150, 1230, u), y = 1050;
  strokePath(ctx, [[0, 1150], [1080, 1150]], { w: 5, seed: 22 });
  // scooter
  ctx.save(); ctx.translate(x, y);
  strokePath(ctx, circlePts(-90, 60, 38, 38, 16), { w: 6, seed: 23, close: true }); strokePath(ctx, circlePts(110, 60, 38, 38, 16), { w: 6, seed: 24, close: true });
  strokePath(ctx, [[-130, 20], [60, 20], [110, 60]], { w: 7, seed: 25 }); strokePath(ctx, [[60, 20], [90, -80], [130, -80]], { w: 7, seed: 26 });
  box(ctx, -170, -100, 110, 100, { fill: '#f6c56b', lw: 5, seed: 27 });
  fig(ctx, { x: -10, y: 10, s: 0.6, seed: 28, t, mood: 'grin', arms: [[60, 70], [70, 80]], legs: [[60, 100], [60, 100]] });
  for (let i = 0; i < 3; i++) line(ctx, -230 - i * 30, -40 + i * 30, -300 - i * 30, -40 + i * 30, { w: 4, c: GREY, seed: 29 + i });
  ctx.restore();
  // wallet
  fig(ctx, { x: 860, y: 1380, s: 0.55, seed: 33, t, mood: 'worried', look: -1, arms: [[-25, -10], [25, 10]], legs: [[-14, -10], [14, 10]] });
}

function upi(ctx, t) { // 2: tap tap tap, coins vanish
  writeText(ctx, 'TAP. TAP. TAP.', 540, 200, S(2) + 0.05, t, { size: 104, c: NAVY, dur: 0.45 });
  const big = 1.9; phone(ctx, 540, 760, big, 41, (x, y, w, h) => {
    text(ctx, 'UPI', x, y - 120, { size: 64, c: NAVY });
    card(ctx, x - 90, y - 50, 180, 110, MINT, 42); text(ctx, 'PAY', x, y + 22, { size: 56, c: GREEN });
  });
  const taps = [at(2, 'tap'), at(2, 'tap') + 0.45, at(2, 'tap') + 0.9];
  taps.forEach((t0, i) => {
    const k = pop(t, t0, 0.3); if (k <= 0) return;
    text(ctx, 'tap!', 230 + i * 300, 1180, { size: 70, c: RED, scale: k, rot: -0.1 + i * 0.1 });
    const u = clamp((t - t0) / 1.4); ctx.save(); ctx.globalAlpha = 1 - u; coinStack(ctx, 540 + (i - 1) * 120, 760 - u * 400, 1, 1.4, 43 + i); ctx.restore();
  });
  const kd = ramp(t, at(2, 'dikhta'), 0.4);
  if (kd > 0) text(ctx, 'paisa jaata dikhta hi nahi', 540, 1350, { size: 60, c: GREY, alpha: kd });
}

function daily(ctx, t) { // 3: coffee + delivery + order = ₹200/day
  writeText(ctx, 'ROZ KA CHHOTA KHARCHA', 540, 200, S(3) + 0.05, t, { size: 80, c: NAVY, dur: 0.45 });
  const items = [['coffee', at(3, 'coffee'), 240], ['delivery', at(3, 'delivery'), 540], ['order', at(3, 'order'), 840]];
  items.forEach(([s, t0, x], i) => {
    const k = pop(t, t0 - 0.1, 0.4); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 600 + Math.sin(t * 3 + i) * 8); ctx.scale(k, k);
    if (i === 0) { fillPoly(ctx, [[-60, -70], [60, -70], [45, 80], [-45, 80]], '#e8d3b8', 51, 0.3); strokePath(ctx, [[-60, -70], [60, -70], [45, 80], [-45, 80], [-60, -70]], { w: 5, seed: 52 }); strokePath(ctx, circlePts(78, 0, 25, 35, 10), { w: 5, seed: 53, close: true });
      for (let j = 0; j < 2; j++) strokePath(ctx, [[-20 + j * 30, -90], [-10 + j * 30, -130], [-20 + j * 30, -165]], { w: 4, c: GREY, seed: 54 + j }); }
    if (i === 1) { box(ctx, -80, -70, 160, 140, { fill: '#f6c56b', lw: 5, seed: 55 }); line(ctx, -80, -20, 80, -20, { w: 4, seed: 56 }); }
    if (i === 2) { box(ctx, -65, -50, 130, 130, { fill: MINT, lw: 5, seed: 57 }); strokePath(ctx, [[-35, -50], [-35, -90], [35, -90], [35, -50]], { w: 5, seed: 58 }); }
    text(ctx, s, 0, 170, { size: 54, c: GREY }); ctx.restore();
    if (i > 0) text(ctx, '+', x - 150, 620, { size: 80, c: GREY, alpha: k });
  });
  const kr = pop(t, at(3, '₹200') - 0.15, 0.45);
  if (kr > 0) { ctx.save(); ctx.translate(540, 1080); ctx.scale(kr, kr); card(ctx, -320, -90, 640, 170, PINK, 59); text(ctx, '= ₹200 / din', 0, 28, { size: 90, c: RED }); ctx.restore(); }
  fig(ctx, { x: 540, y: 1430, s: 0.55, seed: 60, t, mood: 'grin', arms: [[-150, -165], [150, 165]], legs: [[-14, -10], [14, 10]] });
}

function adds(ctx, t) { // 4: calendar fills -> ₹6,000 -> ₹72,000
  writeText(ctx, 'JODO TOH...', 540, 200, S(4) + 0.05, t, { size: 100, c: NAVY, dur: 0.35 });
  const fillU = clamp((t - S(4)) / 1.3);
  box(ctx, 190, 330, 700, 560, { fill: '#ffffff', lw: 5, seed: 61 }); card(ctx, 190, 330, 700, 80, PINK, 62); text(ctx, 'EK MAHINA', 540, 388, { size: 50, c: RED });
  for (let d = 0; d < 30; d++) { const r = Math.floor(d / 7), c = d % 7, x = 240 + c * 93, y = 460 + r * 92;
    if (d / 30 < fillU) { ctx.save(); ctx.fillStyle = '#f4c3b9'; ctx.beginPath(); ctx.arc(x + 25, y + 20, 30, 0, 7); ctx.fill(); ctx.restore(); text(ctx, '200', x + 25, y + 36, { size: 30, c: RED, weight: 'normal' }); } }
  const km = pop(t, at(4, '₹6,000') - 0.1, 0.4);
  if (km > 0) text(ctx, '₹6,000 / mahina', 540, 1010, { size: 84, c: RED, scale: km });
  const ky = ss(clamp((t - at(4, '₹72,000') + 0.2) / 0.8));
  if (ky > 0) text(ctx, inr(lerp(6000, 72000, ky)) + ' / saal', 540, 1200, { size: 110, c: RED, scale: 1 + (ky > 0.99 ? Math.sin(t * 7) * 0.03 : 0) });
}

function sip(ctx, t) { // 5: SIP growth to ~₹14 lakh
  writeText(ctx, 'YAHI SIP MEIN?', 540, 200, S(5) + 0.05, t, { size: 100, c: GREEN, dur: 0.4 });
  text(ctx, '₹6,000/mahina, 12%/saal maan kar', 540, 310, { size: 52, c: NAVY, alpha: ramp(t, at(5, '12%') - 0.3) });
  const base = 1250, x0 = 150; strokePath(ctx, [[x0 - 20, base], [960, base]], { w: 5, seed: 71 });
  const fv = n => { let v = 0; for (let m = 0; m < n * 12; m++) v = (v + 6000) * 1.01; return v; };
  const g = clamp((t - at(5, '10') + 0.6) / 2.2);
  const yrs = Math.max(1, Math.round(g * 10));
  for (let y = 1; y <= 10; y++) { const k = clamp(g * 10 - (y - 1)); if (k <= 0) continue;
    const h = fv(y) / fv(10) * 720 * ss(k), x = x0 + (y - 1) * 80;
    box(ctx, x, base - h, 58, h, { fill: '#9fd6b2', lw: 3.5, seed: 72 + y });
    text(ctx, String(y), x + 29, base + 50, { size: 36, c: GREY, weight: 'normal' }); }
  text(ctx, '(saal)', 540, base + 105, { size: 36, c: GREY, weight: 'normal', alpha: ramp(t, at(5, '10')) });
  if (g > 0) text(ctx, '~' + (fv(yrs) / 1e5).toFixed(1) + ' lakh', 330, 470, { size: 80, c: GREEN });
  if (g >= 1) { const k = pop(t, at(5, '10') + 1.7, 0.4); if (k > 0) { ctx.save(); ctx.translate(330, 590); ctx.scale(k, k); text(ctx, 'jama kiye: ₹7.2 lakh', 0, 0, { size: 46, c: NAVY }); ctx.restore(); } }
  text(ctx, 'assumed return, guaranteed nahi', 540, 1430, { size: 46, c: GREY, weight: 'normal', alpha: ramp(t, at(5, '12%')) });
}

function lifestyle(ctx, t) { // 6: salary and expenses grow together
  writeText(ctx, 'LIFESTYLE INFLATION', 540, 200, S(6) + 0.05, t, { size: 88, c: RED, dur: 0.45 });
  const base = 1200, steps = 4;
  const g = clamp((t - at(6, 'salary') + 0.2) / 3.2);
  strokePath(ctx, [[120, base], [960, base]], { w: 5, seed: 81 });
  for (let i = 0; i < steps; i++) { const k = clamp(g * steps - i); if (k <= 0) continue;
    const hs = (300 + i * 120) * ss(k), he = (280 + i * 118) * ss(clamp(k * 1.3 - 0.3)), x = 170 + i * 200;
    box(ctx, x, base - hs, 70, hs, { fill: MINT, lw: 3.5, seed: 82 + i });
    if (he > 1) box(ctx, x + 80, base - he, 70, he, { fill: PINK, lw: 3.5, seed: 90 + i }); }
  card(ctx, 160, 330, 60, 50, MINT, 97); text(ctx, 'salary', 330, 372, { size: 50, c: GREEN });
  card(ctx, 560, 330, 60, 50, PINK, 98); text(ctx, 'kharche', 740, 372, { size: 50, c: RED });
  const kb = ramp(t, at(6, 'utne'), 0.4);
  if (kb > 0) text(ctx, 'bachat: wahi zero', 540, 1350, { size: 68, c: RED, alpha: kb });
}

function fix(ctx, t) { // 7: salary -> SIP first -> rest to spend
  writeText(ctx, 'FIX: PEHLE SIP', 540, 200, S(7) + 0.05, t, { size: 100, c: GREEN, dur: 0.4 });
  const k1 = pop(t, at(7, 'salary') - 0.1, 0.4), k2 = pop(t, at(7, 'auto') - 0.2, 0.4), k3 = pop(t, at(7, 'bache') - 0.2, 0.4);
  if (k1 > 0) { ctx.save(); ctx.translate(540, 420); ctx.scale(k1, k1); card(ctx, -260, -70, 520, 130, CREAM, 101); text(ctx, 'SALARY DAY', 0, 22, { size: 70, c: NAVY }); ctx.restore(); }
  if (k2 > 0) { strokePath(ctx, [[540, 500], [540, 600]], { w: 7, seed: 102, prog: k2 }); ctx.save(); ctx.translate(540, 700); ctx.scale(k2, k2); card(ctx, -330, -90, 660, 170, MINT, 103); text(ctx, '1. SIP (auto debit)', 0, 25, { size: 68, c: GREEN }); ctx.restore();
    checkMark(ctx, 920, 690, ramp(t, at(7, 'auto') + 0.4, 0.4), 1.6, 104); }
  if (k3 > 0) { strokePath(ctx, [[540, 800], [540, 900]], { w: 7, seed: 105, prog: k3 }); ctx.save(); ctx.translate(540, 1000); ctx.scale(k3, k3); card(ctx, -330, -90, 660, 170, PINK, 106); text(ctx, '2. jo bache: kharch', 0, 25, { size: 66, c: RED }); ctx.restore(); }
  const walk = clamp((t - S(7)) / 4);
  fig(ctx, { x: 150 + walk * 120, y: 1400, s: 0.65, seed: 107, t, mood: 'smug', arms: [[-25, -10], [140, 160]], legs: walk < 1 ? [[-20 * Math.sin(t * 9) - 4, -10], [20 * Math.sin(t * 9) + 4, 10]] : [[-14, -10], [14, 10]] });
}

function payself(ctx, t) { // 8: figure hands a coin to his future self
  writeText(ctx, 'PAY YOURSELF FIRST', 540, 220, S(8) + 0.05, t, { size: 88, c: NAVY, dur: 0.45 });
  fig(ctx, { x: 280, y: 1150, s: 0.9, seed: 111, t, mood: 'happy', arms: [[-25, -10], [100, 90]], legs: [[-14, -10], [14, 10]] });
  fig(ctx, { x: 800, y: 1150, s: 0.9, seed: 112, t, mood: 'grin', look: -1, arms: [[-100, -90], [25, 10]], legs: [[-14, -10], [14, 10]] });
  text(ctx, 'aaj wala tum', 280, 1330, { size: 48, c: GREY }); text(ctx, 'future wala tum', 800, 1330, { size: 48, c: GREEN });
  const u = ((t - S(8)) * 0.8) % 1; coinStack(ctx, lerp(380, 700, u), 960 - Math.sin(u * Math.PI) * 220, 1, 1.4, 113);
  const k = pop(t, at(8, 'sabse'), 0.4);
  if (k > 0) bubble(ctx, 540, 500, 720, 120, 'sabse pehle khud ko', k, CREAM, 114, 62, GREEN);
}

function ending(ctx, t) { // 9
  text(ctx, 'Pehle SIP. Phir shopping.', 540, 320, { size: 78, c: NAVY, alpha: ramp(t, S(9)) });
  coinStack(ctx, 300, 1200, 10, 1.6, 121);
  fig(ctx, { x: 760, y: 1220, s: 0.8, seed: 122, t, mood: 'grin', arms: [[-150, -175], [150, 175]], legs: [[-14, -10], [14, 10]] });
}

await K.run([[0, hook], [S(1) - 0.15, delivery], [S(2) - 0.15, upi], [S(3) - 0.15, daily], [S(4) - 0.15, adds], [S(5) - 0.15, sip], [S(6) - 0.15, lifestyle], [S(7) - 0.15, fix], [S(8) - 0.15, payself], [S(9) - 0.15, ending]],
  { end: 'Follow karo The 7% Club', disclaimer: 'Sirf jaankari ke liye. Investment advice nahi.' });
