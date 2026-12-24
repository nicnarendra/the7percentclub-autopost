// 7% Club Short (5 Jan 2027): the inside bar (mother bar + inside bar), breakout, stop, false break. Drawn illustration.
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
const c = (o, h, l, cl) => ({ o, h, l, c: cl });
const BASE = [c(96, 98.5, 95.5, 98), c(98, 100, 97, 99.2), c(99.2, 101.5, 98.4, 101), c(101, 102, 99.6, 100.4), c(100.4, 104.4, 100, 104)];
const MOM = c(104, 113, 103.5, 112), INS = c(111, 111.8, 107, 108.4);
const UP = [c(108.6, 116, 108.2, 115.5), c(115.5, 119, 114.8, 118.4)], FAKE = [c(108.6, 114.2, 108.2, 110.6), c(110.6, 111, 102.6, 103.2)];
const N = 9, B = { x0: 80, x1: 1000, top: 560, bot: 1320, min: 94, max: 121 };
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const draw = (ctx, cs, n, o = {}) => C.draw(ctx, cs, B, { N, n, bodyW: 0.6, wickW: 6, ...o });
const range = (ctx, prog = 1, a = 1) => { ctx.save(); ctx.globalAlpha *= a; C.level(ctx, ys(113), xs(4.6), B.x1, { c: GRN, w: 5, prog }); C.level(ctx, ys(103.5), xs(4.6), B.x1, { c: RED, w: 5, prog }); ctx.restore(); };
function s0(ctx, t) { // Badi chaal se pehle, chart aksar ek chhoti si candle dikhaata hai. Naam hai, inside bar.
  const tc = at(0, 'chhoti'), tn = at(0, 'inside');
  draw(ctx, [...BASE, MOM, INS, ...UP], 4 + clamp((t - S(0)) / 1.2) * 5, { dim: i => t > tc && i !== 6 });
  if (t > tc) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(xs(6), ys(109.5), 95 * pop(t, tc, 0.35), 0, 7); ctx.stroke(); ctx.restore(); }
  man(ctx, t, 230, 1470, 'smug', [[-20, -10], [140, 150]], 11, 0.5);
  stamp(ctx, 'INSIDE BAR', 540, 330, tn, t, { size: 120, c: BLUE, why: 'turn' }); if (t < tn) w(ctx, 'BADI CHAAL SE PEHLE', 540, 330, S(0), t, { size: 80, c: NAVY });
}
function s1(ctx, t) { // Pehle ek badi candle. Ise kehte hain, mother bar.
  const tm = at(1, 'mother');
  draw(ctx, [...BASE, MOM], 5 + ramp(t, S(1) + 0.2, 1.0));
  if (t > tm - 0.1) { label(ctx, 'MOTHER BAR', xs(5), ys(113) - 50, GRN, { size: 46, alpha: ramp(t, tm, 0.3) });
    man(ctx, t, 820, 1470, 'happy', [[-90, -60], [40, 20]], 12, 0.7, { c: NAVY }); }
  w(ctx, 'EK BADI CANDLE', 540, 330, S(1), t, { size: 96, c: NAVY });
}
function s2(ctx, t) { // Agli candle ka high bhi uske andar, aur low bhi uske andar. Wo hai inside bar.
  const th = at(2, 'high'), tl = at(2, 'low'), tw = at(2, 'wo');
  draw(ctx, [...BASE, MOM, INS], 6 + ramp(t, S(2) + 0.2, 0.9)); range(ctx, ramp(t, S(2), 0.5));
  if (t > th) checkMark(ctx, xs(6) + 90, ys(111.8), clamp((t - th) / 0.3), 1.2, 21);
  if (t > tl) checkMark(ctx, xs(6) + 90, ys(107), clamp((t - tl) / 0.3), 1.2, 22);
  if (t > tw - 0.1) { label(ctx, 'INSIDE BAR', xs(6) + 30, ys(103.5) + 70, BLUE, { size: 46, alpha: ramp(t, tw, 0.3) }); man(ctx, t, 820, 1470, 'happy', [[-90, -60], [40, 20]], 12, 0.7, { c: NAVY }); man(ctx, t, 940, 1470, 'grin', [[-60, -40], [20, 10]], 23, 0.42, { c: BLUE }); }
  w(ctx, 'ANDAR KI CANDLE', 540, 330, S(2), t, { size: 96, c: NAVY });
}
function s3(ctx, t) { // Matlab, aaj kisi ne pichhli range nahi todi. Dono taraf ke log ruk gaye.
  const td = at(3, 'dono');
  P.band(ctx, 120, 960, 640, 1040, SLATE, 0.12, ramp(t, S(3), 0.5)); C.level(ctx, 640, 120, 960, { c: GRN, w: 6 }); C.level(ctx, 1040, 120, 960, { c: RED, w: 6 });
  label(ctx, 'RANGE', 540, 860, SLATE, { size: 60 });
  if (t > td - 0.2) { for (let i = 0; i < 3; i++) J.waiter(ctx, t, 260 + i * 150, 1440, 0.45, GRN, 'neutral', 31 + i); for (let i = 0; i < 3; i++) J.waiter(ctx, t, 640 + i * 150, 1440, 0.45, RED, 'neutral', 35 + i); }
  stamp(ctx, 'DONO RUKE', 540, 330, td, t, { size: 110, c: SLATE });
}
function spring(ctx, x, y0, len, wd, col) { const n = 12, pts = []; for (let i = 0; i <= n; i++) pts.push([x + (i % 2 ? wd : -wd) * (i && i < n ? 1 : 0), y0 - len * i / n]); strokePath(ctx, pts, { w: 12, c: col, seed: 41 }); }
function s4(ctx, t) { // Ye spring ke dabne jaisa hai. Range sikudti hai, phir khulti hai.
  const ts = at(4, 'sikudti'), tk = at(4, 'khulti');
  const len = t < tk ? lerp(560, 240, ramp(t, ts - 0.3, 1)) : lerp(240, 700, clamp((t - tk) / 0.25)) - Math.sin((t - tk) * 14) * 40 * Math.max(0, 1 - (t - tk));
  spring(ctx, 540, 1350, len, 110, SLATE); box(ctx, 380, 1350 - len - 30, 320, 40, { fill: BLUE, c: BLUE, lw: 4, seed: 42 }); if (t > tk) H.hit('pop', tk, 0.45, 'turn');
  stamp(ctx, t < tk ? 'DABI HUI SPRING' : 'KHULI!', 540, 330, t < tk ? S(4) + 0.2 : tk, t, { size: 104, c: t < tk ? SLATE : GRN, sfx: t >= tk });
}
function s5(ctx, t) { // Niyam? Mother bar ka high toote, to upar ki chaal. Low toote, to neeche ki.
  const th = at(5, 'high'), tl = at(5, 'low');
  draw(ctx, [...BASE, MOM, INS], 7, { dim: i => i < 5 }); range(ctx);
  if (t > th) { draw(ctx, [...BASE, MOM, INS, UP[0]], 7 + ramp(t, th, 0.8), { dim: i => i < 5 }); P.arrow(ctx, xs(7), ys(116) - 20, xs(7), ys(116) - 200, GRN, ramp(t, th + 0.5, 0.4), 14, 51); }
  if (t > tl) { ctx.save(); ctx.globalAlpha *= 0.55; C.draw(ctx, [FAKE[1]], { x0: xs(7.5), x1: xs(8.5), top: B.top, bot: B.bot, min: B.min, max: B.max }, { N: 1, n: ramp(t, tl, 0.8), bodyW: 0.6 }); ctx.restore(); P.arrow(ctx, xs(8), ys(102.6) + 20, xs(8), ys(102.6) + 160, RED, ramp(t, tl + 0.5, 0.4), 14, 52); }
  stamp(ctx, 'NIYAM', 540, 330, S(5) + 0.05, t, { size: 120, c: NAVY, sfx: false });
}
function s6(ctx, t) { // Stop loss, doosri taraf. Mother bar ke us paar.
  const tu = at(6, 'paar');
  draw(ctx, [...BASE, MOM, INS, UP[0]], 8, { dim: i => i < 5 }); range(ctx);
  C.level(ctx, ys(102.6), xs(4.6), B.x1, { c: RED, w: 9, dash: false, prog: ramp(t, S(6) + 0.2, 0.6) }); P.pill(ctx, 'STOP LOSS', 760, ys(102.6) + 70, RED, pop(t, S(6) + 0.3, 0.3), 44);
  P.arrow(ctx, xs(7) - 120, ys(113) + 60, xs(7) - 120, ys(102.6) - 20, SLATE, ramp(t, tu, 0.5), 10, 61); label(ctx, 'US PAAR', xs(7) - 230, ys(108), SLATE, { size: 40, alpha: ramp(t, tu, 0.3) });
  w(ctx, 'STOP DOOSRI TARAF', 540, 330, S(6), t, { size: 90, c: RED });
}
function s7(ctx, t) { // Sabse achha inside bar, trend ke beech mein, trend ki disha mein toot'ta hai.
  const b = { x0: 80, x1: 1000, top: 600, bot: 1320, min: 90, max: 140 };
  const cs = C.mk([94, 97, 99, 98.4, 98.9, 103, 107, 106, 106.4, 111, 115, 114.2, 114.6, 120, 125], 71, { open: 92, wick: 0.25 });
  C.draw(ctx, cs, b, { n: clamp((t - S(7)) / 1.6) * 15, N: 15, bodyW: 0.6, color: { 4: BLUE, 8: BLUE, 12: BLUE } });
  P.arrow(ctx, 120, 1260, 960, 640, GRN, ramp(t, at(7, 'disha'), 0.6), 12, 72);
  label(ctx, 'TREND KI DISHA MEIN', 540, 1440, GRN, { size: 50, alpha: ramp(t, at(7, 'disha'), 0.3) });
  w(ctx, 'SABSE ACHHA', 540, 330, S(7), t, { size: 100, c: GRN });
}
function s8(ctx, t) { // Par dhyaan rahe. Kai baar pehle ek taraf jhootha break hota hai, phir asli chaal ulti.
  const tj = at(8, 'jhootha'), tp = at(8, 'phir');
  draw(ctx, [...BASE, MOM, INS], 7, { dim: i => i < 5 }); range(ctx);
  draw(ctx, [...BASE, MOM, INS, ...FAKE], 7 + ramp(t, tj - 0.3, 0.8) + ramp(t, tp, 0.9), { dim: i => i < 5 });
  if (t > tj) { label(ctx, 'JHOOTHA BREAK', xs(7), ys(114.2) - 50, RED, { size: 40, alpha: ramp(t, tj, 0.3) }); J.runner(ctx, t, xs(7) - 230, 1460, 0.45, GRN, t > tp ? 'shock' : 'grin', 81); }
  if (t > tp) P.arrow(ctx, xs(8) + 60, ys(108), xs(8) + 60, ys(102), RED, ramp(t, tp, 0.5), 12, 82);
  stamp(ctx, 'DHYAAN RAHE', 540, 330, S(8) + 0.05, t, { size: 104, c: RED, sfx: false });
}
function s9(ctx, t) { // Isliye break ke baad, candle ke close ka intezaar karo.
  const tc = at(9, 'close'), ti = at(9, 'intezaar');
  draw(ctx, [...BASE, MOM, INS], 7, { dim: i => i < 5 }); range(ctx);
  const k = clamp((t - S(9)) / Math.max(1.5, E(9) - S(9) - 0.5)); draw(ctx, [...BASE, MOM, INS, UP[0]], 7 + k, { dim: i => i < 5 });
  P.clock(ctx, 840, 760, 110, 3, 15 + k * 15 * 4, pop(t, tc, 0.35), 91);
  if (k >= 1) checkMark(ctx, xs(7) + 90, ys(115.5), clamp((t - S(9) - 1.5) / 0.3), 1.4, 92);
  stamp(ctx, 'CLOSE KA INTEZAAR', 540, 330, ti, t, { size: 84, c: BLUE });
}
function s10(ctx, t) { // Yaad rakho. Inside bar signal nahi, chetaavni hai. Kuch hone waala hai.
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
  const tc = at(10, 'chetaavni'); const k = pop(t, tc, 0.4);
  if (k > 0) { ctx.save(); ctx.translate(540, 860); ctx.scale(k, k); ctx.fillStyle = YEL; ctx.strokeStyle = CH; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -230); ctx.lineTo(240, 190); ctx.lineTo(-240, 190); ctx.closePath(); ctx.fill(); ctx.stroke(); text(ctx, '!', 0, 140, { size: 260, c: CH }); ctx.restore(); }
  P.pill(ctx, 'SIGNAL NAHI', 540, 1200, SLATE, pop(t, at(10, 'signal'), 0.3), 48);
  label(ctx, 'KUCH HONE WAALA HAI', 540, 1420, BLUE, { size: 52, alpha: ramp(t, at(10, 'kuch'), 0.3) });
}
function s11(ctx, t) { // Aapne inside bar par trade kiya hai? Comment karo.
  draw(ctx, [...BASE, MOM, INS], 7, { dim: i => i < 5 }); range(ctx, 1, 0.5);
  w(ctx, 'KABHI TRADE KIYA?', 540, 330, S(11), t, { size: 96, c: NAVY }); cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
