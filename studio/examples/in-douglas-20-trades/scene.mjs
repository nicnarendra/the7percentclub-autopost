// 7% Club trading lesson, 31 Dec 2026 (pending owner's yes): Mark Douglas, Trading in the Zone (2000).
// Douglas: an edge only shows over a series of trades, like a casino over many bets; judge a sample (he uses 20 trades), not one trade.
// The 20-trade results below are an illustration, not real results.
import { lesson, COL } from '../../lib/lesson.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Concept: Mark Douglas, Trading in the Zone (2000). Trades shown are an illustration.');
const { S, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, coinStack } = R;
const { w, stamp, scaleIn, man, label, book, cta } = H;

const RES = [-1, 2, -1, -1, 2, -1, 2, -1, -1, 2, -1, 2, -1, -1, 2, 2, -1, -1, 2, -1]; // 8 wins at +2R, 12 losses at -1R = +4R
const cell = (i) => ({ x: 150 + (i % 5) * 195, y: 560 + Math.floor(i / 5) * 175 });
const grid = (ctx, t, shown, hi = -1, opts = {}) => { for (let i = 0; i < 20; i++) { const { x, y } = cell(i), r = RES[i];
  const on = i < shown; const fill = on ? (r > 0 ? '#dff3e6' : '#fbe1df') : '#ffffff';
  box(ctx, x - 80, y - 65, 160, 130, { fill, c: i === hi ? YEL : '#9aa7b4', lw: i === hi ? 10 : 4, seed: 40 + i });
  text(ctx, on ? (r > 0 ? '+2R' : '-1R') : String(i + 1), x, y + 18, { size: on ? 52 : 44, c: on ? (r > 0 ? GRN : RED) : DIM }); } };
const wheel = (ctx, x, y, r, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i / 12 * Math.PI * 2, (i + 1) / 12 * Math.PI * 2); ctx.closePath(); ctx.fillStyle = i % 2 ? '#c0392b' : '#22303c'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fillStyle = '#e8c46a'; ctx.fill(); ctx.restore();
  strokePath(ctx, [[x - r - 8, y], [x + r + 8, y]], { w: 0.01, c: '#00000000', seed: 1 }); ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = SLATE; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); };

function s0(ctx, t) { // Ek loss ke baad, agla trade darr ke lete ho? Isiliye mahina kharaab hota hai.
  const tl = at(0, 'loss');
  scaleIn(ctx, pop(t, tl, 0.35), 540, 560, () => { box(ctx, -230, -80, 460, 160, { fill: '#fbe1df', c: RED, lw: 6, seed: 2 }); text(ctx, 'LOSS  -1R', 0, 26, { size: 72, c: RED }); });
  const td = at(0, 'darr'); man(ctx, t, 540, 1330, t > td ? 'worried' : 'neutral', t > td ? [[-40, -120], [40, -120]] : [[-60, 60], [60, 60]], 3, 1.1, { lean: t > td ? -6 : 0 });
  if (t > td) R.sweat(ctx, 600, 930, 1, t);
  const tm = at(0, 'mahina'); if (t > tm) { scaleIn(ctx, pop(t, tm, 0.35), 860, 1000, () => { box(ctx, -150, -140, 300, 280, { fill: '#ffffff', c: SLATE, lw: 5, seed: 6 }); ctx.fillStyle = RED; ctx.fillRect(-150, -140, 300, 70); text(ctx, 'MAHINA', 0, -88, { size: 40, c: '#ffffff' }); text(ctx, '-6R', 0, 70, { size: 90, c: RED }); }); }
  w(ctx, 'DARR WALA TRADE', 540, 320, S(0), t, { size: 84, c: NAVY, dur: 0.45 });
}
function s1(ctx, t) { // Mark Douglas ki kitaab, Trading in the Zone, ka ek sabak.
  scaleIn(ctx, pop(t, at(1, 'trading'), 0.45), 540, 880, () => book(ctx, 0, 0, 1.4, 12, ['TRADING', 'IN THE', 'ZONE', ''], 'MARK DOUGLAS, 2000', '#1f3b5c'));
  w(ctx, 'MARK DOUGLAS', 540, 320, S(1), t, { size: 90, c: NAVY, dur: 0.4 });
  w(ctx, 'EK SABAK', 540, 1420, at(1, 'sabak'), t, { size: 80, c: YEL, dur: 0.35 });
}
function s2(ctx, t) { // Casino ek baazi haar sakta hai, par bahut saari baaziyon mein jeet-ta hai. Aapka edge bhi aisa hi hai.
  const spin = (t - S(2)) * 3; wheel(ctx, 300, 700, 170, spin);
  w(ctx, 'CASINO', 300, 420, S(2), t, { size: 72, c: NAVY, dur: 0.35 });
  const th = at(2, 'haar'); if (t > th) { scaleIn(ctx, pop(t, th, 0.3), 780, 640, () => { box(ctx, -200, -60, 400, 120, { fill: '#fbe1df', c: RED, lw: 5, seed: 21 }); text(ctx, '1 BAAZI HAARA', 0, 20, { size: 50, c: RED }); }); }
  const tb = at(2, 'bahut'); if (t > tb) { const k = clamp((t - tb) / 1.6); const pts = []; let v = 0;
    for (let i = 0; i <= Math.floor(40 * k); i++) { v += ((i * 7) % 5 < 3 ? 1 : -1) * 6 + 2; pts.push([120 + i * 21, 1300 - v * 1.2]); }
    box(ctx, 90, 980, 900, 360, { fill: '#ffffff', c: '#c9d1da', lw: 4, seed: 22 }); if (pts.length > 1) strokePath(ctx, pts, { w: 7, c: GRN, seed: 23 });
    label(ctx, 'BAHUT BAAZIYAN: JEET', 540, 1030, GRN, { size: 46, alpha: ramp(t, tb, 0.3) }); }
  stamp(ctx, 'EDGE', 540, 1470, at(2, 'edge'), t, { size: 90, c: GRN });
}
function s3(ctx, t) { // To har trade ko, 20 trades mein se ek maano.
  const t20 = at(3, '20'); const k = clamp((t - t20 + 0.2) / 0.8); ctx.save(); ctx.globalAlpha = k; grid(ctx, t, 0, t > at(3, 'ek') ? 0 : -1); ctx.restore();
  w(ctx, '1 TRADE = 20 MEIN SE 1', 540, 320, S(3), t, { size: 72, c: NAVY, dur: 0.5 });
  if (t > at(3, 'ek')) label(ctx, 'BAS EK', cell(0).x, cell(0).y - 95, YEL, { size: 44 });
}
function s4(ctx, t) { // Pehle se likho: setup kya hai, stop kahan hai. Aur 20 trades tak, rule mat badlo.
  box(ctx, 190, 450, 700, 760, { fill: '#fffbe8', c: SLATE, lw: 6, seed: 31 });
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.strokeStyle = '#e3d9b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(220, 560 + i * 70); ctx.lineTo(860, 560 + i * 70); ctx.stroke(); ctx.restore(); }
  text(ctx, 'MERA PLAN', 540, 530, { size: 58, c: NAVY });
  const rows = [['SETUP: ____', 'setup'], ['STOP: ____', 'stop']];
  rows.forEach(([s, wd], i) => { const ti = at(4, wd); if (t > ti) { ctx.save(); ctx.globalAlpha = ramp(t, ti, 0.3); text(ctx, s, 540, 650 + i * 140, { size: 60, c: SLATE }); ctx.restore(); checkMark(ctx, 820, 630 + i * 140, clamp((t - ti - 0.3) / 0.3), 1.4, 33 + i); } });
  const tr = at(4, 'rule'); if (t > tr) { ctx.save(); ctx.globalAlpha = ramp(t, tr, 0.3); text(ctx, '20 TRADES TAK', 540, 960, { size: 56, c: NAVY }); text(ctx, 'RULE FIXED', 540, 1060, { size: 64, c: RED }); ctx.restore(); }
  stamp(ctx, 'MAT BADLO', 540, 1400, at(4, 'badlo'), t, { size: 90, c: RED });
  w(ctx, 'PEHLE SE LIKHO', 540, 320, S(4), t, { size: 86, c: NAVY, dur: 0.4 });
}
function s5(ctx, t) { // 20 ke baad hisaab lagao. Ek trade ke baad nahi.
  const k = clamp((t - S(5)) / 1.4); const n = Math.floor(20 * k); grid(ctx, t, n);
  const sum = RES.slice(0, n).reduce((a, b) => a + b, 0);
  scaleIn(ctx, pop(t, at(5, 'hisaab'), 0.35), 540, 1340, () => { box(ctx, -260, -70, 520, 140, { fill: '#ffffff', c: sum >= 0 ? GRN : RED, lw: 7, seed: 51 }); text(ctx, `KUL: ${sum >= 0 ? '+' : ''}${sum}R`, 0, 26, { size: 76, c: sum >= 0 ? GRN : RED }); });
  const te = at(5, 'ek'); if (t > te) crossMark(ctx, cell(0).x, cell(0).y, clamp((t - te) / 0.3), 1.2, 52);
  w(ctx, '20 KE BAAD HISAAB', 540, 320, S(5), t, { size: 80, c: GRN, dur: 0.45 });
}
function s6(ctx, t) { // Naye saal mein, aapke agle 20 trades ka plan kya hai? Comment karo.
  scaleIn(ctx, pop(t, S(6) + 0.1, 0.4), 540, 760, () => { box(ctx, -200, -190, 400, 380, { fill: '#ffffff', c: SLATE, lw: 6, seed: 61 }); ctx.fillStyle = RED; ctx.fillRect(-200, -190, 400, 90); text(ctx, 'JANUARY', 0, -128, { size: 52, c: '#ffffff' }); text(ctx, '2027', 0, 60, { size: 120, c: NAVY }); });
  w(ctx, 'AGLE 20 TRADES KA PLAN?', 540, 320, S(6), t, { size: 70, c: NAVY, dur: 0.5 });
  cta(ctx, t, at(6, 'comment'));
  man(ctx, t, 860, 1460, 'happy', [[-150, -160], [20, 10]], 65, 0.5);
}
await K.run([s0, s1, s2, s3, s4, s5, s6]);
