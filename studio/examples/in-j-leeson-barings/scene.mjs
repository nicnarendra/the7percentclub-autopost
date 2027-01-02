// 7% Club Short (10 Jan 2027): Nick Leeson and the fall of Barings Bank (1995). Drawn recreation; real OpenStreetMap maps of Singapore and Japan.
// Facts: NLB Singapore Infopedia (Barings founded 1762, error account 88888, Kobe earthquake 17 Jan 1995, collapse 26 Feb 1995, ING takeover 6 Mar 1995);
// MoneyWeek (losses about GBP 827m, ING paid GBP 1). Leeson was 28 in Feb 1995.
import { createRequire } from 'module';
import fs from 'fs';
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
import { jk } from '../../lib/jk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Recreation. Sources: NLB Singapore Infopedia, MoneyWeek. Maps (c) OpenStreetMap contributors.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, clamp, lerp, box, checkMark, crossMark, bubble, fillPoly, coinStack, sweat, marks, doc } = R;
const { w, stamp, scaleIn, man, label, monitor, cta } = H;
const P = props(R); const J = jk(R, H);
const require = createRequire(new URL('../../package.json', import.meta.url));
const { loadImage } = require('@napi-rs/canvas');
const here = new URL('./', import.meta.url).pathname;
const MAPS = {};
for (const n of ['sg', 'kobe']) if (fs.existsSync(here + n + '.png')) MAPS[n] = { img: await loadImage(fs.readFileSync(here + n + '.png')), j: JSON.parse(fs.readFileSync(here + n + '.json')) };
const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
// real map in a frame, zooming on the pin; returns pin position on screen
function mapbox(ctx, t, n, t0, z0 = 1, z1 = 1.3, shake = 0) { const M = MAPS[n]; const bx = 60, by = 470, bw = 960, bh = 860;
  if (!M) { box(ctx, bx, by, bw, bh, { fill: '#cfe4f5', c: SLATE, lw: 6, seed: 201 }); return [540, 900]; }
  const z = lerp(z0, z1, ss(clamp((t - t0) / 2.5))), sc = z * bw / 1024, [px, py] = M.j.pin;
  const ox = clamp(540 - px * sc, bx + bw - 1024 * sc, bx) + shake, oy = clamp(900 - py * sc, by + bh - 1024 * sc, by);
  ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.drawImage(M.img, 0, 0); ctx.restore();
  box(ctx, bx, by, bw, bh, { c: SLATE, lw: 6, seed: 202 }); text(ctx, M.j.credit, bx + bw - 14, by + bh - 16, { size: 22, c: SLATE, align: 'right', weight: 'normal' });
  return [ox + px * sc, oy + py * sc]; }
function pin(ctx, t, x, y, t0, seed = 203) { const k = pop(t, t0, 0.4); scaleIn(ctx, k, x, y, () => { fillPoly(ctx, [[0, 0], [-36, -70], [0, -100], [36, -70]], RED, seed, 0.2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -66, 14, 0, 7); ctx.fill(); }); }
// old bank building with columns; sink = 0..1 into the water
function bank(ctx, t, x, y, s, sink = 0, seed = 300) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, y + 10); ctx.clip(); ctx.translate(x, y + sink * 520 * s); ctx.scale(s, s);
  fillPoly(ctx, [[-300, -400], [0, -540], [300, -400]], '#e8dcc0', seed, 0.3); strokePath(ctx, [[-300, -400], [0, -540], [300, -400], [-300, -400]], { w: 7, c: SLATE, seed: seed + 1 });
  text(ctx, 'BARINGS', 0, -430, { size: 56, c: NAVY });
  box(ctx, -300, -400, 600, 40, { fill: '#e8dcc0', c: SLATE, lw: 6, seed: seed + 2 });
  for (let i = 0; i < 5; i++) box(ctx, -270 + i * 120, -360, 60, 330, { fill: '#f6f0e1', c: SLATE, lw: 5, seed: seed + 3 + i });
  box(ctx, -320, -30, 640, 30, { fill: '#e8dcc0', c: SLATE, lw: 6, seed: seed + 9 }); text(ctx, 'EST. 1762', 0, -370, { size: 30, c: SLATE });
  ctx.restore(); }
function water(ctx, t, y, k) { if (k <= 0) return; const top = lerp(1400, y, k); ctx.save(); ctx.fillStyle = '#7fb6e0'; ctx.beginPath(); ctx.moveTo(0, 1920);
  for (let x = 0; x <= 1080; x += 30) ctx.lineTo(x, top + Math.sin(x / 60 + t * 4) * 12); ctx.lineTo(1080, 1920); ctx.fill(); ctx.restore(); }
// Nikkei line (thousands), days from 1 Jan to end Feb 1995
const NK = [[0, 19.7], [1, 19.4], [2, 19.5], [3, 19.3], [4, 19.2], [5, 18.6], [6, 18.0], [7, 17.8], [8, 18.3], [9, 18.0], [10, 17.9], [11, 17.6]];
const B = { x0: 110, x1: 990, top: 600, bot: 1250, min: 17, max: 20.2 }, N = 12;
function nikkei(ctx, n, prog = 1, c = CH) { C.path(ctx, NK.slice(0, n), B, N, { prog, c, w: 9 });
  box(ctx, B.x0 - 20, B.top - 40, B.x1 - B.x0 + 40, B.bot - B.top + 80, { c: '#c9d1da', lw: 4, seed: 401 }); text(ctx, 'NIKKEI 225', B.x0 + 90, B.top - 2, { size: 34, c: DIM }); }
function scissors(ctx, x, y, s, open = 0.3, seed = 500) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [[-1, 1], [1, -1]].forEach(([a, b], i) => { ctx.save(); ctx.rotate(a * open); strokePath(ctx, [[0, 0], [150, 0]], { w: 12, c: DIM, seed: seed + i }); strokePath(ctx, R.circlePts(-50, 28 * b, 30, 22, 24), { w: 9, c: RED, seed: seed + 3 + i, close: true }); strokePath(ctx, [[0, 0], [-24, 18 * b]], { w: 9, c: RED, seed: seed + 5 + i }); ctx.restore(); });
  ctx.fillStyle = SLATE; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.restore(); }
const chips = (ctx, x, y, n, col, seed) => { for (let i = 0; i < n; i++) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - i * 14, 52, 16, 0, 0, 7); ctx.fill(); ctx.restore(); strokePath(ctx, R.circlePts(x, y - i * 14, 52, 16, 22), { w: 3, c: SLATE, seed: seed + i, amp: 0.4 }); } };

function s0(ctx, t) { // Ek aadmi ki zid ne, 233 saal puraana bank, duba diya.
  const tz = at(0, 'zid'), ts = at(0, '233'), td = at(0, 'duba');
  const sink = ramp(t, td, 1.4); bank(ctx, t, 600, 1300, 0.95, sink); water(ctx, t, 1250, ramp(t, td - 0.2, 0.8));
  if (t > tz - 0.2) { const st = Math.abs(Math.sin(t * 8)) * 14; man(ctx, t, 180, 1460 - st, 'angry', [[-60, -20], [70, 120]], 11, 0.55, { lean: -6 }); if (t > td) sweat(ctx, 200, 1240, 1, t); }
  stamp(ctx, '233 SAAL', 780, 560, ts, t, { size: 90, c: YEL, rot: -0.08 });
  if (t > td) H.hit('drop', td + 0.3, 0.5, 'sink');
  w(ctx, 'EK AADMI KI ZID', 540, 330, S(0), t, { size: 100, c: NAVY });
}
function s1(ctx, t) { // Saal 1995. Singapore mein Barings Bank ka trader, Nick Leeson. Umar, sirf 28.
  const tsg = at(1, 'singapore'), tn = at(1, 'nick'), tu = at(1, 'umar');
  if (t < tsg - 0.1) { P.paper(ctx, 540, 900, 520, 560, '', 1, 110, 0.03); text(ctx, '1995', 540, 980, { size: 180, c: RED, scale: lerp(1.4, 1, pop(t, S(1), 0.4)) }); }
  else { const [x, y] = mapbox(ctx, t, 'sg', tsg, 1.0, 1.35); pin(ctx, t, x, y, tsg + 0.2); label(ctx, 'SINGAPORE', clamp(x, 280, 800), y + 80, NAVY, { size: 54, alpha: ramp(t, tsg + 0.3, 0.3) });
    if (t > tn - 0.1) { const k = pop(t, tn, 0.4); scaleIn(ctx, k, 800, 1250, () => { box(ctx, -170, -330, 340, 380, { fill: '#fff8de', c: SLATE, lw: 6, seed: 111 }); man(ctx, t, 0, -40, 'smug', [[-30, -20], [60, 110]], 112, 0.55, { c: NAVY }); box(ctx, -55, -200, 110, 90, { fill: YEL, c: SLATE, lw: 3, seed: 113 }); text(ctx, 'TRADER', 0, 30 - 180, { size: 26, c: SLATE }); });
      label(ctx, 'NICK LEESON', 800, 1370, NAVY, { size: 48, alpha: ramp(t, tn, 0.3) }); }
    if (t > tu) P.pill(ctx, 'UMAR 28', 300, 1250, RED, pop(t, tu, 0.3), 54); }
  w(ctx, 'SAAL 1995', 540, 330, S(1), t, { size: 110, c: NAVY });
}
function s2(ctx, t) { // Uske nuksaan, ek chhipe khaate mein jaate the. Number tha, 88888.
  const tc = at(2, 'chhipe'), tn = at(2, '88888');
  box(ctx, 580, 760, 380, 560, { fill: '#8a6a4a', c: SLATE, lw: 6, seed: 121 }); // cabinet
  const open = ramp(t, tc - 0.3, 0.5); box(ctx, 600 + open * 120, 1000, 340, 160, { fill: '#a78159', c: SLATE, lw: 5, seed: 122 }); box(ctx, 600, 800, 340, 160, { fill: '#a78159', c: SLATE, lw: 5, seed: 123 });
  if (t > tn - 0.1) { box(ctx, 680 + open * 120, 1050, 180, 60, { fill: '#fff', c: RED, lw: 4, seed: 124 }); text(ctx, '88888', 770 + open * 120, 1094, { size: 46, c: RED, scale: lerp(1.5, 1, pop(t, tn, 0.3)) }); H.hit('pop', tn, 0.35); }
  for (let i = 0; i < 3; i++) { const k = ramp(t, S(2) + 0.3 + i * 0.7, 0.6); if (k <= 0) continue; const x = lerp(330, 760 + open * 120, k), y = lerp(1100, 1060, k) - Math.sin(k * 3.14) * 160; P.slip(ctx, 'LOSS', x, y, RED, 1 - clamp((k - 0.9) * 10), 125 + i, (k - 0.5) * 0.6); }
  man(ctx, t, 260, 1440, 'worried', [[-20, -10], [100, 70 + wob(t, 8, 20)]], 128, 0.6, { c: NAVY, lean: 6 }); const sh = wob(t, 3, 1); H.hit('page', S(2) + 0.35, 0.25);
  label(ctx, 'ERROR ACCOUNT', 770, 730, RED, { size: 40, alpha: ramp(t, tc, 0.3) });
  w(ctx, 'CHHIPA KHAATA', 540, 330, S(2), t, { size: 104, c: RED });
}
function s3(ctx, t) { // Uska daanv tha, ki Japan ka Nikkei bazaar, nahi girega.
  const tn = at(3, 'nikkei'), tg = at(3, 'nahi');
  nikkei(ctx, 5, ramp(t, S(3), 1.6)); C.level(ctx, C.Y(19, B), B.x0, B.x1, { c: BLUE, w: 6, prog: ramp(t, tn, 0.6) }); label(ctx, '19,000', B.x1 - 90, C.Y(19, B) + 52, BLUE, { size: 44, alpha: ramp(t, tn + 0.3, 0.3) });
  man(ctx, t, 250, 1470, 'smug', [[-20, -10], [110, 80]], 131, 0.55, { c: NAVY }); chips(ctx, 480, 1440, Math.round(lerp(0, 5, ramp(t, tg, 0.6))), GRN, 132);
  if (t > tg) { bubble(ctx, 640, 1340, 400, 100, 'NAHI GIREGA!', pop(t, tg, 0.3), '#fff8de', 133, 44); H.hit('coin', tg, 0.3); }
  w(ctx, 'DAANV: NAHI GIREGA', 540, 330, S(3), t, { size: 90, c: NAVY });
}
function s4(ctx, t) { // 17 January ko, Kobe mein bhayaanak bhookamp aaya. Aur Nikkei toot gaya.
  const tk = at(4, 'kobe'), tb = at(4, 'bhookamp'), tt = at(4, 'toot');
  if (t < tt - 0.1) { const sh = t > tb ? wob(t, 45, 16) * Math.max(0, 1 - (t - tb) / 2.5) : 0; const [x, y] = mapbox(ctx, t, 'kobe', S(4), 1.0, 1.5, sh); pin(ctx, t, x, y, tk);
    label(ctx, 'KOBE, JAPAN', clamp(x, 280, 800), y + 80, NAVY, { size: 54, alpha: ramp(t, tk + 0.2, 0.3) });
    if (t > tb) { for (let r = 0; r < 3; r++) { const k = ((t - tb) * 0.9 + r / 3) % 1; strokePath(ctx, R.circlePts(x, y - 50, 60 + k * 260, 60 + k * 260, 40), { w: 8 * (1 - k), c: RED, seed: 141 + r, close: true }); } H.hit('drop', tb, 0.55, 'quake'); }
    P.pill(ctx, '17 JAN 1995', 540, 560, RED, pop(t, S(4) + 0.1, 0.3), 54); }
  else { nikkei(ctx, 8, lerp(5 / 8, 1, ramp(t, tt, 0.9)), RED); C.level(ctx, C.Y(19, B), B.x0, B.x1, { c: BLUE, w: 5 }); label(ctx, '19,000', B.x1 - 90, C.Y(19, B) - 24, BLUE, { size: 40 }); H.hit('error', tt, 0.35);
    man(ctx, t, 820, 1470, 'shock', [[-140, -170], [140, 170]], 142, 0.55, { c: NAVY }); }
  w(ctx, t < tt - 0.1 ? 'BHOOKAMP' : 'NIKKEI TOOTA', 540, 330, t < tt - 0.1 ? S(4) : tt, t, { size: 110, c: RED });
}
function s5(ctx, t) { // Sahi kadam tha, nuksaan kaatkar bahar nikalna.
  const tk = at(5, 'kaatkar'), tb = at(5, 'bahar');
  box(ctx, 800, 780, 200, 560, { fill: '#d8e8d0', c: SLATE, lw: 6, seed: 151 }); text(ctx, 'EXIT', 900, 850, { size: 50, c: GRN });
  const cut = t > tk + 0.2; const bx = 360, by = lerp(1150, 2300, cut ? ramp(t, tk + 0.2, 0.5) : 0);
  if (!cut) strokePath(ctx, [[bx, 720], [bx, by - 60]], { w: 5, c: SLATE, seed: 152 });
  box(ctx, bx - 90, by - 60, 180, 130, { fill: RED, c: SLATE, lw: 5, seed: 153 }); text(ctx, 'LOSS', bx, by + 20, { size: 46, c: '#fff' });
  const wx = t > tb ? lerp(540, 880, ramp(t, tb, 1.2)) : 540;
  man(ctx, t, wx, 1340, 'happy', t < tb ? [[-20, -10], [-120, -150]] : [[-30, 30], [30, -30]], 154, 0.6, { c: NAVY });
  if (t > tk - 0.1 && t < tb) { scissors(ctx, bx, 760, 0.6, Math.abs(Math.sin(t * 10)) * 0.4, 510); H.hit('click', tk + 0.2, 0.4); }
  checkMark(ctx, 540, 620, clamp((t - tb) / 0.3), 2.5, 155);
  w(ctx, 'SAHI RAASTA', 540, 330, S(5), t, { size: 110, c: GRN });
}
function s6(ctx, t) { // Par usne ulta kiya. Ghaate waale saude par, aur bada daanv laga diya.
  const tu = at(6, 'ulta'), tb = at(6, 'bada');
  box(ctx, 120, 1180, 840, 40, { fill: '#2f6b3f', c: SLATE, lw: 5, seed: 161 }); // table
  const n = Math.round(lerp(2, 14, ramp(t, tu, Math.max(1, tb - tu + 1))));
  for (let c = 0; c < 3; c++) chips(ctx, 520 + c * 130, 1170, Math.max(0, n - c * 4), RED, 162 + c * 20);
  man(ctx, t, 260, 1440, 'angry', [[-20, -10], [90 + wob(t, 10, 20), 60]], 165, 0.65, { c: NAVY, lean: 10 });
  if (t > tb) { stamp(ctx, 'DOUBLE!', 760, 700, tb, t, { size: 100, c: RED, rot: 0.1 }); marks(ctx, 330, 1180, 1.4, 166); }
  w(ctx, 'USNE ULTA KIYA', 540, 330, S(6), t, { size: 100, c: RED });
}
function s7(ctx, t) { // Bazaar girta raha. February tak nuksaan, £827 million.
  const tf = at(7, 'february'), tm = at(7, '827');
  nikkei(ctx, 12, lerp(7 / 12, 1, ramp(t, S(7), Math.max(1.2, tf - S(7)))), RED);
  const v = Math.round(lerp(50, 827, ramp(t, tf, Math.max(0.8, tm - tf + 0.4))));
  box(ctx, 250, 1290, 580, 150, { fill: '#fff', c: RED, lw: 7, seed: 171 }); text(ctx, `£${v} MILLION`, 540, 1392, { size: 74, c: RED });
  if (t > tm) H.hit('drop', tm, 0.5, 'loss');
  man(ctx, t, 900, 1500, 'cry', [[-40, -30], [40, 30]], 172, 0.45, { c: NAVY }); sweat(ctx, 930, 1290, 1, t);
  w(ctx, 'NUKSAAN BADHTA GAYA', 540, 330, S(7), t, { size: 86, c: RED });
}
function s8(ctx, t) { // 26 February ko Barings doob gaya. Aur baad mein use khareeda gaya, sirf £1 mein.
  const td = at(8, 'doob'), tk = at(8, 'khareeda'), t1 = at(8, '£1');
  if (t < tk - 0.1) { P.pill(ctx, '26 FEB 1995', 540, 560, RED, pop(t, S(8) + 0.1, 0.3), 54); bank(ctx, t, 540, 1260, 0.9, ramp(t, td, 1.6) * 0.9); water(ctx, t, 1260, 1); H.hit('drop', td, 0.5, 'sink');
    if (t > td + 1.2) { const by = 1250 + wob(t, 2.5, 10); box(ctx, 360, by - 50, 360, 90, { fill: '#e8dcc0', c: SLATE, lw: 5, seed: 185 }); text(ctx, 'BARINGS', 540, by + 18, { size: 50, c: NAVY, rot: wob(t, 2, 0.05) }); } }
  else { const k = ramp(t, tk, 0.8); man(ctx, t, 300, 1460, 'smug', [[-20, -10], [100, 70]], 181, 0.6, { c: BLUE });
    ctx.save(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(lerp(380, 700, k), 1200, 90, 0, 7); ctx.fill(); ctx.restore(); strokePath(ctx, R.circlePts(lerp(380, 700, k), 1200, 90, 90, 40), { w: 6, c: SLATE, seed: 182, close: true });
    text(ctx, '£1', lerp(380, 700, k), 1232, { size: 90, c: SLATE }); label(ctx, 'ING, MARCH 1995', 700, 1380, DIM, { size: 40, alpha: ramp(t, tk + 0.5, 0.3) });
    bank(ctx, t, 820, 1000, 0.35, 0); stamp(ctx, 'SIRF £1', 540, 560, t1, t, { size: 130, c: RED }); }
  w(ctx, 'BARINGS DOOB GAYA', 540, 330, S(8), t, { size: 96, c: NAVY });
}
function s9(ctx, t) { // Yahi galti chhote trader bhi karte hain. Girte share mein, averaging.
  const tg = at(9, 'girte'), ta = at(9, 'averaging');
  monitor(ctx, 620, 880, 700, 520, 191, (px, py, pw, ph) => { const pts = [[0, 0.2], [0.2, 0.35], [0.35, 0.3], [0.5, 0.55], [0.65, 0.5], [0.8, 0.75], [1, 0.85]];
    const k = ramp(t, S(9) + 0.2, Math.max(1.2, ta - S(9) - 0.2)); strokePath(ctx, pts.map(([a, b]) => [px + 20 + a * (pw - 40) * k, py + 30 + b * (ph - 60)]).slice(0, 7), { w: 8, c: RED, seed: 192, prog: k });
    [[0.35, 0.3], [0.65, 0.5], [1, 0.85]].forEach(([a, b], i) => P.slip(ctx, 'BUY', px + 20 + a * (pw - 40), py + 30 + b * (ph - 60) - 60, GRN, pop(t, ta - 0.6 + i * 0.3, 0.25) * 0.7, 193 + i)); });
  man(ctx, t, 180, 1460, 'worried', [[-20, -10], [110, 60 + wob(t, 10, 15)]], 196, 0.6, { lean: 8 });
  if (t > ta) P.pill(ctx, 'AVERAGING', 620, 1300, RED, pop(t, ta, 0.3), 56);
  w(ctx, 'YAHI GALTI', 540, 330, S(9), t, { size: 110, c: RED });
}
function s10(ctx, t) { // Yaad rakho. Pehla nuksaan, sabse sasta nuksaan hota hai.
  const tp = at(10, 'pehla'), ts = at(10, 'sasta');
  H.hit('drop', S(10) + 0.02, 0.5, 'turn', { cut: 0.7 });
  [['₹500', 260, 0.7], ['₹5,000', 540, 1], ['₹50,000', 820, 1.3]].forEach(([s, x, sc], i) => { const k = pop(t, tp + i * 0.25, 0.3); scaleIn(ctx, k, x, 900, () => {
    fillPoly(ctx, [[-110 * sc, -60 * sc], [90 * sc, -60 * sc], [130 * sc, 0], [90 * sc, 60 * sc], [-110 * sc, 60 * sc]], i ? '#f6c9c2' : '#c9ecd6', 201 + i, 0.3); text(ctx, s, -10 * sc, 18 * sc, { size: 48 * sc, c: i ? RED : GRN }); }); });
  if (t > ts) { checkMark(ctx, 260, 1060, clamp((t - ts) / 0.3), 2.2, 205); label(ctx, 'PEHLA LOSS', 260, 1160, GRN, { size: 38 }); }
  man(ctx, t, 540, 1470, 'neutral', [[-20, -10], [-100, -140]], 206, 0.55);
  w(ctx, 'YAAD RAKHO', 540, 330, S(10), t, { size: 100, c: NAVY });
}
function s11(ctx, t) { // Aap loss waala trade kab kaatte ho? Comment karo.
  w(ctx, 'LOSS KAB KAATTE HO?', 540, 330, S(11), t, { size: 86, c: NAVY });
  scissors(ctx, 330, 760, 1.1, Math.abs(Math.sin(t * 5)) * 0.45, 520); P.slip(ctx, 'LOSS', 700, 740, RED, pop(t, S(11) + 0.2, 0.3), 211);
  cta(ctx, t, at(11, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]);
