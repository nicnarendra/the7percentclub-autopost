// 7% Club trend Short, 17 Dec 2026: IPL 2027 auction (Goa, 16 Dec). Pathirana sold to Mumbai Indians for ₹28 crore,
// the highest bid in IPL history (Outlook India, 16 Dec). Mini-auction rule: an overseas player's fee is capped at ₹18 crore;
// the team's purse is charged the full bid and the excess goes to the BCCI player welfare fund (ESPNcricinfo; FPJ).
// 28 - 18 = 10 crore to BCCI. Last season KKR bought him for ₹18 crore; he played one match because of injury.
import { kit } from '../../lib/kit.mjs';
const BADGE = '#c9752e', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', BLUE = '#1f5fae', DIM = '#8a9099', PUR = '#6b3fa0', NAVY = '#1b2a4a';
function bg(ctx, R) {
  ctx.fillStyle = '#fbf8f1'; ctx.fillRect(0, 0, 1080, 1920);
  // faint stadium: floodlight towers and a crowd arc
  ctx.strokeStyle = '#e8e1d2'; ctx.lineWidth = 4;
  for (const x of [70, 1010]) { ctx.beginPath(); ctx.moveTo(x, 1500); ctx.lineTo(x, 260); ctx.stroke();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(x - 22 + j * 44, 230 - i * 34, 13, 0, Math.PI * 2); ctx.stroke(); } }
  ctx.beginPath(); ctx.ellipse(540, 1500, 620, 130, 0, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = BADGE; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 450, 84, 42) : ctx.rect(40, 40, 450, 84); ctx.fill();
  R.text(ctx, 'TRENDING HISAAB', 265, 98, { size: 46, c: '#ffffff' });
  R.text(ctx, 'Source: ESPNcricinfo, Outlook India (16 Dec 2026). IPL mini-auction rule for overseas players.', 540, 1860, { size: 24, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg, cap: { c: CH, num: YEL, y: 1610, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp, fillPoly, box, coinStack, moneyBag, marks, sweat, crossMark, doc } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot ?? -0.04 }); };
const scaleIn = (ctx, k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.8, o = {}) => fig(ctx, { x, y, s: s0, seed, t, c: CH, mood, arms: arms || [[-20, -10], [20, 10]], legs: o.legs || [[-16, -12], [16, 12]], lean: o.lean || 0, headFill: o.headFill });
function paddle(ctx, x, y, label, c, s = 1, seed = 1) { // y = top of handle
  strokePath(ctx, [[x, y], [x, y + 150 * s]], { w: 12 * s, c: '#7a5a3a', seed });
  box(ctx, x - 95 * s, y - 120 * s, 190 * s, 130 * s, { fill: c, lw: 6 * s, seed: seed + 1 });
  text(ctx, label, x, y - 38 * s, { size: 50 * s, c: '#ffffff' });
}
function gavel(ctx, x, y, ang, seed = 1) { // x,y = grip
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  strokePath(ctx, [[0, 0], [0, -110]], { w: 12, c: '#7a5a3a', seed }); box(ctx, -50, -150, 100, 46, { fill: '#a0703a', lw: 6, seed: seed + 1 }); ctx.restore();
}
function cap18(ctx, t, t0, y, o = {}) { // the ₹18 crore ceiling
  const k = ss(clamp((t - t0) / 0.5)); if (k <= 0) return;
  strokePath(ctx, [[150, y], [lerp(150, 930, k), y]], { w: 12, c: RED, seed: 71 });
  for (let x = 170; x < lerp(150, 930, k) - 10; x += 50) strokePath(ctx, [[x, y], [x + 30, y - 26]], { w: 5, c: RED, seed: 72 + x });
  if (o.label !== false) text(ctx, 'CAP ₹18 CR', 790, y + 62, { size: 54, c: RED, alpha: k });
}

function s0(ctx, t) { // ₹28 crore ki record boli. Par Pathirana ko milenge, sirf ₹18 crore.
  scaleIn(ctx, pop(t, S(0), 0.4), 540, 430, () => { box(ctx, -360, -180, 720, 360, { lw: 8, seed: 1, fill: NAVY });
    text(ctx, 'SOLD', 0, -95, { size: 56, c: '#ffffff' }); const u = ss(clamp((t - S(0) - 0.15) / 0.8));
    text(ctx, '₹' + Math.round(lerp(2, 28, u)) + ' CRORE', 0, 50, { size: 120, c: YEL }); });
  stamp(ctx, 'RECORD!', 820, 650, at(0, 'record'), t, { size: 90, c: RED, rot: 0.08 });
  const tp = at(0, 'par'); if (t > tp) crossMark(ctx, 540, 480, ss(clamp((t - tp) / 0.35)), 3.4, 5);
  const ts = at(0, 'sirf'); const kb = pop(t, ts - 0.4, 0.4);
  scaleIn(ctx, kb, 700, 1150, () => { moneyBag(ctx, 0, 0, 2.4, 9); });
  text(ctx, 'Khiladi ko: ₹18 CR', 600, 1300, { size: 66, c: GRN, alpha: ramp(t, ts, 0.3) });
  const m = man(ctx, t, 330, 1150, t > tp ? 'shock' : 'grin', t > tp ? [[-150, -170], [150, -170]] : [[-150, -170], [20, 10]], 6, 0.9);
  if (t > tp) marks(ctx, m.head[0] + 50, m.head[1] - 30, 1.2, 7);
}
function s1(ctx, t) { // Kal Goa mein, Mumbai Indians ne IPL itihaas ki sabse badi boli lagayi.
  w(ctx, 'IPL 2027 AUCTION · GOA', 540, 250, S(1), t, { size: 66, c: NAVY, dur: 0.5 });
  text(ctx, '16 December', 540, 320, { size: 44, c: DIM, weight: 'normal', alpha: ramp(t, S(1) + 0.4, 0.3) });
  // auctioneer at a podium, gavel comes down on "boli"
  const tb = at(1, 'lagayi'); const swing = t < tb - 0.25 ? -0.6 + Math.sin(t * 5) * 0.1 : lerp(-0.9, 0.35, ss(clamp((t - tb + 0.25) / 0.25)));
  const a = man(ctx, t, 260, 1000, 'grin', [[-30, 20], [150, -150]], 11, 0.9);
  fillPoly(ctx, [[110, 1000], [410, 1000], [380, 1260], [140, 1260]], '#c79a62', 12, 0.4); strokePath(ctx, [[110, 1000], [410, 1000], [380, 1260], [140, 1260]], { w: 6, c: CH, seed: 13, close: true });
  text(ctx, 'AUCTION', 260, 1110, { size: 38, c: '#ffffff' }); gavel(ctx, a.hands[1][0], a.hands[1][1], swing, 14);
  if (t > tb && t < tb + 0.5) marks(ctx, a.hands[1][0] + 90, a.hands[1][1] + 40, 1.4, 15);
  // Mumbai Indians table raises the paddle
  const tm = at(1, 'mumbai'); const up = ss(clamp((t - tm) / 0.4));
  const b = man(ctx, t, 790, 1180, 'smug', [[-30, 10], [lerp(40, 175, up), lerp(20, -175, up)]], 16, 0.85);
  if (up > 0) paddle(ctx, b.hands[1][0], b.hands[1][1] - 135, 'MI', BLUE, 0.9, 17);
  strokePath(ctx, [[600, 1190], [980, 1190]], { w: 8, c: CH, seed: 18 }); strokePath(ctx, [[630, 1190], [630, 1300]], { w: 7, c: CH, seed: 19 }); strokePath(ctx, [[950, 1190], [950, 1300]], { w: 7, c: CH, seed: 20 });
  const kc = pop(t, at(1, 'sabse'), 0.4); scaleIn(ctx, kc, 540, 520, () => { box(ctx, -330, -85, 660, 170, { lw: 6, seed: 21, fill: '#fff4d6', c: YEL });
    text(ctx, 'IPL HISTORY KI', 0, -15, { size: 46, c: CH }); text(ctx, 'SABSE BADI BOLI', 0, 50, { size: 58, c: RED }); });
}
function s2(ctx, t) { // Par ek niyam hai, jo zyaadatar log nahi jaante.
  const kd = pop(t, S(2) + 0.1, 0.4); scaleIn(ctx, kd, 540, 560, () => { doc(ctx, -270, -260, 540, 520, 31, 'IPL RULEBOOK');
    for (let i = 0; i < 5; i++) strokePath(ctx, [[-200, -120 + i * 70], [i === 2 ? 60 : 200, -120 + i * 70]], { w: 6, c: '#c3c7cc', seed: 32 + i }); });
  const tn = at(2, 'niyam'); const g = ss(clamp((t - tn) / 0.7)); // magnifier slides onto the hidden line
  if (g > 0) { const gx = lerp(900, 560, g), gy = lerp(900, 680, g); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(gx, gy, 95, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    strokePath(ctx, circlePts(gx, gy, 95, 95, 30), { w: 10, c: CH, seed: 39 }); strokePath(ctx, [[gx + 68, gy + 68], [gx + 160, gy + 160]], { w: 18, c: CH, seed: 40 });
    text(ctx, '?', gx, gy + 25, { size: 90, c: RED }); }
  const tz = at(2, 'zyaadatar');
  [[250, 1250, 41], [470, 1270, 42], [690, 1250, 43]].forEach(([x, y, sd], i) => { const k = clamp((t - tz - i * 0.15) / 0.25); if (k <= 0) return;
    const m = man(ctx, t, x, y, 'worried', [[-40, 30], [150, -160]], sd, 0.62); text(ctx, '?', m.head[0] + 10, m.head[1] - 75, { size: 70, c: BLUE, alpha: k }); });
  text(ctx, 'Zyaadatar fans nahi jaante', 540, 1430, { size: 50, c: DIM, weight: 'normal', alpha: ramp(t, at(2, 'nahi'), 0.3) });
}
// a ₹ meter from 0 to 28 crore: 0 at y 1300, 28 at y 460 -> 30 px per crore
const Y = cr => 1300 - cr * 30;
function meter(ctx, t, fill, o = {}) {
  strokePath(ctx, [[300, 1300], [300, Y(29)]], { w: 6, c: CH, seed: 51 });
  for (let c = 0; c <= 28; c += 4) { strokePath(ctx, [[280, Y(c)], [300, Y(c)]], { w: 5, c: CH, seed: 52 + c }); text(ctx, String(c), 245, Y(c) + 14, { size: 34, c: DIM, weight: 'normal' }); }
  text(ctx, '₹ crore', 290, Y(29) - 25, { size: 32, c: DIM, weight: 'normal' });
  if (fill > 0) { fillPoly(ctx, [[340, 1300], [560, 1300], [560, Y(fill)], [340, Y(fill)]], (o.c || GRN) + 'cc', 53, 0.3); strokePath(ctx, [[340, 1300], [560, 1300], [560, Y(fill)], [340, Y(fill)]], { w: 6, c: CH, seed: 54, close: true }); }
}
function s3(ctx, t) { // Mini auction mein, videshi khiladi ki fees ₹18 crore pe ruk jaati hai.
  w(ctx, 'MINI AUCTION RULE', 540, 260, S(3), t, { size: 64, c: NAVY, dur: 0.4 });
  const tv = at(3, 'videshi'); scaleIn(ctx, pop(t, tv, 0.35), 820, 420, () => { strokePath(ctx, circlePts(0, 0, 90, 90, 30), { w: 7, c: BLUE, seed: 61 });
    strokePath(ctx, [[-90, 0], [90, 0]], { w: 5, c: BLUE, seed: 62 }); strokePath(ctx, circlePts(0, 0, 40, 90, 24), { w: 5, c: BLUE, seed: 63 });
    text(ctx, 'VIDESHI', 0, 140, { size: 46, c: BLUE }); text(ctx, 'KHILADI', 0, 190, { size: 46, c: BLUE }); });
  const tf = at(3, 'fees'), tr = at(3, 'ruk'); const rise = ss(clamp((t - tf) / Math.max(0.6, tr - tf)));
  let f = lerp(0, 22, rise); if (f > 18) f = 18 + Math.max(0, Math.sin((t - tr) * 9) * 0.6 * Math.exp(-(t - tr) * 3));
  meter(ctx, t, f); cap18(ctx, t, at(3, '₹18') - 0.3, Y(18));
  if (t > tr) { marks(ctx, 450, Y(18) - 30, 1.4, 64); stamp(ctx, 'RUK!', 450, Y(18) - 90, tr, t, { size: 80, c: RED }); }
  man(ctx, t, 810, 1250, t > tr ? 'shock' : 'neutral', [[-150, -160], [20, 10]], 65, 0.75);
}
function s4(ctx, t) { // Upar ke ₹10 crore? Wo BCCI ke paas jaate hain, khiladiyon ki bhalai ke liye.
  meter(ctx, t, 18); cap18(ctx, t, -1, Y(18), { label: false });
  // the extra 10 crore stands above the cap, then pours into the welfare box
  const tb = at(4, 'bcci'), go = ss(clamp((t - tb) / 1.4));
  const h = lerp(10, 0, go); if (h > 0.05) { fillPoly(ctx, [[340, Y(18)], [560, Y(18)], [560, Y(18 + h)], [340, Y(18 + h)]], RED + '88', 81, 0.3); strokePath(ctx, [[340, Y(18)], [560, Y(18)], [560, Y(18 + h)], [340, Y(18 + h)]], { w: 6, c: CH, seed: 82, close: true }); }
  stamp(ctx, '+ ₹10 CR', 640, Y(28) - 20, S(4) + 0.1, t, { size: 76, c: RED, rot: 0 });
  scaleIn(ctx, pop(t, tb - 0.2, 0.35), 820, 1100, () => { box(ctx, -170, -130, 340, 260, { lw: 7, seed: 83, fill: '#efe7f7', c: PUR });
    text(ctx, 'BCCI', 0, -40, { size: 66, c: PUR }); text(ctx, 'player welfare', 0, 20, { size: 38, c: CH, weight: 'normal' }); text(ctx, 'fund', 0, 65, { size: 38, c: CH, weight: 'normal' }); });
  for (let i = 0; i < 8; i++) { const u = (t - tb) * 1.3 - i * 0.18; if (u < 0 || u > 1 || go >= 1) continue; // coins arc across
    const x = lerp(520, 800, u), y = lerp(Y(24), 1000, u) - Math.sin(u * Math.PI) * 220; coinStack(ctx, x, y, 1, 1.1, 84 + i); }
  const kh = pop(t, at(4, 'bhalai'), 0.35); scaleIn(ctx, kh, 820, 870, () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-70, -10, -40, -70, 0, -35); ctx.bezierCurveTo(40, -70, 70, -10, 0, 40); ctx.fill(); });
}
function s5(ctx, t) { // Yaani Mumbai ke purse se ₹28 crore kate, par khiladi ke haath ₹18.
  scaleIn(ctx, pop(t, S(5), 0.4), 290, 620, () => { box(ctx, -190, -140, 380, 280, { lw: 8, seed: 91, fill: BLUE });
    strokePath(ctx, [[-190, -60], [190, -60]], { w: 6, c: '#0e3a70', seed: 92 }); text(ctx, 'MI PURSE', 0, -85, { size: 44, c: '#ffffff' });
    text(ctx, '− ₹28 CR', 0, 50, { size: 76, c: '#ffd36b', alpha: ramp(t, at(5, '₹28'), 0.3) }); });
  const tk = at(5, 'par'); const a1 = ss(clamp((t - tk) / 0.5)), a2 = ss(clamp((t - tk - 0.5) / 0.5));
  if (a1 > 0) { strokePath(ctx, [[490, 580], [lerp(490, 640, a1), lerp(580, 520, a1)]], { w: 9, c: GRN, seed: 93 });
    text(ctx, 'KHILADI', 830, 480, { size: 50, c: GRN, alpha: a1 }); text(ctx, '₹18 CR', 830, 550, { size: 70, c: CH, alpha: a1 }); }
  if (a2 > 0) { strokePath(ctx, [[490, 680], [lerp(490, 640, a2), lerp(680, 760, a2)]], { w: 9, c: PUR, seed: 94 });
    text(ctx, 'BCCI', 830, 740, { size: 50, c: PUR, alpha: a2 }); text(ctx, '₹10 CR', 830, 810, { size: 70, c: CH, alpha: a2 }); }
  w(ctx, '₹28 = ₹18 + ₹10', 540, 1020, at(5, 'haath'), t, { size: 92, c: NAVY, dur: 0.5 });
  man(ctx, t, 300, 1330, 'worried', [[-20, 10], [150, -160]], 95, 0.7); sweat(ctx, 360, 1080, 1.2, t);
  man(ctx, t, 780, 1330, 'happy', [[-150, -165], [150, -165]], 96, 0.7);
}
function s6(ctx, t) { // Aur pichhle season? KKR ne ₹18 crore mein liya tha. Chot ki wajah se, match khele sirf ek.
  scaleIn(ctx, pop(t, S(6), 0.4), 270, 420, () => { box(ctx, -150, -140, 300, 280, { lw: 7, seed: 101, fill: '#ffffff' }); fillPoly(ctx, [[-150, -140], [150, -140], [150, -70], [-150, -70]], RED, 102, 0.3);
    text(ctx, 'PICHHLA', 0, -92, { size: 34, c: '#ffffff' }); text(ctx, 'SEASON', 0, 30, { size: 58, c: CH }); text(ctx, '2026', 0, 95, { size: 46, c: DIM }); });
  scaleIn(ctx, pop(t, at(6, 'kkr'), 0.4), 760, 430, () => { box(ctx, -200, -130, 400, 260, { lw: 7, seed: 103, fill: '#3b2368' });
    text(ctx, 'KKR', 0, -35, { size: 76, c: '#f2c14e' }); text(ctx, '₹18 CR', 0, 70, { size: 70, c: '#ffffff' }); });
  const tc = at(6, 'chot'); const hurt = t > tc;
  const m = man(ctx, t, 380, 1180, hurt ? 'sad' : 'happy', hurt ? [[-30, 15], [40, 0]] : [[-150, -160], [150, -160]], 104, 0.85, { legs: hurt ? [[-10, -5], [40, 40]] : undefined });
  if (hurt) { const k = ss(clamp((t - tc) / 0.3)); ctx.save(); ctx.globalAlpha = k; // bandage and a crutch
    strokePath(ctx, [[m.head[0] - m.r, m.head[1] - 10], [m.head[0] + m.r, m.head[1] - 22]], { w: 14, c: '#e8e8e8', seed: 105 }); strokePath(ctx, [[m.head[0] - m.r, m.head[1] - 10], [m.head[0] + m.r, m.head[1] - 22]], { w: 3, c: CH, seed: 106 });
    strokePath(ctx, [[m.hands[1][0], m.hands[1][1] - 40], [m.hands[1][0] + 20, 1330]], { w: 10, c: '#7a5a3a', seed: 107 }); ctx.restore(); }
  const te = at(6, 'match'); scaleIn(ctx, pop(t, te, 0.4), 780, 1020, () => { box(ctx, -200, -130, 400, 260, { lw: 8, seed: 108, fill: NAVY });
    text(ctx, 'MATCHES', 0, -45, { size: 50, c: '#ffffff' }); text(ctx, '1', 0, 90, { size: 150, c: YEL }); });
  text(ctx, '₹18 crore, ek match', 540, 1440, { size: 58, c: RED, alpha: ramp(t, at(6, 'sirf'), 0.3) });
}
function s7(ctx, t) { // Aapke hisaab se sabse zyaada faayde mein kaun? Khiladi, team, ya BCCI? Comment karo.
  w(ctx, 'SABSE ZYAADA FAAYDA KISKO?', 540, 280, S(7), t, { size: 58, c: NAVY, dur: 0.5 });
  const opts = [['KHILADI', '₹18 CR', GRN, 'khiladi', 230], ['TEAM', 'Pathirana', BLUE, 'team', 540], ['BCCI', '₹10 CR', PUR, 'bcci', 850]];
  opts.forEach(([lab, sub, c, word, x], i) => { const k = pop(t, at(7, word), 0.35); scaleIn(ctx, k, x, 640, () => {
    box(ctx, -135, -150, 270, 300, { lw: 7, seed: 111 + i, fill: '#ffffff', c }); text(ctx, String(i + 1), 0, -55, { size: 90, c });
    text(ctx, lab, 0, 45, { size: 48, c: CH }); text(ctx, sub, 0, 105, { size: 34, c: DIM, weight: 'normal' }); }); });
  const tc = at(7, 'comment'); scaleIn(ctx, pop(t, tc, 0.4), 540, 1080, () => { box(ctx, -300, -95, 600, 190, { lw: 7, seed: 120, fill: BADGE, c: BADGE });
    fillPoly(ctx, [[-180, 95], [-120, 95], [-200, 165]], BADGE, 121, 0.3); text(ctx, 'COMMENT KARO', 0, 22, { size: 70, c: '#ffffff' }); });
  man(ctx, t, 820, 1380, 'smug', [[-150, -160], [20, 10]], 122, 0.6);
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
