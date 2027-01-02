// The Great Train Robbery (8 August 1963): beat renderer for the episode and its Shorts. Case scenes use the t_ prefix.
// node fast/train.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('noir'); // a 3 a.m. robbery in 1963, told in silhouette (rule 7; last 3 long episodes: painted, cutout, sketch)
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';
const IM = {}; { const dir = R + 'fast/assets/train/'; for (const f of fs.readdirSync(dir)) if (f.endsWith('.jpg')) IM[f.slice(0, -4)] = await img(dir + f); }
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
const FILL = 'TRAVELLING POST OFFICE UP SPECIAL BUCKINGHAMSHIRE CONSTABULARY FINGERPRINT BUREAU EXHIBIT PALM PRINT KETCHUP BOTTLE MONOPOLY BOARD OAKLEY BRILL SCENE OF CRIME REPORT FLYING SQUAD'.split(' ');
const MATCH_CUTS = (() => { const ts = [0]; let d = 0.27; while (ts[ts.length - 1] < 2.7) { ts.push(ts[ts.length - 1] + d); d = Math.max(0.067, d * 0.85); } return ts; })();
const matchIdx = (lt) => { let k = 0; while (k + 1 < MATCH_CUTS.length && MATCH_CUTS[k + 1] <= lt) k++; return k; };
// ---------- Great Train Robbery scenes (t_ prefix; noir look: black silhouettes with a cold rim light, moonlit blues, lamp amber,
// signal red). Built new for this case (rule 7). Nothing here is copied from another case's file. ----------
const NAVY = '#1a2332', DEEP = '#0c1018', MOON = '#c9d6e6', AMBER = '#e8b45a', SIGR = '#e0352a', SIGG = '#3fcf7a', STEEL = '#3a4656', BRG = '#24402e', CREAM = '#e8e2d4', INKT = '#15161a';
// People of the case, in 1963 dress (shown as noir silhouettes: caps, hats, helmets and coats give each one his shape)
const ST_MILLS = {skin: '#d7a684', hair: '#cfcac0', shirt: '#2d3a4e', pants: '#2d3a4e', shoe: '#111', cap: '#1e2838'}; // driver's overalls and cap
const ST_WHIT = {skin: '#dcae88', hair: '#2a1d14', shirt: '#34425a', pants: '#34425a', shoe: '#111'}; // second man, bare-headed
const ST_GANG = {skin: '#1a1a1a', hair: '#111', shirt: '#2a2e26', pants: '#25281f', shoe: '#111', cap: '#1a1c18'}; // dark clothes, woollen hat
const ST_GANG2 = {skin: '#1a1a1a', hair: '#111', shirt: '#3a3a30', pants: '#2c2c26', shoe: '#111', hat: '#181818'}; // boiler suit and hat
const ST_POST = {skin: '#d9a985', hair: '#4a3a2a', shirt: '#e0ddd0', pants: '#2a3040', shoe: '#111', jacket: '#2a3a5a', tie: '#7a1f1f', cap: '#1f2a44'}; // GPO uniform
const ST_COP = {skin: '#d8a985', hair: '#2a1d14', shirt: '#e6e2d6', pants: '#161c2a', shoe: '#0c0c0c', jacket: '#161c2a', tie: '#111', hat: '#11151f'}; // county police
const ST_BUTLER = {skin: '#dcb08d', hair: '#9a948a', shirt: '#ece6da', pants: '#2e2c2a', shoe: '#111', jacket: '#4a4640', tie: '#5a1f1f', hat: '#2a2826'}; // trilby and overcoat
const ST_JUDGE = {skin: '#e0b896', hair: '#f2efe6', shirt: '#f4f0e6', pants: '#5a1414', shoe: '#111', jacket: '#7a1a1a', tie: '#f4f0e6'}; // scarlet robe
const ST_HERD = {skin: '#d2a07a', hair: '#5a4632', shirt: '#6a6a4a', pants: '#3a3a2a', shoe: '#2a221c', cap: '#4a4a36'}; // farm herdsman
const ST_SUIT = {skin: '#dcb08d', hair: '#2a1d14', shirt: '#ece6da', pants: '#2a2c30', shoe: '#111', jacket: '#34363c', tie: '#2f4a6a'}; // a man in a 1960s suit
const ST_RIO = {skin: '#c99070', hair: '#b8b2a8', shirt: '#e8d27a', pants: '#e6e0d0', shoe: '#6a4a2a'}; // Biggs in Rio, open shirt
const ST_FLOW = {skin: '#d9a985', hair: '#3a2c20', shirt: '#cfc8b0', pants: '#2e3036', shoe: '#111', jacket: '#4a5a3a'}; // flower seller
function tIll(c, lt) { mono(c, 'ILLUSTRATION', 70, 64, 24, 'rgba(225,230,238,0.75)', clamp01(lt / 0.4), 'left', true); }
function fill(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); }
function box(c, x, y, w, h, col, {r = 0, line = null, lw = 3} = {}) { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } }
function glow(c, x, y, r, col, a = 0.6) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', String(a))); g.addColorStop(1, col.replace('A', '0')); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function night(c, {horizon = 700, moon = true, stars = true} = {}) { const g = c.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, DEEP); g.addColorStop(1, '#2a3a54'); c.fillStyle = g; c.fillRect(0, 0, W, horizon + 2);
  if (stars) { c.fillStyle = 'rgba(220,230,245,0.55)'; for (let i = 0; i < 90; i++) c.fillRect((i * 7919) % W, (i * 104729) % (horizon * 0.7), 2, 2); }
  if (moon) { glow(c, 1560, 180, 220, 'rgba(201,214,230,A)', 0.35); c.fillStyle = MOON; c.beginPath(); c.arc(1560, 180, 56, 0, 7); c.fill(); } }
function land(c, y, col = '#0f141c') { c.fillStyle = col; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(120,140,170,0.12)'; for (let x = 0; x < W; x += 60) c.fillRect(x + ((x * 13) % 40), y + 10 + ((x * 7) % 60), 30, 3); }
function hedges(c, y) { c.fillStyle = '#0a0e14'; for (let x = -40; x < W + 80; x += 90) { c.beginPath(); c.ellipse(x, y, 70, 40 + ((x * 3) % 20), 0, Math.PI, 0); c.fill(); } }
function rails(c, y, {x0 = 0, x1 = W} = {}) { c.fillStyle = '#2a2420'; for (let x = x0; x < x1; x += 34) c.fillRect(x, y - 4, 20, 14); c.fillStyle = '#8a95a6'; c.fillRect(x0, y - 8, x1 - x0, 5); c.fillRect(x0, y + 4, x1 - x0, 4); }
function loco(c, x, y, s = 1, {lights = true, face = -1} = {}) { // English Electric Type 4 diesel, side view; face -1 = heading left (south)
  c.save(); c.translate(x, y); c.scale(s * -face, s);
  if (lights) { c.fillStyle = 'rgba(255,236,180,0.18)'; c.beginPath(); c.moveTo(300, -120); c.lineTo(1200, -260); c.lineTo(1200, 40); c.closePath(); c.fill(); }
  box(c, -40, -120, 620, 150, BRG, {r: 10, line: '#0a0a0a', lw: 4}); c.fillStyle = BRG; c.beginPath(); c.moveTo(270, -195); c.quadraticCurveTo(330, -190, 330, -120); c.lineTo(330, -45); c.lineTo(270, -45); c.fill();
  c.fillStyle = '#c9b86a'; c.fillRect(-350, -70, 680, 8); for (let i = 0; i < 8; i++) box(c, -300 + i * 60, -150, 30, 40, '#1a2a22', {line: '#0a0a0a', lw: 2});
  box(c, 250, -160, 60, 44, 'rgba(255,220,150,0.75)', {line: '#0a0a0a', lw: 3}); box(c, 322, -75, 14, 14, '#fff6d8');
  for (const bx of [-270, 170]) { box(c, bx, -30, 190, 30, '#151515'); for (const k of [-60, 0, 60]) { c.fillStyle = '#0c0c0c'; c.beginPath(); c.arc(bx + k, -10, 24, 0, 7); c.fill(); c.fillStyle = '#4a4f58'; c.beginPath(); c.arc(bx + k, -10, 9, 0, 7); c.fill(); } }
  c.restore(); }
function coach(c, x, y, s = 1, {lit = true, label = 'ROYAL MAIL', money = false} = {}) { c.save(); c.translate(x, y); c.scale(s, s);
  box(c, 0, -115, 560, 160, money ? '#5a1e1e' : '#4a1c1c', {r: 8, line: '#0a0a0a', lw: 4}); c.fillStyle = '#2a1010'; c.fillRect(-280, -200, 560, 12);
  for (let i = 0; i < 6; i++) box(c, -225 + i * 90, -140, 56, 46, lit && !money ? 'rgba(255,205,120,0.85)' : '#1c1416', {line: '#0a0a0a', lw: 2});
  if (money) for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(-250 + i * 90, -163, 6, 46); }
  mono(c, label, 0, -64, 22, 'rgba(230,210,150,0.9)', 1, 'center', true);
  for (const bx of [-190, 190]) { box(c, bx, -25, 150, 24, '#151515'); for (const k of [-40, 40]) { c.fillStyle = '#0c0c0c'; c.beginPath(); c.arc(bx + k, -10, 20, 0, 7); c.fill(); } }
  c.restore(); }
function trainRow(c, x, y, s, n, {lights = true, gapAt = -1, gap = 0, moneyAt = 1} = {}) { loco(c, x, y, s, {lights}); for (let i = 0; i < n; i++) coach(c, x + s * (420 + i * 575 + (i >= gapAt && gapAt >= 0 ? gap : 0)), y, s, {money: i === moneyAt - 1, label: i === moneyAt - 1 ? 'H.V.P.' : 'ROYAL MAIL'}); }
function signal(c, x, y, {red = true, green = false, glove = 0, battery = 0} = {}) { // a colour-light signal on a post
  c.fillStyle = '#0a0c10'; c.fillRect(x - 10, y - 560, 20, 560); box(c, x, y - 600, 90, 210, '#0d0f14', {r: 20, line: '#2a3040', lw: 4});
  if (green) { glow(c, x, y - 650, 120, 'rgba(63,207,122,A)', 0.5); } c.fillStyle = green ? SIGG : '#0f2a1a'; c.beginPath(); c.arc(x, y - 650, 26, 0, 7); c.fill();
  if (red) glow(c, x, y - 560, 180, 'rgba(224,53,42,A)', 0.55); c.fillStyle = red ? SIGR : '#2a0f0f'; c.beginPath(); c.arc(x, y - 560, 26, 0, 7); c.fill();
  if (glove > 0) { c.save(); c.globalAlpha *= clamp01(glove); c.fillStyle = '#3a2a1c'; c.beginPath(); c.ellipse(x, y - 650 - (1 - glove) * 80, 40, 34, 0, 0, 7); c.fill(); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x - 24 + k * 16, y - 690 - (1 - glove) * 80, 7, 20, 0, 0, 7); c.fill(); } c.restore(); }
  if (battery > 0) { c.save(); c.globalAlpha *= clamp01(battery); box(c, x + 110, y - 260, 90, 120, '#2a2e36', {r: 6, line: '#6a7486', lw: 3}); mono(c, '6V', x + 110, y - 250, 28, AMBER, 1, 'center', true); c.strokeStyle = SIGR; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 110, y - 320); c.quadraticCurveTo(x + 60, y - 470, x + 22, y - 560); c.stroke(); c.restore(); } }
function slipT(c, s, x, y, lt, {red = false, size = 40} = {}) { const a = clamp01(lt / 0.25); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = `700 ${size}px "Oswald"`; c.letterSpacing = '2px'; const w = c.measureText(s).width + size;
  box(c, x, y, w, size * 1.45, red ? '#b8332a' : CREAM, {r: 4}); c.fillStyle = red ? '#fff' : INKT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 2); c.restore(); }
function sack(c, x, y, s = 1, col = '#8a7a5a') { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-52, -70, -26, -100); c.lineTo(26, -100); c.quadraticCurveTo(52, -70, 40, 0); c.closePath(); c.fill(); c.strokeStyle = '#1a1610'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#1a1610'; c.fillRect(-20, -112, 40, 14); mono(c, 'GPO', 0, -42, 20, '#2a241a', 1, 'center', true); c.restore(); }
function notes(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); for (let k = 0; k < 4; k++) { box(c, 0, -k * 9, 120, 56, k % 2 ? '#a8b08a' : '#9aa47c', {line: '#3a4030', lw: 2}); } box(c, 0, -27, 24, 60, '#e8e2d4'); c.restore(); }
function room(c, wall, floor, y = 820) { fill(c, wall); c.fillStyle = floor; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, y, W, 10); }
function lampLight(c, x, y, r = 700) { glow(c, x, y, r, 'rgba(232,180,90,A)', 0.32); c.fillStyle = '#0a0a0a'; c.fillRect(x - 2, 0, 4, y - 40); c.fillStyle = AMBER; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x + 60, y); c.lineTo(x + 30, y - 46); c.lineTo(x - 30, y - 46); c.fill(); }
function tableT(c, x, y, w, col = '#2a1f18') { box(c, x, y, w, 26, col, {line: '#0a0a0a', lw: 3}); c.fillStyle = '#140f0c'; c.fillRect(x - w / 2 + 30, y + 12, 18, 180); c.fillRect(x + w / 2 - 48, y + 12, 18, 180); }
function paper(c, x, y, w, h, rot, lines, lt, {head = null, size = 30} = {}) { const e = easeOut(clamp01(lt / 0.35)); c.save(); c.translate(x, y + 50 * (1 - e)); c.rotate(rot); c.globalAlpha *= e; c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; box(c, 0, 0, w, h, '#ece6d6'); c.shadowColor = 'transparent';
  let yy = -h / 2 + 70; if (head) { mono(c, head, 0, yy, size + 4, INKT, 1, 'center', true); yy += 60; } for (const s of lines) { if (typeof s === 'number') { c.fillStyle = 'rgba(30,30,30,0.35)'; c.fillRect(-w / 2 + 50, yy - 12, (w - 100) * s, 8); yy += 40; } else { mono(c, s, 0, yy, size, INKT, 1, 'center'); yy += size * 1.6; } } c.restore(); }
function lorry(c, x, y, s = 1, {lights = false, col = '#3a3a2c', face = 1} = {}) { c.save(); c.translate(x, y); c.scale(s * face, s); if (lights) { c.fillStyle = 'rgba(255,236,180,0.2)'; c.beginPath(); c.moveTo(240, -80); c.lineTo(900, -180); c.lineTo(900, 20); c.fill(); }
  box(c, -80, -150, 340, 200, col, {r: 6, line: '#0a0a0a', lw: 4}); box(c, 170, -110, 150, 140, col, {r: 14, line: '#0a0a0a', lw: 4}); box(c, 190, -140, 80, 50, 'rgba(150,170,200,0.35)', {line: '#0a0a0a', lw: 2}); for (const wx of [-170, 150]) { c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(wx, -30, 40, 0, 7); c.fill(); } c.restore(); }
function landrover(c, x, y, s = 1, {lights = false, face = 1} = {}) { c.save(); c.translate(x, y); c.scale(s * face, s); if (lights) { c.fillStyle = 'rgba(255,236,180,0.2)'; c.beginPath(); c.moveTo(150, -70); c.lineTo(800, -160); c.lineTo(800, 10); c.fill(); }
  box(c, 0, -90, 320, 110, '#3a4030', {r: 8, line: '#0a0a0a', lw: 4}); box(c, -30, -175, 200, 70, '#343a2c', {r: 6, line: '#0a0a0a', lw: 3}); box(c, 60, -170, 60, 40, 'rgba(150,170,200,0.3)'); for (const wx of [-100, 100]) { c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(wx, -30, 36, 0, 7); c.fill(); } c.restore(); }
function farmhouse(c, x, y, s = 1, {lit = true, burnt = false} = {}) { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, -160, 560, 320, '#2a2a2e', {line: '#0a0a0a', lw: 4}); c.fillStyle = '#1a1a1e'; c.beginPath(); c.moveTo(-320, -310); c.lineTo(0, -470); c.lineTo(320, -310); c.fill(); box(c, 180, -420, 50, 110, '#1a1a1e');
  for (const [wx, wy] of [[-170, -220], [0, -220], [170, -220], [-170, -100]]) box(c, wx, wy, 80, 70, lit ? 'rgba(255,200,110,0.85)' : '#141418', {line: '#0a0a0a', lw: 3}); box(c, 120, -70, 90, 140, '#141418', {line: '#0a0a0a', lw: 3}); c.restore(); }
function monopoly(c, x, y, w, lt, {prints = false} = {}) { c.save(); c.translate(x, y); c.scale(1, 0.45); box(c, 0, 0, w, w, '#d8e4d0', {line: '#1a1a1a', lw: 6}); const k = w / 11; c.fillStyle = '#e8efe4'; c.fillRect(-w / 2 + k * 1.5, -w / 2 + k * 1.5, w - k * 3, w - k * 3);
  const cols = ['#8a4a2a', '#8ab0d8', '#c04a8a', '#e08a2a', '#d02a2a', '#e8d02a', '#2a9a4a', '#2a4a9a']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i]; const side = Math.floor(i / 2), off = (i % 2) * k * 4 - k * 2; if (side === 0) c.fillRect(off - k, -w / 2, k * 2, k * 0.5); if (side === 1) c.fillRect(w / 2 - k * 0.5, off - k, k * 0.5, k * 2); if (side === 2) c.fillRect(off - k, w / 2 - k * 0.5, k * 2, k * 0.5); if (side === 3) c.fillRect(-w / 2, off - k, k * 0.5, k * 2); }
  text(c, 'MONOPOLY', 0, 20, {size: w * 0.09, color: '#c8281e', track: 4}); if (prints) { c.fillStyle = 'rgba(40,40,40,0.55)'; for (const [px, py] of [[-w * 0.3, -w * 0.2], [w * 0.25, w * 0.28], [w * 0.1, -w * 0.33]]) { for (let r = 6; r < 26; r += 5) { c.beginPath(); c.ellipse(px, py, r, r * 1.3, 0.3, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(30,30,30,0.6)'; c.stroke(); } } } c.restore(); }
function wig(c, r, h) { const [x, y] = r.head, k = h * 0.075; c.fillStyle = '#f2efe6'; c.beginPath(); c.ellipse(x, y - k * 0.2, k * 1.25, k * 1.1, 0, Math.PI * 0.95, Math.PI * 2.05); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * k * 1.05, y + k * 0.6, k * 0.35, k * 0.9, 0, 0, 7); c.fill(); } }
function bench(c, x, y, w) { box(c, x, y, w, 30, '#2a1a12', {line: '#0a0a0a', lw: 3}); box(c, x, y + 100, w, 170, '#231610', {line: '#0a0a0a', lw: 3}); }
function wall(c, y, {top = 240} = {}) { c.fillStyle = '#2a2c32'; c.fillRect(0, top, W, y - top); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2; for (let yy = top; yy < y; yy += 44) { c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); for (let x = ((yy / 44) % 2) * 60; x < W; x += 120) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy + 44); c.stroke(); } } }
const ph2 = (lt, k = 6) => lt * k;
const drift = (lt, sp = 120) => (lt * sp);

Object.assign(S, {
  t_train: (c, lt, v, d) => { const m = v.mode || 'run';
    if (m === 'today') { const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#5a7090'); g.addColorStop(1, '#c8a27a'); c.fillStyle = g; c.fillRect(0, 0, W, 700); land(c, 700, '#1a2018'); hedges(c, 700);
      c.fillStyle = '#1c2218'; c.beginPath(); c.moveTo(0, 700); c.lineTo(360, 600); c.lineTo(1560, 600); c.lineTo(W, 700); c.fill(); box(c, 960, 680, 760, 170, '#5a3e32', {line: '#0a0a0a', lw: 4}); c.fillStyle = '#c8a27a'; c.beginPath(); c.moveTo(830, 765); c.lineTo(830, 700); c.arc(960, 700, 130, Math.PI, 0); c.lineTo(1090, 765); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2; for (let y = 610; y < 765; y += 22) { c.beginPath(); c.moveTo(580, y); c.lineTo(1340, y); c.stroke(); }
      const x = lerp(2400, -800, clamp01(lt / Math.max(3, d))); c.save(); c.beginPath(); c.rect(0, 0, W, 600); c.clip(); box(c, x + 900, 540, 2200, 110, '#d8dce2', {r: 30, line: '#0a0a0a', lw: 4}); for (let i = 0; i < 18; i++) box(c, x - 120 + i * 120, 530, 70, 40, '#2a3a4a'); c.restore();
      slipT(c, 'BRIDEGO BRIDGE · TODAY', 960, 150, lt - 0.3); tIll(c, lt); return; }
    night(c); land(c, 740); hedges(c, 740); rails(c, 820);
    if (m === 'run') { const x = lerp(1500, 300, clamp01(lt / Math.max(4, d * 1.1))); trainRow(c, x, 820, 1.0, 4); slipT(c, 'THE UP SPECIAL · GLASGOW TO LONDON', 960, 150, lt - 0.4); tIll(c, lt); return; }
    if (m === 'stop') { const p = easeOut(clamp01(lt / 2.2)); trainRow(c, lerp(1100, 700, p), 820, 1.0, 4); signal(c, 260, 820, {red: true}); if (lt > 1.6) { c.fillStyle = 'rgba(200,210,230,0.25)'; for (let i = 0; i < 6; i++) c.fillRect(700 + i * 40, 800 - ((lt * 60 + i * 20) % 80), 20, 4); } slipT(c, 'SEARS CROSSING · 3.03 AM', 960, 150, lt - 0.4); tIll(c, lt); return; }
    if (m === 'uncouple') { const p = easeInOut(clamp01((lt - 0.6) / Math.max(2, d - 1))); loco(c, 700 - p * 500, 820, 1.0); coach(c, 700 - p * 500 + 1.0 * 420, 820, 1.0); coach(c, 700 - p * 500 + 1.0 * 995, 820, 1.0, {money: true, label: 'H.V.P.'}); for (let i = 0; i < 3; i++) coach(c, 700 + 1.0 * (1570 + i * 575), 820, 1.0);
      slipT(c, 'ENGINE + FIRST TWO CARRIAGES', 960, 150, lt - 0.4); tIll(c, lt); return; }
    if (m === 'left') { for (let i = 0; i < 4; i++) coach(c, 300 + i * 430, 820, 1.0, {lit: true}); glow(c, 960, 800, 700, 'rgba(255,205,120,A)', 0.08); const a = clamp01((lt - 0.8) / 0.6); c.save(); c.globalAlpha *= a; mono(c, '10 CARRIAGES · MOST OF THE 72 STAFF', 960, 700, 34, CREAM, 1, 'center', true); c.restore(); slipT(c, 'LEFT BEHIND IN THE DARK', 960, 150, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_cab: (c, lt, v, d) => { const m = v.mode || 'mills';
    // inside the cab: windscreen onto the night line, control desk in the foreground
    fill(c, '#3a4658'); glow(c, 960, 500, 900, 'rgba(150,170,200,A)', 0.25); c.save(); c.beginPath(); c.rect(300, 140, 1320, 480); c.clip(); night(c, {horizon: 560, moon: false}); land(c, 560); c.strokeStyle = '#7a8698'; c.lineWidth = 5; const vp = [960, 560]; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(960 + s * 20, 560); c.lineTo(960 + s * 600, 640); c.stroke(); }
    const sig = m === 'mills' || m === 'brake'; if (sig) { const sz = m === 'brake' ? lerp(1, 1.8, clamp01(lt / 2)) : 1; glow(c, 1100, 470, 90 * sz, 'rgba(224,53,42,A)', 0.6); c.fillStyle = SIGR; c.beginPath(); c.arc(1100, 470, 10 * sz, 0, 7); c.fill(); } c.restore();
    box(c, 960, 380, 1340, 500, 'rgba(0,0,0,0)', {line: '#0a0a0a', lw: 30}); c.fillStyle = '#2c3646'; c.fillRect(0, 860, W, 220); box(c, 960, 900, 1500, 90, '#4a5668', {line: '#0a0a0a', lw: 4}); for (let i = 0; i < 5; i++) { c.fillStyle = '#e8e2d4'; c.beginPath(); c.arc(640 + i * 160, 895, 24, 0, 7); c.fill(); c.strokeStyle = INKT; c.lineWidth = 3; c.beginPath(); c.moveTo(640 + i * 160, 895); c.lineTo(640 + i * 160 + Math.cos(i + lt) * 16, 895 - 14); c.stroke(); }
    if (m === 'empty') { glow(c, 960, 380, 500, 'rgba(224,53,42,A)', 0.12); slipT(c, 'NEVER PROVED WHO DID IT', 960, 90, lt - 0.6, {red: true}); tIll(c, lt); return; }
    if (m === 'mills') { actor(c, 620, 940, 560, POSES.drive(), ST_MILLS, {face: 'right'}); actor(c, 1360, 940, 540, POSES.lookBack(), ST_WHIT, {face: 'left'}); slipT(c, 'JACK MILLS, 58 · DAVID WHITBY, 26', 960, 90, lt - 0.4); tIll(c, lt); return; }
    if (m === 'brake') { const r = actor(c, 700, 940, 560, POSES.pull(ph2(lt, 2)), ST_MILLS, {face: 'right'}); box(c, r.hand[0] + 30, r.hand[1], 60, 24, '#8a95a6'); slipT(c, 'HE BRAKES FOR THE RED LIGHT', 960, 90, lt - 0.4); tIll(c, lt); return; }
    if (m === 'fight') { const s = Math.sin(lt * 7) * 30; actor(c, 820 + s, 940, 560, POSES.argue(lt), ST_MILLS, {face: 'right'}); actor(c, 1120 - s, 940, 570, POSES.reach(1), ST_GANG, {face: 'left'}); actor(c, 1400, 940, 560, POSES.run(ph2(lt, 8)), ST_GANG2, {face: 'left'}); slipT(c, 'MILLS FIGHTS BACK', 960, 90, lt - 0.3); tIll(c, lt); return; }
    if (m === 'strike') { const f = clamp01((lt - 0.6) / 0.25); actor(c, 820, 940, 560, f > 0.5 ? POSES.slump() : POSES.argue(lt), ST_MILLS, {face: 'right'}); actor(c, 560, 940, 570, POSES.armsUp(), ST_GANG2, {face: 'right'}); if (lt > 0.6 && lt < 0.9) { fill(c, 'rgba(255,255,255,0.35)'); } c.fillStyle = `rgba(0,0,0,${0.5 * clamp01((lt - 0.9) / 0.8)})`; c.fillRect(0, 0, W, H); slipT(c, 'COSH OR IRON BAR? ACCOUNTS DIFFER', 960, 90, lt - 1.2); tIll(c, lt); return; }
    if (m === 'lost' || m === 'lost2') { actor(c, 900, 940, 560, m === 'lost' ? POSES.sitWork(ph2(lt, 1)) : POSES.shrug(), ST_SUIT, {face: 'right'}); actor(c, 1400, 940, 560, POSES.point(), ST_GANG, {face: 'left'}); slipT(c, m === 'lost' ? 'THE GANG\'S DRIVER' : 'HE CAN\'T WORK THE NEW DIESEL', 960, 90, lt - 0.3); tIll(c, lt); return; }
    if (m === 'forced') { actor(c, 700, 940, 540, POSES.drive(), ST_MILLS, {face: 'right'}); actor(c, 1000, 940, 580, POSES.point(), ST_GANG2, {face: 'left'}); slipT(c, 'MILLS IS MADE TO DRIVE ON', 960, 90, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_signal: (c, lt, v, d) => { const m = v.mode || 'red'; night(c); land(c, 860); hedges(c, 860); rails(c, 930);
    if (m === 'red') { signal(c, 960, 930, {red: true}); slipT(c, 'RED: STOP', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    if (m === 'glove') { const g = easeOut(clamp01((lt - 0.4) / 0.8)); signal(c, 960, 930, {red: false, green: g < 0.95, glove: g}); const r = actor(c, 1160, 930, 420, POSES.climb(ph2(lt, 1)), ST_GANG, {face: 'left'}); slipT(c, 'A GLOVE OVER THE GREEN LAMP', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'battery') { const b = easeOut(clamp01((lt - 0.3) / 0.6)); signal(c, 960, 930, {red: b > 0.8, glove: 1, battery: b}); actor(c, 1260, 930, 420, POSES.kneelWork(ph2(lt)), ST_GANG2, {face: 'left'}); slipT(c, 'A BATTERY LIGHTS THE RED', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    if (m === 'work') { signal(c, 700, 930, {red: false, green: true}); signal(c, 1400, 930, {red: false, green: true}); actor(c, 860, 930, 420, POSES.climb(ph2(lt, 2)), ST_GANG, {face: 'left'}); actor(c, 1250, 930, 420, POSES.carry(), ST_GANG2, {face: 'right'}); glow(c, 1280, 740, 120, 'rgba(255,236,180,A)', 0.4); slipT(c, 'SEARS CROSSING · AFTER 2 AM', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'cut') { box(c, 760, 760, 110, 200, '#20242c', {line: '#4a5466', lw: 3}); c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.beginPath(); c.moveTo(760, 660); c.lineTo(760, 300); c.stroke(); const cut = lt > 1.0; c.strokeStyle = '#8a95a6'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 420); c.quadraticCurveTo(500, 470, cut ? 880 : 1920, cut ? 520 : 420); c.stroke(); if (cut) { c.beginPath(); c.moveTo(1000, 540); c.quadraticCurveTo(1400, 470, 1920, 420); c.stroke(); }
      actor(c, 940, 930, 420, POSES.reach(1), ST_GANG, {face: 'left'}); if (lt > 0.95 && lt < 1.2) glow(c, 940, 530, 60, 'rgba(255,240,200,A)', 0.9); slipT(c, 'THE TRACKSIDE PHONE LINES ARE CUT', 960, 150, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_tpo: (c, lt, v, d) => { const m = v.mode || 'outside';
    if (m === 'code') { room(c, '#22262e', '#15171c', 880); lampLight(c, 960, 140, 800); paper(c, 960, 540, 1100, 640, -0.015, ['TRAIN  1M44', 'UP SPECIAL T.P.O.', 0.8, 'GLASGOW CENTRAL  DEP 18.50', 'LONDON EUSTON      ARR 04.00', 0.6, 0.7], lt, {head: 'WORKING TIMETABLE · AUGUST 1963', size: 40}); c.save(); c.globalAlpha *= clamp01((lt - 0.8) / 0.3); c.strokeStyle = SIGR; c.lineWidth = 6; c.beginPath(); c.ellipse(960, 340, 180, 38, 0, 0, 7); c.stroke(); c.restore(); tIll(c, lt); return; }
    if (m === 'sort') { room(c, '#2a2630', '#1a1418', 860); lampLight(c, 960, 160, 900); for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) box(c, 330 + k * 90, 250 + r * 80, 80, 70, '#3a2e26', {line: '#1a120e', lw: 2});
      for (let i = 0; i < 3; i++) actor(c, 520 + i * 440, 1000, 560, i === 1 ? POSES.read() : POSES.reach(0.6 + 0.4 * Math.sin(lt * 3 + i)), ST_POST, {face: i === 2 ? 'left' : 'right'}); const wx = (drift(lt, 240)) % 400; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 700, W, 40); slipT(c, 'SORTING THE MAIL ON THE MOVE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    night(c); land(c, 820); hedges(c, 820); rails(c, 900);
    if (m === 'count') { const n = Math.min(12, Math.floor(lt * 5)); for (let i = 0; i < 12; i++) { if (i >= n) break; c.save(); c.translate(120 + i * 150, 760); c.fillStyle = i === 1 ? '#7a2a2a' : '#4a1c1c'; c.fillRect(-64, -60, 128, 60); c.fillStyle = 'rgba(255,205,120,0.8)'; c.fillRect(-50, -48, 100, 20); c.restore(); mono(c, String(i + 1), 120 + i * 150, 820, 26, CREAM, 1, 'center', true); }
      const a = clamp01((lt - 2.4) / 0.4); for (let i = 0; i < 72; i++) { const x = 330 + (i % 24) * 52, y = 930 + Math.floor(i / 24) * 48; c.save(); c.globalAlpha *= clamp01(a * 3 - i / 30); c.fillStyle = CREAM; c.beginPath(); c.arc(x, y - 18, 10, 0, 7); c.fill(); c.fillRect(x - 9, y - 6, 18, 24); c.restore(); }
      slipT(c, '12 CARRIAGES · 72 POST OFFICE STAFF', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const x = lerp(960, 900, clamp01(lt / d)); coach(c, x - 300, 900, 1.15); coach(c, x + 360, 900, 1.15); slipT(c, 'TRAVELLING POST OFFICE', 960, 150, lt - 0.3); tIll(c, lt); },
  t_station: (c, lt, v, d) => { fill(c, '#151a24'); c.strokeStyle = '#2e3a4e'; c.lineWidth = 8; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(960, 900, 400 + i * 120, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); } for (let i = 0; i < 6; i++) lampLight(c, 260 + i * 280, 360, 260);
    c.fillStyle = '#20252e'; c.fillRect(0, 880, W, 200); trainRow(c, 1500, 900, 0.62, 4, {lights: true}); const pl = ((lt * 90) % 400); actor(c, 500 + pl * 0.5, 1040, 380, POSES.walk(ph2(lt, 5)), ST_POST, {face: 'right'}); actor(c, 820, 1040, 380, POSES.carry(), ST_POST, {face: 'left'}); sack(c, 870, 990, 0.7);
    slipT(c, 'GLASGOW CENTRAL · 7 AUGUST 1963', 960, 150, lt - 0.3); tIll(c, lt); },
  t_hvp: (c, lt, v, d) => { const m = v.mode || 'sacks'; room(c, '#2a2226', '#1a1416', 860); lampLight(c, 960, 160, 800);
    const sacksN = m === 'left' ? 8 : m === 'raid' ? Math.max(8, 30 - Math.floor(lt * 6)) : 30; for (let i = 0; i < sacksN; i++) sack(c, 320 + (i % 10) * 140, 920 - Math.floor(i / 10) * 70, 0.95, i % 3 ? '#8a7a5a' : '#7a6a4a');
    if (m === 'burn') { night(c, {horizon: 760, moon: false}); land(c, 760, '#15120e'); for (let i = 0; i < 5; i++) box(c, 200 + i * 380, 700, 260, 120, '#2a2624', {line: '#0a0a0a', lw: 3}); coach(c, 960, 880, 1.2, {money: true, label: 'H.V.P.', lit: false}); const f = clamp01((lt - 0.5) / 1.2); for (let i = 0; i < 9; i++) { const y = 700 - ((lt * 120 + i * 40) % 260); glow(c, 700 + i * 60, y, 120 * f, 'rgba(255,130,40,A)', 0.5 * f); } slipT(c, 'A SCRAPYARD IN NORFOLK · SEVEN YEARS LATER', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'sacks') { slipT(c, 'THE HIGH-VALUE PACKAGES CARRIAGE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'spare' || m === 'spare2') { const x0 = 1500; box(c, x0, 480, 240, 300, '#1e1a1c', {line: '#4a4048', lw: 4}); for (let k = 0; k < 5; k++) { c.fillStyle = m === 'spare2' ? 'rgba(90,90,90,0.25)' : '#6a6a72'; c.fillRect(x0 - 100 + k * 48, 340, 10, 280); } box(c, 420, 330, 110, 70, m === 'spare2' ? '#2a2020' : '#b8332a', {r: 10});
      if (m === 'spare2') { stamp(c, 'NO BARS · NO ALARM', 960, 460, lt - 0.3, {size: 100, rot: -7}); } slipT(c, m === 'spare' ? 'THE USUAL CARRIAGE: BARS AND ALARMS' : 'THAT NIGHT: A SPARE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'staff') { const names = ['DEWHURST', 'PENN', 'WARE', "O'CONNOR", 'KETT']; names.forEach((n, i) => { const a = clamp01((lt - i * 0.35) / 0.3); actor(c, 420 + i * 270, 860, 480, [POSES.read(), POSES.carry(), POSES.stand(), POSES.lookBack(), POSES.type(lt)][i], ST_POST, {face: i < 2 ? 'right' : 'left', alpha: a}); c.save(); c.globalAlpha *= a; mono(c, n, 420 + i * 270, 920, 28, CREAM, 1, 'center', true); c.restore(); }); slipT(c, 'IN THE MONEY CARRIAGE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'hold') { for (let i = 0; i < 3; i++) actor(c, 560 + i * 200, 860, 480, POSES.pull(ph2(lt, 3) + i), ST_POST, {face: 'right'}); box(c, 1260, 560, 60, 600, '#3a3236', {line: '#0a0a0a', lw: 4}); const s = Math.sin(lt * 9) * 10; c.save(); c.translate(s, 0); actor(c, 1460, 860, 500, POSES.argue(lt), ST_GANG, {face: 'left'}); actor(c, 1640, 860, 500, POSES.run(ph2(lt, 7)), ST_GANG2, {face: 'left'}); c.restore(); slipT(c, 'THEY TRY TO HOLD THE DOOR', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'raid') { for (let i = 0; i < 3; i++) { const x = 1700 - ((lt * 260 + i * 330) % 1100); const r = actor(c, x, 860, 500, POSES.carry(), i % 2 ? ST_GANG : ST_GANG2, {face: 'right'}); sack(c, r.hand[0] + 20, r.hand[1] + 30, 0.7); } slipT(c, 'THE GANG BREAKS IN', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    if (m === 'left') { slipT(c, '8 SACKS LEFT BEHIND', 960, 150, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_gang: (c, lt, v, d) => { const m = v.mode || 'board';
    if (m === 'field' || m === 'confront') { room(c, '#2a2a30', '#18161a', 840); lampLight(c, 960, 180, 700); tableT(c, 960, 780, 900);
      if (m === 'field') { actor(c, 640, 1000, 560, POSES.type(lt), ST_SUIT, {face: 'right'}); paper(c, 1240, 520, 460, 520, 0.03, ['CONVEYANCE', 'LEATHERSLADE FARM', 0.8, 0.6, 0.9, 0.5], lt - 0.2, {size: 30}); slipT(c, "BRIAN FIELD · SOLICITOR'S CLERK", 960, 150, lt - 0.3); }
      else { actor(c, 760, 1000, 580, POSES.argue(lt), ST_GANG2, {face: 'right'}); actor(c, 1160, 1000, 560, POSES.headInHands(), ST_SUIT, {face: 'left'}); slipT(c, 'WILSON CONFRONTS FIELD', 960, 150, lt - 0.3); } tIll(c, lt); return; }
    room(c, '#22262e', '#15171c', 900); lampLight(c, 960, 140, 800); box(c, 960, 500, 1300, 640, '#3a2e24', {line: '#0a0a0a', lw: 8});
    const card = (x, y, name, sub, a, hl = false) => { c.save(); c.globalAlpha *= a; box(c, x, y, 220, 250, hl ? '#e8d8b0' : CREAM, {line: '#1a1a1a', lw: 3}); c.fillStyle = '#15161a'; c.beginPath(); c.arc(x, y - 40, 50, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + 50, 80, 50, 0, Math.PI, 0); c.fill(); mono(c, name, x, y + 100, 22, INKT, 1, 'center', true); if (sub) mono(c, sub, x, y - 140, 18, '#8a2a22', 1, 'center', true); c.restore(); };
    const crew = [['REYNOLDS', 'LEADER'], ['GOODY', ''], ['WILSON', ''], ['EDWARDS', ''], ['JAMES', 'DRIVER'], ['BIGGS', '']];
    if (m === 'reynolds') { card(960, 500, 'BRUCE REYNOLDS', 'LEADER', clamp01(lt / 0.3), true); slipT(c, 'THE GANG', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'driver') { card(720, 500, 'RONNIE BIGGS', '', 1); c.strokeStyle = SIGR; c.lineWidth = 6; c.beginPath(); c.moveTo(840, 500); c.lineTo(lerp(840, 1080, clamp01(lt / 0.8)), 500); c.stroke(); card(1200, 500, 'A RETIRED DRIVER', '', clamp01((lt - 0.8) / 0.3)); tIll(c, lt); return; }
    crew.forEach(([n, s], i) => card(520 + (i % 3) * 440 - (i > 2 ? 0 : 0), i < 3 ? 380 : 650, n, s, clamp01((lt - i * 0.3) / 0.3), i === 0));
    if (m === 'board') { const a = clamp01((lt - 1.2) / 0.5); c.save(); c.globalAlpha *= a; mono(c, '"WHICH CARRIAGE HOLDS THE MONEY?"', 960, 880, 36, AMBER, 1, 'center', true); c.restore(); }
    else { const a = clamp01((lt - 1.8) / 0.4); c.save(); c.globalAlpha *= a; mono(c, '+ ABOUT TEN MORE', 960, 880, 40, AMBER, 1, 'center', true); c.restore(); }
    slipT(c, 'LONDON · 1963', 960, 150, lt - 0.3); tIll(c, lt); },
  t_ulster: (c, lt, v, d) => { const m = v.mode || 'man'; fill(c, '#0e1118'); glow(c, 960, 480, 700, 'rgba(120,140,170,A)', 0.22); c.save(); c.globalAlpha *= 0.9; actor(c, 960, 1000, 700, m === 'named' ? POSES.read() : POSES.stand(), ST_BUTLER, {face: 'left'}); c.restore();
    if (m === 'q' || m === 'named') { const a = clamp01(lt / 0.4); text(c, '?', 1200, 520, {size: 260, color: SIGR, alpha: a}); }
    if (m === 'named') { paper(c, 1460, 520, 420, 440, 0.04, ['2014 CLAIM:', '"PATRICK McKENNA"', 'POST OFFICE WORKER', 'SALFORD', 0.7, 'DISPUTED'], lt - 0.3, {size: 28}); }
    slipT(c, m === 'named' ? 'GORDON GOODY\'S CLAIM · 2014' : '"THE ULSTERMAN"', 960, 150, lt - 0.3); tIll(c, lt); },
  t_plan: (c, lt, v, d) => { const m = v.mode || 'board'; room(c, '#22262e', '#15171c', 900); lampLight(c, 960, 140, 800); box(c, 960, 500, 1400, 640, '#e6e0d0', {line: '#1a1a1a', lw: 6});
    c.strokeStyle = INKT; c.lineWidth = 6; c.beginPath(); c.moveTo(300, 560); c.lineTo(1620, 560); c.stroke(); for (let x = 300; x < 1620; x += 30) { c.beginPath(); c.moveTo(x, 548); c.lineTo(x, 572); c.stroke(); }
    const step = (x, t, s, k) => { const a = clamp01((lt - k) / 0.4); c.save(); c.globalAlpha *= a; c.fillStyle = SIGR; c.beginPath(); c.arc(x, 560, 22, 0, 7); c.fill(); mono(c, t, x, 470, 30, INKT, 1, 'center', true); mono(c, s, x, 650, 24, '#5a2a22', 1, 'center', false); c.restore(); };
    const pts = {board: 99, signal: 0, uncouple: 1}[m] ?? 99; step(500, '1 · STOP IT', 'FAKE RED SIGNAL', pts === 99 ? 0.3 : 0); if (pts >= 1) step(960, '2 · SPLIT IT', 'ENGINE + MONEY COACH', pts === 99 ? 0.8 : 0); if (pts >= 1 || pts === 99) step(1420, '3 · EMPTY IT', 'AT THE BRIDGE', pts === 99 ? 1.3 : 99);
    if (m === 'signal') { c.save(); c.translate(500, 360); c.scale(0.35, 0.35); signal(c, 0, 0, {red: true}); c.restore(); }
    if (m === 'uncouple') { c.save(); c.translate(0, 0); const p = easeInOut(clamp01(lt / 1.6)); c.fillStyle = BRG; c.fillRect(820 - p * 60, 700, 120, 50); c.fillStyle = '#5a1e1e'; c.fillRect(950 - p * 60, 700, 110, 50); c.fillStyle = '#4a1c1c'; c.fillRect(1080 + p * 60, 700, 110, 50); c.fillRect(1200 + p * 60, 700, 110, 50); c.restore(); }
    slipT(c, 'THE PLAN', 960, 150, lt - 0.3); tIll(c, lt); },
  t_farm: (c, lt, v, d) => { const m = v.mode || 'house';
    if (m === 'count' || m === 'monopoly' || m === 'search') { room(c, '#2a2420', '#181412', 840); lampLight(c, 960, 160, 800); tableT(c, 960, 760, 1100, '#3a2a1e');
      if (m === 'count') { for (let i = 0; i < 14; i++) notes(c, 560 + (i % 7) * 130, 740 - Math.floor(i / 7) * 40, 0.8, (i % 3 - 1) * 0.1); actor(c, 460, 1000, 540, POSES.sitWork(ph2(lt, 2)), ST_GANG, {face: 'right'}); actor(c, 1460, 1000, 540, POSES.sitWork(ph2(lt, 2) + 1), ST_GANG2, {face: 'left'}); for (let i = 0; i < 6; i++) sack(c, 300 + i * 80, 1050, 0.7); slipT(c, 'LEATHERSLADE FARM · 8 AUGUST', 960, 150, lt - 0.3); }
      else if (m === 'monopoly') { monopoly(c, 960, 720, 520, lt); for (let i = 0; i < 5; i++) notes(c, 700 + i * 130, 650 + (i % 2) * 20, 0.5, i * 0.3); actor(c, 560, 1000, 540, POSES.sitWork(ph2(lt, 1)), ST_GANG, {face: 'right'}); actor(c, 1360, 1000, 540, POSES.point(), ST_GANG2, {face: 'left'}); slipT(c, 'MONOPOLY · WITH REAL MONEY', 960, 150, lt - 0.3); }
      else { actor(c, 640, 1000, 560, POSES.peek(), ST_COP, {face: 'right'}); actor(c, 1300, 1000, 560, POSES.carry(), ST_COP, {face: 'left'}); for (let i = 0; i < 5; i++) sack(c, 860 + i * 90, 1040, 0.75); for (let i = 0; i < 6; i++) box(c, 820 + i * 60, 740, 40, 14, '#e8e2d4'); slipT(c, 'MAIL SACKS · BANKNOTE WRAPPERS · BEDDING', 960, 150, lt - 0.3); }
      tIll(c, lt); return; }
    const dawn = m === 'dawn' || m === 'herdsman' || m === 'yard' || m === 'unburnt'; if (dawn) { const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#2a3450'); g.addColorStop(1, m === 'dawn' ? '#b07a5a' : '#8a94a6'); c.fillStyle = g; c.fillRect(0, 0, W, 762); } else night(c, {horizon: 760});
    land(c, 760, '#11160f'); hedges(c, 760); farmhouse(c, 960, 900, 1, {lit: m !== 'unburnt' && m !== 'yard'});
    if (m === 'house') { slipT(c, 'LEATHERSLADE FARM · BOUGHT AS A HIDEOUT', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'wait') { const a = 0.5 + 0.5 * Math.sin(lt * 2); glow(c, 790, 680, 120, 'rgba(255,200,110,A)', 0.3 * a); actor(c, 1400, 960, 360, POSES.lookBack(), ST_GANG, {face: 'left'}); slipT(c, 'WAITING FOR THE RIGHT NIGHT', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'dawn') { const x = lerp(1900, 1500, easeOut(clamp01(lt / 2))); lorry(c, x, 960, 0.8, {face: -1}); landrover(c, x + 400, 960, 0.8, {face: -1}); slipT(c, 'DAWN · BACK AT THE FARM', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'leave') { const x = lerp(1300, 2300, easeIn(clamp01(lt / Math.max(2, d)))); landrover(c, x, 960, 0.8); actor(c, 700, 960, 380, POSES.carry(), ST_GANG2, {face: 'right'}); slipT(c, 'THEY CLEAR OUT EARLY', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'unburnt') { c.save(); c.globalAlpha *= clamp01(1 - lt / 1.5); for (let i = 0; i < 5; i++) glow(c, 800 + i * 80, 700 - (lt * 40 % 80), 100, 'rgba(255,120,40,A)', 0.4); c.restore(); stamp(c, 'NEVER BURNED', 960, 480, lt - 1.2, {size: 110, rot: -8}); tIll(c, lt); return; }
    if (m === 'herdsman') { actor(c, 420, 960, 400, POSES.point(), ST_HERD, {face: 'right'}); actor(c, 1560, 960, 400, POSES.walk(ph2(lt, 4)), ST_COP, {face: 'left'}); slipT(c, '13 AUGUST 1963 · A HERDSMAN\'S TIP', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'yard') { lorry(c, 1500, 980, 0.9, {col: '#a8902a'}); actor(c, 1100, 980, 400, POSES.crouch(), ST_COP, {face: 'right'}); slipT(c, 'A LORRY, HASTILY PAINTED YELLOW', 960, 150, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_prints: (c, lt, v, d) => { if (v.mode === 'james') { room(c, '#262a30', '#16181c', 860); lampLight(c, 960, 150, 700);
      for (const [x, lab] of [[640, 'LEATHERSLADE FARM'], [1280, 'ROY JAMES']]) { box(c, x, 520, 420, 460, CREAM, {line: '#1a1a1a', lw: 3}); mono(c, lab, x, 340, 26, INKT, 1, 'center', true); for (let r = 10; r < 150; r += 11) { c.strokeStyle = 'rgba(30,30,30,0.7)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, 560, r * 0.8, r, 0.15, 0, 7); c.stroke(); } }
      const p = easeOut(clamp01((lt - 0.8) / 0.6)); c.strokeStyle = SIGR; c.lineWidth = 6; for (const dy of [-60, 20, 100]) { c.beginPath(); c.moveTo(760, 560 + dy); c.lineTo(lerp(760, 1160, p), 560 + dy); c.stroke(); } stamp(c, 'MATCH', 960, 820, lt - 1.5, {size: 100, rot: -6}); slipT(c, 'ONE PRINT', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    room(c, '#262a30', '#16181c', 860); lampLight(c, 960, 150, 700); tableT(c, 960, 800, 1300, '#3a2a1e'); monopoly(c, 1160, 760, 520, lt, {prints: lt > 1.6});
    box(c, 560, 650, 110, 260, '#7a1e1a', {r: 30, line: '#0a0a0a', lw: 4}); box(c, 560, 500, 50, 60, '#e8e2d4'); mono(c, 'KETCHUP', 560, 660, 20, CREAM, 1, 'center', true);
    const a = clamp01((lt - 0.6) / 0.4); c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(230,230,230,0.8)'; c.lineWidth = 2; for (let r = 6; r < 40; r += 6) { c.beginPath(); c.ellipse(570, 640, r, r * 1.35, 0.2, 0, 7); c.stroke(); } c.restore();
    const f = clamp01((lt - 0.8) / 0.4); c.save(); c.globalAlpha *= f; c.strokeStyle = SIGR; c.lineWidth = 7; c.beginPath(); c.ellipse(570, 640, 90, 110, 0, 0, 7); c.stroke(); c.restore(); slipT(c, 'FINGERPRINTS', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); },
  t_yard: (c, lt, v, d) => { const m = v.mode || 'butler'; room(c, '#252830', '#16181c', 860); lampLight(c, 1300, 150, 700); box(c, 700, 440, 900, 520, '#3a2e24', {line: '#0a0a0a', lw: 6});
    for (let i = 0; i < 9; i++) { const x = 380 + (i % 5) * 160, y = 330 + Math.floor(i / 5) * 220; const a = clamp01((lt - i * 0.12) / 0.3); c.save(); c.globalAlpha *= a; box(c, x, y, 120, 150, CREAM, {line: '#1a1a1a', lw: 2}); c.fillStyle = '#15161a'; c.beginPath(); c.arc(x, y - 20, 30, 0, 7); c.fill(); c.restore(); }
    if (m === 'wanted') { for (const [i, n] of ['REYNOLDS', 'EDWARDS', 'WHITE'].entries()) { const x = 1340 + i * 170; box(c, x, 480, 150, 220, CREAM, {line: '#1a1a1a', lw: 2}); mono(c, 'WANTED', x, 400, 24, SIGR, 1, 'center', true); c.fillStyle = '#15161a'; c.beginPath(); c.arc(x, 470, 36, 0, 7); c.fill(); mono(c, n, x, 560, 20, INKT, 1, 'center', true); } stamp(c, 'STILL AT LARGE', 1510, 700, lt - 0.8, {size: 70, rot: -6}); slipT(c, 'THREE MEN VANISHED', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'office') { actor(c, 1400, 1000, 580, POSES.phone(), ST_BUTLER, {face: 'left'}); slipT(c, 'SCOTLAND YARD · FLYING SQUAD', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'board') { tIll(c, lt); return; }
    actor(c, 1400, 1000, 600, POSES.point(), ST_BUTLER, {face: 'left'}); actor(c, 1650, 1000, 560, POSES.read(), ST_SUIT, {face: 'left'}); slipT(c, 'DET. CH. SUPT. TOMMY BUTLER · TRAIN ROBBERY SQUAD', 960, 150, lt - 0.3, {size: 36}); tIll(c, lt); },
  t_arrest: (c, lt, v, d) => { const m = v.mode || 'cordrey'; const day = m === 'surrender' || m === 'reynolds'; if (day) { const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#3a4660'); g.addColorStop(1, '#8a94a6'); c.fillStyle = g; c.fillRect(0, 0, W, 762); } else night(c, {horizon: 760, moon: false});
    land(c, 760, '#15171c'); for (let i = 0; i < 4; i++) box(c, 260 + i * 470, 560, 380, 400, '#1a1c22', {line: '#0a0a0a', lw: 3}); for (let i = 0; i < 8; i++) box(c, 180 + i * 235, 480, 60, 80, day ? '#3a4050' : 'rgba(255,200,110,0.7)');
    box(c, 1460, 880, 520, 150, '#111318', {r: 30, line: '#2a2e38', lw: 3}); for (const wx of [1290, 1630]) { c.fillStyle = '#050505'; c.beginPath(); c.arc(wx, 960, 44, 0, 7); c.fill(); } box(c, 1460, 780, 300, 90, '#1a1d24', {r: 20}); box(c, 1460, 730, 60, 24, '#3a6ad0');
    if (m === 'run') { for (let i = 0; i < 5; i++) { const a = clamp01((lt - i * 0.35) / 0.3); c.save(); c.globalAlpha *= a; box(c, 360 + i * 300, 300, 200, 140, CREAM, {line: '#1a1a1a', lw: 2}); text(c, String(1964 + i), 360 + i * 300, 330, {size: 60, color: INKT}); c.restore(); } actor(c, lerp(300, 1500, clamp01(lt / Math.max(2, d))), 1000, 480, POSES.walk(ph2(lt, 5)), ST_SUIT, {face: 'right'}); slipT(c, 'FIVE YEARS ON THE RUN', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const x = lerp(600, 1000, easeInOut(clamp01(lt / Math.max(2, d)))); if (m === 'surrender') { actor(c, 820, 1000, 520, POSES.armsUp(), ST_SUIT, {face: 'right'}); actor(c, 1120, 1000, 540, POSES.handshake(), ST_COP, {face: 'left'}); }
    else { actor(c, x, 1000, 520, POSES.walk(ph2(lt, 3)), ST_SUIT, {face: 'right'}); actor(c, x - 170, 1000, 540, POSES.walk(ph2(lt, 3) + 0.5), ST_COP, {face: 'right'}); }
    slipT(c, {cordrey: 'ROGER CORDREY · CAUGHT WITHIN A WEEK', surrender: 'BUSTER EDWARDS · GIVES HIMSELF UP · 1966', white: 'JIMMY WHITE · CAUGHT 1966', reynolds: 'BRUCE REYNOLDS · TORQUAY · NOV 1968'}[m] || '', 960, 150, lt - 0.3); tIll(c, lt); },
  t_court: (c, lt, v, d) => { const m = v.mode || 'room'; room(c, '#2a2220', '#1a1412', 860); for (let i = 0; i < 6; i++) box(c, 260 + i * 280, 360, 80, 560, '#3a2c24', {line: '#0a0a0a', lw: 3}); glow(c, 960, 200, 800, 'rgba(232,180,90,A)', 0.18); bench(c, 960, 520, 900);
    if (m === 'shadow') { fill(c, 'rgba(0,0,0,0.5)'); actor(c, 960, 520, 360, POSES.read(), ST_JUDGE, {face: 'right', alpha: 0.7}); tIll(c, lt); return; }
    const J = (pose) => { const r = actor(c, 960, 520, 360, pose, ST_JUDGE, {face: 'right'}); wig(c, r, 360); };
    if (m === 'quote') { J(POSES.read()); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, H); paper(c, 960, 560, 1300, 560, -0.01, ['"LET US CLEAR OUT OF THE WAY', 'ANY ROMANTIC NOTIONS OF DAREDEVILRY.', 'THIS IS NOTHING LESS THAN A SORDID', 'CRIME OF VIOLENCE INSPIRED BY VAST GREED."'], lt - 0.2, {head: 'MR JUSTICE EDMUND DAVIES · 16 APRIL 1964', size: 38}); tIll(c, lt); return; }
    J(m === 'judge' ? POSES.point() : POSES.read());
    const dock = (n, face = 'left') => { box(c, 1500, 900, 560, 200, '#2a1a12', {line: '#0a0a0a', lw: 3}); for (let i = 0; i < n; i++) actor(c, 1300 + i * 80, 940, 300, i % 3 === 0 ? POSES.headInHands() : POSES.stand(), i % 2 ? ST_SUIT : ST_GANG2, {face}); };
    if (m === 'room') { dock(6); for (let i = 0; i < 4; i++) actor(c, 360 + i * 120, 1020, 320, POSES.sitWork(lt + i), ST_SUIT, {face: 'right'}); slipT(c, 'AYLESBURY · JANUARY 1964', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'exhibits') { for (let i = 0; i < 18; i++) { const a = clamp01((lt - i * 0.1) / 0.2); c.save(); c.globalAlpha *= a; box(c, 330 + (i % 9) * 110, 830 - Math.floor(i / 9) * 90, 90, 70, i % 2 ? CREAM : '#8a7a5a', {line: '#1a1a1a', lw: 2}); mono(c, String(i + 1), 330 + (i % 9) * 110, 840 - Math.floor(i / 9) * 90, 20, INKT, 1, 'center', true); c.restore(); } dock(6); slipT(c, 'HUNDREDS OF EXHIBITS', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'judge') { dock(7); slipT(c, 'MR JUSTICE EDMUND DAVIES', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'freed') { dock(5); actor(c, lerp(1200, 500, easeInOut(clamp01(lt / Math.max(2, d)))), 1020, 380, POSES.walk(ph2(lt, 4)), ST_SUIT, {face: 'left'}); slipT(c, 'JOHN DALY · NO CASE TO ANSWER', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'appeal') { dock(2); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H); const p = easeOut(clamp01((lt - 0.6) / 0.6)); text(c, '25', 760, 620, {size: 220, color: CREAM, alpha: 1}); c.strokeStyle = SIGR; c.lineWidth = 16; c.beginPath(); c.moveTo(640, 560); c.lineTo(lerp(640, 880, p), 560); c.stroke(); text(c, '5', 1180, 620, {size: 220, color: AMBER, alpha: clamp01((lt - 1.2) / 0.4)}); mono(c, 'YEARS', 960, 720, 40, CREAM, 1, 'center', true); slipT(c, 'BRIAN FIELD · LENNIE FIELD · ON APPEAL', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'boal') { dock(1); stamp(c, '24 YEARS', 1500, 700, lt - 0.5, {size: 90, rot: -6}); slipT(c, 'BILL BOAL · DIED IN PRISON 1970', 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'dock2') { dock(1); stamp(c, '3 YEARS', 1500, 700, lt - 0.5, {size: 90, rot: -6}); slipT(c, "JOHN WHEATER · THE GANG'S SOLICITOR", 640, 60, lt - 0.3); tIll(c, lt); return; }
    if (m === 'dock') { dock(7); stamp(c, '30 YEARS EACH', 1500, 700, lt - 0.6, {size: 80, rot: -6}); slipT(c, 'BIGGS · GOODY · WILSON · WISBEY · WELCH · HUSSEY · JAMES', 640, 60, lt - 0.3, {size: 32}); tIll(c, lt); return; }
    tIll(c, lt); },
  t_mills: (c, lt, v, d) => { const m = v.mode || 'home';
    if (m === 'depot' || m === 'light') { fill(c, '#1c222c'); c.strokeStyle = '#2e3a4e'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 280, 100); c.lineTo(i * 280 + 140, 300); c.lineTo(i * 280 + 280, 100); c.stroke(); } c.fillStyle = '#151a22'; c.fillRect(0, 860, W, 220); loco(c, 1500, 900, 0.7, {lights: false});
      if (m === 'depot') actor(c, lerp(300, 800, clamp01(lt / Math.max(2, d))), 1000, 520, POSES.walk(ph2(lt, 3)), ST_MILLS, {face: 'right'}); else { actor(c, 700, 1000, 520, POSES.carry(), ST_MILLS, {face: 'right'}); box(c, 770, 860, 100, 60, '#8a7a5a'); }
      slipT(c, m === 'depot' ? 'CREWE · JACK MILLS GOES BACK TO WORK' : 'LIGHT DUTIES', 960, 150, lt - 0.3); tIll(c, lt); return; }
    room(c, '#2a2624', '#18140f', 840); lampLight(c, 1300, 200, 600); box(c, 500, 400, 320, 260, 'rgba(120,140,170,0.35)', {line: '#0a0a0a', lw: 6});
    box(c, 960, 860, 360, 180, '#3a2a22', {r: 30, line: '#0a0a0a', lw: 4}); actor(c, 960, 960, 520, m === 'chair' ? POSES.slump() : POSES.read(), ST_MILLS, {face: 'left'});
    if (m === 'home') { box(c, 1500, 820, 180, 120, '#2a1f18'); box(c, 1500, 740, 90, 60, CREAM); mono(c, '1967', 1500, 750, 22, INKT, 1, 'center', true); slipT(c, 'RETIRED · 1967', 960, 150, lt - 0.3); }
    else slipT(c, 'JACK MILLS · DIED 1970', 960, 150, lt - 0.3);
    tIll(c, lt); },
  t_escape: (c, lt, v, d) => { const m = v.mode || 'wall'; night(c, {horizon: 900, moon: m !== 'van'}); c.fillStyle = '#0c0f14'; c.fillRect(0, 900, W, 180); wall(c, 900, {top: 380}); c.fillStyle = '#1a1c22'; c.fillRect(0, 360, W, 30);
    if (m === 'spain') { fill(c, '#141a26'); const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#0e1420'); g.addColorStop(1, '#3a2e3a'); c.fillStyle = g; c.fillRect(0, 0, W, 700); land(c, 700, '#1a1612'); box(c, 960, 520, 900, 360, '#d8ccb4', {line: '#0a0a0a', lw: 4}); c.fillStyle = '#8a3a2a'; c.beginPath(); c.moveTo(480, 340); c.lineTo(960, 220); c.lineTo(1440, 340); c.fill(); for (let i = 0; i < 4; i++) box(c, 640 + i * 210, 500, 110, 130, 'rgba(255,200,110,0.8)', {line: '#0a0a0a', lw: 3}); glow(c, 360, 760, 160, 'rgba(60,110,220,A)', 0.4 + 0.3 * Math.sin(lt * 9)); c.strokeStyle = '#e8c83a'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 790); c.lineTo(W, 760); c.stroke(); slipT(c, 'CHARLIE WILSON · SPAIN · 1990', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'wall') { for (let i = 0; i < 6; i++) box(c, 200 + i * 300, 560, 60, 90, 'rgba(255,200,110,0.2)'); slipT(c, 'PRISON WAS NOT THE END', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const ladder = (x) => { c.strokeStyle = '#8a7a5a'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 40, 900); c.lineTo(x - 30, 360); c.moveTo(x + 40, 900); c.lineTo(x + 30, 360); c.stroke(); for (let y = 880; y > 380; y -= 60) { c.beginPath(); c.moveTo(x - 38, y); c.lineTo(x + 38, y); c.stroke(); } };
    if (m === 'wilson') { ladder(960); const y = lerp(900, 380, clamp01(lt / Math.max(2, d * 0.8))); actor(c, 960, y, 420, POSES.climb(ph2(lt, 3)), ST_GANG2, {face: 'right'}); slipT(c, 'WINSON GREEN · AUGUST 1964', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'biggs') { ladder(760); const y = lerp(900, 360, clamp01(lt / Math.max(1.5, d * 0.6))); actor(c, 760, y, 420, POSES.climb(ph2(lt, 3)), ST_SUIT, {face: 'right'}); slipT(c, 'WANDSWORTH · JULY 1965', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'van') { night(c, {horizon: 760, moon: false}); c.fillStyle = '#20232a'; c.fillRect(0, 760, W, 320); wall(c, 900, {top: 300}); c.fillStyle = '#20232a'; c.fillRect(0, 900, W, 180); c.fillStyle = '#0c0f14'; c.fillRect(760, 300, W - 760, 600); c.fillStyle = '#20232a'; c.fillRect(760, 760, W - 760, 140);
      box(c, 1380, 820, 620, 240, '#2e323a', {r: 10, line: '#0a0a0a', lw: 4}); box(c, 1770, 860, 170, 160, '#2e323a', {r: 14, line: '#0a0a0a', lw: 4}); mono(c, 'REMOVALS', 1380, 830, 40, CREAM, 1, 'center', true); for (const wx of [1200, 1560, 1780]) { c.fillStyle = '#050505'; c.beginPath(); c.arc(wx, 945, 40, 0, 7); c.fill(); }
      const p = easeOut(clamp01(lt / 1.6)); actor(c, lerp(700, 1060, p), lerp(300, 940, Math.min(1, p * 1.6)), 380, p < 0.6 ? POSES.crouch() : POSES.run(ph2(lt, 8)), ST_SUIT, {face: 'right'}); slipT(c, 'A FURNITURE VAN WAITS OUTSIDE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    tIll(c, lt); },
  t_flowers: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#4a5a70'); g.addColorStop(1, '#9aa6b6'); c.fillStyle = g; c.fillRect(0, 0, W, 762); land(c, 760, '#1c1e22'); for (let i = 0; i < 5; i++) box(c, 200 + i * 380, 420, 300, 480, '#2a2e36', {line: '#0a0a0a', lw: 3}); box(c, 960, 180, 700, 80, '#1a1c22'); mono(c, 'WATERLOO', 960, 195, 46, CREAM, 1, 'center', true);
    box(c, 1060, 880, 520, 140, '#3a2a1e', {line: '#0a0a0a', lw: 4}); for (let i = 0; i < 24; i++) { c.fillStyle = ['#d8344a', '#e8c83a', '#e8e2d4', '#c04a8a'][i % 4]; c.beginPath(); c.arc(840 + (i % 12) * 40, 800 - Math.floor(i / 12) * 30 + Math.sin(i) * 6, 14, 0, 7); c.fill(); }
    actor(c, 700, 1000, 520, POSES.wave(lt), ST_FLOW, {face: 'right'}); actor(c, lerp(1900, 1400, easeOut(clamp01(lt / 2))), 1000, 500, POSES.walk(ph2(lt, 4)), ST_SUIT, {face: 'left'}); slipT(c, 'BUSTER EDWARDS · FLOWER STALL', 960, 90, lt - 0.3); tIll(c, lt); },
  t_rio: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#2a3a5a'); g.addColorStop(1, '#d88a5a'); c.fillStyle = g; c.fillRect(0, 0, W, 642); c.fillStyle = '#1a2a3a'; c.fillRect(0, 640, W, 160); c.fillStyle = '#c8a878'; c.fillRect(0, 800, W, 280);
    c.fillStyle = '#121a22'; c.beginPath(); c.moveTo(1300, 640); c.quadraticCurveTo(1480, 260, 1600, 300); c.quadraticCurveTo(1700, 330, 1760, 640); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 20; i++) c.fillRect(((i * 97 + lt * 40) % W), 700 + (i % 4) * 20, 60, 3);
    actor(c, 760, 1020, 560, POSES.wave(lt * 0.6), ST_RIO, {face: 'right'}); for (let i = 0; i < 3; i++) actor(c, 1100 + i * 140, 1020, 480, i === 1 ? POSES.argue(lt) : POSES.stand(), ST_SUIT, {face: 'left'}); slipT(c, 'RONNIE BIGGS · RIO DE JANEIRO', 960, 150, lt - 0.3); tIll(c, lt); },
  t_return: (c, lt, v, d) => { const m = v.mode || 'plane';
    if (m === 'cell' || m === 'cell2') { room(c, '#22252c', '#15171c', 860); box(c, 1200, 420, 300, 240, 'rgba(120,140,170,0.35)', {line: '#0a0a0a', lw: 6}); for (let k = 0; k < 5; k++) { c.fillStyle = '#0a0a0a'; c.fillRect(1070 + k * 64, 300, 12, 240); } actor(c, 760, 1000, 520, m === 'cell' ? POSES.headInHands() : POSES.read(), m === 'cell' ? ST_RIO : ST_SUIT, {face: 'right'}); slipT(c, m === 'cell' ? 'BACK IN PRISON · 2001' : 'BRUCE REYNOLDS · ABOUT TEN YEARS INSIDE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#3a4a66'); g.addColorStop(1, '#a8b2c0'); c.fillStyle = g; c.fillRect(0, 0, W, 802); c.fillStyle = '#2a2e34'; c.fillRect(0, 800, W, 280); for (let x = 0; x < W; x += 200) c.fillRect(x + ((lt * 300) % 200), 930, 100, 8);
    const p = easeOut(clamp01(lt / Math.max(2, d * 0.7))); c.save(); c.translate(lerp(-300, 900, p), lerp(300, 700, p)); c.rotate(0.08 * (1 - p)); c.fillStyle = '#e6e8ec'; c.beginPath(); c.ellipse(0, 0, 360, 50, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-60, 0); c.lineTo(-180, 160); c.lineTo(-100, 160); c.lineTo(60, 0); c.fill(); c.beginPath(); c.moveTo(-300, -10); c.lineTo(-360, -130); c.lineTo(-300, -130); c.lineTo(-240, -10); c.fill(); c.restore();
    slipT(c, 'MAY 2001 · RAF NORTHOLT', 960, 150, lt - 0.3); tIll(c, lt); },
  t_money: (c, lt, v, d) => { const m = v.mode || 'empty';
    if (m === 'wood') { fill(c, '#0e1410'); for (let i = 0; i < 14; i++) { c.fillStyle = '#060806'; c.fillRect(80 + i * 135 + (i % 3) * 20, 0, 40 + (i % 4) * 10, 900); } land(c, 860, '#121a12'); glow(c, 960, 780, 300, 'rgba(255,236,180,A)', 0.3); sack(c, 960, 900, 1.3, '#6a6a4a'); actor(c, 1260, 960, 480, POSES.crouch(), ST_COP, {face: 'left'}); slipT(c, 'A WOOD IN SURREY · AUGUST 1963', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'box') { night(c, {horizon: 860, moon: false}); land(c, 860, '#15171c'); box(c, 960, 560, 260, 620, '#9a1c18', {r: 20, line: '#0a0a0a', lw: 5}); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) box(c, 890 + k * 70, 360 + r * 80, 56, 66, 'rgba(255,220,150,0.55)'); mono(c, 'TELEPHONE', 960, 290, 30, CREAM, 1, 'center', true); sack(c, 960, 840, 0.9); slipT(c, 'LEFT IN A TELEPHONE BOX · DECEMBER 1963', 960, 150, lt - 0.3); tIll(c, lt); return; }
    room(c, '#1a1c22', '#101114', 860); lampLight(c, 960, 160, 700); tableT(c, 960, 780, 900); const n = Math.max(0, 12 - Math.floor(lt * 4)); for (let i = 0; i < n; i++) notes(c, 640 + (i % 6) * 130, 760 - Math.floor(i / 6) * 40, 0.8); stamp(c, 'NEVER RECOVERED', 960, 520, lt - 1.4, {size: 100, rot: -7}); slipT(c, 'MOST OF THE MONEY', 960, 150, lt - 0.3); tIll(c, lt); },
  t_cash: (c, lt, v, d) => { const m = v.mode || 'pile'; room(c, '#1e1a18', '#121010', 860); lampLight(c, 960, 160, 800); tableT(c, 960, 800, 1200, '#2e241c');
    if (m === 'bundle') { for (let i = 0; i < 6; i++) { const y = lerp(-200, 740 - i * 30, easeOut(clamp01((lt - i * 0.2) / 0.5))); notes(c, 960 + (i % 2) * 40 - 20, y, 1.3, (i % 3 - 1) * 0.06); } slipT(c, 'USED BANKNOTES', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'share') { const piles = 16; for (let i = 0; i < piles; i++) { const a = clamp01((lt - i * 0.12) / 0.25); c.save(); c.globalAlpha *= a; notes(c, 420 + (i % 8) * 155, 760 - Math.floor(i / 8) * 90, 0.9); c.restore(); } slipT(c, 'ABOUT £150,000 A FULL SHARE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const n = Math.min(40, Math.floor(lt * 14)); for (let i = 0; i < n; i++) notes(c, 560 + ((i * 97) % 800), 770 - Math.floor(i / 8) * 26, 0.9, ((i * 13) % 7 - 3) * 0.05); slipT(c, 'TENS OF MILLIONS IN TODAY\'S MONEY', 960, 150, lt - 0.3); tIll(c, lt); },
  t_papers: (c, lt, v, d) => { const m = v.mode || 'front'; room(c, '#1c1e24', '#121317', 880); lampLight(c, 960, 140, 800);
    const heads = {front: [['TRAIN ROBBED', 'CRIME OF THE CENTURY'], ['£2.6 MILLION GONE', 'MAIL TRAIN RAID'], ['DRIVER HURT', 'GANG ESCAPES']], sentences: [['30 YEARS', 'TRAIN ROBBERS SENTENCED'], ['307 YEARS IN ALL', 'AYLESBURY'], ['SEVEN GET 30', 'JUDGE: "VAST GREED"']], reward: [['£10,000 REWARD', 'POSTMASTER GENERAL'], ['HUNT FOR GANG', 'SCOTLAND YARD'], ['THE FARM?', 'POLICE SEARCH']]}[m];
    heads.forEach(([h1, h2], i) => { const a = clamp01((lt - i * 0.45) / 0.35); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(500 + i * 460, 560 + (i % 2) * 30); c.rotate((i - 1) * 0.05); box(c, 0, 0, 420, 560, '#e6e0d0', {line: '#1a1a1a', lw: 2}); mono(c, 'THE DAILY', 0, -230, 24, INKT, 1, 'center', true); text(c, h1, 0, -150, {size: 48, color: INKT}); mono(c, h2, 0, -90, 22, '#5a2a22', 1, 'center', true); c.fillStyle = 'rgba(20,20,20,0.35)'; for (let k = 0; k < 9; k++) c.fillRect(-170, -40 + k * 34, 340 * (0.6 + ((k * 7) % 4) / 10), 8); c.restore(); });
    slipT(c, 'AUGUST 1963', 960, 120, lt - 0.3); tIll(c, lt); },
  t_police: (c, lt, v, d) => { const m = v.mode || 'radio';
    if (m === 'radio') { room(c, '#1a1e26', '#101218', 860); lampLight(c, 960, 160, 700); tableT(c, 960, 760, 900); box(c, 760, 680, 300, 150, '#2a2e36', {r: 10, line: '#5a6270', lw: 3}); for (let i = 0; i < 3; i++) { c.fillStyle = '#c9b86a'; c.beginPath(); c.arc(670 + i * 80, 690, 18, 0, 7); c.fill(); }
      for (let i = 0; i < 4; i++) { const r = ((lt * 160 + i * 60) % 240); c.strokeStyle = `rgba(232,180,90,${1 - r / 240})`; c.lineWidth = 4; c.beginPath(); c.arc(760, 600, r, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); } actor(c, 1260, 1000, 560, POSES.phone(), ST_COP, {face: 'left'}); slipT(c, '"THEY\'VE STOLEN THE TRAIN!"', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    const dawn = m === 'scene'; const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#1a2234'); g.addColorStop(1, dawn ? '#8a7a7a' : '#3a4a62'); c.fillStyle = g; c.fillRect(0, 0, W, 762); land(c, 760); hedges(c, 760);
    if (m === 'scene') { rails(c, 840); loco(c, 700, 840, 0.6, {lights: false}); coach(c, 700 + 0.6 * 420, 840, 0.6); for (let i = 0; i < 3; i++) actor(c, 1300 + i * 150, 1000, 420, [POSES.point(), POSES.read(), POSES.walk(ph2(lt, 3))][i], ST_COP, {face: 'left'}); slipT(c, 'BRIDEGO BRIDGE · BY 5 AM', 960, 150, lt - 0.3); tIll(c, lt); return; }
    box(c, 960, 900, 1920, 120, '#20232a'); box(c, 700, 860, 420, 120, '#0c0e12', {r: 24}); glow(c, 700, 780, 90, 'rgba(60,110,220,A)', 0.5 + 0.4 * Math.sin(lt * 10)); actor(c, 1100, 1000, 480, POSES.wave(lt), ST_COP, {face: 'left'}); landrover(c, 1600, 960, 0.7, {face: -1, lights: true}); slipT(c, 'ROADBLOCKS ACROSS THE COUNTRY', 960, 150, lt - 0.3); tIll(c, lt); },
  t_phone: (c, lt, v, d) => { const m = v.mode || 'walk'; night(c); land(c, 860); hedges(c, 860); rails(c, 930); loco(c, 260, 930, 0.6, {lights: true});
    box(c, 1300, 760, 110, 200, '#20242c', {line: '#4a5466', lw: 3}); box(c, 1300, 720, 60, 40, '#0a0a0a');
    if (m === 'walk') { actor(c, lerp(700, 1180, clamp01(lt / Math.max(2, d))), 930, 420, POSES.walk(ph2(lt, 4)), ST_WHIT, {face: 'right'}); slipT(c, 'DAVID WHITBY GOES TO THE PHONE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    if (m === 'dead') { actor(c, 1220, 930, 420, POSES.phone(), ST_WHIT, {face: 'right'}); slipT(c, 'THE LINE IS DEAD', 960, 150, lt - 0.3, {red: true}); tIll(c, lt); return; }
    actor(c, 1220, 930, 420, POSES.lookBack(), ST_WHIT, {face: 'left'}); const x = lerp(1700, 1380, easeOut(clamp01(lt / 0.8))); actor(c, x, 930, 440, POSES.reach(1), ST_GANG, {face: 'left'}); actor(c, lerp(500, 1000, easeOut(clamp01(lt / 1))), 930, 440, POSES.run(ph2(lt, 8)), ST_GANG2, {face: 'right'}); slipT(c, 'MEN OUT OF THE DARK', 960, 150, lt - 0.3); tIll(c, lt); },
  t_chain: (c, lt, v, d) => { const fast = v.mode === 'fast'; night(c, {horizon: 600}); c.fillStyle = '#10141c'; c.beginPath(); c.moveTo(0, 600); c.lineTo(900, 600); c.lineTo(1500, 1000); c.lineTo(0, 1000); c.fill(); rails(c, 600, {x0: 0, x1: 900}); coach(c, 420, 600, 0.6, {money: true, label: 'H.V.P.'});
    c.fillStyle = '#0c1016'; c.fillRect(0, 1000, W, 80); lorry(c, 1620, 1020, 0.9); const pts = [[760, 640], [930, 720], [1090, 800], [1250, 880], [1400, 960]];
    pts.forEach(([x, y], i) => actor(c, x, y + 60, 360, POSES.carry(), i % 2 ? ST_GANG : ST_GANG2, {face: 'right'}));
    const sp = fast ? 2.4 : 1.2; for (let k = 0; k < 6; k++) { const p = ((lt * sp + k / 6) % 1); const seg = p * 4; const i = Math.floor(seg), f = seg - i; const a = pts[i], b = pts[Math.min(4, i + 1)]; sack(c, lerp(a[0], b[0], f) + 30, lerp(a[1], b[1], f) - 10, 0.55); }
    const cnt = Math.min(120, Math.floor(lt * (fast ? 30 : 8))); mono(c, String(cnt).padStart(3, '0') + ' / 120', 1620, 760, 44, AMBER, clamp01(lt / 0.4), 'center', true); slipT(c, 'A HUMAN CHAIN TO THE LORRY', 960, 150, lt - 0.3); tIll(c, lt); },
  t_lorry: (c, lt, v, d) => { const m = v.mode || 'arrive'; night(c, {horizon: 700}); land(c, 700, '#1a2130'); hedges(c, 700); c.fillStyle = '#2a3040'; c.fillRect(0, 800, W, 110);
    if (m === 'arrive') { const x = lerp(-400, 900, easeOut(clamp01(lt / Math.max(2, d)))); landrover(c, x + 700, 880, 0.8, {lights: true}); landrover(c, x + 250, 880, 0.8, {lights: true}); lorry(c, x - 250, 890, 0.85, {lights: true}); slipT(c, '7 AUGUST · LATE', 960, 150, lt - 0.3); tIll(c, lt); return; }
    const x = lerp(700, 2600, easeIn(clamp01(lt / Math.max(2, d)))); lorry(c, x, 890, 0.85, {lights: true}); landrover(c, x - 520, 880, 0.8, {lights: true}); landrover(c, x - 900, 880, 0.8, {lights: true}); slipT(c, 'GONE · ABOUT 3.30 AM', 960, 150, lt - 0.3); tIll(c, lt); },
  t_fame: (c, lt, v, d) => { room(c, '#22202a', '#141218', 880); lampLight(c, 960, 140, 800); c.fillStyle = '#2a1f18'; for (let r = 0; r < 3; r++) c.fillRect(300, 380 + r * 180, 1320, 20);
    const items = ['THE ROBBERS', 'BOOK', 'FILM', 'INTERVIEW', 'MEMOIR', 'TV', 'BOOK', 'FILM', 'POSTER']; items.forEach((s, i) => { const a = clamp01((lt - i * 0.15) / 0.3); c.save(); c.globalAlpha *= a; const x = 380 + (i % 9) * 140, r = 0; box(c, x, 300, 110, 150, ['#7a2a22', '#2a4a6a', '#6a5a2a'][i % 3], {line: '#0a0a0a', lw: 2}); mono(c, s, x, 305, 16, CREAM, 1, 'center', true); c.restore(); });
    actor(c, 960, 1020, 520, POSES.read(), ST_SUIT, {face: 'right'}); slipT(c, 'CELEBRITY', 960, 120, lt - 0.3); tIll(c, lt); },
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
  c.fillText(`THE FILEROOM · THE GREAT TRAIN ROBBERY · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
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
