// 7% Club trading lesson, 21 Dec 2026 (pending owner's yes): the Darvas box.
// Nicolas Darvas, a professional dancer, How I Made $2,000,000 in the Stock Market (1960): buy when price breaks the top of a box,
// keep the stop just under the bottom of the newest box. Charts are illustrations, not a real stock.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Nicolas Darvas, How I Made $2,000,000 in the Stock Market (1960). Charts are illustrations.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, marks, fillPoly, circlePts } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const CL = [100, 103, 106.5, 110, 113, /* box 1 */ 111, 113.6, 109.4, 112.8, 110.2, 113.2, /* break */ 117, 120.5, /* box 2 */ 118.4, 122.6, 119, 122, 118.6, 122.4, /* break */ 126, 129.5, /* box 3 */ 127.4, 131.6, 128, 131, 127.6, /* fail */ 124.5, 122];
const CS = C.mk(CL, 21, { wick: 0.25 });
const N = CS.length;
const BOXES = [{ a: 5, b: 10, lo: 109, hi: 114 }, { a: 13, b: 18, lo: 118.2, hi: 123 }, { a: 21, b: 25, lo: 127.2, hi: 132 }];
const B = { x0: 60, x1: 1020, top: 470, bot: 1330, min: 98, max: 135 };
const drawBox = (ctx, bx, k, c = BLUE, seed = 1) => { if (k <= 0) return; const x0 = C.X(bx.a, B, N) - 20, x1 = C.X(bx.b, B, N) + 20, y0 = C.Y(bx.hi, B), y1 = C.Y(bx.lo, B);
  ctx.save(); ctx.fillStyle = 'rgba(31,95,174,0.08)'; ctx.fillRect(x0, y0, (x1 - x0), (y1 - y0) * k); ctx.restore();
  box(ctx, x0, y0, x1 - x0, (y1 - y0) * k, { c, lw: 6, seed, prog: k }); };

function s0(ctx, t) { // Ek dancer ne, share bazaar se, 20 lakh dollar banaye. Aur uska tareeka tha, bas kuch dibbe.
  const st = Math.floor(t * 3) % 2; // the dancer steps
  man(ctx, t, 300, 1260, 'grin', st ? [[-140, -170], [120, -60]] : [[-120, -60], [140, -170]], 3, 0.9, { legs: st ? [[-50, -20], [30, 10]] : [[-30, 10], [50, -20]], lean: st ? 6 : -6 });
  text(ctx, 'DANCER', 300, 820, { size: 54, c: DIM, alpha: ramp(t, S(0) + 0.2, 0.3) });
  const u = ss(clamp((t - S(0) - 0.2) / 1.3)); text(ctx, '$' + Math.round(lerp(0, 2000000, u)).toLocaleString('en-US'), 540, 340, { size: 130, c: GRN });
  text(ctx, '= 20 LAKH DOLLAR', 540, 440, { size: 50, c: DIM, alpha: ramp(t, at(0, 'dollar'), 0.3) });
  const td = at(0, 'dibbe'); for (let i = 0; i < 3; i++) { const k = pop(t, td + i * 0.2, 0.35); scaleIn(ctx, k, 640 + i * 120, 1260 - i * 170, () => box(ctx, -80, -150, 160, 150, { fill: '#dce8f6', c: BLUE, lw: 6, seed: 10 + i })); }
}
function s1(ctx, t) { // Naam, Nicolas Darvas. Kitaab, How I Made 2 Million Dollars in the Stock Market.
  w(ctx, 'NICOLAS DARVAS', 540, 300, S(1), t, { size: 84, c: NAVY, dur: 0.45 });
  const tk = at(1, 'kitaab'); scaleIn(ctx, pop(t, tk, 0.4), 540, 840, () => book(ctx, 0, 0, 1.3, 30, ['HOW I MADE', '$2,000,000', 'IN THE', 'STOCK MARKET'], 'NICOLAS DARVAS, 1960', '#7a2f2f'));
  man(ctx, t, 880, 1420, 'smug', [[-140, -150], [30, 10]], 31, 0.5);
}
function s2(ctx, t) { // Upar jaata share, seedha nahi chadhta. Woh rukta hai, aur ek range mein ghoomta hai. Yahi hai box.
  const n = 1 + clamp((t - S(2)) / 2.6) * 10; C.draw(ctx, CS, B, { n, N });
  const tr = at(2, 'rukta'); if (t > tr) label(ctx, 'RUKA...', C.X(7, B, N), C.Y(116, B) - 60, DIM, { size: 44, alpha: ramp(t, tr, 0.3) });
  const tb = at(2, 'box'); drawBox(ctx, BOXES[0], clamp((t - tb) / 0.5), BLUE, 40); stamp(ctx, 'BOX', C.X(7.5, B, N), C.Y(108, B) + 80, tb, t, { size: 110, c: BLUE });
  w(ctx, 'SEEDHA NAHI CHADHTA', 540, 300, S(2) + 0.2, t, { size: 66, c: NAVY, dur: 0.5 });
}
function s3(ctx, t) { // Jab keemat, box ki chhat todti hai, to upar ek naya box banta hai.
  const tt = at(3, 'todti'), tn = at(3, 'naya');
  const n = t < tt ? 11 : 11 + clamp((t - tt) / Math.max(0.6, tn - tt + 0.8)) * 8; C.draw(ctx, CS, B, { n, N });
  drawBox(ctx, BOXES[0], 1, BLUE, 40);
  const ky = C.Y(114, B); if (t > tt - 0.2) { label(ctx, 'CHHAT', C.X(4, B, N), ky - 18, BLUE, { size: 40 }); stamp(ctx, 'TOOTI!', C.X(12, B, N), C.Y(126, B), tt + 0.3, t, { size: 76, c: GRN, rot: -0.05 }); }
  drawBox(ctx, BOXES[1], clamp((t - tn) / 0.5), BLUE, 41); stamp(ctx, 'NAYA BOX', C.X(15.5, B, N), C.Y(117, B) + 70, tn + 0.3, t, { size: 66, c: BLUE });
}
function stops(ctx, t, upto, k0) { // stop line steps up under each box
  for (let i = 0; i < upto; i++) { const bx = BOXES[i], k = i === upto - 1 ? k0 : 1, y = C.Y(bx.lo - 0.8, B), xa = C.X(bx.a, B, N) - 20, xb = (BOXES[i + 1] ? C.X(BOXES[i + 1].a, B, N) - 20 : B.x1);
    C.level(ctx, y, xa, xb, { c: RED, w: 6, prog: k }); if (i < upto - 1 || k > 0.9) strokePath(ctx, [[xb, y], [xb, BOXES[i + 1] ? C.Y(BOXES[i + 1].lo - 0.8, B) : y]], { w: 6, c: RED, seed: 50 + i, prog: i < upto - 1 ? 1 : 0 }); }
}
function s4(ctx, t) { // Aur stop loss, har naye box ke, theek neeche khisak jaata hai.
  C.draw(ctx, CS, B, { n: 21, N }); drawBox(ctx, BOXES[0], 1, BLUE, 40); drawBox(ctx, BOXES[1], 1, BLUE, 41);
  const ts = at(4, 'stop'), tk = at(4, 'khisak');
  if (t > ts - 0.1) { const y = C.Y(108.2, B); C.level(ctx, y, C.X(5, B, N) - 20, C.X(13, B, N) - 20, { c: RED, w: 6, prog: clamp((t - ts) / 0.5) }); label(ctx, 'STOP LOSS', C.X(9, B, N), y + 55, RED, { size: 40 }); }
  if (t > tk - 0.1) { const f = ss(clamp((t - tk) / 0.7)), y0 = C.Y(108.2, B), y1 = C.Y(117.4, B); const y = lerp(y0, y1, f);
    C.level(ctx, y, C.X(13, B, N) - 20, B.x1, { c: RED, w: 6 }); strokePath(ctx, [[C.X(13, B, N) - 20, y0], [C.X(13, B, N) - 20, y]], { w: 6, c: RED, seed: 60 });
    strokePath(ctx, [[C.X(16, B, N), y0 + 30], [C.X(16, B, N), y + 40]], { w: 8, c: RED, seed: 61, prog: f }); label(ctx, 'STOP UPAR', C.X(19, B, N) + 40, y + 60, RED, { size: 42, alpha: f }); }
  w(ctx, 'STOP BHI UPAR', 540, 300, S(4) + 0.1, t, { size: 84, c: NAVY, dur: 0.4 });
}
function s5(ctx, t) { // Trend chalta raha, to aap tike rehte ho. Trend toota, to box ka tal, aapko bahar nikaal deta hai.
  const tt = at(5, 'toota'), tn = at(5, 'nikaal');
  const n = t < tt ? 21 + clamp((t - S(5)) / Math.max(0.6, tt - S(5))) * 5 : 26 + clamp((t - tt) / 0.8) * 2; C.draw(ctx, CS, B, { n, N });
  BOXES.forEach((bx, i) => drawBox(ctx, bx, i < 2 || n > 25 ? 1 : 0, BLUE, 40 + i));
  const sy = n > 25 ? C.Y(126.4, B) : C.Y(117.4, B); C.level(ctx, sy, C.X(n > 25 ? 21 : 13, B, N) - 20, B.x1, { c: RED, w: 6 });
  if (t < tt) { text(ctx, 'TIKE RAHO', 540, 300, { size: 92, c: GRN, alpha: ramp(t, S(5) + 0.1, 0.3) });
    man(ctx, t, 200, 1460, 'happy', [[-120, -150], [120, -150]], 70, 0.55); }
  else { stamp(ctx, 'BAHAR!', C.X(26, B, N) - 230, C.Y(120, B) + 130, tn, t, { size: 110, c: RED });
    text(ctx, 'TREND TOOTA', 540, 300, { size: 92, c: RED, alpha: ramp(t, tt, 0.3) });
    const f = ss(clamp((t - tn) / 1.2)); man(ctx, t, lerp(200, -40, f), 1460, 'smug', [[-60, -20], [60, 20]], 71, 0.55, { lean: -10 }); }
}
function s6(ctx, t) { // Aap ek trend mein, kitne din tik paate ho? Comment karo.
  w(ctx, 'KITNE DIN TIKTE HO?', 540, 320, S(6), t, { size: 72, c: NAVY, dur: 0.45 });
  const d = Math.min(30, 1 + Math.floor(clamp((t - S(6) - 0.2) / 1.6) * 29)); scaleIn(ctx, pop(t, S(6) + 0.2, 0.4), 540, 700, () => {
    box(ctx, -170, -170, 340, 340, { fill: '#ffffff', c: SLATE, lw: 7, seed: 80 }); box(ctx, -170, -170, 340, 90, { fill: RED, c: RED, lw: 4, seed: 81 });
    text(ctx, 'DIN', 0, -108, { size: 54, c: '#ffffff' }); text(ctx, String(d), 0, 100, { size: 170, c: NAVY }); });
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 880, 1420, 'grin', [[-150, -160], [20, 10]], 85, 0.55);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
