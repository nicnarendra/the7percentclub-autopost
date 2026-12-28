// The Boring Rich Club long video: Costco's $1.50 hot dog (Dec 2026). Case scenes use the c_ prefix.
// node fast/costco.mjs <timings.json> <out.mp4> [--short] [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import {actor, POSES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('sketch'); // a money story drawn in pencil and wash (last 3 long episodes: classic, painted, cutout)
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#e8c45a', PAPER = '#efe9dc', INK = '#24211c', BLUE = '#3f6a94';
const IM = {}; { const dir = R + 'fast/assets/costco/'; for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (/\.(jpg|png)$/.test(f)) IM[f.slice(0, -4)] = await img(dir + f); }
const finish = await makeFinish(R + 'public/sfx', {grain: 0.07, vignette: 0.42});

// ---------- shared helpers and cards (same as the other case files) ----------
const big = (c, s, x, y, size, color = TXT, alpha = 1, track = 4) => text(c, s, x, y, {size, color, alpha, track});
const mono = (c, s, x, y, size, color = TXT, alpha = 1, align = 'center', bold = false) =>
  text(c, s, x, y, {font: bold ? 'Courier Prime Bold' : 'Courier Prime', weight: 400, size, color, alpha, align, track: 1});
function bg(c) {
  const g = c.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#2a2722'); g.addColorStop(1, '#100f0d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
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
    paper(c); cHatchFrame(c); let [a, dy] = rise(lt, 0.2); mono(c, 'BORING MONEY MOVES THAT QUIETLY MAKE YOU RICH', W / 2, 330 + dy, 36, RED, a, 'center', true);
    [a, dy] = rise(lt, 0.5); big(c, 'THE BORING RICH CLUB', W / 2, 520 + dy, 140, INK, a, 8);
    [a, dy] = rise(lt, 1.0); c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.beginPath(); c.roundRect(W / 2 - 230, 620 + dy, 460, 110, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore(); big(c, 'SUBSCRIBE', W / 2, 700 + dy, 70, '#fff', a, 6);
    hotdog(c, 520, 880, 0.9, -0.08, clamp01(lt - 1.2)); cup(c, 1400, 900, 0.8, 'SODA', clamp01(lt - 1.4));
    mono(c, 'WOULD YOU PAY $65 FOR THE HOT DOG ALONE? TELL ME IN THE COMMENTS.', W / 2, 1000, 30, INK, clamp01(lt - 1.6), 'center', true);
  },
};
const FILL = 'COSTCO WAREHOUSE MEMBERSHIP FOOD COURT HOT DOG SODA COMBO PRICE INVESTORS QUARTERLY REPORT MARGIN KIRKLAND SIGNATURE ROTISSERIE CHICKEN SHAREHOLDERS RENEWAL RATE FISCAL NET SALES EXECUTIVE GOLD STAR'.split(' ');
const MATCH_CUTS = (() => { const ts = [0]; let d = 0.27; while (ts[ts.length - 1] < 2.7) { ts.push(ts[ts.length - 1] + d); d = Math.max(0.067, d * 0.85); } return ts; })();
const matchIdx = (lt) => { let k = 0; while (k + 1 < MATCH_CUTS.length && MATCH_CUTS[k + 1] <= lt) k++; return k; };
// ---------- Costco hot dog scenes (c_ prefix; sketch look: pencil ink over a pale wash on cream paper). Built new for this story. ----------
// Shorts show the centre 1440 px of the frame, so every subject sits between x 300 and 1620.
const CRM = '#f2ecdf', WASH = '#e6dcc8', KRED = '#c8473a', KBLU = '#3f6a94', MUS = '#e3b23c', LEAF = '#6f9a5b', BUN = '#e2b27a', SAUS = '#b5533c', SKY = '#c9dbe6', GREY = '#9a958b', PLUMC = '#7a5a86', ORNG = '#e08a3c';
const ST_JIM = {skin: '#e3b897', hair: '#e8e4dc', shirt: '#eef0f2', pants: '#4a4f58', shoe: '#1d1b18', jacket: '#2f4a6b', tie: '#2f4a6b'};
const ST_CRAIG = {skin: '#dcae8a', hair: '#7f776c', shirt: '#f3f1ec', pants: '#2b2f36', shoe: '#141414', jacket: '#33373f', tie: '#c8473a'};
const ST_RON = {skin: '#d8a985', hair: '#5a4a3a', shirt: '#9cc0dd', pants: '#3a3f48', shoe: '#1a1a1a'};
const ST_GARY = {skin: '#e0b494', hair: '#3a2e24', shirt: '#f1ece0', pants: '#3c3f44', shoe: '#141414', jacket: '#5b6470', tie: '#3f6a94'};
const ST_GAL = {skin: '#dcb08d', hair: '#bdb6aa', shirt: '#f1ece0', pants: '#40423f', shoe: '#141414', jacket: '#6b5a48', tie: '#7a2a24'};
const ST_SHOP = {skin: '#c98f68', hair: '#2a1d14', shirt: '#c8473a', pants: '#3f5a7a', shoe: '#1d1b18'};
const ST_SHOP2 = {skin: '#e0b391', hair: '#8a5a2a', shirt: '#6f9a5b', pants: '#4a4038', shoe: '#1d1b18'};
const ST_SHOP3 = {skin: '#a8714c', hair: '#141210', shirt: '#e3b23c', pants: '#2e3a4a', shoe: '#1d1b18'};
const ST_WORK = {skin: '#d3a077', hair: '#2a1d14', shirt: '#f6f4ef', pants: '#f0ede6', shoe: '#2a2a2a', cap: '#c8473a'};
const ST_REP = {skin: '#d9ab86', hair: '#4a3626', shirt: '#e9e2d2', pants: '#5a4a3a', shoe: '#1d1b18', jacket: '#8a7a5a', tie: '#3f6a94', hat: '#5a4a3a'};
const ST_MID = {skin: '#d6a985', hair: '#1b130d', shirt: '#d8d2c2', pants: '#2b2b2b', shoe: '#111', jacket: '#4a4a4a', tie: '#e3b23c', hat: '#2b2b2b'};
const fc = (c, r, h, kind, f = 1) => { const [x, y] = r.head, k = h * 0.075; c.save(); c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 4;
  if (kind === 'glasses') { c.beginPath(); c.arc(x + k * 0.45 * f, y - k * 0.05, k * 0.3, 0, 7); c.moveTo(x + k * 0.15 * f, y - k * 0.05); c.lineTo(x - k * 0.6 * f, y - k * 0.12); c.stroke(); }
  if (kind === 'smile') { c.beginPath(); c.arc(x + k * 0.4 * f, y + k * 0.25, k * 0.3, 0.2, 2.6); c.stroke(); }
  if (kind === 'beard') { c.fillStyle = '#5a4a3a'; c.beginPath(); c.arc(x + k * 0.1 * f, y + k * 0.3, k * 0.8, 0.2, Math.PI - 0.2); c.fill(); }
  if (kind === 'brow') { c.beginPath(); c.moveTo(x + k * 0.2 * f, y - k * 0.45); c.lineTo(x + k * 0.8 * f, y - k * 0.3); c.stroke(); }
  c.beginPath(); c.arc(x + k * 0.55 * f, y - k * 0.08, k * 0.1, 0, 7); c.fill(); c.restore(); };
const who = (st, kind) => (c, x, y, h, p, o = {}) => { const r = actor(c, x, y, h, p, st, o); fc(c, r, h, kind, o.face === 'left' ? -1 : 1); return r; };
const JIM = who(ST_JIM, 'glasses'), CRAIG = who(ST_CRAIG, 'brow'), RON = who(ST_RON, 'smile'), GARY = who(ST_GARY, 'glasses'), GAL = who(ST_GAL, 'brow');
const SHOP = who(ST_SHOP, 'smile'), SHOP2 = who(ST_SHOP2, 'smile'), SHOP3 = who(ST_SHOP3, 'smile'), WORK = who(ST_WORK, 'smile'), REP = who(ST_REP, 'beard'), MID = who(ST_MID, 'brow');
const sr = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
// sketchy ink: fill once, then two slightly offset pencil strokes
function sk(c, build, fill, lw = 4, ink = INK) { c.save(); c.beginPath(); build(); if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.translate(1.6, -1.1); c.globalAlpha *= 0.45; c.lineWidth = lw * 0.6; c.beginPath(); build(); c.stroke(); c.restore(); }
const sb = (c, x, y, w, h, fill, r = 8, lw = 4) => sk(c, () => c.roundRect(x, y, w, h, r), fill, lw);
const sc = (c, x, y, r, fill, lw = 4) => sk(c, () => c.arc(x, y, r, 0, Math.PI * 2), fill, lw);
const sp = (c, pts, fill, lw = 4) => sk(c, () => { pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); }, fill, lw);
const sl = (c, pts, lw = 4, col = INK) => { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); c.restore(); };
function hatch(c, x, y, w, h, gap = 16, a = 0.22, ang = 1) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = `rgba(36,33,28,${a})`; c.lineWidth = 2; c.beginPath(); for (let k = -h; k < w + h; k += gap) { c.moveTo(x + k, y); c.lineTo(x + k - h * ang, y + h); } c.stroke(); c.restore(); }
function paper(c, tone = CRM) { c.fillStyle = tone; c.fillRect(0, 0, W, H); c.save(); c.strokeStyle = 'rgba(36,33,28,0.05)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = sr(i) * H; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + (sr(i + 7) - 0.5) * 30); c.stroke(); } c.restore(); }
function cHatchFrame(c) { hatch(c, 0, 0, 90, H, 14, 0.16); hatch(c, W - 90, 0, 90, H, 14, 0.16); }
function room(c, wall = SKY, floor = WASH, fy = 900) { paper(c); c.fillStyle = wall; c.globalAlpha = 0.55; c.fillRect(0, 0, W, fy); c.globalAlpha = 1; c.fillStyle = floor; c.fillRect(0, fy, W, H - fy); hatch(c, 0, fy, W, H - fy, 22, 0.15, -0.6); sl(c, [[0, fy], [W, fy + 4]], 5); cHatchFrame(c); }
function cIll(c, lt) { if (!SHORT) return mono(c, 'ILLUSTRATION', W - 70, H - 36, 24, 'rgba(36,33,28,0.7)', clamp01(lt / 0.4), 'right', true); mono(c, 'ILLUSTRATION', 1600, 60, 24, 'rgba(36,33,28,0.7)', clamp01(lt / 0.4), 'right', true); }
function note(c, s, x, y, lt, {size = 44, col = '#fff7d6', rot = -0.03, ink = INK, t0 = 0} = {}) { const a = easeOut(clamp01((lt - t0) / 0.3)); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y + 30 * (1 - a)); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; c.letterSpacing = '2px'; const w = c.measureText(s).width + size * 0.9; sb(c, -w / 2, -size * 0.8, w, size * 1.5, col, 6, 4); c.fillStyle = ink; c.textAlign = 'center'; c.fillText(s, 0, size * 0.32); c.restore(); }
function bubble(c, s, x, y, lt, {size = 46, w = 640, tail = [-120, 120], t0 = 0.2, font = 'EB Garamond', type = true} = {}) { const a = easeOut(clamp01((lt - t0) / 0.3)); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(lerp(0.7, 1, a), lerp(0.7, 1, a));
  c.font = `700 ${size}px "${font}"`; const words = s.split(' '); const lines = []; let cur = ''; for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > w - 60 && cur) { lines.push(cur); cur = wd; } else cur = t; } lines.push(cur);
  const h = lines.length * size * 1.25 + 50; sk(c, () => { c.roundRect(-w / 2, -h / 2, w, h, 40); c.moveTo(tail[0] * 0.3 - 30, h / 2 - 2); c.lineTo(tail[0], tail[1]); c.lineTo(tail[0] * 0.3 + 30, h / 2 - 2); }, '#fffdf6', 5);
  c.fillStyle = '#fffdf6'; c.fillRect(tail[0] * 0.3 - 26, h / 2 - 10, 52, 14); const n = type ? Math.floor((lt - t0) * 38) : 1e9; let left = n; c.fillStyle = INK; c.textAlign = 'center';
  lines.forEach((l, i) => { const shown = l.slice(0, Math.max(0, left)); left -= l.length + 1; c.fillText(shown, 0, -h / 2 + 25 + size * 1.0 + i * size * 1.25); }); c.restore(); }
function arrow(c, x1, y1, x2, y2, p = 1, col = KRED, lw = 9) { if (p <= 0) return; const x = lerp(x1, x2, p), y = lerp(y1, y2, p); sl(c, [[x1, y1], [x, y]], lw, col); const a = Math.atan2(y - y1, x - x1); c.save(); c.fillStyle = col; c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(14, 0); c.lineTo(-24, -20); c.lineTo(-24, 20); c.fill(); c.restore(); }
function tagP(c, s, x, y, s1 = 1, rot = 0, col = '#fffdf6', ink = INK) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s1, s1); c.font = '700 64px "Oswald"'; const w = Math.max(180, c.measureText(s).width + 80); sp(c, [[-w / 2, -50], [w / 2 - 30, -50], [w / 2 + 20, 0], [w / 2 - 30, 50], [-w / 2, 50]], col, 5); sc(c, w / 2 - 30, 0, 10, CRM, 3); c.fillStyle = ink; c.textAlign = 'center'; c.fillText(s, -14, 24); c.restore(); }
// ---- objects
function hotdog(c, x, y, s = 1, rot = 0, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  sk(c, () => c.ellipse(0, 22, 250, 58, 0, 0, Math.PI * 2), BUN, 5); sk(c, () => c.roundRect(-290, -34, 580, 66, 33), SAUS, 5); sk(c, () => c.ellipse(0, -18, 238, 40, 0, Math.PI, Math.PI * 2), '#e9c48e', 5);
  c.strokeStyle = MUS; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -230 + i * 38; i ? c.lineTo(xx, i % 2 ? -10 : 10) : c.moveTo(xx, 0); } c.stroke(); hatch(c, -250, 30, 500, 40, 18, 0.18); c.restore(); }
function cup(c, x, y, s = 1, label = 'SODA', a = 1, col = KRED, fill = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  sp(c, [[-110, -260], [110, -260], [86, 60], [-86, 60]], '#fffdf6', 5); c.save(); c.beginPath(); c.moveTo(-110, -260); c.lineTo(110, -260); c.lineTo(86, 60); c.lineTo(-86, 60); c.clip(); c.fillStyle = col; c.fillRect(-120, -150, 240, 90); c.globalAlpha *= 0.25; c.fillStyle = '#5a2e1a'; c.fillRect(-120, -260 + 320 * (1 - fill), 240, 320 * fill); c.restore();
  sb(c, -124, -290, 248, 36, '#fffdf6', 10, 5); sl(c, [[30, -290], [70, -420]], 14, KBLU); c.font = '700 46px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(label, 0, -88); c.restore(); }
function tray(c, x, y, s = 1, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); sp(c, [[-460, 0], [460, 0], [420, 70], [-420, 70]], KRED, 5); hotdog(c, -130, -40, 0.62); cup(c, 290, -10, 0.7); c.restore(); }
function cartW(c, x, y, s = 1, items = 0, lt = 0) { c.save(); c.translate(x, y); c.scale(s, s); const stuff = [[-150, -250, 110, 90, KBLU], [-30, -270, 130, 110, MUS], [100, -240, 100, 80, LEAF], [-110, -340, 170, 90, ORNG], [40, -350, 120, 100, PLUMC], [-60, -430, 140, 80, KRED], [90, -440, 90, 80, SKY]];
  for (let i = 0; i < Math.min(items, stuff.length); i++) { const [a, b, w, h, col] = stuff[i]; const dp = easeOut(clamp01((items - i) * 1.0)); sb(c, a, b - 60 * (1 - dp), w, h, col, 6, 4); }
  sp(c, [[-230, -300], [210, -300], [170, -90], [-190, -90]], null, 6); for (let k = 0; k < 7; k++) sl(c, [[-205 + k * 60, -300], [-175 + k * 52, -90]], 3); for (let k = 0; k < 3; k++) sl(c, [[-222 + k * 6, -230 + k * 70], [200 - k * 12, -230 + k * 70]], 3);
  sl(c, [[-230, -300], [-300, -380], [-350, -380]], 8); sl(c, [[-190, -90], [-180, -20], [170, -20], [170, -90]], 6); for (const wx of [-160, 140]) { sc(c, wx, 0, 24, '#555'); c.save(); c.translate(wx, 0); c.rotate(lt * 6); sl(c, [[-14, 0], [14, 0]], 4, '#ddd'); c.restore(); } c.restore(); }
function card(c, x, y, s = 1, head = 'MEMBER', sub = '', col = KBLU, rot = 0, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); sb(c, -230, -140, 460, 280, col, 24, 5); sb(c, -190, -50, 120, 140, '#e9e2d2', 10, 3); c.fillStyle = '#fff'; c.font = '700 54px "Oswald"'; c.textAlign = 'left'; c.fillText(head, -190, -72); c.font = '700 40px "Oswald"'; c.fillText(sub, -40, 60); sl(c, [[-40, 0], [180, 0]], 6, 'rgba(255,255,255,0.7)'); sl(c, [[-40, 22], [140, 22]], 6, 'rgba(255,255,255,0.5)'); c.restore(); }
function coin(c, x, y, r = 40, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; sc(c, x, y, r, MUS, 4); c.fillStyle = INK; c.font = `700 ${r * 1.1}px "Oswald"`; c.textAlign = 'center'; c.fillText('$', x, y + r * 0.38); c.restore(); }
function tv(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); sb(c, -170, -230, 340, 210, '#2c3440', 10, 5); c.fillStyle = 'rgba(160,200,230,0.5)'; c.fillRect(-150, -212, 300, 174); sl(c, [[-60, -20], [-90, 30]], 6); sl(c, [[60, -20], [90, 30]], 6); tagP(c, '$499', 120, -260, 0.45, 0.15); c.restore(); }
function patio(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); sp(c, [[-200, -300], [200, -300], [0, -400]], LEAF, 5); sl(c, [[0, -300], [0, 0]], 8); sb(c, -150, -120, 300, 24, '#c9a06a', 6, 4); sl(c, [[-130, -96], [-130, 0]], 6); sl(c, [[130, -96], [130, 0]], 6); tagP(c, '$899', 160, -200, 0.45, -0.1); c.restore(); }
function towels(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let r = 0; r < 5; r++) for (let k = 0; k < 5 - r; k++) { const xx = -200 + k * 90 + r * 45, yy = -60 - r * 110; sb(c, xx - 40, yy - 50, 80, 100, '#fbf8f0', 10, 3); sc(c, xx, yy, 14, '#d9d2c2', 2); } tagP(c, '$24', 220, -520, 0.45, 0.1); c.restore(); }
function chickenTub(c, x, y, s = 1, a = 1, glow = 0) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); if (glow > 0) { const g = c.createRadialGradient(0, -60, 20, 0, -60, 340); g.addColorStop(0, `rgba(255,220,120,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(-360, -420, 720, 720); }
  sb(c, -210, -20, 420, 60, '#2b2b2b', 10, 4); sk(c, () => { c.ellipse(0, -60, 150, 100, 0, 0, Math.PI * 2); }, '#c98a44', 5); sk(c, () => { c.ellipse(-120, -40, 50, 34, -0.4, 0, Math.PI * 2); c.moveTo(170, -40); c.ellipse(120, -40, 50, 34, 0.4, 0, Math.PI * 2); }, '#b57638', 4); hatch(c, -130, -100, 260, 80, 16, 0.15);
  sk(c, () => c.ellipse(0, -80, 210, 170, 0, Math.PI, Math.PI * 2), null, 4); c.save(); c.globalAlpha *= 0.25; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-80, -170, 40, 70, -0.5, 0, 7); c.fill(); c.restore(); c.restore(); }
function warehouse(c, x, y, s = 1, sign = 'WAREHOUSE', col = KRED) { c.save(); c.translate(x, y); c.scale(s, s); sp(c, [[-560, 0], [-560, -360], [0, -430], [560, -360], [560, 0]], '#d9d2c2', 6); hatch(c, -560, -360, 1120, 360, 40, 0.1, 0);
  sb(c, -330, -330, 660, 110, col, 8, 5); c.fillStyle = '#fff'; c.font = '700 74px "Oswald"'; c.textAlign = 'center'; c.letterSpacing = '6px'; c.fillText(sign, 0, -248); sb(c, -150, -180, 300, 180, '#4a4f58', 6, 5); sl(c, [[0, -180], [0, 0]], 4, '#ddd'); c.restore(); }
function desk(c, x, y, w = 600) { sb(c, x - w / 2, y - 260, w, 40, '#a8794a', 6, 5); sb(c, x - w / 2 + 20, y - 220, 120, 220, '#8f6640', 6, 4); sl(c, [[x + w / 2 - 40, y - 220], [x + w / 2 - 40, y]], 8); }
function phoneR(c, x, y, s = 1, ring = 0) { c.save(); c.translate(x + Math.sin(ring * 40) * 6 * (ring > 0), y); c.scale(s, s); sb(c, -80, -40, 160, 70, '#2b2b2b', 14, 4); sb(c, -90, -80, 180, 40, '#2b2b2b', 18, 4); if (ring > 0) for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= 0.7; c.strokeStyle = KRED; c.lineWidth = 5; c.beginPath(); c.arc(0, -40, 120 + i * 30 + ((ring * 2) % 1) * 20, -2.4, -0.7); c.stroke(); c.restore(); } c.restore(); }
function truck(c, x, y, s = 1, label = 'GOODS', col = '#fbf8f0') { c.save(); c.translate(x, y); c.scale(s, s); sb(c, -300, -260, 420, 220, col, 8, 5); c.fillStyle = INK; c.font = '700 54px "Oswald"'; c.textAlign = 'center'; c.fillText(label, -90, -130); sp(c, [[120, -200], [240, -200], [300, -120], [300, -40], [120, -40]], KBLU, 5); c.fillStyle = SKY; c.fillRect(150, -186, 80, 60); for (const wx of [-200, 40, 220]) sc(c, wx, -30, 36, '#333'); c.restore(); }
function plantB(c, x, y, s = 1, sign = 'PLANT') { c.save(); c.translate(x, y); c.scale(s, s); sb(c, -500, -320, 1000, 320, '#e9e2d2', 6, 5); sp(c, [[-500, -320], [-380, -420], [-260, -320], [-140, -420], [-20, -320], [100, -420], [220, -320]], '#d9d2c2', 5); sb(c, 300, -560, 70, 240, '#bdb6aa', 6, 4);
  for (let i = 0; i < 5; i++) sb(c, -440 + i * 170, -220, 110, 80, SKY, 6, 3); sb(c, -380, -100, 260, 30, KRED, 4, 3); c.fillStyle = INK; c.font = '700 50px "Oswald"'; c.textAlign = 'center'; c.fillText(sign, 250, -110); c.restore(); }
function smoke(c, x, y, lt) { for (let i = 0; i < 4; i++) { const p = ((lt * 0.4 + i / 4) % 1); c.save(); c.globalAlpha *= 0.4 * (1 - p); sc(c, x + p * 120, y - p * 260, 30 + p * 60, '#e6e1d6', 3); c.restore(); } }
function sign(c, s, x, y, w, h = 120, col = KRED, size = 64, fg = '#fff') { sb(c, x - w / 2, y - h / 2, w, h, col, 10, 5); c.fillStyle = fg; c.font = `700 ${size}px "Oswald"`; c.textAlign = 'center'; c.letterSpacing = '3px'; c.fillText(s, x, y + size * 0.36); }
function counterTop(c, y = 760) { sb(c, -20, y, W + 40, 90, '#d9d2c2', 0, 5); sb(c, -20, y + 90, W + 40, H - y, '#bfb6a4', 0, 5); hatch(c, 0, y + 90, W, H - y, 26, 0.14); }
function bars(c, vals, x0, y0, bw, gap, maxV, maxH, lt, cols, labels, fmtv) { vals.forEach((v, i) => { const p = easeOut(clamp01((lt - 0.3 - i * 0.35) / 0.8)); const h = maxH * v / maxV * p; const x = x0 + i * (bw + gap); sb(c, x, y0 - h, bw, h, cols[i % cols.length], 6, 5); c.fillStyle = INK; c.textAlign = 'center'; c.font = '700 56px "Oswald"'; c.fillText(labels[i], x + bw / 2, y0 + 70); if (p > 0.6) c.fillText(fmtv(v), x + bw / 2, y0 - h - 30); }); sl(c, [[x0 - 40, y0], [x0 + vals.length * (bw + gap), y0]], 6); }
function person3(c, x, y, h, lt, n = 0) { const L = [SHOP, SHOP2, SHOP3][n % 3]; return L(c, x, y, h, POSES.walk(lt * 6 + n), {face: n % 2 ? 'left' : 'right'}); }
Object.assign(S, {
  c_office: (c, lt, v, d) => { room(c, '#d7e3ea', '#cdbb9a', 900); const m = v.mode || 'intro';
    sb(c, 1260, 150, 380, 300, '#eef5f8', 6, 5); sl(c, [[1450, 150], [1450, 450]], 4); sl(c, [[1260, 300], [1640, 300]], 4); sb(c, 300, 180, 200, 150, '#fffdf6', 4, 4); hotdog(c, 400, 255, 0.28);
    desk(c, 1220, 900, 640); if (m !== 'figure2') hotdog(c, 1110, 620, 0.32, -0.05);
    if (m === 'threat') { JIM(c, 1330, 900, 600, POSES.point(), {face: 'left'}); CRAIG(c, 640, 900, 620, POSES.slump()); bubble(c, '"If you raise the effing hot dog, I will kill you."', 900, 230, lt, {size: 54, w: 900, tail: [260, 230]}); }
    else if (m === 'intro') { JIM(c, 1330, 900, 600, POSES.wave(lt), {face: 'left'}); note(c, 'JIM SINEGAL · CO-FOUNDER', 1330, 200, lt, {t0: 0.4}); }
    else if (m === 'enter') { const p = easeOut(clamp01(lt / 1.6)); JIM(c, 1330, 900, 600, POSES.sitWork(lt * 2), {face: 'left'}); CRAIG(c, lerp(-100, 640, p), 900, 620, p < 1 ? POSES.walk(lt * 7) : POSES.carry(), {tool: 'paper'}); note(c, 'CRAIG JELINEK · CEO', 640, 200, lt, {t0: 1.2, col: '#ffe9e3'}); }
    else if (m === 'warn') { JIM(c, 1330, 900, 600, POSES.sitWork(0.4), {face: 'left'}); CRAIG(c, 640, 900, 620, POSES.argue(lt)); sb(c, 140, 380, 300, 260, '#fffdf6', 6, 4); arrow(c, 170, 420, 410, 600, easeOut(clamp01((lt - 0.3) / 1)), KRED, 10); mono(c, 'MARGIN', 290, 670, 30, INK, 1, 'center', true);
      bubble(c, '"Jim, we can\'t sell this hot dog for $1.50. We are losing our rear ends."', 720, 230, lt, {size: 44, w: 880, tail: [-60, 220]}); }
    else if (m === 'figure') { JIM(c, 1330, 900, 600, POSES.shrug(), {face: 'left'}); CRAIG(c, 640, 900, 620, POSES.headInHands()); bubble(c, '"Figure it out."', 1180, 300, lt, {size: 70, w: 520, tail: [140, 200]}); }
    else if (m === 'magazine') { CRAIG(c, 560, 900, 620, POSES.read(), {tool: 'paper'}); const p = easeOut(clamp01(lt / 0.7)); c.save(); c.translate(1220, lerp(-300, 470, p)); c.rotate(0.06); sb(c, -260, -340, 520, 680, '#fffdf6', 6, 5); c.fillStyle = KRED; c.fillRect(-240, -320, 480, 110); c.fillStyle = '#fff'; c.font = '700 54px "Oswald"'; c.textAlign = 'center'; c.fillText('BUSINESS MAGAZINE', 0, -246);
      c.fillStyle = INK; c.font = '700 64px "Oswald"'; c.fillText('"I WILL KILL YOU"', 0, -110); for (let i = 0; i < 7; i++) sl(c, [[-210, -30 + i * 46], [210 - (i % 3) * 50, -30 + i * 46]], 5, 'rgba(36,33,28,0.4)'); c.restore(); note(c, 'MOST VIRAL STORY EVER', 1220, 950, lt, {t0: 1.0, col: MUS}); note(c, '2018', 560, 200, lt, {t0: 0.6}); }
    else if (m === 'figure2') { sb(c, 220, 170, 760, 520, '#fbfbf6', 6, 6); mono(c, 'FIGURE IT OUT', 600, 260, 54, KRED, 1, 'center', true); ['1. ?', '2. ?', '3. ?'].forEach((s, i) => mono(c, s, 330, 380 + i * 100, 56, INK, clamp01((lt - 0.5 - i * 0.5) / 0.3), 'left', true)); CRAIG(c, 1130, 900, 620, POSES.reach(0.6), {face: 'left'}); }
    cIll(c, lt); },
  c_combo: (c, lt, v, d) => { const m = v.mode || 'price'; paper(c, m === 'first' ? '#eadcc0' : CRM); cHatchFrame(c);
    if (m === 'pile') { for (let i = 0; i < 46; i++) { const t0 = i * 0.05; const p = easeIn(clamp01((lt - t0) / 0.6)); const tx = 260 + sr(i) * 1400, ty = 1040 - Math.floor(i / 9) * 60 - sr(i + 3) * 40; hotdog(c, tx, lerp(-150, ty, p), 0.32, (sr(i + 1) - 0.5) * 1.2, clamp01(p * 3)); } return cIll(c, lt); }
    counterTop(c, 820); const bob = Math.sin(lt * 2) * 6;
    if (m === 'price' || m === 'first') { sign(c, 'HOT DOG + SODA', 960, 160, 760, 120, m === 'first' ? '#8a6a45' : KRED); tray(c, 960, 800 + bob, 1.1); const p = easeOut(clamp01((lt - 0.5) / 0.5)); tagP(c, '$1.50', lerp(1700, 1360, p), 420, 1.3, Math.sin(lt * 3) * 0.06, MUS); if (m === 'first') note(c, '1985', 500, 400, lt, {t0: 0.6, size: 70}); }
    else if (m === 'question') { tray(c, 960, 800 + bob, 1.0); tagP(c, '$1.50', 1360, 430, 1.1, 0.05, MUS); stamp(c, 'LOSING MONEY?', 700, 400, lt - 0.6, {size: 90, rot: -8, color: KRED}); big(c, '?', 1640, 300, 220, INK, clamp01((lt - 1.2) / 0.3)); }
    else if (m === 'bait') { const sw = Math.sin(lt * 1.6) * 0.06; c.save(); c.translate(960, -40); c.rotate(sw); sl(c, [[0, 0], [0, 520]], 4); sk(c, () => { c.moveTo(0, 520); c.lineTo(0, 600); c.arc(-40, 600, 40, 0, Math.PI, false); }, null, 7); hotdog(c, -40, 560, 0.55, 0.1); c.restore(); note(c, 'BAIT', 1400, 300, lt, {t0: 0.8, col: MUS, size: 70}); }
    else if (m === 'glow') { const g = c.createRadialGradient(960, 520, 40, 960, 520, 700); g.addColorStop(0, 'rgba(255,220,120,0.6)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); sb(c, 700, 700, 520, 120, '#d9d2c2', 6, 5); tray(c, 960, 690 + bob, 0.8); for (let i = 0; i < 10; i++) { const a = i * 0.63 + lt * 0.3; sl(c, [[960 + Math.cos(a) * 380, 500 + Math.sin(a) * 300], [960 + Math.cos(a) * 470, 500 + Math.sin(a) * 370]], 6, MUS); } }
    else if (m === 'scale') { const tilt = -0.18 * easeInOut(clamp01((lt - 0.6) / 1.2)); sl(c, [[960, 820], [960, 360]], 10); sp(c, [[860, 830], [1060, 830], [960, 780]], '#bdb6aa', 4); c.save(); c.translate(960, 360); c.rotate(tilt); sl(c, [[-520, 0], [520, 0]], 10); c.restore();
      const L = [960 - 520 * Math.cos(tilt), 360 - 520 * Math.sin(tilt)], Rr = [960 + 520 * Math.cos(tilt), 360 + 520 * Math.sin(tilt)]; for (const [px, py] of [L, Rr]) { sl(c, [[px, py], [px - 150, py + 220]], 3); sl(c, [[px, py], [px + 150, py + 220]], 3); sk(c, () => c.ellipse(px, py + 230, 180, 30, 0, 0, Math.PI * 2), '#d9d2c2', 4); }
      hotdog(c, L[0], L[1] + 190, 0.42); card(c, Rr[0], Rr[1] + 140, 0.42, 'MEMBER', '$65', KBLU); note(c, 'FEELS LIKE A BARGAIN', 960, 960, lt, {t0: 1.4, col: MUS}); }
    cIll(c, lt); },
  c_door: (c, lt, v, d) => { const m = v.mode || 'walk'; paper(c, '#e3ecf1'); cHatchFrame(c); c.fillStyle = '#cfc6b2'; c.fillRect(0, 900, W, 180); hatch(c, 0, 900, W, 180, 30, 0.14, -1); sl(c, [[0, 900], [W, 900]], 5);
    if (m === 'court' || m === 'court2' || m === 'perk') { sb(c, 160, 220, 1600, 120, KRED, 8, 5); c.fillStyle = '#fff'; c.font = '700 70px "Oswald"'; c.textAlign = 'center'; c.fillText('FOOD COURT', 960, 305); sb(c, 160, 520, 1600, 380, '#d9d2c2', 0, 5); sb(c, 300, 360, 400, 140, '#fffdf6', 6, 4); mono(c, 'HOT DOG + SODA  $1.50', 500, 445, 30, INK, 1, 'center', true);
      if (m === 'court') { WORK(c, 1100, 620, 420, POSES.handshake(), {face: 'left'}); SHOP(c, 700, 1060, 560, POSES.reach(0.9)); card(c, 860, 600, 0.35, 'MEMBER', '', KBLU, -0.2, clamp01(lt / 0.3)); note(c, 'MEMBERSHIP CARD, PLEASE', 1200, 160, lt, {t0: 0.5, col: '#fffdf6', size: 40}); }
      else if (m === 'court2') { WORK(c, 1100, 620, 420, POSES.point(), {face: 'left'}); SHOP2(c, 700, 1060, 560, POSES.shrug()); stamp(c, 'MEMBERS ONLY', 1300, 760, lt - 0.5, {size: 90, rot: -6, color: KRED}); }
      else { hotdog(c, 960, 700, 0.6); c.save(); c.globalAlpha *= 0.85; sk(c, () => c.roundRect(700, 560, 520, 300, 20), 'rgba(200,225,240,0.35)', 6); c.restore(); sb(c, 1150, 640, 40, 120, '#2b2b2b', 6, 3); const p = easeOut(clamp01((lt - 0.5) / 0.6)); card(c, lerp(1500, 1260, p), 700, 0.3, '', '', KBLU, 1.57); note(c, 'A PERK YOU PAY FOR', 960, 1000, lt, {t0: 1.0, col: MUS}); }
      return cIll(c, lt); }
    warehouse(c, 960, 900, 1.15, m === 'priceclub' ? 'PRICE CLUB' : 'WAREHOUSE', m === 'priceclub' ? KBLU : KRED);
    if (m === 'priceclub') { note(c, 'SAN DIEGO', 960, 140, lt, {t0: 0.4}); for (let i = 0; i < 3; i++) person3(c, 400 + ((lt * 90 + i * 400) % 1200), 1030, 360, lt, i); }
    else if (m === 'you') { const g = c.createRadialGradient(960, 760, 40, 960, 760, 420); g.addColorStop(0, 'rgba(255,230,150,0.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); SHOP(c, 960, 1040, 560, POSES.stand()); note(c, 'THE PRODUCT', 1400, 420, lt, {t0: 0.3, col: MUS, size: 60}); arrow(c, 1300, 470, 1050, 600, easeOut(clamp01((lt - 0.5) / 0.5))); }
    else if (m === 'walk') { for (let i = 0; i < 4; i++) { const x = lerp(-200 + i * 260, 900 + i * 60, easeInOut(clamp01(lt / Math.max(2, d)))); person3(c, x, 1040, 440, lt, i); } }
    else if (m === 'entry') { sb(c, 1250, 700, 120, 200, '#bdb6aa', 6, 4); c.save(); c.translate(1310, 760); c.rotate(lt * 1.5); sl(c, [[0, 0], [150, 0]], 10); c.restore(); tagP(c, '$65 / YEAR', 1380, 520, 0.9, 0.06, MUS); SHOP3(c, lerp(600, 1150, easeOut(clamp01(lt / 2))), 1040, 480, lt < 2 ? POSES.walk(lt * 6) : POSES.stand()); }
    cIll(c, lt); },
  c_calls: (c, lt, v, d) => { const m = v.mode || 'ring'; room(c, '#e8dcc6', '#c9b28a', 900); desk(c, 960, 900, 700);
    sb(c, 1380, 200, 360, 320, '#cfe3ee', 6, 5); sl(c, [[1560, 200], [1560, 520]], 4); WORK(c, 1560, 520, 250, POSES.wave(lt), {face: 'left'}); sb(c, 1470, 460, 180, 60, '#bdb6aa', 4, 3);
    if (m === 'idea') { JIM(c, 760, 900, 600, POSES.armsUp()); const a = clamp01((lt - 0.3) / 0.4); c.save(); c.globalAlpha *= a; sc(c, 760, 160, 70, '#fff0a8', 5); sb(c, 735, 220, 50, 40, '#bdb6aa', 4, 3); for (let i = 0; i < 8; i++) { const q = i * 0.785; sl(c, [[760 + Math.cos(q) * 95, 160 + Math.sin(q) * 95], [760 + Math.cos(q) * 130, 160 + Math.sin(q) * 130]], 5, MUS); } c.restore(); bubble(c, 'Sell them ourselves.', 1150, 640, lt, {size: 50, w: 520, tail: [-260, 90], t0: 0.6}); }
    else { JIM(c, 760, 900, 600, POSES.phone()); phoneR(c, 1000, 610, 0.9, lt); phoneR(c, 1180, 610, 0.7, lt + 0.3); note(c, 'HOT DOG VENDORS CALLING', 960, 140, lt, {t0: 0.3}); }
    cIll(c, lt); },
  c_cart: (c, lt, v, d) => { const m = v.mode || 'haul'; paper(c, '#f3e6cc'); cHatchFrame(c); c.fillStyle = '#d8c7a4'; c.fillRect(0, 880, W, 200); sl(c, [[0, 880], [W, 880]], 5);
    const cartAt = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); sb(c, -230, -330, 460, 260, '#fbf8f0', 10, 5); sb(c, -250, -380, 500, 60, KRED, 10, 5); sp(c, [[-210, -380], [0, -560], [210, -380]], '#f6d36b', 5); hatch(c, -230, -330, 460, 260, 24, 0.1); sc(c, -150, -40, 40, '#555'); sc(c, 150, -40, 40, '#555'); c.fillStyle = INK; c.font = '700 44px "Oswald"'; c.textAlign = 'center'; c.fillText('HOT DOGS', 0, -190); c.restore(); };
    if (m === 'haul') { sb(c, 160, 160, 520, 140, '#fffdf6', 6, 5); mono(c, 'LOS ANGELES 1984 GAMES', 420, 245, 34, KBLU, 1, 'center', true); sk(c, () => { c.moveTo(1500, 300); c.lineTo(1540, 180); c.lineTo(1580, 300); }, MUS, 4); sb(c, 1520, 300, 40, 160, '#bdb6aa', 4, 3);
      for (let i = 0; i < 3; i++) { const x = lerp(-300, 1500, ((lt * 0.18 + i * 0.33) % 1)); cartAt(x, 1000, 0.75); WORK(c, x + 260, 1000, 420, POSES.pull(lt * 4 + i), {face: 'left'}); } note(c, 'LEFTOVER CARTS', 960, 520, lt, {t0: 0.6, col: MUS}); }
    else { cartAt(820, 1010, 1.2); WORK(c, 1380, 1010, 520, POSES.kneelWork(lt * 3), {face: 'left'}); for (let i = 0; i < 4; i++) hotdog(c, 700 + i * 70, 690 - Math.abs(Math.sin(lt * 2 + i)) * 8, 0.16, 0.2); smoke(c, 760, 600, lt); tagP(c, '$1.50 WITH SODA', 880, 230, 0.9, -0.04, MUS); sb(c, 300, 820, 180, 110, '#e9e2d2', 6, 4); mono(c, 'BEEF FRANKS', 390, 885, 24, INK, 1, 'center', true); }
    cIll(c, lt); },
  c_cpi: (c, lt, v, d) => { const m = v.mode || 'cpi'; paper(c); cHatchFrame(c);
    if (m === 'then') { sb(c, 220, 180, 640, 500, '#efe3c6', 6, 5); big(c, '1985', 540, 470, 200, '#8a6a45', 1, 6); tray(c, 1280, 760, 0.8); tagP(c, '$1.50', 1300, 380, 1.1, 0.05, MUS); SHOP2(c, lerp(-100, 760, easeOut(clamp01(lt / 2))), 1040, 360, POSES.walk(lt * 6)); note(c, 'AN ORDINARY PRICE', 960, 960, lt, {t0: 1, col: '#fffdf6'}); }
    else if (m === 'cpi') { bars(c, [1.5, 4.7], 600, 860, 260, 260, 5, 560, lt, [MUS, KRED], ['1985', 'TODAY'], (x) => '$' + x.toFixed(2)); mono(c, 'SAME $1.50 · CONSUMER PRICE INDEX', 960, 140, 36, INK, clamp01(lt / 0.4), 'center', true); for (let i = 0; i < 6; i++) coin(c, 1250 + (i % 2) * 20, 840 - i * 60 * easeOut(clamp01((lt - 1 - i * 0.15) / 0.4)), 34, clamp01((lt - 1 - i * 0.15) / 0.2)); }
    else if (m === 'climb') { ['GAS', 'RENT', 'COLLEGE', 'MOVIES'].forEach((s, i) => { const p = easeInOut(clamp01((lt - 0.2 - i * 0.2) / 2.4)); const x = 380 + i * 360, y = lerp(860, 300 - i * 30, p); sl(c, [[x, 900], [x, y + 60]], 4, 'rgba(200,71,58,0.5)'); tagP(c, s, x, y, 0.7, -0.05, '#fffdf6'); });
      sb(c, 1660, 260, 30, 640, '#a8794a', 4, 3); sb(c, 1780, 260, 30, 640, '#a8794a', 4, 3); for (let k = 0; k < 7; k++) sl(c, [[1675, 320 + k * 85], [1795, 320 + k * 85]], 6, '#8f6640'); SHOP3(c, 1735, lerp(900, 600, easeOut(clamp01(lt / 3))), 300, POSES.climb(lt * 4)); }
    else { sl(c, [[200, 840], [1720, 840]], 6, 'rgba(36,33,28,0.4)'); const p = clamp01(lt / 2.5); sl(c, [[200, 600], [lerp(200, 1720, p), 600]], 10, MUS); hotdog(c, lerp(200, 1600, p), 560, 0.28, 0); tagP(c, '$1.50', lerp(200, 1600, p), 420, 0.8, 0, MUS); JIM(c, 1640, 1050, 360, POSES.stand(), {face: 'left'}); note(c, 'STAYED PUT', 960, 200, lt, {t0: 0.8}); }
    cIll(c, lt); },
  c_promise: (c, lt, v, d) => { room(c, '#f4e5cf', '#d4c3a3', 920); const g = c.createRadialGradient(960, 520, 40, 960, 520, 600); g.addColorStop(0, 'rgba(255,225,150,0.45)'); g.addColorStop(1, 'rgba(255,225,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    JIM(c, 760, 920, 600, POSES.handshake()); SHOP(c, 1160, 920, 580, POSES.handshake(), {face: 'left'}); tray(c, 960, 990, 0.45); big(c, 'A PROMISE', 960, 220, 140, INK, clamp01((lt - 0.4) / 0.4), 6); mono(c, 'PROMISES ARE EXPENSIVE TO KEEP', 960, 300, 34, KRED, clamp01((lt - 1.4) / 0.4), 'center', true); cIll(c, lt); },
  c_reporter: (c, lt, v, d) => { const m = v.mode || 'ask'; room(c, '#e5e9e1', '#cbbf9f', 900); sb(c, 1340, 180, 380, 420, '#fffdf6', 6, 5); c.fillStyle = INK; c.font = '700 44px "EB Garamond"'; c.textAlign = 'center'; c.fillText('THE DAILY NEWS', 1530, 250); for (let i = 0; i < 7; i++) sl(c, [[1370, 300 + i * 40], [1690 - (i % 3) * 40, 300 + i * 40]], 4, 'rgba(36,33,28,0.4)'); mono(c, '2009', 1530, 560, 34, KRED, 1, 'center', true);
    REP(c, 520, 900, 580, POSES.read(), {tool: 'paper'}); if (m === 'dead') { JIM(c, 1060, 900, 600, POSES.slump(), {face: 'left'}); bubble(c, '"That I\'m dead."', 1000, 230, lt, {size: 72, w: 600, tail: [80, 220]}); } else { JIM(c, 1060, 900, 600, POSES.stand(), {face: 'left'}); bubble(c, 'What if Costco raised the price?', 640, 220, lt, {size: 46, w: 640, tail: [-60, 200], font: 'Oswald'}); } cIll(c, lt); },
  c_memory: (c, lt, v, d) => { const m = v.mode || 'think'; paper(c, '#eef0ea'); cHatchFrame(c);
    if (m === 'grid') { for (let r = 0; r < 14; r++) for (let k = 0; k < 30; k++) { const x = 170 + k * 54, y = 180 + r * 54; const dd = Math.hypot(x - 960, y - 540); const p = clamp01((lt * 700 - dd) / 200); c.save(); c.globalAlpha *= 0.35 + 0.65 * p; sb(c, x - 18, y - 18, 36, 36, p > 0.5 ? LEAF : '#d9d2c2', 4, 2); c.restore(); } sc(c, 960, 540, 110, '#fffdf6', 6); hotdog(c, 960, 540, 0.3); note(c, 'NEARLY 4,000 ITEMS', 960, 990, lt, {t0: 0.8}); return cIll(c, lt); }
    c.fillStyle = '#cfc6b2'; c.fillRect(0, 920, W, 160); sl(c, [[0, 920], [W, 920]], 5);
    if (m === 'think') { JIM(c, 700, 920, 640, POSES.point()); sk(c, () => c.ellipse(1250, 360, 360, 220, 0, 0, Math.PI * 2), '#fffdf6', 5); sc(c, 960, 620, 30, '#fffdf6', 4); sc(c, 900, 700, 18, '#fffdf6', 4); mono(c, 'WHAT DO SHOPPERS', 1250, 330, 44, INK, clamp01((lt - 0.4) / 0.3), 'center', true); mono(c, 'REMEMBER?', 1250, 400, 54, KRED, clamp01((lt - 0.8) / 0.3), 'center', true); }
    else { const S2 = m === 'halo' ? SHOP3 : SHOP2; S2(c, 520, 920, 600, m === 'forget' ? POSES.shrug() : POSES.lookBack()); sk(c, () => c.ellipse(1180, 420, 520, 300, 0, 0, Math.PI * 2), '#fffdf6', 5); sc(c, 760, 680, 34, '#fffdf6', 4); sc(c, 680, 760, 20, '#fffdf6', 4);
      if (m === 'forget') { tv(c, 940, 530, 0.55); sc(c, 1200, 420, 70, '#3a3a3a', 5); sc(c, 1200, 420, 30, '#bdb6aa', 4); sk(c, () => c.ellipse(1440, 420, 110, 50, 0, 0, Math.PI * 2), '#f2a07a', 4); ['?', '?', '?'].forEach((q, i) => big(c, q, 960 + i * 250, 280, 90, KRED, clamp01((lt - 0.4 - i * 0.3) / 0.3))); }
      else if (m === 'remember') { hotdog(c, 1180, 420, 0.6); tagP(c, '$1.50', 1450, 260, 0.9, 0.1, MUS); }
      else { hotdog(c, 1180, 330, 0.4); const p = easeOut(clamp01((lt - 0.4) / 1.4)); for (let i = 0; i < 5; i++) { const x = 820 + i * 175; sb(c, x - 60, 470, 120, 120, [KBLU, LEAF, ORNG, PLUMC, SKY][i], 6, 4); if (p * 5 > i) { sl(c, [[x - 30, 660], [x - 5, 690], [x + 40, 630]], 8, LEAF); } } mono(c, 'FAIR DEAL', 1180, 270 - 110, 40, LEAF, p, 'center', true); } }
    cIll(c, lt); },
  c_pledge: (c, lt, v, d) => { const m = v.mode || 'relay'; paper(c); cHatchFrame(c);
    if (m === 'relay') { c.fillStyle = '#d8c7a4'; c.fillRect(0, 880, W, 200); for (let i = 0; i < 4; i++) sl(c, [[0, 930 + i * 40], [W, 930 + i * 40]], 3, 'rgba(255,255,255,0.7)'); const p = clamp01(lt / Math.max(2, d - 0.5)); const P3 = [[JIM, 'JIM'], [CRAIG, 'CRAIG'], [RON, 'RON']]; P3.forEach(([F, n], i) => { const x = 380 + i * 580; const runp = p * 3 - i; F(c, x + clamp01(runp) * 200, 1000, 480, runp > 0 && runp < 1 ? POSES.run(lt * 10) : POSES.stand()); mono(c, n, x + 100, 1060, 30, INK, 1, 'center', true); }); const hx = lerp(480, 1740, p); hotdog(c, hx, 640, 0.2, 0.2); note(c, 'THE SAME PLEDGE', 960, 180, lt, {t0: 0.4}); }
    else if (m === 'investors') { sb(c, 1080, 170, 700, 420, '#fbfbf6', 6, 5); mono(c, 'INVESTOR CALL · 2024', 1430, 240, 32, KBLU, 1, 'center', true); big(c, '$1.50', 1430, 400, 150, INK, clamp01((lt - 0.4) / 0.3), 4); big(c, 'IS SAFE', 1430, 530, 96, LEAF, clamp01((lt - 0.9) / 0.3), 4); sb(c, 560, 640, 200, 300, '#a8794a', 6, 5); GARY(c, 660, 940, 600, POSES.point());
      for (let i = 0; i < 7; i++) { c.save(); c.globalAlpha *= 0.85; sc(c, 980 + i * 120, 980, 46, '#bdb6aa', 3); sb(c, 940 + i * 120, 1020, 80, 80, '#bdb6aa', 20, 3); c.restore(); } note(c, 'GARY MILLERCHIP · FINANCE CHIEF', 560, 150, lt, {t0: 0.3, size: 38}); }
    else { const ph = m === 'views'; c.save(); c.translate(960, 560); sb(c, -260, -480, 520, 960, '#2b2b2b', 50, 6); c.fillStyle = '#f2ead8'; c.fillRect(-230, -420, 460, 800); c.beginPath(); c.rect(-230, -420, 460, 800); c.clip(); c.fillStyle = '#e9d9b9'; c.fillRect(-230, 120, 460, 300); RON(c, 0, 380, 640, ph ? POSES.wave(lt) : POSES.reach(0.6 + Math.sin(lt * 3) * 0.2)); if (!ph) hotdog(c, 160, -60, 0.22, -0.6); c.restore();
      if (ph) { const n = Math.floor(3.2e6 * easeOut(clamp01(lt / 2.2))); note(c, `${fmt(n)}+ VIEWS`, 960, 960, lt, {col: MUS, size: 56}); for (let i = 0; i < 9; i++) { const p = (lt * 0.5 + i / 9) % 1; c.save(); c.globalAlpha *= 1 - p; c.fillStyle = KRED; c.font = '700 70px "Oswald"'; c.fillText('♥', 1300 + sr(i) * 300, 900 - p * 700); c.restore(); } }
      else { note(c, 'CEO RON VACHRIS · MARCH 2026', 960, 60, lt, {t0: 0.2, size: 36}); bubble(c, '"The hot dog price will not change as long as I\'m around."', 1500, 520, lt, {size: 40, w: 560, tail: [-300, 120], t0: 0.8}); } }
    cIll(c, lt); },
  c_costs: (c, lt, v, d) => { room(c, '#efe4d0', '#d2c29e', 900); [['BEEF', 420, SAUS], ['BUNS', 960, BUN], ['SODA', 1500, KRED]].forEach(([s, x, col], i) => { const p = easeOut(clamp01((lt - 0.3 - i * 0.3) / 1.4)); const y = lerp(760, 300, p); sb(c, x - 120, 640, 240, 220, col, 10, 5); c.fillStyle = '#fff'; c.font = '700 60px "Oswald"'; c.textAlign = 'center'; c.fillText(s, x, 770); arrow(c, x + 170, 820, x + 170, y, p, KRED, 10); });
    WORK(c, 1720, 900, 420, POSES.carry(), {face: 'left'}); sb(c, 1560, 640, 140, 90, '#e2d2ae', 6, 4); note(c, "COSTS DON'T CARE ABOUT PROMISES", 960, 160, lt, {t0: 0.8, col: '#fffdf6'}); cIll(c, lt); },
  c_plant: (c, lt, v, d) => { const m = v.mode || 'line'; room(c, '#e4ebee', '#c9c3b6', 900);
    if (m === 'line') { sb(c, 100, 640, 1720, 60, '#9a958b', 6, 5); for (let k = 0; k < 14; k++) sc(c, 160 + k * 125, 720, 22, '#6a655c', 3); for (let i = 0; i < 12; i++) { const x = ((lt * 220 + i * 160) % 1900) - 50; hotdog(c, x, 600, 0.17, 0, 1); } sb(c, 700, 300, 520, 300, '#d9d2c2', 8, 5); mono(c, 'KIRKLAND SIGNATURE', 960, 460, 36, INK, 1, 'center', true); WORK(c, 380, 900, 480, POSES.kneelWork(lt * 4)); WORK(c, 1560, 900, 480, POSES.pull(lt * 3), {face: 'left'}); note(c, 'MADE IN-HOUSE', 960, 170, lt, {t0: 0.4}); }
    else if (m === 'switch') { const p = easeOut(clamp01((lt - 0.6) / 1)); sb(c, 360, 420, 420, 300, '#e9e2d2', 8, 5); mono(c, 'HEBREW NATIONAL', 570, 580, 32, INK, 1, 'center', true); if (p > 0) { sl(c, [[340, 400], [lerp(340, 800, p), lerp(400, 740, p)]], 12, KRED); } sb(c, 1140, 420, 420, 300, '#d8e6ee', 8, 5); mono(c, 'KIRKLAND SIGNATURE', 1350, 580, 32, INK, 1, 'center', true); WORK(c, lerp(1900, 1700, easeOut(clamp01(lt / 1))), 900, 460, POSES.carry(), {face: 'left'}); note(c, '2008', 960, 200, lt, {t0: 0.3, size: 66}); }
    else { plantB(c, 520, 860, 0.62, 'OWN PLANT'); warehouse(c, 1480, 880, 0.55, 'STORE'); const p = clamp01(lt / 2); arrow(c, 880, 660, 1140, 660, easeOut(clamp01((lt - 1) / 0.6)), LEAF, 12); const out = easeIn(clamp01((lt - 0.6) / 1.2)); MID(c, lerp(1010, 1950, out), 1020, 380, out > 0 ? POSES.run(lt * 10) : POSES.stand(), {face: 'right'}); sb(c, lerp(1060, 2000, out), 900, 70, 70, MUS, 30, 3); note(c, 'NO MIDDLEMAN', 960, 170, lt, {t0: 1.2, col: MUS}); }
    cIll(c, lt); },
  c_soda: (c, lt, v, d) => { const m = v.mode || 'cup'; paper(c, '#f3eadb'); cHatchFrame(c); counterTop(c, 860);
    if (m === 'cup') { const f = easeOut(clamp01(lt / 2)); sb(c, 760, 120, 400, 220, '#bdb6aa', 10, 5); sl(c, [[960, 340], [960, 440]], 14, '#6a655c'); if (f < 1) sl(c, [[960, 440], [960, 640]], 10, 'rgba(90,46,26,0.6)'); cup(c, 960, 900, 1.1, 'SODA', 1, KRED, f); note(c, 'SECOND: THE SODA', 960, 1000, lt, {t0: 0.4}); }
    else if (m === 'pepsi' || m === 'coke') { const fl = easeInOut(clamp01((lt - 0.6) / 0.6)); const sx = Math.abs(Math.cos(fl * Math.PI)); const lab = (m === 'pepsi') === (fl > 0.5) ? (m === 'pepsi' ? 'PEPSI' : 'COCA-COLA') : (m === 'pepsi' ? 'COCA-COLA' : 'PEPSI'); const col = lab === 'PEPSI' ? KBLU : KRED; c.save(); c.translate(960, 0); c.scale(Math.max(0.05, sx), 1); c.translate(-960, 0); cup(c, 960, 880, 1.2, lab, 1, col); c.restore(); note(c, m === 'pepsi' ? '2013' : '2025', 1450, 300, lt, {t0: 0.3, size: 80}); }
    else { CRAIG(c, 700, 860, 600, POSES.reach(0.9)); cup(c, 1150, 850, 0.8, 'PEPSI', 1, KBLU); note(c, "JELINEK'S MOVE", 1150, 180, lt, {t0: 0.4}); }
    cIll(c, lt); },
  c_plate: (c, lt, v, d) => { paper(c); cHatchFrame(c); sk(c, () => c.ellipse(760, 640, 520, 170, 0, 0, Math.PI * 2), '#fbfbf6', 6); hotdog(c, 760, 600, 0.9); const p = easeOut(clamp01((lt - 0.4) / 0.8)); sb(c, 380, 760, 760 * p, 50, MUS, 4, 4); for (let i = 0; i < 12; i++) if (i / 12 < p) sl(c, [[400 + i * 62, 760], [400 + i * 62, 785]], 3); note(c, '1/4 LB · ALL BEEF', 760, 900, lt, {t0: 1.0});
    cup(c, 1450, 820, 1.1, '20 OZ', 1, KRED, easeOut(clamp01((lt - 1.2) / 1))); for (let i = 0; i < 4; i++) sl(c, [[1580, 760 - i * 80], [1620, 760 - i * 80]], 4); cIll(c, lt); },
  c_moves: (c, lt, v, d) => { const m = v.mode || 'small'; paper(c); cHatchFrame(c); c.fillStyle = '#cfc6b2'; c.fillRect(0, 960, W, 120); sl(c, [[0, 960], [W, 960]], 5); const L = [['MAKE IT', KBLU], ['SWAP THE SODA', KRED], ['GENEROUS PLATE', LEAF]];
    if (m === 'small') { L.forEach(([s, col], i) => { const a = easeOut(clamp01((lt - i * 0.4) / 0.4)); c.save(); c.globalAlpha *= a; sb(c, 260 + i * 520, 760 - 40 * (1 - a), 360, 200, col, 10, 5); c.fillStyle = '#fff'; c.font = '700 50px "Oswald"'; c.textAlign = 'center'; c.fillText(s, 440 + i * 520, 875 - 40 * (1 - a)); c.restore(); }); WORK(c, 1720, 960, 360, POSES.shrug(), {face: 'left'}); }
    else { L.forEach(([s, col], i) => { const p = easeOut(clamp01((lt - i * 0.4) / 0.5)); const y = lerp(-200, 760 - i * 200, p); sb(c, 780, y, 360, 200, col, 10, 5); c.fillStyle = '#fff'; c.font = '700 50px "Oswald"'; c.textAlign = 'center'; c.fillText(s, 960, y + 115); }); const a = easeOut(clamp01((lt - 1.5) / 0.4)); tagP(c, '$1.50', 960, lerp(-100, 260, a), 1.1, 0, MUS); note(c, '40 YEARS, NEVER RAISED', 1450, 700, lt, {t0: 2, col: '#fffdf6', size: 40}); }
    cIll(c, lt); },
  c_chicken: (c, lt, v, d) => { const m = v.mode || 'oven';
    if (m === 'plant' || m === 'plant2') { paper(c, '#eef2e4'); cHatchFrame(c); c.fillStyle = '#cfdcae'; c.fillRect(0, 760, W, 320); for (let i = 0; i < 12; i++) sl(c, [[0, 800 + i * 26], [W, 790 + i * 26]], 2, 'rgba(90,120,60,0.3)'); plantB(c, 960, 860, 0.95, 'POULTRY PLANT'); smoke(c, 1290, 330, lt);
      if (m === 'plant') { note(c, 'FREMONT, NEBRASKA', 960, 140, lt, {t0: 0.3}); tagP(c, '~$450 MILLION', 1500, 300, 0.85, 0.08, MUS); for (let i = 0; i < 2; i++) truck(c, ((lt * 160 + i * 900) % 2300) - 200, 1040, 0.5, 'FEED'); }
      else { [['~400,000 SQ FT', 380], ['~950 WORKERS', 960], ['~100M BIRDS / YEAR', 1540]].forEach(([s, x], i) => note(c, s, x, 170, lt, {t0: 0.3 + i * 0.5, size: 44, col: '#fffdf6'})); for (let i = 0; i < 8; i++) WORK(c, ((lt * 120 + i * 260) % 2100) - 100, 1060, 220, POSES.walk(lt * 6 + i)); }
      return cIll(c, lt); }
    room(c, '#f1e2c6', '#cdb894', 900);
    if (m === 'reveal') { const a = easeOut(clamp01((lt - 0.2) / 0.6)); chickenTub(c, 960, lerp(-200, 700, a), 1.3, 1, a); note(c, 'THE SAME PLAY AGAIN', 960, 960, lt, {t0: 1, col: MUS}); }
    else if (m === 'oven') { sb(c, 420, 160, 1080, 640, '#3a3530', 16, 6); c.fillStyle = 'rgba(255,170,60,0.35)'; c.fillRect(460, 200, 1000, 560); for (let r = 0; r < 3; r++) { sl(c, [[480, 300 + r * 170], [1440, 300 + r * 170]], 6, '#bdb6aa'); for (let k = 0; k < 4; k++) { c.save(); c.translate(600 + k * 240, 300 + r * 170); c.rotate(lt * 2 + k); sk(c, () => c.ellipse(0, 0, 80, 52, 0, 0, Math.PI * 2), '#c98a44', 4); c.restore(); } } tagP(c, '$4.99', 1650, 300, 1.0, 0.08, MUS); WORK(c, 300, 900, 520, POSES.reach(0.7)); }
    else if (m === 'rivals') { const p = easeOut(clamp01((lt - 0.4) / 1.4)); [[420, 'STORE A'], [960, 'COSTCO'], [1500, 'STORE B']].forEach(([x, s], i) => { sb(c, x - 200, 200, 400, 90, i === 1 ? KRED : '#9a958b', 8, 4); c.fillStyle = '#fff'; c.font = '700 48px "Oswald"'; c.textAlign = 'center'; c.fillText(s, x, 262); chickenTub(c, x, 760, 0.8); tagP(c, i === 1 ? '$4.99' : '$5.99', x, i === 1 ? 420 : lerp(560, 400, p), 0.8, 0, i === 1 ? MUS : '#fffdf6'); }); }
    else if (m === 'cfo') { sb(c, 640, 600, 240, 320, '#a8794a', 6, 5); GAL(c, 760, 900, 600, POSES.argue(lt)); note(c, 'RICHARD GALANTI · FINANCE CHIEF · 2015', 760, 150, lt, {t0: 0.2, size: 36}); big(c, '$30-40M', 1400, 420, 160, KRED, clamp01((lt - 0.6) / 0.3), 4); mono(c, 'OF MARGIN A YEAR, GIVEN UP', 1400, 520, 36, INK, clamp01((lt - 1) / 0.3), 'center', true); for (let i = 0; i < 8; i++) { const p = ((lt * 0.6 + i / 8) % 1); coin(c, 1200 + sr(i) * 400, 600 + p * 420, 30, 1 - p); } chickenTub(c, 1400, 840, 0.5); }
    else { sb(c, 300, 260, 1320, 560, '#dbe8f0', 6, 5); for (let i = 0; i < 12; i++) sl(c, [[300 + i * 110, 260], [300 + i * 110, 820]], 2, 'rgba(63,106,148,0.35)'); for (let i = 0; i < 5; i++) sl(c, [[300, 260 + i * 112], [1620, 260 + i * 112]], 2, 'rgba(63,106,148,0.35)'); const p = easeOut(clamp01(lt / 1.6)); sb(c, 520, 380, 620 * p, 300, 'rgba(63,106,148,0.25)', 4, 5); mono(c, 'NEW PLANT', 830, 545, 50, KBLU, p, 'center', true); GAL(c, 1500, 900, 520, POSES.point(), {face: 'left'}); note(c, 'THEN IT WENT FURTHER', 960, 160, lt, {t0: 0.6}); }
    cIll(c, lt); },
  c_aisle: (c, lt, v, d) => { const m = v.mode || 'walk';
    if (m.startsWith('plan')) { paper(c, '#f6f2e8'); cHatchFrame(c); sb(c, 360, 120, 1200, 860, '#fbfbf6', 8, 6); for (let r = 0; r < 5; r++) sb(c, 460, 220 + r * 140, 1000, 50, '#d9d2c2', 4, 3); sb(c, 860, 960, 200, 30, LEAF, 4, 3); mono(c, 'DOOR', 960, 1040, 30, INK, 1, 'center', true); chickenTub(c, 1420, 200, 0.28); mono(c, 'CHICKEN', 1420, 260, 26, KRED, 1, 'center', true);
      const path = [[960, 950], [960, 860], [420, 860], [420, 580], [1500, 580], [1500, 300], [1420, 240]]; const p = clamp01(lt / Math.max(2, d - 0.6)); let L = 0; const segs = []; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(l); L += l; } c.save(); c.setLineDash([20, 14]); let left = L * p; c.strokeStyle = KRED; c.lineWidth = 9; c.beginPath(); c.moveTo(...path[0]); for (let i = 1; i < path.length && left > 0; i++) { const k = Math.min(1, left / segs[i - 1]); c.lineTo(lerp(path[i - 1][0], path[i][0], k), lerp(path[i - 1][1], path[i][1], k)); left -= segs[i - 1]; } c.stroke(); c.restore();
      if (m === 'plan2') { sl(c, [[900, 900], [1020, 1000]], 10, KRED); sl(c, [[1020, 900], [900, 1000]], 10, KRED); sc(c, 1420, 200, 90, null, 8); note(c, 'AT THE BACK', 1700, 420, lt, {t0: 0.6, size: 40}); }
      if (m === 'plan3') note(c, 'THE WALK IS THE BET', 960, 70, lt, {t0: 0.6, col: MUS, size: 44});
      return cIll(c, lt); }
    room(c, '#e9eef0', '#cfc8b6', 920); const sh = (x) => x; c.save(); const off = m === 'walk' ? lt * 160 : 0; c.translate(-off, 0); for (let i = 0; i < 4; i++) { const x = 200 + i * 1200; sb(c, x - 40, 140, 900, 20, '#9a958b', 4, 3); sb(c, x - 40, 480, 900, 20, '#9a958b', 4, 3); } tv(c, 300, 460, 0.8); tv(c, 640, 460, 0.8); patio(c, 1250, 900, 0.9); towels(c, 2000, 900, 0.9); tv(c, 2500, 460, 0.8); patio(c, 3000, 900, 0.8); c.restore();
    if (m === 'walk') SHOP(c, 760, 1040, 520, POSES.walk(lt * 6));
    else if (m === 'dinner') { SHOP(c, 760, 1040, 520, POSES.carry()); chickenTub(c, 830, 730, 0.4); note(c, 'CAME FOR DINNER', 1300, 200, lt, {t0: 0.3}); }
    else if (m === 'cart') { const x = lerp(300, 900, easeOut(clamp01(lt / 1.6))); cartW(c, x + 330, 1040, 0.9, Math.floor(lt * 4), lt); SHOP(c, x, 1040, 520, POSES.reach(0.6)); note(c, 'LEFT WITH A CART', 1400, 200, lt, {t0: 0.8, col: MUS}); }
    else { cartW(c, 1100, 1040, 1.0, Math.floor(lt * 3.5), lt); SHOP2(c, 760, 1040, 520, POSES.peek()); note(c, 'THE PRICE OF THE WALK', 1100, 200, lt, {t0: 0.5}); }
    cIll(c, lt); },
  c_seesaw: (c, lt, v, d) => { const m = v.mode || 'leader'; paper(c); cHatchFrame(c); c.fillStyle = '#cfc6b2'; c.fillRect(0, 960, W, 120); sl(c, [[0, 960], [W, 960]], 5); sp(c, [[860, 960], [1060, 960], [960, 820]], '#a8794a', 5);
    const tilt = m === 'twist' ? 0 : 0.16 * easeInOut(clamp01((lt - 0.5) / 1.2)); c.save(); c.translate(960, 820); c.rotate(-tilt); sb(c, -700, -30, 1400, 40, '#c9a06a', 8, 5); if (m === 'twist') { card(c, -480, -190, 0.5, 'MEMBER', '', KBLU); card(c, 480, -190, 0.5, 'MEMBER', '', KBLU); } else { hotdog(c, -520, -90, 0.42); tv(c, 380, -30, 0.6); patio(c, 620, -30, 0.5); } c.restore();
    if (m === 'twist') { big(c, '?', 960, 420, 200, KRED, clamp01((lt - 0.3) / 0.3)); note(c, 'A TWIST', 960, 200, lt, {t0: 0.6, col: MUS}); } else note(c, 'LOSS LEADER', 960, 200, lt, {t0: 0.6, col: '#fffdf6'}); cIll(c, lt); },
  c_coins: (c, lt, v, d) => { const m = v.mode || 'cart'; paper(c); cHatchFrame(c);
    if (m === 'trucks') { c.fillStyle = '#cfc6b2'; c.fillRect(0, 880, W, 200); for (let i = 0; i < 4; i++) truck(c, ((lt * 260 + i * 620) % 2600) - 300, 1000, 0.75, ['TVS', 'FOOD', 'TIRES', 'TOWELS'][i]); return cIll(c, lt); }
    if (m === 'margin') { const p = easeOut(clamp01((lt - 0.4) / 0.8)); sb(c, 360, 380, 1200, 420, '#cfe0c0', 12, 6); sb(c, 400, 420, 1120, 340, null, 120, 3); big(c, '$1', 960, 640, 200, LEAF, 1); c.save(); c.translate(lerp(0, 120, p), lerp(0, -60, p)); sb(c, 1428, 380, 132, 420, MUS, 8, 6); c.restore(); note(c, '~11 CENTS', 1560, 300 - 60 * p, lt, {t0: 0.8, col: MUS}); mono(c, 'GROSS MARGIN ACROSS THE STORE', 960, 900, 34, INK, clamp01(lt / 0.4), 'center', true); return cIll(c, lt); }
    if (m === 'markup') { tagP(c, 'BRAND  +14%', 700, 460, 1.3, -0.06, '#fffdf6'); tagP(c, 'KIRKLAND  +15%', 1220, 700, 1.3, 0.05, MUS); stamp(c, 'REPORTED CAP', 1420, 300, lt - 0.8, {size: 70, rot: 8, color: KRED}); return cIll(c, lt); }
    cartW(c, 640, 960, 1.1, 5, lt); coin(c, 640, 380, 40, clamp01(lt / 0.3)); mono(c, 'SMALL PROFIT', 640, 300, 36, INK, 1, 'center', true); card(c, 1360, 560, 0.8, 'MEMBER', '', KBLU, 0.05); for (let i = 0; i < 6; i++) coin(c, 1180 + i * 70, 820 - Math.abs(Math.sin(lt * 3 + i)) * 30, 34, clamp01((lt - 0.6) / 0.3)); cIll(c, lt); },
  c_fees: (c, lt, v, d) => { const m = v.mode || 'ask'; paper(c, '#f0f2ea'); cHatchFrame(c);
    if (m === 'ask') { c.fillStyle = '#cfc6b2'; c.fillRect(0, 940, W, 140); SHOP3(c, 700, 940, 600, POSES.shrug()); big(c, 'WHERE DOES', 1300, 400, 110, INK, clamp01(lt / 0.3), 4); big(c, 'THE MONEY COME FROM?', 1300, 530, 80, KRED, clamp01((lt - 0.4) / 0.3), 4); }
    else if (m === 'vault') { sb(c, 1080, 220, 620, 680, '#8d9aa3', 20, 6); sc(c, 1390, 560, 200, '#6f7c86', 6); sc(c, 1390, 560, 60, MUS, 5); for (let i = 0; i < 9; i++) { const p = ((lt * 0.7 + i / 9) % 1); card(c, lerp(260, 1390, p), lerp(300 + (i % 3) * 200, 560, p), lerp(0.4, 0.1, p), '', '', KBLU, p * 3, 1 - p * 0.8); } note(c, '$5.9 BILLION IN FEES', 700, 960, lt, {t0: 0.5, col: MUS}); }
    else if (m === 'income') { bars(c, [9.2, 5.9], 560, 900, 300, 260, 10, 600, lt, [KBLU, MUS], ['NET INCOME', 'FEES'], (x) => '$' + x + 'B'); mono(c, 'FISCAL 2026', 960, 130, 36, INK, 1, 'center', true); }
    else if (m === 'pie') { const share = 5.9 / 9.2; const p = easeInOut(clamp01((lt - 0.3) / 1.4)); sc(c, 960, 560, 330, '#d9d2c2', 6); sk(c, () => { c.moveTo(960, 560); c.arc(960, 560, 330, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share * p); c.closePath(); }, MUS, 6); big(c, Math.round(64 * p) + '%', 960, 600, 150, INK, clamp01(lt / 0.3), 4); note(c, 'NEARLY TWO THIRDS OF PROFIT', 960, 990, lt, {t0: 1.2}); }
    else if (m === 'members') { for (let r = 0; r < 6; r++) for (let k = 0; k < 18; k++) { const i = r * 18 + k; const a = clamp01((lt * 60 - i) / 6); c.save(); c.globalAlpha *= a; const x = 220 + k * 85, y = 360 + r * 110; sc(c, x, y, 20, ['#c98f68', '#e0b391', '#a8714c'][i % 3], 3); sb(c, x - 22, y + 22, 44, 50, [KRED, LEAF, MUS, KBLU][i % 4], 14, 3); c.restore(); } note(c, '84 MILLION+ PAID MEMBERS', 960, 200, lt, {t0: 0.4, col: MUS}); }
    else { warehouse(c, 1300, 940, 0.7, 'WAREHOUSE'); for (let i = 0; i < 5; i++) person3(c, ((lt * 150 + i * 260) % 1100) + 200, 1040, 300, lt, i); big(c, '92.3%', 640, 420, 200, LEAF, clamp01((lt - 0.3) / 0.3), 4); mono(c, 'RENEW · US & CANADA', 640, 520, 40, INK, clamp01((lt - 0.7) / 0.3), 'center', true); }
    cIll(c, lt); },
  c_math: (c, lt, v, d) => { const m = v.mode || 'open'; paper(c, '#fbf8ef'); for (let i = 0; i < 22; i++) sl(c, [[0, 80 + i * 46], [W, 80 + i * 46]], 2, 'rgba(63,106,148,0.18)'); sl(c, [[220, 0], [220, H]], 3, 'rgba(200,71,58,0.4)');
    if (m === 'question') { card(c, 960, 520, 1.1, 'MEMBER', '$65', KBLU, -0.04); big(c, 'WORTH IT FOR YOU?', 960, 900, 90, KRED, clamp01((lt - 0.4) / 0.3), 4); }
    else if (m === 'open') { const p = clamp01(lt / 1.5); mono(c, 'THE BORING MATH'.slice(0, Math.floor(p * 15)), 960, 460, 100, INK, 1, 'center', true); c.save(); c.translate(lerp(600, 1400, p), 520); c.rotate(-0.7); sb(c, -20, -200, 40, 220, MUS, 6, 4); sp(c, [[-20, 20], [20, 20], [0, 70]], '#e6c9a0', 3); c.restore(); }
    else if (m === 'cards') { card(c, 620, 520, 1.0, 'GOLD STAR', '$65/yr', '#b08a2e', -0.05, easeOut(clamp01(lt / 0.4))); card(c, 1300, 520, 1.0, 'EXECUTIVE', '$130/yr', '#2b2f36', 0.05, easeOut(clamp01((lt - 0.5) / 0.4))); }
    else if (m === 'back') { card(c, 600, 520, 0.9, 'EXECUTIVE', '', '#2b2f36', -0.05); big(c, '2% BACK', 1300, 430, 140, LEAF, clamp01(lt / 0.3), 4); mono(c, 'UP TO $1,250 A YEAR', 1300, 540, 44, INK, clamp01((lt - 0.5) / 0.3), 'center', true); for (let i = 0; i < 5; i++) { const p = ((lt * 0.8 + i / 5) % 1); coin(c, lerp(760, 1200, p), 600 + Math.sin(p * 3.14) * -120, 30, 1 - p * 0.5); } }
    else if (m === 'break') { const X0 = 360, Y0 = 900, XW = 1300, YH = 640, mx = 6000; sl(c, [[X0, Y0], [X0 + XW, Y0]], 5); sl(c, [[X0, Y0], [X0, Y0 - YH]], 5); const px = (s) => X0 + XW * s / mx, py = (r) => Y0 - YH * r / 120; const p = easeOut(clamp01(lt / 2));
      sl(c, [[px(0), py(65)], [px(mx * p), py(65)]], 7, KRED); sl(c, [[px(0), py(0)], [px(mx * p), py(Math.min(1250, 0.02 * mx * p))]], 7, LEAF); if (p > 0.6) { sc(c, px(3250), py(65), 16, MUS, 4); note(c, 'BREAK-EVEN: $3,250 A YEAR', px(3250), py(65) - 120, lt, {t0: 1.3, col: MUS, size: 40}); }
      mono(c, 'EXTRA FEE $65', px(4800), py(65) + 50, 30, KRED, 1, 'center', true); mono(c, '2% BACK', px(5200), py(104) - 30, 30, LEAF, p, 'center', true); mono(c, 'YEARLY SPEND', X0 + XW / 2, Y0 + 60, 30, INK, 1, 'center', true); }
    else if (m === 'week') { sb(c, 560, 260, 800, 560, '#fffdf6', 8, 5); c.fillStyle = KRED; c.fillRect(564, 264, 792, 110); c.fillStyle = '#fff'; c.font = '700 60px "Oswald"'; c.textAlign = 'center'; c.fillText('EVERY WEEK', 960, 340); big(c, '~$62', 960, 660, 220, INK, clamp01((lt - 0.3) / 0.3), 4); }
    else { [['UNDER $3,250', 'GOLD STAR WINS', KBLU, 560], ['OVER $3,250', 'EXECUTIVE PAYS YOU', LEAF, 1360]].forEach(([a, b, col, x], i) => { const al = easeOut(clamp01((lt - i * 0.5) / 0.4)); c.save(); c.globalAlpha *= al; sb(c, x - 330, 300, 660, 460, '#fffdf6', 10, 5); mono(c, a, x, 420, 50, INK, 1, 'center', true); big(c, b, x, 600, 64, col, 1, 3); c.restore(); }); }
    cIll(c, lt); },
  c_list: (c, lt, v, d) => { room(c, '#e9eef0', '#cfc8b6', 920); const off = lt * 140; c.save(); c.translate(-off, 0); for (let i = 0; i < 6; i++) { const x = 300 + i * 480; [tv, patio, towels][i % 3](c, x, i % 3 === 0 ? 460 : 900, 0.7); c.save(); c.translate(x, 600); c.rotate(Math.sin(lt * 8 + i) * 0.03); c.restore(); } c.restore();
    SHOP2(c, 880, 1040, 540, POSES.read(), {tool: 'paper'}); sb(c, 1250, 240, 420, 520, '#fffdf6', 6, 5); mono(c, 'MY LIST', 1460, 310, 40, KRED, 1, 'center', true); ['MILK', 'EGGS', 'CHICKEN', 'BUDGET: $80'].forEach((s, i) => { mono(c, s, 1300, 400 + i * 80, 38, INK, clamp01((lt - 0.3 - i * 0.3) / 0.3), 'left', true); if (lt > 1.2 + i * 0.4 && i < 3) sl(c, [[1290, 388 + i * 80], [1300 + s.length * 24, 388 + i * 80]], 4, LEAF); }); cIll(c, lt); },
  c_rule: (c, lt, v, d) => { const m = v.mode || 'case'; paper(c); cHatchFrame(c);
    if (m === 'case') { sb(c, 560, 200, 800, 560, '#c9a06a', 10, 8); sb(c, 600, 240, 720, 480, '#fffdf6', 6, 4); mono(c, 'THE RULE', 960, 330, 44, KRED, 1, 'center', true); big(c, '$1.50', 960, 500, 170, INK, clamp01(lt / 0.3), 4); mono(c, 'KEPT FOR 40 YEARS', 960, 640, 40, INK, clamp01((lt - 0.5) / 0.3), 'center', true); hotdog(c, 960, 900, 0.5); }
    else if (m === 'yours') { desk(c, 960, 1000, 800); SHOP(c, 700, 1000, 560, POSES.type(lt)); sb(c, 1000, 560, 380, 220, '#fffdf6', 6, 4); mono(c, 'MY RULE:', 1190, 620, 36, KRED, 1, 'center', true); mono(c, 'LIST FIRST'.slice(0, Math.floor(clamp01((lt - 0.5) / 1) * 10)), 1190, 700, 44, INK, 1, 'center', true); }
    else { c.fillStyle = '#cfc6b2'; c.fillRect(0, 960, W, 120); SHOP3(c, 600, 960, 560, POSES.wave(lt)); SHOP2(c, 1400, 960, 540, POSES.argue(lt), {face: 'left'}); bubble(c, 'Would you still pay $65 for the hot dog alone?', 960, 300, lt, {size: 50, w: 900, tail: [-200, 200], font: 'Oswald'}); note(c, 'TELL ME IN THE COMMENTS', 960, 640, lt, {t0: 1.8, col: MUS, size: 44}); }
    cIll(c, lt); },
});
// ---------- timeline ----------
const B = TM.beats; const beats = [];
B.forEach((b, j) => {
  const nextStart = j + 1 < B.length ? B[j + 1].start : TOTAL;
  if (b.chapter) {
    beats.push({from: b.start - 0.3, to: nextStart + 0.3, fade: 0.3, draw: (c, lt) => {
      paper(c, '#efe7d6'); cHatchFrame(c); let [a, dy] = rise(lt, 0.1); hotdog(c, lerp(-300, W + 300, easeInOut(clamp01(lt / 2.6))), 860, 0.35, 0, 0.5);
      { const lx = lerp(-600, W + 600, easeInOut(clamp01(lt / 2.2))); const g = c.createRadialGradient(lx, H * 0.3, 0, lx, H * 0.3, 700); g.addColorStop(0, 'rgba(255,140,60,0.22)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
      mono(c, `CHAPTER ${b.chapter}`, W / 2, 430 + dy, 44, RED, a, 'center', true);
      c.fillStyle = RED; c.fillRect(W / 2 - 300 * easeOut(clamp01(lt / 0.8)), 470, 600 * easeOut(clamp01(lt / 0.8)), 4);
      [a, dy] = rise(lt, 0.35); big(c, b.title.toUpperCase(), W / 2, 620 + dy, 130, INK, a, 6);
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
  c.font = '400 24px "Courier Prime"'; c.fillStyle = INK; c.textAlign = 'left'; c.letterSpacing = '2px';
  c.fillText(`THE BORING RICH CLUB · THE $1.50 HOT DOG · CH.${ch.chapter} ${ch.title.toUpperCase()}`, 70, H - 36); c.restore();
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
  const HD = TM.head || {kicker: 'THE BORING RICH CLUB', l1: "COSTCO'S $1.50 HOT DOG", l2: 'IS A TRAP'};
  text(vc, HD.kicker, VW / 2, 230, {font: 'Courier Prime Bold', weight: 400, size: 44, color: RED, alpha: a, track: 4});
  text(vc, HD.l1, VW / 2, 350, {size: 84, color: TXT, alpha: a, track: 2});
  text(vc, HD.l2, VW / 2, 460, {size: 96, color: GOLD, alpha: a, track: 2});
  vcaption(vc, t);
  vc.fillStyle = RED; vc.fillRect(0, VH - 14, VW * (t / TOTAL), 14);
  if (t > TOTAL - 0.8) { vc.fillStyle = `rgba(0,0,0,${clamp01((t - TOTAL + 0.8) / 0.8)})`; vc.fillRect(0, 0, VW, VH); }
}
if (args.includes('--thumb')) { // 3 thumbnails (1280x720) for YouTube Test & Compare: node fast/costco.mjs <timings> <outdir> --thumb
  const tc = createCanvas(1280, 720), t2 = tc.getContext('2d'); fs.mkdirSync(OUT, {recursive: true});
  const bt = (c, s, x, y, size, col, align = 'left') => { c.save(); c.font = `700 ${size}px "Oswald"`; c.textAlign = align; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 24; c.strokeStyle = '#000'; c.lineWidth = size * 0.11; c.strokeText(s, x, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  const st = (c, s, x, y, size, rot = -0.12) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Oswald"`; const tw = c.measureText(s).width; c.strokeStyle = '#e0322a'; c.lineWidth = size * 0.09; c.beginPath(); c.roundRect(-tw / 2 - size * 0.25, -size * 0.66, tw + size * 0.5, size * 0.98, 10); c.stroke(); c.fillStyle = '#e0322a'; c.textAlign = 'center'; c.fillText(s, 0, size * 0.18); c.restore(); };
  const T = {
    A: [() => S.photo(ctx, 3.0, {t: 'photo', img: 'C01', kb: [1.14, 1.14, [7, 97], [7, 97]]}, 4), (c) => { bt(c, '"I WILL', 40, 150, 130, '#fff'); bt(c, 'KILL YOU"', 40, 290, 130, '#ffd23a'); st(c, '$1.50', 1060, 640, 90); }],
    B: [() => S.c_combo(ctx, 2.0, {t: 'c_combo', mode: 'bait'}, 4), (c) => { bt(c, "IT'S BAIT", 40, 150, 140, '#ffd23a'); bt(c, 'NOT LUNCH', 40, 300, 120, '#fff'); st(c, '$1.50', 1060, 120, 80, 0.1); }],
    C: [() => S.c_fees(ctx, 2.4, {t: 'c_fees', mode: 'pie'}, 4), (c) => { bt(c, 'THE REAL', 40, 150, 130, '#fff'); bt(c, 'PRODUCT', 40, 290, 140, '#ffd23a'); st(c, 'IS YOU', 1040, 640, 80); }],
  };

  for (const [k, [draw, over]] of Object.entries(T)) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.save(); draw(); ctx.restore(); lookOverlay(ctx, W, H, 1); t2.drawImage(canvas, 0, 0, W, H, 0, 0, 1280, 720); const g = t2.createLinearGradient(0, 0, 760, 0); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); t2.fillStyle = g; t2.fillRect(0, 0, 1280, 720); over(t2); fs.writeFileSync(`${OUT}/thumb-${k}.png`, tc.toBuffer('image/png')); }
  console.log('thumbs ok'); process.exit(0); }
if (stillsAt) { for (const s of stillsAt) { if (SHORT) vframe(s, Math.round(s * FPS)); else frame(s, Math.round(s * FPS)); fs.writeFileSync(`${OUT}-${s}.jpg`, (SHORT ? vcan : canvas).toBuffer('image/jpeg', 85)); } process.exit(0); }
const t0 = Number(opt('--t0') ?? 0), t1 = Math.min(TOTAL, Number(opt('--t1') ?? TOTAL));
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', SHORT ? `${VW}x${VH}` : `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '4M', '-bufsize', '8M', '-pix_fmt', 'yuv420p', OUT], {stdio: ['pipe', 'inherit', 'inherit']});
const N0 = Math.round(t0 * FPS), N1 = Math.round(t1 * FPS); const st = Date.now();
for (let n = N0; n < N1; n++) { let buf; if (SHORT) { vframe(n / FPS, n); buf = vc.getImageData(0, 0, VW, VH).data.buffer; } else { frame(n / FPS, n); buf = ctx.getImageData(0, 0, W, H).data.buffer; } if (!ff.stdin.write(Buffer.from(buf))) await new Promise((r) => ff.stdin.once('drain', r)); if (n % 900 === 0) console.log(`${OUT} ${((n - N0) / FPS).toFixed(0)}s ${((Date.now() - st) / 1000).toFixed(0)}s wall`); }
ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('done', OUT, ((Date.now() - st) / 1000).toFixed(0) + 's');
