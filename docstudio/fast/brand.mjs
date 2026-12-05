// The Fileroom brand kit: profile picture, banner, watermark. node fast/brand.mjs <outdir>
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import './kit.mjs';
const R = new URL('..', import.meta.url).pathname, OUT = process.argv[2]; fs.mkdirSync(OUT, {recursive: true});
const RED = '#d23a2e', MANILA = '#d9b77a', MANILA2 = '#c49d5c', INK = '#141414', PAPER = '#efe7d4';
const L = async (f) => loadImage(fs.readFileSync(R + 'fast/assets/crime/' + f + '.jpg'));
const [skA, skB, ticket, money] = await Promise.all(['sketchA', 'sketchB', 'ticket', 'money'].map(L));

function folder(c, x, y, w, {tabText = 'F'} = {}) { // manila folder with tab and red stamp letter
  const h = w * 0.74; c.save(); c.translate(x, y);
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = w * 0.08; c.shadowOffsetY = w * 0.03;
  c.fillStyle = MANILA2; c.beginPath(); c.moveTo(-w / 2, -h / 2 + w * 0.08); c.lineTo(-w / 2, -h / 2 - w * 0.02); c.lineTo(-w / 2 + w * 0.36, -h / 2 - w * 0.02); c.lineTo(-w / 2 + w * 0.42, -h / 2 + w * 0.08); c.closePath(); c.fill();
  c.beginPath(); c.roundRect(-w / 2, -h / 2 + w * 0.06, w, h, w * 0.03); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = PAPER; c.fillRect(-w / 2 + w * 0.06, -h / 2 + w * 0.02, w * 0.84, h * 0.4);
  c.fillStyle = MANILA; c.beginPath(); c.roundRect(-w / 2, -h / 2 + w * 0.16, w, h - w * 0.1, w * 0.03); c.fill();
  c.strokeStyle = RED; c.lineWidth = w * 0.035; const sz = w * 0.5; c.beginPath(); c.roundRect(-sz / 2, -h / 2 + w * 0.26, sz, sz * 0.92, w * 0.04); c.stroke();
  c.font = `700 ${w * 0.44}px "Oswald"`; c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tabText, 0, -h / 2 + w * 0.26 + sz * 0.48);
  c.restore();
}
function texture(c, W, H, base = '#15161a') { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${((i * 7919) % 100) / 9000})`; c.fillRect((i * 7919) % W, (i * 104729) % H, 2, 2); } }

// ---- profile picture 800x800 (shows as a circle) ----
{ const W = 800, cv = createCanvas(W, W), c = cv.getContext('2d'); texture(c, W, W, '#121317');
  const g = c.createRadialGradient(400, 380, 50, 400, 400, 420); g.addColorStop(0, 'rgba(255,220,160,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, W);
  folder(c, 400, 420, 470); fs.writeFileSync(OUT + '/fileroom-profile-800.png', cv.toBuffer('image/png')); }

// ---- watermark 150x150 transparent ----
{ const cv = createCanvas(150, 150), c = cv.getContext('2d'); folder(c, 75, 80, 118); fs.writeFileSync(OUT + '/fileroom-watermark-150.png', cv.toBuffer('image/png')); }

// ---- banner 2560x1440 (safe area 1546x423 centred) ----
{ const W = 2560, H = 1440, cv = createCanvas(W, H), c = cv.getContext('2d'); texture(c, W, H, '#17181c');
  const card = (im, x, y, h, r, tag) => { const w = (im.width / im.height) * h; c.save(); c.translate(x, y); c.rotate(r); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 40; c.fillStyle = PAPER; c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 70); c.shadowColor = 'transparent'; c.drawImage(im, -w / 2, -h / 2, w, h); c.font = '400 24px "Courier Prime"'; c.fillStyle = '#2b2722'; c.textAlign = 'left'; c.fillText(tag, -w / 2, h / 2 + 40); c.fillStyle = RED; c.beginPath(); c.arc(0, -h / 2 - 2, 10, 0, 7); c.fill(); c.restore(); return [x, y - h / 2]; };
  const pins = [card(skA, 300, 560, 420, -0.06, 'EXHIBIT A'), card(ticket, 720, 980, 260, 0.05, 'EXHIBIT B'), card(money, 1960, 1000, 240, -0.04, 'EXHIBIT C'), card(skB, 2300, 540, 400, 0.07, 'EXHIBIT D')];
  c.strokeStyle = RED; c.lineWidth = 4; c.beginPath(); c.moveTo(...pins[0]); c.quadraticCurveTo(1280, 380, pins[3][0], pins[3][1]); c.moveTo(...pins[1]); c.quadraticCurveTo(1280, 1160, pins[2][0], pins[2][1]); c.stroke();
  const v = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1500); v.addColorStop(0, 'rgba(10,10,12,0.92)'); v.addColorStop(0.45, 'rgba(10,10,12,0.62)'); v.addColorStop(1, 'rgba(10,10,12,0.05)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.font = '700 150px "Oswald"'; c.letterSpacing = '10px'; const tw = c.measureText('THE FILEROOM').width; const gx = W / 2 - (tw + 200) / 2;
  folder(c, gx + 80, 705, 170);
  c.fillStyle = '#efe7d4'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('THE FILEROOM', gx + 200, 750);
  c.letterSpacing = '4px'; c.font = '700 40px "Courier Prime Bold"'; c.fillStyle = '#d9c27a'; c.textAlign = 'center'; c.fillText('UNSOLVED CASES · REAL EVIDENCE', W / 2 + 100, 822);
  c.letterSpacing = '2px'; c.font = '400 34px "Courier Prime"'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('NEW FILE EVERY TUESDAY & SATURDAY', W / 2, 920);
  fs.writeFileSync(OUT + '/fileroom-banner-2560x1440.jpg', cv.toBuffer('image/jpeg', 92));
  // preview with safe areas
  c.strokeStyle = 'rgba(0,255,120,0.8)'; c.lineWidth = 4; c.strokeRect((W - 1546) / 2, (H - 423) / 2, 1546, 423); c.strokeStyle = 'rgba(255,200,0,0.7)'; c.strokeRect(0, (H - 423) / 2, W, 423);
  fs.writeFileSync('/tmp/banner-guides.jpg', cv.toBuffer('image/jpeg', 70)); }
console.log('ok');
