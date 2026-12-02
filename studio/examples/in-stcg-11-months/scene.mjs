// Hinglish Short: ₹1 lakh profit, 11 mahine pe becha = ₹20,000 tax; 12+ mahine = ₹0 (tax pillar). Theme: CHALKBOARD.
// Facts (checked 2 Dec 2026): listed equity shares / equity MF: held up to 12 months = STCG 20%; more than 12 months = LTCG
// 12.5% on gains above ₹1.25 lakh per financial year (Budget 2024 rates, unchanged in Budget 2026 for FY 2026-27:
// Business Standard 1 Feb 2026, Angel One 1 Feb 2026, Tata MF 20 Feb 2026). 4% health & education cess on tax.
// Example: ₹1,00,000 gain. STCG 20% = ₹20,000 + 4% cess ₹800 = ₹20,800. LTCG: within ₹1.25 lakh exemption = ₹0
// (if no other LTCG in that year).
import { kit } from '../../lib/kit.mjs';

const TH = { bg: '#1f3a2c', bg2: '#2a4a39', ink: '#f3f0e6', acc: '#f6d860', neg: '#f4a6a0', pos: '#a8e6a3', alt: '#9fd3f0', dim: '#b9c4bb', frame: '#7a5230' };
const CH = TH.ink, YEL = TH.acc, PINKC = TH.neg, GRNC = TH.pos, BLUEC = TH.alt, DIM = TH.dim;
function board(ctx, R, t) {
  const g = ctx.createRadialGradient(540, 820, 200, 540, 960, 1300);
  g.addColorStop(0, TH.bg2); g.addColorStop(1, TH.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = TH.frame; ctx.fillRect(0, 0, 1080, 26); ctx.fillRect(0, 0, 26, 1920); ctx.fillRect(1054, 0, 26, 1920); ctx.fillRect(0, 1700, 1080, 40);
}
const K = await kit(import.meta.url, { lead: 0.3, tail: 1.2, bg: board, cap: { c: CH, num: YEL, y: 1590, size: 80 } });
const { S, E, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp } = R;
const chalk = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const circle = (ctx, x, y, rx, ry, t0, t, c = PINKC, seed = 1) => strokePath(ctx, circlePts(x, y, rx, ry, 30), { w: 7, c, seed, prog: ss(clamp((t - t0) / 0.45)) });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot || -0.04 }); };
const kid = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85) => fig(ctx, { x, y: y - 90, s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: [[-16, -12], [16, 12]] });
const rect = (ctx, x, y, w, h, k, c = CH, seed = 4, wd = 7) => strokePath(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { w: wd, c, seed, close: k > 0.99, prog: k });
const box = (ctx, x, y, w, h, c, seed, k = 1) => { ctx.save(); ctx.globalAlpha = 0.08 * k; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.restore(); rect(ctx, x, y, w, h, k, c, seed); };
const tick = (ctx, x, y, k, s = 1, c = GRNC, seed = 3) => strokePath(ctx, [[x - 22 * s, y], [x - 6 * s, y + 18 * s], [x + 26 * s, y - 24 * s]], { w: 8 * s, c, seed, prog: k });
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// 12-month calendar grid; filled = how many months ticked (fractional ok)
function calendar(ctx, t, x0, y0, filled, k, o = {}) {
  const cw = o.cw || 200, chh = o.ch || 130;
  for (let i = 0; i < 12; i++) {
    const x = x0 + (i % 4) * cw, y = y0 + Math.floor(i / 4) * chh;
    rect(ctx, x, y, cw - 20, chh - 20, k, DIM, 200 + i, 4);
    text(ctx, 'M' + (i + 1), x + (cw - 20) / 2, y + 48, { size: 40, c: DIM, alpha: k });
    const f = clamp(filled - i);
    if (f > 0) tick(ctx, x + (cw - 20) / 2, y + 78, ss(f), 1.1, o.c || GRNC, 220 + i);
  }
}

function hook(ctx, t) { // 0
  const t0 = S(0);
  chalk(ctx, '₹1 LAKH PROFIT', 540, 300, t0, t, { size: 120, c: GRNC, dur: 0.4 });
  const tt = at(0, 'tax');
  chalk(ctx, 'TAX', 330, 520, tt, t, { size: 110, c: CH, dur: 0.2 });
  stamp(ctx, '₹20,000?', 680, 525, at(0, '₹20'), t, { size: 150, c: PINKC, rot: 0.03 });
  const tm = at(0, 'ek');
  if (t > tm) { // one missing calendar page
    const k = ss(clamp((t - tm) / 0.35));
    box(ctx, 360, 660, 360, 260, YEL, 30, k);
    text(ctx, '1 MAHINA', 540, 770, { size: 70, c: YEL, alpha: k });
    text(ctx, 'ki jaldi', 540, 860, { size: 60, c: CH, alpha: k });
  }
  const shock = t > at(0, '₹20');
  kid(ctx, t, 540, 1430 + (shock ? Math.abs(Math.sin((t - at(0, '₹20')) * 8)) * -22 : 0), shock ? 'shock' : 'grin', shock ? [[-150, -170], [150, -170]] : [[-60, 40], [140, -120]], 7, 0.75);
}

function sold(ctx, t) { // 1: broker app phone screen
  const t0 = S(1), k = ss(clamp((t - t0) / 0.4));
  const x = 240, y = 180, w = 600, h = 1000;
  box(ctx, x, y, w, h, CH, 40, k);
  strokePath(ctx, [[480, 220], [600, 220]], { w: 6, c: CH, seed: 41, prog: k });
  text(ctx, 'MY HOLDINGS', 540, 310, { size: 56, c: BLUEC, alpha: k });
  text(ctx, 'ABC Ltd (example)', 540, 400, { size: 50, c: DIM, alpha: k });
  chalk(ctx, 'Profit +₹1,00,000', 540, 510, t0 + 0.3, t, { size: 66, c: GRNC, dur: 0.35 });
  const tm = at(1, '11');
  text(ctx, 'Held:', 400, 640, { size: 60, c: CH, alpha: ramp(t, tm - 0.2, 0.2) });
  // counter 1..11
  const n = Math.max(1, Math.min(11, Math.round(1 + 10 * clamp((t - (tm - 0.6)) / 0.7))));
  if (t > tm - 0.6) text(ctx, `${n} mahine`, 620, 640, { size: 70, c: YEL });
  // SELL button
  const tb = at(1, 'bech');
  const pressed = t > tb;
  ctx.save(); ctx.globalAlpha = 0.25 * k; ctx.fillStyle = pressed ? PINKC : '#ffffff'; ctx.fillRect(330, 800, 420, 150); ctx.restore();
  rect(ctx, 330, 800, 420, 150, k, PINKC, 43);
  text(ctx, 'SELL', 540, 905, { size: 90, c: PINKC, alpha: k, scale: pressed ? lerp(0.85, 1, ss(clamp((t - tb) / 0.25))) : 1 });
  if (pressed) { // finger tap
    const kk = ss(clamp((t - tb + 0.25) / 0.25));
    strokePath(ctx, [[640 + 80 * (1 - kk), 1080 + 80 * (1 - kk)], [600, 930]], { w: 10, c: CH, seed: 44 });
    stamp(ctx, 'SOLD', 540, 1100, tb + 0.25, t, { size: 120, c: YEL, rot: -0.08 });
  }
}

function shortTerm(ctx, t) { // 2: calendar 11 months, short term 20%
  const t0 = S(2), k = ss(clamp((t - t0) / 0.4));
  text(ctx, '12 MAHINE SE KAM', 540, 200, { size: 80, c: CH, alpha: k });
  calendar(ctx, t, 150, 260, 11 * clamp((t - t0) / 1.0), k);
  const t11 = t0 + 1.0;
  if (t > t11) { text(ctx, '?', 840, 260 + 2 * 130 + 100, { size: 80, c: PINKC, alpha: ramp(t, t11, 0.2) }); }
  stamp(ctx, 'SHORT TERM', 540, 820, at(2, 'short'), t, { size: 120, c: BLUEC, rot: -0.03 });
  const tx = at(2, 'Tax');
  chalk(ctx, 'TAX', 380, 1010, tx, t, { size: 100, c: CH, dur: 0.2 });
  stamp(ctx, '20%', 640, 1020, at(2, '20'), t, { size: 190, c: PINKC, rot: 0.03 });
  if (t > at(2, '20') + 0.3) circle(ctx, 640, 960, 150, 95, at(2, '20') + 0.3, t, YEL, 48);
  kid(ctx, t, 930, 1460, 'sad', [[-60, 40], [60, 40]], 49, 0.5);
}

function bill(ctx, t) { // 3: receipt
  const t0 = S(3), k = ss(clamp((t - t0) / 0.4));
  const RX = 170, RW = 740, RY = 220;
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#fff'; ctx.fillRect(RX, RY, RW, 800); ctx.restore();
  strokePath(ctx, [[RX + RW, RY + 800], [RX + RW, RY], [RX, RY], [RX, RY + 800]], { w: 6, c: CH, seed: 70, prog: k });
  const zig = []; for (let i = 0; i <= 14; i++) zig.push([RX + i * RW / 14, RY + 800 + (i % 2 ? 24 : 0)]);
  if (k > 0.95) strokePath(ctx, zig, { w: 6, c: CH, seed: 71 });
  text(ctx, 'TAX BILL (11 mahine)', 540, RY + 80, { size: 58, c: BLUEC, alpha: k });
  strokePath(ctx, [[RX + 40, RY + 120], [RX + RW - 40, RY + 120]], { w: 4, c: DIM, seed: 72, prog: k });
  const row = (label, val, y, ts, c = CH) => {
    chalk(ctx, label, RX + 50, y, ts, t, { size: 60, c, align: 'left', dur: 0.3 });
    chalk(ctx, val, RX + RW - 50, y, ts + 0.15, t, { size: 64, c, align: 'right', dur: 0.3 });
  };
  row('Profit', '₹1,00,000', RY + 230, t0 + 0.1);
  row('STCG 20%', '₹20,000', RY + 360, at(3, '₹20'), YEL);
  row('Cess 4%', '₹800', RY + 490, at(3, 'plus'), CH);
  const tt = at(3, 'cess') + 0.3;
  strokePath(ctx, [[RX + 40, RY + 570], [RX + RW - 40, RY + 570]], { w: 5, c: CH, seed: 74, prog: ss(clamp((t - tt) / 0.3)) });
  row('TOTAL TAX', '₹20,800', RY + 680, tt + 0.1, PINKC);
  if (t > tt + 0.5) circle(ctx, RX + RW - 160, RY + 660, 150, 60, tt + 0.5, t, PINKC, 75);
  kid(ctx, t, 540, 1460, 'shock', [[-150, -150], [150, -150]], 81, 0.55);
}

function longTerm(ctx, t) { // 4: hold past 12 months
  const t0 = S(4), k = ss(clamp((t - t0) / 0.4));
  text(ctx, '12 MAHINE SE ZYADA', 540, 200, { size: 80, c: CH, alpha: k });
  const th = at(4, 'hold');
  calendar(ctx, t, 150, 260, 11 + clamp((t - (at(4, '12'))) / 0.5) + 0.0, k);
  if (t > th) { // +1 extra day tag
    const kk = pop(t, th, 0.3);
    text(ctx, '+1 din', 930, 690, { size: 56, c: YEL, scale: kk, alpha: clamp(kk * 2), rot: 0.1 });
  }
  stamp(ctx, 'LONG TERM', 540, 820, at(4, 'long'), t, { size: 130, c: GRNC, rot: -0.03 });
  // patient kid sitting with a clock
  const tw = at(4, 'wahi');
  strokePath(ctx, circlePts(260, 1150, 90, 90, 24), { w: 7, c: BLUEC, seed: 90, prog: ss(clamp((t - tw) / 0.4)) });
  const a = (t - t0) * 3;
  strokePath(ctx, [[260, 1150], [260 + 60 * Math.sin(a), 1150 - 60 * Math.cos(a)]], { w: 7, c: CH, seed: 91 });
  strokePath(ctx, [[260, 1150], [260 + 40 * Math.sin(a / 12), 1150 - 40 * Math.cos(a / 12)]], { w: 9, c: CH, seed: 92 });
  kid(ctx, t, 760, 1460, 'grin', [[-70, 40], [150, -150]], 93, 0.6);
}

function exempt(ctx, t) { // 5: 12.5% but first ₹1.25 lakh free
  const t0 = S(5), k = ss(clamp((t - t0) / 0.4));
  text(ctx, 'LTCG rate', 330, 230, { size: 70, c: CH, alpha: k });
  stamp(ctx, '12.5%', 720, 245, at(5, '12'), t, { size: 140, c: YEL, rot: 0 });
  // bar: exemption bucket up to ₹1.25 lakh, profit ₹1 lakh fills it
  const bx = 330, by = 1150, bw = 200, H125 = 600, H100 = 480;
  const tp = at(5, 'pehla');
  const kb = ss(clamp((t - tp) / 0.4));
  strokePath(ctx, [[bx - 30, by - H125], [bx + bw + 30, by - H125]], { w: 6, c: GRNC, seed: 100, prog: kb });
  strokePath(ctx, [[bx, by - H125], [bx, by], [bx + bw, by], [bx + bw, by - H125]], { w: 7, c: CH, seed: 101, prog: kb });
  text(ctx, '₹1.25 lakh', bx + bw + 60, by - H125 + 20, { size: 60, c: GRNC, align: 'left', alpha: kb });
  text(ctx, 'har saal', bx + bw + 60, by - H125 + 80, { size: 46, c: DIM, align: 'left', alpha: kb });
  const tf = at(5, 'profit');
  const fill = H100 * ss(clamp((t - tf) / 0.6));
  if (fill > 0) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = GRNC; ctx.fillRect(bx + 8, by - fill, bw - 16, fill - 4); ctx.restore();
    text(ctx, '₹1L', bx + bw / 2, by - fill / 2 + 20, { size: 62, c: '#1f3a2c' }); }
  stamp(ctx, 'TAX FREE', 720, 860, at(5, 'free'), t, { size: 120, c: GRNC, rot: -0.06 });
  text(ctx, 'Listed shares + equity MF', 540, 1260, { size: 44, c: DIM, alpha: ramp(t, t0 + 0.5, 0.3) });
  text(ctx, 'Rates: Budget 2024, FY 2026-27 mein bhi same', 540, 1320, { size: 40, c: DIM, alpha: ramp(t, t0 + 0.7, 0.3) });
}

function compare(ctx, t) { // 6: split screen 11 vs 12+
  const t0 = S(6), k = ss(clamp((t - t0) / 0.4));
  strokePath(ctx, [[540, 200], [540, 780]], { w: 5, c: DIM, seed: 110, prog: k });
  text(ctx, '11 MAHINE', 290, 280, { size: 76, c: PINKC, alpha: k });
  text(ctx, '12+ MAHINE', 790, 280, { size: 76, c: GRNC, alpha: k });
  text(ctx, 'Tax', 290, 470, { size: 60, c: CH, alpha: k });
  text(ctx, '₹20,800', 290, 600, { size: 110, c: PINKC, alpha: k });
  text(ctx, 'Tax', 790, 470, { size: 60, c: CH, alpha: k });
  stamp(ctx, '₹0', 790, 640, at(6, 'zero'), t, { size: 220, c: GRNC, rot: -0.05 });
  const tz = at(6, 'zero');
  if (t > tz + 0.3) { stamp(ctx, 'BACHAT ₹20,800', 540, 900, tz + 0.3, t, { size: 104, c: YEL, rot: -0.03 }); }
  text(ctx, '(agar us saal aur LTCG nahi hai)', 540, 1010, { size: 42, c: DIM, alpha: ramp(t, t0 + 0.4, 0.3) });
  kid(ctx, t, 290, 1440, 'sad', [[-60, 40], [60, 40]], 111, 0.5);
  kid(ctx, t, 790, 1440 + (t > tz ? -Math.abs(Math.sin((t - tz) * 7)) * 40 : 0), 'grin', [[-150, -170], [150, -170]], 112, 0.5);
}

function checkDate(ctx, t) { // 7: contract note with magnifier on buy date
  const t0 = S(7), k = ss(clamp((t - t0) / 0.4));
  box(ctx, 190, 220, 700, 640, CH, 120, k);
  text(ctx, 'CONTRACT NOTE', 540, 310, { size: 62, c: BLUEC, alpha: k });
  text(ctx, 'Buy date:', 260, 470, { size: 60, c: CH, align: 'left', alpha: k });
  text(ctx, '10 Jan', 820, 470, { size: 64, c: YEL, align: 'right', alpha: k });
  text(ctx, 'Sell after:', 260, 600, { size: 60, c: CH, align: 'left', alpha: k });
  text(ctx, '10 Jan +1 saal', 820, 600, { size: 56, c: GRNC, align: 'right', alpha: ramp(t, at(7, 'buy'), 0.3) });
  text(ctx, '(example)', 540, 790, { size: 40, c: DIM, alpha: k });
  const tb = at(7, 'buy');
  if (t > tb) { // magnifier slides onto buy date
    const kk = ss(clamp((t - tb) / 0.4)), mx = lerp(950, 720, kk), my = lerp(700, 455, kk);
    strokePath(ctx, circlePts(mx, my, 110, 110, 26), { w: 9, c: CH, seed: 121 });
    strokePath(ctx, [[mx + 78, my + 78], [mx + 170, my + 170]], { w: 16, c: CH, seed: 122 });
  }
  stamp(ctx, 'CHECK KARO', 540, 1030, at(7, 'check'), t, { size: 120, c: YEL, rot: -0.05 });
  kid(ctx, t, 540, 1460, 'neutral', [[-140, -120], [60, 40]], 123, 0.5);
}

function question(ctx, t) { // 8
  const t0 = S(8);
  chalk(ctx, 'AAPNE KABHI', 540, 280, t0, t, { size: 96, c: CH, dur: 0.3 });
  chalk(ctx, 'JALDI MEIN BECHA?', 540, 410, t0 + 0.3, t, { size: 100, c: YEL, dur: 0.4 });
  [['HAAN', 330, PINKC], ['NAHI', 750, GRNC]].forEach(([s, x, c], i) => { const k = pop(t, t0 + 0.6 + i * 0.2, 0.3); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 620); ctx.scale(k, k); strokePath(ctx, circlePts(0, 0, 150, 90, 24), { w: 7, c, seed: 130 + i }); text(ctx, s, 0, 24, { size: 72, c: CH }); ctx.restore(); });
  const tc = at(8, 'comment');
  if (t > tc) { const k = pop(t, tc, 0.3); ctx.save(); ctx.translate(480, 900); ctx.scale(k, k);
    strokePath(ctx, [[-260, -70], [260, -70], [260, 60], [-40, 60], [-90, 120], [-90, 60], [-260, 60]], { w: 7, c: CH, close: true, seed: 140 });
    text(ctx, 'COMMENT KARO', 0, 20, { size: 66, c: YEL }); ctx.restore(); }
  kid(ctx, t, 880, 1300, 'grin', [[-70, 40], [150, -150]], 141, 0.55);
}

await K.run([[0, hook], [S(1) - 0.12, sold], [S(2) - 0.12, shortTerm], [S(3) - 0.12, bill], [S(4) - 0.12, longTerm], [S(5) - 0.12, exempt], [S(6) - 0.12, compare], [S(7) - 0.12, checkDate], [S(8) - 0.12, question]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Advice nahi.' });
