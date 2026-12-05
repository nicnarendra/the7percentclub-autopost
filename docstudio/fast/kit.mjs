// Fast documentary renderer: frames drawn with @napi-rs/canvas and piped straight into ffmpeg
// (same approach as the finance channels). No browser, no screenshots.
import {createCanvas, loadImage, GlobalFonts} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import fs from 'fs';

export const W = 1920, H = 1080, FPS = 30;
const FD = new URL('../fonts/', import.meta.url).pathname;
GlobalFonts.registerFromPath(FD + 'Oswald.ttf', 'Oswald');
GlobalFonts.registerFromPath(FD + 'CourierPrime.ttf', 'Courier Prime');
GlobalFonts.registerFromPath(FD + 'CourierPrimeBold.ttf', 'Courier Prime Bold');
GlobalFonts.registerFromPath(FD + 'Cinzel.ttf', 'Cinzel');
GlobalFonts.registerFromPath(FD + 'EBGaramond.ttf', 'EB Garamond');
GlobalFonts.registerFromPath(FD + 'FellItalic.ttf', 'Fell');
GlobalFonts.registerFromPath(FD + 'SpaceGrotesk.ttf', 'Space Grotesk');
GlobalFonts.registerFromPath(FD + 'JetBrainsMono.ttf', 'JetBrains Mono');

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, t0, d) => clamp01((t - t0) / d);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t) => t * t;
export const easeInOut = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function timer(t) {
  const seg = (id) => t.segments.find((s) => s.id === id);
  return {
    L: (id) => seg(id).start, E: (id) => seg(id).end, end: t.total_duration,
    W: (id, word) => { const s = seg(id); const i = s.vo.toLowerCase().indexOf(word.toLowerCase()); return s.start + (s.duration * Math.max(0, i)) / s.vo.length; },
  };
}

export const img = (p) => loadImage(fs.readFileSync(p));

// Draw an image covering (or fitting) the frame with a slow zoom/pan. p = 0..1 progress.
export function kenBurns(ctx, im, p, {from = 1, to = 1.12, fx = [0, 0], tx = [0, 0], fit = 'cover', bg} = {}) {
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }
  const e = easeInOut(clamp01(p));
  const base = fit === 'cover' ? Math.max(W / im.width, H / im.height) : Math.min(W / im.width, H / im.height);
  const s = base * lerp(from, to, e);
  const dx = (lerp(fx[0], tx[0], e) / 100) * W, dy = (lerp(fx[1], tx[1], e) / 100) * H;
  const w = im.width * s, h = im.height * s;
  ctx.drawImage(im, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h);
}

export function text(ctx, str, x, y, {font = 'Oswald', size = 100, weight = 700, color = '#fff', align = 'center', track = 0, alpha = 1, baseline = 'alphabetic'} = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px "${font}"`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
  if (track) ctx.letterSpacing = `${track}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// Rise-in: alpha + upward slide, returns [alpha, dy].
export const rise = (lt, delay = 0) => [clamp01((lt - delay) / 0.35), 40 * (1 - easeOut(clamp01((lt - delay) / 0.5)))];

export function stamp(ctx, str, x, y, lt, {size = 110, rot = -8, color = '#d23a2e', font = 'Oswald'} = {}) {
  if (lt < 0) return;
  const sc = lerp(2.2, 1, easeIn(clamp01(lt / 0.18)));
  ctx.save();
  ctx.translate(x, y); ctx.rotate((rot * Math.PI) / 180); ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp01(lt / 0.1) * 0.92;
  ctx.font = `700 ${size}px "${font}"`; ctx.letterSpacing = `${size * 0.04}px`;
  const tw = ctx.measureText(str.toUpperCase()).width;
  const pw = tw + size * 0.5, ph = size * 1.2;
  ctx.strokeStyle = color; ctx.lineWidth = size * 0.07;
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 8); ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str.toUpperCase(), 0, size * 0.04);
  ctx.restore();
}

export const counter = (lt, value, dur = 1.2) => Math.round(value * easeOut(clamp01(lt / dur)));
export const fmt = (n) => n.toLocaleString('en-US');

// Captions: same phrase-chunking as before.
export function captions(ctx, timing, t, {font = 'Oswald', weight = 500, size = 50, bg = 'rgba(0,0,0,0.65)', color = '#f4efe6', words = 6} = {}) {
  let shown = '';
  for (const s of timing.segments) {
    if (t < s.start || t > s.end + 0.15) continue;
    const ws = s.caption.split(' '); const ch = [];
    for (let i = 0; i < ws.length; i += words) ch.push(ws.slice(i, i + words).join(' '));
    if (ch.length > 1 && ch[ch.length - 1].split(' ').length < 3) { const l = ch.pop(); ch[ch.length - 1] += ' ' + l; }
    const tot = ch.reduce((a, c) => a + c.length, 0); let acc = s.start;
    for (const c of ch) { const d = (s.duration * c.length) / tot; if (t >= acc && t < acc + d + 0.15) shown = c; acc += d; }
  }
  if (!shown) return;
  ctx.save();
  ctx.font = `${weight} ${size}px "${font}"`;
  const tw = ctx.measureText(shown).width, pad = 26, y = H - 90;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - pad, y - size - 12, tw + pad * 2, size + 30, 10); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(shown, W / 2, y);
  ctx.restore();
}

// Grain (4 pre-made noise tiles, cycled) + vignette, built once.
export async function makeFinish(grainDir, {grain = 0.09, vignette = 0.6} = {}) {
  const tiles = [];
  for (let i = 0; i < 4; i++) tiles.push(await img(`${grainDir}/grain${i}.png`));
  const v = createCanvas(W, H); const vc = v.getContext('2d');
  const g = vc.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vignette})`);
  vc.fillStyle = g; vc.fillRect(0, 0, W, H);
  return (ctx, n) => {
    ctx.save(); ctx.globalAlpha = grain * 0.6; ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(tiles[n % 4], 0, 0, W, H); ctx.restore();
    ctx.drawImage(v, 0, 0);
  };
}

// Beats: {from, to, fade, draw(ctx, lt)}; each is drawn with its fade alpha.
export async function render({beats, duration, out, background, overlay, stills}) {
  const canvas = createCanvas(W, H); const ctx = canvas.getContext('2d');
  const drawFrame = (t, n) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    background(ctx, t);
    for (const b of beats) {
      if (t < b.from || t >= b.to) continue;
      const f = b.fade ?? 0.4, lt = t - b.from;
      const a = Math.min(clamp01(lt / f), clamp01((b.to - t) / f));
      ctx.save(); ctx.globalAlpha = a; b.draw(ctx, lt, t); ctx.restore();
    }
    overlay(ctx, t, n);
  };
  if (stills) {
    for (const s of stills) { drawFrame(s, Math.round(s * FPS)); fs.writeFileSync(`${out}-${s}.png`, canvas.toBuffer('image/png')); }
    return;
  }
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const N = Math.round(duration * FPS);
  for (let n = 0; n < N; n++) {
    drawFrame(n / FPS, n);
    const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
}
