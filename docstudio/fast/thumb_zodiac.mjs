// Zodiac cipher thumbnails (1280x720). node fast/thumb_zodiac.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs';
const R = new URL('..', import.meta.url).pathname, OUT = process.argv[2];
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const L = async (f) => loadImage(fs.readFileSync(R + 'fast/assets/zodiac/' + f + '.jpg'));
const z340 = await L('Z01'), sketch = await L('Z06');
function bigText(c, s, x, y, size, col, {align = 'left', stroke = 12} = {}) { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = stroke; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function stampT(c, s, x, y, size, rot = -0.12) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(s).width; c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.62, tw + size * 0.5, size * 1.22, 10); c.fill(); c.strokeStyle = RED; c.lineWidth = size * 0.08; c.stroke(); c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.04); c.restore(); }
function backdrop(c) { const g = c.createRadialGradient(W * 0.4, H * 0.45, 50, W / 2, H / 2, 900); g.addColorStop(0, '#2a2420'); g.addColorStop(1, '#070708'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function card(c, im, x, y, h, rot, {crop = null} = {}) { const [sx, sy, sw, sh] = crop || [0, 0, im.width, im.height]; const w = (sw / sh) * h; c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 50; c.shadowOffsetY = 20; c.fillStyle = '#efe7d4'; c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); c.shadowColor = 'transparent'; c.drawImage(im, sx, sy, sw, sh, -w / 2, -h / 2, w, h); c.restore(); return w; }
function crosshair(c, x, y, r, col = RED, lw = 12) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.shadowColor = '#000'; c.shadowBlur = 20; c.beginPath(); c.arc(x, y, r, 0, 7); c.moveTo(x - r * 1.45, y); c.lineTo(x + r * 1.45, y); c.moveTo(x, y - r * 1.45); c.lineTo(x, y + r * 1.45); c.stroke(); c.restore(); }
function vig(c) { const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
const V = {
  // mystery angle: the real 340 page + the suspect sketch
  A: (c) => { backdrop(c); card(c, z340, 930, 380, 640, 0.04, {crop: [0, 0, z340.width, z340.height * 0.82]}); card(c, sketch, 560, 400, 470, -0.06); vig(c);
    bigText(c, '51 YEARS', 40, 170, 150, YEL); stampT(c, 'CRACKED', 1000, 600, 90, -0.1); },
  // reveal angle: decoded words over the cipher
  B: (c) => { backdrop(c); c.save(); c.globalAlpha = 0.55; card(c, z340, 640, 360, 900, -0.03); c.restore(); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); vig(c);
    c.save(); c.translate(640, 330); c.rotate(-0.03); c.fillStyle = 'rgba(10,10,12,0.8)'; c.fillRect(-560, -70, 1120, 140); c.restore(); c.font = '700 96px "Courier Prime Bold"'; c.textAlign = 'center'; c.fillStyle = YEL; c.save(); c.translate(640, 365); c.rotate(-0.03); c.fillText('"CATCH ME"', 0, 0); c.restore();
    bigText(c, 'WHAT IT SAID', 640, 640, 130, '#fff', {align: 'center'}); crosshair(c, 1140, 130, 70); },
  // open-question angle: the name that is still hidden
  C: (c) => { backdrop(c); const h = 1000, w = (sketch.width / sketch.height) * h; c.save(); c.beginPath(); c.rect(640, 0, 640, H); c.clip(); c.drawImage(sketch, 960 - w / 2, -120, w, h); const g = c.createLinearGradient(640, 0, 860, 0); g.addColorStop(0, 'rgba(7,7,8,1)'); g.addColorStop(1, 'rgba(7,7,8,0)'); c.fillStyle = g; c.fillRect(640, 0, 240, H); c.restore(); vig(c);
    c.save(); c.translate(330, 300); c.rotate(-0.04); c.fillStyle = '#ebe4d6'; c.fillRect(-300, -90, 600, 180); c.font = '400 58px "Courier Prime"'; c.fillStyle = '#25306a'; c.textAlign = 'left'; c.fillText('My name is ___', -270, 20); c.restore();
    bigText(c, 'STILL', 40, 540, 120, '#fff'); bigText(c, 'HIDDEN?', 40, 680, 150, YEL); crosshair(c, 560, 110, 55); },
};
fs.mkdirSync(OUT, {recursive: true}); for (const [k, f] of Object.entries(V)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.jpg`, cv.toBuffer('image/jpeg', 92)); } console.log('ok');
