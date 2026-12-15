// 7% Club Short, 17 Dec 2026: Kaise series, CIBIL score kaise badhayein.
// Facts: score range 300-900; many lenders treat 700+ as good (no RBI minimum). RBI Credit Information Reporting Directions 2025,
// para 10(2) as amended 4 Dec 2025: lenders report as on 9th, 16th, 23rd and last day of the month from 1 July 2026.
// Under-30% card use and no loan sprees are common bureau guidance. Checking your own score is a soft enquiry.
import { kit } from '../../lib/kit.mjs';
const TH = { bg: '#fdfdfc', ink: '#1d1d1f', neg: '#e0452f', pos: '#2f9a5a', alt: '#27406b', dim: '#8a9099', lines: '#dfe8f3', margin: '#f2b8b0' };
const SERIES = '#27406b', CH = TH.ink, YEL = '#d99a00', RED = TH.neg, GRN = TH.pos, BLUE = TH.alt, DIM = TH.dim;
function board(ctx, R) {
  ctx.fillStyle = TH.bg; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = TH.lines; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = TH.margin; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 330, 84, 42) : ctx.rect(40, 40, 330, 84); ctx.fill();
  R.text(ctx, 'KAISE? #1', 205, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'General guidance · score ranges vary by lender · not financial advice', 540, 1860, { size: 26, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ss, lerp, clamp, coinStack, phone, marks, sweat, fillPoly, box, checkMark, crossMark, doc } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0, look: o.look || 0 });
// gauge: 300..900 half-dial
function gauge(ctx, cx, cy, r, v, k, seed, o = {}) {
  if (k <= 0) return;
  const zones = [[300, 600, RED], [600, 700, YEL], [700, 900, GRN]];
  zones.forEach(([a, b, c], i) => { const p = []; for (let j = 0; j <= 12; j++) { const vv = lerp(a, b, j / 12), an = Math.PI + (vv - 300) / 600 * Math.PI; p.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]); }
    strokePath(ctx, p, { w: 26, c, seed: seed + i, prog: k, amp: 0.4 }); });
  [['300', 300], ['700', 700], ['900', 900]].forEach(([s, vv]) => { const an = Math.PI + (vv - 300) / 600 * Math.PI; text(ctx, s, cx + Math.cos(an) * (r + 70), cy + Math.sin(an) * (r + 70) + 16, { size: 38, c: DIM, alpha: k }); });
  const an = Math.PI + (v - 300) / 600 * Math.PI, col = v >= 700 ? GRN : v >= 600 ? YEL : RED;
  strokePath(ctx, [[cx, cy], [cx + Math.cos(an) * (r - 50), cy + Math.sin(an) * (r - 50)]], { w: 12, c: CH, seed: seed + 5 });
  strokePath(ctx, circlePts(cx, cy, 18, 18, 14), { w: 8, c: CH, seed: seed + 6 });
  if (o.label !== false) text(ctx, String(Math.round(v)), cx, cy + 110, { size: 110, c: col, alpha: k });
}
function s0(ctx, t) { // CIBIL score 700 se neeche? Toh loan mehenga pad sakta hai.
  const k = ss(clamp((t - S(0)) / 0.5)); const v = lerp(780, 640, ss(clamp((t - at(0, '700')) / 0.9)));
  text(ctx, 'CIBIL SCORE', 540, 300, { size: 90, c: BLUE, alpha: k }); gauge(ctx, 540, 760, 300, v, k, 1);
  const tl = at(0, 'loan'); const kl = pop(t, tl, 0.35);
  if (kl > 0) { ctx.save(); ctx.translate(320, 1180); ctx.scale(kl, kl); doc(ctx, -150, -110, 300, 250, 10, 'LOAN'); ctx.restore();
    const tm = at(0, 'mehenga'); arrowUp(ctx, 560, 1260, 1060, ss(clamp((t - tm) / 0.4)), RED, 12); stamp(ctx, 'MEHENGA', 640, 1000, tm, t, { size: 80, c: RED }); }
  man(ctx, t, 900, 1440, t > tl ? 'worried' : 'neutral', t > tl ? [[-40, -160], [60, 40]] : [[-60, 40], [60, 40]], 14, 0.55); if (t > tl) sweat(ctx, 945, 1110, 1, t);
}
const arrowUp = (ctx, x, y0, y1, k, c, seed) => { if (k <= 0) return; const y = lerp(y0, y1, k); strokePath(ctx, [[x, y0], [x, y]], { w: 10, c, seed }); strokePath(ctx, [[x - 40, y + 50], [x, y], [x + 40, y + 50]], { w: 10, c, seed: seed + 1 }); };
function s1(ctx, t) { // Score badhane ke 3 kaam.
  stamp(ctx, '3 KAAM', 540, 420, at(1, '3'), t, { size: 200, c: BLUE, rot: 0 });
  ['1', '2', '3'].forEach((s, i) => { const k = pop(t, at(1, '3') + 0.15 + i * 0.15, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(300 + i * 240, 800); ctx.scale(k, k);
    strokePath(ctx, circlePts(0, 0, 90, 90, 30), { w: 8, c: [GRN, YEL, BLUE][i], seed: 20 + i }); text(ctx, s, 0, 36, { size: 110, c: CH }); ctx.restore(); });
  const ku = ss(clamp((t - S(1)) / 1.2)); gauge(ctx, 540, 1260, 200, lerp(640, 720, ku), 1, 24, { label: false });
  man(ctx, t, 880, 1440, 'happy', [[-150, -100], [60, 40]], 27, 0.5);
}
const cal = (ctx, x, y, k, day, seed, c = RED) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); box(ctx, -120, -110, 240, 220, { lw: 7, seed });
  fillPoly(ctx, [[-120, -110], [120, -110], [120, -50], [-120, -50]], c + '99', seed + 1, 0.4); text(ctx, day, 0, 70, { size: 110, c: CH }); ctx.restore(); };
function s2(ctx, t) { // Ek: har EMI aur card bill, tareekh se pehle.
  text(ctx, '1. TIME PAR BHARO', 540, 300, { size: 76, c: GRN, alpha: clamp((t - S(2)) / 0.3) });
  const te = at(2, 'emi'), tc = at(2, 'card');
  const ke = pop(t, te, 0.3); if (ke > 0) { ctx.save(); ctx.translate(320, 620); ctx.scale(ke, ke); doc(ctx, -140, -120, 280, 240, 30, 'EMI'); ctx.restore(); }
  const kc = pop(t, tc, 0.3); if (kc > 0) { ctx.save(); ctx.translate(760, 620); ctx.scale(kc, kc); box(ctx, -170, -105, 340, 210, { fill: '#cfe0f5', lw: 7, seed: 32 });
    fillPoly(ctx, [[-170, -55], [170, -55], [170, -15], [-170, -15]], CH + 'cc', 33, 0.3); text(ctx, 'CARD BILL', 0, 70, { size: 40, c: CH }); ctx.restore(); }
  const tt = at(2, 'tareekh'); cal(ctx, 540, 1020, pop(t, tt, 0.3), '5', 34);
  const tp = at(2, 'pehle'); const kp = ss(clamp((t - tp) / 0.4)); checkMark(ctx, 320, 840, kp, 2.2, 35); checkMark(ctx, 760, 840, kp, 2.2, 36);
  man(ctx, t, 220, 1440, t > tp ? 'grin' : 'neutral', t > tp ? [[-60, 40], [150, -160]] : [[-60, 40], [60, 40]], 37, 0.5);
}
function s3(ctx, t) { // Do: card limit ka, 30% se kam istemaal.
  text(ctx, '2. 30% SE KAM', 540, 300, { size: 76, c: YEL, alpha: clamp((t - S(3)) / 0.3) });
  const x0 = 200, x1 = 880, y = 760; box(ctx, x0, y - 70, x1 - x0, 140, { lw: 8, seed: 40 });
  text(ctx, 'LIMIT ₹1,00,000', 540, 640, { size: 46, c: DIM, alpha: clamp((t - at(3, 'limit')) / 0.3) });
  const t3 = at(3, '30'); const k = ss(clamp((t - t3 + 0.2) / 0.8)); const f = lerp(0, 0.28, k), xm = lerp(x0, x1, 0.3);
  if (f > 0) fillPoly(ctx, [[x0 + 6, y - 64], [x0 + (x1 - x0) * f, y - 64], [x0 + (x1 - x0) * f, y + 64], [x0 + 6, y + 64]], GRN + '88', 41, 0.4);
  strokePath(ctx, [[xm, y - 110], [xm, y + 110]], { w: 7, c: RED, seed: 42 }); text(ctx, '30%', xm, y + 170, { size: 56, c: RED });
  stamp(ctx, '₹30,000 se kam', 540, 1080, at(3, 'kam'), t, { size: 90, c: GRN, rot: 0 });
  man(ctx, t, 880, 1440, 'smug', [[-150, -100], [60, 40]], 44, 0.5);
}
function s4(ctx, t) { // Teen: ek saath, kai loan ke liye apply mat karo.
  text(ctx, '3. EK SAATH NAHI', 540, 300, { size: 76, c: BLUE, alpha: clamp((t - S(4)) / 0.3) });
  const tk = at(4, 'kai'); for (let i = 0; i < 4; i++) { const k = pop(t, tk + i * 0.12, 0.25); if (k <= 0) continue; ctx.save(); ctx.translate(250 + i * 190, 700 + (i % 2) * 40); ctx.rotate((i - 1.5) * 0.08); ctx.scale(k, k);
    doc(ctx, -80, -100, 160, 200, 50 + i, ''); text(ctx, 'APPLY', 0, -50, { size: 32, c: BLUE }); ctx.restore(); }
  const tm = at(4, 'mat'); const kx = ss(clamp((t - tm) / 0.4)); if (kx > 0) { strokePath(ctx, circlePts(540, 720, 420, 220, 40), { w: 10, c: RED, seed: 58, prog: kx }); strokePath(ctx, [[240, 520], [840, 920]], { w: 10, c: RED, seed: 59, prog: kx }); }
  man(ctx, t, 540, 1440, t > tm ? 'neutral' : 'worried', t > tm ? [[-150, -60], [150, -60]] : [[-120, -150], [120, -150]], 60, 0.6); if (t < tm && t > tk) marks(ctx, 620, 1110, 1, 61);
}
function s5(ctx, t) { // Aur July se, bank mahine mein 4 baar report karte hain. Yaani sudhaar jaldi dikhega.
  w(ctx, 'JULY 2026 SE', 540, 290, at(5, 'july'), t, { size: 80, c: GRN, dur: 0.3 });
  const kc = pop(t, at(5, 'mahine'), 0.3); if (kc > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(kc, kc); box(ctx, -330, -230, 660, 460, { lw: 7, seed: 70 });
    fillPoly(ctx, [[-330, -230], [330, -230], [330, -150], [-330, -150]], BLUE + '99', 71, 0.4); text(ctx, 'MAHINA', 0, -172, { size: 46, c: '#ffffff' });
    const days = ['9', '16', '23', '30']; for (let i = 0; i < 4; i++) { const kk = pop(t, at(5, '4') + i * 0.15, 0.25); if (kk <= 0) continue; const x = -240 + i * 160;
      strokePath(ctx, circlePts(x, 40, 62, 62, 24), { w: 8, c: GRN, seed: 72 + i, prog: kk }); text(ctx, days[i], x, 62, { size: 60, c: CH, alpha: kk }); } ctx.restore(); }
  text(ctx, '4 BAAR REPORT', 540, 1030, { size: 70, c: BLUE, alpha: clamp((t - at(5, 'report')) / 0.3) });
  const tj = at(5, 'jaldi'); const kv = ss(clamp((t - tj) / 1.0)); if (t > tj - 0.2) gauge(ctx, 300, 1330, 150, lerp(650, 730, kv), 1, 76, { label: false });
  man(ctx, t, 820, 1440, t > tj ? 'grin' : 'happy', t > tj ? [[-160, -190], [160, -190]] : [[-60, 40], [60, 40]], 78, 0.5);
}
function s6(ctx, t) { // Apna score khud check karne se, score nahi girta.
  const kp = pop(t, S(6), 0.3); if (kp > 0) { ctx.save(); ctx.translate(400, 760); ctx.scale(kp * 1.6, kp * 1.6); phone(ctx, 0, 0, 1.3, 80, (x, y) => { text(ctx, '760', x, y + 20, { size: 60, c: GRN }); text(ctx, 'MY SCORE', x, y - 50, { size: 22, c: DIM }); }); ctx.restore(); }
  const tc = at(6, 'check'); checkMark(ctx, 680, 560, ss(clamp((t - tc) / 0.4)), 2.5, 82);
  const tn = at(6, 'nahi'); stamp(ctx, 'NAHI GIRTA', 470, 1140, tn, t, { size: 96, c: GRN, rot: 0 });
  man(ctx, t, 900, 1440, t > tn ? 'smug' : 'neutral', [[-150, -100], [60, 40]], 84, 0.5);
}
function s7(ctx, t) { // Kal shaam 7 baje: Paytm IPO ka sabak. Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(7), t, { size: 84, c: BLUE, dur: 0.35 });
  const tp = at(7, 'paytm'); const k = pop(t, tp, 0.35); if (k > 0) { ctx.save(); ctx.translate(540, 760); ctx.scale(k, k);
    box(ctx, -300, -170, 600, 340, { lw: 7, seed: 90 }); text(ctx, 'IPO ₹2,150', 0, -60, { size: 74, c: CH }); text(ctx, 'phir kya hua?', 0, 60, { size: 56, c: RED }); ctx.restore(); }
  const tf = at(7, 'follow'); const b = pop(t, tf, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1200); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); text(ctx, 'Roz shaam 7 baje, paise ka asli hisaab', 0, 130, { size: 50, c: CH }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Financial advice nahi.' });
