// 7% Club Short, 16 Dec 2026: Asli Hisaab #2, salary doubled but saving still zero (lifestyle inflation).
// Illustrative example only (no external facts): ₹40,000 -> ₹80,000 a month; rent ₹12,000 -> ₹25,000; car EMI ₹15,000.
// Fix: half of the raise auto-transferred on salary day: ₹40,000 / 2 = ₹20,000 a month = ₹2,40,000 a year.
import { kit } from '../../lib/kit.mjs';
const TH = { bg: '#fdfdfc', ink: '#1d1d1f', neg: '#e0452f', pos: '#2f9a5a', alt: '#27406b', dim: '#8a9099', lines: '#dfe8f3', margin: '#f2b8b0' };
const SERIES = '#2f9a5a', CH = TH.ink, YEL = '#d99a00', RED = TH.neg, GRN = TH.pos, BLUE = TH.alt, DIM = TH.dim;
function board(ctx, R) {
  ctx.fillStyle = TH.bg; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = TH.lines; ctx.lineWidth = 3; for (let y = 140; y < 1920; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.strokeStyle = TH.margin; ctx.beginPath(); ctx.moveTo(110, 0); ctx.lineTo(110, 1920); ctx.stroke();
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 400, 84, 42) : ctx.rect(40, 40, 400, 84); ctx.fill();
  R.text(ctx, 'ASLI HISAAB #2', 240, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'Illustration: example numbers, not a real person · not financial advice', 540, 1860, { size: 26, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ss, lerp, clamp, coinStack, moneyBag, phone, marks, sweat, fillPoly, box } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.85, o = {}) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0, look: o.look || 0 });
const arrowUp = (ctx, x, y0, y1, k, c, seed) => { if (k <= 0) return; const y = lerp(y0, y1, k); strokePath(ctx, [[x, y0], [x, y]], { w: 10, c, seed }); strokePath(ctx, [[x - 40, y + 50], [x, y], [x + 40, y + 50]], { w: 10, c, seed: seed + 1 }); };
const slip = (ctx, x, y, k, amt, c) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); strokePath(ctx, [[-200, -130], [200, -130], [200, 130], [-200, 130]], { w: 7, c: CH, close: true, seed: 3 });
  text(ctx, 'SALARY', 0, -60, { size: 40, c: DIM }); text(ctx, amt, 0, 50, { size: 96, c }); text(ctx, '/ mahina', 0, 110, { size: 34, c: DIM, weight: 'normal' }); ctx.restore(); };
const jar = (ctx, x, y, fill, label, seed = 80, c = GRN) => { // y = bottom
  if (fill > 0) fillPoly(ctx, [[x - 150, y - 360 * fill], [x + 150, y - 360 * fill], [x + 150, y], [x - 150, y]], c + '55', seed, 0.5);
  strokePath(ctx, [[x - 170, y - 400], [x - 150, y], [x + 150, y], [x + 170, y - 400]], { w: 8, c: CH, seed }); text(ctx, label, x, y + 70, { size: 52, c: DIM }); };

function s0(ctx, t) { // Salary ₹40,000 se ₹80,000 ho gayi. Saving? Ab bhi zero.
  slip(ctx, 300, 470, pop(t, S(0), 0.3), '₹40,000', CH);
  const t8 = at(0, '₹80'); arrowUp(ctx, 540, 560, 360, ss(clamp((t - t8 + 0.3) / 0.4)), GRN, 4);
  slip(ctx, 780, 470, pop(t, t8, 0.35), '₹80,000', GRN);
  const ts = at(0, 'saving'); jar(ctx, 540, 1180, 0, 'SAVING', 6);
  if (t > ts) stamp(ctx, '₹0', 540, 1000, at(0, 'zero') - 0.2, t, { size: 200, c: RED, rot: 0 });
  man(ctx, t, 880, 1420, t > ts ? 'shock' : 'happy', t > ts ? [[-150, -170], [150, -170]] : [[-60, 40], [140, -150]], 6, 0.7);
  if (t > ts) marks(ctx, 970, 1090, 1.2, 7);
}
function s1(ctx, t) { // Paisa gaya kahan?
  const x = 540, y = 1050; // leaky bucket
  strokePath(ctx, [[x - 230, y - 380], [x - 180, y], [x + 180, y], [x + 230, y - 380]], { w: 9, c: CH, seed: 10 });
  strokePath(ctx, circlePts(x, y - 380, 230, 40, 30), { w: 7, c: CH, seed: 11 });
  const holes = [[x - 150, y - 150], [x - 60, y - 60], [x + 60, y - 120], [x + 150, y - 40]];
  holes.forEach(([hx, hy], i) => { strokePath(ctx, circlePts(hx, hy, 18, 12, 12), { w: 6, c: CH, seed: 12 + i });
    for (let j = 0; j < 3; j++) { const ph = ((t - S(1)) * 1.6 + j / 3 + i * 0.27) % 1; if (t < S(1)) continue; const dx = (hx < x ? -1 : 1) * ph * 180, dy = ph * ph * 380;
      ctx.save(); ctx.globalAlpha = 1 - ph; coinStack(ctx, hx + dx, hy + dy + 20, 1, 0.8, 20 + i * 3 + j); ctx.restore(); } });
  for (let j = 0; j < 4; j++) { const ph = ((t - S(1)) * 1.3 + j / 4) % 1; if (t < S(1)) continue; coinStack(ctx, x - 80 + j * 50, lerp(260, y - 300, ph), 1, 0.8, 40 + j); }
  stamp(ctx, 'KAHAN?', 540, 360, at(1, 'kahan'), t, { size: 130, c: RED });
  man(ctx, t, 880, 1440, 'worried', [[-40, -160], [60, 40]], 15, 0.6); sweat(ctx, 925, 1110, 1, t);
}
const house = (ctx, x, y, wd, ht, k, seed, label, c) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  strokePath(ctx, [[-wd / 2, 0], [-wd / 2, -ht], [wd / 2, -ht], [wd / 2, 0]], { w: 7, c: CH, seed }); strokePath(ctx, [[-wd / 2 - 30, -ht], [0, -ht - wd * 0.45], [wd / 2 + 30, -ht]], { w: 7, c: CH, seed: seed + 1 });
  for (let r = 0; r < Math.floor(ht / 110); r++) for (let q = -1; q <= 1; q += 2) strokePath(ctx, [[q * wd / 4 - 25, -ht + 50 + r * 110], [q * wd / 4 + 25, -ht + 50 + r * 110], [q * wd / 4 + 25, -ht + 100 + r * 110], [q * wd / 4 - 25, -ht + 100 + r * 110]], { w: 5, c: CH, close: true, seed: seed + 3 + r });
  text(ctx, label, 0, 80, { size: 60, c }); ctx.restore(); };
function s2(ctx, t) { // ₹40,000 par, kiraya ₹12,000 tha. ₹80,000 par, naya flat, ₹25,000.
  w(ctx, '₹40,000', 270, 330, S(2), t, { size: 70, c: DIM, dur: 0.3 }); house(ctx, 270, 1050, 260, 240, pop(t, at(2, 'kiraya'), 0.3), 30, '₹12,000', CH);
  const t8 = at(2, '₹80'); w(ctx, '₹80,000', 770, 330, t8, t, { size: 70, c: GRN, dur: 0.3 }); house(ctx, 770, 1050, 340, 480, pop(t, at(2, 'flat'), 0.35), 34, '₹25,000', RED);
  const k = ss(clamp((t - t8) / 1.2)); man(ctx, t, lerp(270, 620, k), 1420, k > 0.5 ? 'smug' : 'neutral', [[-60, 40], [60, 40]], 36, 0.55, { lean: k > 0 && k < 1 ? 8 : 0, legs: k > 0 && k < 1 ? [[-30 * Math.sin(t * 12), -12], [30 * Math.sin(t * 12), 12]] : undefined });
  text(ctx, 'KIRAYA', 540, 240, { size: 56, c: DIM });
}
const wheel = (ctx, x, y, r, seed) => strokePath(ctx, circlePts(x, y, r, r, 24), { w: 7, c: CH, seed });
function s3(ctx, t) { // Bike ki jagah car. EMI, ₹15,000.
  const tc = at(3, 'car'); const kb = 1 - ss(clamp((t - tc) / 0.3));
  if (kb > 0) { ctx.save(); ctx.globalAlpha = kb; wheel(ctx, 330, 760, 70, 40); wheel(ctx, 610, 760, 70, 41); strokePath(ctx, [[330, 760], [430, 620], [560, 620], [610, 760]], { w: 8, c: CH, seed: 42 }); strokePath(ctx, [[540, 620], [520, 560], [580, 560]], { w: 8, c: CH, seed: 43 }); ctx.restore(); }
  const kc = pop(t, tc, 0.35); if (kc > 0) { ctx.save(); ctx.translate(540, 860); ctx.scale(kc, kc);
    strokePath(ctx, [[-330, 0], [-330, -150], [-180, -150], [-110, -280], [170, -280], [250, -150], [330, -140], [330, 0]], { w: 8, c: CH, close: true, seed: 44 });
    strokePath(ctx, [[-90, -150], [-50, -250], [70, -250], [70, -150]], { w: 6, c: BLUE, close: true, seed: 45 }); wheel(ctx, -190, 10, 70, 46); wheel(ctx, 190, 10, 70, 47); ctx.restore(); }
  const te = at(3, 'emi'); if (t > te) { const k = pop(t, te, 0.3); ctx.save(); ctx.translate(780, 460); ctx.rotate(0.12); ctx.scale(k, k);
    strokePath(ctx, [[-170, -70], [170, -70], [170, 70], [-170, 70]], { w: 7, c: RED, close: true, seed: 48 }); text(ctx, 'EMI ₹15,000', 0, 20, { size: 52, c: RED }); ctx.restore(); }
  man(ctx, t, 200, 1420, t > tc ? 'grin' : 'neutral', t > tc ? [[-60, 40], [150, -160]] : [[-60, 40], [60, 40]], 49, 0.6);
  text(ctx, 'BIKE → CAR', 540, 300, { size: 80, c: CH, alpha: clamp((t - S(3)) / 0.3) });
}
function s4(ctx, t) { // Bahar khana, shopping, subscriptions. Sab badh gaye.
  const t1 = at(4, 'bahar'), t2 = at(4, 'shopping'), t3 = at(4, 'subscriptions');
  let k = pop(t, t1, 0.3); if (k > 0) { ctx.save(); ctx.translate(260, 620); ctx.scale(k, k); strokePath(ctx, circlePts(0, 0, 130, 130, 30), { w: 7, c: CH, seed: 50 }); strokePath(ctx, circlePts(0, 0, 80, 80, 24), { w: 5, c: DIM, seed: 51 }); text(ctx, 'KHANA', 0, 200, { size: 46, c: CH }); ctx.restore(); }
  k = pop(t, t2, 0.3); if (k > 0) { ctx.save(); ctx.translate(540, 620); ctx.scale(k, k); strokePath(ctx, [[-100, -90], [100, -90], [120, 130], [-120, 130]], { w: 7, c: CH, close: true, seed: 52 }); strokePath(ctx, [[-50, -90], [-50, -150], [50, -150], [50, -90]], { w: 6, c: CH, seed: 53 }); text(ctx, 'SHOPPING', 0, 200, { size: 46, c: CH }); ctx.restore(); }
  k = pop(t, t3, 0.3); if (k > 0) { ctx.save(); ctx.translate(820, 620); ctx.scale(k, k); phone(ctx, 0, 0, 1.1, 54, (x, y) => { for (let i = 0; i < 4; i++) strokePath(ctx, [[x - 40, y - 70 + i * 42], [x + 40, y - 70 + i * 42], [x + 40, y - 40 + i * 42], [x - 40, y - 40 + i * 42]], { w: 4, c: [RED, BLUE, GRN, YEL][i], close: true, seed: 55 + i }); }); text(ctx, 'SUBSCRIPTIONS', 0, 200, { size: 40, c: CH }); ctx.restore(); }
  const tb = at(4, 'sab'); [260, 540, 820].forEach((x, i) => arrowUp(ctx, x, 1020, 880, ss(clamp((t - tb - i * 0.1) / 0.3)), RED, 60 + i * 2));
  stamp(ctx, 'SAB BADH GAYE', 540, 1180, tb, t, { size: 96, c: RED, rot: 0 });
}
function s5(ctx, t) { // Ise kehte hain lifestyle inflation. Salary jitni badhi, kharche bhi utne hi.
  w(ctx, 'LIFESTYLE', 540, 300, at(5, 'lifestyle'), t, { size: 110, c: RED, dur: 0.3 }); w(ctx, 'INFLATION', 540, 420, at(5, 'inflation'), t, { size: 110, c: RED, dur: 0.3 });
  const t0 = at(5, 'salary'), k = ss(clamp((t - t0) / 1.6)); const base = 1250;
  for (const [x, c, lab, d] of [[380, GRN, 'SALARY', 0], [700, RED, 'KHARCHE', 0.25]]) { const kk = ss(clamp((t - t0 - d) / 1.6)); const h = lerp(140, 560, kk);
    fillPoly(ctx, [[x - 90, base - h], [x + 90, base - h], [x + 90, base], [x - 90, base]], c + '66', 70, 0.6); strokePath(ctx, [[x - 90, base], [x - 90, base - h], [x + 90, base - h], [x + 90, base]], { w: 7, c: CH, seed: 71 }); text(ctx, lab, x, base + 70, { size: 48, c }); }
  if (k > 0.9) stamp(ctx, '=', 540, 820, at(5, 'utne'), t, { size: 200, c: CH, rot: 0 });
  strokePath(ctx, [[200, base], [880, base]], { w: 7, c: CH, seed: 72 });
}
function s6(ctx, t) { // Hal? Badhat ka aadha, salary wale din hi, saving mein auto-transfer.
  stamp(ctx, 'HAL?', 540, 300, S(6), t, { size: 140, c: GRN, rot: 0 });
  const tb = at(6, 'badhat'); w(ctx, '+₹40,000 badhat', 540, 460, tb, t, { size: 74, c: CH, dur: 0.3 });
  const ta = at(6, 'aadha'); const k = ss(clamp((t - ta) / 0.6));
  if (k > 0) { strokePath(ctx, [[540, 510], [540, 600], [300, lerp(600, 760, k)]], { w: 8, c: GRN, seed: 80 }); strokePath(ctx, [[540, 600], [780, lerp(600, 760, k)]], { w: 8, c: DIM, seed: 81 });
    text(ctx, '½ SAVING', 300, 830, { size: 56, c: GRN, alpha: k }); text(ctx, '½ KHARCHA', 780, 830, { size: 56, c: DIM, alpha: k }); }
  const td = at(6, 'din'); const kc = pop(t, td, 0.3); if (kc > 0) { ctx.save(); ctx.translate(300, 1080); ctx.scale(kc, kc);
    strokePath(ctx, [[-120, -110], [120, -110], [120, 110], [-120, 110]], { w: 7, c: CH, close: true, seed: 82 }); fillPoly(ctx, [[-120, -110], [120, -110], [120, -50], [-120, -50]], RED + '99', 83, 0.4); text(ctx, '1', 0, 70, { size: 110, c: CH }); text(ctx, 'SALARY DAY', 0, 160, { size: 34, c: DIM }); ctx.restore(); }
  const tt = at(6, 'auto'); if (t > tt) { const p = ss(clamp((t - tt) / 0.7)); moneyBag(ctx, lerp(420, 780, p), 1170 - Math.sin(p * Math.PI) * 120, 1.2, 84); }
  jar(ctx, 800, 1280, ss(clamp((t - tt - 0.6) / 0.6)) * 0.35, 'AUTO', 85);
}
function s7(ctx, t) { // ₹40,000 ki badhat ka aadha, yaani ₹20,000 mahina.
  w(ctx, '₹40,000 ÷ 2', 540, 380, S(7), t, { size: 120, c: CH, dur: 0.4 });
  const t2 = at(7, '₹20'); stamp(ctx, '= ₹20,000', 540, 600, t2, t, { size: 140, c: GRN, rot: 0 });
  w(ctx, 'har mahina', 540, 720, at(7, 'mahina'), t, { size: 70, c: DIM, dur: 0.3 });
  for (let i = 0; i < 4; i++) { const n = Math.round(clamp((t - t2 - i * 0.15) / 0.6) * 6); if (n > 0) coinStack(ctx, 300 + i * 160, 1150, n, 1.4, 90 + i); }
  man(ctx, t, 900, 1440, 'happy', [[-120, -40], [80, 40]], 95, 0.55);
}
function s8(ctx, t) { // Saal ke ₹2 lakh 40 hazaar. Aur baaki aadhe se, zindagi bhi maze mein.
  const k = ss(clamp((t - S(8)) / 1.2)); jar(ctx, 330, 1100, k * 0.9, '12 MAHINE', 100);
  for (let i = 0; i < 12; i++) if (k * 12 > i) text(ctx, '₹20k', 330 + ((i % 3) - 1) * 90, 1060 - Math.floor(i / 3) * 80, { size: 30, c: GRN });
  stamp(ctx, '₹2,40,000 / saal', 540, 350, at(8, '₹2'), t, { size: 110, c: GRN, rot: 0 });
  const tz = at(8, 'zindagi'); const j = t > tz ? Math.abs(Math.sin((t - tz) * 6)) * -50 : 0;
  man(ctx, t, 780, 1440 + j, t > tz ? 'grin' : 'happy', t > tz ? [[-160, -190], [160, -190]] : [[-60, 40], [60, 40]], 101, 0.7);
  if (t > tz) { for (let i = 0; i < 3; i++) { const bx = 640 + i * 120, by = 700 - i * 40 + Math.sin(t * 2 + i) * 15; strokePath(ctx, circlePts(bx, by, 45, 58, 20), { w: 6, c: [RED, BLUE, YEL][i], seed: 102 + i }); strokePath(ctx, [[bx, by + 58], [780 + (i - 1) * 30, 1000]], { w: 3, c: DIM, seed: 106 + i }); }
    text(ctx, 'MAZE MEIN', 780, 560, { size: 56, c: BLUE, alpha: clamp((t - tz) / 0.3) }); }
}
function s9(ctx, t) { // Aapki pichhli increment kahan gayi? Comment karo.
  ctx.save(); ctx.translate(540, 780); strokePath(ctx, [[-260, -480], [260, -480], [260, 480], [-260, 480]], { w: 8, c: CH, close: true, seed: 110 }); ctx.restore();
  w(ctx, 'Pichhli increment', 540, 480, S(9), t, { size: 58, c: CH, dur: 0.35 }); w(ctx, 'kahan gayi?', 540, 560, at(9, 'kahan'), t, { size: 66, c: RED, dur: 0.35 });
  ['A: EMI', 'B: Kiraya', 'C: Saving'].forEach((s, i) => w(ctx, s, 540, 700 + i * 90, at(9, 'kahan') + 0.3 + i * 0.2, t, { size: 52, c: i === 2 ? GRN : DIM, dur: 0.25 }));
  const tc = at(9, 'comment'); const k = pop(t, tc, 0.3); if (k > 0) { ctx.save(); ctx.translate(540, 1080); ctx.scale(k, k);
    strokePath(ctx, [[-220, -60], [220, -60], [220, 60], [-220, 60]], { w: 7, c: CH, close: true, seed: 111 }); text(ctx, 'COMMENT KARO', 0, 20, { size: 54, c: YEL }); ctx.restore(); }
  man(ctx, t, 880, 1460, 'smug', [[-150, -100], [60, 40]], 112, 0.55);
}
function s10(ctx, t) { // Kal shaam 7 baje: CIBIL score kaise badhayein. Follow karo The Seven Percent Club.
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(10), t, { size: 84, c: BLUE, dur: 0.35 });
  const tc = at(10, 'cibil'); const k = ss(clamp((t - tc) / 0.4)); const cx = 540, cy = 980, r = 300;
  if (k > 0) { strokePath(ctx, circlePts(cx, cy, r, r, 40, Math.PI).slice(0, 21), { w: 9, c: CH, seed: 120, prog: k });
    [['300', Math.PI], ['600', Math.PI * 1.5], ['900', Math.PI * 2]].forEach(([s, a]) => text(ctx, s, cx + Math.cos(a) * (r + 60), cy + Math.sin(a) * (r + 60) + 20, { size: 40, c: DIM, alpha: k }));
    const v = lerp(650, 780, ss(clamp((t - tc - 0.5) / 1.2))); const a = Math.PI + (v - 300) / 600 * Math.PI;
    strokePath(ctx, [[cx, cy], [cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40)]], { w: 10, c: v > 750 ? GRN : RED, seed: 121 });
    text(ctx, 'CIBIL ' + Math.round(v), cx, cy + 90, { size: 80, c: v > 750 ? GRN : RED }); }
  const tf = at(10, 'follow'); const b = pop(t, tf, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1260); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7],
  [S(8) - 0.12, s8], [S(9) - 0.12, s9], [S(10) - 0.12, s10]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Financial advice nahi.' });
