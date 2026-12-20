// 7% Club trading lesson, 28 Dec 2026 (pending owner's yes): the opening range for intraday traders.
// Toby Crabel, Day Trading with Short Term Price Patterns and Opening Range Breakout (1990). The 9:15-9:30 high and low
// mark the opening range; chop inside it, a break out of it shows which side is winning, a quick return inside is a warning. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Toby Crabel, Opening Range Breakout (1990). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, marks } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

// 1-minute style candles: first 15 = opening range, then chop inside, then a break
const OR = C.mk([100.6, 101.8, 100.9, 102.4, 101.5, 100.2, 99.4, 100.1, 101.2, 102.9, 102.1, 100.8, 99.6, 100.5, 101.4], 28, { wick: 0.4, open: 100 });
const HI = Math.max(...OR.map(d => d.h)), LO = Math.min(...OR.map(d => d.l));
const CHOP = C.mk([102.2, 100.4, 101.9, 100.1, 102.6, 101], 29, { wick: 0.5, open: 101.4 });
const UP = C.mk([102.4, 103.9, 105.2, 104.6, 106.4, 107.8], 30, { wick: 0.3, open: 101 });
const FAKE = C.mk([102.4, 104.1, 103.2, 101.6, 100.2, 98.6], 31, { wick: 0.3, open: 101 });
const B = { x0: 40, x1: 1040, top: 520, bot: 1300, min: 95.5, max: 109 }, N = 27;
const DOWN = C.mk([99.6, 98.4, 97.8, 98.3, 97.1, 96.4], 32, { wick: 0.3, open: 101 });
const BZ = { x0: 40, x1: 1040, top: 640, bot: 1320, min: 98.6, max: 104 }, NZ = 16;
const XE = C.X(14.5, B, N);
const lines = (ctx, kh = 1, kl = 1, shade = 0, b = B) => { const yh = C.Y(HI, b), yl = C.Y(LO, b);
  if (shade > 0) { ctx.save(); ctx.globalAlpha = 0.12 * shade; ctx.fillStyle = BLUE; ctx.fillRect(b.x0, yh, b.x1 - b.x0, yl - yh); ctx.restore(); }
  C.level(ctx, yh, b.x0, b.x1, { c: GRN, w: 7, prog: kh }); C.level(ctx, yl, b.x0, b.x1, { c: RED, w: 7, prog: kl }); return [yh, yl]; };
const clock = (ctx, x, y, r, mins, seed) => { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  strokePath(ctx, Array.from({ length: 41 }, (_, i) => [x + r * Math.cos(i / 40 * Math.PI * 2), y + r * Math.sin(i / 40 * Math.PI * 2)]), { w: 7, c: SLATE, seed });
  const hA = ((9 + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2, mA = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  strokePath(ctx, [[x, y], [x + r * 0.5 * Math.cos(hA), y + r * 0.5 * Math.sin(hA)]], { w: 9, c: CH, seed: seed + 1 });
  strokePath(ctx, [[x, y], [x + r * 0.8 * Math.cos(mA), y + r * 0.8 * Math.sin(mA)]], { w: 6, c: CH, seed: seed + 2 }); };

function s0(ctx, t) { // Intraday karte ho? Trade se pehle, subah ki yeh 2 lines kheencho.
  w(ctx, 'INTRADAY?', 540, 320, S(0), t, { size: 100, c: NAVY, dur: 0.4 });
  C.draw(ctx, OR, BZ, { n: 15, N: NZ });
  const tl = at(0, '2'); lines(ctx, clamp((t - tl) / 0.6), clamp((t - tl - 0.3) / 0.6), 0, BZ);
  stamp(ctx, '2 LINES', 760, 470, tl, t, { size: 90, c: YEL });
  man(ctx, t, 860, 1460, 'smug', [[-160, -150], [30, 10]], 5, 0.55);
}
function s1(ctx, t) { // 9:15 se 9:30 tak ka, sabse ooncha bhaav, aur sabse neecha bhaav. Ise kehte hain Opening Range.
  const k = clamp((t - S(1)) / 2.2), mins = 15 + 15 * k; C.draw(ctx, OR, BZ, { n: 15 * k, N: NZ });
  clock(ctx, 880, 340, 100, mins, 11); text(ctx, '9:' + String(Math.round(mins)).padStart(2, '0'), 650, 370, { size: 90, c: NAVY });
  const to = at(1, 'ooncha'), tn = at(1, 'neecha'); const [yh, yl] = lines(ctx, clamp((t - to) / 0.5), clamp((t - tn) / 0.5), ramp(t, at(1, 'opening'), 0.4), BZ);
  label(ctx, 'HIGH', 980, yh - 20, GRN, { size: 44, alpha: ramp(t, to, 0.3) }); label(ctx, 'LOW', 980, yl + 50, RED, { size: 44, alpha: ramp(t, tn, 0.3) });
  w(ctx, 'OPENING RANGE', 540, 1420, at(1, 'opening'), t, { size: 86, c: BLUE, dur: 0.45 });
}
function s2(ctx, t) { // Toby Crabel ne, 1990 mein, is par poori kitaab likhi.
  w(ctx, 'TOBY CRABEL', 540, 320, S(2), t, { size: 96, c: NAVY, dur: 0.4 });
  scaleIn(ctx, pop(t, at(2, 'kitaab') - 0.6, 0.45), 540, 860, () => book(ctx, 0, 0, 1.25, 41, ['OPENING', 'RANGE', 'BREAKOUT', ''], 'TOBY CRABEL, 1990', '#2f4f7a'));
  stamp(ctx, '1990', 860, 560, at(2, '1990'), t, { size: 90, c: YEL, rot: 0.08 });
}
function s3(ctx, t) { // Range ke andar keemat, upar neeche jhoolti hai. Yahan trade, matlab baar baar stop loss.
  const k = clamp((t - S(3)) / 2.4); C.draw(ctx, [...OR, ...CHOP], B, { n: 15 + 6 * k, N, dim: i => i < 15 });
  lines(ctx, 1, 1, 1); w(ctx, 'ANDAR = JHOOLA', 540, 320, S(3), t, { size: 80, c: NAVY, dur: 0.45 });
  const ts = at(3, 'stop'); for (let i = 0; i < 4; i++) { const kk = clamp((t - ts - i * 0.25) / 0.25); if (kk > 0) crossMark(ctx, 200 + i * 200, 1420, kk, 1, 50 + i); }
  label(ctx, 'STOP LOSS', 540, 1340, RED, { size: 52, alpha: ramp(t, ts, 0.3) });
}
function s4(ctx, t) { // Keemat range ke upar nikle, to khareedaar jeete. Neeche nikle, to bechne waale.
  const tn = at(4, 'neeche'), up = t < tn, k = clamp((t - (up ? S(4) : tn)) / 1.4);
  C.draw(ctx, [...OR, ...(up ? UP : DOWN)], B, { n: 15 + 6 * k, N, dim: i => i < 15 }); lines(ctx, 1, 1, 0.5);
  if (up) { const tk = at(4, 'khareedaar'); if (t > tk) { man(ctx, t, 260, 1460, 'grin', [[-150, -170], [150, -170]], 61, 0.55, { c: GRN }); label(ctx, 'KHAREEDAAR JEETE', 540, 470, GRN, { size: 60, alpha: ramp(t, tk, 0.3) }); } }
  else { const tb = at(4, 'bechne'); if (t > tb) { man(ctx, t, 260, 1460, 'grin', [[-150, -170], [150, -170]], 62, 0.55, { c: RED }); label(ctx, 'BECHNE WAALE JEETE', 540, 470, RED, { size: 60, alpha: ramp(t, tb, 0.3) }); } }
  w(ctx, up ? 'UPAR NIKLE' : 'NEECHE NIKLE', 540, 320, up ? S(4) : tn, t, { size: 84, c: up ? GRN : RED, dur: 0.4 });
}
function s5(ctx, t) { // Aur breakout ke baad keemat, wapas range ke andar aa jaaye, to saavdhaan. Woh fake ho sakta hai.
  const k = clamp((t - S(5)) / 2.4); C.draw(ctx, [...OR, ...FAKE], B, { n: 15 + 6 * k, N, dim: i => i < 15 }); lines(ctx, 1, 1, 0.5);
  label(ctx, 'BREAKOUT', C.X(16, B, N), C.Y(105, B) - 40, GRN, { size: 44, alpha: ramp(t, at(5, 'breakout'), 0.3) });
  const tw = at(5, 'wapas'); if (t > tw) { strokePath(ctx, [[C.X(17, B, N), C.Y(104.6, B)], [C.X(19, B, N), C.Y(101.5, B)]], { w: 8, c: YEL, seed: 71, prog: ramp(t, tw, 0.4) });
    fillPoly(ctx, [[C.X(19, B, N) - 25, C.Y(101.5, B) - 15], [C.X(19, B, N) + 15, C.Y(101.5, B) - 30], [C.X(19, B, N) + 5, C.Y(101.5, B) + 15]], YEL, 72, 0.2); }
  w(ctx, 'SAAVDHAAN', 540, 320, at(5, 'saavdhaan'), t, { size: 96, c: YEL, dur: 0.4 });
  stamp(ctx, 'FAKE?', 780, 1420, at(5, 'fake'), t, { size: 120, c: RED, rot: -0.06 });
  if (t > at(5, 'saavdhaan')) { man(ctx, t, 240, 1460, 'shock', [[-150, -120], [150, -120]], 73, 0.5); marks(ctx, 240, 1100, 1, 74); }
}
function s6(ctx, t) { // Aap pehle 15 minute mein trade karte ho, ya range ka wait? Comment karo.
  w(ctx, '15 MINUTE KA WAIT?', 540, 320, S(6), t, { size: 80, c: NAVY, dur: 0.45 });
  clock(ctx, 540, 700, 190, 15 + 15 * clamp((t - S(6)) / 2.5), 81);
  cta(ctx, t, at(6, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
