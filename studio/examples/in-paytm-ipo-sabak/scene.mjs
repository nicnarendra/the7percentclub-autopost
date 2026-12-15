// 7% Club Short, 18 Dec 2026: Asli Hisaab #3, the Paytm IPO lesson.
// Facts: issue price Rs 2,150, Rs 18,300 crore IPO, listed 18 Nov 2021, closed day one at Rs 1,564 on BSE, down 27% (Business Standard, 18 Nov 2021).
// Lowest close Rs 317.15 in May 2024 (chartmine price history). 14 Dec 2026 close Rs 1,653.50, still below the issue price.
// Paytm was loss-making at IPO. Educational only, not a buy or sell call.
import { kit } from '../../lib/kit.mjs';
const TH = { bg: '#fdfdfc', ink: '#1d1d1f', neg: '#e0452f', pos: '#2f9a5a', alt: '#27406b', dim: '#8a9099', lines: '#dfe8f3', margin: '#f2b8b0' };
const SERIES = '#2f9a5a', CH = TH.ink, YEL = '#d99a00', RED = TH.neg, GRN = TH.pos, BLUE = TH.alt, DIM = TH.dim;
function board(ctx, R) {
  ctx.fillStyle = TH.bg; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = TH.lines; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = TH.margin; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 400, 84, 42) : ctx.rect(40, 40, 400, 84); ctx.fill();
  R.text(ctx, 'ASLI HISAAB #3', 240, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'Past prices (BSE/NSE) · not a buy or sell call · not financial advice', 540, 1860, { size: 26, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ss, lerp, clamp, coinStack, moneyBag, phone, marks, sweat, fillPoly, box, checkMark, crossMark, doc, bubble } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0, look: o.look || 0 });
const ticket = (ctx, x, y, k, price, c, seed, sub = 'SHARE') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  box(ctx, -190, -120, 380, 240, { fill: '#fff8de', lw: 7, seed }); text(ctx, sub, 0, -50, { size: 40, c: DIM }); text(ctx, price, 0, 60, { size: 100, c }); ctx.restore(); };
// price chart: real points, x = time, y = price (scaled 0..2400)
const PTS = [['NOV 21', 2150], ['DAY 1', 1564], ['2022', 600], ['2023', 900], ['MAY 24', 317], ['2025', 1100], ['DEC 26', 1653]];
function chart(ctx, prog, seed, upto = PTS.length) {
  const x0 = 180, x1 = 940, y0 = 1250, y1 = 500, X = i => lerp(x0, x1, i / (PTS.length - 1)), Y = v => lerp(y0, y1, v / 2400);
  strokePath(ctx, [[x0, y1 - 40], [x0, y0], [x1 + 30, y0]], { w: 5, c: CH, seed });
  strokePath(ctx, [[x0, Y(2150)], [x1, Y(2150)]], { w: 4, c: DIM, seed: seed + 1 }); text(ctx, 'IPO ₹2,150', x1 - 90, Y(2150) - 22, { size: 34, c: DIM });
  const pts = PTS.slice(0, upto).map(([, v], i) => [X(i), Y(v)]); strokePath(ctx, pts, { w: 9, c: RED, seed: seed + 2, prog, amp: 0.5 });
  return { X, Y };
}
function s0(ctx, t) { // ₹2,150 ka share. Pehle hi din, ₹1,564.
  ticket(ctx, 300, 600, pop(t, S(0), 0.3), '₹2,150', CH, 1);
  const td = at(0, 'din'); const k = ss(clamp((t - td) / 0.5)); if (k > 0) { strokePath(ctx, [[500, 600], [lerp(500, 600, k), 600]], { w: 9, c: RED, seed: 3 }); }
  ticket(ctx, 780, 600, pop(t, at(0, '₹1'), 0.35), '₹1,564', RED, 4, 'PEHLA DIN');
  const t1 = at(0, '₹1'); man(ctx, t, 540, 1440, t > t1 ? 'shock' : 'happy', t > t1 ? [[-150, -170], [150, -170]] : [[-60, 40], [140, -150]], 6, 0.7); if (t > t1) marks(ctx, 620, 1080, 1.2, 7);
}
function s1(ctx, t) { // Paytm IPO, November '21.
  const k = pop(t, S(1), 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 650); ctx.scale(k, k); box(ctx, -340, -190, 680, 380, { lw: 8, seed: 10 });
    text(ctx, 'PAYTM', 0, -40, { size: 130, c: BLUE }); text(ctx, 'IPO', 0, 100, { size: 90, c: CH }); ctx.restore(); }
  w(ctx, 'NOVEMBER 2021', 540, 1000, at(1, 'november'), t, { size: 80, c: DIM, dur: 0.3 });
  for (let i = 0; i < 5; i++) { const kk = pop(t, S(1) + 0.2 + i * 0.1, 0.3); if (kk > 0) fig(ctx, { x: 220 + i * 160, y: 1300, s: 0.55, seed: 12 + i, t, c: CH, mood: 'happy', hair: false, arms: [[-120, -150], [120, -150]] }); }
}
function s2(ctx, t) { // ₹18,300 crore ka, us waqt Bharat ka sabse bada IPO.
  stamp(ctx, '₹18,300 CRORE', 540, 380, S(2), t, { size: 110, c: YEL, rot: 0 });
  const kb = ss(clamp((t - S(2)) / 1.2)); for (let i = 0; i < 6; i++) if (kb * 6 > i) moneyBag(ctx, 250 + (i % 3) * 290, 900 + Math.floor(i / 3) * 260, 1.3 + (i === 4 ? 0.4 : 0), 20 + i);
  const tb = at(2, 'sabse'); stamp(ctx, 'SABSE BADA', 540, 1340, tb, t, { size: 100, c: BLUE, rot: 0 });
  text(ctx, 'us waqt, Bharat mein', 540, 520, { size: 46, c: DIM, alpha: clamp((t - at(2, 'waqt')) / 0.3) });
}
function s3(ctx, t) { // Pehle din 27% gira. 2024 mein, ₹317 tak.
  const t2 = at(3, '2024'); const prog = t < t2 ? lerp(0, 0.2, ss(clamp((t - S(3)) / 0.6))) : lerp(0.2, 1, ss(clamp((t - t2) / 0.8)));
  const { X, Y } = chart(ctx, prog, 30, 5);
  stamp(ctx, '-27%', X(1) + 90, Y(1564) - 40, at(3, '27'), t, { size: 90, c: RED });
  const t3 = at(3, '₹317'); if (t > t3) { strokePath(ctx, circlePts(X(4), Y(317), 34, 34, 20), { w: 7, c: RED, seed: 35 }); stamp(ctx, '₹317', X(4) + 40, Y(317) - 110, t3, t, { size: 90, c: RED, rot: 0 }); }
  text(ctx, 'PAYTM SHARE', 540, 330, { size: 70, c: CH });
}
function s4(ctx, t) { // Aur 5 saal baad bhi, issue price se neeche.
  const { X, Y } = chart(ctx, lerp(0.68, 1, ss(clamp((t - S(4)) / 1.0))), 30);
  w(ctx, '5 SAAL BAAD', 540, 330, at(4, '5'), t, { size: 80, c: CH, dur: 0.3 });
  const tn = at(4, 'neeche'); if (t > tn) { const k = ss(clamp((t - tn) / 0.4)); strokePath(ctx, [[X(6) - 30, Y(2150) + 20], [X(6) - 30, lerp(Y(2150) + 20, Y(1653) - 20, k)]], { w: 8, c: RED, seed: 40 });
    text(ctx, 'Abhi: ₹1,653 (14 Dec 2026)', 540, 1330, { size: 50, c: RED, alpha: k }); stamp(ctx, 'ABHI BHI NEECHE', 540, 1440, tn, t, { size: 90, c: RED, rot: 0 }); }
}
function s5(ctx, t) { // Sabak? Brand bada hone se, share sahi daam par nahi ho jata.
  stamp(ctx, 'SABAK?', 540, 320, S(5), t, { size: 140, c: BLUE, rot: 0 });
  const tb = at(5, 'brand'); const kb = pop(t, tb, 0.35); if (kb > 0) { ctx.save(); ctx.translate(320, 760); ctx.scale(kb, kb); box(ctx, -170, -170, 340, 340, { fill: '#cfe0f5', lw: 8, seed: 50 }); text(ctx, 'BADA', 0, -20, { size: 70, c: BLUE }); text(ctx, 'BRAND', 0, 70, { size: 70, c: BLUE }); ctx.restore(); }
  const td = at(5, 'daam'); const kd = pop(t, td - 0.3, 0.35); if (kd > 0) { ctx.save(); ctx.translate(780, 760); ctx.scale(kd, kd); box(ctx, -170, -170, 340, 340, { fill: '#fff8de', lw: 8, seed: 52 }); text(ctx, 'SAHI', 0, -20, { size: 70, c: GRN }); text(ctx, 'DAAM', 0, 70, { size: 70, c: GRN }); ctx.restore(); }
  const tn = at(5, 'nahi'); if (t > tn) { text(ctx, '≠', 550, 790, { size: 160, c: RED, alpha: clamp((t - tn) / 0.2) }); }
  man(ctx, t, 540, 1450, 'neutral', [[-150, -100], [60, 40]], 54, 0.55, { look: -1 });
}
function s6(ctx, t) { // IPO se pehle dekho: company munafe mein hai? Keemat sahi hai?
  w(ctx, 'IPO SE PEHLE DEKHO', 540, 320, S(6), t, { size: 76, c: BLUE, dur: 0.35 });
  const tm = at(6, 'munafe'), tk = at(6, 'keemat');
  const k1 = pop(t, tm - 0.2, 0.3); if (k1 > 0) { ctx.save(); ctx.translate(540, 620); ctx.scale(k1, k1); box(ctx, -360, -90, 720, 180, { lw: 7, seed: 60 }); strokePath(ctx, circlePts(-280, 0, 40, 40, 16), { w: 6, c: CH, seed: 61 }); text(ctx, 'Munafe mein hai?', 40, 22, { size: 60, c: CH }); ctx.restore(); }
  checkMark(ctx, 260, 610, ss(clamp((t - tm - 0.4) / 0.3)), 1.6, 62);
  const k2 = pop(t, tk - 0.2, 0.3); if (k2 > 0) { ctx.save(); ctx.translate(540, 880); ctx.scale(k2, k2); box(ctx, -360, -90, 720, 180, { lw: 7, seed: 63 }); strokePath(ctx, circlePts(-280, 0, 40, 40, 16), { w: 6, c: CH, seed: 64 }); text(ctx, 'Keemat sahi hai?', 40, 22, { size: 60, c: CH }); ctx.restore(); }
  checkMark(ctx, 260, 870, ss(clamp((t - tk - 0.4) / 0.3)), 1.6, 65);
  const kp = pop(t, S(6) + 0.3, 0.3); if (kp > 0) { ctx.save(); ctx.translate(300, 1210); ctx.scale(kp, kp); doc(ctx, -120, -100, 240, 200, 66, 'DRHP'); ctx.restore(); }
  man(ctx, t, 780, 1450, 'smug', [[-150, -100], [60, 40]], 67, 0.5);
}
function s7(ctx, t) { // Aap kis IPO mein phanse? Comment karo. Follow karo The Seven Percent Club.
  ctx.save(); ctx.translate(540, 760); box(ctx, -260, -420, 520, 640, { lw: 8, seed: 70 }); ctx.restore();
  w(ctx, 'Aap kis IPO mein', 540, 460, S(7), t, { size: 58, c: CH, dur: 0.35 }); w(ctx, 'phanse?', 540, 550, at(7, 'phanse'), t, { size: 76, c: RED, dur: 0.35 });
  const tc = at(7, 'comment'); const k = pop(t, tc, 0.3); if (k > 0) { ctx.save(); ctx.translate(540, 760); ctx.scale(k, k);
    box(ctx, -220, -60, 440, 120, { lw: 7, seed: 71 }); text(ctx, 'COMMENT KARO', 0, 20, { size: 54, c: YEL }); ctx.restore(); }
  const tf = at(7, 'follow'); const b = pop(t, tf, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1200); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); text(ctx, 'Roz shaam 7 baje, paise ka asli hisaab', 0, 130, { size: 50, c: CH }); ctx.restore(); }
  man(ctx, t, 880, 1460, 'smug', [[-150, -100], [60, 40]], 72, 0.5);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Financial advice nahi.' });
