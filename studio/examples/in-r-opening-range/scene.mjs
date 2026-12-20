// 7% Club week Short (23 Dec): the opening-range trap. Own script and drawings; topic seen across top Hindi trading Shorts
// ("pehli candle pe trade mat karo"). Every sentence has its own scene: clock and trap, order rush, big player, wait, range, breakout, retest, stop, mirror, newspaper, CTA.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Opening range: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);

// one intraday chart reused across the lesson: 3 candles inside the first 15 min, then a breakout and a retest
const DAY = [...C.mk([100.6], 3, { open: 100, wick: 0.4 }), { o: 100.6, c: 99.4, h: 101.2, l: 98.9 }, { o: 99.4, c: 100.3, h: 100.8, l: 99.1 },
  ...C.mk([100.1, 100.7, 101.6, 102.2, 101.5, 101.25, 102.4, 103.2, 104, 103.6, 104.8], 9, { wick: 0.3 })];
const RH = 101.2, RL = 98.9, CB = { x0: 90, x1: 990, top: 520, bot: 1300, min: 97.6, max: 105.4 }, CN = DAY.length + 1;
const ry = p => C.Y(p, CB);

function s0(ctx, t) { // Subah 9:15. Pehli candle badi hari bani, aur aapne turant khareed liya? Yahin zyaadatar log phanste hain.
  P.clock(ctx, 220, 360, 120, 9, 15 + clamp((t - S(0)) / 0.8) * 0, pop(t, S(0), 0.35)); label(ctx, '9:15 AM', 220, 540, NAVY, { size: 54, alpha: ramp(t, S(0), 0.3) });
  const tb = at(0, 'pehli'), tk = at(0, 'khareed'), tp = at(0, 'yahin');
  const B = { x0: 520, x1: 1000, top: 260, bot: 1120, min: 96, max: 106 };
  const grow = clamp((t - tb) / 0.9); const big = { o: 99, c: lerp(99, 104.5, grow), h: lerp(99, 105, grow), l: 98.6 };
  const fall = clamp((t - tp + 0.2) / 0.8); const cs = [big]; if (fall > 0) cs.push({ o: 104.5, c: lerp(104.5, 97, fall), h: 104.7, l: lerp(104.5, 96.6, fall) });
  if (t > tb) C.draw(ctx, cs, B, { N: 3, bodyW: 0.7, wickW: 9 });
  if (t > tk - 0.1) { P.slip(ctx, 'BUY', 330, 780, GRN, pop(t, tk, 0.3), 441, -0.08); H.hit('click', tk + 0.05, 0.25); }
  man(ctx, t, 300, 1430, fall > 0.3 ? 'shock' : t > tk ? 'grin' : 'happy', fall > 0.3 ? [[-110, -150], [110, -150]] : [[60, -120], [-20, 10]], 7, 0.75, { lean: fall > 0.3 ? -10 : 0 });
  if (fall > 0.3) R.marks(ctx, 300, 1040, 1.2, 5);
  stamp(ctx, 'TRAP!', 760, 1290, tp + 0.4, t, { size: 150, c: RED, rot: -0.08, sfx: 'error', gain: 0.45, why: 'turn' });
}
function s1(ctx, t) { // Bazaar khulte hi, raat bhar ke saare order ek saath aate hain. Isliye pehli 5 minute ki candle, aksar jhoothi tezi dikhati hai.
  w(ctx, 'RAAT BHAR KE ORDER', 540, 280, S(1), t, { size: 70, c: NAVY });
  // a door (market gate) opens and slips fly in
  const td = S(1) + 0.2, k = ramp(t, td, 0.6);
  box(ctx, 380, 420, 320, 460, { fill: '#e7edf3', c: SLATE, lw: 7, seed: 51 }); text(ctx, 'NSE', 540, 470, { size: 40, c: SLATE });
  box(ctx, 390, 500, 150 * (1 - k * 0.8), 370, { fill: '#9aa9b8', c: SLATE, lw: 5, seed: 52 }); box(ctx, 690 - 150 * (1 - k * 0.8), 500, 150 * (1 - k * 0.8), 370, { fill: '#9aa9b8', c: SLATE, lw: 5, seed: 53 });
  const tr = at(1, 'saare');
  for (let i = 0; i < 12; i++) { const t0 = tr + i * 0.09, q = clamp((t - t0) / 0.7); if (q <= 0) continue; const side = i % 3 === 2 ? 'SELL' : 'BUY';
    const sx = i % 2 ? 1120 : -120, sy = 560 + (i * 97) % 380; P.slip(ctx, side, lerp(sx, 470 + (i % 4) * 50, q), lerp(sy, 600 + (i % 5) * 50, q), side === 'BUY' ? GRN : RED, 0.7, 460 + i, (i % 5 - 2) * 0.1); }
  if (t > tr) H.hit('click', tr + 0.1, 0.18);
  const tj = at(1, 'jhoothi'); if (t > at(1, 'isliye') - 0.1) { const B = { x0: 300, x1: 780, top: 940, bot: 1380, min: 98, max: 106 };
    C.draw(ctx, [{ o: 99, c: lerp(99, 105, ramp(t, at(1, 'isliye'), 0.8)), h: lerp(99, 105.5, ramp(t, at(1, 'isliye'), 0.8)), l: 98.7 }], B, { N: 1, bodyW: 0.28, wickW: 8 });
    label(ctx, '5 MIN', 860, 1180, DIM, { size: 44, alpha: ramp(t, at(1, 'isliye'), 0.3) }); }
  stamp(ctx, 'JHOOTHI TEZI?', 540, 1460, tj, t, { size: 96, c: RED, rot: -0.04 });
}
function s2(ctx, t) { // Bade khiladi isi bheed ko dekhte hain. Bhaav upar gaya, chhote khareedaar aaye, aur phir wahi bhaav neeche.
  P.whale(ctx, t, 870, 1100, 1.15, 'smug', [[-60, -60], [50, 40]], 421, ramp(t, S(2), 0.4)); label(ctx, 'BADA KHILADI', 870, 1240, NAVY, { size: 40, alpha: ramp(t, S(2), 0.4) });
  const tu = at(2, 'upar'), tc = at(2, 'chhote'), tn = at(2, 'neeche');
  const pts = [[0, 100], [2, 101], [4, 103.6], [5, 104.2], [7, 101], [9, 97.6]]; const B = { x0: 90, x1: 690, top: 360, bot: 900, min: 96, max: 106 };
  const pr = clamp((t - tu + 0.3) / 1.0) * 0.62 + clamp((t - tn + 0.2) / 0.7) * 0.38; C.path(ctx, pts, B, 10, { prog: pr, c: pr > 0.7 ? RED : GRN, w: 10 });
  P.crowd(ctx, t, 120, 1430, 5, 100, 0.5, GRN, t > tn + 0.3 ? 'cry' : t > tc ? 'grin' : 'neutral', t > tc && t < tn ? 10 : 0, 410);
  if (t > tc - 0.1 && t < tn) label(ctx, 'CHHOTE KHAREEDAAR', 330, 1060, GRN, { size: 38, alpha: ramp(t, tc, 0.3) });
  if (t > tn) { P.arrow(ctx, 560, 640, 640, 860, RED, ramp(t, tn, 0.4), 12, 361); stamp(ctx, 'BECH DIYA', 380, 1060, tn + 0.15, t, { size: 74, c: RED, sfx: 'drop', gain: 0.45, why: 'turn' }); }
}
function s3(ctx, t) { // To kya karein? Pehle 15 minute, bas dekho. Koi trade nahi.
  w(ctx, 'TO KYA KAREIN?', 540, 280, S(3), t, { size: 84, c: NAVY });
  const t15 = at(3, 'pehle'); P.stopwatch(ctx, 540, 720, 230, clamp((t - t15) / (E(3) - t15)), '15 MIN', pop(t, t15, 0.35));
  const tb = at(3, 'dekho'); if (t > tb - 0.1) { man(ctx, t, 260, 1440, 'neutral', [[-30, -150], [30, -150]], 9, 0.7); // hands near eyes = watching
    label(ctx, 'SIRF DEKHO', 260, 1050, BLUE, { size: 50, alpha: ramp(t, tb, 0.3) }); }
  const tt = at(3, 'trade'); if (t > tt - 0.1) { P.slip(ctx, 'BUY', 820, 1180, GRN, pop(t, tt, 0.3), 470); crossMark(ctx, 820, 1180, clamp((t - tt - 0.2) / 0.35), 2.4, 471); H.hit('error', tt + 0.25, 0.3); }
}
function chart(ctx, t, n, o = {}) { C.draw(ctx, DAY, CB, { n, N: CN, bodyW: 0.6, wickW: 6, dim: o.dim }); }
function s4(ctx, t) { // 15 minute ka sabse ooncha bhaav, aur sabse neecha bhaav, chart par line se mark karo. Ye hai opening range.
  chart(ctx, t, clamp((t - S(4)) / 0.6) * 3);
  const th = at(4, 'ooncha'), tl = at(4, 'neecha'), to = at(4, 'opening');
  if (t > th - 0.1) { C.level(ctx, ry(RH), 90, 990, { c: GRN, w: 7, prog: ramp(t, th, 0.5) }); label(ctx, 'HIGH', 960, ry(RH) - 22, GRN, { size: 40, align: 'right', alpha: ramp(t, th, 0.3) }); }
  if (t > tl - 0.1) { C.level(ctx, ry(RL), 90, 990, { c: RED, w: 7, prog: ramp(t, tl, 0.5) }); label(ctx, 'LOW', 960, ry(RL) + 52, RED, { size: 40, align: 'right', alpha: ramp(t, tl, 0.3) }); }
  P.band(ctx, 90, 990, ry(RH), ry(RL), YEL, 0.22, ramp(t, to, 0.6));
  stamp(ctx, 'OPENING RANGE', 540, 380, to, t, { size: 92, c: YEL, why: 'turn' });
}
function frame(ctx, t) { C.level(ctx, ry(RH), 90, 990, { c: GRN, w: 6 }); C.level(ctx, ry(RL), 90, 990, { c: RED, w: 6 }); P.band(ctx, 90, 990, ry(RH), ry(RL), YEL, 0.18); }
function s5(ctx, t) { // Ab intezaar karo. Bhaav range ke upar, candle band hokar nikle, tabhi dhyaan do.
  frame(ctx, t); w(ctx, 'INTEZAAR...', 540, 330, S(5), t, { size: 80, c: NAVY });
  const tb = at(5, 'candle'); chart(ctx, t, 3 + clamp((t - S(5)) / Math.max(0.5, tb - S(5))) * 4 + clamp((t - tb) / 0.8) * 1);
  const tc = at(5, 'band'); if (t > tc) { const x = C.X(7, CB, CN); box(ctx, x - 40, ry(102.5), 80, ry(101.3) - ry(102.5) + 20, { c: YEL, lw: 6, seed: 81, prog: ramp(t, tc, 0.4) });
    label(ctx, 'CLOSE UPAR', x, ry(102.5) - 40, GRN, { size: 44, alpha: ramp(t, tc, 0.3) }); }
  const td = at(5, 'dhyaan'); checkMark(ctx, 880, 1380, clamp((t - td) / 0.35), 2, 82); if (t > td) H.hit('pop', td + 0.05, 0.3);
}
function s6(ctx, t) { // Aur behtar, bhaav wapas aakar us line ko chhue, aur phir upar jaaye. Ise kehte hain, retest.
  frame(ctx, t); const tw = at(6, 'wapas'), tu = at(6, 'upar'); chart(ctx, t, 8 + clamp((t - tw + 0.2) / 0.9) * 2 + clamp((t - tu) / 1.2) * 5);
  if (t > at(6, 'chhue')) { const x = C.X(9, CB, CN), y = ry(RH); ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 60 * ramp(t, at(6, 'chhue'), 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  stamp(ctx, 'RETEST', 300, 400, at(6, 'retest'), t, { size: 120, c: BLUE, rot: -0.06, why: 'turn' });
  if (t > tu) man(ctx, t, 900, 1450, 'grin', [[-110, -160], [100, -150]], 11, 0.55, { c: GRN });
}
function s7(ctx, t) { // Stop loss, range ke andar. Agar bhaav wapas range mein ghus gaya, to breakout jhootha tha. Bahar niklo.
  const B = { ...CB }; frame(ctx, t);
  // a failed breakout: pokes above, then sinks back into the range
  const FB = [...DAY.slice(0, 7), { o: 101.25, c: 102.2, h: 102.5, l: 101.1 }, { o: 102.2, c: 101.6, h: 102.4, l: 101.4 }, { o: 101.6, c: 100.2, h: 101.7, l: 99.9 }, { o: 100.2, c: 99.6, h: 100.5, l: 99.3 }];
  const ts = at(7, 'stop'), tg = at(7, 'ghus'); C.draw(ctx, FB, B, { n: 8 + clamp((t - tg + 0.4) / 1.0) * 3, N: CN, bodyW: 0.6, wickW: 6 });
  if (t > ts - 0.1) { C.level(ctx, ry(100.1), 90, 990, { c: RED, w: 8, dash: [10, 8], prog: ramp(t, ts, 0.4) }); P.pill(ctx, 'STOP LOSS', 820, ry(100.1) + 70, RED, pop(t, ts, 0.3), 38); }
  const tj = at(7, 'jhootha'); if (t > tj - 0.1) { crossMark(ctx, C.X(8, B, CN), ry(103.4), clamp((t - tj) / 0.35), 2, 91); label(ctx, 'JHOOTHA BREAKOUT', 540, 420, RED, { size: 60, alpha: ramp(t, tj, 0.3) }); }
  const tx = at(7, 'bahar'); if (t > tx - 0.2) { const k = ramp(t, tx, 0.7); man(ctx, t, lerp(560, 1000, k), 1450, 'worried', [[60, -40], [80, 20]], 12, 0.6, { lean: 12 });
    stamp(ctx, 'EXIT', 300, 1420, tx, t, { size: 110, c: RED, sfx: 'drop', gain: 0.45 }); }
}
function s8(ctx, t) { // Neeche ki taraf bhi yahi niyam, bas ulta.
  ctx.save(); const k = ramp(t, S(8), 0.6); ctx.translate(540, 910); ctx.scale(1, lerp(1, -1, k)); ctx.translate(-540, -910);
  frame(ctx, t); chart(ctx, t, 16); ctx.restore();
  stamp(ctx, 'ULTA', 540, 400, at(8, 'ulta'), t, { size: 150, c: RED, rot: 0.05, sfx: 'pop', gain: 0.4 });
  if (k > 0.5) { label(ctx, 'LOW TOOTE = SELL', 540, 1420, RED, { size: 54, alpha: ramp(t, S(8) + 0.6, 0.3) }); }
}
function s9(ctx, t) { // Yaad rakho. Pehli candle khabar hai, signal nahi.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); const tk = at(9, 'khabar'), ts = at(9, 'signal');
  P.paper(ctx, 330, 720, 480, 520, ['PEHLI', 'CANDLE'], pop(t, tk - 0.2, 0.4), 341, -0.06); label(ctx, 'KHABAR', 330, 1060, BLUE, { size: 56, alpha: ramp(t, tk, 0.3) });
  if (t > ts - 0.2) { const k = pop(t, ts - 0.1, 0.35); scaleIn(ctx, k, 800, 720, () => { box(ctx, -150, -150, 300, 300, { fill: '#ffffff', c: GRN, lw: 6, seed: 95 }); text(ctx, 'BUY', 0, 20, { size: 90, c: GRN }); });
    crossMark(ctx, 800, 720, clamp((t - ts - 0.15) / 0.35), 4, 96); label(ctx, 'SIGNAL NAHI', 800, 960, RED, { size: 52, alpha: ramp(t, ts, 0.3) }); }
  w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 90, c: NAVY });
  if (t > ts + 0.3) man(ctx, t, 540, 1450, 'smug', [[-40, -150], [40, 10]], 13, 0.6);
}
function s10(ctx, t) { // Aap subah pehli candle pe trade karte ho, ya rukte ho? Comment karo.
  P.clock(ctx, 540, 520, 170, 9, 15, pop(t, S(10), 0.35), 301);
  P.pill(ctx, 'TRADE', 300, 850, GRN, pop(t, at(10, 'trade'), 0.3), 56); P.pill(ctx, 'RUKO', 780, 850, BLUE, pop(t, at(10, 'rukte'), 0.3), 56);
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
