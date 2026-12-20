// 7% Club trading lesson, 26 Dec 2026 (pending owner's yes): the Turtle traders' trend rule.
// Richard Dennis trained the Turtles in 1983 (two weeks of training, per Curtis Faith, Way of the Turtle, 2007).
// System 1 core: enter on a break of the 20-day high, exit on a break of the 10-day low (original also used a 2N stop). Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Turtle traders (1983); Curtis Faith, Way of the Turtle (2007). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, coinStack } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const CL = [104, 101.5, 103.8, 106.2, 104, 101.8, 100.4, 102.6, 105.4, 107.2, 105, 102.4, 101, 103.4, 105.8, 104.2, 102.2, 104.6, 106.4, 105.6,
  109.6, 112.4, 111, 114.6, 117.8, 116.2, 120.4, 123.8, 122, 126, 129.6, 127.8, 132.4, 136, 134.2, 131, 128.6, 125.2, 122.4, 120, 116.8, 115.4];
const CS = C.mk(CL, 26, { wick: 0.3 }); const N = CS.length;
const HI20 = CS.map((_, i) => i < 20 ? null : Math.max(...CS.slice(i - 20, i).map(d => d.h)));
const LO10 = CS.map((_, i) => i < 10 ? null : Math.min(...CS.slice(i - 10, i).map(d => d.l)));
const EN = CS.findIndex((d, i) => i >= 20 && d.c > HI20[i]);
const EX = CS.findIndex((d, i) => i > EN + 3 && d.c < LO10[i]);
const B = { x0: 50, x1: 1030, top: 470, bot: 1330, min: 96, max: 140 };
const step = (ctx, arr, a, b, c, seed, prog = 1) => { const pts = []; for (let i = a; i <= b; i++) { if (arr[i] == null) continue; const y = C.Y(arr[i], B), x0 = C.X(i - 0.5, B, N), x1 = C.X(i + 0.5, B, N); pts.push([x0, y], [x1, y]); }
  if (pts.length > 1) strokePath(ctx, pts.slice(0, Math.max(2, Math.floor(pts.length * prog))), { w: 6, c, seed }); };
const turtle = (ctx, x, y, s, seed, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const bob = Math.sin(t * 6 + seed) * 4;
  for (const [lx, ly] of [[-60, 40], [60, 40], [-50, -40], [50, -40]]) { ctx.fillStyle = '#7fb08a'; ctx.beginPath(); ctx.ellipse(lx, ly + bob * 0.3, 22, 14, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#7fb08a'; ctx.beginPath(); ctx.ellipse(95, -5 + bob, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CH; ctx.beginPath(); ctx.arc(105, -12 + bob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f7d55'; ctx.beginPath(); ctx.ellipse(0, 0, 85, 60, 0, 0, Math.PI * 2); ctx.fill();
  strokePath(ctx, [[-45, -30], [0, -50], [45, -30], [45, 25], [0, 45], [-45, 25], [-45, -30]], { w: 5, c: '#2a5a3b', seed }); ctx.restore(); };

function s0(ctx, t) { // 1983 mein, Richard Dennis ne, naye logon ko sirf 2 hafte trading sikhayi. Trend pakadne ka rule, bas 2 line ka.
  stamp(ctx, '1983', 540, 300, S(0), t, { size: 140, c: NAVY });
  const tr = at(0, 'richard'); man(ctx, t, 230, 1060, 'smug', [[-60, -170], [40, 10]], 11, 0.8);
  label(ctx, 'RICHARD DENNIS', 230, 640, NAVY, { size: 40, alpha: ramp(t, tr, 0.3) });
  const tn = at(0, 'naye'); for (let i = 0; i < 4; i++) turtle(ctx, 520 + i * 140, 960 + (i % 2) * 70, 0.62 * pop(t, tn + i * 0.15, 0.35), 3 + i, t);
  label(ctx, 'TURTLES', 730, 820, GRN, { size: 52, alpha: ramp(t, tn + 0.6, 0.3) });
  w(ctx, 'SIRF 2 HAFTE', 730, 470, at(0, '2'), t, { size: 70, c: YEL, dur: 0.4 });
  const tl = at(0, 'rule'); if (t > tl - 0.2) scaleIn(ctx, pop(t, tl, 0.4), 540, 1300, () => { box(ctx, -330, -90, 660, 180, { fill: '#ffffff', c: BLUE, lw: 7, seed: 9 });
    text(ctx, '1. 20 DIN HIGH: ENTRY', 0, -18, { size: 50, c: GRN }); text(ctx, '2. 10 DIN LOW: BAHAR', 0, 52, { size: 50, c: RED }); });
}
function s1(ctx, t) { // Pehli line: jab keemat, pichhle 20 din ka high tode, entry.
  const B1 = { x0: 50, x1: 1030, top: 560, bot: 1320, min: 97, max: 117 }, N1 = 24;
  const n = Math.min(EN + 1, 16 + clamp((t - S(1)) / 1.6) * (EN - 15)); C.draw(ctx, CS, B1, { n, N: N1 });
  const th = at(1, 'high'), yh = C.Y(HI20[EN], B1); C.level(ctx, yh, C.X(0, B1, N1) - 20, C.X(EN, B1, N1) + 40, { c: GRN, w: 7, prog: clamp((t - th + 0.3) / 0.6) });
  label(ctx, '20 DIN KA HIGH', C.X(9, B1, N1), yh - 30, GRN, { size: 50, alpha: ramp(t, th, 0.3) });
  w(ctx, 'LINE 1: ENTRY', 540, 320, S(1), t, { size: 84, c: GRN, dur: 0.4 });
  const te = at(1, 'entry'); if (t > te) { const x = C.X(EN, B1, N1); stamp(ctx, 'ENTRY', x - 60, C.Y(CS[EN].h, B1) - 90, te, t, { size: 84, c: GRN });
    strokePath(ctx, [[x, C.Y(CS[EN].l, B1) + 140], [x, C.Y(CS[EN].l, B1) + 30]], { w: 9, c: GRN, seed: 33, prog: ramp(t, te, 0.3) });
    fillPoly(ctx, [[x - 22, C.Y(CS[EN].l, B1) + 55], [x + 22, C.Y(CS[EN].l, B1) + 55], [x, C.Y(CS[EN].l, B1) + 22]], GRN, 34, 0.2); }
}
function s2(ctx, t) { // Doosri line: jab keemat, pichhle 10 din ka low tode, bahar.
  const tb = at(2, 'bahar'); const n = lerp(EN + 1, EX + 1, clamp((t - S(2)) / Math.max(0.8, tb - S(2) - 0.2)));
  C.draw(ctx, CS, B, { n, N, dim: i => i < EN - 4 });
  step(ctx, LO10, EN, Math.min(EX, Math.floor(n) - 1), RED, 41, clamp((t - at(2, 'low') + 0.3) / 0.6));
  label(ctx, '10 DIN KA LOW', C.X(EN + 5, B, N), C.Y(LO10[EN + 6], B) + 60, RED, { size: 40, alpha: ramp(t, at(2, 'low'), 0.3) });
  label(ctx, 'ENTRY', C.X(EN, B, N), C.Y(CS[EN].l, B) + 60, GRN, { size: 36 });
  w(ctx, 'LINE 2: BAHAR', 540, 320, S(2), t, { size: 84, c: RED, dur: 0.4 });
  if (t > tb) stamp(ctx, 'BAHAR', C.X(EX, B, N) - 40, C.Y(CS[EX].l, B) + 110, tb, t, { size: 76, c: RED });
}
function s3(ctx, t) { // Na target, na andaaza. Trend jitna chale, utna saath raho.
  const tt = at(3, 'target'), ta = at(3, 'andaaza');
  scaleIn(ctx, pop(t, tt, 0.35), 300, 470, () => { box(ctx, -170, -60, 340, 120, { fill: '#ffffff', c: SLATE, lw: 6, seed: 51 }); text(ctx, 'TARGET', 0, 20, { size: 56, c: SLATE }); });
  crossMark(ctx, 300, 470, clamp((t - tt - 0.3) / 0.3), 1.2, 52);
  scaleIn(ctx, pop(t, ta, 0.35), 780, 470, () => { box(ctx, -170, -60, 340, 120, { fill: '#ffffff', c: SLATE, lw: 6, seed: 53 }); text(ctx, 'ANDAAZA', 0, 20, { size: 56, c: SLATE }); });
  crossMark(ctx, 780, 470, clamp((t - ta - 0.3) / 0.3), 1.2, 54);
  const tj = at(3, 'trend'), k = clamp((t - tj) / 2.4);
  const B2 = { ...B, top: 700, bot: 1350 }; const pts = CS.slice(EN - 2, EN + 14).map((d, i) => [i, d.c]);
  C.path(ctx, pts, B2, 16, { prog: k, w: 10, c: GRN });
  const [ti, tv] = C.tipOf(pts, Math.max(0.001, k)); man(ctx, t, C.X(ti, B2, 16), C.Y(tv, B2) - 10, 'happy', [[-60, -60], [60, -60]], 55, 0.55, { legs: Math.floor(t * 4) % 2 ? [[-30, 10], [20, -10]] : [[-20, -10], [30, 10]] });
  w(ctx, 'SAATH RAHO', 540, 1450, at(3, 'saath'), t, { size: 80, c: GRN, dur: 0.4 });
}
function s4(ctx, t) { // Zyaadatar breakout fail hote hain, aur chhote loss aate hain.
  w(ctx, 'ZYAADATAR FAIL', 540, 320, S(4), t, { size: 84, c: RED, dur: 0.45 });
  const pan = [[60, 520], [560, 520], [60, 920], [560, 920]];
  pan.forEach(([x, y], j) => { const k = clamp((t - S(4) - 0.2 - j * 0.45) / 0.7); if (k <= 0) return;
    box(ctx, x, y, 460, 340, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 60 + j });
    const lv = y + 140; C.level(ctx, lv, x + 20, x + 440, { c: SLATE, w: 4 });
    const p = [[x + 30, y + 220], [x + 120, y + 180], [x + 200, y + 230], [x + 280, y + 160], [x + 330, y + 110], [x + 380, y + 200], [x + 430, y + 260]];
    strokePath(ctx, p.slice(0, Math.max(2, Math.ceil(p.length * k))), { w: 7, c: CH, seed: 70 + j });
    if (k >= 1) { crossMark(ctx, x + 400, y + 90, clamp((t - S(4) - 0.9 - j * 0.45) / 0.25), 0.8, 80 + j); label(ctx, '-1%', x + 400, y + 320, RED, { size: 40 }); } });
  label(ctx, 'CHHOTE LOSS', 540, 1340, RED, { size: 60, alpha: ramp(t, at(4, 'chhote'), 0.3) });
}
function s5(ctx, t) { // Par 1-2 bade trend, saare chhote loss cover kar dete hain.
  const L = [-1, -1, 4.5, -1, -1, -1, -1, 6, -1, -1], base = 1000, sc = 70, bw = 70;
  L.forEach((v, i) => { const k = clamp((t - S(5) - 0.1 - i * 0.12) / 0.3); if (k <= 0) return; const x = 120 + i * 92, h = v * sc * k;
    ctx.save(); ctx.fillStyle = v > 0 ? GRN : RED; ctx.fillRect(x - bw / 2, v > 0 ? base - h : base, bw, Math.abs(h)); ctx.restore(); });
  strokePath(ctx, [[60, base], [1020, base]], { w: 5, c: SLATE, seed: 90 });
  const tb = at(5, 'bade'); if (t > tb) { label(ctx, 'BADA TREND', 120 + 2 * 92, base - 4.5 * sc - 30, GRN, { size: 36, alpha: ramp(t, tb, 0.3) }); label(ctx, 'BADA TREND', 120 + 7 * 92, base - 6 * sc - 30, GRN, { size: 36, alpha: ramp(t, tb + 0.2, 0.3) }); }
  const tc = at(5, 'cover'), tot = L.reduce((a, b) => a + b, 0), kk = clamp((t - tc) / 0.8);
  if (t > tc - 0.1) { text(ctx, 'TOTAL: +' + (tot * kk).toFixed(1) + '%', 540, 1260, { size: 90, c: GRN }); checkMark(ctx, 900, 1230, clamp((t - tc - 0.8) / 0.3), 1.2, 91); }
  w(ctx, '1-2 BADE TREND', 540, 320, S(5), t, { size: 80, c: GRN, dur: 0.4 });
  label(ctx, '8 LOSS x -1%', 540, 1110, RED, { size: 40, alpha: ramp(t, S(5) + 1, 0.3) });
}
function s6(ctx, t) { // Aap trend mein, target pe nikal jaate ho, ya chalne dete ho? Comment karo.
  w(ctx, 'TARGET YA TREND?', 540, 320, S(6), t, { size: 84, c: NAVY, dur: 0.45 });
  scaleIn(ctx, pop(t, at(6, 'target'), 0.35), 300, 640, () => { box(ctx, -190, -80, 380, 160, { fill: '#ffffff', c: SLATE, lw: 6, seed: 101 }); text(ctx, 'TARGET', 0, 20, { size: 60, c: SLATE }); });
  scaleIn(ctx, pop(t, at(6, 'chalne'), 0.35), 780, 640, () => { box(ctx, -190, -80, 380, 160, { fill: '#e6f4ec', c: GRN, lw: 6, seed: 102 }); text(ctx, 'TREND', 0, 20, { size: 60, c: GRN }); });
  cta(ctx, t, at(6, 'comment'));
  turtle(ctx, 250, 1000, 0.7, 7, t);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
