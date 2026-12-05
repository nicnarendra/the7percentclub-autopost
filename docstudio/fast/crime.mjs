// TRUE CRIME sample on the fast renderer: same look as the Remotion version.
// node fast/crime.mjs            -> fast/out/crime_video.mp4 (silent; mix adds audio)
// node fast/crime.mjs --stills 3 9 20
import fs from 'fs';
import {W, H, FPS, timer, img, kenBurns, text, rise, stamp, counter, fmt, captions, makeFinish, render, clamp01, lerp, easeOut, ramp} from './kit.mjs';

const R = new URL('..', import.meta.url).pathname;
const timing = JSON.parse(fs.readFileSync(R + 'src/timing-crime.json'));
const T = timer(timing); const {L, E, W: Wd} = T;
const DUR = T.end + 3.5;
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a';
const A = (f) => img(R + 'fast/assets/crime/' + f);
const im = {
  ticket: await A('ticket.jpg'), sketchA: await A('sketchA.jpg'), crew: await A('crew.jpg'), plane: await A('plane.jpg'),
  poster: await A('poster.jpg'), river: await A('river.jpg'), money: await A('money.jpg'), sketchB: await A('sketchB.jpg'),
};

// Evidence card: photo on paper with tape and a typewritten tag; rises in, slow scale.
function evidence(ctx, lt, image, w, tag, {rot = -2, x = 0, y = 0} = {}) {
  const h = (image.height / image.width) * w;
  const pad = 18, cw = w + pad * 2, ch = h + pad + 70;
  const dy = 60 * (1 - easeOut(clamp01(lt / 0.5)));
  const sc = lerp(1, 1.05, clamp01(lt / 6));
  ctx.save();
  ctx.translate(W / 2 + x, H * 0.47 + y + dy); ctx.rotate((rot * Math.PI) / 180); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  ctx.fillStyle = '#efe9dc'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
  ctx.shadowColor = 'transparent';
  ctx.drawImage(image, -cw / 2 + pad, -ch / 2 + pad, w, h);
  ctx.font = '400 26px "Courier Prime"'; ctx.fillStyle = '#2b2722'; ctx.letterSpacing = '1px'; ctx.textAlign = 'left';
  ctx.fillText(tag, -cw / 2 + 22, ch / 2 - 22);
  ctx.save(); ctx.translate(cw * -0.05, -ch / 2); ctx.rotate(-0.07); ctx.fillStyle = 'rgba(230,220,190,0.75)'; ctx.fillRect(0, -17, 120, 34); ctx.restore();
  ctx.restore();
}

const big = (ctx, s, x, y, size, color = TXT, alpha = 1, track = 4) => text(ctx, s.toUpperCase(), x, y, {size, color, alpha, track});

// Plane over the night sky; figure drops on "jumped".
const stars = [...Array(60)].map((_, i) => [(i * 397) % 1920, (i * 211) % 600]);
function jump(ctx, lt, jumpAt) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(0.7, '#10141d'); g.addColorStop(1, '#191a1c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (const [x, y] of stars) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#07080a'; ctx.beginPath(); ctx.moveTo(0, 980); ctx.quadraticCurveTo(300, 900, 600, 960); ctx.quadraticCurveTo(900, 1000, 1200, 930); ctx.quadraticCurveTo(1560, 900, 1920, 970); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.fill();
  const px = lerp(-200, 2100, lt / 6), jx = lerp(-200, 2100, jumpAt / 6);
  ctx.save(); ctx.translate(px, 300);
  ctx.fillStyle = '#cfcac0'; ctx.beginPath(); ctx.roundRect(-130, -12, 260, 24, 12); ctx.fill();
  const poly = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.fill(); };
  poly([[-20, 0], [40, 0], [-60, 70], [-90, 70]], '#b9b4aa'); poly([[-20, 0], [40, 0], [-60, -50], [-85, -50]], '#9c978d'); poly([[-110, -8], [-130, -8], [-150, -55], [-128, -55]], RED);
  ctx.restore();
  if (lt >= jumpAt) {
    const f = lt - jumpAt; ctx.save(); ctx.translate(jx - 120 + f * 40, 310 + Math.min(f * 260, 520));
    ctx.strokeStyle = TXT; ctx.fillStyle = TXT;
    if (f > 0.8) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -10); ctx.quadraticCurveTo(0, -70, 40, -10); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(0, 30); ctx.moveTo(40, -10); ctx.lineTo(0, 30); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 34, 7, 0, 7); ctx.fill(); ctx.restore();
  }
}

const beats = [
  // 1 ticket + date
  {from: 0, to: L(2), draw: (c, lt) => {
    kenBurns(c, im.ticket, lt / L(2), {from: 1.05, to: 1.25, tx: [-4, 2]});
    let [a, dy] = rise(lt, 0.3); big(c, 'Case file · Norjak', W / 2, 420 + dy, 60, RED, a, 12);
    [a, dy] = rise(lt, 0.6); big(c, 'Nov 24, 1971', W / 2, 590 + dy, 170, TXT, a);
    const s = 'FLIGHT 305 · PORTLAND → SEATTLE'; const n = Math.floor(Math.max(0, lt - 1.4) * 22);
    if (lt > 1.4) text(c, s.slice(0, n), W / 2, 680, {font: 'Courier Prime', weight: 400, size: 36, color: TXT});
  }},
  // 2 Dan Cooper
  {from: L(2) - 0.2, to: L(3), draw: (c, lt) => {
    evidence(c, lt, im.sketchA, 460, 'EXHIBIT A · FBI SKETCH', {rot: -3, x: -430});
    let [a, dy] = rise(lt, 0.2); text(c, 'PAID IN CASH', W - 140, 450 + dy, {size: 70, color: MUT, align: 'right', alpha: a, track: 4});
    [a, dy] = rise(lt, 1.2); text(c, '"DAN COOPER"', W - 140, 600 + dy, {size: 130, color: TXT, align: 'right', alpha: a, track: 4});
  }},
  // 3 crew + BOMB THREAT
  {from: L(3) - 0.2, to: L(4), draw: (c, lt) => {
    evidence(c, lt, im.crew, 1250, 'FLIGHT 305 CREW, NOV 25, 1971', {rot: 1.5, y: -20});
    stamp(c, 'Bomb threat', W / 2, H / 2, lt - (Wd(3, 'bomb') - L(3) + 0.15), {size: 150, rot: -9, color: RED});
  }},
  // 4 demands
  {from: L(4) - 0.2, to: L(5), draw: (c, lt) => {
    const t1 = Wd(4, 'two hundred') - L(4) + 0.2, t2 = Wd(4, 'four parachutes') - L(4) + 0.2;
    if (lt > t1) { const [a] = rise(lt, t1); big(c, '$' + fmt(counter(lt - t1, 200000)), 540, 560, 190, GOLD, a); big(c, 'in $20 bills', 540, 640, 46, MUT, a); }
    if (lt > t2) { const [a] = rise(lt, t2); big(c, String(counter(lt - t2, 4, 0.5)), 1480, 560, 190, TXT, a); big(c, 'parachutes', 1480, 640, 46, MUT, a); }
  }},
  // 5 plane
  {from: L(5) - 0.2, to: L(6), draw: (c, lt) => {
    kenBurns(c, im.plane, lt / (E(5) - L(5) + 0.5), {from: 1.08, to: 1.22, fx: [3, 0], tx: [-3, 0]});
    c.font = '400 28px "Courier Prime"'; const s = 'A NORTHWEST BOEING 727-51, SISTER SHIP OF FLIGHT 305'; const w = c.measureText(s).width;
    c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(90, H - 270, w + 32, 50); text(c, s, 106, H - 235, {font: 'Courier Prime', weight: 400, size: 28, color: TXT, align: 'left'});
  }},
  // 6 jump
  {from: L(6) - 0.2, to: L(7), draw: (c, lt) => {
    const ja = Wd(6, 'jumped') - L(6) + 0.2; jump(c, lt, ja);
    if (lt > ja + 0.1) { const [a, dy] = rise(lt, ja + 0.1); big(c, 'He jumped', W / 2, 600 + dy, 190, TXT, a); }
  }},
  // 7 poster + NEVER FOUND
  {from: L(7) - 0.1, to: L(8), draw: (c, lt) => {
    evidence(c, lt, im.poster, 430, 'FBI BULLETIN', {rot: 2});
    stamp(c, 'Never found', W / 2, H / 2, lt - 0.6, {size: 130, rot: -12, color: RED});
  }},
  // 8a river, 1980
  {from: L(8) - 0.2, to: Wd(8, 'found'), draw: (c, lt) => {
    kenBurns(c, im.river, lt / 4, {from: 1.0, to: 1.15});
    let [a, dy] = rise(lt, 0); big(c, '1980', W / 2, 560 + dy, 170, TXT, a);
    [a, dy] = rise(lt, 0.3); big(c, 'Columbia River · Tena Bar', W / 2, 640 + dy, 52, MUT, a);
  }},
  // 8b money
  {from: Wd(8, 'found') - 0.3, to: L(9), draw: (c, lt) => {
    evidence(c, lt, im.money, 950, 'RANSOM BILLS RECOVERED · FBI', {rot: -1.5, x: -300, y: -40});
    text(c, '$' + fmt(counter(lt, 5800, 1)), W - 150, 560, {size: 140, color: GOLD, align: 'right', track: 4});
    text(c, 'OF THE RANSOM', W - 150, 630, {size: 44, color: MUT, align: 'right', track: 4});
  }},
  // 9 case suspended
  {from: L(9) - 0.2, to: L(10), draw: (c, lt) => {
    evidence(c, lt, im.sketchA, 420, 'UNSUB · NORJAK', {rot: -2});
    stamp(c, 'Case suspended · 2016', W / 2, H / 2, lt - (Wd(9, 'ended') - L(9) + 0.2), {size: 96, rot: -7, color: RED});
  }},
  // 10 who was he
  {from: L(10) - 0.2, to: T.end + 0.3, draw: (c, lt) => {
    kenBurns(c, im.sketchB, lt / (E(10) - L(10) + 1), {from: 1.0, to: 1.25, fit: 'contain', bg: '#0b0b0d'});
    const tw = Wd(10, 'who') - L(10) + 0.2;
    if (lt > tw) {
      c.save(); c.globalAlpha *= clamp01((lt - tw) / 0.4); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); c.restore();
      let [a, dy] = rise(lt, tw); big(c, 'Who was', W / 2, 520 + dy, 150, TXT, a);
      [a, dy] = rise(lt, tw + 0.25); big(c, 'Dan Cooper?', W / 2, 700 + dy, 170, RED, a);
    }
  }},
  // end card
  {from: T.end + 0.2, to: DUR + 1, draw: (c, lt) => {
    let [a, dy] = rise(lt, 0); big(c, 'Cold Case Files', W / 2, 560 + dy, 120, TXT, a, 6);
    [a, dy] = rise(lt, 0.3); text(c, 'Unsolved cases. Real evidence. New file every week.', W / 2, 650 + dy, {size: 44, weight: 500, color: RED, alpha: a});
  }},
];

const finish = await makeFinish(R + 'public/sfx', {grain: 0.09, vignette: 0.6});
const bgGrad = (() => { return null; })();
const background = (c) => {
  const g = c.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.7);
  g.addColorStop(0, '#1d1c1f'); g.addColorStop(1, '#0b0b0d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
};
const overlay = (c, t, n) => {
  text(c, 'CASE 001 · NORJAK', 70, 76, {font: 'Courier Prime', weight: 400, size: 26, color: MUT, align: 'left', track: 3});
  text(c, 'COLD CASE FILES', W - 70, 76, {font: 'Courier Prime', weight: 400, size: 26, color: RED, align: 'right', track: 3});
  captions(c, timing, t);
  finish(c, n);
  // fade in / out of the whole film
  const fa = Math.min(clamp01(t / 0.5), clamp01((DUR - t) / 0.8));
  if (fa < 1) { c.fillStyle = `rgba(0,0,0,${1 - fa})`; c.fillRect(0, 0, W, H); }
};

const args = process.argv.slice(2);
fs.mkdirSync(R + 'fast/out', {recursive: true});
if (args[0] === '--stills') await render({beats, duration: DUR, out: R + 'fast/out/crime', background, overlay, stills: args.slice(1).map(Number)});
else { await render({beats, duration: DUR, out: R + 'fast/out/crime_video.mp4', background, overlay}); console.log('duration', DUR.toFixed(2)); }
