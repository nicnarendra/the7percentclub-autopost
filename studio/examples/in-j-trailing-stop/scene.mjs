// 7% Club Short (8 Jan 2027): trailing stop under swing lows; cut losses, let profits run. Drawn illustration.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Illustrative chart. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, checkMark, crossMark, bubble } = R;
const { w, stamp, man, label, cta } = H;
const P = props(R); const J = jk(R, H);
const Z = [[0, 100], [1, 106], [2, 103], [3, 110], [4, 107], [5, 115], [6, 111], [7, 120], [8, 116], [9, 126], [10, 121], [11, 129], [12, 124], [13, 118]];
const LOWS = [[2, 103], [4, 107], [6, 111], [8, 116], [10, 121], [12, 124]];
const N = 14, B = { x0: 80, x1: 1000, top: 560, bot: 1320, min: 96, max: 132 };
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const tip = p => C.tipOf(Z, p);
const stopAt = x => { let s = 102; LOWS.forEach(([i, p]) => { if (x >= i + 1) s = p - 1; }); return s; };
function trail(ctx, upto, col = RED) { // stop line as a staircase up to chart position upto (in index units)
  const pts = []; let prev = null; for (let x = 2.5; x <= upto; x += 0.05) { const s = stopAt(x); if (prev !== null && s !== prev) pts.push([xs(x), ys(prev)]); pts.push([xs(x), ys(s)]); prev = s; }
  if (pts.length > 1) strokePath(ctx, pts, { w: 8, c: col, seed: 5, amp: 0.1 }); }
function chart(ctx, p, c = CH) { C.path(ctx, Z, B, N, { prog: p, c, w: 9 }); }
const P13 = i => i / 13;
function s0(ctx, t) { // Aap 10% munaafa lekar nikle, aur share 40% chala gaya? Iska ilaaj hai, trailing stop.
  const t40 = at(0, '40'), tr = at(0, 'trailing'); const Zs = [[0, 100], [3, 110], [5, 115], [7, 120], [9, 126], [11, 129], [12, 140]];
  C.path(ctx, Zs, B, N, { prog: ramp(t, S(0), Math.max(1.2, t40 - S(0) + 0.5)), c: GRN, w: 9 });
  P.pill(ctx, '+10% BECHA', xs(3), ys(110) + 80, SLATE, pop(t, S(0) + 0.4, 0.3), 36);
  if (t > t40 - 0.1) { P.pill(ctx, '+40%', xs(12) - 40, ys(140) + 60, GRN, pop(t, t40, 0.3), 50); man(ctx, t, 220, 1470, 'cry', [[-60, -150], [60, 150]], 11, 0.5); }
  stamp(ctx, 'TRAILING STOP', 540, 330, tr, t, { size: 110, c: BLUE, why: 'turn' }); if (t < tr) w(ctx, 'JALDI BECH DIYA?', 540, 330, S(0), t, { size: 92, c: NAVY });
}
function s1(ctx, t) { // Dikkat ye hai. Munaafa dikhte hi darr lagta hai, ki wapas na chala jaaye.
  const td = at(1, 'darr'); man(ctx, t, 400, 1300, t > td ? 'worried' : 'happy', [[-20, -10], [60, 40]], 21, 0.9, { c: GRN });
  box(ctx, 470, 1170, 140, 110, { fill: '#e8cf7a', c: '#a9852b', lw: 5, seed: 22 }); text(ctx, '₹', 540, 1250, { size: 70, c: '#7a5d1e' });
  if (t > td - 0.1) bubble(ctx, 680, 640, 520, 150, 'WAPAS NA CHALA JAAYE!', pop(t, td, 0.35), '#fff3d6', 23, 42);
  w(ctx, 'MUNAAFE KA DARR', 540, 330, S(1), t, { size: 100, c: NAVY });
}
function s2(ctx, t) { // To log jaldi nikal jaate hain. Aur loss mein, ummeed par baithe rehte hain.
  const tl = at(2, 'loss');
  box(ctx, 70, 560, 450, 820, { fill: '#e7f4ea', c: GRN, lw: 6, seed: 31 }); text(ctx, 'MUNAAFA', 295, 640, { size: 50, c: GRN });
  J.runner(ctx, t, lerp(200, 400, ramp(t, S(2) + 0.3, 1.2)), 1200, 0.6, GRN, 'worried', 32); label(ctx, 'JALDI BAHAR', 295, 1320, GRN, { size: 40 });
  if (t > tl - 0.1) { box(ctx, 560, 560, 450, 820, { fill: '#fbe9e7', c: RED, lw: 6, seed: 33 }); text(ctx, 'LOSS', 785, 640, { size: 50, c: RED });
    man(ctx, t, 785, 1200, 'sad', [[-150, -150], [150, 150]], 34, 0.6, { c: RED, legs: [[-80, -60], [80, 60]] }); label(ctx, 'UMMEED MEIN', 785, 1320, RED, { size: 40 }); }
  w(ctx, 'ULTA KAAM', 540, 330, S(2), t, { size: 104, c: RED });
}
function s3(ctx, t) { // Trailing stop iska ulta karta hai. Loss chhota, aur munaafe ko bhaagne do.
  const tl = at(3, 'loss'), tm = at(3, 'munaafe');
  if (t > tl - 0.1) { box(ctx, 140, 1120, 120, 120 * ramp(t, tl, 0.4) + 1, { fill: RED, c: RED, lw: 3, seed: 41 }); label(ctx, 'LOSS CHHOTA', 200, 1330, RED, { size: 40 }); }
  if (t > tm - 0.1) { P.arrow(ctx, 380, 1250, lerp(380, 960, 1), lerp(1250, 620, 1), GRN, ramp(t, tm, 0.8), 16, 42); const k = ramp(t, tm, 0.8); J.runner(ctx, t, lerp(400, 900, k), lerp(1230, 690, k), 0.4, GRN, 'grin', 43); label(ctx, 'MUNAAFA BHAAGE', 700, 1330, GRN, { size: 40 }); }
  w(ctx, 'TRAILING STOP', 540, 330, S(3), t, { size: 110, c: BLUE });
}
function s4(ctx, t) { // Shuru mein stop loss, pichhle swing low ke neeche.
  chart(ctx, P13(3) * ramp(t, S(4), 0.8) + 0.001); J.dot(ctx, [2, 103], B, N, BLUE, ramp(t, at(4, 'swing'), 0.3), 14); J.tag(ctx, 'SWING LOW', [2, 103], B, N, BLUE, ramp(t, at(4, 'swing'), 0.3), 60, 34);
  C.level(ctx, ys(102), xs(2), B.x1, { c: RED, w: 8, dash: false, prog: ramp(t, at(4, 'neeche'), 0.5) }); P.pill(ctx, 'STOP', 880, ys(102) + 55, RED, pop(t, at(4, 'neeche'), 0.3), 38);
  w(ctx, 'PEHLA STOP', 540, 330, S(4), t, { size: 104, c: RED });
}
function s5(ctx, t) { // Bhaav upar gaya, aur naya higher low bana? Stop ko us low ke neeche khiska do.
  const th = at(5, 'higher'), tk = at(5, 'khiska');
  chart(ctx, lerp(P13(3), P13(5), ramp(t, S(5), Math.max(0.8, th - S(5))))); J.dot(ctx, [4, 107], B, N, BLUE, ramp(t, th, 0.3), 14); J.tag(ctx, 'HL', [4, 107], B, N, BLUE, ramp(t, th, 0.3), 55, 36);
  const s = t < tk ? 102 : lerp(102, 106, ramp(t, tk, 0.5)); C.level(ctx, ys(s), xs(2), B.x1, { c: RED, w: 8, dash: false });
  if (t > tk) { P.arrow(ctx, 880, ys(102) + 30, 880, ys(106) - 10, RED, ramp(t, tk, 0.4), 10, 51); H.hit('click', tk, 0.3); }
  w(ctx, 'STOP UPAR KHISKAO', 540, 330, S(5), t, { size: 90, c: NAVY });
}
function s6(ctx, t) { // Har naye low ke saath, stop sirf upar jaata hai. Kabhi neeche nahi.
  const k = lerp(P13(5), P13(11), ramp(t, S(6), Math.max(1.6, E(6) - S(6) - 1))); chart(ctx, k); trail(ctx, k * 13);
  LOWS.slice(1, 5).forEach(([i, p], j) => { if (k * 13 > i) J.dot(ctx, [i, p], B, N, BLUE, 1, 12); });
  if (t > at(6, 'kabhi') - 0.1) { P.arrow(ctx, 900, 1150, 900, 1300, RED, ramp(t, at(6, 'kabhi'), 0.3), 10, 61); crossMark(ctx, 900, 1230, clamp((t - at(6, 'kabhi') - 0.2) / 0.3), 1.2, 62); }
  stamp(ctx, 'SIRF UPAR', 540, 330, at(6, 'sirf'), t, { size: 120, c: GRN });
}
function s7(ctx, t) { // Trend chalta raha, to aap bhi andar rahe.
  const k = lerp(P13(9), P13(11), ramp(t, S(7), 1.6)); chart(ctx, k); trail(ctx, k * 13); const p = tip(k);
  J.runner(ctx, t, xs(p[0]) - 20, ys(p[1]) - 10, 0.42, GRN, 'happy', 71);
  w(ctx, 'AAP ANDAR', 540, 330, S(7), t, { size: 110, c: GRN });
}
function s8(ctx, t) { // Jis din bhaav aakhri higher low tod de, stop hit. Aap bahar, aur zyaadatar chaal jeb mein.
  const ts = at(8, 'stop'), tj = at(8, 'jeb');
  const k = lerp(P13(11), 1, ramp(t, S(8), Math.max(0.8, ts - S(8)))); chart(ctx, k); trail(ctx, 13);
  if (t > ts - 0.1) { J.dot(ctx, [12.85, 123], B, N, RED, pop(t, ts, 0.3), 18); stamp(ctx, 'STOP HIT', 540, 330, ts, t, { size: 110, c: RED }); }
  else w(ctx, 'AAKHRI HL TOOTA', 540, 330, S(8), t, { size: 90, c: RED });
  if (t > tj - 0.1) { P.band(ctx, xs(2.5), xs(12.85), ys(123), ys(106), GRN, 0.18, ramp(t, tj, 0.5)); label(ctx, 'JEB MEIN', xs(7.5), ys(114), GRN, { size: 56, alpha: ramp(t, tj, 0.3) }); }
}
function s9(ctx, t) { // Aap top par nahi bechoge. Par beech ki badi chaal, aapki hogi.
  const tb = at(9, 'beech');
  chart(ctx, 1); trail(ctx, 13); J.dot(ctx, [11, 129], B, N, SLATE, 1, 14); J.tag(ctx, 'TOP', [11, 129], B, N, SLATE, 1, -40, 40);
  crossMark(ctx, xs(11) + 70, ys(129) - 30, clamp((t - at(9, 'nahi')) / 0.3), 1, 91);
  if (t > tb - 0.1) { P.band(ctx, xs(2.5), xs(12.85), ys(123), ys(106), GRN, 0.18, 1); checkMark(ctx, xs(7.5), ys(114), clamp((t - tb) / 0.3), 1.8, 92); }
  w(ctx, 'TOP NAHI, BEECH KA', 540, 330, S(9), t, { size: 90, c: NAVY });
}
function s10(ctx, t) { // Yaad rakho. Trend ka kaam hai chalna. Aapka kaam hai, tike rehna.
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
  const tc = at(10, 'chalna'), tr = at(10, 'tike');
  P.arrow(ctx, 140, 1000, 960, 700, GRN, ramp(t, tc - 0.4, 0.8), 18, 101); label(ctx, 'TREND CHALE', 540, 760, GRN, { size: 48, alpha: ramp(t, tc, 0.3) });
  if (t > tr - 0.2) { strokePath(ctx, [[540, 1460], [540, 1060]], { w: 14, c: SLATE, seed: 102 }); man(ctx, t, 600, 1460, 'smug', [[-120, -110], [-110, -100]], 103, 0.65); label(ctx, 'AAP TIKE RAHO', 540, 1020, BLUE, { size: 48, alpha: ramp(t, tr, 0.3) }); }
}
function s11(ctx, t) { // Aap munaafa kaise book karte ho? Comment karo.
  w(ctx, 'MUNAAFA KAISE BOOK?', 540, 330, S(11), t, { size: 90, c: NAVY });
  [['TARGET', SLATE], ['TRAILING', BLUE], ['MANN SE', RED]].forEach(([s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(11) + 0.3 + i * 0.2, 0.3), 46));
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
