// Dillinger's wooden gun: beat renderer for the standalone Short. Case scenes use the w_ prefix.
// node fast/woodengun.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('woodcut'); // bold carved-print shapes for a story about a carved gun in 1934; new look for this case
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';
const IM = {}; { const dir = R + 'fast/assets/woodengun/'; for (const f of fs.readdirSync(dir)) if (/\.(jpg|png)$/.test(f)) IM[f.replace(/\.(jpg|png)$/, '')] = await img(dir + f); }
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
// ---------- Dillinger wooden-gun escape scenes (w_ prefix; woodcut look: bold carved-print shapes, fitting a story about a carved gun in 1934). Built new for this case. ----------
const PAPW = '#e8dcc0', WINK = '#1c1612', WRED = '#a3321f', WOOD = '#9a6a3a', WOODD = '#6a4422';
const ST_JD = {skin: '#e2c09c', hair: '#2a1c12', shirt: '#d8cfb8', pants: '#3a3430', shoe: '#111', jacket: '#4a4038'}; // Dillinger
const ST_DEP = {skin: '#dcb894', hair: '#3a2a1a', shirt: '#6a6a5a', pants: '#3a3a30', shoe: '#111', hat: '#2a2a22'};
const ST_PRS = {skin: '#d8b48e', hair: '#4a3a2a', shirt: '#8a8a7a', pants: '#5a5a4e', shoe: '#222'};
const ST_HOS = {skin: '#e0bc98', hair: '#5a4632', shirt: '#b8a888', pants: '#4a4032', shoe: '#222', cap: '#4a4032'};
const ST_AGT = {skin: '#dcb894', hair: '#222', shirt: '#eee', pants: '#2a2a2e', shoe: '#111', jacket: '#2a2a2e', hat: '#1e1e22'};
function wprint(c, tint = PAPW) { wash(c, tint); c.save(); c.globalAlpha = 0.08; for (let i = 0; i < 70; i++) line(c, [[(i * 173) % W, (i * 61) % H], [(i * 173) % W + 220, (i * 61) % H - 30]], {lw: 6, col: WINK}); c.restore(); c.save(); c.strokeStyle = WINK; c.lineWidth = 18; c.strokeRect(250, 40, 1420, 1000); c.restore(); }
function gouge(c, x, y, w, h, a = 0.5, step = 22) { c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip(); c.globalAlpha *= a; for (let k = 0; k < h; k += step) line(c, [[x - w / 2, y - h / 2 + k], [x + w / 2, y - h / 2 + k + 6]], {lw: 6, col: WINK}); c.restore(); }
function cellBars(c, x, y, w, h, n = 8) { box(c, x, y, w, h, null, {lw: 12, ink: WINK}); for (let k = 1; k < n; k++) line(c, [[x - w / 2 + k * w / n, y - h / 2], [x - w / 2 + k * w / n, y + h / 2]], {lw: 10, col: WINK}); }
function woodGun(c, x, y, s = 1, rot = 0, carved = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, [[-120, -30], [110, -30], [110, 6], [-30, 6], [-50, 90], [-110, 90], [-90, 6], [-120, 6]], carved < 1 ? WOOD : WOODD, {lw: 6, ink: WINK});
  if (carved >= 1) { for (let k = 0; k < 4; k++) line(c, [[-100 + k * 50, -20], [-70 + k * 50, -24]], {lw: 3, col: WOOD}); disc(c, 110, -12, 8, WINK); } c.restore(); }
function ford(c, x, y, s = 1, face = 1) { c.save(); c.translate(x, y); c.scale(s * face, s); shape(c, [[-230, -10], [-200, -90], [-60, -150], [90, -150], [140, -90], [230, -80], [240, -10]], WINK); box(c, -10, -110, 120, 60, '#cfc4a8'); box(c, 100, -105, 60, 50, '#cfc4a8');
  for (const wx of [-140, 160]) { disc(c, wx, 0, 52, WINK); disc(c, wx, 0, 22, PAPW); } c.restore(); }

Object.assign(S, {
  w_gun: (c, lt, v, d) => { wprint(c, '#efe2c4'); glow(c, 960, 560, 520, 'rgba(163,50,31,0.18)'); const s = 1.6 + 0.15 * easeOut(clamp01(lt / 2)); woodGun(c, 960, 520, s, -0.08 + 0.02 * Math.sin(lt * 1.4));
    if (v.mode === 'ask') stamp(c, 'WOOD OR REAL?', 960, 880, lt - 0.5, {size: 90, rot: -5, color: WRED}); else tag(c, 'A PISTOL CARVED FROM WOOD', 960, 880, lt - 0.4, {size: 44}); illus(c, lt, WINK); },
  w_carve: (c, lt, v, d) => { wprint(c); cellBars(c, 960, 520, 1300, 860); box(c, 960, 540, 1260, 820, 'rgba(232,220,192,0.0)'); box(c, 700, 860, 420, 60, WOODD, {lw: 6, ink: WINK});
    const r = actor(c, 760, 1020, 440, POSES.sitWork(ph(lt, 4)), ST_JD, {}); woodGun(c, r.hand[0] + 60, r.hand[1] - 10, 0.55, 0, clamp01(lt / Math.max(1.5, d - 0.6)));
    for (let k = 0; k < 6; k++) { const t = ((lt * 1.3 + k * 0.17) % 1); disc(c, r.hand[0] + 40 + k * 14, r.hand[1] + 20 + t * 200, 5, WOOD, {a: 1 - t}); }
    tag(c, 'IN HIS CELL · DAYS EARLIER', 960, 140, lt - 0.3, {size: 40}); illus(c, lt, WINK); },
  w_hands: (c, lt, v, d) => { wprint(c); box(c, 960, 1000, 1420, 60, '#cdbf9f'); gouge(c, 960, 500, 1400, 900, 0.18, 40); const r = actor(c, 640, 1020, 470, POSES.point(), ST_JD, {}); woodGun(c, r.hand[0] + 40, r.hand[1] - 6, 0.45);
    const up = easeOut(clamp01((lt - 0.6) / 0.6)); for (let k = 0; k < 3; k++) actor(c, 1120 + k * 170, 1020, 450, up > 0.5 ? POSES.armsUp() : POSES.stand(), k === 1 ? ST_PRS : ST_DEP, {face: 'left'});
    tag(c, 'SATURDAY · 3 MARCH 1934', 960, 140, lt - 0.3, {size: 40}); illus(c, lt, WINK); },
  w_doors: (c, lt, v, d) => { wprint(c); const n = Math.min(5, 1 + Math.floor(lt / Math.max(0.5, (d - 0.5) / 5))); for (let k = 0; k < 5; k++) { const x = 420 + k * 270; box(c, x, 640, 170, 520, k < n ? '#cdbf9f' : WINK, {lw: 8, ink: WINK}); if (k < n) { cellBars(c, x, 640, 150, 500, 4); } mono(c, String(k + 1), x, 340, 44, k < n ? WRED : '#e8dcc0', 1, 'center', true); }
    const x = 420 + Math.min(4, n - 1 + clamp01((lt % ((d - 0.5) / 5)) / ((d - 0.5) / 5))) * 270; const r = actor(c, x + 60, 1020, 400, POSES.walk(ph(lt, 6)), ST_JD, {}); woodGun(c, r.hand[0] + 30, r.hand[1], 0.35);
    tag(c, 'FIVE LOCKED DOORS', 960, 140, lt - 0.3, {size: 40}); illus(c, lt, WINK); },
  w_lock: (c, lt, v, d) => { wprint(c); cellBars(c, 760, 600, 800, 640, 10); for (let k = 0; k < 6; k++) actor(c, 460 + k * 120, 900, 300, k % 2 ? POSES.armsUp() : POSES.stand(), k % 3 ? ST_DEP : ST_PRS, {}); const r = actor(c, 1400, 1020, 460, POSES.reach(1), ST_JD, {face: 'left'});
    box(c, r.hand[0] - 10, r.hand[1], 40, 60, '#c9a84a', {lw: 4, ink: WINK}); tag(c, 'GUARDS AND PRISONERS LOCKED IN', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, WINK); },
  w_car: (c, lt, v, d) => { const m = v.mode || 'take'; wprint(c); if (m === 'take') { box(c, 960, 1000, 1420, 60, '#cdbf9f'); ford(c, 1150, 940, 1.2); const r = actor(c, lerp(600, 880, easeOut(clamp01(lt / 1.4))), 1020, 440, POSES.walk(ph(lt, 6)), ST_JD, {});
      for (let k = 0; k < 2; k++) { c.save(); c.translate(r.hand[0] - 20 + k * 30, r.hand[1] - 10); c.rotate(-0.4); box(c, 0, 0, 160, 24, WINK); box(c, -40, 24, 26, 40, WINK); c.restore(); } tag(c, 'THE SHERIFF\'S OWN FORD', 960, 140, lt - 0.3, {size: 40}); }
    else { const sx = (lt * 260) % 600; for (let k = 0; k < 6; k++) line(c, [[300 + ((k * 300 + sx) % 1400), 1000], [420 + ((k * 300 + sx) % 1400), 1000]], {lw: 10, col: WINK}); for (let k = 0; k < 5; k++) { const tx = 1700 - ((k * 340 + lt * 300) % 1600); shape(c, [[tx, 780], [tx - 60, 960], [tx + 60, 960]], WINK); }
      ford(c, 960, 960 + Math.sin(lt * 18) * 3, 1.3); tag(c, m === 'west' ? 'WEST, INTO ILLINOIS · WITH 2 HOSTAGES' : 'HOSTAGES LET GO · UNHARMED', 960, 140, lt - 0.3, {size: 38});
      if (m === 'free') { actor(c, 520, 1020, 420, POSES.wave(ph(lt, 4)), ST_HOS, {}); actor(c, 660, 1020, 420, POSES.stand(), ST_DEP, {}); } }
    illus(c, lt, WINK); },
  w_cinema: (c, lt, v, d) => { wprint(c, '#2a2420'); box(c, 960, 380, 900, 220, WINK, {lw: 8, ink: '#c9a84a'}); for (let k = 0; k < 18; k++) disc(c, 540 + k * 50, 280, 9, (Math.floor(lt * 6) + k) % 3 ? '#f2d36a' : '#7a6a3a'); for (let k = 0; k < 18; k++) disc(c, 540 + k * 50, 480, 9, (Math.floor(lt * 6) + k + 1) % 3 ? '#f2d36a' : '#7a6a3a');
    big(c, 'BIOGRAPH', 960, 410, 96, '#f2d36a'); box(c, 960, 800, 700, 440, '#3a302a', {lw: 6, ink: '#c9a84a'}); box(c, 960, 1000, 1420, 60, '#4a4038');
    for (let k = 0; k < 3; k++) actor(c, 400 + k * 150, 1020, 420, POSES.stand(), ST_AGT, {}); c.save(); c.globalAlpha *= 0.85; actor(c, 1400, 1020, 420, POSES.walk(ph(lt, 5)), ST_JD, {face: 'left'}); c.restore();
    tag(c, 'CHICAGO · 22 JULY 1934', 960, 140, lt - 0.3, {size: 40, bgc: 'rgba(232,220,192,0.92)', col: WINK}); illus(c, lt, '#e8dcc0'); },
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
  c.fillText(`THE FILEROOM · DILLINGER'S WOODEN GUN · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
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
