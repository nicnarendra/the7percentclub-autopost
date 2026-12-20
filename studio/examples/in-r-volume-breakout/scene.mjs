// 7% Club week Short (29 Dec): volume confirms a breakout. "Fake breakout" Shorts are among the most viewed in Hindi trading;
// own script, own drawings. Volume bars sit under every chart; the 20-day average is a real mean of the drawn bars.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Volume and breakouts: education only. Charts are illustrations.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
// base: a range under 104 resistance for 20 bars, then breakout bar 20
const base = (seed, vbo, after) => { const cl = [], vol = []; for (let i = 0; i < 20; i++) { cl.push(101.4 + Math.sin(i * 0.8 + seed) * 1.6 + (rnd(seed + i) - 0.5) * 0.8); vol.push(0.32 + rnd(seed * 3 + i) * 0.22); }
  cl.push(105.4); vol.push(vbo); after.forEach(([c, v]) => { cl.push(c); vol.push(v); }); return C.mk(cl, seed, { open: 101, wick: 0.3, vol }); };
const WEAK = base(3, 0.28, [[103.2, 0.3], [101.8, 0.35]]), STRONG = base(7, 1.0, [[107.2, 0.7], [109.4, 0.6]]);
const RES = 104;
function chart(ctx, cs, x0, x1, n, o = {}) { const B = { x0, x1, top: o.top ?? 520, bot: o.bot ?? 1000, min: 97.5, max: 111 }, V = { top: (o.bot ?? 1000) + 40, bot: (o.bot ?? 1000) + 300 }, N = cs.length + 1;
  C.draw(ctx, cs, B, { n, N, bodyW: 0.62, wickW: 4, vol: V, volHi: o.volHi, dim: o.dim }); strokePath(ctx, [[x0, V.bot], [x1, V.bot]], { w: 3, c: DIM, seed: 3 });
  if (o.res !== false) C.level(ctx, C.Y(RES, B), x0, x1, { c: SLATE, w: 5 }); return { B, V, N, x: i => C.X(i, B, N), vy: v => V.bot - v * (V.bot - V.top) }; }
const avg20 = cs => cs.slice(0, 20).reduce((a, d) => a + d.v, 0) / 20;

function s0(ctx, t) { // Breakout hua, aapne khareeda, aur agle hi din bhaav wapas neeche? Aapne ek cheez nahi dekhi. Volume.
  const tb = at(0, 'breakout'), tk = at(0, 'khareeda'), tn = at(0, 'neeche'), tv = at(0, 'volume');
  const o = chart(ctx, WEAK, 80, 1000, clamp((t - S(0)) / 0.6) * 20 + clamp((t - tb) / 0.6) + clamp((t - tn + 0.4) / 0.8) * 2, { res: true, volHi: i => t > tv && i === 20 });
  if (t > tk) P.slip(ctx, 'BUY', o.x(20) - 140, 470, GRN, pop(t, tk, 0.3), 11, -0.08);
  man(ctx, t, 140, 1480, t > tn ? 'shock' : t > tk ? 'grin' : 'neutral', t > tn ? [[-90, -150], [90, -150]] : [[60, -100], [-20, 10]], 12, 0.5);
  stamp(ctx, 'VOLUME', 540, 340, tv, t, { size: 140, c: YEL, why: 'turn' });
  if (t > tv) { ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(o.x(20), o.vy(0.15), 60 * ramp(t, tv, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
function s1(ctx, t) { // Volume yaani, us candle mein kitne share khareede beche gaye. Chart ke neeche ye chhoti chhoti dandiyaan.
  const o = chart(ctx, STRONG, 80, 1000, 21, { volHi: i => i === 14 });
  const tk = at(1, 'kitne'); if (t > tk) { const k = clamp((t - tk) / 1.2); P.pill(ctx, (Math.round(k * 48200)).toLocaleString('en-IN') + ' SHARE', o.x(14), 430, SLATE, 1, 40);
    P.arrow(ctx, o.x(14), 470, o.x(14), o.vy(STRONG[14].v) - 12, SLATE, ramp(t, tk, 0.5), 5, 21); }
  const td = at(1, 'dandiyaan'); if (t > td - 0.1) { label(ctx, 'DANDIYAAN', 540, 1390, YEL, { size: 64, alpha: ramp(t, td, 0.3) }); P.band(ctx, 80, 1000, o.V.top, o.V.bot, YEL, 0.18, ramp(t, td, 0.5)); }
}
function s2(ctx, t) { // Bhaav batata hai, kya hua. Volume batata hai, kitne logon ne us par bharosa kiya.
  const tb = S(2), tv = at(2, 'volume'), tl = at(2, 'logon');
  scaleIn(ctx, pop(t, tb + 0.1, 0.35), 280, 720, () => { box(ctx, -170, -230, 340, 460, { fill: '#ffffff', c: '#c9d2dc', lw: 5, seed: 31 }); C.draw(ctx, [{ o: 100, c: 108, h: 109, l: 99 }], { x0: -100, x1: 100, top: -190, bot: 150, min: 98, max: 110 }, { N: 1, bodyW: 0.4, wickW: 8 }); text(ctx, 'BHAAV', 0, 205, { size: 46, c: NAVY }); });
  label(ctx, 'KYA HUA', 280, 1050, GRN, { size: 56, alpha: ramp(t, at(2, 'kya'), 0.3) });
  scaleIn(ctx, pop(t, tv, 0.35), 800, 720, () => { box(ctx, -170, -230, 340, 460, { fill: '#ffffff', c: '#c9d2dc', lw: 5, seed: 32 }); [0.3, 0.5, 0.4, 0.9].forEach((v, i) => box(ctx, -110 + i * 60, 150 - v * 300, 44, v * 300, { fill: i === 3 ? YEL : '#cfd8e2', c: SLATE, lw: 3, seed: 33 + i })); text(ctx, 'VOLUME', 0, 205, { size: 46, c: NAVY }); });
  if (t > tl - 0.1) { label(ctx, 'KITNE LOG', 800, 1050, YEL, { size: 56, alpha: ramp(t, tl, 0.3) }); const n = Math.floor(clamp((t - tl) / 1.0) * 7); P.crowd(ctx, t, 560, 1460, n, 80, 0.38, GRN, 'grin', 0, 34); }
}
function s3(ctx, t) { // Ab do breakout dekho. Dono mein bhaav rukaavat ke upar nikla.
  w(ctx, 'DO BREAKOUT', 540, 330, S(3), t, { size: 100, c: NAVY });
  const tn = at(3, 'nikla'); const n = 20 + clamp((t - tn + 0.3) / 0.5);
  chart(ctx, WEAK, 60, 520, n, { top: 560, bot: 1000 }); chart(ctx, STRONG, 560, 1020, n, { top: 560, bot: 1000 });
  label(ctx, '1', 100, 600, SLATE, { size: 60 }); label(ctx, '2', 600, 600, SLATE, { size: 60 });
  if (t > at(3, 'rukaavat')) label(ctx, 'RUKAAVAT', 540, 1380, SLATE, { size: 50, alpha: ramp(t, at(3, 'rukaavat'), 0.3) });
}
function s4(ctx, t) { // Pehle mein, volume ki dandi chhoti. Matlab, bahut kam log khareed rahe the. Aise breakout aksar fail hote hain.
  const td = at(4, 'chhoti'), tf = at(4, 'fail');
  const o = chart(ctx, WEAK, 60, 520, 21 + clamp((t - tf + 0.5) / 0.8) * 2, { top: 560, bot: 1000, volHi: i => t > td && i === 20 }); chart(ctx, STRONG, 560, 1020, 21, { top: 560, bot: 1000, dim: () => true });
  if (t > td) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(o.x(20), o.vy(0.14), 44 * ramp(t, td, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); label(ctx, 'CHHOTI', 290, 1360, RED, { size: 48 }); }
  if (t > at(4, 'kam')) P.crowd(ctx, t, 200, 1480, 2, 90, 0.4, GRN, 'worried', 0, 41);
  stamp(ctx, 'FAIL', 290, 420, tf, t, { size: 120, c: RED, rot: -0.06, sfx: 'error', gain: 0.45, why: 'turn' });
}
function s5(ctx, t) { // Doosre mein, volume pichhle kai dinon se kahin zyaada. Yaani bade khareedaar andar aaye hain.
  const tz = at(5, 'zyaada'), tb = at(5, 'bade');
  chart(ctx, WEAK, 60, 520, 23, { top: 560, bot: 1000, dim: () => true }); const o = chart(ctx, STRONG, 560, 1020, 21 + clamp((t - tb) / 0.8) * 2, { top: 560, bot: 1000, volHi: i => t > tz && i === 20 });
  if (t > tz) { ctx.save(); ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(o.x(20), o.vy(0.6), 70 * ramp(t, tz, 0.3), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); label(ctx, 'BHAARI', 790, 1360, GRN, { size: 48 }); }
  if (t > tb - 0.1) { P.whale(ctx, t, 880, 1500, 0.55, 'grin', [[-80, -120], [80, -120]], 51, ramp(t, tb, 0.4)); stamp(ctx, 'BADE KHAREEDAAR', 540, 420, tb, t, { size: 80, c: GRN, sfx: 'coin', gain: 0.4 }); }
}
function s6(ctx, t) { // Aasaan niyam. Breakout waale din ka volume, pichhle 20 din ke ausat se saaf zyaada hona chahiye.
  w(ctx, 'AASAAN NIYAM', 540, 330, S(6), t, { size: 96, c: NAVY });
  const o = chart(ctx, STRONG, 80, 1000, 21, { volHi: i => i === 20 }); const av = avg20(STRONG), ta = at(6, 'ausat'), tz = at(6, 'zyaada');
  if (t > ta - 0.3) { C.level(ctx, o.vy(av), 80, o.x(19.5), { c: BLUE, w: 6, prog: ramp(t, ta - 0.3, 0.6) }); P.pill(ctx, '20 DIN AUSAT', 300, o.vy(av) - 120, BLUE, pop(t, ta, 0.3), 36); }
  if (t > tz) { P.arrow(ctx, o.x(20) + 90, o.vy(av), o.x(20) + 90, o.vy(STRONG[20].v), GRN, ramp(t, tz, 0.4), 7, 61); checkMark(ctx, o.x(20) - 20, o.vy(STRONG[20].v) - 60, clamp((t - tz - 0.3) / 0.3), 1.5, 62); H.hit('pop', tz + 0.05, 0.3); }
}
function s7(ctx, t) { // Aur ek baat. Girte bhaav mein volume ghate, to wo bas aaraam hai, giraavat nahi.
  const cs = [...STRONG, ...C.mk([108.6, 108, 107.3, 107.9], 71, { open: 109.4, wick: 0.3, vol: [0.4, 0.3, 0.2, 0.15] })];
  const tg = at(7, 'ghate'); chart(ctx, cs, 80, 1000, 23 + clamp((t - S(7) - 0.2) / Math.max(0.8, tg - S(7))) * 4, { res: false, volHi: i => t > tg && i > 22 });
  if (t > tg) P.arrow(ctx, 760, 1160, 960, 1260, BLUE, ramp(t, tg, 0.4), 7, 71);
  const ta = at(7, 'aaraam'); P.pill(ctx, 'AARAAM', 540, 400, BLUE, pop(t, ta, 0.35), 64); if (t > ta) man(ctx, t, 140, 1480, 'happy', [[-60, -160], [60, -160]], 72, 0.5);
  if (t > at(7, 'giraavat')) { label(ctx, 'GIRAAVAT NAHI', 540, 480, DIM, { size: 40 }); }
}
function s8(ctx, t) { // Par achaanak bhaari volume ke saath badi laal candle, ye chetaavani hai.
  const cs = [...STRONG, { o: 109.4, c: 102.6, h: 109.8, l: 102.2, v: 1.05 }]; const tl = at(8, 'laal'), tc = at(8, 'chetaavani');
  chart(ctx, cs, 80, 1000, 23 + clamp((t - tl + 0.3) / 0.7), { res: false, volHi: i => i === 23 && t > tl });
  if (t > tc - 0.1) { scaleIn(ctx, pop(t, tc, 0.35), 270, 600, () => { fillPoly(ctx, [[0, -110], [120, 100], [-120, 100]], YEL, 81, 0.2); text(ctx, '!', 0, 80, { size: 140, c: CH }); }); }
  stamp(ctx, 'CHETAAVANI', 540, 340, tc, t, { size: 110, c: RED, why: 'turn' });
}
function s9(ctx, t) { // Yaad rakho. Bina volume ka breakout, bina petrol ki gaadi hai.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.7 }); w(ctx, 'YAAD RAKHO', 540, 330, S(9), t, { size: 96, c: NAVY });
  // a car that sputters, with the fuel gauge on E
  const tp = at(9, 'petrol'), shake = t > tp ? Math.sin(t * 40) * 3 : 0; ctx.save(); ctx.translate(540 + shake, 900);
  fillPoly(ctx, [[-300, 40], [-280, -40], [-160, -60], [-100, -140], [100, -140], [170, -60], [300, -40], [310, 40]], '#e9eef3', 91, 0.4);
  strokePath(ctx, [[-300, 40], [-280, -40], [-160, -60], [-100, -140], [100, -140], [170, -60], [300, -40], [310, 40]], { w: 7, c: SLATE, seed: 92, close: true });
  for (const x of [-180, 180]) { ctx.fillStyle = CH; ctx.beginPath(); ctx.arc(x, 50, 58, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#cfd8e2'; ctx.beginPath(); ctx.arc(x, 50, 24, 0, Math.PI * 2); ctx.fill(); }
  text(ctx, 'BREAKOUT', 0, -10, { size: 50, c: NAVY }); ctx.restore();
  // gauge
  const g = 0.5 - 0.5 * ramp(t, tp - 0.3, 0.6); ctx.save(); ctx.translate(540, 1300); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 130, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = SLATE; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 130, Math.PI, 0); ctx.closePath(); ctx.stroke(); text(ctx, 'E', -100, -20, { size: 40, c: RED }); text(ctx, 'F', 100, -20, { size: 40, c: GRN });
  const a = Math.PI + g * Math.PI; strokePath(ctx, [[0, 0], [Math.cos(a) * 110, Math.sin(a) * 110]], { w: 8, c: RED, seed: 94 }); ctx.restore();
  label(ctx, 'VOLUME = PETROL', 540, 1420, YEL, { size: 52, alpha: ramp(t, tp, 0.3) });
}
function s10(ctx, t) { // Aap breakout se pehle volume dekhte ho? Comment karo.
  w(ctx, 'VOLUME DEKHTE HO?', 540, 330, S(10), t, { size: 84, c: NAVY });
  P.pill(ctx, 'HAAN', 330, 650, GRN, pop(t, S(10) + 0.3, 0.3), 60); P.pill(ctx, 'AB SE', 750, 650, BLUE, pop(t, S(10) + 0.45, 0.3), 60);
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
