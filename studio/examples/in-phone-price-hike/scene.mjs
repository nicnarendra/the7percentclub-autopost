// 7% Club trend Short, 18 Dec 2026 (pending owner's yes): phones got costlier from 1 Dec 2026.
// PCQuest (3 Dec 2026): from 1 Dec, Motorola Edge 70 Fusion 8GB+128GB ₹30,999 -> ₹37,999; Galaxy S25 Ultra 12GB+256GB ₹1,19,999 -> ₹1,29,999;
// Samsung, Motorola, OnePlus and POCO revised prices; cause: AI data centres buying DRAM and NAND memory.
// Business Standard (9 Sep 2026, Counterpoint): India retail phone prices +21% in 2026 so far, the sharpest of the markets it tracks
// (Asia Pacific 19%, Middle East and Africa 18%, Latin America 16%); for phones under ₹15,000 memory rose from under 20% to over 45% of the bill of materials.
// Android Authority (3 Dec 2026, IDC): global smartphone average selling price +16.5% in 2027.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', BLUE = '#1f5fae', DIM = '#8a9099', TEAL = '#1b8a8f', NAVY = '#203a72';
function bg(ctx, R) {
  ctx.fillStyle = '#f3f6fb'; ctx.fillRect(0, 0, 1080, 1920);
  // faint circuit traces
  ctx.strokeStyle = '#dde6f3'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { const y = 200 + i * 260; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(260 + i * 40, y); ctx.lineTo(320 + i * 40, y + 60); ctx.lineTo(1080, y + 60); ctx.stroke();
    ctx.fillStyle = '#dde6f3'; ctx.beginPath(); ctx.arc(320 + i * 40, y + 60, 10, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'TRENDING HISAAB', 265, 98, { size: 46, c: '#ffffff' });
  R.text(ctx, 'Source: PCQuest (3 Dec 2026), Counterpoint via Business Standard (9 Sep 2026), IDC via Android Authority (3 Dec 2026).', 540, 1860, { size: 22, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: RED, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, moneyBag, marks, sweat, crossMark, doc } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: o.c || CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0 });
function bigPhone(ctx, x, y, s = 1, seed = 1, screen = '#dbe7f7') { // x,y = center
  const W = 300 * s, H = 560 * s;
  ctx.fillStyle = '#26282c'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - W / 2, y - H / 2, W, H, 40 * s) : ctx.rect(x - W / 2, y - H / 2, W, H); ctx.fill();
  ctx.fillStyle = screen; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - W / 2 + 16 * s, y - H / 2 + 40 * s, W - 32 * s, H - 70 * s, 18 * s) : ctx.rect(x - W / 2 + 16 * s, y - H / 2 + 40 * s, W - 32 * s, H - 70 * s); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y - H / 2 + 22 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}
function priceTag(ctx, x, y, s, label, c = BLUE, seed = 1) {
  fillPoly(ctx, [[x - 150 * s, y - 50 * s], [x + 120 * s, y - 50 * s], [x + 170 * s, y], [x + 120 * s, y + 50 * s], [x - 150 * s, y + 50 * s]], c, seed, 0.4);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 118 * s, y, 10 * s, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, x - 20 * s, y + 18 * s, { size: 52 * s, c: '#ffffff' });
}
function chip(ctx, x, y, s = 1, seed = 1) { // a memory chip
  box(ctx, x - 60 * s, y - 32 * s, 120 * s, 64 * s, { fill: '#2c3e50', c: '#111', lw: 3 * s, seed });
  for (let i = 0; i < 6; i++) { const px = x - 50 * s + i * 20 * s; strokePath(ctx, [[px, y - 32 * s], [px, y - 46 * s]], { w: 3 * s, c: '#9aa0a6', seed: seed + i }); strokePath(ctx, [[px, y + 32 * s], [px, y + 46 * s]], { w: 3 * s, c: '#9aa0a6', seed: seed + 10 + i }); }
  text(ctx, 'RAM', x, y + 10 * s, { size: 26 * s, c: '#ffffff' });
}
function rack(ctx, x, y, t, seed = 1) { // a server rack, y = bottom
  box(ctx, x - 70, y - 380, 140, 380, { fill: '#3a4252', c: '#1d1d1f', lw: 4, seed });
  for (let i = 0; i < 8; i++) { const yy = y - 360 + i * 44; box(ctx, x - 56, yy, 112, 32, { fill: '#4b5568', c: '#2a2f3a', lw: 2, seed: seed + i });
    ctx.fillStyle = (Math.sin(t * 6 + i * 1.7 + seed) > 0) ? '#3ddc84' : '#1f6b45'; ctx.beginPath(); ctx.arc(x + 38, yy + 16, 5, 0, Math.PI * 2); ctx.fill(); }
}

function s0(ctx, t) { // ₹30,999 ka phone, ab ₹37,999. Ek hi din mein, ₹7,000 mehnga.
  bigPhone(ctx, 540, 720, 1, 1);
  text(ctx, 'Motorola Edge 70 Fusion', 540, 1060, { size: 40, c: DIM, weight: 'normal' }); text(ctx, '8GB + 128GB', 540, 1110, { size: 36, c: DIM, weight: 'normal' });
  scaleIn(ctx, pop(t, S(0), 0.3), 540, 560, () => priceTag(ctx, 0, 0, 0.95, '₹30,999', BLUE, 3));
  const ta = at(0, 'ab'); if (t > ta) { strokePath(ctx, [[400, 575], [690, 545]], { w: 10, c: RED, seed: 4, prog: ss(clamp((t - ta) / 0.3)) }); }
  scaleIn(ctx, pop(t, ta + 0.15, 0.35), 540, 760, () => priceTag(ctx, 0, 0, 1.05, '₹37,999', RED, 5));
  stamp(ctx, '+₹7,000', 540, 330, at(0, '₹7'), t, { size: 140, c: RED });
  man(ctx, t, 880, 1360, t > ta ? 'shock' : 'neutral', [[-150, -160], [40, 10]], 6, 0.6); if (t > ta) marks(ctx, 930, 1110, 1, 7);
}
function s1(ctx, t) { // 1 December se Samsung, Motorola, OnePlus aur POCO ne daam badhaaye. Galaxy S25 Ultra, poore ₹10,000 upar.
  scaleIn(ctx, pop(t, S(1), 0.35), 540, 330, () => { box(ctx, -150, -110, 300, 220, { fill: '#ffffff', lw: 6, seed: 11 }); fillPoly(ctx, [[-150, -110], [150, -110], [150, -50], [-150, -50]], RED, 12, 0.3);
    text(ctx, 'DECEMBER', 0, -66, { size: 40, c: '#ffffff' }); text(ctx, '1', 0, 80, { size: 130, c: CH }); });
  ['SAMSUNG', 'MOTOROLA', 'ONEPLUS', 'POCO'].forEach((b, i) => { const k = pop(t, at(1, b.toLowerCase()), 0.3); scaleIn(ctx, k, 290 + (i % 2) * 500, 560 + Math.floor(i / 2) * 120, () => {
    box(ctx, -210, -48, 420, 96, { fill: '#ffffff', lw: 5, seed: 13 + i, c: NAVY }); text(ctx, b, 0, 18, { size: 50, c: NAVY }); }); });
  const tg = at(1, 'galaxy'); if (t > tg) {
    bigPhone(ctx, 330, 1100, 0.62, 20, '#cfd8e6');
    text(ctx, 'Galaxy S25 Ultra', 330, 1330, { size: 38, c: DIM, weight: 'normal' });
    scaleIn(ctx, pop(t, tg + 0.1, 0.3), 760, 960, () => { text(ctx, '₹1,19,999', 0, 0, { size: 60, c: DIM }); strokePath(ctx, [[-150, -15], [150, -25]], { w: 7, c: RED, seed: 21 }); });
    scaleIn(ctx, pop(t, at(1, 'poore'), 0.3), 760, 1070, () => text(ctx, '₹1,29,999', 0, 0, { size: 72, c: RED }));
    stamp(ctx, '+₹10,000', 760, 1210, at(1, '₹10'), t, { size: 90, c: RED, rot: 0 });
  }
}
function s2(ctx, t) { // Wajah aapka phone nahi. Wajah hai, AI.
  w(ctx, 'WAJAH?', 540, 330, S(2), t, { size: 110, c: NAVY, dur: 0.35 });
  bigPhone(ctx, 300, 820, 0.6, 31); const tn = at(2, 'nahi'); crossMark(ctx, 300, 820, clamp((t - tn) / 0.4), 4, 32);
  const ta = at(2, 'ai'), tr = Math.min(tn + 0.25, ta - 0.3); scaleIn(ctx, pop(t, tr, 0.35), 760, 800, () => { // a simple AI robot head
    box(ctx, -150, -130, 300, 260, { fill: '#e6eefb', lw: 7, seed: 33, c: NAVY }); strokePath(ctx, [[0, -130], [0, -190]], { w: 6, c: NAVY, seed: 34 });
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -200, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = TEAL; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 60, -30, 28 + 4 * Math.sin(t * 5), 0, Math.PI * 2); ctx.fill(); }
    box(ctx, -80, 50, 160, 34, { fill: '#ffffff', lw: 4, seed: 35, c: NAVY }); });
  stamp(ctx, 'AI', 760, 1180, ta - 0.05, t, { size: 200, c: RED, rot: 0 });
  man(ctx, t, 300, 1360, 'dizzy', [[-60, -80], [60, -80]], 36, 0.6);
}
function s3(ctx, t) { // Bade AI data centre, duniya bhar ki memory chips khareed rahe hain. Isliye RAM aur storage mehnge ho gaye.
  w(ctx, 'AI DATA CENTRE', 540, 300, S(3), t, { size: 76, c: NAVY, dur: 0.4 });
  for (let i = 0; i < 4; i++) { const k = clamp((t - S(3) - i * 0.12) / 0.25); if (k > 0) { ctx.save(); ctx.globalAlpha = k; rack(ctx, 210 + i * 220, 820, t, 40 + i * 10); ctx.restore(); } }
  // chips fly from a pile into the data centre
  const tc = at(3, 'memory'); const u = clamp((t - tc) / 2.4);
  for (let i = 0; i < 9; i++) { const f = clamp(u * 3 - i * 0.22); if (f <= 0) { if (u <= 0 || i >= 0) chip(ctx, 260 + (i % 3) * 140, 1180 + Math.floor(i / 3) * 90, 0.9, 60 + i); continue; }
    const x0 = 260 + (i % 3) * 140, y0 = 1180 + Math.floor(i / 3) * 90, x1 = 210 + (i % 4) * 220, y1 = 620; const e = ss(f);
    if (f < 1) chip(ctx, lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * 140, lerp(0.9, 0.5, e), 60 + i); }
  text(ctx, 'MEMORY CHIPS', 400, 1110, { size: 44, c: DIM, alpha: ramp(t, tc, 0.3) });
  const tr = at(3, 'isliye'); scaleIn(ctx, pop(t, tr, 0.35), 820, 1250, () => { box(ctx, -190, -110, 380, 220, { fill: '#ffffff', lw: 6, seed: 80, c: RED });
    text(ctx, 'RAM + STORAGE', 0, -30, { size: 44, c: CH }); text(ctx, 'MEHNGE', 0, 60, { size: 76, c: RED }); });
}
function s4(ctx, t) { // ₹15,000 se saste phone ki laagat mein, memory ka hissa, 20% se badhkar, 45% se zyaada ho gaya.
  w(ctx, '₹15,000 SE SASTA PHONE', 540, 290, S(4), t, { size: 64, c: NAVY, dur: 0.4 });
  text(ctx, 'Phone banane ki laagat mein memory ka hissa', 540, 380, { size: 40, c: DIM, weight: 'normal', alpha: ramp(t, at(4, 'laagat'), 0.3) });
  const bar = (y, label, share, t0, c) => { const u = ss(clamp((t - t0) / 0.9)); if (t < t0 - 0.1) return;
    text(ctx, label, 160, y + 68, { size: 48, c: CH, align: 'left' });
    box(ctx, 160, y + 100, 760, 110, { fill: '#ffffff', lw: 5, seed: Math.round(y) });
    if (u > 0) fillPoly(ctx, [[166, y + 106], [166 + 748 * share * u, y + 106], [166 + 748 * share * u, y + 204], [166, y + 204]], c, Math.round(y) + 1, 0.2);
    text(ctx, (share * 100 * u).toFixed(0) + '%' + (share > 0.4 ? '+' : ''), 166 + 748 * share * u + 70, y + 180, { size: 56, c, alpha: u }); };
  bar(470, 'PEHLE', 0.20, at(4, '20%'), BLUE);
  bar(800, '2026', 0.45, at(4, '45%'), RED);
  bigPhone(ctx, 300, 1330, 0.42, 90); chip(ctx, 300, 1330, 0.9, 91);
  man(ctx, t, 760, 1380, 'worried', [[-30, 20], [-150, -160]], 92, 0.6); if (t > at(4, '45%')) sweat(ctx, 810, 1150, 1.1, t);
}
function s5(ctx, t) { // Is saal India mein phone, average 21% mehnge hue. Counterpoint ke saare markets mein, sabse zyaada.
  w(ctx, '2026: PHONE KITNE MEHNGE?', 540, 290, S(5), t, { size: 60, c: NAVY, dur: 0.4 });
  const rows = [['INDIA', 21, RED], ['ASIA PACIFIC', 19, BLUE], ['MIDDLE EAST, AFRICA', 18, BLUE], ['LATIN AMERICA', 16, BLUE]];
  rows.forEach(([n, v, c], i) => { const t0 = i === 0 ? at(5, 'average') : at(5, 'counterpoint') + i * 0.15; const u = ss(clamp((t - t0) / 0.7)); if (t < t0 - 0.05) return;
    const y = 420 + i * 200; text(ctx, n, 160, y, { size: 42, c: CH, align: 'left' });
    box(ctx, 160, y + 30, 640, 90, { fill: '#ffffff', lw: 4, seed: 100 + i });
    if (u > 0) fillPoly(ctx, [[166, y + 36], [166 + 628 * v / 22 * u, y + 36], [166 + 628 * v / 22 * u, y + 114], [166, y + 114]], c, 110 + i, 0.2);
    text(ctx, Math.round(v * u) + '%', 880, y + 100, { size: 60, c, alpha: u }); });
  stamp(ctx, 'SABSE ZYAADA', 540, 1260, at(5, 'sabse'), t, { size: 96, c: RED, rot: 0 });
  text(ctx, 'Counterpoint, 2026 ab tak', 540, 1340, { size: 36, c: DIM, weight: 'normal', alpha: ramp(t, at(5, 'counterpoint'), 0.3) });
}
function s6(ctx, t) { // Aur IDC ke hisaab se, 2027 mein duniya bhar mein phone, aur 16.5% mehnge honge.
  w(ctx, 'IDC: 2027 MEIN', 540, 300, S(6), t, { size: 76, c: NAVY, dur: 0.4 });
  const tg = at(6, 'duniya'); scaleIn(ctx, pop(t, tg, 0.4), 330, 780, () => { // a globe
    ctx.fillStyle = '#d7ecf7'; ctx.beginPath(); ctx.arc(0, 0, 200, 0, Math.PI * 2); ctx.fill();
    strokePath(ctx, circlePts(0, 0, 200, 200, 40), { w: 6, c: NAVY, seed: 121 });
    for (const rx of [70, 140]) strokePath(ctx, circlePts(0, 0, rx, 200, 30), { w: 3, c: NAVY, seed: 122 + rx });
    for (const yy of [-100, 0, 100]) { const hw = Math.sqrt(200 * 200 - yy * yy); strokePath(ctx, [[-hw, yy], [hw, yy]], { w: 3, c: NAVY, seed: 130 + yy }); }
    fillPoly(ctx, [[-60, -60], [10, -90], [40, -20], [-10, 30], [-70, 10]], GRN + 'bb', 140, 2); fillPoly(ctx, [[60, 40], [120, 20], [140, 90], [80, 120]], GRN + 'bb', 141, 2); });
  const tp = at(6, '16.5%'); const u = ss(clamp((t - tp) / 0.9));
  bigPhone(ctx, 780, 820, lerp(0.55, 0.72, u), 150);
  stamp(ctx, '+16.5%', 780, 1200, tp, t, { size: 120, c: RED, rot: 0 });
  man(ctx, t, 330, 1380, 'worried', [[-30, 20], [150, -150]], 151, 0.55);
}
function s7(ctx, t) { // Aapne apna pichhla phone kitne mein liya tha? Comment karo.
  w(ctx, 'PICHHLA PHONE KITNE MEIN?', 540, 300, S(7), t, { size: 60, c: NAVY, dur: 0.5 });
  bigPhone(ctx, 540, 700, 0.7, 161);
  scaleIn(ctx, pop(t, at(7, 'kitne'), 0.35), 540, 700, () => text(ctx, '₹ ?', 0, 30, { size: 130, c: RED }));
  const tc = at(7, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1150, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 170, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 171, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 870, 1380, 'smug', [[-150, -160], [20, 10]], 172, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
