// B2 "Colorful Hand-Drawn" kit for 9:16 story Shorts (The Boring Rich Club).
// usage in studio/work/<slug>/scene.mjs:
//   import { b2 } from '../../lib/b2kit.mjs';
//   const K = await b2(import.meta.url); const { S, E, at, P, D } = K;   // P = palette, D = drawing helpers
//   await K.run([[0, sceneA], [S(2) - 0.15, sceneB], ...], { source: 'Source: ...' });
// Timing comes from segments.json / words.json written by studio/tts.py (captions = display.json words).
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';

export async function b2(sceneUrl, { lead = 0.3, tail = 2.2 } = {}) {
  const require = createRequire(new URL('../package.json', import.meta.url));
  const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
  const R = await import('./draw.mjs');
  GlobalFonts.registerFromPath(new URL('../assets/fonts/NotoSans.ttf', import.meta.url).pathname, 'Sans');
  const { fig, strokePath, circlePts, fillPoly, ramp, pop, ss, lerp, clamp, line } = R;
  const W = 1080, H = 1920, FPS = 30;
  const rd = f => JSON.parse(fs.readFileSync(new URL(f, sceneUrl)));
  const SEG = rd('./segments.json').map(s => ({ ...s, start: s.start + lead, end: s.end + lead }));
  const WORDS = rd('./words.json').map(w => ({ ...w, start: w.start + lead, end: w.end + lead }));
  const S = i => SEG[i].start, E = i => SEG[i].end;
  const norm = s => s.toLowerCase().replace(/[^a-z0-9$%]/g, '');
  const at = (i, w) => { const x = WORDS.find(o => o.start >= SEG[i].start - 0.01 && o.start <= SEG[i].end && norm(o.text).startsWith(norm(w))); return x ? x.start : SEG[i].start; };
  const END = SEG[SEG.length - 1].end + tail;
  const dir = new URL('./', sceneUrl).pathname;

  const P = { PAPER: '#F3EFE6', INK: '#3a3a37', TERRA: '#b86f52', SAGE: '#9fb39a', MUST: '#d9b45f', DUSTY: '#7f9bb3', TAN: '#d8c4a0', IVORY: '#FBF8F1', ROSE: '#e3a89a', GREY: '#a9a59b', DARK: '#4a4f49', GREEN: '#5d7a55', RED: '#a8483a' };
  const { INK, TERRA, SAGE, MUST, DUSTY, TAN, IVORY, ROSE, GREY, DARK } = P;

  // ---------- drawing helpers ----------
  const ink = (ctx, pts, o = {}) => strokePath(ctx, pts, { w: o.w || 3.2, c: o.c || INK, seed: o.seed || 1, amp: o.amp ?? 0.7, close: o.close, prog: o.prog ?? 1 });
  function shape(ctx, pts, fill, seed, o = {}) { fillPoly(ctx, pts, fill, seed, 0.6); ink(ctx, pts, { seed: seed + 1, close: true, w: o.w }); }
  function rect(ctx, x, y, w, h, fill, seed, o) { shape(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, seed, o); }
  function circ(ctx, x, y, r, fill, seed, o = {}) { fillPoly(ctx, circlePts(x, y, r, o.ry || r, 26), fill, seed, 0.4); ink(ctx, circlePts(x, y, r, o.ry || r, 26), { seed: seed + 1, close: true, w: o.w }); }
  function hand(ctx, s, x, y, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.scale || 1, o.scale || 1);
    ctx.font = `normal ${o.size || 110}px Hand`; ctx.fillStyle = o.c || INK; ctx.textAlign = o.align || 'center'; ctx.fillText(s, 0, 0); ctx.restore(); }
  function sans(ctx, s, x, y, o = {}) { const a = o.alpha ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.scale || 1, o.scale || 1);
    ctx.font = `${o.weight || 600} ${o.size || 54}px Sans`; ctx.fillStyle = o.c || INK; ctx.textAlign = o.align || 'center'; ctx.fillText(s, 0, 0); ctx.restore(); }
  const sansW = (ctx, s, size, weight = 600) => { ctx.font = `${weight} ${size}px Sans`; return ctx.measureText(s).width; };
  function heading(ctx, a, b, t0, t, y = 250, o = {}) { // two-tone handwritten heading
    const k1 = ramp(t, t0, 0.35), k2 = ramp(t, t0 + 0.3, 0.35);
    hand(ctx, a, 540, y, { size: o.size || 112, alpha: k1 }); if (b) hand(ctx, b, 540, y + (o.gap || 118), { size: o.size2 || 126, c: TERRA, alpha: k2 });
  }
  function person(ctx, x, y, s, shirt, mood, seed, t, o = {}) {
    const f = fig(ctx, { x, y, s, c: INK, lw: 3.4, mood, seed, t, hair: o.hair ?? false, headFill: o.skin || IVORY, arms: o.arms || [[-22, -10], [22, 10]], legs: o.legs || [[-12, -8], [12, 8]], tilt: o.tilt || 0, look: o.look || 0, lean: o.lean || 0 });
    if (shirt) { const [sx, sy] = f.sh; const pts = [[sx - 24 * s, sy + 4 * s], [sx + 24 * s, sy + 4 * s], [x + 20 * s, y], [x - 20 * s, y]]; fillPoly(ctx, pts, shirt, seed + 90, 0.5); ink(ctx, pts, { seed: seed + 91, close: true, w: 2.6 }); }
    if (o.hat) { const [hx, hy] = f.head, r = f.r; shape(ctx, [[hx - r * .8, hy - r * .7], [hx + r * .8, hy - r * .7], [hx + r * .7, hy - r * 1.5], [hx - r * .7, hy - r * 1.5]], o.hat, seed + 95); line(ctx, hx - r * 1.2, hy - r * .7, hx + r * 1.2, hy - r * .7, { w: 5, seed: seed + 96 }); }
    if (o.hairDo) { const [hx, hy] = f.head, r = f.r; fillPoly(ctx, [...circlePts(hx, hy - r * .25, r * 1.08, r * .85, 20).filter(p => p[1] < hy - r * .2)], o.hairDo, seed + 97, 0.4); }
    if (o.glasses) { const [hx, hy] = f.head, r = f.r; ink(ctx, circlePts(hx - r * .36, hy - r * .08, r * .22, r * .2, 14), { close: true, w: 2.2, seed: seed + 98 }); ink(ctx, circlePts(hx + r * .36, hy - r * .08, r * .22, r * .2, 14), { close: true, w: 2.2, seed: seed + 99 }); }
    return f;
  }
  function desk(ctx, y = 1240) { ctx.fillStyle = TAN; ctx.fillRect(0, y, W, H - y); ink(ctx, [[0, y], [W, y]], { seed: 9, w: 3 });
    for (let i = 1; i < 9; i++) ink(ctx, [[0, y + i * 70], [W, y + i * 70 + 6]], { seed: 10 + i, w: 1.4, c: 'rgba(90,70,40,.25)' }); }
  const walk = (t, a = 20) => [[-a * Math.sin(t * 9) - 4, -8], [a * Math.sin(t * 9) + 4, 8]];
  const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
  function label(ctx, s, x, y, o = {}) { // ivory label with bold sans text (numbers, names)
    const size = o.size || 80, k = o.k ?? 1; if (k <= 0) return; const w = sansW(ctx, s, size, 700) + (o.pad || 70), h = size * 1.55;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k); rect(ctx, -w / 2, -h / 2, w, h, o.fill || IVORY, o.seed || 700, { w: 3 }); sans(ctx, s, 0, size * 0.36, { size, c: o.c || TERRA, weight: 700 }); ctx.restore(); }
  function popLabel(ctx, s, x, y, t0, t, o = {}) { const k = pop(t, t0, 0.4); if (k > 0) label(ctx, s, x, y, { ...o, k }); }
  function counter(ctx, from, to, t0, dur, t, x, y, o = {}) { const v = lerp(from, to, ss(clamp((t - t0) / dur))); if (t < t0 - 0.05) return; label(ctx, (o.f || fmt)(v), x, y, { ...o, k: ramp(t, t0 - 0.05, 0.2) }); }
  function stamp(ctx, s, x, y, t0, t, o = {}) { // rubber stamp slam
    if (t < t0) return; const k = clamp((t - t0) / 0.25), sc = lerp(2.2, 1, ss(k)); const size = o.size || 84; const w = sansW(ctx, s, size, 800) + 60;
    ctx.save(); ctx.globalAlpha *= clamp(k * 3); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(sc, sc);
    ctx.strokeStyle = o.c || TERRA; ctx.lineWidth = 8; ctx.strokeRect(-w / 2, -size * 0.85, w, size * 1.3); sans(ctx, s, 0, size * 0.28, { size, c: o.c || TERRA, weight: 800 }); ctx.restore(); }
  function bubble(ctx, s, x, y, o = {}) { // speech bubble with wrapped sans text; tail toward (tx,ty)
    const size = o.size || 46, maxW = o.maxW || 760, k = o.k ?? 1; if (k <= 0) return;
    const words = s.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (sansW(ctx, tt, size) > maxW - 60 && cur) { lines.push(cur); cur = w; } else cur = tt; }
    lines.push(cur); const bw = Math.min(maxW, Math.max(...lines.map(l => sansW(ctx, l, size))) + 70), bh = lines.length * size * 1.3 + 50;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (o.tx != null) shape(ctx, [[-30, bh / 2 - 6], [30, bh / 2 - 6], [o.tx - x, o.ty - y]], o.fill || IVORY, (o.seed || 800) + 5);
    rect(ctx, -bw / 2, -bh / 2, bw, bh, o.fill || IVORY, o.seed || 800, { w: 3 });
    lines.forEach((l, i) => sans(ctx, l, 0, -bh / 2 + 25 + size * 1.05 + i * size * 1.3, { size, c: o.c || INK, weight: o.weight || 600 }));
    ctx.restore(); }
  function coin(ctx, x, y, r, seed) { circ(ctx, x, y, r, MUST, seed); sans(ctx, '$', x, y + r * 0.35, { size: r * 1.1, c: '#8a6d2c', weight: 800 }); }
  function bill(ctx, x, y, s, seed, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rect(ctx, -70 * s, -34 * s, 140 * s, 68 * s, SAGE, seed, { w: 2.4 }); circ(ctx, 0, 0, 20 * s, '#b9c9b3', seed + 3); sans(ctx, '$', 0, 9 * s, { size: 28 * s, c: '#4e6249', weight: 800 }); ctx.restore(); }
  function paperDoc(ctx, x, y, w, h, seed, o = {}) { rect(ctx, x, y, w, h, o.fill || IVORY, seed, { w: 3 });
    if (o.title) sans(ctx, o.title, x + w / 2, y + 60, { size: o.tsize || 34, weight: 700, c: o.tc || INK });
    for (let i = 0; i < (o.lines ?? 5); i++) ink(ctx, [[x + 40, y + (o.title ? 110 : 60) + i * 40], [x + w - 40 - (i % 3) * 40, y + (o.title ? 110 : 60) + i * 40]], { w: 2, c: GREY, seed: seed + 10 + i }); }
  function calendar(ctx, x, y, top, big, seed, o = {}) { const w = o.w || 300, h = o.h || 300; rect(ctx, x - w / 2, y - h / 2, w, h, IVORY, seed); rect(ctx, x - w / 2, y - h / 2, w, h * 0.28, TERRA, seed + 2);
    sans(ctx, top, x, y - h / 2 + h * 0.19, { size: h * 0.13, c: IVORY, weight: 700 }); sans(ctx, big, x, y + h * 0.27, { size: o.bsize || h * 0.36, weight: 800 }); }
  function building(ctx, x, y, w, h, fill, seed, o = {}) { // y = ground
    rect(ctx, x - w / 2, y - h, w, h, fill, seed); if (o.roof) shape(ctx, [[x - w / 2 - 20, y - h], [x + w / 2 + 20, y - h], [x, y - h - (o.roofH || 90)]], o.roof, seed + 3);
    const cols = o.cols || 3, rows = o.rows || 2; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const ww = w / (cols * 2), wx = x - w / 2 + ww * 0.5 + c * ww * 2 + ww * .25, wy = y - h + 40 + r * (h - 80) / rows; rect(ctx, wx, wy, ww * 1.0, Math.min(70, (h - 120) / rows * 0.6), o.win || IVORY, seed + 10 + r * 5 + c, { w: 2 }); }
    if (o.sign) { label(ctx, o.sign, x, y - h + (o.signY || 0) - 10, { size: o.signSize || 36, c: o.signC || INK, seed: seed + 40 }); }
    if (o.door !== false) rect(ctx, x - 35, y - 110, 70, 110, o.doorC || DARK, seed + 50); }
  function phoneB2(ctx, x, y, s, seed, screen) { const w = 300 * s, h = 560 * s; rect(ctx, x - w / 2, y - h / 2, w, h, DARK, seed);
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 16 * s, y - h / 2 + 30 * s, w - 32 * s, h - 70 * s); ctx.clip(); ctx.fillStyle = '#ece8de'; ctx.fillRect(x - w / 2, y - h / 2, w, h); if (screen) screen(x, y, w - 32 * s, h - 70 * s); ctx.restore(); }
  function jar(ctx, x, y, w, h, fillK, seed, o = {}) { // y = bottom
    const lv = h * clamp(fillK); if (lv > 0) { ctx.save(); ctx.fillStyle = o.fill || MUST; ctx.fillRect(x - w / 2 + 6, y - lv, w - 12, lv - 4); ctx.restore();
      for (let i = 0; i < Math.floor(lv / 26); i++) ink(ctx, [[x - w / 2 + 14, y - 14 - i * 26], [x + w / 2 - 14, y - 14 - i * 26]], { w: 1.6, c: 'rgba(120,90,30,.45)', seed: seed + 30 + i }); }
    ink(ctx, [[x - w / 2, y - h], [x - w / 2, y - 10], [x - w / 2 + 14, y], [x + w / 2 - 14, y], [x + w / 2, y - 10], [x + w / 2, y - h]], { seed, w: 3.5 });
    rect(ctx, x - w / 2 - 8, y - h - 26, w + 16, 26, TERRA, seed + 5); if (o.label) label(ctx, o.label, x, y - h / 2, { size: o.lsize || 34, c: INK, seed: seed + 9 }); }
  function arrow(ctx, x1, y1, x2, y2, o = {}) { const prog = o.prog ?? 1; const ex = lerp(x1, x2, prog), ey = lerp(y1, y2, prog); ink(ctx, [[x1, y1], [ex, ey]], { w: o.w || 5, c: o.c || INK, seed: o.seed || 900 });
    if (prog > 0.95) { const a = Math.atan2(y2 - y1, x2 - x1), L = 26; ink(ctx, [[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], { w: o.w || 5, c: o.c || INK, seed: (o.seed || 900) + 1 }); } }
  function cross(ctx, x, y, r, t0, t, o = {}) { const k1 = ramp(t, t0, 0.15), k2 = ramp(t, t0 + 0.12, 0.15); if (k1 > 0) ink(ctx, [[x - r, y - r], [x + r, y + r]], { w: o.w || 12, c: o.c || P.RED, prog: k1, seed: 950 }); if (k2 > 0) ink(ctx, [[x + r, y - r], [x - r, y + r]], { w: o.w || 12, c: o.c || P.RED, prog: k2, seed: 951 }); }
  function tick(ctx, x, y, r, t0, t, o = {}) { const k = ramp(t, t0, 0.25); if (k > 0) ink(ctx, [[x - r, y], [x - r * 0.3, y + r * 0.7], [x + r, y - r * 0.8]], { w: o.w || 12, c: o.c || P.GREEN, prog: k, seed: 960 }); }
  function shake(ctx, t, t0, amp = 14, dur = 0.35) { const k = clamp((t - t0) / dur); if (k <= 0 || k >= 1) return; const a = amp * (1 - k); ctx.translate(Math.sin(t * 90) * a, Math.cos(t * 77) * a); }
  function sparkle(ctx, x, y, t, seed = 1) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * 2, r = 40 + 8 * Math.sin(t * 6 + i); line(ctx, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, x + Math.cos(a) * r, y + Math.sin(a) * r, { w: 4, c: MUST, seed: seed + i }); } }
  const D = { ink, shape, rect, circ, hand, sans, sansW, heading, person, desk, walk, fmt, label, popLabel, counter, stamp, bubble, coin, bill, paperDoc, calendar, building, phoneB2, jar, arrow, cross, tick, shake, sparkle, fig, line, circlePts, fillPoly, strokePath, ramp, pop, ss, lerp, clamp };

  // ---------- captions (exact spoken words, display.json) ----------
  const CUES = (() => { const cues = []; let cur = [];
    const flush = () => { if (cur.length) { cues.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map(w => w.text).join(' ') }); cur = []; } };
    for (const w of WORDS) { cur.push(w); const tt = cur.map(x => x.text).join(' '); if (/[.?!:,]$/.test(w.text) || cur.length >= 4 || tt.length > 22) flush(); }
    flush(); cues.forEach((c, i) => { const nx = cues[i + 1]; c.end = Math.min(nx ? nx.start - 0.02 : c.end + 0.8, c.end + 0.6); }); return cues; })();

  async function run(SCENES, { source = '', endLine = 'THE BORING RICH CLUB' } = {}) {
    const last = SEG.length - 1;
    function drawFrame(ctx, t) {
      ctx.fillStyle = P.PAPER; ctx.fillRect(0, 0, W, H);
      let idx = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) idx = i;
      const draw = (j, alpha) => { const [t0, fn] = SCENES[j]; const nx = SCENES[j + 1] ? SCENES[j + 1][0] : END;
        const z = 1 + 0.045 * ss(clamp((t - t0) / Math.max(1, nx - t0))); // slow camera push-in per scene
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); fn(ctx, t); ctx.restore(); };
      const k = idx ? ss((t - SCENES[idx][0]) / 0.22) : 1;
      if (k < 1 && idx) draw(idx - 1, 1);
      if (k < 1 && idx) { ctx.save(); ctx.fillStyle = P.PAPER; ctx.globalAlpha = k; ctx.fillRect(0, 0, W, 1500); ctx.restore(); }
      draw(idx, k);
      // brand + source at the end
      if (t > E(last) + 0.15) { const kk = ramp(t, E(last) + 0.15, 0.3);
        ctx.save(); ctx.globalAlpha = kk; ctx.fillStyle = 'rgba(243,239,230,.86)'; ctx.fillRect(0, 1380, W, 140); ctx.restore();
        hand(ctx, endLine, 540, 1440, { size: 62, c: TERRA, alpha: kk });
        if (source) { const sw = sansW(ctx, source, 25, 500); sans(ctx, source, 540, 1495, { size: 25 * Math.min(1, 1010 / sw), c: '#6b665c', weight: 500, alpha: kk }); } }
      const c = CUES.find(c => t >= c.start - 0.05 && t <= c.end);
      if (c) { const size = 60, y = 1600; const ws = c.text.split(' '); ctx.font = `700 ${size}px Sans`;
        const gap = ctx.measureText(' ').width, wd = ws.map(w => ctx.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
        const kp = clamp((t - c.start + 0.05) / 0.12), sc = 0.9 + 0.1 * ss(kp);
        ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
        ctx.save(); ctx.fillStyle = IVORY; ctx.shadowColor = 'rgba(0,0,0,.10)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.roundRect(-tot / 2 - 34, -66, tot + 68, 96, 18); ctx.fill(); ctx.restore();
        let x = -tot / 2; ws.forEach((w, i) => { sans(ctx, w, x, 0, { size, align: 'left', weight: 700, c: /[0-9$%]/.test(w) ? TERRA : '#2f2d29' }); x += wd[i] + gap; });
        ctx.restore(); }
    }
    const canvas = createCanvas(W, H); const ctx = canvas.getContext('2d');
    const args = process.argv.slice(2);
    if (args[0] === '--stills') {
      for (const t of args.slice(1).map(Number)) { drawFrame(ctx, t); fs.writeFileSync(`${dir}st-${String(t.toFixed(1)).padStart(5, '0')}.png`, canvas.toBuffer('image/png')); }
      return;
    }
    if (args[0] === '--grid') { // contact sheet of n frames for quick review
      const n = Number(args[1] || 12), cols = 6, rows = Math.ceil(n / cols), sw = 270, sh = 480;
      const sheet = createCanvas(cols * sw, rows * sh), sc = sheet.getContext('2d');
      for (let i = 0; i < n; i++) { const t = 0.4 + (END - 1) * i / (n - 1); drawFrame(ctx, t); sc.drawImage(canvas, (i % cols) * sw, Math.floor(i / cols) * sh, sw, sh); sc.fillStyle = '#000'; sc.font = '20px Sans'; sc.fillText(t.toFixed(1), (i % cols) * sw + 6, Math.floor(i / cols) * sh + 22); }
      fs.writeFileSync(`${dir}grid.png`, sheet.toBuffer('image/png')); console.log('grid', `${dir}grid.png`); return;
    }
    const out = dir + 'picture.mp4';
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let n = 0; n < Math.round(END * FPS); n++) { drawFrame(ctx, n / FPS); const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', out, END.toFixed(2));
  }
  return { R, W, H, SEG, WORDS, S, E, at, END, run, P, D, CUES };
}
