// Baker Street: beat renderer for the standalone Short. Case scenes use the b_ prefix.
// node fast/bakerstreet.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('blueprint'); // white-line plans of the street, tunnel and vault for a dig-in robbery (rule 7; recent long looks: classic, painted)
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';
const IM = {}; { const dir = R + 'fast/assets/bakerstreet/'; for (const f of fs.readdirSync(dir)) if (/\.(jpg|png)$/.test(f)) IM[f.replace(/\.(jpg|png)$/, '')] = await img(dir + f); }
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
// ---------- Baker Street scenes (b_ prefix; blueprint look: white-line cross-sections of the street, the tunnel and the vault). Built new for this case. ----------
const BP = '#1d4e7e', BL = 'rgba(235,244,255,0.92)', BLD = 'rgba(235,244,255,0.35)', AMB = '#ffcf5a';
const ST_GA = {skin: '#e9d8c4', hair: '#3a2a1a', shirt: '#7d8a96', pants: '#3e4a56', shoe: '#1a1a1a'};
const ST_GB = {skin: '#e2c9ae', hair: '#6a4a2a', shirt: '#a07a5a', pants: '#4a3a2e', shoe: '#1a1a1a'};
const ST_RR = {skin: '#ecd2b4', hair: '#8a8478', shirt: '#c8b88a', pants: '#5a5246', shoe: '#1a1a1a'}; // radio ham Robert Rowlands
const ST_BOB = {skin: '#e0c0a0', hair: '#2a2018', shirt: '#1e2a44', pants: '#1a2236', shoe: '#0c0c0c', hat: '#1a2236'};
function bpBg(c) { wash(c, BP); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
function ob(c, x, y, w, h, {lw = 4, col = BL, fill = null, dash = null} = {}) { c.save(); if (fill) { c.fillStyle = fill; c.fillRect(x - w / 2, y - h / 2, w, h); } c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash(dash); c.strokeRect(x - w / 2, y - h / 2, w, h); c.restore(); }
function note(c, s, x, y, a = 1, size = 26) { mono(c, s, x, y, size, BL, a, 'center', true); }
function facade(c, x, y, w, h, name, lit = false) { ob(c, x, y - h / 2, w, h); for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) ob(c, x + k * w * 0.28, y - h + 80 + r * 120, w * 0.16, 70, {lw: 3, fill: lit && r === 0 && k === 0 ? 'rgba(255,207,90,0.5)' : null}); ob(c, x, y - 60, w * 0.7, 110, {lw: 3}); note(c, name, x, y - 52, 1, 24); }
function crossSection(c, y0 = 560) { line(c, [[0, y0], [W, y0]], {lw: 5, col: BL}); c.save(); c.globalAlpha *= 0.25; for (let x = 0; x < W; x += 40) line(c, [[x, y0 + 10], [x + 30, y0 + 40]], {lw: 2, col: BL}); c.restore(); }
function radioSet(c, x, y, s = 1, lt = 0) { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, 0, 300, 170, '#2a2a2a', {r: 10, lw: 4, ink: BL}); box(c, -60, -20, 140, 70, '#c8a050', {r: 6}); line(c, [[-110, -20], [-10, -20]], {lw: 2, col: '#2a2a2a'}); const n = -110 + ((lt * 30) % 100); line(c, [[n, -50], [n, 10]], {lw: 3, col: '#d23a2e'});
  disc(c, 90, -20, 26, '#555', {lw: 3, ink: BL}); disc(c, 90, 45, 18, '#555'); line(c, [[120, -85], [190, -260]], {lw: 4, col: BL}); c.restore(); }
function waves(c, x, y, lt, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = AMB; c.lineWidth = 4; for (let k = 0; k < 4; k++) { const r = ((lt * 120 + k * 60) % 240) + 20; c.globalAlpha = a * (1 - r / 260); c.beginPath(); c.arc(x, y, r, -0.9, 0.9); c.stroke(); } c.restore(); }

Object.assign(S, {
  b_radio: (c, lt, v, d) => { const m = v.mode || 'listen'; bpBg(c); ob(c, 960, 900, 1500, 30, {lw: 3}); ob(c, 700, 760, 600, 40, {lw: 3}); radioSet(c, 700, 660, 1, lt); actor(c, 1180, 900, 480, m === 'call' ? POSES.phone() : POSES.sitChair(), ST_RR, {face: 'left'});
    waves(c, 830, 560, lt, 0.9); if (m === 'listen') { tag(c, '"...WE\'RE IN..."', 960, 180, lt - 0.8, {size: 44}); tag(c, 'A RADIO HAM · LONDON · 1971', 960, 980, lt - 0.3, {size: 34}); }
    else { tag(c, '2 A.M. · HE CALLS SCOTLAND YARD', 960, 180, lt - 0.3, {size: 40}); }
    illus(c, lt, BL); },
  b_street: (c, lt, v, d) => { bpBg(c); line(c, [[0, 880], [W, 880]], {lw: 5, col: BL}); facade(c, 560, 880, 340, 560, 'LE SAC · 189', true); facade(c, 960, 880, 340, 560, 'CHICKEN INN'); facade(c, 1360, 880, 340, 560, 'LLOYDS BANK · 185');
    const a = clamp01((lt - 0.8) / 0.6); if (a > 0) { c.save(); c.globalAlpha *= a; line(c, [[560, 260], [560, 200], [1360, 200], [1360, 260]], {lw: 4, col: AMB, dash: [14, 10]}); note(c, 'TWO DOORS APART', 960, 180, 1, 30); c.restore(); }
    actor(c, lerp(380, 520, easeOut(clamp01(lt / 1.2))), 880, 260, POSES.walk(ph(lt, 6)), ST_GA, {}); tag(c, 'BAKER STREET · LONDON', 960, 990, lt - 0.3, {size: 36}); illus(c, lt, BL); },
  b_tunnel: (c, lt, v, d) => { bpBg(c); crossSection(c, 430); for (const [x, n] of [[480, 'LE SAC'], [960, 'CHICKEN INN'], [1440, 'LLOYDS BANK']]) { ob(c, x, 270, 380, 300, {lw: 3}); note(c, n, x, 270, 0.9, 26); }
    ob(c, 1440, 760, 300, 260, {lw: 5, col: AMB}); note(c, 'VAULT', 1440, 770, 1, 34); const p = easeInOut(clamp01(lt / Math.max(2, d - 0.3))); const tx = lerp(560, 1240, p);
    line(c, [[480, 440], [480, 760]], {lw: 70, col: 'rgba(10,20,40,0.6)'}); line(c, [[480, 760], [tx, 760]], {lw: 90, col: 'rgba(10,20,40,0.6)'}); line(c, [[450, 440], [450, 715], [tx, 715]], {lw: 3, col: BL}); line(c, [[510, 440], [510, 805], [tx, 805]], {lw: 3, col: BL});
    for (let x = 600; x < tx; x += 90) line(c, [[x, 715], [x, 805]], {lw: 3, col: BLD}); actor(c, tx - 40, 800, 150, POSES.crawl(ph(lt, 6)), ST_GA, {}); actor(c, tx - 170, 800, 150, POSES.dig(ph(lt, 5)), ST_GB, {});
    big(c, `${Math.round(40 * p)} FT`, 900, 940, 70, AMB); note(c, 'UNDER THE RESTAURANT', 900, 990, 0.9, 26); illus(c, lt, BL); },
  b_roof: (c, lt, v, d) => { wash(c, '#0f2a48'); for (let i = 0; i < 30; i++) disc(c, (i * 331) % W, (i * 71) % 380, 1.6, 'rgba(255,255,255,0.6)'); box(c, 960, 880, W, 400, '#163a60'); for (let x = 200; x < W; x += 300) { ob(c, x, 700, 80, 120, {lw: 3}); }
    const r = actor(c, 900, 900, 460, POSES.phone(), ST_GB, {face: 'right'}); waves(c, r.hand[0] + 40, r.hand[1] - 30, lt, 0.8); for (let k = 0; k < 4; k++) disc(c, 1350 + k * 60, 560 - k * 20, 10, AMB, {a: 0.5 + osc(lt, 4 + k, 0.4)});
    tag(c, 'THE LOOKOUT · ON A ROOFTOP', 960, 150, lt - 0.3, {size: 38}); illus(c, lt, BL); },
  b_vault: (c, lt, v, d) => { const m = v.mode || 'break'; bpBg(c); ob(c, 960, 560, 1200, 700, {lw: 6}); for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { const x = 420 + k * 120, y = 300 + r * 110; const open = m !== 'break' && ((k * 7 + r * 3) % 4 !== 0 || m === 'empty');
      ob(c, x, y, 100, 90, {lw: 3, fill: open ? 'rgba(10,20,40,0.65)' : null}); if (!open) disc(c, x + 30, y, 6, BL); }
    if (m === 'break') { const p = easeOut(clamp01(lt / 1.4)); disc(c, 960, 900, 110 * p, 'rgba(10,20,40,0.9)', {lw: 5, ink: AMB}); actor(c, 960, lerp(1100, 960, p), 300, POSES.climb(ph(lt, 5)), ST_GA, {}); glow(c, 960, 880, 260, 'rgba(255,207,90,0.4)', p); tag(c, 'THE NIGHT OF 11 SEPTEMBER 1971', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'empty') { actor(c, 1300, 1000, 420, POSES.headInHands(), ST_BOB, {face: 'left'}); actor(c, 620, 1000, 420, POSES.armsUp(), ST_GA, {}); const n = v.still ? 268 : Math.round(268 * easeOut(clamp01(lt / 1.4))); box(c, 960, 150, 560, 110, 'rgba(10,20,40,0.85)'); big(c, `${n} BOXES EMPTIED`, 960, 180, 64, AMB); }
    if (m === 'cash') { for (let i = 0; i < 26; i++) { const t = (lt * 0.6 + i / 26) % 1; c.save(); c.translate(500 + (i * 173) % 920, 220 + t * 700); c.rotate(i + t * 4); cash(c, 0, 0, 110, 46, '#d9c27a'); c.restore(); } for (let i = 0; i < 6; i++) { c.save(); c.translate(560 + i * 160, 420 + osc(lt, 2 + i, 20)); disc(c, 0, 0, 22, '#f2f2f2', {lw: 3, ink: '#888'}); c.restore(); } }
    illus(c, lt, BL); },
  b_police: (c, lt, v, d) => { const m = v.mode || 'search'; bpBg(c);
    if (m === 'search') { for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const i = r * 8 + k, on = i < 32 * clamp01(lt / Math.max(1.5, d - 0.5)); ob(c, 420 + k * 155, 280 + r * 150, 120, 100, {lw: 3, fill: on ? 'rgba(255,207,90,0.25)' : null}); note(c, 'BANK', 420 + k * 155, 288 + r * 150, on ? 1 : 0.4, 20); if (on) line(c, [[390 + k * 155, 288 + r * 150], [405 + k * 155, 305 + r * 150], [450 + k * 155, 260 + r * 150]], {lw: 5, col: AMB}); }
      tag(c, '750 BANKS CHECKED', 960, 960, lt - 0.3, {size: 44}); }
    else { line(c, [[0, 940], [W, 940]], {lw: 4, col: BL}); ob(c, 1200, 620, 520, 620, {lw: 6}); disc(c, 1200, 620, 160, null, {lw: 8, ink: AMB}); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + lt * 0.3; line(c, [[1200, 620], [1200 + Math.cos(a) * 140, 620 + Math.sin(a) * 140]], {lw: 4, col: AMB}); } box(c, 1200, 830, 140, 60, '#2a3a50', {lw: 3, ink: BL}); note(c, 'TIME LOCK', 1200, 838, 1, 22);
      actor(c, 640, 940, 460, lt < 1.6 ? POSES.reach(1) : POSES.shrug(), ST_BOB, {}); actor(c, 420, 940, 440, POSES.lookBack(), ST_BOB, {face: 'left'}); tag(c, 'THE DOOR LOOKED UNTOUCHED', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt, BL); },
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
  c.fillText(`THE FILEROOM · BAKER STREET · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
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
