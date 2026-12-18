// 7% Club trading lesson, 23 Dec 2026 (pending owner's yes): Stan Weinstein's four stages.
// Stan Weinstein, Secrets for Profiting in Bull and Bear Markets (1988): base, advance, top, decline; read on a weekly chart with the
// 30-week moving average; buying is discussed only for stage 2. Charts are illustrations, not a real stock.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Stan Weinstein, Secrets for Profiting in Bull and Bear Markets (1988). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const CL = [100, 102.5, 99, 101.5, 98.5, 101, 99.5, 102, 98.8, 101.6, 100.2, 102.4, // stage 1 base (0-11)
  106, 109.5, 107.2, 112.6, 116, 113.4, 118.8, 123, 120.4, 126.5, 131, 135.2, // stage 2 advance (12-23)
  133, 138.2, 134.4, 139, 133.6, 137.8, 132.8, 136, // stage 3 top (24-31)
  130, 126.4, 128.2, 121.5, 117, 119.2, 113, 108.6, 110.4, 104.5, 101, 98]; // stage 4 decline (32-43)
const CS = C.mk(CL, 23, { wick: 0.3 });
const N = CS.length;
const B = { x0: 50, x1: 1030, top: 520, bot: 1300, min: 92, max: 146 };
const MA = CL.map((_, i) => { const a = Math.max(0, i - 7); const s = CL.slice(a, i + 1); return s.reduce((x, y) => x + y, 0) / s.length; });
const ST = [{ a: 0, b: 11, c: SLATE, n: 'STAGE 1', s: 'SAPAAT' }, { a: 12, b: 23, c: GRN, n: 'STAGE 2', s: 'TREND' }, { a: 24, b: 31, c: YEL, n: 'STAGE 3', s: 'THAKAAN' }, { a: 32, b: 43, c: RED, n: 'STAGE 4', s: 'GIRAAVAT' }];
const zone = (ctx, z, k, hi = false) => { if (k <= 0) return; const x0 = C.X(z.a, B, N) - 11, x1 = C.X(z.b, B, N) + 11;
  ctx.save(); ctx.globalAlpha = (hi ? 0.18 : 0.1) * k; ctx.fillStyle = z.c; ctx.fillRect(x0, B.top - 40, x1 - x0, B.bot - B.top + 60); ctx.restore();
  label(ctx, z.n, (x0 + x1) / 2, B.top - 60, z.c, { size: 34, alpha: k }); if (!hi) label(ctx, z.s, (x0 + x1) / 2, B.bot + 70, z.c, { size: 34, alpha: k }); };
const maLine = (ctx, upto, k = 1, c = BLUE) => { const pts = MA.slice(0, upto).map((v, i) => [i, v]); if (pts.length > 1) C.path(ctx, pts, B, N, { prog: k, w: 9, c }); };

function s0(ctx, t) { // Girte share ko sasta samajhkar khareedna. Stan Weinstein ke hisaab se, yahi sabse badi galti hai.
  const n = 32 + clamp((t - S(0)) / 1.6) * 12; ctx.save(); ctx.globalAlpha = 0.9; C.draw(ctx, CS, B, { n, N, dim: i => i < 32 }); ctx.restore();
  const ts = at(0, 'sasta'); if (t > ts) { const k = pop(t, ts, 0.35); scaleIn(ctx, k, 820, 1120, () => { box(ctx, -130, -60, 260, 120, { fill: '#fff4d6', c: YEL, lw: 6, seed: 3 }); text(ctx, 'SASTA!', 0, 22, { size: 60, c: YEL }); }); }
  man(ctx, t, 560, 1480, t > at(0, 'galti') ? 'shock' : 'grin', [[110, -150], [-60, -20]], 4, 0.55);
  w(ctx, 'STAN WEINSTEIN', 540, 300, at(0, 'stan'), t, { size: 70, c: NAVY, dur: 0.45 });
  stamp(ctx, 'SABSE BADI GALTI', 540, 420, at(0, 'galti'), t, { size: 84, c: RED, rot: -0.03 });
}
function s1(ctx, t) { // Unki kitaab kehti hai, har share, chaar stage se guzarta hai.
  scaleIn(ctx, pop(t, S(1), 0.4), 330, 760, () => book(ctx, 0, 0, 1.0, 30, ['SECRETS FOR', 'PROFITING IN', 'BULL AND', 'BEAR MARKETS'], 'STAN WEINSTEIN, 1988', '#2f4f7a'));
  const tc = at(1, 'chaar');
  ST.forEach((z, i) => { const k = pop(t, tc + i * 0.22, 0.35); scaleIn(ctx, k, 820, 500 + i * 190, () => { box(ctx, -150, -70, 300, 140, { fill: '#ffffff', c: z.c, lw: 7, seed: 40 + i }); text(ctx, String(i + 1), -90, 26, { size: 80, c: z.c }); text(ctx, z.s, 30, 18, { size: 36, c: z.c }); }); });
  w(ctx, '4 STAGE', 540, 1340, tc, t, { size: 96, c: NAVY, dur: 0.4 });
}
function s2(ctx, t) { // Stage ek, keemat sapaat ghoomti hai. Stage do, upar ka trend.
  const t2 = at(2, 'do'); const n = t < t2 ? 1 + clamp((t - S(2)) / Math.max(0.6, t2 - S(2) - 0.2)) * 11 : 12 + clamp((t - t2) / 1.4) * 12;
  C.draw(ctx, CS, B, { n, N }); zone(ctx, ST[0], ramp(t, S(2) + 0.2, 0.3)); zone(ctx, ST[1], ramp(t, t2, 0.3));
  if (t > t2 + 0.4) strokePath(ctx, [[C.X(13, B, N), C.Y(104, B) + 60], [C.X(23, B, N), C.Y(134, B) + 60]], { w: 10, c: GRN, seed: 70, prog: clamp((t - t2 - 0.4) / 0.6) });
  w(ctx, t < t2 ? 'PEHLE SAPAAT' : 'PHIR TREND', 540, 320, t < t2 ? S(2) : t2, t, { size: 84, c: t < t2 ? SLATE : GRN, dur: 0.4 });
}
function s3(ctx, t) { // Stage teen, upar jaakar thakaan. Aur stage chaar, giraavat.
  const t4 = at(3, 'chaar'); const n = t < t4 ? 24 + clamp((t - S(3)) / Math.max(0.6, t4 - S(3) - 0.2)) * 8 : 32 + clamp((t - t4) / 1.4) * 12;
  C.draw(ctx, CS, B, { n, N }); ST.slice(0, 2).forEach(z => zone(ctx, z, 1)); zone(ctx, ST[2], ramp(t, S(3) + 0.2, 0.3)); zone(ctx, ST[3], ramp(t, t4, 0.3));
  if (t < t4) man(ctx, t, C.X(28, B, N), C.Y(140, B) - 40, 'tired', [[-40, 30], [40, 30]], 71, 0.42, { lean: 8 });
  w(ctx, t < t4 ? 'UPAR THAKAAN' : 'PHIR GIRAAVAT', 540, 320, t < t4 ? S(3) : t4, t, { size: 84, c: t < t4 ? YEL : RED, dur: 0.4 });
}
function s4(ctx, t) { // Pehchaan kaise karein? Weekly chart pe, 30 hafte ka moving average lagao.
  const tw = at(4, 'weekly'), tm = at(4, 'moving');
  ctx.save(); ctx.globalAlpha = 0.85; C.draw(ctx, CS, B, { N }); ctx.restore();
  w(ctx, 'PEHCHAAN KAISE?', 540, 300, S(4), t, { size: 80, c: NAVY, dur: 0.4 });
  if (t > tw) { const k = pop(t, tw, 0.35); scaleIn(ctx, k, 230, 430, () => { box(ctx, -150, -46, 300, 92, { fill: SLATE, c: SLATE, lw: 4, seed: 80 }); text(ctx, 'WEEKLY', 0, 18, { size: 50, c: '#ffffff' }); }); }
  if (t > tm - 0.3) { maLine(ctx, N, clamp((t - tm + 0.3) / 1.4)); label(ctx, '30 HAFTE KA MA', 790, 430, BLUE, { size: 44, alpha: ramp(t, tm, 0.3) }); }
}
function s5(ctx, t) { // Keemat uske upar ho, aur average khud upar mud raha ho, to woh stage do hai. Weinstein, khareed ki baat sirf isi stage mein karte the.
  const ta = at(5, 'average'), td = at(5, 'do'), tw = at(5, 'weinstein');
  C.draw(ctx, CS, B, { N, dim: i => t > td && (i < 12 || i > 23) }); maLine(ctx, N);
  if (t > td) zone(ctx, ST[1], ramp(t, td, 0.3), true);
  const row = (y, s, t0) => { if (t < t0) return; const k = pop(t, t0, 0.35); scaleIn(ctx, k, 540, y, () => { text(ctx, s, 40, 14, { size: 46, c: NAVY }); checkMark(ctx, -330, 0, 1, 1, 90 + y); }); };
  row(300, 'KEEMAT MA KE UPAR', S(5) + 0.2); row(400, 'MA UPAR MUD RAHA', ta + 0.2);
  stamp(ctx, 'SIRF STAGE 2', 540, 1440, tw, t, { size: 110, c: GRN, rot: -0.03 });
}
function s6(ctx, t) { // Aapka pasandida share, abhi kis stage mein hai? Comment karo.
  w(ctx, 'AAPKA SHARE', 540, 300, S(6), t, { size: 84, c: NAVY, dur: 0.4 });
  w(ctx, 'KIS STAGE MEIN?', 540, 410, S(6) + 0.4, t, { size: 84, c: NAVY, dur: 0.4 });
  ST.forEach((z, i) => { const k = pop(t, S(6) + 0.5 + i * 0.15, 0.35); scaleIn(ctx, k, 180 + i * 240, 700, () => { box(ctx, -100, -100, 200, 200, { fill: '#ffffff', c: z.c, lw: 8, seed: 100 + i }); text(ctx, String(i + 1), 0, 40, { size: 120, c: z.c }); }); });
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1460, 'grin', [[-150, -160], [20, 10]], 85, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
