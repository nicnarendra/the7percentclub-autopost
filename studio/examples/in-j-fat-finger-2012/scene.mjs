// 7% Club Short (3 Jan 2027): the 5 Oct 2012 NSE fat-finger trade, told as a market-vs-limit-order lesson.
// Facts: NSE press release 5 Oct 2012 (Emkay Global, 59 erroneous orders, value over ₹650 crore, circuit 9:50:58, resumed 10:05);
// Business Standard 6 Oct 2012 (intended ₹65 crore basket, Nifty 5,773 to 4,888 in about two minutes, close 5,747). Drawn recreation.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Recreation of 5 Oct 2012 (NSE, Business Standard). Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble } = R;
const { w, stamp, man, label, cta, monitor } = H;
const P = props(R); const J = jk(R, H);
// Nifty that morning, minute by minute (illustrative shape on the real levels)
const DAY = [[0, 5770], [1, 5772], [2, 5773], [3, 5600], [4, 5250], [5, 4888], [6, 4900], [7, 4900], [8, 5600], [9, 5700], [10, 5730], [11, 5720], [12, 5747]];
const CB = { x0: 110, x1: 970, top: 560, bot: 1300, min: 4800, max: 5850 };
const yp = p => C.Y(p, CB), xp = i => C.X(i, CB, 13);
function axis(ctx) { [5700, 5300, 4900].forEach(p => { C.level(ctx, yp(p), CB.x0, CB.x1, { c: '#d5dbe2', w: 3 }); text(ctx, p.toLocaleString('en-IN'), CB.x0 + 60, yp(p) - 12, { size: 30, c: DIM }); }); }
function desk(ctx, t, x, y, mood, seed, scr) { // dealer at a trading desk
  monitor(ctx, x + 170, y - 170, 330, 220, seed, scr); man(ctx, t, x - 120, y, mood, [[60, 70], [80, 90]], seed + 3, 0.85);
  box(ctx, x - 230, y - 10, 620, 34, { fill: '#8a6a4a', c: '#6b5038', lw: 4, seed: seed + 4 });
}
function s0(ctx, t) { // 5 October, 2012. Subah ke 9 bajkar 49 minute. Nifty 2 minute mein, 900 point gir gaya.
  const t9 = at(0, 'subah'), tn = at(0, 'nifty'), tg = at(0, 'gir');
  if (t < tn) { box(ctx, 250, 560, 300, 330, { fill: '#ffffff', c: SLATE, lw: 6, seed: 11 }); ctx.save(); ctx.fillStyle = RED; ctx.fillRect(254, 564, 292, 80); ctx.restore();
    text(ctx, 'OCT 2012', 400, 620, { size: 44, c: '#fff' }); text(ctx, '5', 400, 830, { size: 170, c: CH, alpha: pop(t, S(0), 0.3) });
    P.clock(ctx, 770, 730, 150, 9, 49, pop(t, t9, 0.35), 12); label(ctx, '9:49 AM', 770, 960, NAVY, { size: 50, alpha: ramp(t, t9, 0.3) });
    w(ctx, 'EK AAM SUBAH', 540, 330, S(0), t, { size: 90, c: NAVY }); man(ctx, t, 540, 1380, 'neutral', [[-20, -10], [20, 10]], 13, 0.6); return; }
  axis(ctx); C.path(ctx, DAY.slice(0, 6), CB, 13, { prog: ramp(t, tn, Math.max(0.6, tg - tn + 0.4)), c: RED, w: 10 });
  stamp(ctx, '−900 POINT', 540, 330, tg, t, { size: 120, c: RED, why: 'turn' });
  if (t > tg) P.crowd(ctx, t, 640, 1460, 3, 120, 0.45, CH, 'shock', 1, 14);
}
function s1(ctx, t) { // Na koi khabar thi, na koi ghotaala.
  const tk = at(1, 'khabar'), tg = at(1, 'ghotaala');
  P.paper(ctx, 330, 900, 420, 520, ['AAJ KI', 'KHABAR?'], pop(t, S(1), 0.4), 21, -0.06);
  if (t > tk) crossMark(ctx, 330, 900, clamp((t - tk - 0.2) / 0.35), 3, 22);
  if (t > tg - 0.2) { box(ctx, 600, 690, 380, 420, { fill: '#e8d9b5', c: '#9b8457', lw: 6, seed: 23 }); text(ctx, 'SCAM FILE', 790, 760, { size: 46, c: '#6b5a33' });
    man(ctx, t, 790, 1010, 'worried', [[-50, -60], [50, 60]], 24, 0.45, { c: SLATE }); crossMark(ctx, 790, 900, clamp((t - tg - 0.1) / 0.35), 3, 25); }
  w(ctx, 'TO PHIR KYA HUA?', 540, 330, S(1), t, { size: 92, c: NAVY });
}
function s2(ctx, t) { // Ek broker ke dealer ko, ek client ke liye, ₹65 crore ke share bechne the.
  const tc = at(2, 'client'), t65 = at(2, '65');
  desk(ctx, t, 330, 1280, 'neutral', 31, (x, y, ww, hh) => { text(ctx, 'SELL', x + ww / 2, y + 70, { size: 44, c: RED }); text(ctx, '₹ 65 cr', x + ww / 2, y + 150, { size: 56, c: CH, alpha: ramp(t, t65, 0.3) }); });
  label(ctx, 'DEALER', 210, 1360, SLATE, { size: 40 });
  if (t > tc - 0.1) { bubble(ctx, 380, 520, 420, 120, '65 CRORE BECHO', pop(t, tc, 0.35), '#fff3d6', 32, 44); man(ctx, t, 880, 760, 'smug', [[-110, -40], [20, 10]], 33, 0.55, { c: NAVY }); label(ctx, 'CLIENT', 880, 900, NAVY, { size: 36 }); }
  w(ctx, '₹65 CRORE KA ORDER', 540, 330, S(2), t, { size: 84, c: NAVY });
}
function s3(ctx, t) { // Galti se order gaya, ₹650 crore ka. Ek zero zyada.
  const t650 = at(3, '650'), tz = at(3, 'zero');
  monitor(ctx, 540, 820, 760, 360, 41, (x, y, ww, hh) => {
    text(ctx, 'SELL ₹65', x + 470, y + 200, { size: 86, c: CH, align: 'right' });
    if (t > t650 - 0.2) { const k = pop(t, t650 - 0.2, 0.3); text(ctx, '0', x + 476, y + 200, { size: 86 * Math.max(0.2, k), c: RED, align: 'left' }); text(ctx, 'crore', x + 360, y + 290, { size: 50, c: DIM }); }
  });
  const press = Math.max(0, Math.sin((t - S(3)) * 9)) * (t < t650 ? 1 : 0);
  strokePath(ctx, [[760, 1300], [740, 1160 + press * 18]], { w: 22, c: '#e0b48a', seed: 42 }); box(ctx, 600, 1250, 300, 70, { fill: '#d9dde3', c: SLATE, lw: 4, seed: 43 });
  if (t > t650) H.hit('click', t650 - 0.15, 0.3);
  stamp(ctx, 'EK ZERO ZYADA', 540, 330, tz, t, { size: 104, c: RED, why: 'turn' });
}
function s4(ctx, t) { // Aur wo tha market order. Yaani, jo bhaav mile, usi par becho.
  const tm = at(4, 'market'), tj = at(4, 'jo');
  P.pill(ctx, 'MARKET SELL', 540, 620, RED, pop(t, tm, 0.35), 70);
  if (t > tj - 0.1) { const prices = ['₹500', '₹420', '₹300', '₹150', '₹40']; prices.forEach((p, i) => { const k = pop(t, tj + i * 0.22, 0.25); if (k > 0) { P.pill(ctx, p, 200 + i * 170, 900 + i * 60, i < 2 ? SLATE : RED, k, 40); checkMark(ctx, 200 + i * 170, 990 + i * 60, clamp((t - tj - i * 0.22 - 0.1) / 0.25), 1.1, 50 + i); } });
    label(ctx, 'JO BHAAV MILE, USI PAR', 540, 1420, RED, { size: 52, alpha: ramp(t, tj, 0.3) }); }
  w(ctx, 'MARKET ORDER', 540, 330, S(4), t, { size: 110, c: NAVY });
}
function s5(ctx, t) { // Order book ke khareedaar, ek ek karke khatam. Bade bade share, kaudiyon ke bhaav bike.
  const te = at(5, 'ek'), tb = at(5, 'bade');
  if (t < tb - 0.1) {
    const rows = [0, 1, 2, 3, 4, 5].map(i => ({ p: +(500 - i * 60).toFixed(0), q: 40 - i * 4, side: 'bid', k: 1 - clamp((t - te - i * 0.35) / 0.3) }));
    J.ladder(ctx, 540, 560, rows); for (let i = 0; i < 6; i++) if (t > te + i * 0.35) H.hit('pop', te + i * 0.35, 0.18);
    w(ctx, 'KHAREEDAAR KHATAM', 540, 330, S(5), t, { size: 88, c: RED }); return; }
  ['RELIANCE', 'BANK', 'INFRA', 'AUTO'].forEach((s, i) => { const k = ramp(t, tb + i * 0.25, 0.9); const y = lerp(500, 1150 + (i % 2) * 120, k); const x = 220 + i * 210;
    box(ctx, x - 90, y - 70, 180, 140, { fill: '#f6efe0', c: '#9b8457', lw: 5, seed: 51 + i }); text(ctx, s, x, y - 10, { size: 30, c: SLATE }); text(ctx, '₹2', x, y + 45, { size: 44, c: RED, alpha: ramp(t, tb + i * 0.25 + 0.6, 0.2) }); });
  P.crowd(ctx, t, 300, 1480, 4, 160, 0.45, GRN, 'grin', 1, 57); stamp(ctx, 'KAUDIYON KE BHAAV', 540, 330, at(5, 'kaudiyon'), t, { size: 90, c: RED });
}
function s6(ctx, t) { // Nifty, 5,700 se, kareeb 4,900 par aa gaya.
  axis(ctx); const t49 = at(6, '4'); C.path(ctx, DAY.slice(0, 6), CB, 13, { prog: ramp(t, S(6), Math.max(0.8, t49 - S(6))), c: RED, w: 10 });
  P.pill(ctx, '5,773', xp(2), yp(5773) - 70, SLATE, pop(t, S(6) + 0.2, 0.3), 40); P.pill(ctx, '4,888', xp(5) + 40, yp(4888) + 80, RED, pop(t, t49, 0.3), 46);
  man(ctx, t, xp(5) + 230, 1460, 'cry', [[-60, -150], [60, 150]], 61, 0.5);
  w(ctx, '5,700 SE 4,900', 540, 330, S(6), t, { size: 100, c: RED });
}
function s7(ctx, t) { // Circuit laga, aur trading kareeb 15 minute ruki.
  const tc = at(7, 'circuit'), t15 = at(7, '15');
  box(ctx, 140, 560, 400, 520, { fill: '#e9ecf0', c: SLATE, lw: 6, seed: 71 }); const on = t > tc + 0.3; strokePath(ctx, on ? [[340, 820], [340, 680]] : [[340, 820], [440, 700]], { w: 26, c: on ? RED : GRN, seed: 72 });
  ctx.save(); ctx.fillStyle = SLATE; ctx.beginPath(); ctx.arc(340, 820, 30, 0, 7); ctx.fill(); ctx.restore(); if (t > tc + 0.3) H.hit('drop', tc + 0.3, 0.5, 'turn');
  label(ctx, 'TRADING BAND', 340, 1010, RED, { size: 40, alpha: on ? 1 : 0 });
  P.stopwatch(ctx, 780, 780, 150, clamp((t - t15) / 2), '15 MIN', pop(t, t15, 0.35), 73);
  for (let i = 0; i < 4; i++) J.waiter(ctx, t, 230 + i * 200, 1420, 0.5, SLATE, 'worried', 74 + i);
  stamp(ctx, 'CIRCUIT', 540, 330, tc, t, { size: 130, c: RED, sfx: false });
}
function s8(ctx, t) { // Shaam tak Nifty, wapas 5,700 ke upar band hua. Par un 2 minuton mein, jo bika, wo bahut neeche bika.
  axis(ctx); const tp = at(8, 'par'); C.path(ctx, DAY, CB, 13, { prog: ramp(t, S(8), Math.max(1, tp - S(8) - 0.2)), c: NAVY, w: 9 });
  P.pill(ctx, 'CLOSE 5,747', xp(12) - 110, yp(5747) - 70, GRN, pop(t, tp - 0.4, 0.3), 38);
  if (t > tp - 0.1) { P.band(ctx, xp(2.6), xp(7.4), CB.top, CB.bot, RED, 0.16, ramp(t, tp, 0.4)); label(ctx, '2 MINUTE', xp(5), CB.top + 40, RED, { size: 40 });
    man(ctx, t, xp(5), 1470, 'sad', [[-30, -20], [30, 20]], 81, 0.5); P.pill(ctx, 'BIK CHUKA', xp(5), 1500, RED, pop(t, at(8, 'neeche'), 0.3), 34); }
  w(ctx, t < tp ? 'SHAAM TAK WAPAS' : 'PAR NUKSAAN HO CHUKA', 540, 330, t < tp ? S(8) : tp, t, { size: 80, c: t < tp ? GRN : RED });
}
function s9(ctx, t) { // Sabak? Bade order aur stop loss mein, limit lagaao. Taaki bhaav aapki had se bahar na jaaye.
  const tl = at(9, 'limit'), th = at(9, 'had');
  const b = { x0: 110, x1: 970, top: 560, bot: 1300, min: 90, max: 110 };
  const fall = [[0, 106], [1, 104], [2, 103], [3, 101], [4, 99], [5, 97.6], [6, 97.2], [7, 97.4]];
  C.level(ctx, C.Y(97, b), b.x0, b.x1, { c: BLUE, w: 10, prog: ramp(t, tl, 0.5) }); P.pill(ctx, 'LIMIT ₹97', 820, C.Y(97, b) + 70, BLUE, pop(t, tl, 0.3), 42);
  C.path(ctx, fall, b, 8, { prog: ramp(t, S(9) + 0.3, 2), c: CH, w: 9 });
  if (t > th - 0.1) { P.band(ctx, b.x0, b.x1, C.Y(97, b), b.bot, RED, 0.1, ramp(t, th, 0.4)); crossMark(ctx, 540, 1180, clamp((t - th) / 0.35), 2, 91); label(ctx, 'IS SE NEECHE NAHI', 540, 1450, BLUE, { size: 50 }); }
  stamp(ctx, 'SABAK: LIMIT', 540, 330, S(9) + 0.1, t, { size: 110, c: BLUE, why: 'turn' });
}
function s10(ctx, t) { // Aap stop loss, market par lagaate ho, ya limit par? Comment karo.
  w(ctx, 'MARKET YA LIMIT?', 540, 330, S(10), t, { size: 96, c: NAVY });
  [['SL-MARKET', RED], ['SL-LIMIT', BLUE]].forEach(([s, c], i) => P.pill(ctx, s, 300 + i * 480, 650, c, pop(t, S(10) + 0.3 + i * 0.2, 0.3), 54));
  man(ctx, t, 540, 960, 'neutral', [[-60, -150], [20, 10]], 101, 0.6); cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
