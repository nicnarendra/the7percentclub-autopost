// 7% Club trading lesson, 19 Dec 2026 (pending owner's yes): the Wyckoff Spring.
// Concept from Richard D. Wyckoff's method (stock market course, 1930s): price dips below the trading-range support,
// takes out stops, then closes back inside the range, ideally on light volume. Charts are illustrations, not a real stock.
import { kit } from '../../lib/kit.mjs';
import * as C from '../../lib/candles.mjs';
const BADGE = '#2f6b8f', CH = '#1d1d1f', YEL = '#d99a00', RED = '#d93b2b', GRN = '#21945a', BLUE = '#1f5fae', DIM = '#7d8590', NAVY = '#1b2a4a', SLATE = '#2a3242';
function bg(ctx, R) {
  ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e3e8ee'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 1500); ctx.stroke(); }
  for (let y = 140; y <= 1500; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect(40, 40, 470, 84, 42); ctx.fill();
  R.text(ctx, 'TRADING KA SABAK', 275, 98, { size: 42, c: '#ffffff' });
  R.text(ctx, 'Concept: Richard D. Wyckoff (Wyckoff Method). Charts are illustrations.', 540, 1860, { size: 22, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, marks, doc, moneyBag, checkMark, crossMark } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const label = (ctx, s, x, y, c, o = {}) => text(ctx, s, x, y, { size: o.size || 36, c, weight: o.weight || 'bold', alpha: o.alpha ?? 1 });

// one shared story: a range between 100 and 110, a stab below support, then a rally
const RANGE = [104, 108.5, 103, 109.2, 101.2, 107.4, 102, 108.6, 104.2, 106.5, 101.4];
const CS = C.mk([...RANGE, 96.2, 103.4, 109.6, 113.8, 117.5], 11);
CS[11].l = 94.8; // the stab
const B = { x0: 70, x1: 1010, top: 520, bot: 1300, min: 92, max: 120 };
const N = CS.length;
const SUP = C.Y(100, B), RES = C.Y(110, B);

function s0(ctx, t) { // Aapka stop loss hit hua, aur agle hi pal, share wapas upar bhaag gaya?
  const th = at(0, 'hit'), tw = at(0, 'wapas');
  const n = t < th ? lerp(8, 11, clamp((t - S(0)) / Math.max(0.3, th - S(0)))) : t < tw ? 11 + clamp((t - th) / 0.35) : 12 + clamp((t - tw) / 1.6) * 4;
  C.level(ctx, SUP, B.x0, B.x1, { c: SLATE }); label(ctx, 'STOP LOSS', 170, SUP + 50, RED, { size: 32 });
  C.draw(ctx, CS, B, { n, N });
  if (t > th) { stamp(ctx, 'SL HIT', C.X(11, B, N) - 40, C.Y(94, B) + 90, th, t, { size: 90, c: RED, rot: 0.04 }); }
  text(ctx, 'STOP LOSS HIT...', 540, 300, { size: 84, c: RED, alpha: ramp(t, S(0), 0.25) });
  if (t > tw) { text(ctx, '...SHARE UPAR!', 540, 410, { size: 84, c: GRN, alpha: ramp(t, tw, 0.25) });
    const k = clamp((t - tw - 0.3) * 1.5); strokePath(ctx, [[C.X(12, B, N), C.Y(102, B)], [C.X(15, B, N), C.Y(121, B)]], { w: 10, c: GRN, seed: 9, prog: k }); }
  man(ctx, t, 230, 1460, t > tw ? 'shock' : t > th ? 'sad' : 'worried', t > tw ? [[-120, -150], [120, -150]] : [[-30, 10], [30, -10]], 3, 0.6);
  if (t > tw) marks(ctx, 230, 1270, 0.9, 4);
}
function spring(ctx, x, y, h, wd, seed) { // a coil spring standing on a base, y = base, h = current height
  const pts = []; const turns = 7; for (let i = 0; i <= turns * 2; i++) pts.push([x + (i % 2 ? wd / 2 : -wd / 2), y - 20 - (h - 40) * i / (turns * 2)]);
  box(ctx, x - wd * 0.8, y - 20, wd * 1.6, 20, { fill: '#cfd6e2', c: SLATE, lw: 4, seed });
  strokePath(ctx, pts, { w: 9, c: '#6b7787', seed: seed + 1, amp: 0.3 });
  box(ctx, x - wd * 0.7, y - h - 18, wd * 1.4, 18, { fill: '#cfd6e2', c: SLATE, lw: 4, seed: seed + 2 });
}
function s1(ctx, t) { // Ise Richard Wyckoff ne, lagbhag 100 saal pehle, Spring naam diya tha.
  scaleIn(ctx, pop(t, S(1), 0.4), 300, 760, () => { doc(ctx, -200, -260, 400, 520, 21, 'WYCKOFF'); text(ctx, 'METHOD', 0, -120, { size: 44, c: NAVY });
    for (let i = 0; i < 5; i++) strokePath(ctx, [[-150, -40 + i * 50], [150, -40 + i * 50]], { w: 4, c: '#c9bf9f', seed: 30 + i }); });
  w(ctx, 'RICHARD WYCKOFF', 540, 300, S(1) + 0.1, t, { size: 76, c: NAVY, dur: 0.5 });
  const ty = at(1, '100'); stamp(ctx, '~100 SAAL PEHLE', 540, 410, ty, t, { size: 58, c: DIM, rot: 0 });
  const ts = at(1, 'spring'); const sq = t < ts ? 1 : 0.45 + 0.55 * Math.abs(Math.cos((t - ts) * 5)) * Math.exp(-(t - ts) * 1.2) + 0.55 * (1 - Math.exp(-(t - ts) * 1.2));
  spring(ctx, 770, 1150, 420 * Math.min(1, sq), 140, 40);
  if (t > ts) stamp(ctx, 'SPRING', 770, 1270, ts, t, { size: 96, c: GRN, rot: 0 });
}
function s2(ctx, t) { // Share kai din, ek range mein ghoomta hai. Aur zyaadatar logon ke stop loss, support ke theek neeche hote hain.
  const n = 1 + clamp((t - S(2)) / 2.2) * 10;
  C.level(ctx, RES, B.x0, B.x1, { c: DIM, prog: clamp((t - S(2)) / 0.6) }); label(ctx, 'RESISTANCE', 880, RES - 22, DIM, { size: 30 });
  C.level(ctx, SUP, B.x0, B.x1, { c: SLATE, prog: clamp((t - S(2)) / 0.6) }); label(ctx, 'SUPPORT', 900, SUP + 44, SLATE, { size: 32 });
  C.draw(ctx, CS, B, { n, N });
  w(ctx, 'RANGE', 540, 300, S(2) + 0.2, t, { size: 96, c: NAVY, dur: 0.4 });
  const tz = at(2, 'zyaadatar');
  for (let i = 0; i < 9; i++) { const k = pop(t, tz + i * 0.12, 0.3); if (k <= 0) continue; const x = 140 + i * 95, y = SUP + 70 + (i % 2) * 34;
    scaleIn(ctx, k, x, y, () => { strokePath(ctx, [[0, 0], [0, -46]], { w: 4, c: SLATE, seed: 60 + i }); fillPoly(ctx, [[0, -46], [44, -36], [0, -24]], RED, 61 + i, 0.3); text(ctx, 'SL', 0, 34, { size: 28, c: RED }); }); }
  if (t > tz) text(ctx, 'SAB KE STOP LOSS YAHAN', 540, 420, { size: 54, c: RED, alpha: ramp(t, tz + 0.3, 0.3) });
  for (let i = 0; i < 3; i++) man(ctx, t, 760 + i * 110, 1700 - 160, 'neutral', [[-20, 10], [20, -10]], 70 + i, 0.4);
}
function s3(ctx, t) { // Phir keemat, support todti hai. Stop loss katte hain, aur bade khiladi, wahi saste share utha lete hain.
  const tt = at(3, 'todti'), tk = at(3, 'katte'), tb = at(3, 'bade');
  C.level(ctx, SUP, B.x0, B.x1, { c: SLATE }); label(ctx, 'SUPPORT', 900, SUP - 20, SLATE, { size: 32 });
  C.draw(ctx, CS, B, { n: 11 + clamp((t - tt + 0.2) / 0.5), N, dim: i => i < 8 });
  if (t > tt) stamp(ctx, 'TOOTA!', 540, 300, tt, t, { size: 110, c: RED, rot: 0 });
  for (let i = 0; i < 9; i++) { const x = 140 + i * 95, y0 = SUP + 70 + (i % 2) * 34; const f = clamp((t - tk - i * 0.06) / 0.9);
    if (f >= 1) continue; ctx.save(); ctx.globalAlpha = 1 - f; ctx.translate(lerp(x, 860, ss(f)), lerp(y0, 1380, ss(f)) - Math.sin(f * Math.PI) * 120);
    strokePath(ctx, [[0, 0], [0, -46]], { w: 4, c: SLATE, seed: 60 + i }); fillPoly(ctx, [[0, -46], [44, -36], [0, -24]], f > 0 ? DIM : RED, 61 + i, 0.3); text(ctx, 'SL', 0, 34, { size: 28, c: f > 0 ? DIM : RED }); ctx.restore(); }
  if (t > tk) text(ctx, 'STOP LOSS KATE', 300, 420, { size: 52, c: DIM, alpha: ramp(t, tk, 0.3) });
  if (t > tb - 0.2) { const k = pop(t, tb - 0.2, 0.4); scaleIn(ctx, k, 860, 1490, () => { man(ctx, t, 0, 0, 'smug', [[-40, -20], [110, 40]], 90, 0.7); moneyBag(ctx, 100, 50, 1.1, 91); });
    text(ctx, 'BADE KHILADI', 520, 1420, { size: 46, c: NAVY, alpha: ramp(t, tb, 0.3) });
    if (t > tb + 0.6) for (let i = 0; i < 6; i++) { const f = (t * 0.9 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - Math.abs(f - 0.5) * 1.6; coinStack(ctx, lerp(380, 960, ss(f)), lerp(SUP + 120, 1500, ss(f)), 1, 0.8, 100 + i); ctx.restore(); }
    stamp(ctx, 'SASTE SHARE', 760, 540, at(3, 'saste'), t, { size: 60, c: GRN, rot: 0 }); }
}
function s4(ctx, t) { // Pehchaan kaise karein? Tootne wali candle, wapas range ke andar band ho. Aur neeche jaate waqt, volume halka rahe.
  w(ctx, 'PEHCHAAN KAISE?', 540, 300, S(4), t, { size: 80, c: NAVY, dur: 0.4 });
  const Z = { x0: 340, x1: 740, top: 520, bot: 1080, min: 92, max: 112 }; const spr = { o: 101.6, h: 102.6, l: 94.6, c: 103.4 };
  const tc = at(4, 'tootne'), tb = at(4, 'band'), tv = at(4, 'volume');
  const sy = C.Y(100, Z); C.level(ctx, sy, 90, 990, { c: SLATE }); label(ctx, 'SUPPORT', 180, sy - 20, SLATE, { size: 32 });
  label(ctx, 'RANGE', 180, sy - 120, DIM, { size: 34 }); label(ctx, 'NEECHE', 180, sy + 70, DIM, { size: 34 });
  const g = clamp((t - tc) / 1.2); if (t > tc) { // the candle: first dives, then the body closes back above support
    const low = lerp(spr.o, spr.l, ss(clamp(g * 2))), cl = g < 0.5 ? low : lerp(spr.l, spr.c, ss((g - 0.5) * 2));
    C.draw(ctx, [{ o: spr.o, h: Math.max(spr.o, cl) + 0.6, l: low, c: cl, v: 0.25 }], Z, { N: 1, bodyW: 0.42, wickW: 10 }); }
  if (t > tb - 0.1) { const yc = C.Y(103.4, Z); strokePath(ctx, [[860, yc - 60], [660, yc]], { w: 6, c: GRN, seed: 7, prog: clamp((t - tb) * 3) });
    label(ctx, 'CLOSE ANDAR', 870, yc - 90, GRN, { size: 46, alpha: ramp(t, tb, 0.3) }); checkMark(ctx, 870, yc - 20, clamp((t - tb - 0.3) * 3), 1.4, 8);
    const yl = C.Y(95.4, Z); label(ctx, 'LAMBI WICK', 840, yl + 10, RED, { size: 40, alpha: ramp(t, tb + 0.2, 0.3) }); }
  if (t > tv - 0.3) { // volume bars: the spring bar is the lightest
    const vb = [0.8, 0.65, 0.9, 0.7, 0.28, 0.6], k = ss(clamp((t - tv + 0.3) / 0.6));
    vb.forEach((v, i) => { const x = 170 + i * 135; ctx.fillStyle = i === 4 ? YEL : '#b9c2cd'; ctx.fillRect(x, 1400 - v * 220 * k, 80, v * 220 * k); });
    label(ctx, 'VOLUME', 140, 1150, DIM, { size: 34 });
    stamp(ctx, 'HALKA', 210 + 4 * 135, 1110, at(4, 'halka'), t, { size: 64, c: YEL, rot: 0 }); }
}
function s5(ctx, t) { // To agli baar, support tootte hi ghabraao mat. Pehle candle ka close dekho.
  const tg = at(5, 'ghabraao'), tp = at(5, 'pehle');
  scaleIn(ctx, pop(t, S(5) + 0.1, 0.4), 540, 480, () => { box(ctx, -420, -110, 840, 220, { fill: '#fde8e6', c: RED, lw: 6, seed: 3 });
    text(ctx, 'Support toota = turant bech', 40, 18, { size: 50, c: RED }); crossMark(ctx, -360, 0, clamp((t - tg) * 2.5), 1.8, 4); });
  scaleIn(ctx, pop(t, tp, 0.4), 540, 820, () => { box(ctx, -420, -110, 840, 220, { fill: '#e3f4ea', c: GRN, lw: 6, seed: 5 });
    text(ctx, 'Pehle candle ka CLOSE', 40, 18, { size: 54, c: GRN }); checkMark(ctx, -360, 0, clamp((t - tp - 0.3) * 2.5), 1.8, 6); });
  // a candle on a clock face: wait for the candle to finish
  const cx = 540, cy = 1240, r = 150; strokePath(ctx, R.circlePts(cx, cy, r, r, 40), { w: 7, c: SLATE, seed: 11 });
  const a = -Math.PI / 2 + clamp((t - tp) / 2.2) * Math.PI * 2; strokePath(ctx, [[cx, cy], [cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8]], { w: 8, c: NAVY, seed: 12 });
  if (clamp((t - tp) / 2.2) >= 1) checkMark(ctx, cx + 200, cy - 80, 1, 1.4, 13);
  man(ctx, t, 230, 1450, 'smug', [[-30, 20], [120, -80]], 14, 0.55);
}
function trap(ctx, x, y, s, k, seed) { // a mousetrap, y = base; k = snap 0..1
  box(ctx, x - 200 * s, y - 40 * s, 400 * s, 40 * s, { fill: '#d8b47a', c: '#7a5a2a', lw: 5 * s, seed });
  const a = lerp(-2.6, -0.05, k), px = x - 60 * s, py = y - 44 * s;
  strokePath(ctx, [[px, py], [px + Math.cos(a) * 230 * s, py + Math.sin(a) * 230 * s]], { w: 10 * s, c: SLATE, seed: seed + 1 });
  box(ctx, x + 60 * s, y - 80 * s, 90 * s, 36 * s, { fill: '#f3c94b', c: '#a8841c', lw: 4 * s, seed: seed + 2 });
  text(ctx, 'SL', x + 105 * s, y - 52 * s, { size: 26 * s, c: '#7a5a12' });
}
function s6(ctx, t) { // Aap kitni baar, aise trap mein phanse ho? Comment karo.
  w(ctx, 'KITNI BAAR PHANSE?', 540, 320, S(6), t, { size: 72, c: NAVY, dur: 0.5 });
  const tt = at(6, 'trap'); trap(ctx, 540, 900, 1.5, clamp((t - tt) / 0.2), 30); if (t > tt) marks(ctx, 470, 560, 1, 31);
  const tc = at(6, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1180, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 40, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 41, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 880, 1420, 'grin', [[-150, -160], [20, 10]], 42, 0.55);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
