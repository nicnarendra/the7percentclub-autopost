// Preview every look in fast/actors.mjs on one sheet: node docstudio/tools/look_sheet.mjs out.png
// Each tile: a room, four people in different actions, the look's texture on top.
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {actor, POSES, STYLES, LOOKS, setLook, lookOverlay} from '../fast/actors.mjs';
const W = 1920, H = 1080, names = Object.keys(LOOKS), cols = 3, s = 0.5;
const sheet = createCanvas(W * s * cols, H * s * Math.ceil(names.length / cols)); const sc = sheet.getContext('2d');
const bgs = {classic: ['#2a2d33', '#16181c'], noir: ['#1b1d21', '#07080a'], cutout: ['#c9a66b', '#a8844c'], sketch: ['#f4efe3', '#e6dfcf'], painted: ['#6b4f3a', '#2e2219'], woodcut: ['#efe4cf', '#e2d4b8']};
names.forEach((n, i) => {
  setLook(n); const cv = createCanvas(W, H), c = cv.getContext('2d'); const [a, b] = bgs[n] || bgs.classic;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 820, W, 260);
  actor(c, 360, 900, 460, POSES.walk(0.8), STYLES.agent);
  actor(c, 760, 900, 440, POSES.phone(), STYLES.officer, {face: 'left'});
  actor(c, 1180, 900, 450, POSES.argue(0.3), STYLES.scientist);
  actor(c, 1560, 900, 450, POSES.headInHands(), STYLES.prisoner2, {face: 'left'});
  lookOverlay(c, W, H, 0);
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, 90); c.fillStyle = '#fff'; c.font = 'bold 56px sans-serif'; c.fillText(n.toUpperCase(), 40, 66);
  sc.drawImage(cv, (i % cols) * W * s, Math.floor(i / cols) * H * s, W * s, H * s);
});
fs.writeFileSync(process.argv[2] || 'looks.png', sheet.toBuffer('image/png')); console.log('wrote', process.argv[2] || 'looks.png');
