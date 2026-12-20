// 7% Club remake test (not queued): real-trader story, modelled on the format of the viral Bizopsy Short
// "Ek Aam Ladke Ne Wall Street Ko Hila Diya" (3.88M views); own lines, own drawings, real OpenStreetMap map of London.
// Facts: Navinder Singh Sarao traded US futures from his parents' home in Hounslow, west London, and used spoofing
// (large sell orders cancelled before they could fill). US authorities said his orders contributed to the 6 May 2010 flash crash.
// Arrested in London in 2015; pleaded guilty in 2016 to wire fraud and spoofing; in Jan 2020 sentenced to one year home confinement.
import fs from 'fs';
import { createRequire } from 'module';
import { lesson, COL } from '../../lib/lesson.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Sources: US DOJ and court reports, ITV News (29 Jan 2020). Map (c) OpenStreetMap contributors.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, ss, lerp, clamp, box, fillPoly, checkMark, crossMark, doc, mini, fig, marks, sweat, bubble } = R;
const { w, stamp, scaleIn, man, label, monitor, cta } = H;
const require = createRequire(new URL('../../package.json', import.meta.url));
const { loadImage } = require('@napi-rs/canvas');
const here = new URL('./', import.meta.url).pathname;
let MAP = null, MJ = null;
if (fs.existsSync(here + 'map.png')) { MAP = await loadImage(fs.readFileSync(here + 'map.png')); MJ = JSON.parse(fs.readFileSync(here + 'map.json')); }

const wob = (t, f = 6, a = 1) => Math.sin(t * f) * a;
// the boy at his desk in his room; x,y = floor point
function room(ctx, t, o = {}) {
  box(ctx, 90, 470, 900, 900, { fill: '#fbf3e4', c: SLATE, lw: 6, seed: 301 });                   // room
  box(ctx, 140, 540, 220, 260, { fill: '#cfe4f5', c: SLATE, lw: 5, seed: 302 });                   // window
  strokePath(ctx, [[250, 540], [250, 800]], { w: 4, c: SLATE, seed: 303 }); strokePath(ctx, [[140, 670], [360, 670]], { w: 4, c: SLATE, seed: 304 });
  box(ctx, 420, 1040, 520, 30, { fill: '#b98552', c: SLATE, lw: 5, seed: 305 });                   // desk
  strokePath(ctx, [[450, 1070], [450, 1300]], { w: 8, c: SLATE, seed: 306 }); strokePath(ctx, [[910, 1070], [910, 1300]], { w: 8, c: SLATE, seed: 307 });
  monitor(ctx, 690, 880, 380, 260, 308, o.screen);
  man(ctx, t, 360, 1300, o.mood || 'neutral', o.arms || [[160, -40 + wob(t, 14, 8)], [170, -30 - wob(t, 14, 8)]], 311, 0.85, { lean: 8 });
}
// order book: price ladder with a sell wall; wall = 0..1 size, gone = 0..1 vanish
function book(ctx, x, y, t, wall, gone, seed = 400) {
  box(ctx, x - 300, y - 360, 600, 720, { fill: '#ffffff', c: SLATE, lw: 6, seed });
  text(ctx, 'ORDER BOOK', x, y - 300, { size: 46, c: NAVY });
  text(ctx, 'SELL', x - 150, y - 240, { size: 36, c: RED }); text(ctx, 'BHAAV', x + 120, y - 240, { size: 36, c: DIM });
  for (let k = 0; k < 8; k++) { const yy = y - 190 + k * 66, sell = k < 4; const base = [60, 90, 50, 70, 80, 55, 95, 65][k];
    let wd = base; if (k === 1) wd = base + wall * (1 - gone) * 168;
    ctx.save(); ctx.fillStyle = sell ? (k === 1 && wall > 0.05 ? '#d93b2b' : '#f2b8b1') : '#a9dcc0'; ctx.fillRect(x - 40 - wd, yy - 22, wd, 44); ctx.restore();
    if (k === 1 && wall > 0.7 && gone < 0.2) text(ctx, 'BADI DEEWAAR', x - 40 - wd / 2, yy + 11, { size: 30, c: '#ffffff' });
    text(ctx, (100.5 - k * 0.25).toFixed(2), x + 120, yy + 14, { size: 32, c: SLATE, weight: 'normal' }); }
  strokePath(ctx, [[x - 280, y + 66], [x + 280, y + 66]], { w: 4, c: DIM, seed: seed + 1 });
}

let PIN = [540, 900];
function s0(ctx, t) { // London ke ek aam ladke ne, apne ghar ke kamre se, Wall Street ko hila diya.
  const tw = at(0, 'wall');
  if (t < tw - 0.1) {
    if (MAP) { ctx.save(); ctx.beginPath(); ctx.rect(60, 420, 960, 960); ctx.clip(); const z = lerp(1.0, 1.35, ss(clamp((t - S(0)) / 2.5)));
      const [px, py] = MJ.pin, sc = z * 960 / 1024, ox = clamp(540 - px * sc, 1020 - 1024 * sc, 60), oy = clamp(900 - py * sc, 1380 - 1024 * sc, 420); PIN = [ox + px * sc, oy + py * sc];
      ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.drawImage(MAP, 0, 0); ctx.restore();
      box(ctx, 60, 420, 960, 960, { c: SLATE, lw: 6, seed: 201 }); text(ctx, MJ.credit, 1000, 1360, { size: 22, c: SLATE, align: 'right', weight: 'normal' }); }
    else { box(ctx, 60, 420, 960, 960, { fill: '#e8efe2', c: SLATE, lw: 6, seed: 201 }); strokePath(ctx, [[60, 980], [300, 930], [540, 960], [760, 900], [1020, 940]], { w: 26, c: '#9cc3e6', seed: 202 }); }
    // pin on Hounslow (map centre)
    H.hit('pop', S(0) + 0.34, 0.3); const k = pop(t, S(0) + 0.3, 0.4); scaleIn(ctx, k, PIN[0], PIN[1], () => { fillPoly(ctx, [[0, 0], [-36, -70], [0, -100], [36, -70]], RED, 203, 0.2); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -66, 14, 0, 7); ctx.fill(); });
    label(ctx, 'HOUNSLOW, LONDON', clamp(PIN[0], 280, 800), PIN[1] + 100, NAVY, { size: 50, alpha: ramp(t, S(0) + 0.5, 0.3) });
    w(ctx, 'EK AAM LADKA', 540, 320, S(0), t, { size: 90, c: NAVY, dur: 0.45 });
    if (t > at(0, 'kamre')) { scaleIn(ctx, pop(t, at(0, 'kamre'), 0.35), 820, 640, () => { box(ctx, -110, -60, 220, 160, { fill: '#fbf3e4', c: SLATE, lw: 5, seed: 204 });
      fillPoly(ctx, [[-130, -60], [0, -150], [130, -60]], '#b5543c', 205, 0.3); box(ctx, -30, 30, 60, 70, { fill: '#7a5230', c: SLATE, lw: 4, seed: 206 }); }); }
  } else { // Wall Street shakes
    const sh = t < tw + 1.6 ? wob(t, 40, 14) : 0;
    ctx.save(); ctx.translate(sh, 0);
    box(ctx, 200, 640, 680, 120, { fill: '#e9e4d8', c: SLATE, lw: 6, seed: 211 });
    for (let k = 0; k < 6; k++) box(ctx, 240 + k * 112, 760, 56, 480, { fill: '#f4f0e6', c: SLATE, lw: 5, seed: 212 + k });
    box(ctx, 180, 1240, 720, 60, { fill: '#e9e4d8', c: SLATE, lw: 6, seed: 220 }); fillPoly(ctx, [[180, 640], [540, 500], [900, 640]], '#e9e4d8', 221, 0.3);
    strokePath(ctx, [[180, 640], [540, 500], [900, 640]], { w: 6, c: SLATE, seed: 222 });
    text(ctx, 'WALL ST', 540, 722, { size: 64, c: NAVY }); ctx.restore();
    stamp(ctx, 'HILA DIYA!', 540, 360, tw + 0.3, t, { size: 120, c: RED, rot: -0.05 });
    for (let k = 0; k < 4; k++) mini(ctx, 220 + k * 210, 1470, 0.5, CH, 'shock', 230 + k, t);
  }
}
function s1(ctx, t) { // Naam, Navinder Singh Sarao. Mummy papa ka ghar, ek computer, aur American futures ki trading.
  const tc = at(1, 'computer'), tf = at(1, 'futures');
  room(ctx, t, { mood: 'neutral', screen: (px, py, pw, ph) => { if (t < tc) return; const pts = []; for (let k = 0; k <= 30; k++) pts.push([px + 10 + k * (pw - 20) / 30, py + ph / 2 + Math.sin(k * 0.7 + t * 2) * 30 - k * 1.5]);
    strokePath(ctx, pts, { w: 5, c: GRN, seed: 321, prog: ramp(t, tc, 0.6) }); if (t > tf) text(ctx, 'US FUTURES', px + pw / 2, py + 50, { size: 34, c: NAVY }); } });
  H.hit('pop', S(1) + 0.05, 0.3); scaleIn(ctx, pop(t, S(1), 0.4), 540, 330, () => { box(ctx, -400, -70, 800, 140, { fill: NAVY, c: NAVY, lw: 4, seed: 331 }); text(ctx, 'NAVINDER SINGH SARAO', 0, 22, { size: 58, c: '#ffffff' }); });
  if (t > at(1, 'mummy')) { label(ctx, 'MUMMY PAPA KA GHAR', 540, 1440, SLATE, { size: 48, alpha: ramp(t, at(1, 'mummy'), 0.3) }); }
}
function s2(ctx, t) { // Uska tareeka tha, nakli order. Bechne ke bahut bade order daalo, aur bharne se pehle hi cancel kar do.
  const tb = at(2, 'bechne'), tc = at(2, 'cancel');
  w(ctx, 'NAKLI ORDER', 540, 320, at(2, 'nakli'), t, { size: 96, c: RED, dur: 0.4 });
  book(ctx, 400, 900, t, ss(clamp((t - tb) / 0.8)), ss(clamp((t - tc - 0.2) / 0.4)));
  man(ctx, t, 860, 1350, t > tc ? 'smug' : 'neutral', t > tc ? [[-150, -60], [40, 10]] : [[-130, -120], [40, 10]], 341, 0.7);
  if (t > tc) { crossMark(ctx, 250, 760, clamp((t - tc) / 0.3), 1.4, 342); stamp(ctx, 'CANCEL', 400, 1420, tc, t, { size: 100, c: SLATE, rot: -0.06, sfx: 'error', gain: 0.35 }); }
}
function s3(ctx, t) { // Baaki trader ye deewaar dekhkar dar jaate, aur bechne lagte. Bhaav girta, to woh saste mein khareed leta.
  const td = at(3, 'dar'), tb = at(3, 'bechne'), tg = at(3, 'bhaav'), tk = at(3, 'khareed');
  // the wall at the top
  box(ctx, 140, 430, 800, 120, { fill: '#d93b2b', c: RED, lw: 5, seed: 351 }); text(ctx, 'SELL SELL SELL', 540, 510, { size: 60, c: '#ffffff' });
  for (let k = 0; k < 5; k++) { const x = 160 + k * 190, scared = t > td, run = t > tb ? (t - tb) * 60 : 0;
    fig(ctx, { x: x - (scared ? run * 0.2 : 0), y: 1000, s: 0.55, seed: 360 + k, t, c: CH, mood: scared ? 'shock' : 'neutral', arms: scared ? [[-60, -170], [60, -170]] : [[-20, -10], [20, 10]], lean: scared ? -10 : 0 });
    if (t > tb) { box(ctx, x - 50, 640, 100, 60, { fill: RED, c: RED, lw: 3, seed: 370 + k }); text(ctx, 'SELL', x, 682, { size: 30, c: '#ffffff' }); } }
  if (t > tg - 0.2) { const p = ramp(t, tg, 0.9), pts = [[120, 1120], [300, 1140], [480, 1220], [660, 1330], [840, 1420]];
    strokePath(ctx, pts, { w: 9, c: RED, seed: 381, prog: Math.max(0.02, p) }); label(ctx, 'BHAAV GIRA', 300, 1400, RED, { size: 46, alpha: p }); }
  if (t > tk - 0.2) { man(ctx, t, 900, 1400, 'grin', [[-140, -160], [40, 10]], 391, 0.5, { c: GRN });
    H.hit('coin', tk + 0.04, 0.4); scaleIn(ctx, pop(t, tk, 0.3), 880, 1080, () => { box(ctx, -110, -46, 220, 92, { fill: GRN, c: GRN, lw: 4, seed: 392 }); text(ctx, 'BUY', 0, 18, { size: 54, c: '#ffffff' }); }); }
}
function s4(ctx, t) { // Is chaal ko kehte hain, spoofing.
  stamp(ctx, 'SPOOFING', 540, 760, at(4, 'spoofing'), t, { size: 170, c: RED, rot: -0.04, sfx: 'bell', gain: 0.6, why: 'turn', cut: 0.8 });
  scaleIn(ctx, pop(t, S(4), 0.4), 540, 1120, () => { // a mask = fake
    fillPoly(ctx, [[-200, -60], [200, -60], [180, 40], [60, 70], [0, 30], [-60, 70], [-180, 40]], NAVY, 401, 0.3);
    ctx.fillStyle = '#f4f6f8'; ctx.beginPath(); ctx.ellipse(-90, -5, 50, 28, 0, 0, 7); ctx.ellipse(90, -5, 50, 28, 0, 0, 7); ctx.fill(); });
  label(ctx, 'DIKHAAWE KA ORDER', 540, 1340, SLATE, { size: 56, alpha: ramp(t, S(4) + 0.4, 0.3) });
}
function s5(ctx, t) { // Phir aaya 6 May, 2010. American bazaar, kuch hi minute mein dhadaam ho gaya.
  const td = at(5, 'dhadaam');
  scaleIn(ctx, pop(t, S(5), 0.4), 540, 360, () => { box(ctx, -230, -110, 460, 220, { fill: '#ffffff', c: SLATE, lw: 6, seed: 501 }); box(ctx, -230, -110, 460, 60, { fill: RED, c: RED, lw: 4, seed: 502 });
    text(ctx, '6 MAY', 0, 40, { size: 76, c: NAVY }); text(ctx, '2010', 0, 96, { size: 44, c: SLATE }); });
  box(ctx, 80, 560, 920, 760, { fill: '#ffffff', c: SLATE, lw: 6, seed: 503 });
  const pts = []; for (let k = 0; k <= 40; k++) { const x = 110 + k * 21.5, drop = k > 22 && k < 31 ? (k - 22) * 70 : k >= 31 ? 560 - (k - 31) * 34 : 0; pts.push([x, 700 + Math.sin(k * 1.3) * 18 + drop]); }
  strokePath(ctx, pts, { w: 8, c: t > td - 0.3 ? RED : CH, seed: 504, prog: lerp(0.55, 1, ramp(t, at(5, 'minute') - 0.4, Math.max(0.6, td - at(5, 'minute') + 0.6))) });
  if (t > td) { stamp(ctx, 'DHADAAM!', 600, 1000, td, t, { size: 120, c: RED, rot: 0.05, gain: 0.6, why: 'turn' }); for (let k = 0; k < 4; k++) mini(ctx, 220 + k * 210, 1470, 0.5, CH, k % 2 ? 'cry' : 'shock', 510 + k, t); }
}
function s6(ctx, t) { // Baad mein American jaanch ne kaha, is flash crash mein, uske nakli order ka bhi haath tha.
  const tj = at(6, 'jaanch'), tn = at(6, 'nakli');
  doc(ctx, 200, 480, 680, 860, 601, 'US JAANCH REPORT');
  for (let k = 0; k < 7; k++) strokePath(ctx, [[260, 640 + k * 80], [820 - (k % 3) * 80, 640 + k * 80]], { w: 6, c: '#c9c2a8', seed: 602 + k, prog: ramp(t, tj + k * 0.08, 0.2) });
  if (t > tn - 0.2) { ctx.save(); ctx.globalAlpha = 0.45 * ramp(t, tn, 0.3); ctx.fillStyle = YEL; ctx.fillRect(250, 930, 580, 70); ctx.restore(); text(ctx, 'NAKLI ORDER KA HAATH', 540, 982, { size: 46, c: RED, alpha: ramp(t, tn, 0.3) }); }
  // magnifier
  const mx = lerp(300, 700, ss(clamp((t - S(6)) / 2))); ctx.save(); ctx.strokeStyle = SLATE; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(mx, 900, 110, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 78, 978); ctx.lineTo(mx + 170, 1070); ctx.stroke(); ctx.restore();
  w(ctx, 'FLASH CRASH', 540, 320, at(6, 'flash'), t, { size: 90, c: NAVY, dur: 0.45 });
}
function s7(ctx, t) { // 2015 mein, London mein giraftaari hui. Usne spoofing aur dhokhadhadi ka gunaah maana.
  const tg = at(7, 'giraftaari'), tm = at(7, 'gunaah');
  scaleIn(ctx, pop(t, S(7), 0.35), 540, 330, () => text(ctx, '2015', 0, 30, { size: 120, c: NAVY }));
  if (t < tm) { // police at the door, handcuffs
    box(ctx, 160, 560, 360, 700, { fill: '#7a5230', c: SLATE, lw: 6, seed: 701 }); ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(470, 920, 14, 0, 7); ctx.fill();
    fig(ctx, { x: 720, y: 1300, s: 0.8, seed: 702, t, c: BLUE, mood: 'angry', arms: [[-150, -60], [40, 10]] });
    if (t > tg) { const k = pop(t, tg, 0.35); scaleIn(ctx, k, 540, 1400, () => { ctx.strokeStyle = SLATE; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(-60, 0, 50, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(60, 0, 50, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke(); });
      label(ctx, 'GIRAFTAARI', 540, 520, RED, { size: 64, alpha: ramp(t, tg, 0.3) }); }
  } else { // court: gavel + guilty
    box(ctx, 140, 900, 800, 380, { fill: '#8a5a34', c: SLATE, lw: 6, seed: 711 });
    const sw = Math.max(0, Math.sin((t - tm) * 10)) * 0.6; ctx.save(); ctx.translate(700, 860); ctx.rotate(-0.6 + sw);
    box(ctx, -20, -10, 40, 200, { fill: '#6b4426', c: SLATE, lw: 4, seed: 712 }); box(ctx, -90, -70, 180, 80, { fill: '#6b4426', c: SLATE, lw: 5, seed: 713 }); ctx.restore();
    man(ctx, t, 330, 880, 'sad', [[-30, 40], [30, 40]], 714, 0.6);
    stamp(ctx, 'GUNAAH MAANA', 540, 560, tm, t, { size: 96, c: RED, rot: -0.04, why: 'turn' });
  }
}
function s8(ctx, t) { // Saza mili, ek saal, usi ghar mein nazarbandi.
  const tn = at(8, 'nazarbandi');
  box(ctx, 240, 700, 600, 560, { fill: '#fbf3e4', c: SLATE, lw: 6, seed: 801 }); fillPoly(ctx, [[200, 700], [540, 470], [880, 700]], '#b5543c', 802, 0.3);
  box(ctx, 470, 1080, 140, 180, { fill: '#7a5230', c: SLATE, lw: 5, seed: 803 }); box(ctx, 300, 820, 150, 150, { fill: '#cfe4f5', c: SLATE, lw: 5, seed: 804 });
  fig(ctx, { x: 375, y: 980, s: 0.32, seed: 805, t, c: CH, mood: 'sad', arms: [[-20, -10], [20, 10]] });
  // calendar: 1 SAAL
  scaleIn(ctx, pop(t, at(8, 'saal'), 0.35), 760, 900, () => { box(ctx, -110, -90, 220, 180, { fill: '#ffffff', c: SLATE, lw: 5, seed: 806 }); box(ctx, -110, -90, 220, 50, { fill: RED, c: RED, lw: 4, seed: 807 });
    text(ctx, '1 SAAL', 0, 50, { size: 50, c: NAVY }); });
  stamp(ctx, 'NAZARBANDI', 540, 380, tn, t, { size: 110, c: NAVY, rot: 0.03, gain: 0.4 });
}
function s9(ctx, t) { // Sabak ye hai. Order book mein badi deewaar dikhe, to darkar mat becho. Woh deewaar, gaayab bhi ho sakti hai.
  const td = at(9, 'deewaar'), tm = at(9, 'mat'), tg = at(9, 'gaayab');
  w(ctx, 'SABAK', 540, 320, S(9), t, { size: 100, c: GRN, dur: 0.35 });
  book(ctx, 400, 900, t, ss(clamp((t - td) / 0.6)), ss(clamp((t - tg) / 0.5)), 901);
  if (t > tg) label(ctx, 'GAAYAB!', 200, 760, BLUE, { size: 50, alpha: ramp(t, tg, 0.3) });
  const calm = t > tm; man(ctx, t, 860, 1350, calm ? 'smug' : 'worried', calm ? [[-30, -10], [30, -10]] : [[-140, -120], [40, 10]], 911, 0.7);
  if (calm) { scaleIn(ctx, pop(t, tm, 0.35), 860, 1430, () => { box(ctx, -170, -48, 340, 96, { fill: '#ffffff', c: RED, lw: 5, seed: 912 }); text(ctx, 'MAT BECHO', 0, 18, { size: 48, c: RED }); }); }
}
function s10(ctx, t) { // Kya aapne kabhi order book mein aisi deewaar dekhi hai? Comment karo.
  w(ctx, 'AAPNE DEKHI HAI?', 540, 320, S(10), t, { size: 84, c: NAVY, dur: 0.45 });
  ctx.save(); ctx.translate(-60, -140); ctx.scale(0.8, 0.8); ctx.translate(135, 225); book(ctx, 540, 900, t, 1, 0, 1001); ctx.restore();
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
