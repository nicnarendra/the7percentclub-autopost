// 7% Club trading lesson, 25 Dec 2026 (pending owner's yes): Mark Minervini's volatility contraction pattern (VCP).
// Mark Minervini, Trade Like a Stock Market Wizard (2013); US Investing Championship winner 1997 and 2021. Each pullback is smaller than
// the one before and volume dries up; a break above the last tight range often starts the move. Charts are illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Mark Minervini, Trade Like a Stock Market Wizard (2013). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const PTS = [[0, 100], [4, 75], [8, 98], [11, 86], [14, 97.5], [16, 91.5], [18, 98], [19, 97], [21, 99], [23, 108], [26, 116], [29, 124]];
const N = 30, B = { x0: 60, x1: 1020, top: 520, bot: 1130, min: 70, max: 128 }, VB = { top: 1190, bot: 1400 };
const VOL = Array.from({ length: N }, (_, i) => i < 21 ? lerp(1, 0.18, i / 20) * (0.8 + 0.2 * Math.abs(Math.sin(i * 1.7))) : i < 24 ? 1 : 0.7);
const line = (ctx, k, c = CH) => C.path(ctx, PTS, B, N, { prog: clamp(k / (PTS.length - 1)), w: 10, c });
const tipX = k => C.tipOf(PTS, clamp(k / (PTS.length - 1)))[0];
const vols = (ctx, upto, hi = false) => { const cw = (B.x1 - B.x0) / N * 0.6; for (let i = 0; i < N && i <= upto; i++) { const x = C.X(i, B, N), h = VOL[i] * (VB.bot - VB.top);
  ctx.save(); ctx.fillStyle = i >= 21 ? GRN : hi ? YEL : '#9aa4b2'; ctx.globalAlpha = 0.85; ctx.fillRect(x - cw / 2, VB.bot - h, cw, h); ctx.restore(); } };
const drop = (ctx, a, b, pct, c, k) => { if (k <= 0) return; const x = C.X(PTS[b][0], B, N) + 46, y0 = C.Y(PTS[a][1], B), y1 = C.Y(PTS[b][1], B);
  strokePath(ctx, [[x, y0], [x, lerp(y0, y1, ss(k))]], { w: 7, c, seed: 20 + a }); strokePath(ctx, [[x - 18, y0], [x + 18, y0]], { w: 7, c, seed: 30 + a });
  if (k >= 1) { strokePath(ctx, [[x - 18, y1], [x + 18, y1]], { w: 7, c, seed: 40 + a }); label(ctx, pct, x + 20, y1 + 60, c, { size: 52 }); } };
const trophy = (ctx, x, y, s, seed, yr) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillPoly(ctx, [[-90, -160], [90, -160], [60, -20], [-60, -20]], '#e8c46a', seed, 0.3); strokePath(ctx, [[-90, -160], [90, -160], [60, -20], [-60, -20], [-90, -160]], { w: 7, c: SLATE, seed: seed + 1 });
  strokePath(ctx, [[0, -20], [0, 40]], { w: 12, c: SLATE, seed: seed + 2 }); box(ctx, -70, 40, 140, 40, { fill: SLATE, c: SLATE, lw: 4, seed: seed + 3 });
  text(ctx, yr, 0, -70, { size: 46, c: NAVY }); ctx.restore(); };

function s0(ctx, t) { // 2 baar US Investing Championship jeetne waale, Mark Minervini, badi chaal se pehle, ek hi pattern dhoondhte hain.
  trophy(ctx, 360, 700, pop(t, S(0) + 0.1, 0.4) * 1.2, 1, '1997'); trophy(ctx, 720, 700, pop(t, S(0) + 0.35, 0.4) * 1.2, 5, '2021');
  label(ctx, 'US INVESTING CHAMPIONSHIP', 540, 880, DIM, { size: 44, alpha: ramp(t, at(0, 'championship'), 0.3) });
  w(ctx, '2 BAAR', 540, 330, S(0), t, { size: 100, c: YEL, dur: 0.35 });
  w(ctx, 'MARK MINERVINI', 540, 1040, at(0, 'mark'), t, { size: 84, c: NAVY, dur: 0.45 });
  const tp = at(0, 'pattern'); if (t > tp - 0.2) { const k = pop(t, tp, 0.4); scaleIn(ctx, k, 540, 1290, () => { box(ctx, -250, -70, 500, 140, { fill: '#ffffff', c: BLUE, lw: 7, seed: 9 }); text(ctx, '1 PATTERN', 0, 24, { size: 70, c: BLUE }); }); }
}
function s1(ctx, t) { // Naam hai VCP, yaani Volatility Contraction Pattern.
  const tv = at(1, 'vcp'), ty = at(1, 'yaani');
  stamp(ctx, 'VCP', 540, 440, tv, t, { size: 220, c: BLUE });
  ['VOLATILITY', 'CONTRACTION', 'PATTERN'].forEach((s, i) => { const k = ramp(t, ty + 0.15 + i * 0.35, 0.3); if (k <= 0) return;
    text(ctx, s[0], 260, 700 + i * 130, { size: 96, c: BLUE, alpha: k }); text(ctx, s.slice(1), 300, 700 + i * 130, { size: 74, c: NAVY, alpha: k, align: 'left' }); });
  scaleIn(ctx, pop(t, ty + 1.2, 0.4), 840, 1220, () => book(ctx, 0, 0, 0.7, 50, ['TRADE LIKE', 'A STOCK', 'MARKET', 'WIZARD'], 'MARK MINERVINI, 2013', '#7a2f2f'));
}
function s2(ctx, t) { // Share girta hai, maan lo 25 percent. Phir sambhalta hai, aur agli giraavat, sirf 12 percent.
  const tg = at(2, 'girta'), ts = at(2, 'sambhalta'), ta = at(2, 'agli');
  const k = t < ts ? clamp((t - tg) / 0.9) : t < ta ? 1 + clamp((t - ts) / Math.max(0.5, ta - ts)) : 2 + clamp((t - ta) / 0.8);
  line(ctx, k); drop(ctx, 0, 1, '-25%', RED, clamp((t - at(2, '25')) / 0.4)); drop(ctx, 2, 3, '-12%', RED, clamp((t - at(2, '12')) / 0.4));
  w(ctx, 'GIRAAVAT CHHOTI HOTI GAYI', 540, 330, at(2, 'sirf'), t, { size: 64, c: NAVY, dur: 0.5 });
}
function s3(ctx, t) { // Phir 6 percent. Har giraavat, pichhli se chhoti.
  const k = 3 + clamp((t - S(3)) / 0.9) * 2; line(ctx, k);
  drop(ctx, 0, 1, '-25%', RED, 1); drop(ctx, 2, 3, '-12%', RED, 1); drop(ctx, 4, 5, '-6%', RED, clamp((t - at(3, '6')) / 0.4));
  const th = at(3, 'har'); if (t > th) { const f = ss(clamp((t - th) / 0.8));
    strokePath(ctx, [[C.X(0, B, N), C.Y(102, B)], [lerp(C.X(0, B, N), C.X(16, B, N), f), lerp(C.Y(102, B), C.Y(99.5, B), f)]], { w: 6, c: BLUE, seed: 60 });
    strokePath(ctx, [[C.X(4, B, N), C.Y(73, B)], [lerp(C.X(4, B, N), C.X(16, B, N), f), lerp(C.Y(73, B), C.Y(89.5, B), f)]], { w: 6, c: BLUE, seed: 61 }); }
  w(ctx, 'HAR BAAR CHHOTI', 540, 330, th, t, { size: 84, c: BLUE, dur: 0.4 });
}
function s4(ctx, t) { // Matlab bechne waale, khatam ho rahe hain. Aur saath mein, volume bhi sookhta jaata hai.
  const tv = at(4, 'volume'); line(ctx, 5 + clamp((t - S(4)) / 2.5) * 2);
  if (t > tv - 0.3) { vols(ctx, Math.floor(tipX(7) / 1), true); label(ctx, 'VOLUME', 150, VB.top - 20, DIM, { size: 40 });
    strokePath(ctx, [[C.X(1, B, N), VB.top + 10], [C.X(19, B, N), VB.bot - 50]], { w: 8, c: YEL, seed: 70, prog: clamp((t - tv) / 0.8) }); label(ctx, 'SOOKHA', C.X(15, B, N), VB.top + 30, YEL, { size: 50, alpha: ramp(t, tv + 0.6, 0.3) }); }
  w(ctx, 'BECHNE WAALE KHATAM', 540, 330, S(4) + 0.1, t, { size: 74, c: NAVY, dur: 0.5 });
  if (t < tv) { const f = ss(clamp((t - S(4) - 0.6) / 1.2)); man(ctx, t, lerp(860, 1160, f), 1460, 'tired', [[-40, 30], [40, 30]], 71, 0.55, { lean: 10 }); label(ctx, 'SELLER', lerp(860, 1160, f), 1260, RED, { size: 36, alpha: 1 - f }); }
}
function s5(ctx, t) { // Jab keemat, aakhri chhoti range ki chhat todti hai, kai baar wahin se badi chaal shuru hoti hai.
  const tt = at(5, 'todti'), tc = at(5, 'chaal');
  const k = t < tt ? 7 + clamp((t - S(5)) / Math.max(0.6, tt - S(5))) : 8 + clamp((t - tt) / 1.6) * 3; line(ctx, k, k > 8 ? GRN : CH);
  vols(ctx, Math.floor(tipX(k)));
  const ry = C.Y(98.6, B); C.level(ctx, ry, C.X(16, B, N), C.X(22, B, N), { c: SLATE, w: 6 }); label(ctx, 'CHHAT', C.X(17, B, N), ry - 26, SLATE, { size: 38 });
  if (t > tt + 0.3) stamp(ctx, 'BREAKOUT', C.X(20, B, N), C.Y(118, B), tt + 0.3, t, { size: 84, c: GRN, rot: -0.05 });
  w(ctx, 'BADI CHAAL', 540, 330, tc, t, { size: 96, c: GRN, dur: 0.4 });
}
function s6(ctx, t) { // Aapne chart pe, yeh pattern dekha hai? Comment karo.
  w(ctx, 'YEH PATTERN DEKHA HAI?', 540, 320, S(6), t, { size: 68, c: NAVY, dur: 0.45 });
  ctx.save(); ctx.translate(540, 720); ctx.scale(0.55, 0.55); ctx.translate(-540, -825); line(ctx, 11 * clamp((t - S(6) - 0.2) / 1.4), BLUE); ctx.restore();
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1460, 'grin', [[-150, -160], [20, 10]], 85, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
