// 7% Club week Short (28 Dec): Fibonacci retracement, how to draw it and where it fails. A perennial top topic in Hindi trading
// Shorts; own script, own drawings. One chart leg (100 to 120) is reused so the levels stay put; each sentence acts on it.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Fibonacci retracement: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const GOLD = '#c9a227';
const LEG = C.mk([101.5, 104, 103.2, 106.5, 109.8, 108.9, 112.6, 116, 115.1, 118.4, 120], 4, { open: 100, wick: 0.25 });
LEG[0].l = 99.6; LEG[10].h = 120.4;
const LO = 99.6, HI = 120.4, lv = f => HI - (HI - LO) * f;
const B = { x0: 80, x1: 1000, top: 470, bot: 1300, min: 96, max: 123 }, N = 20, Y = p => C.Y(p, B), X = i => C.X(i, B, N);
const LV = [[0.382, '38.2%', BLUE], [0.5, '50%', SLATE], [0.618, '61.8%', GOLD]];
function levels(ctx, t, t0 = -9, o = {}) { LV.forEach(([f, s, c], i) => { const k = ramp(t, t0 + i * 0.35, 0.5); if (k <= 0) return; C.level(ctx, Y(lv(f)), 80, 1000, { c, w: 6, prog: k });
  label(ctx, s, 990, Y(lv(f)) - 14, c, { size: 36, align: 'right', alpha: k }); }); }
const leg = (ctx, n = 11, dim) => C.draw(ctx, LEG, B, { n, N, bodyW: 0.6, dim });
function after(ctx, t, closes, t0, dur, seed, o = {}) { const cs = C.mk(closes, seed, { open: 120, wick: 0.3 }); if (o.last) cs[cs.length - 1] = o.last;
  C.draw(ctx, [...LEG, ...cs], B, { n: 11 + clamp((t - t0) / dur) * cs.length, N, bodyW: 0.6, dim: o.dim }); return cs; }

function s0(ctx, t) { // Trend mein bhaav seedha nahi chalta. Upar jaata hai, thoda peechhe aata hai, phir upar. Sawaal ye hai, kitna peechhe?
  const tu = at(0, 'upar'), tp = at(0, 'peechhe'), tf = at(0, 'phir');
  const pts = [[0, 100], [5, 112], [7, 107], [12, 120]]; const pr = clamp((t - tu + 0.3) / 0.6) / 3 + clamp((t - tp) / 0.6) / 3 + clamp((t - tf) / 0.6) / 3;
  C.path(ctx, pts, B, 14, { prog: pr, c: SLATE, w: 11 });
  if (pr > 0) { const [a, v] = C.tipOf(pts, Math.max(0.001, pr)); man(ctx, t, C.X(a, B, 14), C.Y(v, B) - 4, 'happy', [[-60, -60], [60, -60]], 5, 0.4, { lean: pr > 0.34 && pr < 0.66 ? -14 : 10 }); }
  const tk = at(0, 'kitna'); if (t > tk - 0.1) { P.arrow(ctx, 740, C.Y(112, B, 14), 740, C.Y(107.4, B), RED, ramp(t, tk, 0.4), 8, 21); scaleIn(ctx, pop(t, tk, 0.35), 540, 320, () => text(ctx, 'KITNA PEECHHE?', 0, 0, { size: 86, c: RED })); H.hit('pop', tk + 0.05, 0.35, 'turn'); }
}
function s1(ctx, t) { // Iska ek puraana jawaab hai, Fibonacci retracement.
  // golden spiral drawn by quarter arcs
  const k = ramp(t, S(1) + 0.1, 1.6); const pts = []; let a = 0, r = 8; const cx = 560, cy = 820;
  for (let i = 0; i < 260 * k; i++) { a += 0.06; r *= 1.013; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  if (pts.length > 1) strokePath(ctx, pts, { w: 9, c: GOLD, seed: 31, amp: 0.2 });
  label(ctx, 'PURAANA JAWAAB', 540, 1300, DIM, { size: 48, alpha: ramp(t, at(1, 'puraana'), 0.3) });
  stamp(ctx, 'FIBONACCI', 540, 330, at(1, 'fibonacci'), t, { size: 140, c: GOLD, why: 'turn' }); label(ctx, 'RETRACEMENT', 540, 430, NAVY, { size: 60, alpha: ramp(t, at(1, 'retracement'), 0.3) });
}
function s2(ctx, t) { // Draw kaise karein? Chadhaai ke sabse neeche ke low se, sabse upar ke high tak, ek line kheencho.
  leg(ctx, clamp((t - S(2)) / 0.8) * 11); w(ctx, 'DRAW KAISE?', 540, 330, S(2), t, { size: 90, c: NAVY });
  const tl = at(2, 'low'), th = at(2, 'high'), tk = at(2, 'kheencho');
  if (t > tl - 0.1) { P.pill(ctx, 'LOW', X(0), Y(LO) + 60, RED, pop(t, tl, 0.3), 40); }
  if (t > th - 0.1) { P.pill(ctx, 'HIGH', X(10), Y(HI) - 50, GRN, pop(t, th, 0.3), 40); }
  const k = ramp(t, Math.min(tk, th + 0.4), 0.8); if (k > 0) { const x = lerp(X(0), X(10), k), y = lerp(Y(LO), Y(HI), k); strokePath(ctx, [[X(0), Y(LO)], [x, y]], { w: 7, c: GOLD, seed: 32 });
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.6); box(ctx, -12, 0, 24, 110, { fill: YEL, c: SLATE, lw: 3, seed: 33 }); fillPoly(ctx, [[-12, 0], [12, 0], [0, -26]], SLATE, 34, 0.1); ctx.restore(); }
}
function s3(ctx, t) { // Chart par 3 zaroori level banenge. 38.2, 50, aur 61.8 percent.
  leg(ctx); strokePath(ctx, [[X(0), Y(LO)], [X(10), Y(HI)]], { w: 4, c: GOLD, seed: 32 });
  const t3 = at(3, '38.2'); levels(ctx, t, t3); stamp(ctx, '3 LEVEL', 540, 330, at(3, '3'), t, { size: 110, c: NAVY });
  LV.forEach((_, i) => H.hit('click', t3 + i * 0.35 + 0.05, 0.22));
}
function s4(ctx, t) { // Mazboot trend mein, bhaav aksar 38 ke aas paas hi ruk jaata hai.
  levels(ctx, t); const tr = at(4, 'ruk'); after(ctx, t, [116.5, lv(0.382) + 0.6, 116.4, 119.5, 122.2], S(4) + 0.3, Math.max(1.2, tr - S(4)), 41);
  stamp(ctx, 'MAZBOOT', 300, 340, S(4) + 0.1, t, { size: 110, c: GRN });
  if (t > tr - 0.1) { ctx.save(); ctx.strokeStyle = BLUE; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(X(12), Y(lv(0.382)), 58 * ramp(t, tr, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
function s5(ctx, t) { // Normal trend mein, 50 se 61 ke beech. Ise kai trader golden zone kehte hain.
  levels(ctx, t); P.band(ctx, 80, 1000, Y(lv(0.5)), Y(lv(0.618)), GOLD, 0.3, ramp(t, at(5, '50'), 0.6));
  after(ctx, t, [116.6, 112.8, 109.2, 108.6, 111.4], S(5) + 0.2, 1.6, 51);
  stamp(ctx, 'GOLDEN ZONE', 540, 340, at(5, 'golden'), t, { size: 110, c: GOLD, why: 'turn' });
}
function s6(ctx, t) { // Par level par pahunchte hi mat khareedo. Wahan koi hari candle, jaise hammer ya engulfing, banne do.
  levels(ctx, t); P.band(ctx, 80, 1000, Y(lv(0.5)), Y(lv(0.618)), GOLD, 0.3);
  const th = at(6, 'hari'); const HM = { o: 108.9, c: 110.2, h: 110.5, l: 106.9 };
  after(ctx, t, [116.6, 112.8, 109.2, 108.9, 110.2], S(6) - 1, 0.5, 51, { last: HM });
  // first the reach: dim the hammer until its moment
  const tm = at(6, 'mat'); P.slip(ctx, 'BUY', 260, 1400, GRN, pop(t, S(6) + 0.2, 0.3), 61); crossMark(ctx, 260, 1400, clamp((t - tm) / 0.35), 2, 62); if (t > tm) H.hit('error', tm + 0.05, 0.3);
  if (t > th) { ctx.save(); ctx.strokeStyle = GRN; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(X(15), Y(108.7), 80 * ramp(t, th, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    label(ctx, 'HAMMER', X(15), Y(106) + 40, GRN, { size: 46, alpha: ramp(t, at(6, 'hammer'), 0.3) }); }
  const tb = at(6, 'banne'); if (t > tb) { P.slip(ctx, 'BUY', 780, 1400, GRN, pop(t, tb + 0.1, 0.3), 63); checkMark(ctx, 900, 1380, clamp((t - tb - 0.3) / 0.3), 1.6, 64); }
  w(ctx, 'JALDI NAHI', 540, 340, S(6), t, { size: 90, c: RED });
}
function s7(ctx, t) { // Stop loss, us level ke thoda neeche.
  levels(ctx, t); after(ctx, t, [116.6, 112.8, 109.2, 108.9, 110.2, 112.6], S(7) - 1, 0.5, 51, { last: null });
  const y = Y(lv(0.618) - 1.2); C.level(ctx, y, 80, 1000, { c: RED, w: 8, dash: [10, 8], prog: ramp(t, S(7) + 0.2, 0.5) }); P.pill(ctx, 'STOP LOSS', 860, y + 60, RED, pop(t, S(7) + 0.4, 0.3), 44);
  P.arrow(ctx, 640, Y(lv(0.618)) + 6, 640, y - 8, YEL, ramp(t, at(7, 'thoda'), 0.4), 6, 71); w(ctx, 'THODA NEECHE', 540, 340, at(7, 'thoda'), t, { size: 90, c: RED });
}
function s8(ctx, t) { // Aur agar bhaav 61.8 ke neeche band ho gaya, to trend kamzor ho raha hai. Wahan umeed par mat tiko.
  levels(ctx, t); const tb = at(8, 'band'); const cs = after(ctx, t, [116.6, 112.8, 109.4, 105.4, 103.1], S(8) + 0.2, Math.max(1.2, tb - S(8)), 81);
  if (t > tb) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(X(14), Y(105.6), 70 * ramp(t, tb, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  stamp(ctx, 'TREND KAMZOR', 540, 340, at(8, 'kamzor'), t, { size: 96, c: RED, why: 'turn' });
  const tm = at(8, 'mat'); if (t > tm - 0.2) { const k = ramp(t, tm, 0.8); man(ctx, t, lerp(500, 980, k), 1470, 'sad', [[60, -20], [70, 20]], 82, 0.55, { lean: 10 }); label(ctx, 'UMEED NAHI', 300, 1440, RED, { size: 46, alpha: ramp(t, tm, 0.3) }); }
}
function s9(ctx, t) { // Yaad rakho. Fibonacci ek naksha hai, guarantee nahi.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 96, c: NAVY });
  const tn = at(9, 'naksha'), tg = at(9, 'guarantee');
  scaleIn(ctx, pop(t, tn - 0.15, 0.4), 330, 820, () => { fillPoly(ctx, [[-200, -170], [-70, -200], [70, -170], [200, -200], [200, 170], [70, 200], [-70, 170], [-200, 200]], '#f3ead2', 91, 0.6);
    strokePath(ctx, [[-70, -200], [-70, 170]], { w: 3, c: '#b9b2a0', seed: 92 }); strokePath(ctx, [[70, -170], [70, 200]], { w: 3, c: '#b9b2a0', seed: 93 });
    strokePath(ctx, [[-160, 120], [-80, 40], [0, 80], [80, -40], [150, -120]], { w: 6, c: RED, seed: 94, dash: true }); text(ctx, 'X', 150, -100, { size: 60, c: RED }); });
  label(ctx, 'NAKSHA', 330, 1090, GRN, { size: 56, alpha: ramp(t, tn, 0.3) });
  if (t > tg - 0.1) { scaleIn(ctx, pop(t, tg, 0.35), 790, 820, () => { box(ctx, -150, -100, 300, 200, { fill: '#ffffff', c: SLATE, lw: 5, seed: 95 }); text(ctx, '100%', 0, 20, { size: 70, c: SLATE }); text(ctx, 'GUARANTEE', 0, 76, { size: 32, c: SLATE }); });
    crossMark(ctx, 790, 820, clamp((t - tg - 0.15) / 0.35), 3, 96); }
}
function s10(ctx, t) { // Aap kaun sa level sabse zyaada dekhte ho? Comment karo.
  w(ctx, 'AAPKA LEVEL?', 540, 330, S(10), t, { size: 96, c: NAVY });
  LV.forEach(([, s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(10) + 0.3 + i * 0.15, 0.3), 54));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
