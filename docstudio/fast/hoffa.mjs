// Jimmy Hoffa disappearance (July 1975): beat renderer for the Shorts. Case scenes use the h_ prefix.
// node fast/hoffa.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('sketch'); // an investigation told in pencil (rule 7; recent long episodes: classic, painted, cutout)
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';
const IM = {}; { const dir = R + 'fast/assets/hoffa/'; for (const f of fs.readdirSync(dir)) if (f.endsWith('.jpg')) IM[f.slice(0, -4)] = await img(dir + f); }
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
    kenBurns(c, IM[v.img], lt / d, {from: kb[0] + 0.04 * (1 - e), to: kb[1], fx: kb[2], tx: kb[3]}); c.restore(); if (v.focus) focusMark(c, v.focus[0] * W, v.focus[1] * H, v.focus[2] * W, lt); c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, 0, W, H); label(c, v.label, lt); if (v.title) { const [a, dy] = rise(lt, 0.4); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 30; big(c, v.title, W / 2, 560 + dy, 150, TXT, a, 6); c.restore(); } },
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
const FILL = 'MISSING PERSON DETROIT FIELD OFFICE BLOOMFIELD TOWNSHIP SUBJECT LAST SEEN MACHUS RED FOX VEHICLE PONTIAC WITNESS STATED INTERVIEWED REFERENCE GRAND JURY MERCURY INQUIRY FILE CONCERNING'.split(' ');
const MATCH_CUTS = (() => { const ts = [0]; let d = 0.27; while (ts[ts.length - 1] < 2.7) { ts.push(ts[ts.length - 1] + d); d = Math.max(0.067, d * 0.85); } return ts; })();
const matchIdx = (lt) => { let k = 0; while (k + 1 < MATCH_CUTS.length && MATCH_CUTS[k + 1] <= lt) k++; return k; };
// ---------- Jimmy Hoffa scenes (h_ prefix; sketch look: pencil lines over pale washes, 1970s colours). Built new for this case (rule 7). ----------
// Shorts show the centre 1440 px of the frame, so every subject sits between x 300 and 1620.
const INKC = '#24211c', PAPR = '#efe8d6', OCHRE = '#d8b45a', OLIVE = '#8c9460', RUST = '#b5603a', TEALW = '#7fa9a6', SKYW = '#cfdfe3', DUSK = '#e6b58a', NIGHTW = '#4a5566', MAROON = '#7a2e34', GRASS = '#a9b77c', CONC = '#c9c4b6';
const ST_JH = {skin: '#d9a780', hair: '#15120f', shirt: '#2f3f63', pants: '#283550', shoe: '#14110e'}; // Hoffa, 1975: dark blue shirt and trousers, slicked black hair
const ST_JO = {skin: '#e2b896', hair: '#6b5a4a', shirt: '#c9879a', pants: '#8a5f6c', shoe: '#3a2a26'}; // Josephine at home
const ST_AG = {skin: '#d6a985', hair: '#3a2c20', shirt: '#ece7dc', pants: '#3b3f46', shoe: '#14110e', jacket: '#4b5059', tie: '#7a2a24'}; // FBI agent, 1970s
const ST_AG2 = {skin: '#c38e68', hair: '#1e1712', shirt: '#e6e2d6', pants: '#2f3a33', shoe: '#14110e', jacket: '#5a6352', tie: '#2f4a6a'};
const ST_CREW = {skin: '#d2a07a', hair: '#4a3a2a', shirt: '#e0a43a', pants: '#3d4c5e', shoe: '#2a221c', cap: '#e0a43a'}; // dig crew in hi-vis
const ST_CREW2 = {skin: '#b98260', hair: '#1c1510', shirt: '#d8d23a', pants: '#3a3a3a', shoe: '#2a221c', cap: '#f2f2ea'};
const ST_CO = {skin: '#dcae88', hair: '#2a1d14', shirt: '#9a7a4a', pants: '#4a3a2a', shoe: '#1b130d', jacket: '#6a5a3a'}; // Chuckie O'Brien
const ST_FS = {skin: '#dcb090', hair: '#cfcac0', shirt: '#ece6da', pants: '#3a3632', shoe: '#14110e', jacket: '#5c5248', tie: '#3a4a5a'}; // Frank Sheeran, older
const ST_JP = {skin: '#dcb08d', hair: '#e6e2da', shirt: '#f1ece0', pants: '#2c3038', shoe: '#14110e', jacket: '#33384a', tie: '#8a2a2a'}; // James P. Hoffa, today
const ST_PRESS = {skin: '#cf9d77', hair: '#5a4632', shirt: '#e8e1cf', pants: '#5a4a3a', shoe: '#1d1813', jacket: '#8a7454'};
const ST_SEN = {skin: '#dcb08d', hair: '#bdb6aa', shirt: '#eee8dc', pants: '#2c2c30', shoe: '#14110e', jacket: '#2c2c34', tie: '#3a5a8a'};
const ST_DRV = {skin: '#c48c66', hair: '#3a2a1c', shirt: '#6a86a8', pants: '#34404e', shoe: '#1d1813', cap: '#2a3a52'}; // truck driver
const ST_DRV2 = {skin: '#e0b494', hair: '#7a5a3a', shirt: '#b8884a', pants: '#3a3a42', shoe: '#1d1813'};
const ST_LIN = {skin: '#d8a985', hair: '#8a8478', shirt: '#e8e4da', pants: '#4a4a50', shoe: '#14110e', jacket: '#6a6a74'}; // the man who found the car
const ST_DOC = {skin: '#d9b08f', hair: '#3a3028', shirt: '#f4f4f0', pants: '#3a3d44', shoe: '#14110e'};
const SHADE = {skin: '#2a2a30', hair: '#2a2a30', shirt: '#2a2a30', pants: '#2a2a30', shoe: '#2a2a30'};
function hIll(c, lt) { if (SHORT) mono(c, 'ILLUSTRATION', 1600, 64, 24, 'rgba(36,33,28,0.75)', clamp01(lt / 0.4), 'right', true); else mono(c, 'ILLUSTRATION', 70, 64, 24, 'rgba(36,33,28,0.75)', clamp01(lt / 0.4), 'left', true); }
function wash(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); }
function sk(c, x, y, w, h, fill, {lw = 5, r = 0, ink = INKC} = {}) { c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore(); }
function ln(c, pts, {lw = 5, col = INKC, dash = null} = {}) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); c.restore(); }
function shp(c, pts, fill, {lw = 5} = {}) { c.save(); c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INKC; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore(); }
function hatch(c, x, y, w, h, {step = 18, a = 0.22, ang = 1} = {}) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = `rgba(36,33,28,${a})`; c.lineWidth = 2; for (let i = -h; i < w; i += step) { c.beginPath(); c.moveTo(x + i, y + (ang > 0 ? h : 0)); c.lineTo(x + i + h, y + (ang > 0 ? 0 : h)); c.stroke(); } c.restore(); }
function ground(c, y, col, {sky = SKYW} = {}) { wash(c, sky); c.fillStyle = col; c.fillRect(0, y, W, H - y); ln(c, [[0, y], [W, y]], {lw: 4}); hatch(c, 0, y, W, H - y, {step: 26, a: 0.12}); }
function slip(c, s, x, y, lt, {size = 44, col = '#f6f0e0', ink = INKC, rot = -0.02, red = false} = {}) { const a = clamp01(lt / 0.25); if (a <= 0) return; c.save(); c.font = `700 ${size}px "Oswald"`; c.letterSpacing = '2px'; const w = c.measureText(s).width + size; const k = lerp(1.25, 1, easeOut(a)); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); c.rotate(rot); sk(c, 0, 0, w, size * 1.5, red ? '#b8332a' : col, {lw: 4}); c.fillStyle = red ? '#fff' : ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.04); c.restore(); }
function hairJH(c, r, h, f = 1) { const [x, y] = r.head, k = h * 0.094; c.save(); c.fillStyle = ST_JH.hair; c.beginPath(); c.ellipse(x - k * 0.1 * f, y - k * 0.55, k * 1.05, k * 0.5, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(240,240,240,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - k * 0.7, y - k * 0.75); c.lineTo(x + k * 0.6, y - k * 0.8); c.stroke(); c.restore(); }
function specs(c, r, h, f = 1) { const [x, y] = r.head, k = h * 0.094; c.save(); c.strokeStyle = INKC; c.lineWidth = Math.max(2, k * 0.12); c.beginPath(); c.arc(x + k * 0.45 * f, y - k * 0.05, k * 0.28, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + k * 0.2 * f, y - k * 0.08); c.lineTo(x - k * 0.5 * f, y - k * 0.2); c.stroke(); c.restore(); }
const JH = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_JH, o); hairJH(c, r, h, o.face === 'left' ? -1 : 1); return r; };
const JO = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_JO, o);
const AG = (c, x, y, h, p, n = 0, o = {}) => actor(c, x, y, h, p, n ? ST_AG2 : ST_AG, o);
const CREW = (c, x, y, h, p, n = 0, o = {}) => actor(c, x, y, h, p, n ? ST_CREW2 : ST_CREW, o);
const CO = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_CO, o);
const FS = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_FS, o); specs(c, r, h, o.face === 'left' ? -1 : 1); return r; };
const JP = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_JP, o); specs(c, r, h, o.face === 'left' ? -1 : 1); return r; };
function car70(c, x, y, s, col, {door = 0, face = 1, driver = null, lights = false} = {}) { // a long 1970s sedan, side view
  c.save(); c.translate(x, y); c.scale(s * face, s);
  shp(c, [[-330, -70], [-330, -150], [-180, -165], [-110, -245], [120, -245], [190, -165], [330, -150], [335, -70]], col);
  shp(c, [[-160, -168], [-100, -230], [-10, -230], [-10, -168]], '#dfe8ea', {lw: 4}); shp(c, [[10, -168], [10, -230], [110, -230], [165, -168]], '#dfe8ea', {lw: 4});
  if (driver) { c.save(); c.beginPath(); c.rect(-160, -232, 330, 66); c.clip(); driver(c); c.restore(); }
  ln(c, [[-330, -112], [335, -112]], {lw: 3}); ln(c, [[0, -165], [0, -75]], {lw: 3}); sk(c, 30, -128, 30, 8, '#cfcfcf', {lw: 2});
  if (lights) { c.fillStyle = 'rgba(255,230,150,0.85)'; c.beginPath(); c.moveTo(335, -120); c.lineTo(900, -200); c.lineTo(900, -20); c.fill(); }
  for (const wx of [-200, 210]) { c.fillStyle = '#1d1b18'; c.beginPath(); c.arc(wx, -70, 52, 0, 7); c.fill(); c.fillStyle = '#9a968c'; c.beginPath(); c.arc(wx, -70, 22, 0, 7); c.fill(); }
  if (door > 0) { c.save(); c.translate(0, -165); c.transform(1 - 0.55 * door, -0.08 * door, 0, 1, 0, 0); shp(c, [[0, 0], [0, 92], [175, 92], [175, 0], [160, -3], [110, -65], [10, -65]], col, {lw: 4}); c.restore(); }
  c.restore();
}
function restaurant(c, x, y, {dusk = false} = {}) { // a low suburban restaurant with a pole sign
  sk(c, x, y - 170, 760, 340, dusk ? '#9a6a54' : '#b8805e'); hatch(c, x - 380, y - 340, 760, 340, {step: 22, a: 0.16});
  shp(c, [[x - 420, y - 330], [x + 420, y - 330], [x + 380, y - 400], [x - 380, y - 400]], '#5a4a40');
  for (let i = 0; i < 3; i++) sk(c, x - 250 + i * 160, y - 200, 110, 90, dusk ? '#f2cf8a' : '#d9e6e8', {lw: 4});
  sk(c, x + 250, y - 120, 110, 240, '#4a3a30', {lw: 4}); sk(c, x + 225, y - 120, 6, 6, OCHRE, {lw: 1});
  ln(c, [[x - 520, y], [x - 520, y - 470]], {lw: 12}); sk(c, x - 520, y - 520, 300, 120, '#b8332a', {lw: 5, r: 10});
  text(c, 'MACHUS', x - 520, y - 532, {size: 42, color: '#f6f0e0', track: 4}); text(c, 'RED FOX', x - 520, y - 486, {size: 36, color: '#f6f0e0', track: 4});
}
function lot(c, {sky = SKYW, col = CONC, dusk = false} = {}) { ground(c, 760, col, {sky}); for (let i = 0; i < 7; i++) ln(c, [[300 + i * 210, 790], [260 + i * 230, 1040]], {lw: 5, col: 'rgba(250,250,240,0.85)'}); restaurant(c, 1180, 760, {dusk}); }
function booth(c, x, y) { sk(c, x, y - 290, 150, 230, '#9aa8ae'); shp(c, [[x - 95, y - 410], [x + 95, y - 410], [x + 75, y - 380], [x - 75, y - 380]], '#7a8a92'); sk(c, x, y - 300, 70, 120, '#3a3e42', {lw: 4}); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) sk(c, x - 18 + k * 18, y - 320 + i * 22, 10, 10, '#ddd', {lw: 1}); text(c, 'PHONE', x, y - 424, {size: 30, color: INKC, track: 4}); }
function wallClock(c, x, y, r, hh, mm) { sk(c, x, y, r * 2, r * 2, '#f6f0e0', {r, lw: 5}); const ha = ((hh % 12) + mm / 60) / 12 * 2 * Math.PI, ma = mm / 60 * 2 * Math.PI; ln(c, [[x, y], [x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5]], {lw: 7}); ln(c, [[x, y], [x + Math.sin(ma) * r * 0.8, y - Math.cos(ma) * r * 0.8]], {lw: 4, col: '#b8332a'}); }
function house(c, x, y, s = 1, col = '#d9c9a0') { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, -150, 520, 300, col); hatch(c, -260, -300, 520, 300, {step: 24, a: 0.12}); shp(c, [[-300, -295], [300, -295], [0, -470]], '#7a5a48'); sk(c, -130, -170, 110, 90, '#dfe8ea', {lw: 4}); sk(c, 130, -170, 110, 90, '#dfe8ea', {lw: 4}); sk(c, 0, -90, 90, 180, '#6a4a38', {lw: 4}); c.restore(); }
function treeS(c, x, y, s = 1, col = OLIVE) { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, -110, 40, 220, '#7a5a40', {lw: 4}); for (const [dx, dy, r] of [[-70, -260, 110], [70, -270, 105], [0, -350, 120]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = INKC; c.lineWidth = 4; c.stroke(); } c.restore(); }
function hole(c, x, y, w, h = 0.32) { c.save(); c.beginPath(); c.ellipse(x, y, w / 2, w * h / 2, 0, 0, 7); c.fillStyle = '#3a2a1c'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 5; c.stroke(); c.beginPath(); c.ellipse(x, y + w * 0.04, w / 2 * 0.8, w * h / 2 * 0.65, 0, 0, Math.PI); c.fillStyle = '#20160e'; c.fill(); c.restore();
  shp(c, [[x + w * 0.45, y - 10], [x + w * 0.62, y - w * 0.2], [x + w * 0.85, y - w * 0.12], [x + w * 0.95, y + 10]], '#8a6a44'); }
function excavator(c, x, y, s, ph) { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, -60, 380, 80, '#3a3632', {r: 36}); sk(c, 0, -170, 300, 140, '#e0a43a'); sk(c, -70, -270, 140, 120, '#e0a43a'); sk(c, -70, -275, 100, 80, '#dfe8ea', {lw: 4});
  const a1 = -0.9 + Math.sin(ph) * 0.25, a2 = 1.4 + Math.sin(ph + 1) * 0.3; const j1 = [100 + Math.cos(a1) * 300, -200 + Math.sin(a1) * 300], j2 = [j1[0] + Math.cos(a1 + a2) * 260, j1[1] + Math.sin(a1 + a2) * 260];
  ln(c, [[100, -200], j1], {lw: 34, col: INKC}); ln(c, [[100, -200], j1], {lw: 24, col: '#e0a43a'}); ln(c, [j1, j2], {lw: 26, col: INKC}); ln(c, [j1, j2], {lw: 17, col: '#e0a43a'}); shp(c, [[j2[0] - 40, j2[1]], [j2[0] + 50, j2[1] - 10], [j2[0] + 40, j2[1] + 60], [j2[0] - 30, j2[1] + 50]], '#5a5048'); c.restore(); }
function tape(c, y, lt) { const p = easeOut(clamp01(lt / 0.8)); c.save(); c.strokeStyle = '#e8c83a'; c.lineWidth = 22; c.beginPath(); c.moveTo(260, y); c.quadraticCurveTo(960, y + 40, 260 + 1400 * p, y); c.stroke(); c.font = '700 18px "Oswald"'; c.fillStyle = INKC; for (let x = 320; x < 260 + 1400 * p - 80; x += 260) c.fillText('POLICE LINE · DO NOT CROSS', x, y + 7 + 20 * Math.sin((x - 260) / 1400 * Math.PI)); c.restore(); }
function barn(c, x, y) { sk(c, x, y - 190, 420, 380, '#a8483a'); hatch(c, x - 210, y - 380, 420, 380, {step: 20, a: 0.18, ang: -1}); shp(c, [[x - 240, y - 370], [x, y - 520], [x + 240, y - 370]], '#6a3a30'); sk(c, x, y - 110, 180, 220, '#8a3a30', {lw: 4}); ln(c, [[x - 90, y - 220], [x + 90, y], [x - 90, y], [x + 90, y - 220]], {lw: 4}); }
function fence(c, y) { for (let x = 260; x < 1700; x += 120) sk(c, x, y - 60, 16, 120, '#e8e0cc', {lw: 3}); ln(c, [[250, y - 90], [1700, y - 90]], {lw: 5}); ln(c, [[250, y - 40], [1700, y - 40]], {lw: 5}); }
function skyway(c, y0) { // a long steel truss highway bridge overhead
  c.fillStyle = '#5a6a6a'; c.fillRect(0, y0, W, 70); ln(c, [[0, y0], [W, y0]], {lw: 5}); ln(c, [[0, y0 + 70], [W, y0 + 70]], {lw: 5}); for (let x = -40; x < W; x += 120) { ln(c, [[x, y0 + 70], [x + 60, y0 + 160], [x + 120, y0 + 70]], {lw: 6, col: '#3a4a4a'}); } ln(c, [[0, y0 + 160], [W, y0 + 160]], {lw: 8, col: '#3a4a4a'});
  for (const x of [380, 960, 1540]) { sk(c, x, (y0 + 160 + 900) / 2, 60, 900 - y0 - 160, '#6a7a78', {lw: 5}); hatch(c, x - 30, y0 + 160, 60, 900 - y0 - 160, {step: 14, a: 0.3}); } }
function radarCart(c, x, y) { sk(c, x, y - 60, 160, 70, '#e0a43a', {r: 8}); for (const wx of [-50, 50]) { c.fillStyle = INKC; c.beginPath(); c.arc(x + wx, y - 18, 20, 0, 7); c.fill(); } ln(c, [[x - 80, y - 90], [x - 170, y - 230]], {lw: 6}); sk(c, x + 10, y - 115, 70, 40, '#3a3e42', {lw: 3}); }
function stamped(c, v, lt, d, s = 'NOTHING FOUND', x = 960, y = 470) { if (/2$/.test(v.mode || '')) stamp(c, s, x, y, lt - Math.min(0.9, d * 0.45), {size: 120, rot: -8}); }
function phoneW(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, 0, 150, 80, '#d8c8a8', {r: 14}); sk(c, 0, -56, 170, 34, '#d8c8a8', {r: 16}); sk(c, 0, 4, 60, 44, '#f4f0e6', {r: 22, lw: 3}); c.restore(); }
function micStand(c, x, y, n = 3) { for (let i = 0; i < n; i++) { const mx = x - (n - 1) * 26 + i * 52; ln(c, [[mx, y], [mx + (i - 1) * 8, y - 90]], {lw: 5}); sk(c, mx + (i - 1) * 8, y - 104, 26, 38, ['#3a3e42', '#b8332a', '#2f4a6a'][i % 3], {r: 10, lw: 3}); } }
function podium(c, x, y) { shp(c, [[x - 150, y], [x + 150, y], [x + 120, y - 300], [x - 120, y - 300]], '#7a5a40'); sk(c, x, y - 310, 300, 30, '#6a4a32', {lw: 4}); }
function frameCard(c, image, x, y, w, rot, lt, label = '') { if (!image) return; const s = w / image.width, h = image.height * s; const e = easeOut(clamp01(lt / 0.35)); c.save(); c.translate(x, y + 40 * (1 - e)); c.rotate(rot); c.globalAlpha *= e; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 20; c.fillStyle = '#f6f0e0'; c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + (label ? 64 : 28)); c.shadowColor = 'transparent'; c.filter = 'grayscale(1) contrast(1.05)'; c.drawImage(image, -w / 2, -h / 2, w, h); c.filter = 'none'; c.strokeStyle = INKC; c.lineWidth = 3; c.strokeRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + (label ? 64 : 28)); if (label) { c.font = '400 24px "Courier Prime"'; c.fillStyle = INKC; c.textAlign = 'center'; c.fillText(label, 0, h / 2 + 36); } c.fillStyle = '#b8332a'; c.beginPath(); c.arc(0, -h / 2 - 2, 10, 0, 7); c.fill(); c.restore(); }
const ph = (lt, k = 5) => lt * k;

Object.assign(S, {
  h_phone: (c, lt, v, d) => { const m = v.mode;
    if (m === 'wife') { wash(c, '#ead8c0'); hatch(c, 0, 0, W, 780, {step: 30, a: 0.08}); c.fillStyle = '#c9a878'; c.fillRect(0, 780, W, 300); ln(c, [[0, 780], [W, 780]]); sk(c, 1300, 360, 300, 240, '#bcd6dc'); ln(c, [[1300, 240], [1300, 480]], {lw: 4}); ln(c, [[1150, 360], [1450, 360]], {lw: 4});
      wallClock(c, 640, 250, 80, 2, 15 + Math.min(4, lt * 0.6)); const low = easeInOut(clamp01((lt - 1.2) / 1.4)); const r = JO(c, 960, 960, 620, low > 0.5 ? POSES.slump() : POSES.phone(), {}); phoneW(c, 1180, 700, 0.9); if (low > 0.5) { sk(c, r.hand[0], r.hand[1], 30, 60, '#d8c8a8', {r: 10, lw: 3}); } slip(c, 'JOSEPHINE HOFFA · AT HOME', 960, 160, lt - 0.3, {size: 40}); hIll(c, lt); return; }
    if (m === 'split') { wash(c, SKYW); c.fillStyle = CONC; c.fillRect(0, 820, 960, 260); booth(c, 560, 820); const r = JH(c, 700, 860, 560, POSES.phone(), {face: 'left'}); ln(c, [[r.hand[0], r.hand[1]], [560, 560]], {lw: 3});
      c.fillStyle = '#ead8c0'; c.fillRect(960, 0, 960, 1080); c.fillStyle = '#c9a878'; c.fillRect(960, 820, 960, 260); ln(c, [[960, 0], [960, H]], {lw: 8}); phoneW(c, 1450, 780, 0.8); JO(c, 1250, 900, 560, POSES.phone(), {}); wallClock(c, 1450, 260, 70, 2, 15);
      const p = (lt * 1.6) % 1; c.save(); c.globalAlpha *= 0.8; for (let i = 0; i < 3; i++) { c.strokeStyle = '#b8332a'; c.lineWidth = 6; c.beginPath(); c.arc(960, 430, 40 + ((p + i / 3) % 1) * 160, -0.6, 0.6); c.stroke(); c.beginPath(); c.arc(960, 430, 40 + ((p + i / 3) % 1) * 160, Math.PI - 0.6, Math.PI + 0.6); c.stroke(); } c.restore();
      slip(c, '2:15 PM', 960, 150, lt - 0.2, {red: true}); hIll(c, lt); return; }
    lot(c, {sky: '#e8dcc0'}); booth(c, 560, 820); const hang = m === 'hang' && lt > 0.8; const r = JH(c, 720, 870, 600, hang ? POSES.lookBack() : POSES.phone(), {face: 'left'});
    ln(c, [[hang ? 560 : r.hand[0], hang ? 500 : r.hand[1]], [560, 560]], {lw: 3}); if (!hang) { c.save(); const a = clamp01((lt - 0.4) / 0.3); c.globalAlpha *= a; sk(c, 980, 330, 420, 110, '#f6f0e0', {r: 40}); shp(c, [[800, 380], [770, 440], [860, 382]], '#f6f0e0', {lw: 4}); text(c, '"NOBODY SHOWED UP."', 980, 348, {font: 'Courier Prime Bold', weight: 400, size: 36, color: INKC}); c.restore(); }
    slip(c, 'JULY 30, 1975', 1180, 160, lt - 0.3); hIll(c, lt); },
  h_lot: (c, lt, v, d) => { const m = v.mode;
    if (m === 'door') { wash(c, '#e9dcc4'); c.fillStyle = CONC; c.fillRect(0, 900, W, 180); car70(c, 960, 1080, 2.6, '#5a7a5a', {door: easeOut(clamp01((lt - 0.5) / 0.9))}); slip(c, 'UNLOCKED', 960, 170, lt - 0.9, {red: true, size: 54}); hIll(c, lt); return; }
    const morn = m === 'morning', empty = m === 'empty'; lot(c, {sky: morn ? '#f0d9b5' : empty ? DUSK : SKYW, dusk: empty});
    if (morn) { c.fillStyle = 'rgba(255,220,160,0.35)'; c.beginPath(); c.arc(1600, 300, 120, 0, 7); c.fill(); }
    let cx = 760; if (m === 'arrive') cx = lerp(-300, 760, easeOut(clamp01(lt / 2.0)));
    car70(c, cx, 1010, 1.15, '#5a7a5a', {driver: m === 'arrive' && lt < 2.0 ? (cc) => { JH(cc, 30, -40, 260, POSES.drive(), {}); } : null});
    if (m === 'arrive' && lt > 2.0) JH(c, lerp(1000, 1180, clamp01((lt - 2.0) / 1.2)), 1030, 620, POSES.walk(ph(lt, 7)), {});
    if (m === 'meet') { JH(c, 1220, 1030, 620, POSES.stand(), {face: 'left'}); for (let i = 0; i < 2; i++) { const a = clamp01((lt - 0.5 - i * 0.4) / 0.4); c.save(); c.globalAlpha *= a * 0.7; const r = actor(c, 420 + i * 190, 1040, 600, POSES.stand(), SHADE, {noFace: true}); c.restore(); if (a > 0.5) text(c, '?', r.head[0], r.head[1] + 20, {size: 80, color: '#f6f0e0', alpha: a}); } slip(c, 'TWO MEN TIED TO THE MOB', 960, 150, lt - 1.2, {size: 40}); }
    if (m === 'wait') { const x = 1150 + Math.sin(lt * 0.9) * 160; const back = Math.cos(lt * 0.9) < 0; JH(c, x, 1030, 620, lt > 2.2 ? POSES.lookBack() : POSES.walk(ph(lt, 6)), {face: back ? 'left' : 'right'}); wallClock(c, 1500, 300, 80, 2, 5 + Math.min(40, lt * 9)); }
    if (morn) { const a = clamp01((lt - 1.0) / 0.4); if (a > 0) actor(c, lerp(1560, 1280, clamp01((lt - 1) / 1.6)), 1040, 620, lt < 2.6 ? POSES.walk(ph(lt, 6)) : POSES.point(), ST_LIN, {face: 'left'}); slip(c, 'JULY 31 · 7:20 AM', 960, 150, lt - 0.3); }
    if (empty) { for (let i = 0; i < 9; i++) { const x = ((lt * 140 + i * 230) % 1700) + 120, y = 980 + Math.sin(i * 2.1 + lt) * 40; c.fillStyle = 'rgba(120,100,70,0.35)'; c.beginPath(); c.ellipse(x, y, 30, 6, 0, 0, 7); c.fill(); } }
    hIll(c, lt); },
  h_union: (c, lt, v, d) => { ground(c, 820, '#b9b29a', {sky: '#dcd6c6'}); for (let i = 0; i < 3; i++) { const x = 420 + i * 540; sk(c, x, 600, 360, 280, ['#b8604a', '#6a86a8', '#d8b45a'][i]); sk(c, x + 230, 650, 110, 180, '#8a8a80'); for (const wx of [-110, 110, 250]) { c.fillStyle = INKC; c.beginPath(); c.arc(x + wx, 800, 34, 0, 7); c.fill(); } }
    sk(c, 960, 250, 820, 120, '#f6f0e0', {lw: 6}); text(c, 'TEAMSTERS', 960, 290, {size: 92, color: '#2f3f63', track: 14});
    for (let i = 0; i < 7; i++) { const a = clamp01((lt - i * 0.15) / 0.3); if (a <= 0) continue; const st = [ST_DRV, ST_DRV2][i % 2]; actor(c, 360 + i * 200, 1060, 430 + (i % 3) * 30, lt > 1.2 && i % 2 ? POSES.armsUp() : POSES.wave(ph(lt, 1) + i), st, {face: i < 3 ? 'right' : 'left'}); }
    const n = counter(Math.max(0, lt - 0.6), 2000000, 1.6); sk(c, 960, 430, 600, 110, '#2f3f63', {r: 10}); text(c, fmt(n) + '+', 960, 468, {size: 84, color: '#f6f0e0', track: 4}); mono(c, 'MEMBERS', 960, 530, 32, INKC, clamp01(lt - 1), 'center', true); hIll(c, lt); },
  h_fight: (c, lt, v, d) => { wash(c, '#e4dccb'); hatch(c, 0, 0, W, H, {step: 34, a: 0.06}); podium(c, 960, 1000); micStand(c, 960, 690, 4);
    JH(c, 960, 860, 560, POSES.argue(lt), {}); for (let i = 0; i < 4; i++) { const x = [330, 520, 1400, 1590][i]; actor(c, x, 1100, 520, i % 2 ? POSES.read() : POSES.point(), ST_PRESS, {face: i < 2 ? 'right' : 'left'}); }
    const fl = (Math.floor(lt * 2.2) % 3 === 0) && (lt * 2.2) % 1 < 0.2; if (fl) { c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(0, 0, W, H); }
    slip(c, 'OUT OF PRISON · 1971', 700, 170, lt - 0.3); slip(c, 'FIGHTING TO WIN BACK THE UNION', 1150, 260, lt - 1.0, {size: 38, red: true}); hIll(c, lt); },
  h_leave: (c, lt, v, d) => { ground(c, 860, GRASS, {sky: '#d6e4e6'}); house(c, 560, 860, 1.0); treeS(c, 1560, 860, 1.0); const t1 = Math.min(d * 0.45, 2.2);
    if (lt < t1) { car70(c, 1200, 960, 0.85, '#5a7a5a', {}); JH(c, lerp(700, 1000, lt / t1), 980, 460, POSES.walk(ph(lt, 7)), {}); }
    else { const x = 1200 + easeIn(clamp01((lt - t1) / 2.2)) * 900; car70(c, x, 960, 0.85, '#5a7a5a', {driver: (cc) => JH(cc, 30, -40, 250, POSES.drive(), {})}); }
    slip(c, 'LAKE ORION, MICHIGAN · A LITTLE AFTER 1 P.M.', 960, 160, lt - 0.3, {size: 38}); hIll(c, lt); },
  h_home: (c, lt, v, d) => { wash(c, '#ead8c0'); c.fillStyle = '#c9a878'; c.fillRect(0, 820, W, 260); ln(c, [[0, 820], [W, 820]]); sk(c, 1350, 330, 340, 260, '#f2d2a2'); c.fillStyle = 'rgba(255,200,120,0.4)'; c.beginPath(); c.arc(1400, 380, 60, 0, 7); c.fill(); ln(c, [[1350, 200], [1350, 460]], {lw: 4});
    sk(c, 860, 760, 620, 30, '#7a5a40'); ln(c, [[600, 775], [600, 980]], {lw: 10}); ln(c, [[1120, 775], [1120, 980]], {lw: 10}); phoneW(c, 1010, 715, 0.75);
    const sit = lt >= d * 0.45; if (sit) { sk(c, 720, 860, 160, 24, '#6a4a32', {lw: 4}); ln(c, [[650, 870], [650, 985]], {lw: 8}); ln(c, [[790, 870], [790, 985]], {lw: 8}); ln(c, [[650, 860], [640, 650]], {lw: 8}); } const r = JO(c, 760, 990, 560, sit ? POSES.headInHands() : POSES.phone(), {}); wallClock(c, 400, 260, 70, 7, 0);
    frameCard(c, IM.H03, 560, 380, 220, -0.04, lt - 0.6, 'FATHER AND SON · 1965'); slip(c, 'THE NEXT MORNING', 1000, 140, lt - 0.3); hIll(c, lt); },
  h_dig: (c, lt, v, d) => { const m = (v.mode || '').replace('2', '');
    if (m === 'farm') { ground(c, 780, '#b0a070', {sky: '#dbe2d6'}); barn(c, 1450, 780); fence(c, 800); excavator(c, 760, 980, 0.95, ph(lt, 1.6)); hole(c, 1120, 990, 320); AG(c, 420, 1050, 420, POSES.point(), 0, {}); CREW(c, 1350, 1060, 420, POSES.dig(ph(lt, 3)), 0, {face: 'left'}); slip(c, 'HORSE FARM · 2006', 960, 150, lt - 0.2); tape(c, 1030, lt); }
    else if (m === 'drive') { ground(c, 800, CONC, {sky: '#dfe4e6'}); house(c, 1350, 800, 0.95, '#c9d2c0'); sk(c, 760, 600, 70, 420, '#e0a43a'); ln(c, [[760, 390], [760, 1000]], {lw: 8}); sk(c, 760, 960, 260, 90, '#5a5048'); const dr = Math.sin(lt * 20) * 3; ln(c, [[760, 1000 + dr], [760, 1040 + dr]], {lw: 14, col: '#3a3632'}); CREW(c, 520, 1050, 420, POSES.kneelWork(ph(lt, 4)), 1, {}); CREW(c, 1000, 1050, 420, POSES.read(), 0, {face: 'left'}); slip(c, 'DRIVEWAY · ROSEVILLE · 2012', 960, 150, lt - 0.2); }
    else if (m === 'field') { ground(c, 720, GRASS, {sky: '#dbe6ea'}); for (let i = 0; i < 2; i++) { shp(c, [[400 + i * 900, 720], [560 + i * 900, 560], [720 + i * 900, 720]], '#eeeae0'); } excavator(c, 1300, 960, 0.8, ph(lt, 1.4)); hole(c, 820, 950, 360); for (let i = 0; i < 3; i++) (i === 1 ? AG : CREW)(c, 420 + i * 190, 1060, 400, i === 1 ? POSES.peek() : POSES.dig(ph(lt, 3) + i), i % 2, {}); slip(c, 'FIELD · OAKLAND TOWNSHIP · 2013', 960, 150, lt - 0.2); tape(c, 1010, lt); }
    else if (m === 'bridge') { ground(c, 900, '#9a9078', {sky: '#d6dcdc'}); skyway(c, 170); const x = lerp(380, 1260, clamp01(lt / Math.max(2, d))); radarCart(c, x, 1000); CREW(c, x - 200, 1050, 420, POSES.pull(ph(lt, 4)), 0, {}); AG(c, 1450, 1050, 420, POSES.read(), 1, {face: 'left'}); slip(c, 'UNDER THE PULASKI SKYWAY · NEW JERSEY', 960, 120, lt - 0.2, {size: 38}); }
    else if (m === 'drum') { ground(c, 760, '#8a8070', {sky: '#d0ccbc'}); for (let i = 0; i < 7; i++) shp(c, [[200 + i * 230, 760], [300 + i * 230, 640 - (i % 3) * 40], [420 + i * 230, 760]], ['#9a9078', '#7a7462', '#a89a80'][i % 3]); sk(c, 960, 900, 200, 260, '#6a7a6a', {r: 12}); for (const yy of [820, 900, 980]) ln(c, [[860, yy], [1060, yy]], {lw: 5}); text(c, '?', 960, 640, {size: 180, color: '#b8332a', alpha: clamp01((lt - 0.4) / 0.4)}); slip(c, 'A NEWSPAPER CLAIM · 2015 · NEVER CONFIRMED', 960, 150, lt - 0.2, {size: 38}); }
    else { wash(c, '#d9ceb4'); hatch(c, 0, 0, W, H, {step: 28, a: 0.1}); hole(c, 900, 780, 600, 0.36); ln(c, [[1180, 600], [1240, 860]], {lw: 12, col: '#7a5a40'}); sk(c, 1240, 880, 70, 60, '#9a9a9a', {lw: 3});
      const r = AG(c, 470, 1060, 470, POSES.shrug(), 0, {}); AG(c, 1560, 1060, 470, POSES.slump(), 1, {face: 'left'}); slip(c, 'EMPTY', 960, 220, lt - 0.6, {red: true, size: 54}); }
    stamped(c, v, lt, d); hIll(c, lt); },
  h_agents: (c, lt, v, d) => { wash(c, '#dcd8cc'); c.fillStyle = '#a89a80'; c.fillRect(0, 860, W, 220); ln(c, [[0, 860], [W, 860]]); sk(c, 960, 320, 620, 380, '#c8a878');
    frameCard(c, IM.H07, 860, 330, 200, -0.03, lt - 0.2, 'MISSING · 1975'); for (let i = 0; i < 3; i++) sk(c, 1080, 200 + i * 90, 150, 60, '#f6f0e0', {lw: 3}); ln(c, [[960, 260], [1010, 210]], {lw: 3, col: '#b8332a'}); ln(c, [[960, 400], [1010, 380]], {lw: 3, col: '#b8332a'});
    for (let i = 0; i < 3; i++) { const x = 420 + i * 540; sk(c, x, 820, 340, 30, '#7a5a40'); sk(c, x + 60, 770, 120, 60, '#5a5a5a', {lw: 3}); AG(c, x - 60, 980, 470, POSES.type(lt + i), i % 2, {}); }
    const n = Math.floor(clamp01(lt / Math.max(1.5, d * 0.7)) * 12); for (let i = 0; i < n; i++) sk(c, 1640 - (i % 2) * 120, 1040 - Math.floor(i / 2) * 62, 110, 58, '#c9a870', {lw: 3});
    const k = counter(Math.max(0, lt - 0.4), 200, 1.4); sk(c, 470, 180, 320, 120, '#2f3f63', {r: 10}); text(c, k + '+', 470, 215, {size: 80, color: '#f6f0e0'}); mono(c, 'FBI AGENTS', 470, 290, 32, INKC, clamp01(lt - 0.8), 'center', true); hIll(c, lt); },
  h_dogs: (c, lt, v, d) => { ground(c, 820, CONC, {sky: '#e2dccc'}); car70(c, 1060, 960, 1.05, MAROON, {}); const dx = lerp(380, 690, easeOut(clamp01(lt / 1.6)));
    c.save(); c.translate(dx, 960); sk(c, 0, -90, 190, 70, '#7a5a3a', {r: 30}); sk(c, 105, -130, 70, 60, '#7a5a3a', {r: 20}); shp(c, [[90, -160], [110, -200], [126, -158]], '#5a3a22'); for (const lx of [-70, -30, 40, 70]) ln(c, [[lx, -60], [lx + Math.sin(lt * 8 + lx) * 8, 0]], {lw: 12}); ln(c, [[-95, -110], [-140, -150 + Math.sin(lt * 10) * 10]], {lw: 8}); c.restore();
    const r = AG(c, dx - 230, 990, 470, POSES.pull(ph(lt, 2)), 1, {}); ln(c, [[r.hand[0], r.hand[1]], [dx + 60, 860]], {lw: 3});
    if (lt > 1.6) { const a = clamp01((lt - 1.6) / 0.3); for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= a * (1 - ((lt * 1.4 + i / 3) % 1)); c.strokeStyle = '#b8332a'; c.lineWidth = 5; c.beginPath(); c.arc(dx + 140, 820, 20 + ((lt * 1.4 + i / 3) % 1) * 90, -1, 1); c.stroke(); c.restore(); } }
    slip(c, 'A BORROWED CAR · JULY 30, 1975', 960, 150, lt - 0.3, {size: 38}); hIll(c, lt); },
  h_dna: (c, lt, v, d) => { wash(c, '#e4ebe8'); for (let i = 0; i < 6; i++) sk(c, 380 + i * 230, 190, 180, 200, i % 2 ? '#c8dad6' : '#d6e4e0', {lw: 3}); sk(c, 960, 900, 1500, 60, '#9aa6a4');
    c.save(); sk(c, 620, 560, 460, 460, '#f6f6f0', {r: 230, lw: 8}); c.beginPath(); c.arc(620, 560, 226, 0, 7); c.clip(); c.strokeStyle = '#2a1d14'; c.lineWidth = 10; c.beginPath(); for (let x = 380; x <= 860; x += 10) c.lineTo(x, 560 + Math.sin(x / 40 + lt) * 60 + (x - 620) * 0.3); c.stroke(); c.restore(); mono(c, 'ONE HAIR', 620, 830, 34, INKC, clamp01(lt - 0.4), 'center', true);
    for (let k = 0; k < 2; k++) { const x0 = 1150 + k * 200; sk(c, x0, 560, 140, 460, '#f6f6f0', {lw: 4}); for (let i = 0; i < 9; i++) { const a = clamp01((lt - 0.8 - i * 0.12) / 0.2); if (a <= 0) continue; c.save(); c.globalAlpha *= a; c.fillStyle = '#2f3f63'; c.fillRect(x0 - 50, 370 + i * 44 + ((i * 37) % 13), 100, 14); c.restore(); } mono(c, k ? 'HOFFA' : 'CAR', x0, 830, 30, INKC, 1, 'center', true); }
    actor(c, 1640, 1060, 480, POSES.read(), ST_DOC, {face: 'left'}); slip(c, 'REPORTED MATCH · 2001', 1250, 150, lt - 1.8, {red: true}); hIll(c, lt); },
  h_obrien: (c, lt, v, d) => { const m = v.mode;
    if (m === 'old') { wash(c, '#e6dcc6'); hatch(c, 0, 0, W, H, {step: 30, a: 0.07}); c.fillStyle = '#b8a888'; c.fillRect(0, 860, W, 220); sk(c, 860, 760, 300, 180, '#8a5a4a', {r: 20}); const r = actor(c, 860, 960, 560, POSES.sitWork(0), {...ST_CO, hair: '#d8d4ca'}, {}); ln(c, [[r.hand[0], r.hand[1]], [r.hand[0] + 30, 960]], {lw: 8, col: '#5a3a22'});
      slip(c, 'CHUCKIE O\'BRIEN · DIED 2020', 1240, 300, lt - 0.3); slip(c, 'NEVER CHARGED', 1240, 420, lt - 1.0, {red: true}); hIll(c, lt); return; }
    wash(c, '#ded6c4'); hatch(c, 0, 0, W, 860, {step: 34, a: 0.06}); c.fillStyle = '#a89a80'; c.fillRect(0, 860, W, 220); micStand(c, 960, 700, 3);
    CO(c, 960, 960, 560, m === 'press' ? POSES.argue(lt) : POSES.shrug(), {}); for (let i = 0; i < 4; i++) { const x = [330, 540, 1380, 1590][i]; actor(c, x, 1100, 500, i % 2 ? POSES.read() : POSES.point(), ST_PRESS, {face: i < 2 ? 'right' : 'left'}); }
    if (m === 'press') slip(c, 'ACCUSED · NEVER CHARGED', 960, 170, lt - 0.4, {size: 42}); else { c.save(); const a = clamp01((lt - 0.3) / 0.3); c.globalAlpha *= a; sk(c, 1280, 330, 460, 110, '#f6f0e0', {r: 40}); text(c, '"HE WAS NEVER IN IT."', 1280, 348, {font: 'Courier Prime Bold', weight: 400, size: 34, color: INKC}); c.restore(); slip(c, 'CHUCKIE O\'BRIEN · FOSTER SON', 700, 170, lt - 0.2, {size: 40}); }
    hIll(c, lt); },
  h_board: (c, lt, v, d) => { wash(c, '#b89a6a'); hatch(c, 0, 0, W, H, {step: 12, a: 0.08}); sk(c, 960, 540, 1500, 860, '#c8a878', {lw: 10});
    const cards = [['FLORIDA SWAMP?', 420, 260], ['GIANTS STADIUM?', 1500, 260], ['DETROIT HOUSE?', 420, 820], ['HORSE FARM?', 1500, 820], ['UNDER A BRIDGE?', 960, 880]];
    frameCard(c, IM.H01, 960, 470, 240, 0.02, lt - 0.1, 'JIMMY HOFFA');
    cards.forEach(([s, x, y], i) => { const a = clamp01((lt - 0.3 - i * 0.25) / 0.3); if (a <= 0) return; if (v.mode !== 'q') ln(c, [[960, 470], [lerp(960, x, a), lerp(470, y, a)]], {lw: 4, col: '#b8332a'}); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * 0.04); sk(c, 0, 0, 330, 90, '#f6f0e0', {lw: 3}); text(c, s, 0, 14, {size: 38, color: INKC, track: 2}); c.restore(); });
    if (v.mode === 'open') stamp(c, 'CASE OPEN', 960, 640, lt - 0.8, {size: 130, rot: -7}); if (v.mode === 'q') text(c, '?', 1300, 600, {size: 300, color: '#b8332a', alpha: clamp01((lt - 0.8) / 0.4)}); },
  h_senate: (c, lt, v, d) => { wash(c, '#d8cdb6'); for (let i = 0; i < 5; i++) sk(c, 360 + i * 300, 380, 40, 520, '#e8e0cc', {lw: 4}); sk(c, 960, 170, 1500, 80, '#7a5a40'); text(c, 'U.S. SENATE · 1982', 960, 190, {size: 50, color: '#f6f0e0', track: 8});
    for (let i = 0; i < 3; i++) actor(c, 560 + i * 400, 760, 380, i === 1 ? POSES.point() : POSES.read(), ST_SEN, {}); sk(c, 960, 700, 1340, 150, '#6a4a32'); hatch(c, 290, 625, 1340, 150, {step: 22, a: 0.18}); for (let i = 0; i < 3; i++) sk(c, 560 + i * 400, 660, 160, 34, '#f6f0e0', {lw: 3});
    sk(c, 960, 980, 520, 30, '#7a5a40'); micStand(c, 960, 960, 2); const r = actor(c, 960, 1110, 440, POSES.argue(lt * 0.5), SHADE, {noFace: true, face: 'left'}); slip(c, 'MOB INFORMANT · CLAIM', 1350, 920, lt - 0.5, {size: 38}); hIll(c, lt); },
  h_swamp: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#e6b58a'); g.addColorStop(1, '#c9a070'); c.fillStyle = g; c.fillRect(0, 0, W, 620); c.fillStyle = '#5a6a5a'; c.fillRect(0, 600, W, 480); ln(c, [[0, 600], [W, 600]]);
    for (let i = 0; i < 6; i++) { const x = 300 + i * 260; c.fillStyle = '#4a5a40'; c.fillRect(x - 14, 260, 28, 360); for (let k = 0; k < 6; k++) ln(c, [[x, 300 + k * 18], [x + (k % 2 ? 90 : -90), 340 + k * 18]], {lw: 6, col: '#6a7a4a'}); }
    for (let i = 0; i < 4; i++) { const p = (lt * 0.5 + i / 4) % 1; c.save(); c.globalAlpha = 1 - p; c.strokeStyle = '#d8dcc8'; c.lineWidth = 4; c.beginPath(); c.ellipse(960, 820, 60 + p * 400, (60 + p * 400) * 0.2, 0, 0, 7); c.stroke(); c.restore(); }
    text(c, '?', 960, 800, {size: 200, color: '#f6f0e0', alpha: clamp01((lt - 0.4) / 0.5)}); slip(c, 'A FLORIDA SWAMP? · NEVER PROVEN', 960, 160, lt - 0.3, {size: 40}); hIll(c, lt); },
  h_stadium: (c, lt, v, d) => { const down = v.mode === 'down'; ground(c, 820, '#7a8a5a', {sky: '#d6dee2'});
    const k = down ? clamp01(lt / Math.max(2, d - 0.5)) : 0; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); const top = lerp(300, 700, easeIn(k));
    shp(c, [[260, 820], [360, top], [1560, top], [1660, 820]], '#c8c4b8'); for (let i = 0; i < 8; i++) ln(c, [[300 + i * 20, lerp(top, 820, i / 8)], [1620 - i * 20, lerp(top, 820, i / 8)]], {lw: 3, col: 'rgba(36,33,28,0.4)'}); c.restore();
    sk(c, 960, 900, 1100, 120, '#6a9a50'); for (let i = 1; i < 10; i++) ln(c, [[410 + i * 110, 842], [410 + i * 110, 958]], {lw: 3, col: '#f2f2ea'});
    if (!down) { c.save(); const a = clamp01((lt - 0.6) / 0.4); c.globalAlpha *= a; ln(c, [[1380, 870], [1440, 930]], {lw: 12, col: '#b8332a'}); ln(c, [[1440, 870], [1380, 930]], {lw: 12, col: '#b8332a'}); c.restore(); actor(c, 480, 1080, 380, POSES.point(), SHADE, {noFace: true}); slip(c, 'A HITMAN\'S CLAIM · 1989', 960, 160, lt - 0.3); }
    else { excavator(c, 520, 1060, 0.7, ph(lt, 2)); excavator(c, 1420, 1060, 0.7, ph(lt, 2) + 2); for (let i = 0; i < 12; i++) { const p = (lt * 0.4 + i / 12) % 1; c.fillStyle = `rgba(200,190,170,${0.5 * (1 - p)})`; c.beginPath(); c.arc(400 + i * 100, top - p * 200, 40 + p * 60, 0, 7); c.fill(); } slip(c, '2010 · NOTHING FOUND', 960, 160, lt - 0.6, {red: true}); }
    hIll(c, lt); },
  h_book: (c, lt, v, d) => { if (v.mode === 'house') { ground(c, 860, '#a8a080', {sky: '#d6d6d0'}); house(c, 960, 860, 1.1, '#c8b8a0'); c.save(); c.globalAlpha *= 0.6; actor(c, 1460, 1000, 460, POSES.point(), ST_FS, {face: 'left'}); c.restore(); slip(c, 'A DETROIT HOUSE · HIS CLAIM', 960, 150, lt - 0.3); hIll(c, lt); return; }
    wash(c, '#e4dac4'); hatch(c, 0, 0, W, H, {step: 30, a: 0.07}); c.fillStyle = '#9a7a5a'; c.fillRect(0, 840, W, 240); const e = easeOut(clamp01(lt / 0.6));
    c.save(); c.translate(1220, 520 + 60 * (1 - e)); c.rotate(-0.06); sk(c, 0, 0, 380, 520, '#3a4a5a', {lw: 6}); sk(c, -170, 0, 40, 520, '#2a3644', {lw: 4}); text(c, 'A CONFESSION?', 20, -60, {size: 50, color: '#f6f0e0'}); text(c, '2004', 20, 40, {size: 60, color: OCHRE}); c.restore();
    FS(c, 640, 1000, 600, lt < 1.6 ? POSES.read() : POSES.point(), {}); slip(c, 'FRANK SHEERAN · HOFFA\'S FRIEND', 700, 160, lt - 0.3, {size: 40}); hIll(c, lt); },
  h_floor: (c, lt, v, d) => { if (v.mode === 'lab') { wash(c, '#e4ebe8'); sk(c, 960, 860, 1400, 60, '#9aa6a4'); for (let i = 0; i < 3; i++) sk(c, 560 + i * 120, 720, 50, 220, '#f6f6f0', {r: 24, lw: 4}); c.fillStyle = '#9a2a2a'; c.fillRect(546, 740, 28, 80);
      const a = clamp01((lt - 0.4) / 0.4); c.save(); c.globalAlpha *= a; sk(c, 1200, 520, 560, 300, '#f6f0e0', {lw: 4}); mono(c, 'FBI LAB · BLOOD SAMPLE', 1200, 430, 32, INKC, 1, 'center', true); text(c, 'NOT HOFFA\'S', 1200, 560, {size: 80, color: '#b8332a'}); c.restore(); actor(c, 1640, 1060, 470, POSES.reach(1), ST_DOC, {face: 'left'}); hIll(c, lt); return; }
    wash(c, '#d8c8a8'); for (let i = 0; i < 10; i++) { const up = i === 4 || i === 5; const y = 600 + i * 50; c.save(); if (up) { c.translate(960, y); c.rotate(-0.25 * easeOut(clamp01((lt - 0.6 - (i - 4) * 0.4) / 0.6))); c.translate(-960, -y); } sk(c, 960, y, 1700, 46, i % 2 ? '#b88a5a' : '#a87a4a', {lw: 3}); c.restore(); }
    CREW(c, 640, 1060, 460, POSES.kneelWork(ph(lt, 4)), 1, {}); AG(c, 1320, 1060, 480, POSES.peek(), 0, {face: 'left'}); slip(c, 'MAY 2004 · THE FLOORBOARDS', 960, 200, lt - 0.3); hIll(c, lt); },
  h_film: (c, lt, v, d) => { if (v.mode === 'doubt') { wash(c, '#e2d8c2'); for (let i = 0; i < 6; i++) sk(c, 420 + i * 70, 420, 56, 360, ['#7a4a3a', '#3a5a6a', '#8a7a4a'][i % 3], {lw: 3}); sk(c, 1100, 820, 700, 40, '#7a5a40');
      actor(c, 1100, 1000, 560, POSES.shrug(), ST_DOC, {}); slip(c, 'MANY EXPERTS DOUBT IT', 1150, 260, lt - 0.3, {red: true}); hIll(c, lt); return; }
    wash(c, '#2a2a30'); const fl = 0.85 + 0.15 * Math.sin(lt * 23); c.save(); c.globalAlpha *= fl; sk(c, 960, 400, 1100, 520, '#e8e0cc', {lw: 6}); c.restore(); text(c, 'THE IRISHMAN', 960, 400, {size: 110, color: INKC, track: 8}); mono(c, 'A FILM · 2019', 960, 480, 36, INKC, 1, 'center', true);
    c.save(); c.globalAlpha *= 0.35; c.fillStyle = '#f6f0e0'; c.beginPath(); c.moveTo(960, -40); c.lineTo(410, 140); c.lineTo(1510, 140); c.fill(); c.restore(); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) actor(c, 460 + i * 200 + r * 100, 1150 + r * 120, 420, POSES.sitWork(0), SHADE, {noFace: true}); hIll(c, lt); },
  h_son: (c, lt, v, d) => { wash(c, '#e0d8c8'); hatch(c, 0, 0, W, H, {step: 34, a: 0.06}); podium(c, 760, 1040); micStand(c, 760, 730, 3); JP(c, 760, 900, 560, POSES.argue(lt * 0.6), {});
    const a = clamp01((lt - 0.6) / 0.4); c.save(); c.globalAlpha *= a; c.translate(1270, 480); c.rotate(0.03); sk(c, 0, 0, 560, 300, '#f6f0e0', {lw: 5}); text(c, '"SOLVED,', 0, -20, {size: 80, color: INKC}); text(c, 'NOT SHELVED."', 0, 80, {size: 80, color: '#b8332a'}); c.restore();
    slip(c, 'JAMES P. HOFFA · HIS SON · JULY 2026', 960, 150, lt - 0.3, {size: 38}); hIll(c, lt); },
});
// ---------- Long-episode scenes (Jan 2027): family, warehouse, Kennedy, courts, prison, the last afternoon, the files ----------
const ST_YJ = {skin: '#dcae88', hair: '#15120f', shirt: '#8a7a5a', pants: '#4a4a52', shoe: '#2a221c', cap: '#5a5a4a'}; // young Jimmy, 1931 warehouse
const ST_YJO = {skin: '#e6bc9c', hair: '#5a4434', shirt: '#b8826a', pants: '#6a4a44', shoe: '#2a1e18'}; // young Josephine, 1930s
const ST_WK = {skin: '#c99a74', hair: '#3a2e22', shirt: '#7a8a9a', pants: '#3a3e46', shoe: '#2a221c', cap: '#4a4a44'};
const ST_WK2 = {skin: '#e0b494', hair: '#7a5a3a', shirt: '#a8946a', pants: '#44403a', shoe: '#2a221c'};
const ST_BOSS = {skin: '#e0b898', hair: '#9a9488', shirt: '#eee8dc', pants: '#2c2c30', shoe: '#14110e', jacket: '#3a3a40', tie: '#6a2a2a'};
const ST_RFK = {skin: '#e4bc9c', hair: '#7a5432', shirt: '#f1ece0', pants: '#25282e', shoe: '#14110e', jacket: '#2a3e6a', tie: '#1a2a4a'}; // Robert Kennedy, 1957
const ST_JH5 = {skin: '#d9a780', hair: '#15120f', shirt: '#f1ece0', pants: '#2a2c30', shoe: '#14110e', jacket: '#5a3e2a', tie: '#8a2a2a'}; // Hoffa in a suit, 1950s-60s
const ST_JUDGE = {skin: '#dcb090', hair: '#d8d2c6', shirt: '#eee8dc', pants: '#151517', shoe: '#14110e', jacket: '#151517'};
const ST_GRD = {skin: '#cf9d77', hair: '#3a2e22', shirt: '#5a6a7a', pants: '#3a4450', shoe: '#14110e', cap: '#3a4450'};
const ST_FITZ = {skin: '#e0b898', hair: '#cfcac0', shirt: '#eee8dc', pants: '#3a3632', shoe: '#14110e', jacket: '#4a4a50', tie: '#6a5a2a'};
const ST_KID = {skin: '#e6bc9c', hair: '#4a3626', shirt: '#d8b45a', pants: '#4a5a6a', shoe: '#2a221c'};
const ST_KID2 = {skin: '#e6bc9c', hair: '#6a4a34', shirt: '#c9879a', pants: '#8a5f6c', shoe: '#2a221c'};
const ST_PROS = {skin: '#d6a985', hair: '#5a4632', shirt: '#eee8dc', pants: '#3a3d44', shoe: '#14110e', jacket: '#4a4438', tie: '#2f4a6a'};
const YJ = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_YJ, o); return r; };
const J5 = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_JH5, o); hairJH(c, r, h, o.face === 'left' ? -1 : 1); return r; };
const RFK = (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, ST_RFK, o); const [hx, hy] = r.head, k = h * 0.094; c.save(); c.fillStyle = ST_RFK.hair; c.beginPath(); c.ellipse(hx + k * 0.15, hy - k * 0.6, k * 1.1, k * 0.55, -0.15, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(hx + k * 0.7 * (o.face === 'left' ? -1 : 1), hy - k * 0.45, k * 0.45, k * 0.3, 0.4, 0, 7); c.fill(); c.restore(); return r; };
function room(c, wall, floor, fy = 820) { wash(c, wall); hatch(c, 0, 0, W, fy, {step: 34, a: 0.06}); c.fillStyle = floor; c.fillRect(0, fy, W, H - fy); ln(c, [[0, fy], [W, fy]]); }
function windowS(c, x, y, w, h, sky) { sk(c, x, y, w, h, sky, {lw: 6}); ln(c, [[x, y - h / 2], [x, y + h / 2]], {lw: 4}); ln(c, [[x - w / 2, y], [x + w / 2, y]], {lw: 4}); }
function table(c, x, y, w = 520) { sk(c, x, y, w, 26, '#8a6a48'); ln(c, [[x - w / 2 + 30, y + 13], [x - w / 2 + 30, y + 150]], {lw: 10}); ln(c, [[x + w / 2 - 30, y + 13], [x + w / 2 - 30, y + 150]], {lw: 10}); }
function chair(c, x, y, f = 1) { ln(c, [[x, y], [x, y - 130], [x + 70 * f, y - 130]], {lw: 8, col: '#6a4a32'}); ln(c, [[x + 70 * f, y - 130], [x + 70 * f, y]], {lw: 8, col: '#6a4a32'}); ln(c, [[x - 4 * f, y - 130], [x - 10 * f, y - 280]], {lw: 8, col: '#6a4a32'}); }
function wallPhone(c, x, y, ring = 0) { sk(c, x, y, 90, 150, '#d8c8a8', {r: 12}); sk(c, x, y - 30, 40, 100, '#c8b898', {r: 16, lw: 3}); sk(c, x, y + 40, 40, 40, '#f4f0e6', {r: 20, lw: 3}); if (ring > 0) for (let i = 1; i <= 3; i++) { c.save(); c.globalAlpha *= ring * (0.9 - i * 0.2); ln(c, [[x - 70 - i * 18, y - 60], [x - 90 - i * 18, y - 20], [x - 70 - i * 18, y + 20]], {lw: 4}); ln(c, [[x + 70 + i * 18, y - 60], [x + 90 + i * 18, y - 20], [x + 70 + i * 18, y + 20]], {lw: 4}); c.restore(); } }
function steaks(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, 0, 260, 40, '#f4f0e6', {r: 20}); for (const dx of [-55, 55]) { c.beginPath(); c.ellipse(dx, -16, 58, 30, 0.2, 0, 7); c.fillStyle = '#b8604a'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 4; c.stroke(); ln(c, [[dx - 30, -22], [dx + 20, -6]], {lw: 3, col: '#7a3a2a'}); } c.restore(); }
function crate(c, x, y, s = 1, berries = false) { sk(c, x, y, 130 * s, 80 * s, '#c8a070', {lw: 4}); ln(c, [[x - 65 * s, y], [x + 65 * s, y]], {lw: 3}); if (berries) for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x - 50 * s + i * 17 * s, y - 42 * s + (i % 2) * 6, 12 * s, 0, 7); c.fillStyle = '#c8302a'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 2; c.stroke(); } }
function truck(c, x, y, s, col, label = '') { c.save(); c.translate(x, y); c.scale(s, s); sk(c, -120, -190, 560, 260, col); hatch(c, -400, -320, 560, 260, {step: 26, a: 0.12}); if (label) text(c, label, -120, -170, {size: 64, color: '#f6f0e0', track: 6}); shp(c, [[160, -60], [160, -260], [300, -260], [360, -170], [360, -60]], '#b8604a'); sk(c, 270, -210, 90, 70, '#dfe8ea', {lw: 4}); for (const wx of [-320, -170, 270]) { c.fillStyle = '#1d1b18'; c.beginPath(); c.arc(wx, -50, 48, 0, 7); c.fill(); c.fillStyle = '#9a968c'; c.beginPath(); c.arc(wx, -50, 18, 0, 7); c.fill(); } c.restore(); }
function docPaper(c, x, y, w, h, rot, lines, lt, {head = '', hl = -1, stampTxt = '', stampAt = 1.0} = {}) { const e = easeOut(clamp01(lt / 0.4)); c.save(); c.translate(x, y + 50 * (1 - e)); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 24; c.fillStyle = '#f6f0e0'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent'; c.strokeStyle = INKC; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h);
  if (head) mono(c, head, 0, -h / 2 + 70, 30, INKC, 1, 'center', true); lines.forEach((s, i) => { const y0 = -h / 2 + 140 + i * 52; if (typeof s === 'string') { mono(c, s, -w / 2 + 50, y0, 26, INKC, 1, 'left'); if (i === hl) { const p = easeOut(clamp01((lt - 0.8) / 0.6)); c.font = '400 26px "Courier Prime"'; ln(c, [[-w / 2 + 50, y0 + 10], [-w / 2 + 50 + c.measureText(s).width * p, y0 + 10]], {lw: 6, col: '#b8332a'}); } } else { ln(c, [[-w / 2 + 50, y0 - 8], [-w / 2 + 50 + s * (w - 100), y0 - 8]], {lw: 4, col: 'rgba(36,33,28,0.45)'}); } });
  c.restore(); if (stampTxt) stamp(c, stampTxt, x, y + 40, lt - stampAt, {size: 110, rot: -9}); }
function tvSet(c, x, y, w, inner, lt) { sk(c, x, y, w + 80, w * 0.75 + 60, '#7a5a40', {r: 30, lw: 6}); hatch(c, x - w / 2 - 40, y - w * 0.375 - 30, w + 80, w * 0.75 + 60, {step: 16, a: 0.15}); c.save(); c.beginPath(); c.roundRect(x - w / 2, y - w * 0.36, w, w * 0.72, 40); c.clip(); c.fillStyle = '#2a2e30'; c.fillRect(x - w / 2, y - w * 0.36, w, w * 0.72); inner(c); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = y - w * 0.36; yy < y + w * 0.36; yy += 8) c.fillRect(x - w / 2, yy + ((lt * 60) % 8), w, 2); c.restore(); ln(c, [[x - w * 0.25, y + w * 0.375 + 30], [x - w * 0.32, y + w * 0.375 + 110]], {lw: 8}); ln(c, [[x + w * 0.25, y + w * 0.375 + 30], [x + w * 0.32, y + w * 0.375 + 110]], {lw: 8}); }
function bars(c, x, y, w, h, n = 7) { for (let i = 0; i <= n; i++) ln(c, [[x - w / 2 + (i * w) / n, y - h / 2], [x - w / 2 + (i * w) / n, y + h / 2]], {lw: 12, col: '#4a4e52'}); ln(c, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2]], {lw: 14, col: '#4a4e52'}); ln(c, [[x - w / 2, y + h / 2], [x + w / 2, y + h / 2]], {lw: 14, col: '#4a4e52'}); }
function bench(c, judge, lt, {plate = ''} = {}) { room(c, '#d8cbb0', '#9a7a58', 860); for (let i = 0; i < 4; i++) sk(c, 330 + i * 420, 330, 40, 500, '#e8e0cc', {lw: 4}); sk(c, 960, 180, 600, 110, '#7a5a40', {r: 8}); text(c, plate || 'UNITED STATES DISTRICT COURT', 960, 200, {size: 34, color: '#f6f0e0', track: 4});
  if (judge) actor(c, 960, 700, 420, POSES.read(), ST_JUDGE, {}); sk(c, 960, 700, 760, 200, '#6a4a32'); hatch(c, 580, 600, 760, 200, {step: 22, a: 0.2}); }
function gavel(c, x, y, lt, t0 = 0.6) { const a = lt < t0 ? -0.9 : Math.max(-0.9, -0.9 + Math.min(1, (lt - t0) / 0.15) * 0.9 - Math.max(0, (lt - t0 - 0.3)) * 0.4); c.save(); c.translate(x, y); c.rotate(a > 0 ? 0 : a); ln(c, [[0, 0], [150, 0]], {lw: 12, col: '#6a4a32'}); sk(c, 170, 0, 50, 90, '#7a5a40', {r: 10}); c.restore(); sk(c, x + 160, y + 60, 140, 24, '#5a3a28', {r: 6}); }
function jurors(c, x, y, n, lt, {col = '#7a5a40'} = {}) { sk(c, x, y, 120 * n + 40, 140, col); hatch(c, x - 60 * n - 20, y - 70, 120 * n + 40, 140, {step: 20, a: 0.2}); for (let i = 0; i < n; i++) { const hx = x - 60 * n + 60 + i * 120; c.fillStyle = ['#d9a780', '#c38e68', '#e2b896', '#b98260'][i % 4]; c.beginPath(); c.arc(hx, y - 110, 34, 0, 7); c.fill(); c.strokeStyle = INKC; c.lineWidth = 3; c.stroke(); sk(c, hx, y - 50, 80, 60, ['#5a6a7a', '#8a6a5a', '#6a7a5a', '#7a6a8a'][i % 4], {r: 12, lw: 3}); } }
function crowd(c, y, n, lt, {wave = false, h = 300, x0 = 260, x1 = 1660} = {}) { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)); const st = [ST_DRV, ST_DRV2, ST_WK, ST_WK2][i % 4]; actor(c, x, y + (i % 2) * 30, h, wave && i % 2 ? POSES.wave(lt + i) : wave ? POSES.armsUp() : POSES.stand(), st, {face: i % 2 ? 'left' : 'right'}); } }
function boxStack(c, x, y, n, label = 'FBI') { for (let i = 0; i < n; i++) { const bx = x + (i % 3) * 170 - 170, by = y - Math.floor(i / 3) * 95; sk(c, bx, by, 160, 90, '#c9a870', {lw: 3}); mono(c, label, bx, by + 8, 22, INKC, 0.8, 'center', true); } }
function silhouetteCard(c, x, y, name, sub, lt, rot = -0.03) { const e = easeOut(clamp01(lt / 0.4)); c.save(); c.translate(x, y + 40 * (1 - e)); c.rotate(rot); c.globalAlpha *= e; sk(c, 0, 0, 460, 560, '#f6f0e0', {lw: 4}); sk(c, 0, -60, 360, 340, '#9a9488', {lw: 3}); c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(0, -120, 80, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 40, 150, 90, 0, Math.PI, 0); c.fill(); text(c, '?', 0, -95, {size: 110, color: '#f6f0e0'}); text(c, name, 0, 170, {size: 40, color: INKC, track: 2}); mono(c, sub, 0, 225, 22, '#b8332a', 1, 'center', true); c.restore(); }
function calPage(c, x, y, top, big2, sub, lt, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); sk(c, 0, 0, 380, 440, '#f6f0e0', {lw: 5}); c.fillStyle = '#b8332a'; c.fillRect(-190, -220, 380, 110); ln(c, [[-190, -110], [190, -110]], {lw: 5}); text(c, top, 0, -150, {size: 48, color: '#f6f0e0', track: 4}); text(c, big2, 0, 60, {size: 180, color: INKC}); if (sub) mono(c, sub, 0, 170, 26, INKC, 1, 'center', true); for (const rx of [-110, 110]) { c.fillStyle = INKC; c.beginPath(); c.arc(rx, -220, 14, 0, 7); c.fill(); } c.restore(); }

Object.assign(S, {
  h_kitchen: (c, lt, v, d) => { const m = v.mode || 'ring';
    if (m === 'wed') { ground(c, 820, '#b9b29a', {sky: '#dcd6c6'}); sk(c, 960, 520, 820, 300, '#a89a80'); hatch(c, 550, 370, 820, 300, {step: 22, a: 0.12}); for (let i = 0; i < 3; i++) { const x = 520 + i * 440; ln(c, [[x, 900], [x, 600]], {lw: 8, col: '#7a5a40'}); sk(c, x, 560, 240, 110, '#f6f0e0', {lw: 4}); text(c, ['ON STRIKE', 'UNION NOW', 'FAIR PAY'][i], x, 578, {size: 40, color: '#b8332a', track: 2}); }
      for (let i = 0; i < 4; i++) actor(c, 380 + i * 380, 1020, 420, POSES.walk(ph(lt, 4) + i), [ST_WK, ST_WK2, ST_DRV, ST_DRV2][i], {alpha: 0.55});
      const meet = easeOut(clamp01(lt / 1.6)); YJ(c, lerp(560, 860, meet), 1050, 600, meet < 1 ? POSES.walk(ph(lt, 6)) : POSES.handshake(), {}); actor(c, lerp(1360, 1080, meet), 1050, 560, meet < 1 ? POSES.walk(ph(lt, 6)) : POSES.wave(lt), ST_YJO, {face: 'left'});
      slip(c, 'JIMMY AND JOSEPHINE · MET ON A PICKET LINE', 960, 150, lt - 0.4, {size: 40}); hIll(c, lt); return; }
    if (m === 'kids') { ground(c, 860, GRASS, {sky: '#d6e4e6'}); house(c, 1380, 860, 0.95, '#d9c9a0'); treeS(c, 380, 860, 0.9); YJ(c, 760, 1050, 560, POSES.stand(), {face: 'right'}); actor(c, 1060, 1050, 530, POSES.wave(lt), ST_YJO, {face: 'left'}); actor(c, 860, 1050, 280, POSES.walk(ph(lt, 5)), ST_KID, {}); actor(c, 960, 1050, 250, POSES.wave(lt + 1), ST_KID2, {face: 'left'});
      slip(c, 'BARBARA AND JAMES', 960, 150, lt - 0.4); hIll(c, lt); return; }
    const night = m === 'night' || m === 'phone', wait = m === 'wait';
    const dark = night ? 1 : wait ? easeInOut(clamp01(lt / Math.max(2, d - 0.5))) : 0;
    room(c, night ? '#7a7466' : '#ead8c0', night ? '#6a5a44' : '#c9a878', 800);
    const sky = dark > 0.6 ? NIGHTW : dark > 0.25 ? DUSK : SKYW; windowS(c, 1420, 360, 360, 280, sky); if (dark > 0.6) { c.fillStyle = '#f2ecd2'; c.beginPath(); c.arc(1490, 300, 24, 0, 7); c.fill(); }
    if (night || wait) { c.fillStyle = `rgba(20,24,34,${0.38 * dark})`; c.fillRect(0, 0, W, H); }
    let hh = 2, mm = 10; if (m === 'steaks') { hh = 3; mm = 30 + Math.min(20, lt * 4); } if (wait) { const tt = 4 + dark * 6; hh = Math.floor(tt); mm = (tt % 1) * 60; } if (night) { hh = 11; mm = 40; } wallClock(c, 560, 260, 90, hh, mm);
    if (night) { c.fillStyle = 'rgba(255,214,140,0.35)'; c.beginPath(); c.arc(760, 640, 220, 0, 7); c.fill(); ln(c, [[760, 520], [760, 690]], {lw: 6}); shp(c, [[690, 520], [830, 520], [800, 450], [720, 450]], '#e8c88a'); }
    if (m === 'ring') { wallPhone(c, 1020, 470, (Math.sin(lt * 18) > 0 ? 1 : 0.4) * clamp01(1.4 - lt * 0.4)); const r = JO(c, 760, 1000, 600, lt > 1.5 ? POSES.phone() : POSES.reach(clamp01(lt / 1.4)), {}); slip(c, 'LAKE ORION, MICHIGAN · JULY 30, 1975', 960, 150, lt - 0.3, {size: 40}); }
    if (m === 'steaks') { sk(c, 760, 760, 900, 40, '#e8e0cc'); steaks(c, 900, 735, 1.1); JO(c, 1180, 1000, 600, POSES.carry(), {face: 'left'}); slip(c, '"HOME BY 4"', 960, 150, lt - 0.4, {size: 50}); }
    if (wait) { table(c, 900, 800, 620); chair(c, 640, 960, 1); steaks(c, 960, 780, 0.9); JO(c, 700, 1010, 600, dark > 0.55 ? POSES.headInHands() : POSES.sitWork(lt * 0.3), {}); slip(c, ['4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM'][Math.min(6, Math.floor(dark * 7))], 1420, 600, 0.5, {size: 50}); }
    if (m === 'phone') { table(c, 900, 800, 620); phoneW(c, 1000, 770, 0.9); JO(c, 700, 1010, 600, POSES.sitWork(0), {}); }
    if (m === 'night') { table(c, 900, 800, 620); chair(c, 640, 960, 1); chair(c, 1180, 960, -1); phoneW(c, 1000, 770, 0.9); }
    hIll(c, lt); },

  h_warehouse: (c, lt, v, d) => { const m = v.mode || 'load';
    if (m === 'town') { ground(c, 800, '#8a8270', {sky: '#d8d2c0'}); const hf = [[1300, 800]]; ln(c, [[1220, 800], [1300, 380], [1380, 800]], {lw: 10}); ln(c, [[1250, 640], [1350, 640]], {lw: 8}); c.beginPath(); c.arc(1300, 380, 60, 0, 7); c.strokeStyle = INKC; c.lineWidth = 10; c.stroke(); for (let i = 0; i < 8; i++) ln(c, [[1300, 380], [1300 + Math.cos(i + lt) * 60, 380 + Math.sin(i + lt) * 60]], {lw: 4});
      for (let i = 0; i < 4; i++) house(c, 380 + i * 200, 800, 0.38, ['#c9b890', '#b8a888', '#d0c0a0', '#a89a80'][i]); for (let i = 0; i < 3; i++) { const x = ((lt * 80 + i * 300) % 900) + 900; sk(c, x, 860, 110, 60, '#4a3e34'); for (let k = 0; k < 4; k++) { c.fillStyle = '#1d1b18'; c.beginPath(); c.arc(x - 30 + k * 20, 828, 14, 0, 7); c.fill(); } }
      for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(90,86,80,${0.25 - i * 0.04})`; c.beginPath(); c.arc(1460 + i * 40, 300 - i * 50 - (lt * 20 % 50), 40 + i * 14, 0, 7); c.fill(); } slip(c, 'BRAZIL, INDIANA · 1913', 960, 150, lt - 0.3); hIll(c, lt); return; }
    if (m === 'boy') { room(c, '#d8ccb4', '#a8946a', 820); windowS(c, 1400, 380, 320, 260, '#cfd6d4'); chair(c, 700, 1000, 1); actor(c, 720, 1010, 560, POSES.headInHands(), ST_YJO, {}); actor(c, 1020, 1040, 300, POSES.lookBack(), ST_KID, {face: 'left'}); slip(c, 'HIS FATHER DIED WHEN HE WAS 7', 960, 150, lt - 0.3); hIll(c, lt); return; }
    // the Kroger loading dock, Detroit, 1930s
    room(c, '#bfb6a0', '#8a8272', 780); for (let i = 0; i < 5; i++) sk(c, 320 + i * 320, 360, 200, 320, '#5a5650', {lw: 4}); hatch(c, 0, 0, W, 780, {step: 22, a: 0.08}); c.fillStyle = '#6a6458'; c.fillRect(0, 780, W, 40); text(c, 'KROGER WAREHOUSE', 960, 120, {size: 52, color: '#3a3630', track: 10});
    const night = m === 'load' || m === 'boss'; if (night) { c.fillStyle = 'rgba(30,34,44,0.25)'; c.fillRect(0, 0, W, H); }
    if (m === 'load' || m === 'boss') { truck(c, 1500, 1000, 0.85, '#6a86a8'); for (let i = 0; i < 6; i++) crate(c, 1240 + (i % 3) * 132, 900 - Math.floor(i / 3) * 82, 1);
      for (let i = 0; i < 3; i++) { const p = (lt * 0.25 + i / 3) % 1; const x = lerp(1150, 380, p); const st = i === 1 ? ST_YJ : [ST_WK, ST_WK2][i % 2]; const r = actor(c, x, 1050, 520, POSES.carry(), st, {face: 'left'}); crate(c, r.hand[0] - 10, r.hand[1] - 30, 0.8); }
      if (m === 'boss') { actor(c, 1700, 1050, 560, POSES.argue(lt), ST_BOSS, {face: 'left'}); slip(c, 'LONG HOURS · LOW PAY', 960, 220, lt - 0.4, {size: 44}); wallClock(c, 260, 260, 70, 3, 20 + lt * 5); }
      else slip(c, 'DETROIT · EARLY 1930s', 960, 220, lt - 0.4, {size: 44}); hIll(c, lt); return; }
    if (m === 'berries') { truck(c, 1480, 1000, 0.85, '#7a8a5a'); for (let i = 0; i < 9; i++) crate(c, 520 + (i % 3) * 140, 990 - Math.floor(i / 3) * 90, 1.05, true); const p = clamp01(lt / Math.max(2, d)); sk(c, 960, 260, 640, 46, '#f6f0e0', {r: 10, lw: 4}); c.fillStyle = '#b8332a'; c.fillRect(645, 240, 630 * p, 40); mono(c, 'FRESH  →  SPOILING', 960, 330, 30, INKC, 1, 'center', true); slip(c, 'APRIL 1931', 960, 190, lt - 0.2); hIll(c, lt); return; }
    if (m === 'strike') { for (let i = 0; i < 9; i++) crate(c, 1240 + (i % 3) * 140, 990 - Math.floor(i / 3) * 90, 1.05, true); for (let i = 0; i < 5; i++) { const st = i === 2 ? ST_YJ : [ST_WK, ST_WK2, ST_DRV][i % 3]; actor(c, 340 + i * 160, 1050, i === 2 ? 580 : 520, i === 2 ? POSES.point() : (i % 2 ? POSES.armsUp() : POSES.stand()), st, {}); }
      slip(c, 'THEY REFUSE TO UNLOAD', 960, 222, lt - 0.3, {red: true}); text(c, '175', 1460, 560, {size: 140, color: INKC, alpha: clamp01((lt - 0.8) / 0.4)}); mono(c, 'WORKERS', 1460, 620, 30, INKC, clamp01((lt - 1) / 0.4), 'center', true); hIll(c, lt); return; }
    if (m === 'deal') { for (let i = 0; i < 6; i++) crate(c, 1400 + (i % 3) * 140, 990 - Math.floor(i / 3) * 90, 1.05, true); YJ(c, 820, 1050, 600, POSES.handshake(), {}); actor(c, 1100, 1050, 590, POSES.handshake(), ST_BOSS, {face: 'left'}); for (let i = 0; i < 3; i++) actor(c, 300 + i * 120, 1050, 480, POSES.armsUp(), [ST_WK, ST_WK2, ST_DRV][i], {alpha: 0.8}); slip(c, 'THE COMPANY GIVES IN', 960, 222, lt - 0.4, {red: true}); hIll(c, lt); return; }
    // dock: his own words
    YJ(c, 960, 1050, 640, POSES.wave(lt * 0.5), {}); for (let i = 0; i < 4; i++) crate(c, 1400 + (i % 2) * 140, 1000 - Math.floor(i / 2) * 85, 1); docPaper(c, 520, 520, 520, 360, -0.05, [0.9, 0.7, 0.8], lt, {head: 'IN HIS OWN WORDS'}); text(c, '"I joined the labor', 520, 560, {size: 40, color: INKC, alpha: clamp01((lt - 0.5) / 0.4)}); text(c, 'movement at Kroger\'s"', 520, 620, {size: 40, color: INKC, alpha: clamp01((lt - 0.7) / 0.4)}); hIll(c, lt); },

  h_rise: (c, lt, v, d) => { const m = v.mode || 'trucks';
    if (m === 'trucks') { ground(c, 760, '#8a8676', {sky: '#e2d6bc'}); c.fillStyle = '#5a5850'; c.fillRect(0, 820, W, 180); for (let x = ((-lt * 300) % 200); x < W; x += 200) sk(c, x + 100, 910, 80, 10, '#e8e0cc', {lw: 1}); for (let i = 0; i < 3; i++) { const x = ((lt * 260 + i * 820) % 2600) - 400; truck(c, x, 990 - (i % 2) * 70, 0.7, ['#b8604a', '#6a86a8', '#d8b45a'][i], 'UNION'); } treeS(c, 300, 760, 0.6); treeS(c, 1650, 760, 0.7); slip(c, 'THE TEAMSTERS · THE TRUCK DRIVERS\' UNION', 960, 150, lt - 0.3, {size: 40}); hIll(c, lt); return; }
    if (m === 'hall') { room(c, '#d8cdb6', '#9a8a6a', 820); sk(c, 960, 260, 900, 120, '#7a5a40', {r: 8}); text(c, 'TEAMSTERS LOCAL', 960, 285, {size: 54, color: '#f6f0e0', track: 8}); J5(c, 960, 860, 520, POSES.argue(lt * 0.7), {}); podium(c, 960, 900);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 360 + i * 240 + r * 120; c.fillStyle = ['#d9a780', '#c38e68', '#e2b896', '#b98260'][(i + r) % 4]; c.beginPath(); c.arc(x, 960 + r * 70, 38, 0, 7); c.fill(); c.strokeStyle = INKC; c.lineWidth = 3; c.stroke(); sk(c, x, 1030 + r * 70, 100, 70, ['#6a86a8', '#8a7a5a', '#5a6a5a'][(i + r) % 3], {r: 16, lw: 3}); } hIll(c, lt); return; }
    if (m === 'convention') { room(c, '#2f3a4a', '#4a3a30', 760); for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(255,236,180,${0.15 + 0.1 * Math.sin(lt * 3 + i)})`; c.beginPath(); c.arc(160 + i * 145, 120, 40, 0, 7); c.fill(); } sk(c, 960, 200, 1100, 120, '#b8332a', {r: 8}); text(c, 'TEAMSTERS CONVENTION · 1957', 960, 226, {size: 56, color: '#f6f0e0', track: 6}); sk(c, 960, 720, 900, 80, '#7a5a40'); J5(c, 960, 690, 360, lt > 1 ? POSES.armsUp() : POSES.wave(lt), {});
      crowd(c, 1080, 9, lt, {wave: true, h: 280}); stamp(c, 'ELECTED', 1500, 500, lt - 1.4, {size: 90, rot: -8}); hIll(c, lt); return; }
    if (m === 'members') { wash(c, '#e4dccb'); hatch(c, 0, 0, W, H, {step: 34, a: 0.05}); const n = Math.floor(clamp01(lt / Math.max(1.5, d * 0.7)) * 60); for (let i = 0; i < n; i++) { const x = 330 + (i % 15) * 90, y = 440 + Math.floor(i / 15) * 150; actor(c, x, y + 120, 130, POSES.stand(), [ST_DRV, ST_DRV2, ST_WK, ST_WK2][i % 4], {}); } text(c, 'WELL OVER A MILLION MEMBERS', 960, 250, {size: 70, color: INKC, alpha: clamp01((lt - 0.3) / 0.4), track: 3}); mono(c, 'EACH FIGURE ≈ 20,000 MEMBERS · ILLUSTRATIVE', 960, 1040, 24, INKC, 0.8, 'center', true); hIll(c, lt); return; }
    if (m === 'contract') { wash(c, '#d8cbb0'); table(c, 960, 860, 1300); docPaper(c, 820, 520, 640, 640, -0.03, ['NATIONAL MASTER', 'FREIGHT AGREEMENT', '1964', 0.8, 0.7, 0.85, 0.6], lt); const p = clamp01((lt - 0.8) / 1.2); ln(c, [[600, 760], [600 + 300 * p, 760 + Math.sin(p * 30) * 12]], {lw: 5, col: '#2f3f63'}); J5(c, 1420, 1050, 560, POSES.reach(0.8), {face: 'left'});
      const k = counter(Math.max(0, lt - 0.6), 450000, 1.4); sk(c, 1420, 250, 440, 120, '#2f3f63', {r: 10}); text(c, fmt(k) + '+', 1420, 285, {size: 72, color: '#f6f0e0'}); mono(c, 'TRUCK DRIVERS COVERED', 1420, 350, 28, INKC, clamp01(lt - 0.8), 'center', true); hIll(c, lt); return; }
    hIll(c, lt); },

  h_rfk: (c, lt, v, d) => { const m = v.mode || 'face';
    if (m === 'shadow' || m === 'bobby' || m === 'ag') { room(c, m === 'shadow' ? '#5a5a62' : '#d8cdb6', '#7a6a52', 820); windowS(c, 1440, 360, 360, 300, m === 'shadow' ? NIGHTW : '#cfdfe3'); if (m === 'shadow') { c.fillStyle = 'rgba(255,220,150,0.3)'; c.beginPath(); c.arc(840, 640, 260, 0, 7); c.fill(); }
      table(c, 860, 760, 640); boxStack(c, 1180, 720, 3, 'TEAMSTERS'); const r = m === 'shadow' ? actor(c, 720, 1000, 580, POSES.read(), SHADE, {noFace: true}) : RFK(c, 720, 1000, 580, m === 'ag' ? POSES.phone() : POSES.read(), {}); for (let i = 0; i < 3; i++) sk(c, 820 + i * 30, 745 - i * 6, 160, 20, '#f6f0e0', {lw: 2});
      slip(c, m === 'shadow' ? 'WASHINGTON · 1957' : m === 'ag' ? 'ROBERT KENNEDY · ATTORNEY GENERAL · 1961' : 'ROBERT F. KENNEDY · SENATE COUNSEL', 960, 150, lt - 0.3, {size: 40}); if (m === 'ag') { sk(c, 1440, 620, 260, 70, '#f6f0e0', {lw: 3}); mono(c, 'DEPT. OF JUSTICE', 1440, 630, 24, INKC, 1, 'center', true); } hIll(c, lt); return; }
    if (m === 'face' || m === 'stare') { room(c, '#d8cbb0', '#8a6a4a', 800); for (let i = 0; i < 4; i++) sk(c, 330 + i * 420, 300, 40, 460, '#e8e0cc', {lw: 4}); sk(c, 960, 140, 900, 80, '#7a5a40'); text(c, 'SENATE RACKETS COMMITTEE', 960, 160, {size: 40, color: '#f6f0e0', track: 6});
      if (m === 'face') { RFK(c, 560, 760, 420, POSES.point(), {face: 'right'}); sk(c, 560, 720, 560, 120, '#6a4a32'); J5(c, 1360, 900, 440, POSES.argue(lt * 0.4), {face: 'left'}); sk(c, 1360, 820, 520, 100, '#6a4a32'); micStand(c, 1360, 770, 3);
        for (let i = 0; i < 2; i++) { const x = 900 + i * 160; ln(c, [[x, 1060], [x - 40, 1000]], {lw: 5}); ln(c, [[x, 1060], [x + 40, 1000]], {lw: 5}); sk(c, x, 960, 90, 70, '#3a3e42', {lw: 3}); c.fillStyle = `rgba(255,255,255,${Math.sin(lt * 7 + i * 2) > 0.95 ? 0.6 : 0})`; c.fillRect(0, 0, W, H); } }
      else { RFK(c, 640, 1080, 720, POSES.stand(), {face: 'right'}); J5(c, 1290, 1080, 700, POSES.read(), {face: 'left'}); ln(c, [[860, 440], [1080, 440]], {lw: 6, col: '#b8332a', dash: [20, 16]}); }
      slip(c, m === 'face' ? '1957 · TELEVISED HEARINGS' : 'KENNEDY v. HOFFA', 960, 1010, lt - 0.4, {size: 38}); hIll(c, lt); return; }
    if (m === 'clash') { c.fillStyle = '#d8cdb6'; c.fillRect(0, 0, W / 2, H); c.fillStyle = '#c9b89a'; c.fillRect(W / 2, 0, W / 2, H); ln(c, [[W / 2, 0], [W / 2, H]], {lw: 8}); RFK(c, 560, 1080, 760, POSES.point(), {face: 'right'}); J5(c, 1360, 1080, 740, POSES.argue(lt * 0.6), {face: 'left'});
      slip(c, 'KENNEDY: "EVIL"', 520, 200, lt - 0.4, {red: true, size: 46}); slip(c, 'HOFFA: A SPOILED RICH KID', 1400, 200, lt - 1.4, {size: 40}); hIll(c, lt); return; }
    if (m === 'grin') { room(c, '#d8cdb6', '#9a8a6a', 820); J5(c, 960, 1050, 640, POSES.shrug(), {}); for (let i = 0; i < 4; i++) { const x = [420, 600, 1320, 1500][i]; actor(c, x, 1060, 520, POSES.read(), ST_PRESS, {face: i < 2 ? 'right' : 'left'}); } micStand(c, 960, 760, 3); slip(c, 'HOFFA, LATER: HE ENJOYED IT', 960, 150, lt - 0.3); hIll(c, lt); return; }
    hIll(c, lt); },

  h_court: (c, lt, v, d) => { const m = v.mode || 'verdict';
    if (m === 'sentence') { bg(c); bars(c, 960, 540, 1300, 760, 9); const k = counter(Math.max(0, lt - 0.2), 13, 1.2); big(c, k + ' YEARS', W / 2, 600, 220, TXT, clamp01(lt / 0.3), 6); mono(c, 'TOTAL SENTENCE · 1964', W / 2, 720, 40, RED, clamp01((lt - 0.6) / 0.4), 'center', true); hIll(c, lt); return; }
    if (m === 'grand') { room(c, '#d8cbb0', '#9a7a58', 840); sk(c, 1240, 560, 300, 560, '#6a4a32'); sk(c, 1240, 330, 360, 70, '#f6f0e0', {lw: 3}); mono(c, 'GRAND JURY', 1240, 340, 34, INKC, 1, 'center', true); sk(c, 1160, 560, 14, 14, OCHRE, {lw: 2}); sk(c, 600, 900, 620, 30, '#7a5a40'); for (let i = 0; i < 3; i++) actor(c, 420 + i * 180, 990, 480, i === 1 ? POSES.read() : POSES.sitWork(lt * 0.4 + i), [ST_CO, ST_PRESS, ST_LIN][i], {});
      slip(c, 'DETROIT · SEPTEMBER 1975', 960, 150, lt - 0.3); hIll(c, lt); return; }
    if (m === 'nocharge' || m === 'probate') { room(c, '#d8cdb6', '#9a8a6a', 840); if (m === 'nocharge') { actor(c, 520, 880, 520, POSES.argue(lt * 0.5), ST_PROS, {}); podium(c, 520, 1000); micStand(c, 520, 690, 3); docPaper(c, 1260, 520, 560, 640, 0.03, ['OAKLAND COUNTY', 'PROSECUTOR · 2002', 0.8, 0.7, 0.9, 0.5], lt, {stampTxt: 'NO CHARGES', stampAt: 1.2}); }
      else { gavel(c, 380, 760, lt, 1.4); docPaper(c, 1040, 520, 700, 700, -0.02, ['STATE OF MICHIGAN', 'PROBATE COURT · 1982', 'JAMES RIDDLE HOFFA', 0.8, 0.6, 0.85], lt, {hl: 2, stampTxt: 'LEGALLY DEAD', stampAt: 1.5}); } hIll(c, lt); return; }
    bench(c, true, lt, {plate: m === 'fraud' ? 'U.S. DISTRICT COURT · CHICAGO' : m === 'verdict' ? 'U.S. DISTRICT COURT · TENNESSEE' : ''});
    if (m === 'verdict' || m === 'fraud') { jurors(c, 400, 900, 3, lt); J5(c, 1450, 1060, 520, lt > 1.2 ? POSES.slump() : POSES.stand(), {face: 'left'}); gavel(c, 1080, 590, lt, 1.0); stamp(c, 'GUILTY', 960, 470, lt - 1.1, {size: 140, rot: -8}); if (m === 'fraud') docPaper(c, 400, 420, 340, 300, -0.06, ['PENSION FUND', 0.8, 0.6], lt); slip(c, m === 'fraud' ? 'CHICAGO · JULY 1964' : 'TENNESSEE · MARCH 1964', 960, 1010, lt - 0.3, {size: 38}); hIll(c, lt); return; }
    if (m === 'appeal' || m === 'ruling') { actor(c, 520, 1060, 520, POSES.carry(), ST_PROS, {}); for (let i = 0; i < 5; i++) sk(c, 520, 860 - i * 22, 180, 20, '#f6f0e0', {lw: 2}); J5(c, 1420, 1060, 520, POSES.argue(lt * 0.5), {face: 'left'}); stamp(c, m === 'ruling' ? 'CONDITION UPHELD · 1974' : 'APPEAL DENIED', 960, 470, lt - 1.0, {size: 110, rot: -8}); hIll(c, lt); return; }
    if (m === 'silent') { sk(c, 1360, 880, 220, 160, '#6a4a32'); actor(c, 1360, 900, 420, POSES.shrug(), ST_CO, {face: 'left'}); actor(c, 560, 1060, 520, POSES.point(), ST_PROS, {}); slip(c, 'NO ONE CHARGED', 960, 1010, lt - 0.8, {red: true}); hIll(c, lt); return; }
    hIll(c, lt); },

  h_cell: (c, lt, v, d) => { const m = v.mode || 'read';
    if (m === 'in' || m === 'out') { ground(c, 820, '#a8a090', {sky: m === 'out' ? '#e4e8ea' : '#cfd6d4'}); sk(c, 960, 520, 1500, 600, '#b8ae9a'); hatch(c, 210, 220, 1500, 600, {step: 20, a: 0.1}); for (let i = 0; i < 8; i++) sk(c, 330 + i * 180, 420, 60, 110, '#4a4e52', {lw: 3}); sk(c, 960, 680, 340, 300, '#3a3e42'); text(c, 'U.S. PENITENTIARY · LEWISBURG', 960, 300, {size: 46, color: INKC, track: 4});
      const open = m === 'out' ? easeOut(clamp01(lt / 1.0)) : 1 - easeOut(clamp01((lt - 2.2) / 0.8)); c.save(); c.beginPath(); c.rect(790, 530, 340, 300); c.clip(); bars(c, 960 - open * 340, 680, 340, 300, 6); c.restore();
      if (m === 'in') { const p = clamp01(lt / 2.2); J5(c, lerp(400, 900, p), 1060, 560, POSES.walk(ph(lt, 6)), {}); actor(c, lerp(260, 760, p), 1060, 560, POSES.walk(ph(lt, 6) + 1), ST_GRD, {}); slip(c, 'MARCH 7, 1967', 960, 150, lt - 0.3); }
      else { const p = clamp01((lt - 0.6) / 2.4); J5(c, lerp(960, 1500, p), 1060, 560, p < 1 ? POSES.walk(ph(lt, 6)) : POSES.wave(lt), {}); for (let i = 0; i < 40; i++) { const x = (i * 97 + lt * 30) % W, y = (i * 53 + lt * 90) % H; c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } slip(c, 'DECEMBER 23, 1971', 960, 150, lt - 0.3); }
      hIll(c, lt); return; }
    if (m === 'fitz') { room(c, '#d8cdb6', '#9a8a6a', 820); table(c, 960, 760, 700); phoneW(c, 1180, 730, 0.8); actor(c, 820, 1000, 580, POSES.phone(), ST_FITZ, {}); frameCard(c, IM.H01, 1440, 380, 220, 0.04, lt - 0.2, 'THE BOSS'); slip(c, 'FRANK FITZSIMMONS · RUNNING THE UNION', 960, 150, lt - 0.3, {size: 40}); hIll(c, lt); return; }
    room(c, '#a8a296', '#7a7468', 860); sk(c, 1300, 760, 420, 90, '#8a8478'); sk(c, 1440, 300, 160, 120, '#cfd6d4', {lw: 5}); bars(c, 1440, 300, 160, 120, 4);
    if (m === 'resign') { J5(c, 760, 1040, 560, POSES.sitWork(lt * 0.3), {}); table(c, 900, 820, 380); docPaper(c, 1240, 460, 420, 460, 0.04, ['TO THE MEMBERS:', 'I RESIGN AS', 'GENERAL PRESIDENT', 0.7, 'JAMES R. HOFFA'], lt, {stampTxt: 'JUNE 1971', stampAt: 1.2}); }
    else { J5(c, 1000, 1040, 560, POSES.read(), {}); const tally = Math.floor(clamp01(lt / Math.max(1.5, d * 0.7)) * 20); for (let i = 0; i < tally; i++) { const gx = 360 + Math.floor(i / 5) * 90, gi = i % 5; if (gi < 4) ln(c, [[gx + gi * 14, 300], [gx + gi * 14, 380]], {lw: 5}); else ln(c, [[gx - 8, 370], [gx + 54, 310]], {lw: 5}); } slip(c, 'STILL TEAMSTERS PRESIDENT · FROM HIS CELL', 960, 150, lt - 0.3, {size: 40}); }
    bars(c, 960, 460, W, 920, 10); hIll(c, lt); },

  h_pardon: (c, lt, v, d) => { const m = v.mode || 'sign'; wash(c, '#d8cbb0'); hatch(c, 0, 0, W, H, {step: 30, a: 0.07});
    if (m === 'sign') { table(c, 960, 860, 1400); docPaper(c, 900, 560, 760, 600, -0.02, ['EXECUTIVE GRANT OF CLEMENCY', 'JAMES R. HOFFA', 'SENTENCE COMMUTED', 0.9, 0.75, 0.8], lt); const p = clamp01((lt - 0.6) / 1.4); c.save(); c.translate(780 + 260 * p, 760 + Math.sin(p * 26) * 14); c.rotate(-0.6); sk(c, 0, -60, 22, 140, '#2a2a30', {r: 8}); c.restore(); ln(c, [[700, 780], [700 + 260 * p, 780 + Math.sin(p * 26) * 10]], {lw: 4, col: '#2f3f63'});
      slip(c, 'PRESIDENT NIXON · DECEMBER 1971', 960, 150, lt - 0.3); mono(c, 'ILLUSTRATION OF THE DOCUMENT', 1600, 1030, 22, INKC, 0.7, 'right'); hIll(c, lt); return; }
    docPaper(c, 960, 520, 1100, 760, 0.01, ['...THE ABOVE-NAMED SHALL NOT ENGAGE IN', 'THE DIRECT OR INDIRECT MANAGEMENT OF', 'ANY LABOR ORGANIZATION', 'PRIOR TO MARCH 6, 1980.', 0.7, 0.85], lt, {head: 'THE CONDITION', hl: 3});
    if (m === 'tear') { J5(c, 1640, 1080, 560, POSES.pull(ph(lt, 3)), {face: 'left'}); stamp(c, 'IT STAYED', 960, 760, lt - 1.2, {size: 110, rot: -8}); }
    hIll(c, lt); },

  h_drive: (c, lt, v, d) => { const m = v.mode || 'road';
    if (m === 'note') { wash(c, '#c9b89a'); table(c, 960, 900, 1500); calPage(c, 960, 500, 'WED · JULY 30', '2', 'P.M.', lt, 1.2); const a = clamp01((lt - 0.5) / 0.4); c.save(); c.globalAlpha *= a; c.font = 'italic 700 64px "Oswald"'; c.fillStyle = '#2f3f63'; c.textAlign = 'center'; c.fillText('TG — 2 p.m. — Red Fox', 960, 860); c.restore(); focusMark(c, 960, 842, 250, lt, 1.0); mono(c, 'HIS CALENDAR ENTRY · RECONSTRUCTION', 960, 1030, 24, INKC, 0.8, 'center', true); hIll(c, lt); return; }
    ground(c, 740, GRASS, {sky: '#d6e4e6'}); c.fillStyle = '#6a6458'; c.fillRect(0, 900, W, 140); for (let x = ((-lt * 700) % 260); x < W; x += 260) sk(c, x + 130, 970, 110, 10, '#f2e8b8', {lw: 1}); for (let i = 0; i < 6; i++) treeS(c, ((i * 380 - lt * 260) % 2280 + 2280) % 2280 - 180, 760, 0.55 + (i % 2) * 0.15, i % 2 ? OLIVE : '#9aa86a');
    car70(c, 960, 1030, 1.15, '#5a7a5a', {driver: (cc) => { JH(cc, 30, -40, 260, POSES.drive(), {}); }}); slip(c, 'JULY 30, 1975 · AFTER 1 P.M.', 960, 150, lt - 0.3); hIll(c, lt); },

  h_witness: (c, lt, v, d) => { const m = v.mode || 'table';
    if (m === 'table') { room(c, '#c9a07a', '#7a5a40', 800); for (let i = 0; i < 3; i++) windowS(c, 420 + i * 540, 340, 300, 220, '#e9dcc4'); table(c, 960, 760, 600); chair(c, 720, 910, 1); chair(c, 1200, 910, -1); for (const x of [820, 1100]) { c.fillStyle = '#f4f0e6'; c.beginPath(); c.ellipse(x, 742, 60, 16, 0, 0, 7); c.fill(); c.strokeStyle = INKC; c.lineWidth = 3; c.stroke(); } wallClock(c, 1230, 340, 60, 2, Math.min(4, lt));
      slip(c, 'THE MEETING · 2:00 P.M.', 960, 1000, lt - 0.3); hIll(c, lt); return; }
    if (m === 'mercury' || m === 'fish') { ground(c, 820, CONC, {sky: '#e4dccb'}); car70(c, m === 'fish' ? 1280 : 1000, 1050, 1.25, MAROON, {door: m === 'mercury' ? easeOut(clamp01((lt - 1) / 0.8)) : 0}); if (m === 'mercury') { CO(c, 500, 1050, 600, POSES.reach(0.7), {}); slip(c, '1975 MERCURY · BORROWED THAT DAY', 960, 150, lt - 0.3, {size: 42}); }
      else { const r = CO(c, 620, 1050, 600, POSES.carry(), {}); sk(c, r.hand[0], r.hand[1] - 30, 160, 80, '#d8e0e4', {lw: 3}); mono(c, 'FISH', r.hand[0], r.hand[1] - 22, 26, INKC, 1, 'center', true); slip(c, 'HIS EXPLANATION', 960, 150, lt - 0.3); } hIll(c, lt); return; }
    if (m === 'maroon') { lot(c, {sky: DUSK, dusk: true}); const x = lerp(-400, 2300, clamp01(lt / Math.max(2.5, d))); car70(c, x, 1010, 1.15, MAROON, {driver: (cc) => { for (let i = 0; i < 4; i++) actor(cc, -110 + i * 75, -40, 230, POSES.stand(), SHADE, {noFace: true}); }}); slip(c, 'ONE WITNESS\'S ACCOUNT', 960, 150, lt - 0.3, {size: 42}); hIll(c, lt); return; }
    lot(c, {}); car70(c, 520, 1010, 1.05, '#5a7a5a');
    if (m === 'pace') { const x = 1020 + Math.sin(lt * 1.1) * 180; JH(c, x, 1040, 600, POSES.walk(ph(lt, 6)), {face: Math.cos(lt * 1.1) > 0 ? 'right' : 'left'}); for (let i = 0; i < 2; i++) actor(c, 1480 + i * 140, 1050, 480, POSES.peek(), [ST_PRESS, ST_LIN][i], {alpha: 0.9, face: 'left'}); slip(c, 'WITNESSES SAW HIM PACING', 960, 150, lt - 0.3); }
    else { JH(c, 1060, 1040, 600, POSES.handshake(), {}); actor(c, 1340, 1040, 580, POSES.handshake(), ST_DRV2, {face: 'left'}); actor(c, 1520, 1040, 560, POSES.wave(lt), ST_PRESS, {face: 'left'}); slip(c, 'TWO MEN RECOGNISED HIM', 960, 150, lt - 0.3); }
    hIll(c, lt); },

  h_suspect: (c, lt, v, d) => { const m = v.mode || 'tony'; wash(c, '#b89a6a'); hatch(c, 0, 0, W, H, {step: 12, a: 0.08}); sk(c, 960, 540, 1500, 860, '#c8a878', {lw: 10});
    if (m === 'friends') { const p = clamp01(lt / 0.8); silhouetteCard(c, 560, 520, 'THE MEN IN CHARGE', 'THE TEAMSTERS, 1975', lt - 0.1, -0.04); silhouetteCard(c, 1360, 520, 'THEIR FRIENDS', 'ALLEGED MOB TIES', lt - 0.6, 0.04); ln(c, [[790, 520], [lerp(790, 1130, p), 520]], {lw: 6, col: '#b8332a', dash: [18, 12]}); mono(c, 'SILHOUETTES · ILLUSTRATION', 960, 900, 22, INKC, 0.8, 'center', true); hIll(c, lt); return; }
    if (m === 'claims') { for (let i = 0; i < 4; i++) { const x = 420 + i * 360; const a = clamp01((lt - i * 0.35) / 0.4); actor(c, x, 960, 520, i % 2 ? POSES.argue(lt + i) : POSES.point(), SHADE, {noFace: true, alpha: a}); if (a > 0.5) { sk(c, x, 330, 250, 90, '#f6f0e0', {r: 30, lw: 3}); text(c, '"IT WAS ME"', x, 345, {size: 38, color: INKC}); } } stamp(c, 'NONE PROVEN', 960, 560, lt - 1.8, {size: 130, rot: -8}); hIll(c, lt); return; }
    frameCard(c, IM.H07, 520, 470, 300, -0.03, lt - 0.1, 'JIMMY HOFFA'); ln(c, [[680, 470], [lerp(680, 1080, clamp01(lt / 0.8)), 470]], {lw: 5, col: '#b8332a'});
    if (m === 'tony') silhouetteCard(c, 1300, 520, 'TONY GIACALONE', 'POLICE: DETROIT MOB ENFORCER', lt - 0.4, 0.03);
    else silhouetteCard(c, 1300, 520, 'TONY PROVENZANO', 'NEW JERSEY TEAMSTERS BOSS', lt - 0.4, 0.03);
    mono(c, 'NO PHOTO SHOWN · SILHOUETTE', 1300, 880, 22, INKC, 0.8, 'center', true); hIll(c, lt); },

  h_tv: (c, lt, v, d) => { const m = v.mode || 'news'; room(c, m === 'doc' ? '#c9c4b6' : '#d9c9a8', '#8a6a48', 860);
    if (m === 'papers') { for (let i = 0; i < 4; i++) { const a = clamp01((lt - i * 0.4) / 0.4); if (a <= 0) continue; const px = 420 + i * 360, py = 500 + (i % 2) * 40; docPaper(c, px, py, 330, 520, (i % 2 ? 1 : -1) * 0.04, [0.8, 0.7, 0.85, 0.6], lt - i * 0.4, {head: ''}); c.save(); c.globalAlpha *= a; const hl = [['HOFFA', 'MISSING'], ['WHERE IS', 'HOFFA?'], ['FBI JOINS', 'SEARCH'], ['NO TRACE', 'YET']][i]; text(c, 'THE DAILY NEWS', px, py - 200, {size: 26, color: INKC, track: 3}); text(c, hl[0], px, py - 110, {size: 54, color: INKC}); text(c, hl[1], px, py - 50, {size: 54, color: '#b8332a'}); c.restore(); }
      mono(c, 'ILLUSTRATIVE HEADLINES', 1600, 1040, 22, INKC, 0.8, 'right'); hIll(c, lt); return; }
    if (m === 'son') { ground(c, 860, GRASS, {sky: '#d6e4e6'}); house(c, 960, 860, 1.0, '#d9c9a0'); for (let i = 0; i < 5; i++) { const x = [360, 520, 1400, 1560, 1700][i]; actor(c, x, 1060, 500, i % 2 ? POSES.read() : POSES.reach(0.7), ST_PRESS, {face: x < 960 ? 'right' : 'left'}); } micStand(c, 960, 1000, 3); slip(c, 'OUTSIDE THE FAMILY HOME', 960, 150, lt - 0.3); hIll(c, lt); return; }
    const inner = (cc) => { if (m === 'news') { cc.fillStyle = '#3a4a5a'; cc.fillRect(0, 0, W, H); frameCard(cc, IM.H07, 860, 470, 220, 0, lt, ''); cc.fillStyle = '#b8332a'; cc.fillRect(560, 640, 800, 70); text(cc, 'BULLETIN · HOFFA MISSING', 960, 690, {size: 44, color: '#f6f0e0', track: 4}); }
      else if (m === 'hearing') { cc.fillStyle = '#8a8478'; cc.fillRect(0, 0, W, H); actor(cc, 760, 700, 300, POSES.point(), ST_RFK, {}); actor(cc, 1160, 720, 300, POSES.argue(lt * 0.5), ST_JH5, {face: 'left'}); text(cc, 'LIVE · SENATE HEARING', 960, 330, {size: 36, color: '#f6f0e0', track: 4}); }
      else if (m === 'doc') { cc.fillStyle = '#1a1e24'; cc.fillRect(0, 0, W, H); actor(cc, 960, 760, 300, POSES.read(), SHADE, {noFace: true}); text(cc, 'DOCUMENTARY SERIES · 2026', 960, 300, {size: 40, color: '#f6f0e0', track: 4}); text(cc, 'AN INFORMANT\'S CLAIM', 960, 380, {size: 46, color: '#e8c83a', track: 3}); }
      else { cc.fillStyle = '#3a3a3a'; cc.fillRect(0, 0, W, H); actor(cc, 960, 720, 320, POSES.argue(lt * 0.4), SHADE, {noFace: true}); text(cc, 'CLAIM · 2006 · NEVER PROVEN', 960, 340, {size: 40, color: '#f6f0e0', track: 4}); } };
    if (m === 'doc') { sk(c, 960, 470, 1160, 660, '#1a1a1c', {r: 10, lw: 6}); c.save(); c.beginPath(); c.rect(400, 160, 1120, 620); c.clip(); inner(c); c.restore(); sk(c, 960, 840, 300, 30, '#3a3a3c'); }
    else { tvSet(c, 960, 480, 900, inner, lt); }
    hIll(c, lt); },

  h_files: (c, lt, v, d) => { const m = v.mode || 'stack'; room(c, '#cfc8b6', '#8a8070', 860);
    if (m === 'squad') { const n = Math.floor(clamp01(lt / Math.max(1.5, d * 0.8)) * 15); boxStack(c, 1300, 960, n, 'HOFFA'); { const ra = AG(c, 560, 1060, 520, POSES.carry(), 0, {}); sk(c, ra.hand[0] + 10, ra.hand[1] - 28, 160, 90, '#c9a870', {lw: 3}); } sk(c, 560, 300, 520, 110, '#f6f0e0', {lw: 4}); mono(c, 'U.S. DEPT. OF JUSTICE', 560, 312, 34, INKC, 1, 'center', true); slip(c, 'THE "GET HOFFA SQUAD"', 960, 150, lt - 0.4, {red: true}); hIll(c, lt); return; }
    if (m === 'stack') { const n = Math.floor(clamp01(lt / Math.max(1.5, d * 0.8)) * 21); boxStack(c, 1300, 960, n, 'HOFFA'); { const ra = AG(c, 560, 1060, 520, POSES.carry(), 0, {}); sk(c, ra.hand[0] + 10, ra.hand[1] - 28, 160, 90, '#c9a870', {lw: 3}); } const k = counter(Math.max(0, lt - 0.4), 16000, 1.6); sk(c, 560, 240, 420, 120, '#2f3f63', {r: 10}); text(c, fmt(k) + '+', 560, 275, {size: 76, color: '#f6f0e0'}); mono(c, 'PAGES · 70+ VOLUMES', 560, 345, 28, INKC, clamp01(lt - 0.8), 'center', true); hIll(c, lt); return; }
    if (m === 'six') { for (let i = 0; i < 6; i++) { const x = 400 + (i % 3) * 560, y = 360 + Math.floor(i / 3) * 380; const a = clamp01((lt - i * 0.2) / 0.3); c.save(); c.globalAlpha *= a; sk(c, x, y, 380, 280, '#d8b45a', {lw: 4}); sk(c, x - 120, y - 150, 140, 40, '#d8b45a', {lw: 4}); c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(x, y - 30, 50, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + 70, 90, 50, 0, Math.PI, 0); c.fill(); c.restore(); stamp(c, 'JAILED · OTHER CRIMES', x, y + 40, lt - 0.9 - i * 0.15, {size: 34, rot: -10}); } hIll(c, lt); return; }
    if (m === 'hand') { const ra = AG(c, 760, 1060, 560, POSES.carry(), 1, {}); sk(c, ra.hand[0] + 10, ra.hand[1] - 30, 170, 95, '#c9a870', {lw: 3}); mono(c, 'HOFFA', ra.hand[0] + 10, ra.hand[1] - 22, 22, INKC, 0.9, 'center', true); actor(c, 1220, 1060, 560, POSES.reach(0.9), ST_PROS, {face: 'left'}); sk(c, 1500, 500, 300, 70, '#f6f0e0', {lw: 3}); mono(c, 'OAKLAND COUNTY', 1500, 510, 26, INKC, 1, 'center', true); slip(c, '2002', 960, 150, lt - 0.3); hIll(c, lt); return; }
    if (m === 'redact') { for (let i = 0; i < 3; i++) { docPaper(c, 520 + i * 440, 500, 420, 620, (i - 1) * 0.04, [0.9, 0.7, 0.85, 0.6, 0.8, 0.7, 0.9], lt - i * 0.2, {head: 'FBI · FD-302'}); for (let k = 0; k < 4; k++) { const p = clamp01((lt - 0.6 - i * 0.2 - k * 0.15) / 0.25); c.fillStyle = '#111'; c.fillRect(520 + i * 440 - 170, 380 + k * 104, 340 * p, 34); } } slip(c, 'NOT MADE PUBLIC', 960, 1000, lt - 1.4, {red: true}); hIll(c, lt); return; }
    // open: the case file today
    table(c, 960, 860, 1300); sk(c, 960, 560, 900, 560, '#d8b45a', {lw: 5}); sk(c, 660, 260, 260, 60, '#d8b45a', {lw: 5}); mono(c, 'HOFFA · DETROIT FIELD OFFICE', 960, 400, 36, INKC, 1, 'center', true); frameCard(c, IM.H07, 960, 600, 220, -0.02, lt - 0.2, ''); stamp(c, 'ACTIVE', 960, 640, lt - 1.0, {size: 130, rot: -8}); hIll(c, lt); },

  h_memorial: (c, lt, v, d) => { const m = v.mode || 'service';
    if (m === 'date') { wash(c, '#d8cbb0'); hatch(c, 0, 0, W, H, {step: 30, a: 0.07}); const yrs = 51; const k = Math.min(yrs, Math.floor(clamp01(lt / Math.max(1.5, d * 0.7)) * yrs)); calPage(c, 960, 520, 'JULY 30', '' + (1975 + k), 'EVERY YEAR', lt, 1.2);  hIll(c, lt); return; }
    room(c, '#cfc3aa', '#7a6a52', 840); for (let i = 0; i < 4; i++) sk(c, 330 + i * 420, 330, 40, 500, '#e8e0cc', {lw: 4}); frameCard(c, IM.H01, 960, 380, 260, 0, lt - 0.2, 'JAMES R. HOFFA'); for (let i = 0; i < 6; i++) { const x = 700 + i * 104, f = Math.sin(lt * 9 + i) * 4; sk(c, x, 640, 22, 70, '#f6f0e0', {lw: 2}); c.fillStyle = '#f2b84a'; c.beginPath(); c.ellipse(x, 594 + f * 0.3, 10, 18, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 5; i++) { const x = [360, 520, 1400, 1560, 1240][i]; actor(c, x, 1060, 520, i === 4 ? POSES.lookBack() : POSES.slump(), [ST_JP, ST_JO, ST_PRESS, ST_SEN, ST_LIN][i], {face: x < 960 ? 'right' : 'left'}); }
    slip(c, 'A MEMORIAL · 1995', 960, 150, lt - 0.3); hIll(c, lt); },

  h_letter: (c, lt, v, d) => { const m = v.mode || 'write';
    if (m === 'write') { room(c, '#d8cdb6', '#8a7a62', 820); table(c, 900, 780, 760); JP(c, 620, 1010, 580, POSES.sitWork(lt * 0.4), {}); docPaper(c, 1260, 470, 600, 620, 0.03, ['TO THE DIRECTOR,', 'FEDERAL BUREAU OF INVESTIGATION', 0.85, 'KEEP THE CASE OPEN', 0.8, 0.6, 'JAMES P. HOFFA', 'BARBARA CRANCER'], lt, {hl: 3}); slip(c, 'JUNE 2026 · A LETTER TO THE FBI', 960, 150, lt - 0.3, {size: 40}); mono(c, 'ILLUSTRATION · NOT THE REAL LETTER', 1600, 1040, 22, INKC, 0.8, 'right'); hIll(c, lt); return; }
    wash(c, '#e0d8c8'); hatch(c, 0, 0, W, H, {step: 34, a: 0.06}); JP(c, 760, 900, 560, POSES.read(), {}); podium(c, 760, 1040); micStand(c, 760, 730, 3); sk(c, 1360, 480, 640, 260, '#f6f0e0', {r: 30, lw: 4}); text(c, '"SOLVED,', 1360, 470, {size: 80, color: INKC, alpha: clamp01((lt - 0.4) / 0.4)}); text(c, 'NOT SHELVED"', 1360, 560, {size: 80, color: '#b8332a', alpha: clamp01((lt - 0.9) / 0.4)}); slip(c, 'JAMES P. HOFFA · JULY 2026', 960, 150, lt - 0.3); hIll(c, lt); },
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
  c.fillText(`THE FILEROOM · JIMMY HOFFA · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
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
  c.lineWidth = 14; c.lineJoin = 'round'; c.miterLimit = 2; c.strokeStyle = '#000'; c.strokeText(shown.toUpperCase(), 0, 0); c.fillStyle = /\$|\d/.test(shown) ? GOLD : '#fff'; c.fillText(shown.toUpperCase(), 0, 0); c.restore();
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
