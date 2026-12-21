// Great Train Robbery: beat renderer for the standalone Short. Case scenes use the t_ prefix.
// node fast/trainrobbery.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('noir'); // black silhouettes and one red light for a night robbery on a railway (rule 7; recent long looks: classic, painted)
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';
const IM = {}; { const dir = R + 'fast/assets/trainrobbery/'; for (const f of fs.readdirSync(dir)) if (/\.(jpg|png)$/.test(f)) IM[f.replace(/\.(jpg|png)$/, '')] = await img(dir + f); }
const finish = await makeFinish(R + 'public/sfx', {grain: 0.07, vignette: 0.42});

// ---------- shared helpers and cards (same as the other case files) ----------
const big = (c, s, x, y, size, color = TXT, alpha = 1, track = 4) => text(c, s, x, y, {size, color, alpha, track});
const mono = (c, s, x, y, size, color = TXT, alpha = 1, align = 'center', bold = false) =>
  text(c, s, x, y, {font: bold ? 'Courier Prime Bold' : 'Courier Prime', weight: 400, size, color, alpha, align, track: 1});
function bg(c) {
  const g = c.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#202124'); g.addColorStop(1, '#0b0b0d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
const settle = (lt) => easeOut(clamp01(lt / 0.27)); // ~8 frames: slide + de-blur ("Ken Burns 2.0")
function focusMark(c, x, y, r, lt, t0 = 0.9) { // guide the eye: darken surroundings, draw a red circle on
  const a = clamp01((lt - t0) / 0.5); if (a <= 0) return;
  c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x, y, r * 0.9, x, y, r * 3.2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.34)'); c.fillStyle = g; c.fillRect(x - 4000, y - 4000, 8000, 8000); c.restore();
  const p = easeOut(clamp01((lt - t0 - 0.2) / 0.45)); if (p <= 0) return;
  c.save(); c.strokeStyle = RED; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, r * 1.1, r * 0.95, -0.1, -1.9, -1.9 + p * 6.6); c.stroke(); c.restore();
}
function evidence(c, lt, image, tag, {rot = -2, x = 0, y = 0, maxW = 1150, maxH = 640, focus = null} = {}) {
  const s = Math.min(maxW / image.width, maxH / image.height); const w = image.width * s, h = image.height * s;
  const pad = 18, cw = w + pad * 2, ch = h + pad + 70;
  const dy = 70 * (1 - settle(lt)), sc = lerp(1, 1.05, clamp01(lt / 8)); const bl = 22 * (1 - settle(lt));
  c.save(); c.translate(W / 2 + x, H * 0.45 + y + dy); c.rotate((rot * Math.PI) / 180); c.scale(sc, sc); if (bl > 0.5) c.filter = `blur(${bl.toFixed(1)}px)`;
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 60; c.shadowOffsetY = 30;
  c.fillStyle = PAPER; c.fillRect(-cw / 2, -ch / 2, cw, ch); c.shadowColor = 'transparent';
  c.drawImage(image, -cw / 2 + pad, -ch / 2 + pad, w, h);
  c.font = '400 26px "Courier Prime"'; c.fillStyle = INK; c.textAlign = 'left'; { const tw = c.measureText(tag).width, av = cw - 40; if (tw <= av) c.fillText(tag, -cw / 2 + 22, ch / 2 - 22); else { c.restore(); c.save(); c.translate(W / 2 + x, H * 0.45 + y + dy); c.scale(sc, sc); c.font = '400 26px "Courier Prime"'; const ty = ch / 2 + 46; c.globalAlpha *= clamp01(lt / 0.4); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(-tw / 2 - 18, ty - 28, tw + 36, 40); c.fillStyle = PAPER; c.textAlign = 'center'; c.fillText(tag, 0, ty); c.rotate((rot * Math.PI) / 180); } }
  c.save(); c.translate(cw * -0.05, -ch / 2); c.rotate(-0.07); c.fillStyle = 'rgba(230,220,190,0.75)'; c.fillRect(0, -17, 120, 34); c.restore();
  c.filter = 'none'; if (focus) focusMark(c, -cw / 2 + pad + focus[0] * w, -ch / 2 + pad + focus[1] * h, focus[2] * w, lt);
  c.restore();
}
function label(c, s, lt) { if (!s) return; // top-left typewritten label bar
  const n = Math.floor(Math.max(0, lt - 0.3) * 40); if (n <= 0) return;
  c.save(); c.font = '400 28px "Courier Prime"'; const tw = c.measureText(s).width;
  const lx = SHORT ? 270 : 70; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(lx, 70, tw + 40, 52); c.fillStyle = RED; c.fillRect(lx, 70, 6, 52);
  c.fillStyle = TXT; c.textAlign = 'left'; c.fillText(s.slice(0, n), lx + 22, 106); c.restore();
}
const poly = (c, pts, fill, stroke, lw = 2) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const S = {
  photo: (c, lt, v, d) => { const kb = v.kb || [1.05, 1.18, [0, 0], [-2, 0]]; const e = settle(lt); c.save(); c.translate(0, 60 * (1 - e)); if (e < 0.97) c.filter = `blur(${(24 * (1 - e)).toFixed(1)}px)`;
    kenBurns(c, IM[v.img], lt / d, {from: kb[0] + 0.04 * (1 - e), to: kb[1], fx: kb[2], tx: kb[3]}); c.restore(); if (v.focus) focusMark(c, v.focus[0] * W, v.focus[1] * H, v.focus[2] * W, lt); c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, 0, W, H); label(c, v.label, lt); if (v.tag) tag(c, v.tag, W / 2, 965, lt - 0.3, {size: 40}); if (v.title) { const [a, dy] = rise(lt, 0.4); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 30; big(c, v.title, W / 2, 560 + dy, 150, TXT, a, 6); c.restore(); } },
  archive: (c, lt, v, d) => S.evidence(c, lt, {...v, rot: v.rot ?? 1.2}, d), // newspaper page, FBI file, court record
  realmap: (c, lt, v, d) => { // real OpenStreetMap map (fast/realmap.mjs); zoom + at: bring one part of it closer for the small Shorts window
    if (!v.zoom) return realmap(c, lt, v, d, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(v.zoom, v.zoom); c.translate(-v.at[0], -v.at[1]); realmap(c, lt, v, d, W, H); c.restore();
    text(c, '© OpenStreetMap contributors', 1660, H - 24, {font: 'Courier Prime Bold', weight: 400, size: 24, color: '#222', alpha: 0.9, align: 'right'}); },
  evidence: (c, lt, v, d) => {
    bg(c); const side = v.side; evidence(c, lt, IM[v.img], v.tag, {rot: v.rot ?? -2, x: v.x ?? (side ? -400 : 0), maxW: side ? 700 : 1150, focus: v.focus});
    if (side) side.forEach((s, i) => { const [a, dy] = rise(lt, 0.4 + i * Math.min(0.9, (d - 1) / side.length)); big(c, s, 1380, 330 + i * 120 + dy, 72, i % 2 ? TXT : GOLD, a); });
    if (v.stamp) stamp(c, v.stamp, W / 2 + (v.x ?? 0), H * 0.45, lt - Math.min(1.2, d * 0.35), {size: 130, rot: -9});
  },
  big: (c, lt, v, d) => {
    if (v.bg) { S[v.bg.t](c, lt, v.bg, d); c.fillStyle = 'rgba(8,8,10,0.6)'; c.fillRect(0, 0, W, H); } else bg(c); const two = v.text2 && !v.strike; let [a, dy] = rise(lt, 0.1);
    if (v.sub) mono(c, v.sub, W / 2, two ? 290 : 360, 36, RED, clamp01((lt - 0.5) / 0.4), 'center', true);
    const y1 = two ? 500 : 560; const sz = Math.min(190, 1750 / (v.text.length * 0.55));
    big(c, v.text, W / 2, y1 + dy, sz, TXT, a, 6);
    if (v.strike) { const p = easeOut(clamp01((lt - 0.8) / 0.4)); c.save(); c.font = `700 ${sz}px "Oswald"`; const tw = c.measureText(v.text).width + v.text.length * 6; c.strokeStyle = RED; c.lineWidth = 14; c.beginPath(); c.moveTo(W / 2 - tw / 2, y1 - sz * 0.35); c.lineTo(W / 2 - tw / 2 + tw * p, y1 - sz * 0.35); c.stroke(); c.restore(); [a, dy] = rise(lt, 1.4); big(c, v.text2, W / 2, 800 + dy, 190, RED, a, 6); }
    else if (v.text2) { [a, dy] = rise(lt, 0.45); const s2 = Math.min(190, 1750 / (v.text2.length * 0.55)); big(c, v.text2, W / 2, 720 + dy, s2, RED, a, 6); }
  },
  num: (c, lt, v, d) => { if (v.bg) { S[v.bg.t](c, lt, v.bg, d); c.fillStyle = 'rgba(8,8,10,0.62)'; c.fillRect(0, 0, W, H); } else bg(c); const n = counter(lt, v.value, Math.min(1.6, d * 0.5)); const s = (v.prefix || '') + fmt(n) + (v.suffix || ''); big(c, s, W / 2, 590, Math.min(300, (SHORT ? 1380 : 2200) / (s.length * 0.56)), TXT, clamp01(lt / 0.2), 4); const [a, dy] = rise(lt, 0.6); mono(c, v.caption, W / 2, 720 + dy, 44, GOLD, a, 'center', true); },
  list: (c, lt, v, d) => {
    if (v.bg) { S[v.bg.t](c, lt, v.bg, d); c.fillStyle = 'rgba(8,8,10,0.66)'; c.fillRect(0, 0, W, H); } else bg(c); mono(c, v.title, W / 2, 210, 40, RED, clamp01(lt / 0.3), 'center', true); c.fillStyle = RED; c.fillRect(W / 2 - 200, 240, 400 * easeOut(clamp01(lt / 0.6)), 3);
    const n = v.items.length, st = Math.min(0.9, (d - 0.8) / n), sz = n > 4 ? 76 : 92, gap = n > 4 ? 112 : 135, y0 = 560 - ((n - 1) * gap) / 2 + 40;
    v.items.forEach((s, i) => { const [a, dy] = rise(lt, 0.3 + i * st); c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.fillRect(470, y0 + i * gap - sz * 0.45 + dy, 18, 18); c.restore(); text(c, s, 520, y0 + i * gap + dy, {size: sz, color: TXT, alpha: a, align: 'left', track: 3}); });
  },
  clock: (c, lt, v, d) => {
    bg(c); const [hm, ap] = v.time.split(' '); const [hh, mm] = hm.split(':').map(Number); const tgt = (hh % 12) * 60 + mm; const cur = tgt - 35 * (1 - easeOut(clamp01(lt / 1.4)));
    const cx = 560, cy = 470, r = 230; c.save(); c.strokeStyle = TXT; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.lineWidth = 6; c.beginPath(); c.moveTo(cx + Math.sin(a) * (r - 30), cy - Math.cos(a) * (r - 30)); c.lineTo(cx + Math.sin(a) * (r - 8), cy - Math.cos(a) * (r - 8)); c.stroke(); }
    const ha = (cur / 720) * 2 * Math.PI, ma = ((cur % 60) / 60) * 2 * Math.PI;
    c.lineCap = 'round'; c.lineWidth = 14; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 120, cy - Math.cos(ha) * 120); c.stroke();
    c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 190, cy - Math.cos(ma) * 190); c.stroke(); c.restore();
    let [a, dy] = rise(lt, 0.2); big(c, hm, 1310, 540 + dy, 250, TXT, a, 4); big(c, ap, 1310, 640 + dy, 70, RED, a, 10);
    [a, dy] = rise(lt, 0.7); mono(c, v.label, W / 2, 860 + dy, 38, GOLD, a, 'center', true);
  },
  calendar: (c, lt, v, d) => {
    bg(c); const y0 = v.from, y1 = v.to; const p = easeInOut(clamp01((lt - 0.2) / Math.min(2.4, d - 0.6))); const yr = Math.round(lerp(y0, y1, p)); const flip = (lt * 12) % 1;
    c.save(); c.translate(W / 2, 520); c.fillStyle = '#efe9dc'; c.fillRect(-330, -260, 660, 520); c.fillStyle = RED; c.fillRect(-330, -260, 660, 120); c.fillStyle = '#333'; for (let i = 0; i < 6; i++) c.fillRect(-250 + i * 100, -285, 16, 50);
    c.font = '700 64px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(v.head || 'GARDNER', 0, -175); c.font = '700 230px "Oswald"'; c.fillStyle = INK; c.fillText(String(yr), 0, 140);
    if (p < 1) { c.save(); c.globalAlpha *= 0.55 * (1 - flip); c.translate(0, -140); c.scale(1, 1 - flip); c.fillStyle = '#d8d1c0'; c.fillRect(-330, 0, 660, 60); c.restore(); } c.restore();
    big(c, v.caption || '', W / 2, 870, 64, GOLD, clamp01((lt - 0.5) / 0.4), 4);
  },
  matchcut: (c, lt, v, d) => { // match cut: the same phrase stays centred while document pages flash past, speeding up
    bg(c); const k = matchIdx(lt); const seed = k * 7919 + 13; const word = v.word;
    c.save(); c.translate(W / 2, H * 0.45); c.rotate((((seed % 7) - 3) * Math.PI) / 360); c.fillStyle = k % 2 ? '#ece6d6' : '#f3efe3'; c.fillRect(-700, -400, 1400, 800); c.beginPath(); c.rect(-680, -390, 1360, 780); c.clip();
    c.font = '400 34px "Courier Prime"'; c.fillStyle = 'rgba(40,36,30,0.55)'; c.textAlign = 'left';
    for (let r = -5; r <= 5; r++) { if (r === 0) continue; let line = ''; for (let i = 0; i < 9; i++) line += FILL[(seed + r * 3 + i * 5) % FILL.length] + ' '; c.fillText(line, -720 + (((r + 7) * seed) % 5) * 12, r * 62 + 12); }
    c.font = '700 34px "Courier Prime Bold"'; const ww = c.measureText(word).width; c.font = '400 34px "Courier Prime"';
    c.textAlign = 'right'; c.fillText(FILL[(seed + 2) % FILL.length] + ' ' + FILL[(seed + 5) % FILL.length], -ww / 2 - 18, 12); c.textAlign = 'left'; c.fillText(FILL[(seed + 9) % FILL.length] + ' ' + FILL[(seed + 4) % FILL.length], ww / 2 + 18, 12);
    c.font = '700 34px "Courier Prime Bold"'; c.fillStyle = '#111'; c.textAlign = 'center'; c.fillText(word, 0, 12); c.restore();
    if (lt > 2.7) { const a = clamp01((lt - 2.7) / 0.4); c.save(); c.globalAlpha *= a * 0.85; c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, H); c.restore(); big(c, v.big || word, W / 2, 560, 170, TXT, a, 6); if (v.sub) mono(c, v.sub, W / 2, 680, 36, RED, clamp01((lt - 3.1) / 0.4), 'center', true); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right');
  },
  end: (c, lt, v, d) => {
    bg(c); let [a, dy] = rise(lt, 0.2); mono(c, v.status || 'CASE STATUS: UNSOLVED', W / 2, 320 + dy, 40, RED, a, 'center', true);
    [a, dy] = rise(lt, 0.5); big(c, 'THE FILEROOM', W / 2, 520 + dy, 170, TXT, a, 8);
    [a, dy] = rise(lt, 1.0); c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.beginPath(); c.roundRect(W / 2 - 230, 620 + dy, 460, 110, 14); c.fill(); c.restore(); big(c, 'SUBSCRIBE', W / 2, 700 + dy, 70, '#fff', a, 6);
    mono(c, 'WHAT DO YOU THINK HAPPENED? TELL US IN THE COMMENTS.', W / 2, 840, 34, GOLD, clamp01(lt - 1.6), 'center', true);
  },
};
// ---------- drawing helpers for this case's scenes ----------
const ph = (lt, k = 5) => lt * k;
function wash(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); }
function grad(c, top, bot, y0 = 0, y1 = H) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); }
function box(c, x, y, w, h, fill, {r = 0, lw = 0, ink = '#111'} = {}) { c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } c.restore(); }
function line(c, pts, {lw = 5, col = '#111', dash = null, cap = 'round'} = {}) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = cap; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); c.restore(); }
function shape(c, pts, fill, {lw = 0, ink = '#111'} = {}) { c.save(); c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } c.restore(); }
function disc(c, x, y, r, fill, {lw = 0, ink = '#111', a = 1} = {}) { c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } c.restore(); }
function glow(c, x, y, r, col, a = 1) { c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function tag(c, s, x, y, lt, {size = 40, bgc = 'rgba(12,12,14,0.84)', col = '#f4efe6', rot = -0.015} = {}) { const a = clamp01(lt / 0.3); if (a <= 0 || !s) return; c.save(); c.globalAlpha *= a; c.translate(x, y + 16 * (1 - a)); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; c.letterSpacing = '2px'; const tw = c.measureText(s).width; c.fillStyle = bgc; c.fillRect(-tw / 2 - 22, -size * 0.85, tw + 44, size * 1.3); c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, 0, size * 0.2); c.restore(); }
function illus(c, lt, col = 'rgba(240,236,228,0.8)') { mono(c, 'ILLUSTRATION', 1640, 64, 24, col, clamp01(lt / 0.4), 'right', true); }
const osc = (lt, k = 1, a = 1) => Math.sin(lt * k) * a;
function cash(c, x, y, w, h, col = '#7fa36a') { box(c, x, y, w, h, col, {r: 3, lw: 2, ink: 'rgba(0,0,0,0.5)'}); box(c, x, y, w * 0.3, h * 0.55, 'rgba(255,255,255,0.25)', {r: 20}); }
// ---------- Great Train Robbery scenes (t_ prefix; noir look: black figures with a cold rim light, night railway, one red light). Built new for this case. ----------
const ST_GANG = {skin: '#c99a76', hair: '#2a2018', shirt: '#3d4148', pants: '#24272c', shoe: '#101010', cap: '#2e3238'};
const ST_GANG2 = {skin: '#d6a985', hair: '#4a3a2a', shirt: '#4a4438', pants: '#2c2a26', shoe: '#101010'};
const ST_JM = {skin: '#d8ae8c', hair: '#bdb5a8', shirt: '#2f3e5a', pants: '#26324a', shoe: '#101010', cap: '#22304a'}; // driver Jack Mills, 58, railway cap
const ST_JUDGE = {skin: '#dcb08d', hair: '#e8e4da', shirt: '#eee8dc', pants: '#1a1a1a', shoe: '#101010', jacket: '#2a1414', tie: '#eee8dc'};
const ST_COP = {skin: '#d2a07a', hair: '#2a2018', shirt: '#1e2636', pants: '#1a2030', shoe: '#0c0c0c', hat: '#1a2030'};
const NIGHT1 = '#0b1018', NIGHT2 = '#1d2833', EMB = '#1a1f1c', RAIL = '#5d646c';
const G1 = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_GANG, o);
const G2 = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_GANG2, o);
function tSky(c, lt, {moon = true} = {}) { grad(c, NIGHT1, NIGHT2, 0, 760); if (moon) { glow(c, 1450, 190, 160, 'rgba(220,230,240,0.35)'); disc(c, 1450, 190, 46, '#dfe4e8'); }
  for (let i = 0; i < 40; i++) disc(c, (i * 337) % W, (i * 91) % 420, 1.6, 'rgba(255,255,255,0.5)');
  c.fillStyle = '#0e1412'; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= W; x += 60) c.lineTo(x, 660 - Math.abs(Math.sin(x * 0.011)) * 70 - (x % 180 ? 0 : 30)); c.lineTo(W, 760); c.lineTo(0, 760); c.fill(); }
function tTrack(c, y, {scroll = 0} = {}) { c.fillStyle = EMB; c.fillRect(0, y, W, H - y); for (let x = -((scroll * 60) % 60); x < W; x += 60) box(c, x, y + 18, 40, 12, '#2c2a26'); line(c, [[0, y + 8], [W, y + 8]], {lw: 6, col: RAIL}); line(c, [[0, y + 26], [W, y + 26]], {lw: 6, col: RAIL}); }
function tSignal(c, x, y, {green = 1, red = 0, glove = 0} = {}) { box(c, x, y - 230, 18, 460, '#2a2e33'); box(c, x, y - 500, 110, 210, '#15181b', {r: 14});
  disc(c, x, y - 545, 34, green > 0.05 ? `rgba(80,220,120,${0.25 + 0.75 * green})` : '#16301f'); glow(c, x, y - 545, 200, 'rgba(80,220,120,0.5)', green);
  disc(c, x, y - 455, 34, red > 0.05 ? `rgba(240,60,50,${0.25 + 0.75 * red})` : '#3a1412'); glow(c, x, y - 455, 260, 'rgba(240,60,50,0.55)', red);
  if (glove > 0) { c.save(); c.globalAlpha *= glove; shape(c, [[x - 40, y - 585], [x + 40, y - 585], [x + 46, y - 520], [x - 46, y - 515]], '#3b3128'); for (let i = 0; i < 4; i++) box(c, x - 30 + i * 20, y - 600, 14, 34, '#3b3128', {r: 6}); c.restore(); }
  for (let k = 0; k < 6; k++) line(c, [[x - 40, y - 330 + k * 42], [x + 40, y - 330 + k * 42]], {lw: 4, col: '#3a3f45'}); }
function tLoco(c, x, y, s = 1, {lamp = 1} = {}) { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, -150, 620, 190, '#2b3a34', {r: 12}); box(c, -250, -210, 120, 90, '#9fb2a8', {r: 6}); shape(c, [[-310, -245], [310, -245], [300, -270], [-300, -270]], '#24302b');
  box(c, 60, -150, 360, 16, '#c8b25a'); for (const wx of [-220, -120, 120, 220]) { disc(c, wx, -40, 34, '#151515'); disc(c, wx, -40, 12, '#555'); } box(c, 0, -60, 600, 26, '#1a1a1a');
  glow(c, -320, -110, 180, 'rgba(255,240,200,0.5)', lamp); disc(c, -316, -110, 14, '#fff5d6'); mono(c, 'D326', 160, -195, 34, '#c8c0a8', 0.9, 'center', true); c.restore(); }
function tCoach(c, x, y, s = 1, label = 'ROYAL MAIL') { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, -150, 600, 190, '#5c1f1c', {r: 10}); for (let i = 0; i < 5; i++) box(c, -220 + i * 110, -175, 70, 60, '#26100f', {r: 4}); box(c, 0, -95, 560, 6, '#c8b25a');
  mono(c, label, 0, -100, 30, '#e8d9a8', 0.9, 'center', true); for (const wx of [-200, -120, 120, 200]) disc(c, wx, -40, 30, '#151515'); c.restore(); }
function mailbag(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, [[-38, 40], [38, 40], [30, -30], [12, -48], [-12, -48], [-30, -30]], '#9a8a68', {lw: 3, ink: '#2a2418'}); line(c, [[-14, -44], [14, -44]], {lw: 6, col: '#4a3a26'}); mono(c, 'GPO', 0, 14, 20, '#3a2e1e', 1, 'center', true); c.restore(); }
function torchBeam(c, x, y, ang, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); const g = c.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, 'rgba(255,240,190,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -90); c.lineTo(420, 90); c.fill(); c.restore(); }
function lorry(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); box(c, -60, -170, 380, 230, '#4b4f3a', {r: 6}); box(c, 200, -130, 150, 150, '#3e4230', {r: 10}); box(c, 230, -160, 70, 60, '#8a9a96', {r: 4}); for (const wx of [-170, 40, 220]) { disc(c, wx, -40, 42, '#121212'); disc(c, wx, -40, 14, '#555'); } c.restore(); }
function farmhouse(c, x, y) { shape(c, [[x - 330, y - 260], [x, y - 430], [x + 330, y - 260]], '#2a2622'); box(c, x, y - 130, 600, 260, '#4a4038'); for (const wx of [-170, 170]) { box(c, x + wx, y - 150, 90, 90, '#e8c070'); glow(c, x + wx, y - 150, 160, 'rgba(255,200,110,0.35)'); line(c, [[x + wx, y - 195], [x + wx, y - 105]], {lw: 4, col: '#2a2622'}); }
  box(c, x, y - 70, 90, 140, '#2a2016'); box(c, x + 200, y - 380, 50, 110, '#2a2622'); }
function monopoly(c, x, y, s = 1, lt = 0) { c.save(); c.translate(x, y); c.scale(s, s * 0.5); box(c, 0, 0, 520, 520, '#d9e8d2', {lw: 6, ink: '#2a2a2a'}); const cols = ['#8b4a2b', '#9bd1f0', '#d13a8e', '#f08a24', '#e03030', '#f0d020', '#2a9a4a', '#2a4ab0'];
  for (let i = 0; i < 8; i++) { const t = i / 8; box(c, -260 + t * 520 + 32, -235, 60, 30, cols[i]); box(c, 235, -260 + t * 520 + 32, 30, 60, cols[(i + 4) % 8]); } box(c, 0, 0, 300, 120, '#c83c2c', {r: 8}); c.restore();
  c.save(); c.translate(x, y); c.font = '700 40px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('MONOPOLY', 0, 14); c.restore(); }
function ketchup(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, [[-30, 0], [30, 0], [34, -120], [14, -160], [14, -200], [-14, -200], [-14, -160], [-34, -120]], '#b3221c', {lw: 3, ink: '#3a0a08'}); box(c, 0, -205, 34, 22, '#eee', {r: 4}); box(c, 0, -70, 54, 44, '#f2ead6', {r: 4}); c.restore(); }
function fprint(c, x, y, s = 1, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(120,200,255,0.9)'; c.lineWidth = 2.4; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x, y, (8 + k * 6) * s, (11 + k * 7.5) * s, 0.2, 0.3, 6.0); c.stroke(); } c.restore(); }

Object.assign(S, {
  t_signal: (c, lt, v, d) => { const m = v.mode || 'glove'; tSky(c, lt); tTrack(c, 840); const sx = 1060;
    if (m === 'glove') { const p = easeInOut(clamp01((lt - 0.6) / 1.2)); tSignal(c, sx, 840, {green: 1 - p, glove: p}); G1(c, sx - 120, 840, 560, POSES.climb(ph(lt, 4)), {}); tag(c, 'A GLOVE OVER THE GREEN LIGHT', 960, 140, lt - 0.4); }
    else if (m === 'battery') { const p = easeOut(clamp01((lt - 1.0) / 0.5)); tSignal(c, sx, 840, {green: 0, glove: 1, red: p}); G2(c, sx + 170, 840, 520, POSES.kneelWork(ph(lt, 3)), {face: 'left'}); box(c, sx + 60, 820, 110, 70, '#7a6a3a', {r: 6, lw: 3}); mono(c, '6V', sx + 60, 830, 28, '#1a1a1a', 1, 'center', true);
      line(c, [[sx + 60, 790], [sx + 20, 700], [sx + 4, 420]], {lw: 3, col: '#c43', dash: [8, 6]}); tag(c, 'A BATTERY LIGHTS THE RED', 960, 140, lt - 0.4); }
    else { tSignal(c, sx, 840, {red: 0.85 + osc(lt, 8, 0.15), glove: 1}); const p = easeOut(clamp01(lt / Math.max(1.5, d - 0.4))); glow(c, 300 + p * 300, 700, 160 + p * 120, 'rgba(255,240,200,0.6)'); disc(c, 300 + p * 300, 700, 10 + p * 8, '#fff5d6'); }
    tag(c, 'SEARS CROSSING · 3 A.M.', 960, 990, lt - 0.8, {size: 36}); illus(c, lt); },
  t_cab: (c, lt, v, d) => { const m = v.mode || 'brake'; wash(c, '#141a1e'); box(c, 960, 380, 1180, 440, '#0b1018', {r: 20, lw: 16, ink: '#2b3a34'}); disc(c, 1150, 380, 16, '#e83a2e'); glow(c, 1150, 380, 260, 'rgba(240,60,50,0.45)', 0.8 + osc(lt, 7, 0.2));
    box(c, 960, 860, W, 380, '#1f2a26'); box(c, 700, 720, 240, 90, '#2a3530', {r: 8}); for (let i = 0; i < 3; i++) { disc(c, 640 + i * 60, 710, 22, '#d8d2c0', {lw: 3, ink: '#111'}); line(c, [[640 + i * 60, 710], [640 + i * 60 + 14 * Math.cos(lt * (i + 1)), 696]], {lw: 3, col: '#111'}); }
    if (m === 'brake') { const p = easeInOut(clamp01((lt - 0.5) / 1.0)); actor(c, 1180, 1020, 640, p < 0.5 ? POSES.sitChair() : POSES.pull(ph(lt, 2)), ST_JM, {face: 'left'}); line(c, [[980, 700], [980 + 40 * p, 600]], {lw: 14, col: '#777'}); tag(c, 'DRIVER JACK MILLS STOPS THE TRAIN', 960, 140, lt - 0.3, {size: 38}); }
    else { c.save(); c.globalAlpha *= 0.85; actor(c, 1160, 1030, 620, POSES.headInHands(), ST_JM, {face: 'left'}); c.restore(); c.fillStyle = 'rgba(5,8,10,0.45)'; c.fillRect(0, 0, W, H); G1(c, 560, 1030, 600, POSES.point(), {}); tag(c, 'JACK MILLS · 58 · TRAIN DRIVER', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt); },
  t_train: (c, lt, v, d) => { const m = v.mode || 'stop'; tSky(c, lt); const roll = m === 'move' ? easeInOut(clamp01(lt / Math.max(2, d))) * 260 : 0;
    if (m === 'bridge') { c.fillStyle = '#121614'; c.fillRect(0, 700, W, 380); shape(c, [[560, 1080], [560, 860], [640, 790], [1280, 790], [1360, 860], [1360, 1080]], '#232624'); c.fillStyle = NIGHT1; c.beginPath(); c.ellipse(960, 1080, 260, 220, 0, Math.PI, 0); c.fill(); tTrack(c, 690); }
    else tTrack(c, 840);
    const ty = m === 'bridge' ? 690 : 840; tLoco(c, 520 + roll, ty, 1, {lamp: 1}); tCoach(c, 1160 + roll, ty, 1, 'TRAVELLING POST OFFICE'); tCoach(c, 1780 + roll, ty, 1, 'ROYAL MAIL');
    if (m === 'stop') { for (let i = 0; i < 4; i++) { const x = lerp(1700 - i * 150, 1100 - i * 170, easeOut(clamp01((lt - 0.3 - i * 0.15) / 1.6))); const r = (i % 2 ? G2 : G1)(c, x, 860, 360, POSES.run(ph(lt, 9) + i), {face: 'left'}); torchBeam(c, r.hand[0], r.hand[1], Math.PI + 0.2, 0.8); } tag(c, 'THE GANG TAKES OVER THE TRAIN', 960, 140, lt - 0.3); }
    if (m === 'bridge') tag(c, 'BRIDEGO BRIDGE · 8 AUGUST 1963', 960, 140, lt - 0.3);
    illus(c, lt); },
  t_chain: (c, lt, v, d) => { tSky(c, lt, {moon: false}); c.fillStyle = '#141916'; c.beginPath(); c.moveTo(0, 520); c.lineTo(820, 520); c.lineTo(1500, 980); c.lineTo(W, 980); c.lineTo(W, H); c.lineTo(0, H); c.fill(); tCoach(c, 420, 520, 0.9, 'HVP COACH'); lorry(c, 1560, 990, 0.9);
    const men = [[760, 560], [900, 650], [1040, 745], [1180, 840], [1320, 930]]; men.forEach(([x, y], i) => (i % 2 ? G2 : G1)(c, x, y, 330, i % 3 === 2 ? POSES.reach(1) : POSES.carry(), {face: i % 2 ? 'left' : 'right'}));
    for (let k = 0; k < 7; k++) { const t = ((lt * 0.7 + k / 7) % 1); const seg = t * 4, i = Math.min(3, Math.floor(seg)), f = seg - i; const [x1, y1] = men[i], [x2, y2] = men[i + 1]; mailbag(c, lerp(x1, x2, f) + 30, lerp(y1, y2, f) - 230 - Math.sin(f * Math.PI) * 40, 0.8, f * 0.5); }
    const n = Math.min(120, Math.floor(clamp01(lt / Math.max(2, d - 0.5)) * 120)); box(c, 960, 130, 520, 90, 'rgba(12,12,14,0.84)'); big(c, `${n} MAILBAGS`, 960, 158, 70, GOLD); mono(c, 'IN ABOUT 30 MINUTES', 960, 220, 30, TXT, 0.9, 'center', true); illus(c, lt); },
  t_cash: (c, lt, v, d) => { wash(c, '#12100c'); glow(c, 960, 520, 620, 'rgba(255,200,120,0.18)'); box(c, 960, 960, W, 260, '#221c14'); const p = clamp01(lt / Math.max(1.5, d - 0.4));
    for (let i = 0; i < 70 * p; i++) { const x = 760 + ((i * 97) % 400), y = 880 - Math.floor(i / 12) * 26; cash(c, x, y, 110, 46, i % 3 ? '#8a9a6a' : '#a8a070'); }
    for (let k = 0; k < 10; k++) { const t = (lt * 0.9 + k * 0.1) % 1; c.save(); c.translate(600 + k * 90 + Math.sin(k) * 40, 200 + t * 640); c.rotate(t * 6 + k); cash(c, 0, 0, 100, 42, '#a8a070'); c.restore(); }
    mailbag(c, 520, 860, 1.6, -0.4); mailbag(c, 1400, 870, 1.5, 0.3); illus(c, lt); },
  t_farm: (c, lt, v, d) => { const m = v.mode || 'hide';
    if (m === 'hide') { tSky(c, lt); box(c, 960, 930, W, 300, '#151a14'); farmhouse(c, 900, 840); lorry(c, 1450, 900, 0.7); G1(c, 1200, 900, 300, POSES.carry(), {face: 'left'}); G2(c, 1290, 900, 300, POSES.walk(ph(lt, 6)), {face: 'left'}); tag(c, 'LEATHERSLADE FARM · 27 MILES AWAY', 960, 140, lt - 0.3, {size: 38}); illus(c, lt); return; }
    wash(c, '#2a2118'); glow(c, 960, 160, 700, 'rgba(255,200,110,0.35)'); line(c, [[960, 0], [960, 120]], {lw: 3, col: '#111'}); disc(c, 960, 140, 24, '#ffe2a0'); box(c, 960, 930, W, 300, '#3a2e22'); box(c, 960, 780, 900, 40, '#5a4330', {r: 6});
    if (m === 'monopoly') { monopoly(c, 960, 730, 1, lt); G1(c, 560, 960, 520, POSES.sitWork(ph(lt, 2)), {}); G2(c, 1360, 960, 520, lt % 2 < 1 ? POSES.argue(lt) : POSES.shrug(), {face: 'left'}); for (let k = 0; k < 6; k++) cash(c, 760 + k * 40, 700 - k * 5, 90, 36, '#a8a070'); tag(c, 'PASSING THE TIME WITH MONOPOLY', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'wipe') { monopoly(c, 760, 730, 0.8, lt); ketchup(c, 1180, 760, 0.9); const r = G1(c, 1420, 960, 540, POSES.reach(0.8 + osc(lt, 9, 0.2)), {face: 'left'}); box(c, r.hand[0], r.hand[1], 70, 40, '#e8e0cc', {r: 8}); G2(c, 460, 960, 520, POSES.lookBack(), {face: 'right'}); tag(c, 'WIPED CLEAN BEFORE THEY FLED', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'prints') { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H); monopoly(c, 780, 740, 0.9, lt); ketchup(c, 1240, 780, 1.1); const a = clamp01((lt - 0.5) / 0.6); fprint(c, 700, 720, 1.2, a); fprint(c, 1240, 690, 0.9, clamp01((lt - 1.1) / 0.6));
      const mx = lerp(1500, 1260, easeOut(clamp01(lt / 1.2))); disc(c, mx, 640, 110, 'rgba(200,230,255,0.12)', {lw: 14, ink: '#999'}); line(c, [[mx + 80, 720], [mx + 190, 860]], {lw: 22, col: '#555'}); tag(c, 'FINGERPRINTS LEFT BEHIND', 960, 140, lt - 0.3); }
    illus(c, lt); },
  t_court: (c, lt, v, d) => { wash(c, '#1c1712'); box(c, 960, 380, 1300, 300, '#3a2a1c', {lw: 6, ink: '#120c08'}); box(c, 960, 170, 260, 200, '#4a3424', {r: 120}); disc(c, 960, 160, 70, '#c8a050'); actor(c, 960, 520, 420, POSES.read(), ST_JUDGE, {});
    for (let i = 0; i < 5; i++) { const r = (i % 2 ? G2 : G1)(c, 520 + i * 220, 1040, 420, [POSES.slump(), POSES.headInHands(), POSES.lookBack(), POSES.slump(), POSES.stand()][i], {face: 'right'}); }
    actor(c, 1620, 1040, 440, POSES.stand(), ST_COP, {face: 'left'}); stamp(c, '30 YEARS', 960, 640, lt - 0.9, {size: 140, rot: -8}); tag(c, 'AYLESBURY · APRIL 1964', 960, 90, lt - 0.3, {size: 36}); illus(c, lt); },
  t_wall: (c, lt, v, d) => { wash(c, '#20232a'); box(c, 960, 520, W, 820, '#3c3a36'); for (let y = 120; y < 940; y += 60) for (let x = (y / 60) % 2 ? 0 : 60; x < W; x += 120) box(c, x, y, 116, 56, '#46433e', {lw: 2, ink: '#2a2826'}); box(c, 960, 1010, W, 140, '#1a1c20');
    const up = easeInOut(clamp01((lt - 0.3) / 1.6)); line(c, [[1080, 130], [1020, 960]], {lw: 10, col: '#8a7a5a'}); line(c, [[1160, 130], [1100, 960]], {lw: 10, col: '#8a7a5a'}); for (let k = 0; k < 12; k++) line(c, [[1074 - k * 5, 190 + k * 66], [1154 - k * 5, 190 + k * 66]], {lw: 6, col: '#8a7a5a'});
    G2(c, 1080, lerp(960, 330, up), 380, POSES.climb(ph(lt, 5)), {}); tag(c, 'RONNIE BIGGS · WANDSWORTH PRISON · 1965', 960, 990, lt - 0.3, {size: 36}); illus(c, lt); },
});

// ---------- timeline ----------
const B = TM.beats; const beats = [];
B.forEach((b, j) => {
  const nextStart = j + 1 < B.length ? B[j + 1].start : TOTAL;
  if (b.chapter) {
    beats.push({from: b.start - 0.3, to: nextStart + 0.3, fade: 0.3, draw: (c, lt) => {
      c.fillStyle = '#060607'; c.fillRect(0, 0, W, H); let [a, dy] = rise(lt, 0.1);
      { const lx = lerp(-600, W + 600, easeInOut(clamp01(lt / 2.2))); const g = c.createRadialGradient(lx, H * 0.3, 0, lx, H * 0.3, 700); g.addColorStop(0, 'rgba(255,140,60,0.22)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
      mono(c, `CHAPTER ${b.chapter}`, W / 2, 430 + dy, 44, RED, a, 'center', true);
      c.fillStyle = RED; c.fillRect(W / 2 - 300 * easeOut(clamp01(lt / 0.8)), 470, 600 * easeOut(clamp01(lt / 0.8)), 4);
      [a, dy] = rise(lt, 0.35); big(c, b.title.toUpperCase(), W / 2, 620 + dy, 130, TXT, a, 6);
    }}); return;
  }
  const from0 = j ? b.start - 0.25 : 0;
  if (Array.isArray(b.v)) {
    const ss = b.sents || []; const starts = b.v.map((x, k) => k === 0 ? from0 : x.dt != null ? b.start + x.dt : (ss[x.at ?? k] ? ss[x.at ?? k][0] - 0.12 : from0 + k));
    b.v.forEach((v, k) => { const to = k + 1 < b.v.length ? starts[k + 1] + 0.25 : nextStart + 0.25; const d = to - starts[k]; beats.push({from: starts[k], to, fade: 0.25, draw: (c, lt) => S[v.t](c, lt, v, d)}); });
    return;
  }
  const v = b.v, d = nextStart - b.start + 0.5;
  beats.push({from: from0, to: nextStart + 0.25, fade: 0.3, draw: (c, lt) => S[v.t](c, lt, v, d)});
});
const chapAt = (t) => { let ch = null; for (const b of B) if (b.chapter && b.start <= t) ch = b; return ch; };

function caption(c, t) {
  const b = B.find((x) => !x.chapter && t >= x.start && t <= x.end + 0.2); if (!b) return;
  const s = b.cap || b.say; const ws = s.split(' '); const ch = []; for (let i = 0; i < ws.length; i += 7) ch.push(ws.slice(i, i + 7).join(' '));
  if (ch.length > 1 && ch[ch.length - 1].split(' ').length < 3) { const l = ch.pop(); ch[ch.length - 1] += ' ' + l; }
  const tot = ch.reduce((a, x) => a + x.length, 0), dur = b.end - b.start; let acc = b.start, shown = ch[ch.length - 1];
  for (const x of ch) { const dd = (dur * x.length) / tot; if (t < acc + dd) { shown = x; break; } acc += dd; }
  c.save(); c.font = '500 48px "Oswald"'; const tw = c.measureText(shown).width, y = H - 70;
  c.fillStyle = 'rgba(0,0,0,0.7)'; c.beginPath(); c.roundRect(W / 2 - tw / 2 - 26, y - 58, tw + 52, 78, 10); c.fill();
  c.fillStyle = '#f4efe6'; c.textAlign = 'center'; c.fillText(shown, W / 2, y); c.restore();
}
function hud(c, t) {
  const ch = chapAt(t); if (!ch || t < ch.start + 3.2) return; c.save(); c.globalAlpha = 0.75;
  c.font = '400 24px "Courier Prime"'; c.fillStyle = MUT; c.textAlign = 'right'; c.letterSpacing = '2px';
  c.fillText(`THE FILEROOM · GREAT TRAIN ROBBERY · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
}

const canvas = createCanvas(W, H); const ctx = canvas.getContext('2d');
function frame(t, n) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const b of beats) { if (t < b.from || t >= b.to) continue; const lt = t - b.from, a = Math.min(clamp01(lt / b.fade), clamp01((b.to - t) / b.fade)); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; b.draw(ctx, lt, t); ctx.restore(); }
  lookOverlay(ctx, W, H, t); finish(ctx, n); if (!SHORT) { hud(ctx, t); if (!args.includes('--nocaps')) caption(ctx, t); }
  if (t < 0.6) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.6})`; ctx.fillRect(0, 0, W, H); }
  if (t > TOTAL - 1.5) { ctx.fillStyle = `rgba(0,0,0,${clamp01((t - TOTAL + 1.5) / 1.5)})`; ctx.fillRect(0, 0, W, H); }
}
const VW = 1080, VH = 1920; const vcan = createCanvas(VW, VH); const vc = vcan.getContext('2d');
function vcaption(c, t) {
  const b = B.find((x) => !x.chapter && t >= x.start && t <= x.end + 0.2); if (!b) return;
  const ws = (b.cap || b.say).split(' '); const ch = []; for (let i = 0; i < ws.length; i += 3) ch.push(ws.slice(i, i + 3).join(' '));
  if (ch.length > 1 && ch[ch.length - 1].split(' ').length < 2) { const l = ch.pop(); ch[ch.length - 1] += ' ' + l; }
  const tot = ch.reduce((a, x) => a + x.length, 0), dur = b.end - b.start; let acc = b.start, shown = ch[ch.length - 1], st = b.start;
  for (const x of ch) { const dd = (dur * x.length) / tot; if (t < acc + dd) { shown = x; st = acc; break; } acc += dd; }
  const pop = lerp(1.12, 1, easeOut(clamp01((t - st) / 0.15)));
  c.save(); c.translate(VW / 2, 1560); c.scale(pop, pop); c.font = '700 92px "Oswald"'; c.textAlign = 'center'; c.letterSpacing = '2px'; const fw = c.measureText(shown.toUpperCase()).width; if (fw > 980) c.scale(980 / fw, 980 / fw);
  c.lineWidth = 14; c.strokeStyle = '#000'; c.strokeText(shown.toUpperCase(), 0, 0); c.fillStyle = /\$|\d/.test(shown) ? GOLD : '#fff'; c.fillText(shown.toUpperCase(), 0, 0); c.restore();
}
function vframe(t, n) {
  frame(t, n); vc.fillStyle = '#0b0b0d'; vc.fillRect(0, 0, VW, VH);
  // Scenes whose subject spans the full 16:9 width (the four chutes, the plane) are shown whole instead of centre-cropped
  const cb = B.find((x) => !x.chapter && t >= x.start - 0.05 && t < (x.next ?? x.end + 0.6));
  const vs = cb ? [].concat(cb.v || []) : []; const WIDE = new Set([]);
  if (vs.some((v) => v && WIDE.has(v.t))) vc.drawImage(canvas, 0, 0, 1920, 1080, -60, 560, VW + 120, (VW + 120) * 9 / 16);
  else vc.drawImage(canvas, 240, 0, 1440, 1080, 0, 540, VW, 810);
  const a = clamp01(t / 0.3);
  const HD = TM.head || {kicker: 'UNSOLVED · 1971', l1: 'HE JUMPED OUT OF A JET', l2: 'WITH $200,000'};
  text(vc, HD.kicker, VW / 2, 230, {font: 'Courier Prime Bold', weight: 400, size: 44, color: RED, alpha: a, track: 4});
  text(vc, HD.l1, VW / 2, 350, {size: 84, color: TXT, alpha: a, track: 2});
  text(vc, HD.l2, VW / 2, 460, {size: 96, color: GOLD, alpha: a, track: 2});
  vcaption(vc, t);
  vc.fillStyle = RED; vc.fillRect(0, VH - 14, VW * (t / TOTAL), 14);
  if (t > TOTAL - 0.8) { vc.fillStyle = `rgba(0,0,0,${clamp01((t - TOTAL + 0.8) / 0.8)})`; vc.fillRect(0, 0, VW, VH); }
}
if (stillsAt) { for (const s of stillsAt) { if (SHORT) vframe(s, Math.round(s * FPS)); else frame(s, Math.round(s * FPS)); fs.writeFileSync(`${OUT}-${s}.jpg`, (SHORT ? vcan : canvas).toBuffer('image/jpeg', 85)); } process.exit(0); }
const t0 = Number(opt('--t0') ?? 0), t1 = Math.min(TOTAL, Number(opt('--t1') ?? TOTAL));
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', SHORT ? `${VW}x${VH}` : `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '4M', '-bufsize', '8M', '-pix_fmt', 'yuv420p', OUT], {stdio: ['pipe', 'inherit', 'inherit']});
const N0 = Math.round(t0 * FPS), N1 = Math.round(t1 * FPS); const st = Date.now();
for (let n = N0; n < N1; n++) { let buf; if (SHORT) { vframe(n / FPS, n); buf = vc.getImageData(0, 0, VW, VH).data.buffer; } else { frame(n / FPS, n); buf = ctx.getImageData(0, 0, W, H).data.buffer; } if (!ff.stdin.write(Buffer.from(buf))) await new Promise((r) => ff.stdin.once('drain', r)); if (n % 900 === 0) console.log(`${OUT} ${((n - N0) / FPS).toFixed(0)}s ${((Date.now() - st) / 1000).toFixed(0)}s wall`); }
ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('done', OUT, ((Date.now() - st) / 1000).toFixed(0) + 's');
