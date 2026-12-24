// 7% Club Short (4 Jan 2027): market structure, BOS and CHoCH (Smart Money terms; viral now in Hindi trading Shorts). Drawn illustration.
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
const Z = [[0, 100], [1, 108], [2, 104], [3, 113], [4, 109], [5, 118], [6, 113], [7, 117], [8, 108], [9, 112], [10, 103.5]];
const N = 11, B = { x0: 90, x1: 990, top: 560, bot: 1300, min: 96, max: 122 };
const xs = i => C.X(i, B, N), ys = p => C.Y(p, B);
const sub = (n, prog) => J.zig(null, Z.slice(0, n), B, N, prog);
function chart(ctx, n, prog = 1, c = CH) { J.zig(ctx, Z.slice(0, n), B, N, prog, { c, w: 9 }); }
function tags(ctx, t, list, t0, step = 0.25) { list.forEach(([i, s, col, dy], k) => { const a = ramp(t, t0 + k * step, 0.3); J.dot(ctx, Z[i], B, N, col, a, 13); J.tag(ctx, s, Z[i], B, N, col, a, dy, 36); }); }
function s0(ctx, t) { // Trend kab badal raha hai, ye chart do shabdon mein bata deta hai. BOS, aur CHoCH.
  const tb = at(0, 'bos'), tc = at(0, 'choch');
  chart(ctx, 11, ramp(t, S(0), 2.2)); man(ctx, t, 160, 1460, 'smug', [[-20, -10], [150, 160]], 11, 0.5);
  P.pill(ctx, 'BOS', 380, 1450, GRN, pop(t, tb, 0.3), 60); P.pill(ctx, 'CHoCH', 720, 1450, RED, pop(t, tc, 0.3), 60);
  w(ctx, 'TREND KAB BADLA?', 540, 330, S(0), t, { size: 96, c: NAVY });
}
function s1(ctx, t) { // Uptrend mein bhaav, naya high banaata hai. Aur har low, pichhle low se upar.
  const th = at(1, 'high'), tl = at(1, 'low');
  chart(ctx, 7, ramp(t, S(1), 1.6), GRN);
  tags(ctx, t, [[1, 'HH', GRN, -45], [3, 'HH', GRN, -45], [5, 'HH', GRN, -45]], th);
  tags(ctx, t, [[2, 'HL', BLUE, 60], [4, 'HL', BLUE, 60], [6, 'HL', BLUE, 60]], tl);
  const p = C.tipOf(Z.slice(0, 7), ramp(t, S(1), 1.6)); J.runner(ctx, t, xs(p[0]), ys(p[1]) - 30, 0.4, GRN, 'grin', 12);
  w(ctx, 'UPTREND', 540, 330, S(1), t, { size: 110, c: GRN });
}
function s2(ctx, t) { // Jab bhaav pichhla high todta hai, use kehte hain BOS. Break of structure. Trend zinda hai.
  const tt = at(2, 'todta'), tb = at(2, 'bos'), tz = at(2, 'zinda');
  chart(ctx, 3); J.hline(ctx, Z[1], B, N, SLATE, ramp(t, S(2), 0.6), 5);
  chart(ctx, 3, 1, GRN); if (t > tt) { const k = clamp((t - tt) / 0.6); J.zig(ctx, Z.slice(2, 4), B, N, k, { c: GRN, w: 11 }); }
  if (t > tb - 0.1) { J.tag(ctx, 'BOS', [2.4, 108], B, N, GRN, pop(t, tb, 0.3), -30, 52); H.hit('pop', tb, 0.3); }
  label(ctx, 'BREAK OF STRUCTURE', 540, 1420, GRN, { size: 50, alpha: ramp(t, at(2, 'break'), 0.3) });
  stamp(ctx, t > tz - 0.1 ? 'TREND ZINDA' : 'BOS', 540, 330, t > tz - 0.1 ? tz : tb, t, { size: 110, c: GRN, sfx: t > tz - 0.1 });
}
function s3(ctx, t) { // Har BOS par, trend waale khush. Sab theek chal raha hai.
  chart(ctx, 7, 1, GRN); [[1, 3], [3, 5]].forEach(([a, c], k) => { J.hline(ctx, Z[a], B, N, SLATE, 1, 4); J.tag(ctx, 'BOS', [a + 1.4, Z[a][1]], B, N, GRN, pop(t, S(3) + 0.2 + k * 0.3, 0.3), -30, 40); });
  P.crowd(ctx, t, 220, 1460, 5, 160, 0.5, GRN, 'happy', 1, 31);
  checkMark(ctx, 860, 700, clamp((t - at(3, 'theek')) / 0.35), 2, 32);
  w(ctx, 'SAB THEEK HAI', 540, 330, S(3), t, { size: 100, c: GRN });
}
function s4(ctx, t) { // Phir ek din, bhaav naya high nahi bana paata.
  const tn = at(4, 'nahi');
  chart(ctx, 7, 1, GRN); J.hline(ctx, Z[5], B, N, SLATE, 1, 4); chart(ctx, 8, 1); J.zig(ctx, Z.slice(6, 8), B, N, ramp(t, S(4), 1), { c: CH, w: 9 });
  if (t > tn - 0.1) { J.tag(ctx, 'NAYA HIGH NAHI', Z[7], B, N, RED, pop(t, tn, 0.3), -60, 40); text(ctx, '?', xs(7), ys(117) - 110, { size: 90, c: RED, alpha: ramp(t, tn, 0.3) }); }
  man(ctx, t, 860, 1460, 'worried', [[-60, -120], [60, 120]], 41, 0.5);
  w(ctx, 'PHIR EK DIN', 540, 330, S(4), t, { size: 100, c: NAVY });
}
function s5(ctx, t) { // Aur neeche aakar, aakhri higher low tod deta hai.
  const tt = at(5, 'tod');
  chart(ctx, 8); J.hline(ctx, Z[6], B, N, BLUE, 1, 6); J.tag(ctx, 'AAKHRI HL', Z[6], B, N, BLUE, 1, 60, 36);
  J.zig(ctx, Z.slice(7, 9), B, N, ramp(t, S(5) + 0.2, Math.max(0.6, tt - S(5))), { c: RED, w: 11 });
  if (t > tt) { ctx.save(); ctx.globalAlpha *= 1 - clamp((t - tt) / 0.6); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(xs(7.6), ys(113), 70 * clamp((t - tt) / 0.3) + 10, 0, 7); ctx.fill(); ctx.restore(); H.hit('drop', tt, 0.45, 'turn'); }
  w(ctx, 'HL TOOTA', 540, 330, tt, t, { size: 110, c: RED });
}
function s6(ctx, t) { // Ye hai CHoCH. Change of character. Pehli baar khareedaar haare hain.
  const th = at(6, 'haare');
  chart(ctx, 9); J.hline(ctx, Z[6], B, N, BLUE, 1, 6); J.tag(ctx, 'CHoCH', [7.6, 113], B, N, RED, pop(t, S(6), 0.3), 70, 56);
  label(ctx, 'CHANGE OF CHARACTER', 540, 1360, RED, { size: 48, alpha: ramp(t, at(6, 'change'), 0.3) });
  if (t > th - 0.1) { man(ctx, t, 300, 1480, 'cry', [[-40, -30], [40, 30]], 61, 0.45, { c: GRN }); man(ctx, t, 780, 1480, 'smug', [[-120, -60], [120, 60]], 62, 0.45, { c: RED }); }
  stamp(ctx, 'CHoCH', 540, 330, S(6) + 0.05, t, { size: 140, c: RED });
}
function s7(ctx, t) { // CHoCH ka matlab, turant bechna nahi. Matlab hai, ab naye buy band.
  const tn = at(7, 'nahi'), tb = at(7, 'band');
  P.pill(ctx, 'TURANT SELL', 300, 700, RED, pop(t, S(7) + 0.2, 0.3), 50); if (t > tn) crossMark(ctx, 300, 700, clamp((t - tn) / 0.35), 2.2, 71);
  if (t > tb - 0.3) { P.pill(ctx, 'NAYA BUY', 780, 700, GRN, pop(t, tb - 0.3, 0.3), 50);
    ctx.save(); ctx.translate(780, 1020); ctx.scale(pop(t, tb, 0.35), pop(t, tb, 0.35)); ctx.fillStyle = RED; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150); } ctx.fill(); text(ctx, 'STOP', 0, 26, { size: 70, c: '#fff' }); ctx.restore(); }
  man(ctx, t, 300, 1300, 'neutral', [[-20, -10], [-110, -150]], 72, 0.6);
  w(ctx, 'BECHO NAHI, RUKO', 540, 330, S(7), t, { size: 96, c: NAVY });
}
function s8(ctx, t) { // Pakki palti tab, jab neeche bhi BOS ban jaaye. Low ke baad, aur neecha low.
  const tb = at(8, 'bos'), tl = at(8, 'neecha');
  chart(ctx, 9); J.hline(ctx, Z[8], B, N, SLATE, 1, 5);
  J.zig(ctx, Z.slice(8, 11), B, N, ramp(t, S(8) + 0.3, Math.max(1, tb - S(8))), { c: RED, w: 10 });
  if (t > tb - 0.1) J.tag(ctx, 'BOS NEECHE', [9.6, 108], B, N, RED, pop(t, tb, 0.3), 60, 48);
  if (t > tl - 0.1) { J.dot(ctx, Z[10], B, N, RED, pop(t, tl, 0.3), 15); J.tag(ctx, 'LL', Z[10], B, N, RED, pop(t, tl, 0.3), 60, 40); J.tag(ctx, 'LH', Z[9], B, N, RED, pop(t, tl, 0.3), -40, 40); }
  stamp(ctx, 'PAKKI PALTI', 540, 330, tb, t, { size: 110, c: RED });
}
function s9(ctx, t) { // Yaad rakho. BOS trend ko chalaata hai. CHoCH, use rokne ki pehli ghanti hai.
  const tb = at(9, 'bos'), tc = at(9, 'choch');
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 100, c: NAVY });
  if (t > tb - 0.1) { box(ctx, 80, 560, 430, 620, { fill: '#e7f4ea', c: GRN, lw: 6, seed: 91 }); text(ctx, 'BOS', 295, 650, { size: 70, c: GRN });
    const x = 295 + Math.sin(t * 2) * 6; P.arrow(ctx, 160, 1060, 440, 800, GRN, ramp(t, tb, 0.6), 14, 92); J.runner(ctx, t, x, 1100, 0.45, GRN, 'grin', 93); label(ctx, 'TREND CHALAATA', 295, 1150, GRN, { size: 36 }); }
  if (t > tc - 0.1) { box(ctx, 570, 560, 430, 620, { fill: '#fbe9e7', c: RED, lw: 6, seed: 94 }); text(ctx, 'CHoCH', 785, 650, { size: 70, c: RED });
    ctx.save(); ctx.translate(785, 760); ctx.rotate(Math.sin((t - tc) * 10) * 0.35 * Math.max(0, 1 - (t - tc) / 3)); ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(-90, 200); ctx.quadraticCurveTo(-90, 20, 0, 20); ctx.quadraticCurveTo(90, 20, 90, 200); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 220, 26, 0, 7); ctx.fill(); ctx.restore();
    H.hit('pop', tc + 0.1, 0.3); label(ctx, 'PEHLI GHANTI', 785, 1150, RED, { size: 36 }); }
}
function s10(ctx, t) { // Aap chart par, structure mark karte ho? Comment karo.
  w(ctx, 'STRUCTURE MARK KARTE HO?', 540, 330, S(10), t, { size: 70, c: NAVY });
  chart(ctx, 11, 1); tags(ctx, t, [[1, 'HH', GRN, -45], [2, 'HL', BLUE, 60], [7, 'LH', RED, -45], [10, 'LL', RED, 60]], S(10) + 0.2, 0.2);
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
