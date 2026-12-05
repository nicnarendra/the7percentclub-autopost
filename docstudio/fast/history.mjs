// HISTORY sample on the fast renderer: parchment, framed engravings, serif type.
import fs from 'fs';
import {W, H, timer, img, kenBurns, text, rise, counter, captions, makeFinish, render, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';

const R = new URL('..', import.meta.url).pathname;
const timing = JSON.parse(fs.readFileSync(R + 'src/timing-history.json'));
const T = timer(timing); const {L, E, W: Wd} = T;
const DUR = T.end + 3.5;
const INK = '#2a1d12', RUST = '#8c2b1c', MUT = '#6e5a44', CREAM = '#f3e8d2';
const A = (f) => img(R + 'fast/assets/history/' + f);
const im = {strasbourg: await A('strasbourg.jpg'), hondius: await A('hondius.jpg'), hondiusDark: await A('hondius_dark.jpg'), wellcome: await A('wellcome.jpg'), parch: await A('parchment.jpg')};

const title = (c, s, x, y, size, color = INK, alpha = 1) => text(c, s.toUpperCase(), x, y, {font: 'Cinzel', weight: 700, size, color, alpha, track: size * 0.06});
const fell = (c, s, x, y, size, color = MUT, alpha = 1, align = 'center') => text(c, s, x, y, {font: 'Fell', weight: 400, size, color, alpha, align});

// Image drawn into a rectangle with slow zoom/pan (cover).
function kbRect(c, image, p, rx, ry, rw, rh, {from = 1, to = 1.15, fx = [0, 0], tx = [0, 0]} = {}) {
  const e = easeInOut(clamp01(p));
  const s = Math.max(rw / image.width, rh / image.height) * lerp(from, to, e);
  const w = image.width * s, h = image.height * s;
  const dx = (lerp(fx[0], tx[0], e) / 100) * rw, dy = (lerp(fx[1], tx[1], e) / 100) * rh;
  c.save(); c.beginPath(); c.rect(rx, ry, rw, rh); c.clip();
  c.drawImage(image, rx + (rw - w) / 2 + dx, ry + (rh - h) / 2 + dy, w, h);
  c.restore();
}

// Engraving in a double-ruled plate with a caption.
function plate(c, lt, image, w, h, dur, kb, caption, x = 0) {
  const cx = W / 2 + x, cy = H * 0.53, pw = w, ph = h + 28 + (caption ? 48 : 0);
  const left = cx - pw / 2, top = cy - ph / 2;
  c.save();
  c.shadowColor = 'rgba(60,40,20,0.35)'; c.shadowBlur = 50; c.shadowOffsetY = 20;
  c.fillStyle = 'rgba(240,230,205,0.85)'; c.fillRect(left, top, pw, ph);
  c.shadowColor = 'transparent';
  c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(left + 1, top + 1, pw - 2, ph - 2); c.strokeRect(left + 6, top + 6, pw - 12, ph - 12);
  kbRect(c, image, lt / dur, left + 14, top + 14, pw - 28, h, kb);
  c.lineWidth = 1; c.strokeRect(left + 14, top + 14, pw - 28, h);
  if (caption) fell(c, caption, cx, top + 14 + h + 38, 28);
  c.restore();
}

function rule(c, lt, y, w = 700) {
  const ww = w * easeOut(clamp01(lt / 0.6));
  c.fillStyle = RUST; c.fillRect(W / 2 - ww / 2, y, ww, 3);
}

// Small dancing figures, spreading to n.
function crowd(c, lt, n, dur) {
  const shown = Math.floor(lerp(1, n, easeIn(clamp01(lt / dur))));
  c.save(); c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 2.2;
  for (let i = 0; i < shown; i++) {
    const col = i % 50, row = Math.floor(i / 50);
    const cx = 210 + 15 + col * 30 + (row % 2) * 15, cy = 560 + 30 + row * 40;
    const sway = Math.sin(lt * 7.5 + i) * 4;
    c.save(); c.translate(cx, cy); c.rotate((sway * Math.PI) / 180);
    c.beginPath(); c.arc(0, -12, 4, 0, 7); c.fill();
    c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 6); c.moveTo(0, -4); c.lineTo(-7 + sway, -12); c.moveTo(0, -4); c.lineTo(7 - sway, -12);
    c.moveTo(0, 6); c.lineTo(-5, 16); c.moveTo(0, 6); c.lineTo(6, 15); c.stroke();
    c.restore();
  }
  c.restore();
}

function theory(c, lt, x, label, body) {
  const [a, dy] = rise(lt, 0);
  c.save(); c.globalAlpha *= a; c.translate(0, dy);
  const w = 640, h = 230, left = x - w / 2, top = 470;
  c.fillStyle = 'rgba(245,236,214,0.75)'; c.fillRect(left, top, w, h);
  c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(left, top, w, h); c.strokeRect(left + 6, top + 6, w - 12, h - 12);
  fell(c, label, x, top + 75, 40);
  title(c, body, x, top + 165, 70);
  c.restore();
}

const beats = [
  {from: 0, to: L(2), draw: (c, lt) => {
    plate(c, lt, im.strasbourg, 1400, 580, L(2) + 0.5, {from: 1.05, to: 1.35, fx: [6, 0], tx: [-6, 4]}, 'Strasbourg, engraved by Daniel Specklin, 1587');
    const [a, dy] = rise(lt, 0.4); title(c, 'Strasbourg · July 1518', W / 2, 150 + dy, 60, RUST, a);
  }},
  {from: L(2) - 0.3, to: L(3), draw: (c, lt) => {
    plate(c, lt, im.hondius, 1100, 720, 4, {from: 1.25, to: 1.55, fx: [-4, -6], tx: [-2, -8]}, 'The Dancing Mania · Hondius after Bruegel, 1642');
    const [a, dy] = rise(lt, 0.9);
    if (a > 0) { c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(42,29,18,0.82)'; c.fillRect(W / 2 - 520, 500 + dy, 1040, 150); c.restore(); title(c, "She didn't stop", W / 2, 610 + dy, 100, CREAM, a); }
  }},
  {from: L(3) - 0.2, to: L(5), draw: (c, lt) => {
    const [a, dy] = rise(lt, 0); title(c, 'Within a week', W / 2, 220 + dy, 70, INK, a);
    rule(c, lt, 250);
    const t4 = Wd(4, 'four hundred') - L(3) + 0.2;
    if (lt > t4) { const [b] = rise(lt, t4); title(c, String(counter(lt - t4, 400)), W / 2, 460, 190, RUST, b); title(c, 'dancers by August', W / 2, 530, 46, INK, b); }
    crowd(c, lt, 400, E(4) - L(3));
  }},
  {from: L(5) - 0.2, to: L(6), draw: (c, lt) => {
    plate(c, lt, im.wellcome, 600, 690, 5, {from: 1.1, to: 1.25, fx: [0, -4], tx: [0, 2]}, 'The dancing mania · Wellcome Collection', -480);
    let [a, dy] = rise(lt, 0.2); fell(c, "The physicians' diagnosis", 1370, 470 + dy, 52, MUT, a);
    [a, dy] = rise(lt, 0.5); title(c, '"Hot blood"', 1370, 600 + dy, 120, INK, a);
    const tc = Wd(5, 'cure') - L(5) + 0.4;
    if (lt > tc) { [a, dy] = rise(lt, tc); title(c, 'The cure: more dancing', 1370, 720 + dy, 58, RUST, a); }
  }},
  {from: L(6) - 0.2, to: L(7), draw: (c, lt) => {
    plate(c, lt, im.strasbourg, 1400, 580, 5.5, {from: 2.0, to: 2.6, fx: [2, 6], tx: [-2, 8]}, 'The city cleared a market for the dancers');
    const [a, dy] = rise(lt, 0.4); title(c, 'A stage · Musicians · Hired dancers', W / 2, 150 + dy, 52, RUST, a);
  }},
  {from: L(7) - 0.2, to: L(8), draw: (c, lt) => {
    kenBurns(c, im.hondiusDark, lt / 5, {from: 1.4, to: 1.7, fx: [4, 6], tx: [2, 10]});
    let [a, dy] = rise(lt, 0.3); title(c, 'Collapse', W / 2, 540 + dy, 120, '#f1e3c4', a);
    [a, dy] = rise(lt, 1.4); fell(c, 'Some reports say people died', W / 2, 630 + dy, 50, '#e3c79a', a);
  }},
  {from: L(8) - 0.3, to: L(9), draw: (c, lt) => {
    plate(c, lt, im.hondius, 1050, 600, 6, {from: 1.0, to: 1.12}, 'Pilgrims dancing on the road to a shrine · after Bruegel');
    const [a, dy] = rise(lt, 0.2); title(c, 'September 1518', W / 2, 150 + dy, 56, RUST, a);
  }},
  {from: L(9) - 0.2, to: L(10), draw: (c, lt) => {
    const [a, dy] = rise(lt, 0); title(c, '500 years later', W / 2, 220 + dy, 78, INK, a);
    rule(c, lt, 255, 900);
    const t1 = Wd(9, 'mass') - L(9) + 0.2, t2 = Wd(9, 'toxic') - L(9) + 0.2;
    if (lt > t1) theory(c, lt - t1, W / 2 - 440, 'Theory I', 'Mass hysteria?');
    if (lt > t2) theory(c, lt - t2, W / 2 + 440, 'Theory II', 'Mould on rye?');
  }},
  {from: L(10) - 0.2, to: T.end + 0.3, draw: (c, lt) => { const [a, dy] = rise(lt, 0); title(c, 'Nobody knows', W / 2, 590 + dy, 140, RUST, a); }},
  {from: T.end + 0.2, to: DUR + 1, draw: (c, lt) => {
    let [a, dy] = rise(lt, 0); title(c, 'Odd History', W / 2, 560 + dy, 120, INK, a);
    [a, dy] = rise(lt, 0.3); text(c, 'The strangest true stories of the past', W / 2, 650 + dy, {font: 'EB Garamond', weight: 500, size: 44, color: RUST, alpha: a});
  }},
];

const finish = await makeFinish(R + 'public/sfx', {grain: 0.06, vignette: 0.45});
const background = (c) => c.drawImage(im.parch, 0, 0, W, H);
const overlay = (c, t, n) => {
  text(c, 'EPISODE 001 · THE DANCING PLAGUE', 70, 76, {font: 'Cinzel', weight: 400, size: 24, color: MUT, align: 'left', track: 3});
  text(c, 'ODD HISTORY', W - 70, 76, {font: 'Cinzel', weight: 400, size: 24, color: RUST, align: 'right', track: 3});
  captions(c, timing, t, {font: 'EB Garamond', weight: 500, size: 50, bg: 'rgba(40,26,14,0.82)', color: CREAM});
  finish(c, n);
  const fa = Math.min(clamp01(t / 0.5), clamp01((DUR - t) / 0.8));
  if (fa < 1) { c.fillStyle = `rgba(0,0,0,${1 - fa})`; c.fillRect(0, 0, W, H); }
};

const sfx = {dur: DUR, fx: [['boom', L(7) + 0.3, 0.35]]};
const args = process.argv.slice(2);
fs.mkdirSync(R + 'fast/out', {recursive: true});
fs.writeFileSync(R + 'fast/out/history_sfx.json', JSON.stringify(sfx));
if (args[0] === '--stills') await render({beats, duration: DUR, out: R + 'fast/out/history', background, overlay, stills: args.slice(1).map(Number)});
else { await render({beats, duration: DUR, out: R + 'fast/out/history_video.mp4', background, overlay}); console.log('duration', DUR.toFixed(2)); }
