// 7% Club week Short (1 Jan): VWAP, the line big intraday players watch. "Indicators that really matter" is one of the strongest
// hook families in Hindi trading Shorts; own script and drawings. VWAP on screen is computed from the drawn candles.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'VWAP: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark, coinStack } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const PUR = '#7b4fc9';
// day 1: strong morning, pullback that touches VWAP, then up again
const upC = []; for (let i = 0; i < 30; i++) upC.push(+(i < 10 ? 100 + i * 0.9 : i < 17 ? 109 - (i - 10) * 0.72 : 104.4 + (i - 16) * 0.75).toFixed(2));
const upV = upC.map((_, i) => i < 3 ? 1 : i < 10 ? 0.6 : i < 17 ? 0.35 : 0.55);
const UP = C.mk(upC, 5, { vol: upV });
const vwap = cs => { let pv = 0, vv = 0; return cs.map(d => { const tp = (d.h + d.l + d.c) / 3; pv += tp * d.v; vv += d.v; return pv / vv; }); };
let UPW = vwap(UP); UP[16].l = Math.min(UP[16].l, UPW[16] - 0.08); UPW = vwap(UP); const TOUCH = 16;
// day 2: no direction, price keeps cutting the line
const chC = []; for (let i = 0; i < 30; i++) chC.push(+(100 + Math.sin(i * 0.85) * 1.1 + Math.sin(i * 2.3) * 0.3).toFixed(2));
const CHOP = C.mk(chC, 9); const CHW = vwap(CHOP);
const lineOf = (ws, b, N, n) => ws.slice(0, Math.max(1, Math.ceil(n))).map((v, i) => [C.X(i, b, N), C.Y(v, b)]);
const drawLine = (ctx, ws, b, N, n, wd = 8) => { const pts = lineOf(ws, b, N, n); if (pts.length > 1) strokePath(ctx, pts, { w: wd, c: PUR, seed: 3, amp: 0.2 }); };
const B1 = { x0: 90, x1: 990, top: 520, bot: 1180, min: 98.5, max: 115.5 };

function s0(ctx, t) { // Intraday mein bade khiladi ek line zaroor dekhte hain. Naam hai, VWAP.
  const tb = at(0, 'bade'); P.whale(ctx, t, 230, 1460, 0.75, 'smug', [[60, -60], [90, -30]], 11, pop(t, tb, 0.4));
  label(ctx, 'BADE KHILADI', 230, 1500, NAVY, { size: 40, alpha: ramp(t, tb, 0.3) });
  box(ctx, 400, 560, 600, 520, { fill: '#ffffff', c: SLATE, lw: 6, seed: 12 }); const b = { x0: 420, x1: 980, top: 590, bot: 1050, min: 98.5, max: 115.5 };
  const n = 1 + clamp((t - S(0)) / Math.max(1.2, at(0, 'line') - S(0))) * 29; C.draw(ctx, UP, b, { n, N: 30, bodyW: 0.6, wickW: 3 });
  const tl = at(0, 'line'); if (t > tl - 0.1) drawLine(ctx, UPW, b, 30, 30 * ramp(t, tl, 0.9), 7);
  w(ctx, 'EK LINE', 540, 330, S(0), t, { size: 100, c: NAVY }); const tv = at(0, 'vwap'); if (t > tv - 0.1) stamp(ctx, 'VWAP', 700, 1250, tv, t, { size: 140, c: PUR, why: 'turn' });
}
function s1(ctx, t) { // VWAP yaani, aaj ke din ka ausat bhaav, jismein har saude ka volume bhi gina jaata hai.
  w(ctx, 'AUSAT BHAAV', 540, 320, S(1), t, { size: 100, c: NAVY });
  // two trades on a scale: 10 shares at ₹100, 50 at ₹106. Plain average 103, weighted 105
  const ta = at(1, 'ausat'), tv = at(1, 'volume');
  [[100, 10, 280], [106, 50, 800]].forEach(([p, q, x], i) => { const k = pop(t, ta + i * 0.25, 0.35); if (k <= 0) return; P.pill(ctx, '₹' + p, x, 560, i ? GRN : BLUE, k, 56);
    const h = (t > tv ? q * 8 : 80) * k; box(ctx, x - 70, 1000 - h, 140, h, { fill: i ? '#cde8d6' : '#d6e4f5', c: SLATE, lw: 4, seed: 21 + i }); text(ctx, (t > tv ? q : '?') + ' SHARE', x, 1060, { size: 40, c: SLATE }); });
  const x = t > tv ? lerp(540, 715, ramp(t, tv + 0.3, 0.8)) : 540; if (t > ta + 0.5) { P.arrow(ctx, x, 1200, x, 1110, PUR, 1, 8, 25); P.pill(ctx, t > tv + 0.6 ? 'VWAP ₹105' : 'SEEDHA AUSAT ₹103', x, 1260, PUR, 1, 44); }
  label(ctx, 'VOLUME KA VAZAN', 540, 1380, PUR, { size: 48, alpha: ramp(t, tv, 0.3) });
}
function s2(ctx, t) { // Ye har subah, naye sire se shuru hoti hai.
  const ts = at(2, 'subah'); // a sun rising over the chart's left edge, then the line starts again
  const k = ramp(t, ts - 0.2, 0.8); ctx.save(); ctx.fillStyle = '#f2b233'; ctx.beginPath(); ctx.arc(200, 760 - 200 * k, 90, 0, Math.PI * 2); ctx.fill(); ctx.restore(); fillPoly(ctx, [[60, 780], [1020, 780], [1020, 840], [60, 840]], '#e7edf3', 31, 0.2);
  label(ctx, '9:15 AM', 200, 900, SLATE, { size: 50, alpha: k });
  const b = { x0: 120, x1: 1000, top: 960, bot: 1380, min: 98.5, max: 115.5 }; strokePath(ctx, [[540, 950], [540, 1390]], { w: 4, c: DIM, seed: 32, dash: [12, 10] });
  label(ctx, 'KAL', 330, 1430, DIM, { size: 40 }); label(ctx, 'AAJ', 770, 1430, PUR, { size: 40 });
  const half = { ...b, x1: 520 }; drawLine(ctx, UPW, half, 30, 30, 6); const nb = { ...b, x0: 560 }; const n = 30 * ramp(t, ts + 0.2, Math.max(0.8, E(2) - ts - 0.4)); C.draw(ctx, CHOP, nb, { n, N: 30, bodyW: 0.55, wickW: 2 }); drawLine(ctx, CHW, nb, 30, n, 6);
  stamp(ctx, 'NAYE SIRE SE', 540, 330, at(2, 'naye'), t, { size: 96, c: NAVY });
}
function s3(ctx, t) { // Bade fund aksar apni khareed ko, isi bhaav se taulte hain. VWAP se neeche khareeda, to achha sauda.
  P.whale(ctx, t, 220, 1460, 0.7, 'smug', [[70, -80], [90, -40]], 41, 1); label(ctx, 'BADA FUND', 220, 1500, NAVY, { size: 40 });
  C.draw(ctx, UP, B1, { N: 30, bodyW: 0.6, wickW: 3, dim: () => true }); drawLine(ctx, UPW, B1, 30, 30);
  const tt = at(3, 'taulte'); if (t > tt - 0.1) { P.slip(ctx, 'BUY', C.X(15, B1, 30), C.Y(UPW[15], B1) + 90, GRN, pop(t, tt, 0.3), 42); }
  const tn = at(3, 'neeche'); if (t > tn - 0.1) { const k = ramp(t, tn, 0.5); ctx.save(); ctx.globalAlpha *= 0.16 * k; ctx.fillStyle = GRN; ctx.beginPath(); ctx.moveTo(C.X(0, B1, 30), B1.bot); UPW.forEach((v, i) => ctx.lineTo(C.X(i, B1, 30), C.Y(v, B1))); ctx.lineTo(C.X(29, B1, 30), B1.bot); ctx.fill(); ctx.restore(); label(ctx, 'LINE KE NEECHE = SASTA', 620, 1240, GRN, { size: 48, alpha: k }); }
  const ta = at(3, 'achha'); if (t > ta - 0.1) { stamp(ctx, 'ACHHA SAUDA', 540, 330, ta, t, { size: 96, c: GRN }); checkMark(ctx, 890, 330, 1, 2, 43); } else w(ctx, 'FUND KA TARAAZU', 540, 330, S(3), t, { size: 88, c: NAVY });
}
function s4(ctx, t) { // Niyam seedha hai. Bhaav VWAP ke upar, to us din khareedaar mazboot. Neeche, to bechne waale.
  w(ctx, 'NIYAM', 540, 320, S(4), t, { size: 110, c: NAVY }); const yv = 900;
  strokePath(ctx, [[60, yv], [1020, yv]], { w: 10, c: PUR, seed: 51 }); text(ctx, 'VWAP', 960, yv - 30, { size: 40, c: PUR, align: 'right' });
  const tu = at(4, 'upar'), tn = at(4, 'neeche');
  if (t > tu - 0.1) { P.band(ctx, 60, 1020, 480, yv, GRN, 0.12, ramp(t, tu, 0.4)); P.crowd(ctx, t, 160, 820, 5, 110, 0.4, GRN, 'grin', 10, 52); label(ctx, 'KHAREEDAAR MAZBOOT', 540, 560, GRN, { size: 54, alpha: ramp(t, at(4, 'khareedaar'), 0.3) }); }
  if (t > tn - 0.1) { P.band(ctx, 60, 1020, yv, 1320, RED, 0.12, ramp(t, tn, 0.4)); P.crowd(ctx, t, 160, 1220, 5, 110, 0.4, RED, 'angry', 6, 53); label(ctx, 'BECHNE WAALE', 540, 990, RED, { size: 54, alpha: ramp(t, tn + 0.3, 0.3) }); }
}
function s5(ctx, t) { // Sabse achhi entry? Upar ke din mein, bhaav wapas VWAP tak aaye, use chhue, aur phir upar.
  w(ctx, 'SABSE ACHHI ENTRY?', 540, 330, S(5), t, { size: 84, c: NAVY });
  const tw = at(5, 'wapas'), tc = at(5, 'chhue'), tp = at(5, 'phir');
  const n = t < tw ? 10 : t < tc ? lerp(10, TOUCH + 1, ramp(t, tw, Math.max(0.6, tc - tw))) : t < tp ? TOUCH + 1 : lerp(TOUCH + 1, 30, ramp(t, tp, Math.max(0.8, E(5) - tp)));
  C.draw(ctx, UP, B1, { n, N: 30, bodyW: 0.6, wickW: 3 }); drawLine(ctx, UPW, B1, 30, n);
  if (t > tc - 0.1) { const x = C.X(TOUCH, B1, 30), y = C.Y(UPW[TOUCH], B1); ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 50 * pop(t, tc, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    P.pill(ctx, 'CHHUA', x, y + 110, YEL, pop(t, tc, 0.3), 44, NAVY); H.hit('click', tc + 0.03, 0.35); }
  if (t > tp) P.slip(ctx, 'BUY', C.X(TOUCH + 2, B1, 30) + 40, C.Y(UPW[TOUCH], B1) + 200, GRN, pop(t, tp, 0.3), 54);
}
function s6(ctx, t) { // Stop loss, VWAP ke thoda neeche.
  C.draw(ctx, UP, B1, { n: TOUCH + 3, N: 30, bodyW: 0.6, wickW: 3 }); drawLine(ctx, UPW, B1, 30, TOUCH + 3);
  const ys = C.Y(UPW[TOUCH] - 0.7, B1), ts = at(6, 'stop'); C.level(ctx, ys, B1.x0, B1.x1, { c: RED, w: 6, prog: ramp(t, ts, 0.5) });
  P.pill(ctx, 'SL', C.X(TOUCH + 6, B1, 30), ys, RED, pop(t, ts, 0.3), 50);
  const tt = at(6, 'thoda'); if (t > tt - 0.1) { P.arrow(ctx, C.X(TOUCH + 9, B1, 30), C.Y(UPW[TOUCH], B1), C.X(TOUCH + 9, B1, 30), ys - 8, SLATE, ramp(t, tt, 0.4), 5, 61); }
  stamp(ctx, 'THODA NEECHE', 540, 330, at(6, 'neeche'), t, { size: 96, c: RED });
}
function s7(ctx, t) { // Par jis din bhaav, VWAP ke upar neeche baar baar kaate, us din bazaar ki koi disha nahi hai.
  const n = 30 * clamp((t - S(7)) / Math.max(1.5, at(7, 'disha') - S(7))); C.draw(ctx, CHOP, B1 && { ...B1, min: 97, max: 103 }, { n, N: 30, bodyW: 0.6, wickW: 3 }); drawLine(ctx, CHW, { ...B1, min: 97, max: 103 }, 30, n);
  const b = { ...B1, min: 97, max: 103 }; let c = 0; for (let i = 1; i < Math.min(30, n); i++) { if ((CHOP[i].c - CHW[i]) * (CHOP[i - 1].c - CHW[i - 1]) < 0) { c++; const x = C.X(i, b, 30), y = C.Y(CHW[i], b); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
  label(ctx, c + ' BAAR KAATA', 540, 1260, RED, { size: 56, alpha: ramp(t, at(7, 'baar'), 0.3) });
  const td = at(7, 'disha'); if (t > td - 0.1) { stamp(ctx, 'DISHA NAHI', 540, 330, td, t, { size: 100, c: RED }); } else w(ctx, 'UPAR NEECHE', 540, 330, S(7), t, { size: 96, c: NAVY });
}
function s8(ctx, t) { // Us din ye line kaam nahi karegi. Us din kam trade, ya koi trade nahi.
  const tk = at(8, 'kaam'); C.draw(ctx, CHOP, { ...B1, min: 97, max: 103, bot: 1000 }, { N: 30, bodyW: 0.6, wickW: 3, dim: () => true }); drawLine(ctx, CHW, { ...B1, min: 97, max: 103, bot: 1000 }, 30, 30);
  if (t > tk - 0.1) crossMark(ctx, 540, 760, clamp((t - tk) / 0.35), 4, 71);
  const tc = at(8, 'kam'); if (t > tc - 0.1) { P.pill(ctx, 'KAM TRADE', 300, 1150, YEL, pop(t, tc, 0.3), 54, NAVY); }
  const tn = at(8, 'koi'); if (t > tn - 0.1) { P.pill(ctx, 'YA TRADE NAHI', 760, 1150, RED, pop(t, tn, 0.3), 54); man(ctx, t, 540, 1460, 'smug', [[-60, 20], [60, 20]], 72, 0.62); label(ctx, 'AARAAM', 760, 1340, DIM, { size: 44 }); }
  w(ctx, 'AAJ KAAM NAHI', 540, 330, S(8), t, { size: 96, c: NAVY });
}
function s9(ctx, t) { // Yaad rakho. VWAP din ka taraazu hai, bhavishyavaani nahi.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 320, S(9), t, { size: 96, c: NAVY });
  const tt = at(9, 'taraazu'), tb = at(9, 'bhavishyavaani');
  // a balance scale
  scaleIn(ctx, pop(t, tt - 0.1, 0.4), 300, 900, () => { const a = Math.sin(t * 1.5) * 0.06; strokePath(ctx, [[0, -220], [0, 200]], { w: 10, c: SLATE, seed: 81 }); strokePath(ctx, [[-100, 200], [100, 200]], { w: 10, c: SLATE, seed: 82 });
    ctx.save(); ctx.translate(0, -200); ctx.rotate(a); strokePath(ctx, [[-180, 0], [180, 0]], { w: 9, c: PUR, seed: 83 }); [-180, 180].forEach((x, i) => { strokePath(ctx, [[x, 0], [x - 60, 140]], { w: 3, c: SLATE, seed: 84 + i }); strokePath(ctx, [[x, 0], [x + 60, 140]], { w: 3, c: SLATE, seed: 86 + i }); fillPoly(ctx, [[x - 80, 140], [x + 80, 140], [x + 50, 180], [x - 50, 180]], '#c9a227', 88 + i, 0.3); }); ctx.restore(); });
  label(ctx, 'TARAAZU', 300, 1180, GRN, { size: 56, alpha: ramp(t, tt, 0.3) });
  if (t > tb - 0.1) { scaleIn(ctx, pop(t, tb, 0.4), 790, 860, () => { ctx.save(); const g = ctx.createRadialGradient(-30, -40, 10, 0, 0, 130); g.addColorStop(0, '#e9dcff'); g.addColorStop(1, '#8a6bc9'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      fillPoly(ctx, [[-110, 120], [110, 120], [80, 180], [-80, 180]], '#6b5a44', 91, 0.3); }); label(ctx, 'BHAVISHYAVAANI', 790, 1180, RED, { size: 46 }); crossMark(ctx, 790, 880, clamp((t - tb - 0.3) / 0.35), 3, 92); H.hit('error', tb + 0.3, 0.3); }
}
function s10(ctx, t) { // Aap intraday mein VWAP istemaal karte ho? Comment karo.
  w(ctx, 'VWAP USE KARTE HO?', 540, 330, S(10), t, { size: 84, c: NAVY });
  [['HAAN', GRN], ['NAHI', RED], ['AB KARUNGA', PUR]].forEach(([s, c], i) => P.pill(ctx, s, 200 + i * 340, 650, c, pop(t, S(10) + 0.3 + i * 0.15, 0.3), 50));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
