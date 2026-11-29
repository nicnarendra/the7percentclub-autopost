// Hinglish Short: ₹5 lakh profit in a day? Spot the fake screenshot.
// Facts: SEBI press release 22 Oct 2026 (invite-only WhatsApp groups; members post planted profit claims = astroturfing);
// SEBI Check + @valid UPI handles (live 1 Oct 2025).
import { kit } from '../../lib/kit.mjs';
const K = await kit(import.meta.url, { lead: 0.3 });
const { S, E, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, box, card, fillPoly, coinStack, pop, ramp, ss, lerp, clamp, crossMark, checkMark, marks, sweat, line, bubble, doc, mini } = R;
const INK = '#1d1d1f', RED = '#e0452f', GREEN = '#2f9a5a', NAVY = '#27406b', GREY = '#9aa0a6', PINK = '#f9d6cf', MINT = '#d9ecdd', CREAM = '#fff8de';

// big phone with a P&L screen
function bigPhone(ctx, cx, cy, w, h, seed, inner) {
  box(ctx, cx - w / 2, cy - h / 2, w, h, { fill: '#ffffff', lw: 6, seed });
  line(ctx, cx - 40, cy - h / 2 + 30, cx + 40, cy - h / 2 + 30, { w: 6, seed: seed + 1 });
  if (inner) inner(cx, cy, w, h);
}
function pnl(ctx, cx, cy, amount, seed, sub = "Today's P&L") {
  text(ctx, sub, cx, cy - 90, { size: 50, c: GREY, weight: 'normal' });
  text(ctx, amount, cx, cy + 10, { size: 96, c: GREEN });
  strokePath(ctx, [[cx - 170, cy + 150], [cx - 90, cy + 110], [cx - 20, cy + 130], [cx + 60, cy + 70], [cx + 170, cy + 40]], { w: 7, c: GREEN, seed });
}

function hook(ctx, t) { // 0
  text(ctx, '₹5 LAKH PROFIT', 540, 200, { size: 104, c: GREEN });
  text(ctx, 'EK DIN MEIN?', 540, 320, { size: 96, c: NAVY, scale: 1 + Math.sin(t * 5) * 0.02 });
  const z = lerp(1, 1.12, ss(clamp((t - 1) / 2.5)));
  ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
  bigPhone(ctx, 540, 900, 520, 820, 3, (cx, cy) => pnl(ctx, cx, cy - 60, '+₹5,00,000', 4));
  ctx.restore();
  const km = ramp(t, at(0, 'screenshot'), 0.5);
  if (km > 0) { // magnifier slides in
    const mx = lerp(1000, 640, ss(km)), my = 860;
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#cfe3f5'; ctx.beginPath(); ctx.arc(mx, my, 120, 0, 7); ctx.fill(); ctx.restore();
    strokePath(ctx, circlePts(mx, my, 120, 120, 30), { w: 9, seed: 6, close: true, amp: 0.3 });
    line(ctx, mx + 85, my + 85, mx + 190, my + 190, { w: 18, seed: 7 });
  }
  fig(ctx, { x: 190, y: 1330, s: 0.7, seed: 8, t, mood: 'shock', arms: [[-150, -160], [150, 165]], legs: [[-14, -10], [14, 10]] });
  if (t > at(0, 'dhyan')) marks(ctx, 190, 1040, 1, 9);
}

function group(ctx, t) { // 1: chat flood
  writeText(ctx, 'ROZ AISE PHOTOS', 540, 210, S(1) + 0.05, t, { size: 88, c: NAVY, dur: 0.4 });
  const ph = { x: 540, y: 880, w: 640, h: 980 };
  box(ctx, ph.x - ph.w / 2, ph.y - ph.h / 2, ph.w, ph.h, { fill: '#ffffff', lw: 6, seed: 11 });
  card(ctx, ph.x - ph.w / 2, ph.y - ph.h / 2, ph.w, 110, MINT, 12);
  text(ctx, 'PROFIT KINGS (VIP)', ph.x, ph.y - ph.h / 2 + 72, { size: 50, c: GREEN });
  ctx.save(); ctx.beginPath(); ctx.rect(ph.x - ph.w / 2 + 8, ph.y - ph.h / 2 + 115, ph.w - 16, ph.h - 125); ctx.clip();
  const msgs = ['+₹2,40,000 today!', 'sir ji, thank you!', 'sir ji, thank you!', 'jackpot call!', 'sir ji, thank you!', 'join VIP now', 'sir ji, thank you!', 'sir ji, thank you!', 'sir ji, thank you!', '100% sure shot', 'sir ji, thank you!', 'sir ji, thank you!'];
  const scroll = Math.max(0, (t - S(1)) * 150);
  msgs.forEach((m, i) => {
    const y = ph.y - ph.h / 2 + 200 + i * 130 - scroll + 260; const left = i % 3 === 0;
    const x = left ? ph.x - 90 : ph.x + 90;
    if (y < ph.y - ph.h / 2 + 80 || y > ph.y + ph.h / 2 + 60) return;
    card(ctx, x - 200, y - 50, 400, 90, left ? CREAM : MINT, 20 + i);
    text(ctx, m, x, y + 14, { size: 42, c: left ? NAVY : INK, weight: 'normal' });
  });
  ctx.restore();
  const n = Math.round(lerp(0, 100, ss(clamp((t - at(1, '100')) / 1.2))));
  if (t > at(1, '100') - 0.2) { const k = pop(t, at(1, '100') - 0.2, 0.35); ctx.save(); ctx.translate(880, 470); ctx.rotate(0.08); ctx.scale(k, k); card(ctx, -110, -60, 220, 110, PINK, 31); text(ctx, n + ' log', 0, 18, { size: 60, c: RED }); ctx.restore(); }
}

function edit(ctx, t) { // 2: number being edited + 10 sec timer
  writeText(ctx, 'EDIT = 10 SECOND', 540, 210, S(2) + 0.05, t, { size: 92, c: RED, dur: 0.4 });
  const prog = clamp((t - S(2) - 0.4) / 2.2);
  const states = ['+₹5,000', '+₹5,00', '+₹5,000', '+₹5,0000', '+₹5,00,000'];
  const s = states[Math.min(states.length - 1, Math.floor(prog * states.length))];
  bigPhone(ctx, 420, 860, 500, 760, 41, (cx, cy) => {
    text(ctx, "Today's P&L", cx, cy - 150, { size: 46, c: GREY, weight: 'normal' });
    card(ctx, cx - 210, cy - 100, 420, 130, prog < 1 ? '#eef4fb' : '#ffffff', 42);
    text(ctx, s, cx, cy, { size: 80, c: GREEN });
    if (prog < 1 && Math.sin(t * 14) > 0) line(ctx, cx + 175, cy - 70, cx + 175, cy + 20, { w: 5, c: NAVY, seed: 43 });
    text(ctx, 'edit mode', cx, cy + 130, { size: 44, c: NAVY, weight: 'normal', alpha: prog < 1 ? 1 : 0.3 });
  });
  // stopwatch
  const sec = Math.min(10, Math.floor(clamp((t - S(2)) / 2.6) * 10));
  const cx = 860, cy = 640;
  ctx.save(); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(cx, cy, 120, 0, 7); ctx.fill(); ctx.restore();
  strokePath(ctx, circlePts(cx, cy, 120, 120, 30), { w: 7, seed: 44, close: true, amp: 0.3 });
  line(ctx, cx, cy - 120, cx, cy - 150, { w: 8, seed: 45 });
  const a = -Math.PI / 2 + sec / 10 * Math.PI * 2; line(ctx, cx, cy, cx + Math.cos(a) * 90, cy + Math.sin(a) * 90, { w: 7, c: RED, seed: 46 });
  text(ctx, sec + ' sec', cx, cy + 190, { size: 60, c: RED });
  fig(ctx, { x: 860, y: 1300, s: 0.7, seed: 47, t, mood: 'smug', look: -1, arms: [[-120, -140], [25, 10]], legs: [[-14, -10], [14, 10]] });
}

function sebi(ctx, t) { // 3: operator pulling strings of planted members
  writeText(ctx, 'SEBI WARNING', 540, 200, S(3) + 0.05, t, { size: 100, c: RED, dur: 0.4 });
  text(ctx, '22 Oct 2026', 540, 300, { size: 56, c: GREY, alpha: ramp(t, at(3, 'october')) });
  const kw = ramp(t, at(3, 'whatsapp') - 0.2, 0.4);
  // operator on top
  const ox = 540, oy = 620;
  fig(ctx, { x: ox, y: oy, s: 0.7, seed: 51, t, mood: 'smug', arms: [[-120, -110], [120, 110]], legs: [[-14, -10], [14, 10]] });
  if (kw > 0) { card(ctx, ox + 90, oy - 250, 250, 80, PINK, 52); text(ctx, 'operator', ox + 215, oy - 196, { size: 48, c: RED, alpha: kw }); }
  const km = ramp(t, at(3, 'members'), 0.5);
  const xs = [180, 400, 680, 900];
  xs.forEach((x, i) => {
    const bob = Math.sin(t * 4 + i) * 12 * km;
    if (km > 0) strokePath(ctx, [[ox + (i - 1.5) * 70, oy - 120], [x, 1000 + bob]], { w: 3, c: GREY, seed: 53 + i, prog: km });
    fig(ctx, { x, y: 1240 + bob, s: 0.6, seed: 60 + i, t, mood: 'grin', arms: [[-150, -170], [150, 170]], legs: [[-14, -10], [14, 10]] });
  });
  const kc = ramp(t, at(3, 'fake'), 0.4);
  if (kc > 0) xs.forEach((x, i) => bubble(ctx, x, 880 - (i % 2) * 60, 200, 70, i % 2 ? 'profit!' : '+₹80k!', kc, MINT, 70 + i, 40, GREEN));
  if (kc > 0) { const k = pop(t, at(3, 'claims'), 0.4); if (k > 0) { ctx.save(); ctx.translate(540, 1420); ctx.rotate(-0.03); ctx.scale(k, k); card(ctx, -330, -60, 660, 105, PINK, 79); text(ctx, 'FAKE PROFIT CLAIMS', 0, 18, { size: 62, c: RED }); ctx.restore(); } }
}

function astro(ctx, t) { // 4: crowd of cardboard cut-outs, camera pans
  writeText(ctx, 'ASTROTURFING', 540, 200, S(4) + 0.05, t, { size: 104, c: NAVY, dur: 0.45 });
  const kn = pop(t, at(4, 'nakli'), 0.4);
  if (kn > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(kn, kn); text(ctx, '= NAKLI BHEED', 0, 0, { size: 80, c: RED }); ctx.restore(); }
  const pan = lerp(0, -260, ss(clamp((t - S(4)) / 4)));
  ctx.save(); ctx.translate(pan, 0);
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 160, y = 1150 + (i % 2) * 40;
    box(ctx, x - 70, y - 330, 140, 330, { fill: '#efe2c4', lw: 4, seed: 80 + i });
    mini(ctx, x, y - 80, 0.55, INK, i % 3 ? 'grin' : 'happy', 90 + i, t);
    line(ctx, x, y, x, y + 140, { w: 8, c: '#a67c52', seed: 100 + i });
  }
  ctx.restore();
  strokePath(ctx, [[60, 1300], [1020, 1300]], { w: 5, seed: 110 });
  const kb = ramp(t, at(4, 'bharosa'), 0.4);
  if (kb > 0) { fig(ctx, { x: 900, y: 1290, s: 0.75, seed: 111, t, mood: 'happy', look: -1, arms: [[-25, -10], [25, 10]], legs: [[-14, -10], [14, 10]] }); bubble(ctx, 790, 1000, 300, 80, 'sab jeet rahe!', kb, CREAM, 112, 44, NAVY); }
}

function funnel(ctx, t) { // 5: free group -> paid group -> new app -> money gone
  writeText(ctx, 'PHIR AATA HAI TRAP', 540, 200, S(5) + 0.05, t, { size: 88, c: RED, dur: 0.45 });
  const steps = [['FREE GROUP', S(5) + 0.2, MINT, GREEN], ['PAID GROUP', at(5, 'paid'), CREAM, NAVY], ['NAYA APP', at(5, 'app'), PINK, RED]];
  steps.forEach(([lab, t0, f, c], i) => {
    const k = pop(t, t0, 0.35); if (k <= 0) return;
    const y = 400 + i * 230, w = 700 - i * 120;
    ctx.save(); ctx.translate(540, y); ctx.scale(k, k); card(ctx, -w / 2, -70, w, 140, f, 120 + i); text(ctx, lab, 0, 22, { size: 70, c }); ctx.restore();
    if (i > 0) strokePath(ctx, [[540, y - 155], [540, y - 85]], { w: 7, seed: 125 + i, prog: k });
  });
  const kt = ramp(t, at(5, 'transfer') - 0.3, 0.3);
  if (kt > 0) {
    fig(ctx, { x: 200, y: 1320, s: 0.75, seed: 131, t, mood: 'worried', arms: [[25, 10], [120, 100]], legs: [[-14, -10], [14, 10]] });
    for (let i = 0; i < 5; i++) { const u = ((t - at(5, 'transfer')) * 0.9 + i * 0.2) % 1; if (t < at(5, 'transfer') + i * 0.15 - 0.3) continue;
      const x = lerp(300, 820, u), y = lerp(1180, 1100, u) - Math.sin(u * Math.PI) * 180;
      coinStack(ctx, x, y, 1, 1.1, 140 + i); }
    box(ctx, 780, 1080, 160, 240, { fill: '#ffffff', lw: 5, seed: 150 }); text(ctx, '?', 860, 1230, { size: 110, c: RED });
    text(ctx, 'paisa gaya', 540, 1430, { size: 60, c: RED, alpha: ramp(t, at(5, 'jaata')) });
  }
}

function flags(ctx, t) { // 6: three red flags
  writeText(ctx, 'RED FLAGS', 540, 200, S(6) + 0.05, t, { size: 110, c: RED, dur: 0.4 });
  const items = [['"Guaranteed return"', at(6, 'guaranteed')], ['Sirf profit screenshots', at(6, 'sirf')], ['"Jaldi karo!" pressure', at(6, 'jaldi')]];
  items.forEach(([s, t0], i) => {
    const k = pop(t, t0 - 0.1, 0.4); if (k <= 0) return;
    const y = 470 + i * 270; const wave = Math.sin(t * 6 + i) * 8;
    ctx.save(); ctx.translate(0, y); ctx.scale(1, 1); ctx.globalAlpha = clamp(k);
    line(ctx, 130, -90, 130, 110, { w: 8, seed: 160 + i });
    fillPoly(ctx, [[134, -90], [134 + 120, -60 + wave], [134, -20]], RED, 165 + i, 0.3);
    card(ctx, 280, -70, 690, 130, PINK, 170 + i); text(ctx, s, 625, 20, { size: 56, c: RED });
    ctx.restore();
  });
}

function check(ctx, t) { // 7: SEBI registration + SEBI Check UPI
  writeText(ctx, 'PEHLE CHECK KARO', 540, 200, S(7) + 0.05, t, { size: 92, c: GREEN, dur: 0.45 });
  const k1 = pop(t, at(7, 'website') - 0.2, 0.4);
  if (k1 > 0) { ctx.save(); ctx.translate(540, 500); ctx.scale(k1, k1);
    card(ctx, -400, -130, 800, 250, '#ffffff', 181); card(ctx, -400, -130, 800, 60, '#eef4fb', 182);
    text(ctx, 'sebi.gov.in', -230, -85, { size: 40, c: NAVY, weight: 'normal' });
    text(ctx, 'Registered?', -60, 40, { size: 70, c: NAVY }); ctx.restore();
    checkMark(ctx, 820, 520, ramp(t, at(7, 'registration') + 0.3, 0.4), 2, 183); }
  const k2 = pop(t, at(7, 'bhejne') - 0.2, 0.4);
  if (k2 > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(k2, k2);
    card(ctx, -400, -130, 800, 260, MINT, 184); text(ctx, 'SEBI Check', 0, -50, { size: 64, c: GREEN });
    text(ctx, 'xyz.brk@validhdfc', 0, 50, { size: 56, c: NAVY, weight: 'normal' }); ctx.restore(); }
  const kv = ramp(t, at(7, 'verify'), 0.4);
  if (kv > 0) { checkMark(ctx, 860, 880, kv, 2, 185); text(ctx, '@valid = registered', 540, 1150, { size: 56, c: GREEN, alpha: kv }); }
  fig(ctx, { x: 180, y: 1380, s: 0.7, seed: 186, t, mood: 'happy', arms: [[-25, -10], [140, 160]], legs: [[-14, -10], [14, 10]] });
}

function doubt(ctx, t) { // 8: only-green screenshot gets a big '?'
  writeText(ctx, 'SIRF PROFIT = SHAK', 540, 200, S(8) + 0.05, t, { size: 90, c: RED, dur: 0.45 });
  const sh = Math.sin(t * 18) * 6 * ramp(t, at(8, 'shak'), 0.2);
  ctx.save(); ctx.translate(sh, 0);
  bigPhone(ctx, 400, 820, 440, 680, 191, (cx, cy) => {
    ['+₹40,000', '+₹1,20,000', '+₹5,00,000', '+₹90,000'].forEach((s, i) => text(ctx, s, cx, cy - 170 + i * 110, { size: 60, c: GREEN }));
  });
  ctx.restore();
  const kq = pop(t, at(8, 'shak') - 0.2, 0.4);
  if (kq > 0) text(ctx, '?', 820, 760, { size: 300, c: RED, scale: kq, rot: 0.1 });
  fig(ctx, { x: 820, y: 1320, s: 0.75, seed: 192, t, mood: 'smug', look: -1, tilt: -10, arms: [[-120, -150], [140, 165]], legs: [[-14, -10], [14, 10]] });
}

function ending(ctx, t) { // 9
  text(ctx, 'Screenshot nahi,', 540, 300, { size: 80, c: NAVY, alpha: ramp(t, S(9)) });
  text(ctx, 'registration dekho.', 540, 400, { size: 80, c: GREEN, alpha: ramp(t, S(9) + 0.3) });
  bigPhone(ctx, 300, 900, 300, 460, 201, (cx, cy) => { text(ctx, 'FAKE', cx, cy + 20, { size: 80, c: RED, rot: -0.2 }); });
  crossMark(ctx, 300, 900, 1, 4, 202);
  fig(ctx, { x: 760, y: 1250, s: 0.8, seed: 203, t, mood: 'grin', arms: [[-150, -175], [150, 175]], legs: [[-14, -10], [14, 10]] });
}

await K.run([[0, hook], [S(1) - 0.15, group], [S(2) - 0.15, edit], [S(3) - 0.15, sebi], [S(4) - 0.15, astro], [S(5) - 0.15, funnel], [S(6) - 0.15, flags], [S(7) - 0.15, check], [S(8) - 0.15, doubt], [S(9) - 0.15, ending]],
  { end: 'Follow karo The 7% Club', disclaimer: 'Sirf jaankari ke liye. Investment advice nahi.' });
