// Gardner heist thumbnails (1280x720). node fast/thumb_gardner.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs';
import {actor, POSES, STYLES} from './actors.mjs';
const R = new URL('..', import.meta.url).pathname, OUT = process.argv[2];
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const L = async (f) => loadImage(fs.readFileSync(R + 'fast/assets/gardner/' + f + '.jpg'));
const storm = await L('G04'), concert = await L('G05');
function bigText(c, s, x, y, size, col, {align = 'left', stroke = 12} = {}) { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = stroke; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function stampT(c, s, x, y, size, rot = -0.12) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(s).width; c.strokeStyle = RED; c.lineWidth = size * 0.08; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.62, tw + size * 0.5, size * 1.22, 10); c.stroke(); c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.04); c.restore(); }
function wall(c) { c.fillStyle = '#1f3527'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160,190,140,0.10)'; c.lineWidth = 3; for (let y = 30; y < H; y += 90) for (let x = 30; x < W; x += 90) { c.beginPath(); c.ellipse(x + ((y / 90) % 2) * 45, y, 18, 28, 0, 0, 7); c.stroke(); } }
function frame(c, x, y, w, h, im, cut = false) { c.fillStyle = '#b8902f'; c.fillRect(x - 26, y - 26, w + 52, h + 52); c.strokeStyle = '#ecd27a'; c.lineWidth = 5; c.strokeRect(x - 16, y - 16, w + 32, h + 32);
  if (im) { const s = Math.max(w / im.width, h / im.height); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); c.restore(); } else { c.fillStyle = '#142419'; c.fillRect(x, y, w, h); }
  if (cut) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([16, 8]); c.strokeRect(x + 10, y + 10, w - 20, h - 20); c.restore(); } }
function vig(c) { const g = c.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.65)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
const V = {
  A: (c) => { wall(c); frame(c, 760, 110, 380, 470, null); c.fillStyle = 'rgba(255,240,200,0.10)'; c.beginPath(); c.arc(950, 340, 360, 0, 7); c.fill(); actor(c, 640, 700, 520, POSES.stand(), STYLES.officer, {face: 'right'}); actor(c, 1180, 700, 520, POSES.stand(), STYLES.officer, {face: 'left'}); vig(c);
    bigText(c, 'THEY WERE', 40, 150, 110, '#fff'); bigText(c, 'NOT COPS', 40, 280, 130, YEL); stampT(c, '$500M GONE', 270, 470, 66); },
  B: (c) => { wall(c); frame(c, 700, 90, 420, 520, storm, true); c.save(); c.translate(1040, 560); c.rotate(-0.6); c.fillStyle = '#cfd3d8'; c.fillRect(0, -8, 140, 16); c.fillStyle = '#222'; c.fillRect(140, -12, 90, 24); c.restore(); vig(c);
    bigText(c, '$500 MILLION', 40, 560, 110, YEL); bigText(c, 'STILL MISSING', 40, 680, 110, '#fff'); stampT(c, 'REMBRANDT', 330, 150, 60, -0.08); },
  C: (c) => { wall(c); frame(c, 160, 120, 360, 440, null); frame(c, 700, 160, 340, 380, concert); vig(c); bigText(c, '81 MINUTES', 640, 660, 150, YEL, {align: 'center'}); stampT(c, 'EMPTY', 340, 340, 80, -0.1); },
};
fs.mkdirSync(OUT, {recursive: true}); for (const [k, f] of Object.entries(V)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.jpg`, cv.toBuffer('image/jpeg', 92)); } console.log('ok');
