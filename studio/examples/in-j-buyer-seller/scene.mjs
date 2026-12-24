// 7% Club Short (2 Jan 2027): every buy has a seller, so why does price go up? Hook family from viral Hindi/English trading
// Shorts ("Every buy has a seller. So why does price go up?", 161K, Dec 2026); own script and drawings. One scene per sentence.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Order book: education only. Prices are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const ASKS = [100.5, 100.4, 100.3, 100.2, 100.1], BIDS = [100.0, 99.9, 99.8, 99.7];
const QA = [38, 30, 26, 22, 18], QB = [20, 26, 30, 34];
const book = (eat = [0, 0, 0, 0, 0], y = 560, x = 540, refill = 0) => J.ladder(ctx0, x, y, [
  ...ASKS.map((p, i) => ({ p, q: QA[i] + (i >= 3 ? refill * 30 : 0), side: 'ask', k: 1 - eat[i] })), ...BIDS.map((p, i) => ({ p, q: QB[i], side: 'bid' }))]);
let ctx0;
function s0(ctx, t) { // Har khareed ke saamne, ek bikri hoti hai. To phir bhaav upar jaata kyun hai?
  const tk = at(0, 'khareed'), tb = at(0, 'bikri'), tu = at(0, 'upar');
  P.whale; man(ctx, t, 330, 1100, 'grin', [[-20, -10], [70, 40]], 11, 0.9, { c: GRN }); label(ctx, 'KHAREEDAAR', 330, 1330, GRN, { size: 44, alpha: ramp(t, tk, 0.3) });
  if (t > tb - 0.1) { man(ctx, t, 750, 1100, 'neutral', [[-70, -40], [20, 10]], 12, 0.9, { c: RED }); label(ctx, 'BECHNE WAALA', 750, 1330, RED, { size: 44, alpha: ramp(t, tb, 0.3) });
    P.slip(ctx, '1 SHARE', 540, 990 - Math.sin(t * 3) * 6, SLATE, pop(t, tb + 0.2, 0.3), 13); H.hit('click', tb + 0.2, 0.25); }
  w(ctx, '1 KHAREED = 1 BIKRI', 540, 330, S(0), t, { size: 84, c: NAVY });
  if (t > tu - 0.3) { P.arrow(ctx, 540, 820, 540, 520, GRN, ramp(t, tu - 0.3, 0.5), 14, 14); stamp(ctx, 'UPAR KYUN?', 540, 470, tu + 0.2, t, { size: 110, c: RED, why: 'turn' }); }
}
function s1(ctx, t) { // Jawaab hai, jaldi. Kaun zyada jaldi mein hai.
  const tj = at(1, 'jaldi'), tk = at(1, 'kaun');
  P.stopwatch(ctx, 540, 720, 170, clamp((t - S(1)) / 2.5), 'JALDI', pop(t, S(1), 0.4), 20);
  stamp(ctx, 'JALDI', 540, 330, tj, t, { size: 140, c: YEL });
  if (t > tk - 0.1) { J.runner(ctx, t, 320 + ((t - tk) * 140) % 200, 1250, 0.8, GRN, 'shock', 21); J.waiter(ctx, t, 820, 1250, 0.8, SLATE, 'smug', 22);
    label(ctx, 'JALDI MEIN', 330, 1450, GRN, { size: 44 }); label(ctx, 'AARAAM SE', 820, 1450, SLATE, { size: 44 }); }
}
function s2(ctx, t) { // Order book mein do line hoti hain. Bid, jo khareedna chahte hain. Ask, jo bechna chahte hain.
  ctx0 = ctx; const tb = at(2, 'bid'), ta = at(2, 'ask');
  w(ctx, 'ORDER BOOK', 540, 330, S(2), t, { size: 110, c: NAVY });
  ctx.save(); ctx.globalAlpha *= ramp(t, S(2) + 0.3, 0.5); book(); ctx.restore();
  if (t > tb - 0.1) { P.band(ctx, 220, 860, 560 + 5 * 74, 560 + 9 * 74, GRN, 0.15, ramp(t, tb, 0.4)); P.crowd(ctx, t, 140, 1460, 3, 110, 0.45, GRN, 'neutral', 0, 31); label(ctx, 'KHAREEDNA HAI', 250, 1300, GRN, { size: 38, alpha: ramp(t, tb, 0.3) }); }
  if (t > ta - 0.1) { P.band(ctx, 220, 860, 560, 560 + 5 * 74, RED, 0.15, ramp(t, ta, 0.4)); P.crowd(ctx, t, 720, 1460, 3, 110, 0.45, RED, 'neutral', 0, 34); label(ctx, 'BECHNA HAI', 830, 1300, RED, { size: 38, alpha: ramp(t, ta, 0.3) }); }
}
function s3(ctx, t) { // Jab tak dono intezaar karte hain, bhaav wahin atka rehta hai.
  ctx0 = ctx; const ti = at(3, 'intezaar'), ta = at(3, 'atka');
  book(); J.waiter(ctx, t, 150, 1450, 0.55, GRN, 'neutral', 41); J.waiter(ctx, t, 930, 1450, 0.55, RED, 'neutral', 42);
  P.clock(ctx, 540, 1350, 110, 10, (t - S(3)) * 40, pop(t, ti, 0.4), 43);
  if (t > ta - 0.1) { const y = 560 + 4.5 * 74; ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 8; ctx.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 8); ctx.strokeRect(222, y - 40, 636, 82); ctx.restore();
    stamp(ctx, 'BHAAV ATKA', 540, 330, ta, t, { size: 110, c: SLATE }); } else w(ctx, 'DONO INTEZAAR MEIN', 540, 330, S(3), t, { size: 78, c: NAVY });
}
function s4(ctx, t) { // Ab ek khareedaar ko, abhi chahiye. Wo market order daalta hai.
  const ta = at(4, 'abhi'), tm = at(4, 'market');
  J.runner(ctx, t, lerp(160, 520, ramp(t, S(4), 1.6)), 1180, 1.1, GRN, 'shock', 51);
  if (t > ta - 0.1) R.bubble(ctx, 560, 520, 430, 130, 'ABHI CHAHIYE!', pop(t, ta, 0.35), '#fff3d6', 52, 50);
  if (t > tm - 0.1) { P.pill(ctx, 'MARKET BUY', 820, 1000, GRN, pop(t, tm, 0.35), 44); H.hit('click', tm + 0.05, 0.3); }
  w(ctx, 'JALDBAAZ KHAREEDAAR', 540, 330, S(4), t, { size: 76, c: NAVY });
}
function s5(ctx, t) { // Wo sabse sasta ask kha jaata hai. Phir agla, phir agla.
  ctx0 = ctx; const tk = at(5, 'kha'); const t1 = at(5, 'phir'); const t2 = t1 + Math.max(0.5, (E(5) - t1) / 2);
  const eat = [0, 0, 0, clamp((t - t1) / 0.4), clamp((t - tk) / 0.4)]; eat[2] = clamp((t - t2) / 0.4);
  const ys = book(eat);
  const cur = t < t1 ? 4 : t < t2 ? 3 : 2; const yy = 560 + cur * 74 + 33; // the gobbler arrow eats the row it points at
  P.arrow(ctx, 120, 1320, 210, yy, GRN, ramp(t, S(5), 0.4), 12, 55); man(ctx, t, 110, 1460, 'grin', [[-20, -10], [150, 160]], 56, 0.6, { c: GRN });
  [tk, t1, t2].forEach((x, i) => { if (t > x) H.hit('pop', x + 0.03, 0.3); });
  stamp(ctx, t < t1 ? 'SABSE SASTA ASK' : 'PHIR AGLA', 540, 330, t < t1 ? tk : t1, t, { size: 84, c: RED, sfx: false });
}
function s6(ctx, t) { // Har khaali hoti seedhi par, bhaav ek kadam upar.
  const steps = 5, n = clamp((t - S(6)) / Math.max(1.2, E(6) - S(6) - 0.3)) * steps;
  for (let i = 0; i < steps; i++) { const x = 140 + i * 165, y = 1360 - i * 150; box(ctx, x, y, 165, 1460 - y, { fill: i < n ? '#cde8d6' : '#eef1f4', c: SLATE, lw: 4, seed: 60 + i });
    text(ctx, '₹' + (100.1 + i * 0.1).toFixed(2), x + 82, y + 60, { size: 34, c: i < n ? GRN : DIM }); }
  const k = Math.min(steps - 1, Math.floor(n)), f = n - Math.floor(n); const x = 220 + (k + (n >= steps ? 0 : f)) * 165, y = 1360 - k * 150;
  man(ctx, t, x, y - 160, 'grin', [[-60, -120], [60, 120]], 61, 0.62, { c: GRN, legs: [[-30, -20], [25, 40]] });
  w(ctx, 'EK KADAM UPAR', 540, 330, S(6), t, { size: 96, c: GRN }); if (n > 1) H.hit('click', S(6) + 0.5, 0.2);
}
function s7(ctx, t) { // Yaani bhaav khareedaar nahi, jaldbaaz khareedaar badhaata hai.
  const tn = at(7, 'nahi'), tj = at(7, 'jaldbaaz');
  J.waiter(ctx, t, 290, 1200, 0.9, SLATE, 'neutral', 71); P.pill(ctx, 'LIMIT ₹99.90', 290, 820, SLATE, pop(t, S(7) + 0.2, 0.3), 40);
  if (t > tn - 0.1) crossMark(ctx, 290, 680, clamp((t - tn) / 0.35), 2, 73);
  if (t > tj - 0.2) { J.runner(ctx, t, 780, 1200, 0.9, GRN, 'shock', 74); P.arrow(ctx, 780, 760, 780, 520, GRN, ramp(t, tj, 0.5), 14, 75); checkMark(ctx, 900, 620, clamp((t - tj - 0.3) / 0.3), 2, 76); }
  stamp(ctx, 'JALDBAAZ', 540, 330, tj, t, { size: 120, c: GRN, why: 'turn' });
}
function s8(ctx, t) { // Isliye breakout par dekho, upar ke ask kitni tezi se khatam ho rahe hain.
  const b = { x0: 70, x1: 610, top: 520, bot: 1300, min: 96, max: 106 };
  const cs = C.mk([98, 99.5, 98.6, 100.2, 99.1, 100.4, 99.6, 101.6, 103.2, 104.4], 81, { open: 97.5 });
  const tb = at(8, 'breakout'), tt = at(8, 'tezi');
  C.level(ctx, C.Y(100.6, b), b.x0, b.x1, { c: SLATE, w: 5 }); C.draw(ctx, cs, b, { n: 7 + clamp((t - tb) / 1.2) * 3, N: 10, bodyW: 0.6 });
  box(ctx, 650, 520, 370, 640, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 82 }); text(ctx, 'ASK', 835, 580, { size: 40, c: RED });
  for (let i = 0; i < 6; i++) { const k = 1 - clamp((t - tt - i * 0.18) / 0.25); const bw = 260 * k; ctx.save(); ctx.fillStyle = '#f6d2cd'; ctx.fillRect(700, 1080 - i * 80, bw, 54); ctx.restore(); if (k < 1 && k > 0) H.hit('pop', tt + i * 0.18, 0.15); }
  label(ctx, 'TEZI SE KHATAM', 835, 1230, RED, { size: 40, alpha: ramp(t, tt, 0.3) });
  w(ctx, 'BREAKOUT PAR DEKHO', 540, 330, S(8), t, { size: 80, c: NAVY }); man(ctx, t, 330, 1460, 'smug', [[-20, -10], [120, 110]], 83, 0.55);
}
function s9(ctx, t) { // Agar naye bechne waale, baar baar ask bhar dein, to chaal wahin ruk jaati hai.
  const b = { x0: 70, x1: 610, top: 520, bot: 1300, min: 96, max: 106 };
  const cs = C.mk([98, 99.5, 98.6, 100.2, 99.1, 100.4, 99.6, 100.5, 100.3, 100.5, 100.2], 91, { open: 97.5, wick: 0.6 });
  const tb = at(9, 'baar'), tr = at(9, 'ruk');
  C.level(ctx, C.Y(100.6, b), b.x0, b.x1, { c: SLATE, w: 5 }); C.draw(ctx, cs, b, { n: 7 + clamp((t - S(9)) / 2) * 4, N: 11, bodyW: 0.6 });
  box(ctx, 650, 520, 370, 640, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 92 }); text(ctx, 'ASK', 835, 580, { size: 40, c: RED });
  for (let i = 0; i < 6; i++) { const ph = ((t - S(9)) * 1.4 + i * 0.4) % 1; const bw = 260 * (0.4 + 0.6 * Math.abs(Math.sin(ph * Math.PI))); ctx.save(); ctx.fillStyle = '#f6d2cd'; ctx.fillRect(700, 1080 - i * 80, bw, 54); ctx.restore(); }
  if (t > tb - 0.1) for (let i = 0; i < 6; i++) P.slip(ctx, 'SELL', 760 + (i % 3) * 90, 650 + Math.floor(i / 3) * 120 + Math.sin(t * 4 + i) * 6, RED, 0.5 * pop(t, tb + i * 0.1, 0.25), 93 + i);
  P.crowd(ctx, t, 700, 1460, 3, 120, 0.45, RED, 'smug', 0, 99);
  if (t > tr - 0.1) { crossMark(ctx, 340, 760, clamp((t - tr) / 0.35), 3, 98); stamp(ctx, 'CHAAL RUKI', 540, 330, tr, t, { size: 110, c: RED }); } else w(ctx, 'NAYE SELLER', 540, 330, S(9), t, { size: 100, c: NAVY });
}
function s10(ctx, t) { // Yaad rakho. Bhaav wahi chalaata hai, jo intezaar nahi karta.
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
  const tc = at(10, 'chalaata'), ti = at(10, 'intezaar');
  for (let i = 0; i < 4; i++) J.waiter(ctx, t, 600 + i * 120, 1150, 0.55, SLATE, 'neutral', 101 + i);
  label(ctx, 'LINE MEIN', 780, 1340, SLATE, { size: 40 });
  if (t > tc - 0.2) { J.runner(ctx, t, lerp(140, 380, ramp(t, tc - 0.2, 1.2)), 1150, 0.75, GRN, 'grin', 106); P.arrow(ctx, 260, 820, 260, 560, GRN, ramp(t, tc, 0.5), 14, 107); }
  if (t > ti - 0.1) label(ctx, 'JO INTEZAAR NAHI KARTA', 540, 1450, GRN, { size: 56, alpha: ramp(t, ti, 0.3) });
}
function s11(ctx, t) { // Aap market order lagaate ho, ya limit? Comment karo.
  w(ctx, 'MARKET YA LIMIT?', 540, 330, S(11), t, { size: 96, c: NAVY });
  [['MARKET', GRN], ['LIMIT', BLUE]].forEach(([s, c], i) => P.pill(ctx, s, 330 + i * 420, 650, c, pop(t, S(11) + 0.3 + i * 0.2, 0.3), 60));
  man(ctx, t, 540, 960, 'neutral', [[-60, -150], [20, 10]], 111, 0.6); cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
