// Jimmy Hoffa thumbnails (1280x720). Real photo: Jimmy Hoffa, 1965 (NYWT&S, public domain), plus sketch-look scenes.
// node fast/thumb_hoffa.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs';
const OUT = process.argv[2]; const R = new URL('..', import.meta.url).pathname;
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const face = await loadImage(fs.readFileSync(R + 'fast/assets/hoffa/H01.jpg'));
function bigText(c, s, x, y, size, col, {align = 'left', stroke = 14} = {}) { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = stroke; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function stampT(c, s, x, y, size, rot = -0.12) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(s).width; c.strokeStyle = RED; c.lineWidth = size * 0.08; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.62, tw + size * 0.5, size * 1.24, 8); c.stroke(); c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 4); c.restore(); }
function vig(c) { const g = c.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function portrait(c, x, y, h, {tilt = 0.03, fade = false} = {}) { // the real photo, cut out as a print with a white border
  const s = h / face.height, w = face.width * s; c.save(); c.translate(x, y); c.rotate(tilt); c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 40; c.fillStyle = '#f4efe2'; c.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); c.shadowColor = 'transparent';
  c.filter = 'grayscale(1) contrast(1.25) brightness(1.05)'; c.drawImage(face, -w / 2, -h / 2, w, h); c.filter = 'none'; c.restore(); }
function sedan(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(-330, -70); c.lineTo(-330, -150); c.lineTo(-180, -165); c.lineTo(-110, -245); c.lineTo(120, -245); c.lineTo(190, -165); c.lineTo(330, -150); c.lineTo(335, -70); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8d4d8'; c.beginPath(); c.moveTo(-160, -168); c.lineTo(-100, -230); c.lineTo(-10, -230); c.lineTo(-10, -168); c.closePath(); c.fill(); c.beginPath(); c.moveTo(10, -168); c.lineTo(10, -230); c.lineTo(110, -230); c.lineTo(165, -168); c.closePath(); c.fill();
  for (const wx of [-200, 210]) { c.fillStyle = '#111'; c.beginPath(); c.arc(wx, -70, 52, 0, 7); c.fill(); c.fillStyle = '#888'; c.beginPath(); c.arc(wx, -70, 20, 0, 7); c.fill(); } c.restore(); }
function lotBg(c, sky1, sky2) { const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, sky1); g.addColorStop(1, sky2); c.fillStyle = g; c.fillRect(0, 0, W, 430); c.fillStyle = '#4a4740'; c.fillRect(0, 430, W, 290); c.strokeStyle = 'rgba(240,236,220,0.7)'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(100 + i * 190, 450); c.lineTo(40 + i * 220, 720); c.stroke(); } }
function sign(c, x, y) { c.fillStyle = '#222'; c.fillRect(x - 8, y, 16, 260); c.fillStyle = '#b8332a'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 110, y - 70, 220, 90, 8); c.fill(); c.stroke(); c.font = '700 34px "Oswald"'; c.fillStyle = '#f6f0e0'; c.textAlign = 'center'; c.fillText('RED FOX', x, y - 12); }
const V = {
  A: (c) => { lotBg(c, '#3a2c3c', '#e0874a'); sign(c, 1120, 200); sedan(c, 900, 640, 0.95, '#4e6e4e'); vig(c); portrait(c, 250, 330, 470, {tilt: -0.04}); bigText(c, 'NEVER', 520, 190, 150, '#fff'); bigText(c, 'CAME HOME', 520, 340, 130, YEL); stampT(c, 'JULY 30, 1975', 1010, 440, 50, -0.08); },
  B: (c) => { const g = c.createRadialGradient(900, 360, 40, 900, 360, 760); g.addColorStop(0, '#6a5a44'); g.addColorStop(1, '#120d08'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#9aa8ae'; c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.roundRect(1010, 150, 220, 340, 10); c.fill(); c.stroke(); c.fillStyle = '#2a2e32'; c.fillRect(1065, 210, 110, 170); c.strokeStyle = '#111'; c.lineWidth = 8; c.beginPath(); c.moveTo(1120, 380); c.bezierCurveTo(1110, 520, 1230, 520, 1210, 640); c.stroke(); c.fillStyle = '#2a2e32'; c.beginPath(); c.roundRect(1170, 620, 90, 46, 18); c.fill();
    vig(c); portrait(c, 300, 360, 520, {tilt: 0.03}); bigText(c, 'STILL', 620, 210, 140, '#fff'); bigText(c, 'NO BODY', 620, 360, 150, YEL); stampT(c, '51 YEARS', 820, 520, 70, -0.1); },
  C: (c) => { lotBg(c, '#20242c', '#5a4a5a'); c.fillStyle = 'rgba(255,230,160,0.2)'; c.beginPath(); c.arc(640, 560, 300, 0, 7); c.fill(); sedan(c, 700, 640, 1.0, '#6a2a2e'); c.fillStyle = 'rgba(0,0,0,0.85)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(570 + i * 70, 452, 21, 0, 7); c.fill(); }
    vig(c); portrait(c, 1060, 300, 420, {tilt: 0.05}); bigText(c, 'WHO TOOK', 50, 180, 140, '#fff'); bigText(c, 'HIM?', 50, 330, 160, YEL); stampT(c, 'CASE OPEN', 300, 560, 64, -0.1); },
};
fs.mkdirSync(OUT, {recursive: true}); for (const [k, f] of Object.entries(V)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.png`, cv.toBuffer('image/png')); } console.log('ok');
