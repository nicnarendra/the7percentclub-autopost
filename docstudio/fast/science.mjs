// SCIENCE sample on the fast renderer: blueprint grid, cyan line diagrams, data readouts.
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {W, H, timer, img, kenBurns, text, rise, counter, fmt, stamp, captions, makeFinish, render, clamp01, lerp, easeOut, easeIn} from './kit.mjs';

const R = new URL('..', import.meta.url).pathname;
const timing = JSON.parse(fs.readFileSync(R + 'src/timing-science.json'));
const T = timer(timing); const {L, E, W: Wd} = T;
const DUR = T.end + 3.5;
const CY = '#5ee0ff', TXT = '#e8f4ff', MUT = '#7f9bb8', AMB = '#ffb454';
const A = (f) => img(R + 'fast/assets/science/' + f);
const im = {trees: await A('trees.jpg'), marsh: await A('marsh.jpg')};

const h = (c, s, x, y, size, color = TXT, alpha = 1, align = 'center') => text(c, s, x, y, {font: 'Space Grotesk', weight: 700, size, color, alpha, align, track: -1});
const mono = (c, s, x, y, size = 30, color = MUT, alpha = 1, align = 'left') => text(c, s.toUpperCase(), x, y, {font: 'JetBrains Mono', weight: 400, size, color, alpha, align, track: 2});

// Blueprint background, drawn once.
const bg = createCanvas(W, H); {
  const g = bg.getContext('2d'); const rg = g.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.7);
  rg.addColorStop(0, '#0f2547'); rg.addColorStop(1, '#08142a'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(94,224,255,0.07)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
  for (let y = 0; y <= H; y += 60) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
}

function streak(c, lt, dur) {
  const p = easeIn(clamp01((lt - 0.4) / (dur - 0.4)));
  const x = -100 + p * 1250, y = 120 + p * 440;
  const tg = c.createLinearGradient(x - 520, y - 190, x, y); tg.addColorStop(0, 'rgba(94,224,255,0)'); tg.addColorStop(1, 'rgba(255,255,255,0.95)');
  c.strokeStyle = tg; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 520, y - 190); c.lineTo(x, y); c.stroke();
  const gg = c.createRadialGradient(x, y, 0, x, y, 70); gg.addColorStop(0, '#fff'); gg.addColorStop(0.35, 'rgba(191,243,255,0.8)'); gg.addColorStop(1, 'rgba(94,224,255,0)');
  c.fillStyle = gg; c.beginPath(); c.arc(x, y, 70, 0, 7); c.fill();
  c.fillStyle = '#050b16'; c.strokeStyle = 'rgba(94,224,255,0.4)'; c.lineWidth = 1.5;
  const pts = [[0, 900], [240, 860], [420, 880], [700, 830], [960, 870], [1240, 840], [1500, 875], [1920, 850]];
  c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.closePath(); c.fill(); c.stroke();
}

function burst(c, lt) {
  const r = 1400 * easeOut(clamp01(lt / 2.5));
  c.save(); c.globalAlpha *= 1 - r / 1400; c.strokeStyle = CY; c.lineWidth = 6; c.beginPath(); c.arc(1150, 560, r, 0, 7); c.stroke();
  c.globalAlpha *= 0.8; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(1150, 560, r * 0.7, 0, 7); c.stroke(); c.restore();
  const flash = lt < 0.1 ? lt / 0.1 : Math.max(0, 1 - (lt - 0.1) / 0.7);
  if (flash > 0) { c.save(); c.globalAlpha *= flash; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
}

function squares(c, lt, dur) {
  const n = Math.floor(lerp(1, 1000, easeIn(clamp01((lt - 0.2) / dur)) ** 1.5));
  for (let i = 0; i < n; i++) {
    c.fillStyle = i === 0 ? AMB : 'rgba(94,224,255,0.75)';
    c.beginPath(); c.roundRect(820 + (i % 50) * 20, 300 + Math.floor(i / 50) * 25, 14, 18, 2); c.fill();
  }
}

const radialLines = [...Array(140)].map((_, i) => ({a: (i / 140) * Math.PI * 2 + (i % 3) * 0.02, r0: 120 + ((i * 37) % 160), len: 40 + ((i * 53) % 50)}));
function radial(c, lt) {
  const p = easeOut(clamp01(lt / 2.2));
  c.save(); c.translate(570, 570);
  c.setLineDash([6, 10]); c.strokeStyle = 'rgba(94,224,255,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 430, 0, 7); c.stroke();
  c.setLineDash([4, 8]); c.strokeStyle = 'rgba(94,224,255,0.4)'; c.beginPath(); c.arc(0, 0, 110, 0, 7); c.stroke(); c.setLineDash([]);
  c.strokeStyle = CY; c.lineWidth = 4; c.lineCap = 'round'; c.globalAlpha *= p;
  for (const l of radialLines) { const r = l.r0 * (0.4 + 0.6 * p); c.beginPath(); c.moveTo(Math.cos(l.a) * r, Math.sin(l.a) * r); c.lineTo(Math.cos(l.a) * (r + l.len * p), Math.sin(l.a) * (r + l.len * p)); c.stroke(); }
  c.fillStyle = AMB; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.restore();
}

function altitude(c, lt) {
  const p = easeOut(clamp01((lt - 0.2) / 2)) , b = clamp01((lt - 2.2) / 0.7);
  const ky = (km) => 900 - km * 56;
  c.strokeStyle = CY; c.lineWidth = 4; c.beginPath(); c.moveTo(260, 900); c.lineTo(1700, 900); c.stroke();
  for (const km of [0, 2, 4, 6, 8, 10, 12]) { c.lineWidth = 2; c.beginPath(); c.moveTo(240, ky(km)); c.lineTo(260, ky(km)); c.stroke(); mono(c, `${km} km`, 225, ky(km) + 9, 26, MUT, 1, 'right'); }
  c.fillStyle = 'rgba(94,224,255,0.10)'; c.fillRect(262, ky(10), 1438, ky(5) - ky(10));
  mono(c, 'Burst zone · 5–10 km', 1690, ky(10) - 14, 28, CY, 1, 'right');
  c.setLineDash([14, 10]); c.strokeStyle = AMB; c.lineWidth = 6; c.beginPath(); c.moveTo(1650, 170); c.lineTo(1650 - 700 * p, 170 + (ky(7.5) - 170) * p); c.stroke(); c.setLineDash([]);
  if (b > 0) { c.save(); c.globalAlpha *= 0.85 * (1 - b * 0.6); c.fillStyle = AMB; c.beginPath(); c.arc(950, ky(7.5), 14 + 70 * b, 0, 7); c.fill(); c.restore(); mono(c, 'Ground · no impact', 950, 880, 30, TXT, b, 'center'); }
}

const leftShade = (c) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(8,20,42,0.9)'); g.addColorStop(0.6, 'rgba(8,20,42,0.2)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };

const beats = [
  {from: 0, to: Wd(2, 'exploded') + 0.1, fade: 0.1, draw: (c, lt) => {
    streak(c, lt, Wd(2, 'exploded'));
    const s = '30 JUNE 1908 · MORNING', n = Math.floor(Math.max(0, lt - 0.3) * 22);
    if (lt > 0.3) mono(c, s.slice(0, n), 120, 190, 34, CY);
    const [a, dy] = rise(lt, 1.3); mono(c, '60.9°N 101.9°E · Central Siberia', 120, 240 + dy, 30, MUT, a);
  }},
  {from: Wd(2, 'exploded') - 0.1, to: L(3), fade: 0.1, draw: (c, lt) => {
    burst(c, lt); const [a, dy] = rise(lt, 0.5); h(c, 'Tunguska, 1908', W / 2, 590 + dy, 130, TXT, a);
  }},
  {from: L(3) - 0.2, to: L(4), draw: (c, lt) => {
    kenBurns(c, im.trees, lt / (E(3) - L(3) + 0.6), {from: 1.05, to: 1.2, fx: [2, 0], tx: [-2, 2]}); leftShade(c);
    const t1 = Wd(3, 'eighty') - L(3) + 0.2, t2 = Wd(3, 'two thousand') - L(3) + 0.2;
    if (lt > t1) { h(c, fmt(counter(lt - t1, 80000000, 1.3)), 120, 430, 140, CY, 1, 'left'); mono(c, 'trees flattened (est.)', 120, 485, 34); }
    if (lt > t2) { h(c, fmt(counter(lt - t2, 2150, 1)) + ' km²', 120, 680, 110, TXT, 1, 'left'); mono(c, 'of forest', 120, 730, 34); }
    mono(c, 'Photo: Kulik expedition, 1929', W - 70, H - 200, 22, MUT, 1, 'right');
  }},
  {from: L(4) - 0.2, to: L(5), draw: (c, lt) => {
    let [a, dy] = rise(lt, 0); mono(c, 'Estimated energy · up to', 120, 290 + dy, 32, CY, a);
    [a, dy] = rise(lt, 0.2); h(c, '15 Mt', 120, 460 + dy, 170, TXT, a, 'left');
    const ts = Wd(4, 'thousand') - L(4) - 0.6;
    if (lt > ts) {
      squares(c, lt - ts, 2.4);
      [a, dy] = rise(lt, ts); c.save(); c.globalAlpha *= a; c.fillStyle = AMB; c.beginPath(); c.roundRect(120, 560 + dy, 22, 26, 3); c.fill(); c.restore();
      mono(c, '= 1 Hiroshima bomb', 160, 583 + dy, 28, TXT, a);
    }
  }},
  {from: L(5) - 0.2, to: L(6), draw: (c, lt) => {
    kenBurns(c, im.marsh, lt / 6, {from: 1.05, to: 1.18}); c.fillStyle = 'rgba(8,20,42,0.45)'; c.fillRect(0, 0, W, H);
    let [a, dy] = rise(lt, 0.2); mono(c, 'First expedition to reach the site', 120, 420 + dy, 34, CY, a);
    [a, dy] = rise(lt, 0.4); h(c, '1927', 120, 580 + dy, 160, TXT, a, 'left');
    [a, dy] = rise(lt, 0.8); mono(c, 'Led by Leonid Kulik', 120, 640 + dy, 30, MUT, a);
  }},
  {from: L(6) - 0.2, to: L(7), draw: (c, lt) => {
    radial(c, lt);
    const [a, dy] = rise(lt, 1.2); mono(c, 'Trees pointed away', W - 150, 520 + dy, 32, MUT, a, 'right'); mono(c, 'from one spot', W - 150, 562 + dy, 32, MUT, a, 'right');
    stamp(c, 'No crater', 570, 560, lt - 0.5, {size: 100, rot: -8, color: AMB, font: 'Space Grotesk'});
  }},
  {from: L(7) - 0.2, to: L(8), draw: (c, lt) => {
    altitude(c, lt); const [a, dy] = rise(lt, 0); mono(c, 'Airburst · the object never hit the ground', W / 2, 150 + dy, 40, CY, a, 'center');
  }},
  {from: L(8) - 0.2, to: T.end + 0.3, draw: (c, lt) => {
    let [a, dy] = rise(lt, 0); mono(c, 'Largest impact event in recorded history', W / 2, 520 + dy, 34, CY, a, 'center');
    const tc = Wd(8, 'could') - L(8) + 0.2; if (lt > tc) { [a, dy] = rise(lt, tc); h(c, 'It could happen again.', W / 2, 680 + dy, 130, TXT, a); }
  }},
  {from: T.end + 0.2, to: DUR + 1, draw: (c, lt) => {
    let [a, dy] = rise(lt, 0); h(c, 'THE SCIENCE OF STRANGE', W / 2, 560 + dy, 110, TXT, a);
    [a, dy] = rise(lt, 0.3); text(c, "The real science behind the world's strangest events", W / 2, 650 + dy, {font: 'Space Grotesk', weight: 500, size: 44, color: CY, alpha: a});
  }},
];

const finish = await makeFinish(R + 'public/sfx', {grain: 0.05, vignette: 0.5});
const background = (c) => c.drawImage(bg, 0, 0);
const overlay = (c, t, n) => {
  mono(c, 'File 001 · Tunguska', 70, 76, 26, MUT);
  mono(c, 'The Science of Strange', W - 70, 76, 26, CY, 1, 'right');
  captions(c, timing, t, {font: 'Space Grotesk', weight: 500, size: 50, bg: 'rgba(5,14,28,0.78)', color: TXT});
  finish(c, n);
  const fa = Math.min(clamp01(t / 0.5), clamp01((DUR - t) / 0.8));
  if (fa < 1) { c.fillStyle = `rgba(0,0,0,${1 - fa})`; c.fillRect(0, 0, W, H); }
};

const sfx = {dur: DUR, fx: [['boom', Wd(2, 'exploded') - 0.1, 0.8], ['thud', L(6) + 0.5, 0.5]]};
const args = process.argv.slice(2);
fs.mkdirSync(R + 'fast/out', {recursive: true});
fs.writeFileSync(R + 'fast/out/science_sfx.json', JSON.stringify(sfx));
if (args[0] === '--stills') await render({beats, duration: DUR, out: R + 'fast/out/science', background, overlay, stills: args.slice(1).map(Number)});
else { await render({beats, duration: DUR, out: R + 'fast/out/science_video.mp4', background, overlay}); console.log('duration', DUR.toFixed(2)); }
