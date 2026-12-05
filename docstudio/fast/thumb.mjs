// YouTube thumbnail generator (1280x720). node fast/thumb.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs'; // registers fonts
const R = new URL('..', import.meta.url).pathname, OUT = process.argv[2];
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const sk = await loadImage(fs.readFileSync(R + 'fast/assets/crime/sketchB.jpg'));

function sky(c, flash = 1) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1622'); g.addColorStop(0.55, '#123040'); g.addColorStop(1, '#05080a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const l = c.createRadialGradient(330, 120, 20, 330, 120, 520); l.addColorStop(0, `rgba(170,220,255,${0.55 * flash})`); l.addColorStop(1, 'rgba(170,220,255,0)'); c.fillStyle = l; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(20,40,55,${0.5 + (i % 3) * 0.12})`; c.beginPath(); c.ellipse((i * 173) % 1400 - 60, 60 + (i * 97) % 300, 260, 70, 0, 0, 7); c.fill(); }
  // lightning bolt
  c.save(); c.strokeStyle = 'rgba(220,240,255,0.95)'; c.shadowColor = '#9fd8ff'; c.shadowBlur = 30; c.lineWidth = 4; c.beginPath(); let x = 560, y = 0; c.moveTo(x, y); for (let i = 0; i < 9; i++) { x += ((i * 53) % 70) - 30; y += 40; c.lineTo(x, y); } c.stroke(); c.restore();
  // rain
  c.strokeStyle = 'rgba(180,210,230,0.22)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 260; i++) { const x = (i * 977) % 1400, y = (i * 613) % 720; c.moveTo(x, y); c.lineTo(x - 10, y + 34); } c.stroke();
  // forest
  c.fillStyle = '#020405'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 22) c.lineTo(x, 640 - ((x * 7) % 46) - (x % 44 < 22 ? 36 : 0)); c.lineTo(W, H); c.fill();
}
function jet(c, x, y, s, rot = 0.06) { // Boeing 727 silhouette, nose right, aft stairs down, rim-lit
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const body = '#0d1317', rim = 'rgba(190,230,255,0.9)';
  c.fillStyle = body; c.strokeStyle = rim; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-420, -10); c.lineTo(330, -24); c.quadraticCurveTo(440, -20, 470, 6); c.quadraticCurveTo(440, 30, 330, 30); c.lineTo(-380, 26); c.quadraticCurveTo(-430, 20, -420, -10); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-300, -12); c.lineTo(-400, -170); c.lineTo(-450, -170); c.lineTo(-400, -12); c.fill(); c.stroke();           // fin
  c.beginPath(); c.moveTo(-470, -176); c.lineTo(-360, -176); c.lineTo(-372, -160); c.lineTo(-470, -162); c.fill(); c.stroke();        // T-tail
  c.beginPath(); c.roundRect(-360, -46, 130, 30, 14); c.fill(); c.stroke();                                                         // engine
  c.beginPath(); c.moveTo(20, 8); c.lineTo(-120, 120); c.lineTo(-60, 120); c.lineTo(90, 8); c.fill(); c.stroke();                    // wing
  c.save(); c.translate(-330, 26); c.rotate(0.6); c.fillStyle = '#1c2a30'; c.fillRect(0, -6, 150, 12); c.restore();                  // aft airstair
  c.fillStyle = 'rgba(255,200,120,0.9)'; for (let i = 0; i < 20; i++) c.fillRect(-250 + i * 26, -8, 8, 9);                         // windows
  c.restore();
}
function jumper(c, x, y, s) {
  c.save(); c.translate(x, y); c.rotate(-0.5); c.scale(s, s); c.fillStyle = '#020304'; c.strokeStyle = 'rgba(190,230,255,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, -74, 19, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-27, -54); c.lineTo(27, -54); c.lineTo(22, 14); c.lineTo(-22, 14); c.fill(); c.stroke();
  c.lineCap = 'round'; c.lineWidth = 17; c.strokeStyle = '#020304';
  c.beginPath(); c.moveTo(-18, -46); c.lineTo(-70, -90); c.moveTo(18, -46); c.lineTo(68, -88); c.moveTo(-10, 8); c.lineTo(-30, 70); c.moveTo(10, 8); c.lineTo(40, 64); c.stroke();
  c.fillStyle = '#e8e4dc'; c.beginPath(); c.moveTo(-6, -52); c.lineTo(6, -52); c.lineTo(0, -36); c.fill();
  c.fillStyle = '#3d3424'; c.fillRect(-26, -20, 52, 32); c.restore();
}
function cash(c, n, x0, y0, spread) { for (let i = 0; i < n; i++) { const x = x0 + ((i * 397) % spread) - spread / 2, y = y0 + ((i * 211) % (spread * 0.6)) - spread * 0.3; c.save(); c.translate(x, y); c.rotate(i * 1.3); const s = 0.6 + (i % 4) * 0.15; c.scale(s, s); c.fillStyle = '#6d8a5e'; c.fillRect(-40, -17, 80, 34); c.strokeStyle = '#b9d1a6'; c.lineWidth = 2; c.strokeRect(-35, -12, 70, 24); c.fillStyle = '#cfe0bf'; c.beginPath(); c.ellipse(0, 0, 9, 11, 0, 0, 7); c.fill(); c.restore(); } }
function card(c, x, y, h, rot) {
  const w = (sk.width / sk.height) * h; c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 50; c.shadowOffsetY = 20;
  c.fillStyle = '#efe7d4'; c.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); c.shadowColor = 'transparent'; c.drawImage(sk, -w / 2, -h / 2, w, h);
  const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(20,60,80,0.25)'); g.addColorStop(1, 'rgba(255,120,40,0.18)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  c.restore(); return w;
}
function stampT(c, s, x, y, size, rot = -0.14, col = RED) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; c.letterSpacing = `${size * 0.05}px`; const tw = c.measureText(s).width; c.strokeStyle = col; c.lineWidth = size * 0.08; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.62, tw + size * 0.5, size * 1.22, 10); c.stroke(); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.04); c.restore(); }
function bigText(c, s, x, y, size, col, {align = 'left', stroke = 12} = {}) { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = stroke; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function arrow(c, x1, y1, x2, y2) { c.save(); c.strokeStyle = RED; c.fillStyle = RED; c.lineWidth = 16; c.lineCap = 'round'; c.shadowColor = '#000'; c.shadowBlur = 16; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + 60, (y1 + y2) / 2 - 80, x2, y2); c.stroke(); const a = Math.atan2(y2 - ((y1 + y2) / 2 - 80), x2 - ((x1 + x2) / 2 + 60)); c.beginPath(); c.moveTo(x2 + Math.cos(a) * 30, y2 + Math.sin(a) * 30); c.lineTo(x2 + Math.cos(a + 2.4) * 40, y2 + Math.sin(a + 2.4) * 40); c.lineTo(x2 + Math.cos(a - 2.4) * 40, y2 + Math.sin(a - 2.4) * 40); c.fill(); c.restore(); }
function vignette(c) { const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 820); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }

const variants = {
  A: (c) => { sky(c); jet(c, 420, 160, 0.66); cash(c, 14, 230, 300, 260); jumper(c, 190, 330, 1.1); card(c, 990, 360, 600, 0.05); vignette(c);
    stampT(c, 'NEVER FOUND', 990, 520, 74); bigText(c, '$200,000', 40, 640, 150, YEL); },
  B: (c) => { sky(c); jet(c, 480, 150, 0.72); cash(c, 12, 250, 260, 240); jumper(c, 230, 360, 1.3); card(c, 1030, 380, 560, -0.05); vignette(c);
    bigText(c, 'HE JUMPED.', 40, 650, 150, '#ffffff'); arrow(c, 600, 520, 310, 400); },
  C: (c) => { sky(c, 0.6); jet(c, 330, 130, 0.48); jumper(c, 160, 270, 0.85); cash(c, 8, 170, 250, 200);
    const h = 1250, w = (sk.width / sk.height) * h; c.save(); c.beginPath(); c.rect(560, 0, 720, H); c.clip(); c.drawImage(sk, 930 - w / 2, -170, w, h); const g = c.createLinearGradient(560, 0, 780, 0); g.addColorStop(0, 'rgba(5,10,14,1)'); g.addColorStop(1, 'rgba(5,10,14,0)'); c.fillStyle = g; c.fillRect(560, 0, 220, H); c.restore(); vignette(c);
    bigText(c, 'WHO IS', 40, 520, 140, '#ffffff'); bigText(c, 'HE?', 40, 680, 170, YEL); stampT(c, 'UNSOLVED', 1080, 640, 60, -0.1); },
};
fs.mkdirSync(OUT, {recursive: true});
for (const [k, f] of Object.entries(variants)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.jpg`, cv.toBuffer('image/jpeg', 92)); }
console.log('ok');
