// 7% Club trading Short, 20 Dec 2026 (pending owner's yes): silver crash.
// Free Press Journal (11 Dec 2026): MCX silver record ₹4,20,048/kg in January 2026, down about 64%.
// Free Press Journal (15 Dec 2026): MCX silver ₹1,50,902/kg. Loss per kg about ₹2,69,146; fall 64.1%; back to the record needs +178%.
// Business Today (11 Dec 2026): "Silver rate today" was #6 in Google's Year in Search 2026, India.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#d93b2b', GRN = '#21945a', BLUE = '#1f5fae', DIM = '#7d8590', NAVY = '#1b2a4a', SLATE = '#2a3242', SIL = '#c9ced6', SILD = '#8e96a3';
function bg(ctx, R) {
  ctx.fillStyle = '#f6f4ee'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e7e2d6'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 1500); ctx.stroke(); }
  for (let y = 140; y <= 1500; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'CHAANDI KA HISAAB', 265, 98, { size: 44, c: '#ffffff' });
  R.text(ctx, 'Source: MCX prices via Free Press Journal (11, 15 Dec 2026); Business Today (11 Dec 2026). Per kg.', 540, 1860, { size: 22, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, marks, line } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
function bar(ctx, x, y, s, seed, t = 0) { // a silver bar, x,y = centre
  fillPoly(ctx, [[x - 150 * s, y + 55 * s], [x + 150 * s, y + 55 * s], [x + 110 * s, y - 55 * s], [x - 110 * s, y - 55 * s]], SIL, seed, 0.3);
  strokePath(ctx, [[x - 150 * s, y + 55 * s], [x + 150 * s, y + 55 * s], [x + 110 * s, y - 55 * s], [x - 110 * s, y - 55 * s], [x - 150 * s, y + 55 * s]], { w: 5 * s, c: SILD, seed: seed + 1 });
  text(ctx, '1 KG', x, y + 18 * s, { size: 46 * s, c: '#5b6370' });
  const g = (t * 0.6 + seed * 0.1) % 1; ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10 * s; // moving shine
  ctx.beginPath(); ctx.moveTo(x - 130 * s + g * 240 * s, y + 50 * s); ctx.lineTo(x - 90 * s + g * 240 * s, y - 50 * s); ctx.stroke(); ctx.restore();
}
// MCX path in ₹/kg: Jan record 4,20,048 down to 1,50,902 on 15 Dec (shape illustrative, end points real)
const PX = [[0, 300000], [0.08, 420048], [0.18, 340000], [0.3, 300000], [0.42, 250000], [0.55, 230000], [0.68, 190000], [0.8, 165000], [0.9, 158000], [1, 150902]];
const yOf = (p, top, bot) => lerp(bot, top, (p - 100000) / (450000 - 100000));
function chart(ctx, x0, x1, top, bot, upto, seed) {
  strokePath(ctx, [[x0, top - 20], [x0, bot], [x1, bot]], { w: 4, c: SLATE, seed });
  const pts = PX.filter(p => p[0] <= upto).map(([f, p]) => [lerp(x0 + 20, x1 - 20, f), yOf(p, top, bot)]);
  if (pts.length > 1) strokePath(ctx, pts, { w: 8, c: upto > 0.1 ? RED : GRN, seed: seed + 1, amp: 0.4 });
  text(ctx, 'JAN', x0 + 60, bot + 50, { size: 32, c: DIM, weight: 'normal' }); text(ctx, 'DEC', x1 - 50, bot + 50, { size: 32, c: DIM, weight: 'normal' });
}

function s0(ctx, t) { // 1 kilo chaandi, aur lagbhag ₹2,70,000 ka nuksaan.
  const u = ss(clamp((t - S(0) - 0.2) / 1.2));
  text(ctx, '-' + fmt(lerp(0, 270000, u)), 540, 330, { size: 140, c: RED });
  text(ctx, 'ek kilo chaandi pe', 540, 420, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, S(0) + 0.3, 0.3) });
  const sh = 1 - 0.36 * ss(clamp((t - at(0, 'nuksaan')) / 0.8)); // the bar shrinks to 36% of its value
  bar(ctx, 540, 760, 1.6 * Math.sqrt(sh), 3, t);
  man(ctx, t, 820, 1300, t > at(0, 'nuksaan') ? 'shock' : 'worried', [[-150, -150], [-60, 20]], 21, 0.62);
  if (t > at(0, 'nuksaan')) marks(ctx, 860, 1050, 1.1, 22);
  for (let i = 0; i < 6; i++) { const tt = t - at(0, 'lagbhag'); if (tt <= 0) break; const k = (tt * 0.9 + i / 6) % 1; // rupee notes fall away
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(380 + i * 70, 860 + k * 420); ctx.rotate(k * 2 + i);
    box(ctx, -40, -22, 80, 44, { fill: '#cfe8c9', c: GRN, lw: 3, seed: 40 + i }); text(ctx, '₹', 0, 13, { size: 32, c: GRN }); ctx.restore(); }
}
function s1(ctx, t) { // January mein, MCX par chaandi, ₹4,20,000 kilo ke record par thi.
  scaleIn(ctx, pop(t, S(1), 0.35), 260, 330, () => { box(ctx, -130, -110, 260, 220, { fill: '#fff', c: SLATE, lw: 5, seed: 50 }); box(ctx, -130, -110, 260, 60, { fill: RED, c: SLATE, lw: 5, seed: 51 });
    text(ctx, 'JAN', 0, -65, { size: 40, c: '#fff' }); text(ctx, '2026', 0, 55, { size: 70, c: CH }); });
  text(ctx, 'MCX', 760, 320, { size: 80, c: NAVY, alpha: ramp(t, at(1, 'MCX'), 0.3) });
  chart(ctx, 120, 960, 560, 1250, ss(clamp((t - S(1) - 0.3) / 1.4)) * 0.08, 60);
  const tr = at(1, '₹4,20,000'); stamp(ctx, 'RECORD ₹4,20,048', 560, 520, tr, t, { size: 80, c: YEL, rot: 0 });
  scaleIn(ctx, pop(t, tr, 0.4), 700, 820, () => bar(ctx, 0, 0, 0.9, 55, t));
  man(ctx, t, 820, 1330, 'happy', [[-150, -160], [150, -160]], 52, 0.5);
}
function s2(ctx, t) { // 15 December ko, lagbhag ₹1,50,000. Yaani, 64% neeche.
  const u = ss(clamp((t - S(2)) / 1.6)); chart(ctx, 120, 960, 480, 1180, lerp(0.08, 1, u), 70);
  stamp(ctx, '15 DEC: ₹1,50,902', 540, 360, at(2, 'lagbhag'), t, { size: 76, c: RED, rot: 0 });
  stamp(ctx, '-64%', 760, 900, at(2, '64%'), t, { size: 170, c: RED, rot: -0.06 });
  man(ctx, t, 300, 1320, 'sad', [[-30, 10], [30, -10]], 81, 0.55);
}
function s3(ctx, t) { // Aur isi saal, Google par silver rate today, Bharat ki chhathi sabse badi search rahi.
  w(ctx, 'INDIA KI TOP SEARCHES 2026', 540, 300, S(3), t, { size: 56, c: NAVY, dur: 0.5 });
  box(ctx, 110, 420, 860, 120, { fill: '#ffffff', c: SLATE, lw: 5, seed: 90 });
  strokePath(ctx, circlePts(180, 480, 24, 24, 20), { w: 5, c: DIM, seed: 91 }); line(ctx, 198, 498, 220, 520, { w: 5, c: DIM, seed: 92 });
  const ts = at(3, 'silver'), q = 'silver rate today'; const n = Math.floor(clamp((t - ts + 0.1) / 0.9) * q.length);
  text(ctx, q.slice(0, n) + ((Math.floor(t * 3) % 2 && n < q.length) ? '|' : ''), 250, 500, { size: 54, c: CH, align: 'left', weight: 'normal' });
  const rows = ['#1  gold rate today', '...', '#6  silver rate today']; const tb = at(3, 'Bharat');
  rows.forEach((r, i) => { const k = clamp((t - tb - i * 0.25) / 0.3); if (k <= 0) return; const hi = i === 2;
    box(ctx, 160, 640 + i * 150, 760, 110, { fill: hi ? '#eef1f6' : '#ffffff', c: hi ? BLUE : '#cfd6e2', lw: hi ? 6 : 3, seed: 93 + i });
    text(ctx, r, 200, 712 + i * 150, { size: 46, c: hi ? BLUE : DIM, align: 'left', alpha: k }); });
  stamp(ctx, '#6', 860, 1240, at(3, 'chhathi'), t, { size: 150, c: BLUE, rot: 0 });
  man(ctx, t, 320, 1380, 'neutral', [[-30, 20], [120, -60]], 99, 0.5);
}
function s4(ctx, t) { // Ab asli baat. 64% girne ke baad, wapas record tak pahunchne ke liye, chaandi ko, lagbhag 180% chadhna hoga.
  w(ctx, 'AB ASLI BAAT', 540, 300, S(4), t, { size: 84, c: NAVY, dur: 0.4 });
  const base = 1250, H = 640; const col = (x, v, c, k, lab) => { const h = H * v * k; box(ctx, x, base - h, 220, h, { fill: c, c: SLATE, lw: 5, seed: x }); text(ctx, lab, x + 110, base - h - 24, { size: 48, c, alpha: k }); };
  const t1 = at(4, '64%'), t2 = at(4, 'wapas');
  col(160, 1, SILD, ss(clamp((t - S(4) - 0.4) / 0.5)), '₹100');
  if (t > t1) col(430, 0.36, RED, ss(clamp((t - t1) / 0.5)), '₹36');
  if (t > t2) { const k = ss(clamp((t - t2) / 1.2)); col(700, lerp(0.36, 1, k), GRN, 1, k > 0.98 ? '₹100' : '...');
    strokePath(ctx, [[540, base - H * 0.36 - 60], [700, base - H - 40]], { w: 7, c: GRN, seed: 120, prog: k }); }
  stamp(ctx, '+180%', 830, 480, at(4, '180%'), t, { size: 100, c: GRN, rot: 0 });
  text(ctx, 'Har ₹100 ki chaandi ka hisaab', 540, 1320, { size: 36, c: DIM, weight: 'normal', alpha: ramp(t, S(4) + 0.6, 0.3) });
}
function s5(ctx, t) { // Kyunki giraavat aur wapsi, barabar nahi hoti. 50% gira, to wapsi ke liye, 100% chahiye.
  w(ctx, 'GIRAAVAT ≠ WAPSI', 540, 300, S(5), t, { size: 84, c: NAVY, dur: 0.5 });
  const t1 = at(5, '50%'), t2 = at(5, '100%');
  const k1 = ss(clamp((t - t1) / 0.6)); if (t > t1 - 0.1) { text(ctx, '₹100', 220, 560, { size: 80, c: CH }); strokePath(ctx, [[340, 540], [520, 700]], { w: 8, c: RED, seed: 130, prog: k1 });
    if (k1 > 0.9) { text(ctx, '₹50', 620, 760, { size: 80, c: RED }); text(ctx, '-50%', 420, 560, { size: 56, c: RED }); } }
  const k2 = ss(clamp((t - t2) / 0.6)); if (t > t2 - 0.1) { text(ctx, '₹50', 220, 1050, { size: 80, c: CH }); strokePath(ctx, [[340, 1060], [520, 900]], { w: 8, c: GRN, seed: 131, prog: k2 });
    if (k2 > 0.9) { text(ctx, '₹100', 640, 900, { size: 80, c: GRN }); stamp(ctx, '+100%', 440, 1150, t2 + 0.5, t, { size: 90, c: GRN, rot: 0 }); } }
  man(ctx, t, 880, 1380, t > t2 ? 'shock' : 'worried', [[-120, -120], [30, 10]], 140, 0.55);
}
function s6(ctx, t) { // Aapne chaandi kis bhaav pe pakdi thi? Comment karo.
  w(ctx, 'KIS BHAAV PE PAKDI?', 540, 320, S(6), t, { size: 76, c: NAVY, dur: 0.5 });
  scaleIn(ctx, pop(t, S(6) + 0.3, 0.4), 540, 680, () => bar(ctx, 0, 0, 1.4, 200, t));
  const tc = at(6, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1110, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 220, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 221, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 880, 1380, 'smug', [[-150, -160], [20, 10]], 222, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
