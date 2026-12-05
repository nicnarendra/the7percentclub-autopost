// YouTube thumbnail generator (1280x720). node fast/thumb.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs'; // registers fonts
const R = new URL('..', import.meta.url).pathname, OUT = process.argv[2];
const W = 1280, H = 720, RED = '#e0322a', YEL = '#ffd23a';
const L = async (f) => loadImage(fs.readFileSync(R + 'fast/assets/alcatraz/' + f + '.jpg'));
const isl = await L('A01'), dh = await L('A02'), mo = await L('A03'), ja = await L('A04'), cl = await L('A05');
const sk = dh;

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


function photo(c, im, x, y, w, h, {grade = true} = {}) { const s = Math.max(w / im.width, h / im.height); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); if (grade) { c.fillStyle = 'rgba(10,25,45,0.35)'; c.fillRect(x, y, w, h); } c.restore(); }
function mug(c, im, x, y, h, rot) { const w = (im.width / im.height) * h; c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 40; c.fillStyle = '#efe7d4'; c.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24); c.shadowColor = 'transparent'; c.filter = 'grayscale(1) contrast(1.2)'; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
function bayNight(c) { photo(c, isl, 0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(5,10,25,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
const variants = {
  A: (c) => { bayNight(c); mug(c, mo, 760, 300, 300, -0.06); mug(c, ja, 1010, 250, 200, 0.05); mug(c, cl, 1120, 470, 230, -0.03); vignette(c);
    stampT(c, 'MISSING', 980, 600, 70); bigText(c, 'DID THEY', 40, 470, 130, '#ffffff'); bigText(c, 'SURVIVE?', 40, 630, 165, YEL); },
  B: (c) => { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, H); photo(c, dh, 560, 0, 720, H, {grade: false}); const g = c.createLinearGradient(560, 0, 760, 0); g.addColorStop(0, 'rgba(11,11,13,1)'); g.addColorStop(1, 'rgba(11,11,13,0)'); c.fillStyle = g; c.fillRect(560, 0, 200, H); vignette(c);
    bigText(c, 'NOT A', 40, 330, 150, '#ffffff'); bigText(c, 'REAL', 40, 490, 160, YEL); bigText(c, 'HEAD.', 40, 650, 160, YEL); arrow(c, 520, 300, 820, 260); },
  C: (c) => { bayNight(c); c.save(); c.translate(380, 560); c.fillStyle = '#2d2a22'; c.beginPath(); c.ellipse(0, 0, 240, 40, -0.05, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = '#05070a'; c.beginPath(); c.arc(-110 + i * 110, -62, 24, 0, 7); c.fill(); c.fillRect(-130 + i * 110, -42, 40, 44); } c.restore(); vignette(c);
    bigText(c, 'ESCAPED', 40, 200, 150, '#ffffff'); bigText(c, 'ALCATRAZ', 40, 350, 150, YEL); stampT(c, 'NEVER FOUND', 980, 560, 66, -0.1); },
};

function letterCard(c, x, y, w, h, rot, lines) { c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 50; c.fillStyle = '#efe9dc'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(80,110,160,0.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-w / 2 + 30, -h / 2 + 70 + i * 58); c.lineTo(w / 2 - 30, -h / 2 + 70 + i * 58); c.stroke(); }
  c.font = '700 54px "Courier Prime Bold"'; c.fillStyle = '#1d2a55'; lines.forEach((l, i) => c.fillText(l, -w / 2 + 40, -h / 2 + 120 + i * 70)); c.restore(); }
variants.D = (c) => { bayNight(c); letterCard(c, 860, 330, 700, 460, 0.04, ['"Yes we all', 'made it that', 'night but', 'barely!"']); mug(c, ja, 1150, 560, 190, -0.08); vignette(c);
  bigText(c, 'THE LETTER', 40, 140, 110, '#ffffff'); bigText(c, '51 YEARS', 40, 560, 120, YEL); bigText(c, 'LATER', 40, 680, 120, YEL); stampT(c, '1962 → 2013', 300, 300, 60, -0.08); };
variants.E = (c) => { bayNight(c); c.save(); c.translate(260, 420); c.rotate(-0.5); c.fillStyle = '#d7dbe0'; c.fillRect(0, -18, 420, 36); c.beginPath(); c.ellipse(-40, 0, 80, 52, 0, 0, 7); c.fill(); c.restore();
  c.fillStyle = '#ece6d6'; c.beginPath(); c.roundRect(150, 520, 260, 130, 40); c.fill(); vignette(c);
  bigText(c, 'SPOONS', 560, 250, 130, '#ffffff'); bigText(c, '+ SOAP', 560, 390, 130, YEL); bigText(c, '= ESCAPE', 560, 530, 130, YEL); stampT(c, 'ALCATRAZ · 1962', 860, 640, 52, -0.06); };
fs.mkdirSync(OUT, {recursive: true});
for (const [k, f] of Object.entries(variants)) { const cv = createCanvas(W, H), c = cv.getContext('2d'); f(c); fs.writeFileSync(`${OUT}/thumb-${k}.jpg`, cv.toBuffer('image/jpeg', 92)); }
console.log('ok');
