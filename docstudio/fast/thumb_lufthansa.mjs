// Lufthansa heist thumbnails (1280x720). node fast/thumb_lufthansa.mjs <outdir>
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import './kit.mjs';
import {actor, POSES} from './actors.mjs';
const OUT = process.argv[2];
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const MASK = {skin: '#16181c', hair: '#16181c', shirt: '#1f232a', pants: '#171a1f', shoe: '#0b0c0e', jacket: '#23272e', tie: '#23272e'};
function bigText(c, s, x, y, size, col, {align = 'left', stroke = 12} = {}) { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = stroke; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function stampT(c, s, x, y, size, rot = -0.12) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(s).width; c.strokeStyle = RED; c.lineWidth = size * 0.08; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.62, tw + size * 0.5, size * 1.22, 10); c.stroke(); c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.04); c.restore(); }
function vig(c) { const g = c.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function masked(c, x, y, h, pose, face = 'right') { const r = actor(c, x, y, h, pose, MASK, {noFace: true, face}); const f = face === 'left' ? -1 : 1, hr = h * 0.072; c.fillStyle = '#c9a184'; c.beginPath(); c.roundRect(r.head[0] - hr * 0.55 + hr * 0.25 * f, r.head[1] - hr * 0.28, hr * 0.95, hr * 0.32, hr * 0.15); c.fill(); return r; }
function carton(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#c4955c'; c.fillRect(-40, -34, 80, 68); c.fillStyle = '#9c7446'; c.fillRect(-40, -34, 80, 10); c.fillStyle = 'rgba(40,30,20,0.6)'; c.fillRect(-4, -34, 8, 68); c.restore(); }
function bill(c, x, y, rot, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#5c6e53'; c.fillRect(-60, -26, 120, 52); c.strokeStyle = '#9db08f'; c.lineWidth = 2.5; c.strokeRect(-54, -20, 108, 40); c.fillStyle = '#c8d3bc'; c.beginPath(); c.ellipse(0, 0, 15, 17, 0, 0, 7); c.fill(); c.restore(); }
function face(c, x, y, s, skin = '#a7998a') { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = skin; c.beginPath(); c.ellipse(0, 0, 70, 88, 0, 0, 7); c.fill(); c.fillStyle = '#2a1c12'; c.beginPath(); c.ellipse(0, -48, 76, 50, 0, Math.PI, 2 * Math.PI); c.fill(); c.fillRect(-76, -50, 152, 18); c.restore(); }
function vaultBg(c) { c.fillStyle = '#1d1f23'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(820, 330, 20, 820, 330, 560); g.addColorStop(0, 'rgba(255,210,120,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0c0d10'; c.fillRect(520, 90, 620, 540); for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) carton(c, 600 + k * 92, 590 - r * 72, 1.05); c.fillStyle = '#6b7079'; c.fillRect(440, 90, 90, 540); }
const V = {
  A: (c) => { vaultBg(c); const r = masked(c, 400, 720, 560, POSES.walk(0.8)); carton(c, r.hand[0] + 30, r.hand[1] - 50, 1.4); for (let i = 0; i < 12; i++) bill(c, 900 + (i * 97) % 340, 120 + (i * 61) % 420, i, 1.3); vig(c);
    bigText(c, '$6 MILLION', 40, 140, 130, YEL); bigText(c, 'NEVER FOUND', 40, 250, 90, '#fff'); stampT(c, 'JFK 1978', 1080, 650, 54, -0.08); },
  B: (c) => { c.fillStyle = '#6b4a2a'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a44'; c.fillRect(30, 30, W - 60, H - 60);
    const pos = [[180, 250], [430, 230], [680, 260], [930, 240], [1150, 270], [300, 520], [560, 540], [820, 520]];
    pos.forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(((i * 37) % 7 - 3) / 60); c.fillStyle = '#e9e2d2'; c.fillRect(-90, -110, 180, 220); c.fillStyle = '#b9b1a0'; c.fillRect(-75, -95, 150, 150); face(c, 0, -20, 0.62); c.restore(); stampT(c, i % 3 === 1 ? 'MISSING' : 'DEAD', x, y + 10, 40, -0.2); });
    vig(c); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 560, W, 160); bigText(c, 'ONE BY ONE', W / 2, 690, 150, YEL, {align: 'center'}); },
  C: (c) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(1, '#191a1c'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#1a2230'; c.fillRect(0, 230, W, 380); c.font = '700 64px "Oswald"'; c.fillStyle = '#f2c94c'; c.textAlign = 'left'; c.fillText('LUFTHANSA CARGO', 60, 320);
    c.fillStyle = '#0c0d10'; c.beginPath(); c.roundRect(560, 380, 520, 230, 18); c.fill(); c.fillRect(1080, 450, 110, 160); c.fillStyle = '#050506'; c.beginPath(); c.arc(680, 615, 50, 0, 7); c.arc(1060, 615, 50, 0, 7); c.fill(); c.fillStyle = '#121418'; c.fillRect(0, 640, W, 80);
    for (let i = 0; i < 3; i++) masked(c, 220 + i * 140, 690, 400 - i * 20, POSES.walk(i)); vig(c); bigText(c, '64 MINUTES', W / 2, 160, 150, YEL, {align: 'center'}); stampT(c, '6 MASKED MEN', 860, 690, 40, -0.06); },
};
fs.mkdirSync(OUT, {recursive: true}); for (const [k, f] of Object.entries(V)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.jpg`, cv.toBuffer('image/jpeg', 92)); } console.log('ok');
