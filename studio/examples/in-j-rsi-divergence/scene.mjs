// 7% Club Short (6 Jan 2027): RSI divergence, bearish and bullish, and why not to reverse at once. Drawn illustration.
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
const PR = [100, 104, 107, 110, 106, 108, 112, 116, 111, 113, 105, 101], RS = [50, 62, 70, 78, 55, 60, 64, 66, 48, 52, 38, 30];
const PX = [100, 104, 107, 110, 106, 108, 112, 116, 113, 119, 116, 123], RX = [50, 62, 70, 78, 55, 60, 64, 66, 58, 62, 55, 58];
const PB = [120, 116, 113, 110, 114, 112, 108, 104, 108, 106, 111, 114], RB = [50, 40, 32, 24, 45, 40, 36, 34, 52, 48, 60, 64];
const N = 12, B1 = { x0: 90, x1: 990, top: 540, bot: 1000, min: 97, max: 125 }, B2 = { x0: 90, x1: 990, top: 1050, bot: 1390 };
const pts = (v, n = v.length) => v.slice(0, n).map((p, i) => [i, p]);
const xs = i => C.X(i, B1, N), yp = p => C.Y(p, B1);
const yr = v => B2.bot - v / 100 * (B2.bot - B2.top);
function price(ctx, v, prog, c = CH, b = B1) { C.path(ctx, pts(v), b, N, { prog, c, w: 9 }); }
function rsi(ctx, v, n) { return J.panel(ctx, v, B2, N, n); }
function link(ctx, a, b, ya, yb, col, k) { if (k <= 0) return; strokePath(ctx, [[xs(a), ya], [lerp(xs(a), xs(b), k), lerp(ya, yb, k)]], { w: 8, c: col, seed: 7 }); [[a, ya]].concat(k >= 1 ? [[b, yb]] : []).forEach(([i, y]) => { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(xs(i), y, 14, 0, 7); ctx.fill(); ctx.restore(); }); }
function s0(ctx, t) { // Bhaav naya high bana raha hai, par andar se trend thak chuka hai. Ise kehte hain, divergence.
  const tt = at(0, 'thak'), td = at(0, 'divergence'); const k = ramp(t, S(0), 2.2);
  price(ctx, PR.slice(0, 8), k, GRN); const p = C.tipOf(pts(PR, 8), k);
  if (t < tt) J.runner(ctx, t, xs(p[0]), yp(p[1]) - 20, 0.45, GRN, 'grin', 11, 9); else { man(ctx, t, xs(p[0]), yp(p[1]) - 10, 'dizzy', [[-60, -100], [60, 100]], 12, 0.45, { c: GRN, lean: 18 }); text(ctx, 'HAAF', xs(p[0]) + 100, yp(p[1]) - 140, { size: 40, c: DIM, alpha: ramp(t, tt, 0.3) }); }
  stamp(ctx, 'DIVERGENCE', 540, 330, td, t, { size: 120, c: RED, why: 'turn' }); if (t < td) w(ctx, 'NAYA HIGH, PAR...', 540, 330, S(0), t, { size: 90, c: NAVY });
}
function s1(ctx, t) { // Chart par bhaav, pehle se ooncha high banaata hai.
  price(ctx, PR.slice(0, 8), ramp(t, S(1), 1.4)); link(ctx, 3, 7, yp(110), yp(116), GRN, ramp(t, at(1, 'ooncha'), 0.6));
  J.tag(ctx, 'HIGH 1', [3, 110], B1, N, SLATE, ramp(t, S(1) + 0.6, 0.3), -40, 34); J.tag(ctx, 'HIGH 2', [7, 116], B1, N, GRN, ramp(t, at(1, 'ooncha'), 0.3), -40, 34);
  w(ctx, 'BHAAV: OONCHA HIGH', 540, 330, S(1), t, { size: 88, c: GRN });
}
function s2(ctx, t) { // Par neeche RSI dekho. Uska doosra high, pehle se neecha.
  price(ctx, PR.slice(0, 8), 1); link(ctx, 3, 7, yp(110), yp(116), GRN, 1);
  rsi(ctx, RS.slice(0, 8), clamp((t - S(2)) / 1.2) * 8); link(ctx, 3, 7, yr(78), yr(66), RED, ramp(t, at(2, 'neecha'), 0.6));
  J.pointer(ctx, t, 1000, 1470, 0.4, CH, 800, 1150, 'smug', 21);
  w(ctx, 'RSI: NEECHA HIGH', 540, 330, S(2), t, { size: 92, c: RED });
}
function gauge(ctx, x, y, r, v, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 26; ctx.lineCap = 'round';
  [[GRN, Math.PI, Math.PI * 1.4], [YEL, Math.PI * 1.4, Math.PI * 1.7], [RED, Math.PI * 1.7, Math.PI * 2]].reverse().forEach(([c, a, b]) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, a, b); ctx.stroke(); });
  const a = Math.PI + Math.PI * (1 - v); ctx.strokeStyle = CH; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); ctx.stroke();
  text(ctx, 'DUM', 0, 70, { size: 44, c: CH }); ctx.restore(); }
function s3(ctx, t) { // Matlab bhaav upar gaya, par us chaal mein dum kam tha.
  const td = at(3, 'dum'); P.arrow(ctx, 280, 1300, 280, 640, GRN, ramp(t, S(3), 0.8), 16, 31); label(ctx, 'BHAAV UPAR', 280, 1380, GRN, { size: 44 });
  gauge(ctx, 760, 1060, 210, t < td ? 0.85 : lerp(0.85, 0.2, ramp(t, td, 1)), pop(t, S(3) + 0.3, 0.35));
  w(ctx, 'DUM KAM THA', 540, 330, td, t, { size: 104, c: RED });
}
function s4(ctx, t) { // Ise kehte hain bearish divergence. Khareedaar thak rahe hain.
  price(ctx, PR.slice(0, 8), 1); link(ctx, 3, 7, yp(110), yp(116), GRN, 1); rsi(ctx, RS.slice(0, 8), 8); link(ctx, 3, 7, yr(78), yr(66), RED, 1);
  if (t > at(4, 'khareedaar') - 0.1) for (let i = 0; i < 3; i++) man(ctx, t, 180 + i * 130, 960, 'worried', [[-60, -120], [60, 120]], 41 + i, 0.38, { c: GRN, lean: 15 });
  stamp(ctx, 'BEARISH DIVERGENCE', 540, 330, S(4) + 0.1, t, { size: 84, c: RED });
}
function s5(ctx, t) { // Ulta bhi hota hai. Bhaav neecha low, RSI ooncha low. Ye bullish divergence. Bechne waale thak rahe hain.
  const tb = at(5, 'bullish'), tl = at(5, 'rsi'), Bb = { ...B1, min: 100, max: 124 };
  C.path(ctx, pts(PB, 8), Bb, N, { prog: ramp(t, S(5), 1.2), c: CH, w: 9 }); const yb = p => C.Y(p, Bb);
  link(ctx, 3, 7, yb(110), yb(104), RED, ramp(t, at(5, 'neecha'), 0.6));
  if (t > tl - 0.2) { rsi(ctx, RB.slice(0, 8), clamp((t - tl + 0.2) / 0.8) * 8); link(ctx, 3, 7, yr(24), yr(34), GRN, ramp(t, at(5, 'ooncha'), 0.6)); }
  if (t > at(5, 'bechne') - 0.1) for (let i = 0; i < 3; i++) man(ctx, t, 700 + i * 120, 960, 'worried', [[-60, -120], [60, 120]], 51 + i, 0.36, { c: RED, lean: -15 });
  stamp(ctx, t > tb - 0.1 ? 'BULLISH DIVERGENCE' : 'ULTA BHI HOTA HAI', 540, 330, t > tb - 0.1 ? tb : S(5), t, { size: t > tb - 0.1 ? 84 : 92, c: t > tb - 0.1 ? GRN : NAVY });
}
function s6(ctx, t) { // Par sabse badi galti? Divergence dekhte hi, ulta trade le lena.
  const tu = at(6, 'ulta'); J.runner(ctx, t, lerp(200, 480, ramp(t, at(6, 'dekhte'), 0.9)), 1300, 0.85, CH, 'grin', 61);
  P.pill(ctx, 'TURANT SELL', 780, 900, RED, pop(t, tu - 0.2, 0.3), 54); if (t > tu + 0.3) crossMark(ctx, 780, 900, clamp((t - tu - 0.3) / 0.35), 2.4, 62);
  stamp(ctx, 'SABSE BADI GALTI', 540, 330, S(6) + 0.1, t, { size: 92, c: RED, why: 'turn' });
}
function s7(ctx, t) { // Mazboot trend mein divergence baar baar banta hai, aur bhaav chalta rehta hai.
  const k = clamp((t - S(7)) / 2.4); price(ctx, PX, k, GRN); rsi(ctx, RX, k * 12);
  [[3, 7], [7, 9], [9, 11]].forEach(([a, b], i) => { const kk = ramp(t, S(7) + 0.8 + i * 0.6, 0.4); link(ctx, a, b, yr(RX[a]), yr(RX[b]), RED, kk); });
  man(ctx, t, 820, 960, 'cry', [[-60, -150], [60, 150]], 71, 0.38, { c: RED }); label(ctx, 'SELLER FASA', 820, 1010, RED, { size: 30, alpha: ramp(t, at(7, 'chalta'), 0.3) });
  w(ctx, 'BAAR BAAR DIVERGENCE', 540, 330, S(7), t, { size: 80, c: NAVY });
}
function s8(ctx, t) { // Isliye divergence ke baad, structure tootne ka intezaar karo. Pichhla low toote, tabhi.
  const tl = at(8, 'pichhla'), tb = at(8, 'tabhi');
  price(ctx, PR.slice(0, 9), 1); C.level(ctx, yp(111), xs(8), B1.x1, { c: BLUE, w: 6, prog: ramp(t, S(8) + 0.3, 0.5) }); J.tag(ctx, 'PICHHLA LOW', [8, 111], B1, N, BLUE, ramp(t, tl, 0.3), 50, 34);
  C.path(ctx, pts(PR).slice(8), B1, N, { prog: ramp(t, tl, Math.max(0.8, tb - tl)), c: RED, w: 10 });
  rsi(ctx, RS, 12);
  if (t > tb - 0.1) { checkMark(ctx, xs(10.5) - 40, yp(108), clamp((t - tb) / 0.3), 1.5, 81); P.pill(ctx, 'AB SELL', xs(10) - 60, yp(103) + 20, GRN, pop(t, tb, 0.3), 36); }
  stamp(ctx, 'STRUCTURE TOOTNE DO', 540, 330, S(8) + 0.1, t, { size: 80, c: BLUE, sfx: false });
}
function s9(ctx, t) { // Yaad rakho. Divergence bataata hai ki trend thaka hai. Ye nahi bataata ki khatam hua.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 100, c: NAVY });
  const tt = at(9, 'thaka'), tk = at(9, 'khatam');
  if (t > tt - 0.1) { box(ctx, 80, 560, 430, 700, { fill: '#e7f4ea', c: GRN, lw: 6, seed: 91 }); text(ctx, 'THAKA HAI', 295, 650, { size: 56, c: GRN }); man(ctx, t, 295, 1080, 'worried', [[-60, -120], [60, 120]], 92, 0.6, { lean: 16 }); checkMark(ctx, 295, 1190, clamp((t - tt) / 0.3), 1.5, 93); }
  if (t > tk - 0.1) { box(ctx, 570, 560, 430, 700, { fill: '#fbe9e7', c: RED, lw: 6, seed: 94 }); text(ctx, 'KHATAM HUA', 785, 650, { size: 56, c: RED }); J.runner(ctx, t, 785, 1080, 0.6, GRN, 'grin', 95); crossMark(ctx, 785, 1190, clamp((t - tk) / 0.3), 1.5, 96); }
}
function s10(ctx, t) { // Aap RSI divergence dekhte ho? Comment karo.
  price(ctx, PR.slice(0, 8), 1, SLATE); link(ctx, 3, 7, yp(110), yp(116), GRN, 1);
  w(ctx, 'AAP DEKHTE HO?', 540, 330, S(10), t, { size: 100, c: NAVY }); cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
