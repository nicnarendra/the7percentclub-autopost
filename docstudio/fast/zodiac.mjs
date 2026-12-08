// Long-form beat renderer, Zodiac cipher episode (copy of gardner.mjs + z_ scenes).
// node fast/episode.mjs <timings.json> <out.mp4> [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import * as topo from 'topojson-client';
import {actor, POSES, STYLES} from './actors.mjs';
import {W, H, FPS, img, kenBurns, text, rise, stamp, counter, fmt, makeFinish, clamp01, lerp, easeOut, easeIn, easeInOut, ramp} from './kit.mjs';

const R = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const TM = JSON.parse(fs.readFileSync(args[0])); const OUT = args[1];
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const stillsAt = args.includes('--stills') ? args.slice(args.indexOf('--stills') + 1).map(Number) : null;
const SHORT = args.includes('--short'); const TOTAL = TM.total + (SHORT ? 1.5 : 3);
const RED = '#d23a2e', TXT = '#ece7df', MUT = '#8a857c', GOLD = '#d9c27a', PAPER = '#efe9dc', INK = '#2b2722', BLUE = '#5f8fb0';

const A = (f) => img(R + 'fast/assets/crime/' + f + '.jpg');
const IM = {};
for (const k of ['ticket', 'sketchA', 'sketchB', 'crew', 'plane', 'poster', 'river', 'money', 'sr71', 'sthelens', 'airstair', 'river555399', 'river555400']) IM[k] = await A(k);
for (const dir of ['alcatraz', 'gardner', 'zodiac']) for (const f of fs.readdirSync(R + 'fast/assets/' + dir)) if (f.endsWith('.jpg')) IM[f.slice(0, -4)] = await img(R + 'fast/assets/' + dir + '/' + f);
const LAND = (() => { const w = JSON.parse(fs.readFileSync(R + 'node_modules/world-atlas/land-110m.json')); const f = topo.feature(w, w.objects.land); const out = []; for (const g of f.features) { const gg = g.geometry; const ps = gg.type === 'Polygon' ? [gg.coordinates] : gg.coordinates; for (const p of ps) out.push(p[0]); } return out; })();
const finish = await makeFinish(R + 'public/sfx', {grain: 0.1, vignette: 0.65});

// ---------- helpers ----------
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
  c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x, y, r * 0.9, x, y, r * 3.2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)'); c.fillStyle = g; c.fillRect(x - 4000, y - 4000, 8000, 8000); c.restore();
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
  c.font = '400 26px "Courier Prime"'; c.fillStyle = INK; c.textAlign = 'left'; c.fillText(tag, -cw / 2 + 22, ch / 2 - 22);
  c.save(); c.translate(cw * -0.05, -ch / 2); c.rotate(-0.07); c.fillStyle = 'rgba(230,220,190,0.75)'; c.fillRect(0, -17, 120, 34); c.restore();
  c.filter = 'none'; if (focus) focusMark(c, -cw / 2 + pad + focus[0] * w, -ch / 2 + pad + focus[1] * h, focus[2] * w, lt);
  c.restore();
}
function label(c, s, lt) { if (!s) return; // top-left typewritten label bar
  const n = Math.floor(Math.max(0, lt - 0.3) * 40); if (n <= 0) return;
  c.save(); c.font = '400 28px "Courier Prime"'; const tw = c.measureText(s).width;
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(70, 70, tw + 40, 52); c.fillStyle = RED; c.fillRect(70, 70, 6, 52);
  c.fillStyle = TXT; c.textAlign = 'left'; c.fillText(s.slice(0, n), 92, 106); c.restore();
}
const poly = (c, pts, fill, stroke, lw = 2) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };

// ---------- map ----------
const us = JSON.parse(fs.readFileSync(R + 'node_modules/us-atlas/states-10m.json'));
const states = topo.feature(us, us.objects.states).features.filter((f) => ['53', '41', '06', '32', '16', '30', '49', '04', '56'].includes(f.id));
const rings = []; for (const f of states) { const g = f.geometry; const ps = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (const p of ps) for (const r of p) if (r.some(([x, y]) => x < -110 && y > 36)) rings.push(r); }
const P = {pdx: [-122.6, 45.59], sea: [-122.31, 47.45], reno: [-119.77, 39.5], merwin: [-122.55, 45.96], tina: [-122.76, 45.72], plac: [-122.63, 46.27], redbluff: [-122.24, 40.18]};
const ROUTE = [P.sea, [-122.55, 46.6], [-122.62, 45.95], [-122.75, 45.4], [-122.95, 44.2], [-122.85, 42.4], P.redbluff, P.reno];
const CAM = {
  portland: [-122.6, 45.6, 3.2], route_sea: [-122.45, 46.5, 2.3], circle: [-122.4, 47.5, 5.5], seattle: [-122.3, 47.45, 4.5],
  mexico: [-120.5, 42.5, 0.9], chase: [-122.5, 46.4, 2.4], reno: [-120.8, 43.4, 1.1], jumpzone: [-122.6, 46.05, 9], tinabar: [-122.66, 45.85, 9],
};
function drawMap(c, lt, v, dur) {
  const [lon, lat, z] = CAM[v.phase]; const zz = z * lerp(0.94, 1.04, easeInOut(clamp01(lt / dur)));
  const k = 95 * zz, cosl = Math.cos((45 * Math.PI) / 180);
  const pr = ([x, y]) => [W / 2 + (x - lon) * cosl * k, H * 0.46 - (y - lat) * k];
  c.fillStyle = '#0e141a'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(95,143,176,0.12)'; c.lineWidth = 1;
  for (let g = -130; g <= -110; g += (z > 4 ? 0.25 : 1)) { const [x] = pr([g, 0]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let g = 36; g <= 50; g += (z > 4 ? 0.25 : 1)) { const [, y] = pr([0, g]); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (const r of rings) { c.beginPath(); r.forEach((p, i) => { const [x, y] = pr(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = '#1e1f21'; c.fill(); c.strokeStyle = '#4a4740'; c.lineWidth = 1.5; c.stroke(); }
  const pin = (p, name, a = 1, col = TXT, pulse = false, right = true) => {
    const [x, y] = pr(p); c.save(); c.globalAlpha *= a;
    if (pulse) { const q = (lt * 0.8) % 1; c.strokeStyle = RED; c.globalAlpha *= 1 - q; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + q * 50, 0, 7); c.stroke(); c.globalAlpha /= Math.max(0.01, 1 - q); }
    c.fillStyle = col; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
    c.font = '700 34px "Oswald"'; c.letterSpacing = '3px'; c.textAlign = right ? 'left' : 'right'; c.fillText(name, x + (right ? 22 : -22), y + 12); c.restore();
  };
  const path = (pts, prog, col = RED, lw = 5, dash) => {
    const sp = pts.map(pr); let len = 0; const seg = []; for (let i = 1; i < sp.length; i++) { const d = Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]); seg.push(d); len += d; }
    let rem = len * clamp01(prog); c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(...sp[0]); let tip = sp[0];
    for (let i = 1; i < sp.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); tip = [lerp(sp[i - 1][0], sp[i][0], f), lerp(sp[i - 1][1], sp[i][1], f)]; c.lineTo(...tip); rem -= seg[i - 1]; }
    c.stroke(); c.restore(); return tip;
  };
  const along = (pts, prog) => { const sp = pts; let len = 0; const sg = []; for (let i = 1; i < sp.length; i++) { const d = Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]); sg.push(d); len += d; } let rem = len * prog; for (let i = 1; i < sp.length; i++) { if (rem <= sg[i - 1]) { const f = rem / sg[i - 1]; return [lerp(sp[i - 1][0], sp[i][0], f), lerp(sp[i - 1][1], sp[i][1], f)]; } rem -= sg[i - 1]; } return sp[sp.length - 1]; };
  const ph = v.phase, pg = easeInOut(clamp01((lt - 0.4) / Math.max(1, dur - 1.2)));
  if (ph === 'portland') { pin(P.pdx, 'PORTLAND', 1, TXT, true); pin(P.sea, 'SEATTLE', 0.5); }
  if (ph === 'route_sea') { pin(P.pdx, 'PORTLAND'); pin(P.sea, 'SEATTLE'); const tip = path([P.pdx, [-122.7, 46.5], P.sea], pg); c.fillStyle = RED; c.beginPath(); c.arc(...tip, 10, 0, 7); c.fill(); }
  if (ph === 'circle') { const pts = []; for (let a = 0; a <= 4 * Math.PI; a += 0.08) pts.push([-122.45 + 0.28 * Math.cos(a), 47.62 + 0.18 * Math.sin(a)]); pin(P.sea, 'SEA-TAC', 1, TXT, false, false); const tip = path(pts, clamp01(lt / dur), RED, 4, [10, 10]); c.fillStyle = RED; c.beginPath(); c.arc(...tip, 10, 0, 7); c.fill(); mono(c, 'PUGET SOUND · ~2 HOURS CIRCLING', W / 2, 160, 36, GOLD); }
  if (ph === 'seattle') pin(P.sea, 'SEA-TAC · 5:46 PM', 1, TXT, true);
  if (ph === 'mexico') { pin(P.sea, 'SEATTLE'); const [sx, sy] = pr(P.sea); const p = easeOut(clamp01(lt / 1.6)); c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 120 * p, lerp(sy, H + 40, p)); c.stroke(); c.restore(); if (lt > 1.2) big(c, 'TOWARD MEXICO CITY ↓', W - 420, H - 230, 64, RED, clamp01(lt - 1.2), 4); }
  if (ph === 'chase') {
    pin(P.sea, 'SEATTLE', 0.6); const p = lerp(0.02, 0.17, clamp01(lt / dur)); path(ROUTE, p, 'rgba(210,58,46,0.5)', 4);
    const pl = pr(along(ROUTE, p)); c.fillStyle = RED; c.beginPath(); c.arc(...pl, 12, 0, 7); c.fill(); mono(c, 'FLIGHT 305', pl[0] + 26, pl[1] + 8, 30, RED, 1, 'left', true);
    for (const [o, ph2] of [[0.025, 0], [0.04, 2]]) { const q = pr(along(ROUTE, Math.max(0, p - o))); const sx = Math.sin(lt * 1.3 + ph2) * 60; c.fillStyle = BLUE; c.beginPath(); c.arc(q[0] + sx, q[1], 8, 0, 7); c.fill(); }
    mono(c, '● F-106 FIGHTERS & T-33 TRAINER FOLLOWING', W / 2, H - 200, 32, BLUE);
  }
  if (ph === 'reno') { pin(P.sea, 'SEATTLE'); pin(P.pdx, 'PORTLAND', 0.6, TXT, false, false); pin(P.reno, 'RENO · 11:02 PM'); path(ROUTE, pg); }
  if (ph === 'jumpzone' || ph === 'tinabar') {
    path(ROUTE.slice(0, 4), 1, 'rgba(210,58,46,0.6)', 5);
    const [ex, ey] = pr([-122.6, 45.98]);
    if (ph === 'jumpzone' || v.zone) { c.save(); c.fillStyle = 'rgba(210,58,46,0.16)'; c.strokeStyle = RED; c.setLineDash([12, 10]); c.lineWidth = 3; c.beginPath(); c.ellipse(ex, ey, 0.13 * Math.cos(Math.PI / 4) * 95 * zz * 1.4, 0.12 * 95 * zz, 0, 0, 7); c.fill(); c.stroke(); c.restore(); mono(c, 'LIKELY DROP ZONE', ex, ey - 0.13 * 95 * zz - 20, 30, RED, 1, 'center', true); }
    const [mx, my] = pr(P.merwin); c.fillStyle = BLUE; c.beginPath(); c.ellipse(mx, my, 0.09 * 95 * zz * 0.7, 0.012 * 95 * zz, -0.15, 0, 7); c.fill();
    mono(c, 'LAKE MERWIN', mx, my + 50, 30, BLUE);
    pin(P.pdx, 'PORTLAND', 0.7, TXT, false, false);
    if (v.pin === 'LAKE MERWIN') pin(P.merwin, '', 1, RED, true);
    if (v.pin === '1978 FIND' || v.pin === 'PLACARD') pin(P.plac, v.pin === 'PLACARD' ? 'PLACARD FOUND · 1978' : 'DEER HUNTER · 1978', 1, GOLD, true);
    if (ph === 'tinabar') { pin(P.tina, 'TINA BAR · 1980', 1, GOLD, true, false); if (v.zone) { const [tx, ty] = pr(P.tina); c.save(); c.strokeStyle = GOLD; c.setLineDash([8, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(ex, ey); c.lineTo(tx, ty); c.stroke(); c.restore(); } mono(c, 'COLUMBIA RIVER', W / 2 - 360, pr(P.tina)[1] + 150, 30, BLUE); }
  }
}

// ---------- vector props ----------
function plane727(c, x, y, s, {stairs = 0, pitch = 0, lights = false, cabinFig = 0, flip = false} = {}) {
  c.save(); c.translate(x, y); c.rotate(pitch); c.scale(flip ? -s : s, s);
  if (stairs > 0) { c.save(); c.translate(250, 38); c.rotate(stairs * 0.55); c.fillStyle = '#8f8a80'; c.fillRect(0, -6, 230, 14); for (let i = 1; i < 9; i++) { c.fillStyle = '#5c5850'; c.fillRect(i * 25, -6, 4, 14); } c.restore(); }
  c.fillStyle = '#d8d3c9'; c.beginPath(); c.moveTo(-520, 10); c.quadraticCurveTo(-560, -10, -500, -40); c.lineTo(330, -40); c.quadraticCurveTo(420, -38, 470, -20); c.lineTo(470, 0); c.quadraticCurveTo(380, 40, 250, 40); c.lineTo(-480, 40); c.quadraticCurveTo(-540, 34, -520, 10); c.fill();
  poly(c, [[300, -40], [360, -40], [450, -200], [400, -200]], '#c9c3b8'); poly(c, [[380, -205], [470, -205], [480, -190], [370, -190]], RED);
  c.fillStyle = '#b5afa4'; c.beginPath(); c.roundRect(300, -62, 150, 34, 16); c.fill();
  poly(c, [[-80, 15], [60, 15], [-40, 70], [-150, 70]], '#a49e93');
  c.fillStyle = '#3a3a3a'; for (let i = 0; i < 26; i++) { c.beginPath(); c.roundRect(-430 + i * 27, -22, 13, 16, 4); c.fill(); }
  c.fillStyle = RED; c.fillRect(-500, -2, 950, 6);
  if (lights) { c.fillStyle = lt0 % 1 < 0.5 ? '#ff4040' : '#401010'; c.beginPath(); c.arc(-60, -46, 6, 0, 7); c.fill(); }
  if (cabinFig) { c.fillStyle = TXT; c.globalAlpha *= cabinFig; c.beginPath(); c.arc(240, -18, 9, 0, 7); c.fill(); c.fillRect(234, -10, 12, 30); }
  c.restore();
}
let lt0 = 0;
function callout(c, x1, y1, x2, y2, s, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(x1, y1, 6, 0, 7); c.fill(); c.restore(); mono(c, s, x2, y2 + (y2 < y1 ? -14 : 36), 32, GOLD, a, 'center', true); }
const stars = [...Array(70)].map((_, i) => [(i * 397) % 1920, (i * 211) % 620]);
function night(c, rain = 0, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(0.7, '#10141d'); g.addColorStop(1, '#191a1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.4)'; for (const [x, y] of stars) { c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill(); }
  if (rain) { c.strokeStyle = `rgba(180,190,210,${0.25 * rain})`; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 160; i++) { const x = (i * 977 + t * 900) % (W + 200) - 100, y = (i * 613 + t * 2200) % H; c.moveTo(x, y); c.lineTo(x - 14, y + 40); } c.stroke(); }
}
function forest(c) { c.fillStyle = '#07080a'; c.beginPath(); c.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 30) c.lineTo(x, 960 - ((x * 7) % 50) - (x % 60 < 30 ? 30 : 0)); c.lineTo(1920, 1080); c.fill(); }
function chute(c, x, y, s, col, {sewn = false, alpha = 1} = {}) {
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-90, 0); c.quadraticCurveTo(0, -140, 90, 0); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.04)'; c.fill(); c.stroke();
  c.lineWidth = 2; for (const xx of [-90, -30, 30, 90]) { c.beginPath(); c.moveTo(xx, 0); c.lineTo(0, 120); c.stroke(); }
  c.fillStyle = col; c.fillRect(-16, 115, 32, 40);
  if (sewn) { c.strokeStyle = RED; c.lineWidth = 4; for (let i = -70; i <= 70; i += 20) { c.beginPath(); c.moveTo(i - 8, -40); c.lineTo(i + 8, -20); c.stroke(); } }
  c.restore();
}
const FILL = 'THE SUBJECT LETTER CIPHER CHRONICLE SYMBOLS VALLEJO INVESTIGATORS REPORTED STATED INQUIRY SUSPECT FILE INTERVIEWED REFERENCE ENVELOPE POSTMARK HANDWRITING EXAMINER SAN FRANCISCO DEPARTMENT CASE NOVEMBER UNKNOWN ANALYSIS'.split(' ');
const MATCH_CUTS = (() => { const ts = [0]; let d = 0.27; while (ts[ts.length - 1] < 2.7) { ts.push(ts[ts.length - 1] + d); d = Math.max(0.067, d * 0.85); } return ts; })();
const matchIdx = (lt) => { let k = 0; while (k + 1 < MATCH_CUTS.length && MATCH_CUTS[k + 1] <= lt) k++; return k; };
const SER = [...Array(40)].map((_, i) => `L ${String(10000000 + ((i * 7919 * 13) % 89999999)).slice(0, 8)} ${'ABCDEFGHJK'[i % 10]}`);

// ---------- scenes ----------
const S = {
  photo: (c, lt, v, d) => { const kb = v.kb || [1.05, 1.18, [0, 0], [-2, 0]]; const e = settle(lt); c.save(); c.translate(0, 60 * (1 - e)); if (e < 0.97) c.filter = `blur(${(24 * (1 - e)).toFixed(1)}px)`;
    kenBurns(c, IM[v.img], lt / d, {from: kb[0] + 0.04 * (1 - e), to: kb[1], fx: kb[2], tx: kb[3]}); c.restore(); if (v.focus) focusMark(c, v.focus[0] * W, v.focus[1] * H, v.focus[2] * W, lt); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, H); label(c, v.label, lt); if (v.title) { const [a, dy] = rise(lt, 0.4); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 30; big(c, v.title, W / 2, 560 + dy, 150, TXT, a, 6); c.restore(); } },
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
  num: (c, lt, v, d) => { if (v.bg) { S[v.bg.t](c, lt, v.bg, d); c.fillStyle = 'rgba(8,8,10,0.62)'; c.fillRect(0, 0, W, H); } else bg(c); const n = counter(lt, v.value, Math.min(1.6, d * 0.5)); const s = (v.prefix || '') + fmt(n) + (v.suffix || ''); big(c, s, W / 2, 590, Math.min(300, 2200 / (s.length * 0.62)), TXT, clamp01(lt / 0.2), 4); const [a, dy] = rise(lt, 0.6); mono(c, v.caption, W / 2, 720 + dy, 44, GOLD, a, 'center', true); },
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
  suspectgrid: (c, lt, v, d) => {
    bg(c); const cols = 40, rows = 20, cw = 40, ch = 34, x0 = W / 2 - (cols * cw) / 2, y0 = 150; const shown = counter(lt, 800, Math.min(2, d * 0.45));
    const fade = v.left ? clamp01((lt - 2.2) / 1) : 0;
    for (let i = 0; i < shown; i++) { const x = x0 + (i % cols) * cw + 20, y = y0 + Math.floor(i / cols) * ch; const keep = v.left && (i * 37) % 800 < v.left; c.fillStyle = keep ? lerpCol(fade) : `rgba(236,231,223,${0.75 - 0.6 * fade})`; c.beginPath(); c.arc(x, y + 8, 6, 0, 7); c.fill(); c.fillRect(x - 7, y + 15, 14, 12); }
    text(c, v.left && fade > 0.5 ? `~${v.left} REMAINED` : `${fmt(shown)} SUSPECTS`, W / 2, 900, {size: 80, color: v.left && fade > 0.5 ? RED : TXT, track: 4});
  },
  jump: (c, lt, v, d) => { night(c, 1, lt); forest(c); const ja = Math.min(2.2, d * 0.35); const px = lerp(100, 2300, lt / Math.max(d, 6)); plane727(c, px, 300, 0.32, {stairs: 1, flip: true}); const jx = lerp(100, 2300, ja / Math.max(d, 6)) - 150; if (lt >= ja) { const f = lt - ja; c.save(); c.translate(jx + f * 25, 330 + Math.min(f * 240, 560)); c.fillStyle = TXT; c.strokeStyle = TXT; if (f > 1) { c.lineWidth = 4; c.beginPath(); c.moveTo(-40, -10); c.quadraticCurveTo(0, -70, 40, -10); c.closePath(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-40, -10); c.lineTo(0, 30); c.moveTo(40, -10); c.lineTo(0, 30); c.stroke(); } c.beginPath(); c.arc(0, 34, 7, 0, 7); c.fill(); c.restore(); } mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); },
  map: drawMap,
  seat: (c, lt, v, d) => {
    bg(c); const x0 = 360, y0 = 260; mono(c, 'NORTHWEST ORIENT 727 · REAR CABIN', W / 2, 200, 34, MUT, 1, 'center', true);
    c.save(); c.strokeStyle = '#555'; c.lineWidth = 4; c.beginPath(); c.roundRect(x0 - 60, y0, 1260, 520, 200); c.stroke(); c.restore();
    for (let r = 0; r < 6; r++) for (let s = 0; s < 6; s++) { const x = x0 + 60 + r * 190, y = y0 + 60 + s * 70 + (s > 2 ? 40 : 0); const hot = r === 5 && s === 4; c.fillStyle = hot ? (v.empty ? `rgba(210,58,46,${0.5 + 0.5 * Math.sin(lt * 4)})` : RED) : '#3a3a3c'; c.beginPath(); c.roundRect(x, y, 120, 54, 10); c.fill(); if (hot) { mono(c, '18-E', x + 60, y - 14 + (s > 2 ? 0 : 0), 30, RED, 1, 'center', true); if (!v.empty) { c.fillStyle = TXT; c.beginPath(); c.arc(x + 60, y + 27, 16, 0, 7); c.fill(); } } }
    mono(c, 'ROWS 13–18 · AFT STAIR →', W / 2, 860, 32, MUT); if (v.stamp) stamp(c, v.stamp, W / 2, 520, lt - 0.8, {size: 150});
  },
  note: (c, lt, v, d) => {
    bg(c); const sc = lerp(1, 1.05, clamp01(lt / 8)); c.save(); c.translate(W / 2, 470 + 50 * (1 - easeOut(clamp01(lt / 0.5)))); c.rotate(-0.03); c.scale(sc, sc);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.fillStyle = '#f3efe2'; c.fillRect(-520, -300, 1040, 600); c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(95,143,176,0.35)'; c.lineWidth = 2; for (let y = -200; y < 300; y += 70) { c.beginPath(); c.moveTo(-500, y); c.lineTo(500, y); c.stroke(); }
    const lines = v.demands ? ['$200,000 IN NEGOTIABLE', 'AMERICAN CURRENCY', '4 PARACHUTES', 'FUEL TRUCK AT SEATTLE'] : ['MISS —', 'I HAVE A BOMB IN MY', 'BRIEFCASE AND WANT', 'YOU TO SIT BY ME.'];
    const total = lines.join('').length, shown = Math.floor(clamp01((lt - 0.2) / Math.min(2.5, d * 0.6)) * total); let acc = 0;
    c.font = '700 64px "Courier Prime Bold"'; c.fillStyle = '#1d2a4a'; c.textAlign = 'left';
    lines.forEach((s, i) => { const k = Math.max(0, Math.min(s.length, shown - acc)); c.fillText(s.slice(0, k), -460, -215 + i * 140 * (lines.length > 3 ? 0.9 : 1)); acc += s.length; });
    if (v.highlight) { c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(-160, -60); c.lineTo(-160 + 340 * easeOut(clamp01((lt - 2.2) / 0.5)), -60); c.stroke(); }
    c.restore(); mono(c, 'RECREATION · THE ORIGINAL NOTE WAS NEVER RECOVERED', W / 2, 870, 28, MUT);
  },
  briefcase: (c, lt, v, d) => {
    bg(c); const op = easeOut(clamp01((lt - 0.4) / 1.2)); c.save(); c.translate(W / 2, 640);
    c.fillStyle = '#16171a'; c.fillRect(-380, -40, 760, 260); c.strokeStyle = '#444'; c.lineWidth = 4; c.strokeRect(-380, -40, 760, 260);
    if (op > 0.2) { for (let i = 0; i < 8; i++) { c.fillStyle = '#9c2a22'; c.beginPath(); c.roundRect(-330 + i * 72, 10, 54, 170, 10); c.fill(); } c.fillStyle = '#2d2f33'; c.fillRect(250, 30, 100, 150); c.strokeStyle = '#c7a24a'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-300 + i * 100, 40); c.bezierCurveTo(-200 + i * 80, -10, 200, 90 + i * 10, 270, 60); c.stroke(); } }
    c.save(); c.translate(0, -40); c.scale(1, Math.cos(op * 1.25)); c.fillStyle = '#1e1f23'; c.fillRect(-380, -260, 760, 260); c.strokeStyle = '#444'; c.strokeRect(-380, -260, 760, 260); c.restore();
    c.restore(); mono(c, 'ILLUSTRATION · AS DESCRIBED BY THE FLIGHT ATTENDANT', W / 2, 960, 26, MUT);
  },
  chutes: (c, lt, v, d) => {
    bg(c); const items = [['MAIN', 0], ['MAIN', 1], ['RESERVE', 2], ['RESERVE', 3]];
    items.forEach(([nm, i]) => { const [a, dy] = rise(lt, 0.1 + i * 0.25); const x = 390 + i * 380; const dummy = v.dummy && i === 3; const taken = v.taken && (i === 0 || i === 3);
      chute(c, x, 380 + dy, 1.4, dummy ? RED : TXT, {sewn: dummy && lt > 0.8, alpha: a * (taken ? 0.3 + 0.7 * (1 - clamp01((lt - 1.2) / 0.6)) : 1)});
      mono(c, nm, x, 680 + dy, 40, dummy ? RED : TXT, a, 'center', true);
      if (dummy) mono(c, 'TRAINING DUMMY · SEWN SHUT', x - 60, 740 + dy, 28, RED, clamp01(lt - 0.8), 'center', true);
      if (taken) mono(c, 'TAKEN', x, 200, 44, GOLD, clamp01((lt - 1.2) / 0.5), 'center', true);
      else if (v.taken) mono(c, 'LEFT ON PLANE', x, 200, 34, MUT, clamp01((lt - 1.2) / 0.5), 'center', true); });
  },
  bills: (c, lt, v, d) => {
    bg(c); const n = Math.floor(easeOut(clamp01(lt / Math.min(3, d * 0.7))) * 120);
    for (let i = 0; i < n; i++) { const x = 300 + (i % 12) * 112 + ((i * 13) % 9), y = 200 + Math.floor(i / 12) * 52 + ((i * 7) % 6); c.save(); c.translate(x, y); c.rotate(((i * 37) % 11 - 5) / 100); c.fillStyle = '#5a6b52'; c.fillRect(0, 0, 100, 44); c.strokeStyle = '#8fa184'; c.lineWidth = 2; c.strokeRect(5, 5, 90, 34); c.fillStyle = '#c8d3bc'; c.font = '700 20px "Oswald"'; c.fillText('20', 10, 30); c.restore(); }
    if (v.bag) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, 560); c.fillStyle = '#b8ac8e'; c.beginPath(); c.moveTo(-200, -160); c.quadraticCurveTo(-260, 220, 0, 230); c.quadraticCurveTo(260, 220, 200, -160); c.closePath(); c.fill(); c.fillStyle = INK; c.font = '700 60px "Oswald"'; c.textAlign = 'center'; c.fillText('$200,000', 0, 70); c.restore(); }
    else big(c, fmt(Math.round((n / 120) * 10000)) + ' × $20', W / 2, 900, 90, TXT, 1, 4);
  },
  serials: (c, lt, v, d) => {
    c.fillStyle = '#121108'; c.fillRect(0, 0, W, H); const off = (lt * 40) % 64;
    c.save(); c.font = '400 44px "Courier Prime"'; c.textAlign = 'left';
    for (let i = 0; i < 20; i++) { const y = 120 + i * 64 - off; c.fillStyle = 'rgba(232,214,160,0.55)'; c.fillText(SER[i % 40], 260, y); c.fillText(SER[(i + 17) % 40], 1060, y); }
    c.restore(); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 0, W, H);
    mono(c, 'FBI MICROFILM · 10,000 SERIAL NUMBERS RECORDED', W / 2, 140, 34, GOLD, 1, 'center', true);
    if (v.highlight) { const a = clamp01((lt - 0.6) / 0.4); c.save(); c.globalAlpha *= a; c.strokeStyle = RED; c.lineWidth = 6; c.strokeRect(230, 470, 560, 70); c.restore(); mono(c, 'LOGGED', 510, 610, 44, RED, a, 'center', true); }
    mono(c, 'SERIAL NUMBERS ILLUSTRATIVE', W - 90, H - 40, 22, MUT, 0.8, 'right');
  },
  plane: (c, lt, v, d) => {
    const m = v.mode; lt0 = lt;
    if (m === 'night') { night(c, 0.6, lt); c.fillStyle = '#121315'; c.fillRect(0, 760, W, 320); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#e9c46a' : '#555'; c.beginPath(); c.arc(100 + i * 160, 800, 5, 0, 7); c.fill(); } plane727(c, W / 2, 680, 1.15, {lights: true}); mono(c, 'SEA-TAC · REMOTE RUNWAY · ILLUSTRATION', W / 2, 960, 28, MUT); return; }
    if (m === 'sled') { night(c, 0, lt); const pt = lt > d * 0.45 ? -0.06 * Math.exp(-(lt - d * 0.45) * 3) * Math.sin((lt - d * 0.45) * 12) - 0.05 * Math.exp(-(lt - d * 0.45) * 2) : 0; plane727(c, W / 2 - 100, 420, 1, {stairs: 1, pitch: pt}); const f = Math.max(0, lt - d * 0.45); if (f > 0 || lt < d * 0.45) { const sx = W / 2 - 100 + 330 + f * 80, sy = 470 + f * f * 300; c.fillStyle = GOLD; c.fillRect(sx, sy, 60, 30); } mono(c, '200 LB SLED DROPPED FROM THE AFT STAIRS · TEST FLIGHT', W / 2, 900, 32, GOLD, 1, 'center', true); return; }
    bg(c); const stairs = m === 'stairs' ? easeInOut(clamp01((lt - 0.5) / 2)) : (m === 'level' || m === 'alone' || m === 'settings') ? 1 : 0;
    let pitch = 0; if (m === 'level') pitch = -0.08 * Math.exp(-lt * 1.2) * Math.cos(lt * 5);
    plane727(c, W / 2 - 80, 470, 1.25, {stairs, pitch, cabinFig: m === 'alone' ? 1 : 0});
    if (m === 'stairs') { mono(c, 'AFT AIRSTAIR · BOEING 727', W / 2, 850, 40, GOLD, clamp01(lt / 0.5), 'center', true); }
    if (m === 'alone') { mono(c, 'COCKPIT CREW + MUCKLOW', W / 2 - 600, 330, 32, MUT, 1, 'center', true); mono(c, 'COOPER · ALONE', W / 2 + 230, 330, 34, RED, clamp01((lt - 0.5)), 'center', true); }
    if (m === 'settings') { const st = Math.min(0.7, d / 5); callout(c, W / 2 - 130, 560, W / 2 - 420, 760, 'GEAR DOWN', clamp01((lt - 0.3) / 0.3)); callout(c, W / 2 - 160, 540, W / 2 - 160, 860, 'FLAPS 15°', clamp01((lt - 0.3 - st) / 0.3)); callout(c, W / 2 + 280, 520, W / 2 + 420, 800, 'AFT STAIRS', clamp01((lt - 0.3 - 2 * st) / 0.3)); callout(c, W / 2 - 500, 430, W / 2 - 560, 250, 'UNPRESSURIZED', clamp01((lt - 0.3 - 3 * st) / 0.3)); callout(c, W / 2 + 150, 410, W / 2 + 300, 230, 'LOW & SLOW', clamp01((lt - 0.3 - 4 * st) / 0.3)); }
    if (m === 'level') mono(c, '8:13 PM · TAIL JOLTS UPWARD', W / 2, 850, 40, RED, 1, 'center', true);
  },
  gauge: (c, lt, v, d) => {
    bg(c); const cx = W / 2, cy = 500, r = 300; const alt = v.kind === 'alt';
    c.save(); c.strokeStyle = TXT; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; c.lineWidth = 6; c.beginPath(); c.moveTo(cx + Math.sin(a) * (r - 40), cy - Math.cos(a) * (r - 40)); c.lineTo(cx + Math.sin(a) * (r - 10), cy - Math.cos(a) * (r - 10)); c.stroke(); c.font = '700 44px "Oswald"'; c.fillStyle = TXT; c.textAlign = 'center'; c.fillText(String(i), cx + Math.sin(a) * (r - 85), cy - Math.cos(a) * (r - 85) + 15); }
    const tgt = alt ? 0.95 : 0.25; const val = lerp(alt ? 3.5 : 6, tgt * 10, easeOut(clamp01(lt / 1.6))) / 10; const a = val * 2 * Math.PI;
    c.strokeStyle = RED; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * (r - 60), cy - Math.cos(a) * (r - 60)); c.stroke(); c.fillStyle = TXT; c.beginPath(); c.arc(cx, cy, 18, 0, 7); c.fill(); c.restore();
    mono(c, alt ? 'ALTITUDE ×1000 FT' : 'AIRSPEED', cx, cy + 120, 30, MUT, 1, 'center', true);
    big(c, alt ? 'BELOW 10,000 FT' : 'AS SLOW AS POSSIBLE', W / 2, 940, 80, GOLD, clamp01((lt - 0.8) / 0.4), 4);
  },
  suspect: (c, lt, v, d) => {
    bg(c); c.save(); c.translate(W / 2 - 380, 470 + 50 * (1 - easeOut(clamp01(lt / 0.5)))); c.rotate(-0.03); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.fillStyle = PAPER; c.fillRect(-260, -330, 520, 660); c.shadowColor = 'transparent';
    c.fillStyle = '#3a3835'; c.fillRect(-220, -290, 440, 470); c.fillStyle = '#1c1b19'; c.beginPath(); c.arc(0, -110, 95, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 150, 170, 140, 0, Math.PI, 0); c.fill(); c.font = '700 160px "Oswald"'; c.fillStyle = '#55524c'; c.textAlign = 'center'; c.fillText('?', 0, -60);
    c.font = '400 30px "Courier Prime"'; c.fillStyle = INK; c.fillText('SUSPECT FILE', 0, 260); c.restore();
    let [a, dy] = rise(lt, 0.2); big(c, v.name, 1300, 470 + dy, 96, TXT, a, 4); [a, dy] = rise(lt, 0.6); mono(c, v.note, 1300, 560 + dy, 34, GOLD, a, 'center', true);
    if (v.stamp) stamp(c, v.stamp, W / 2 - 380, 470, lt - 1, {size: 120, rot: -10});
  },
  placard: (c, lt, v, d) => {
    bg(c); c.save(); c.translate(W / 2, 470 + 50 * (1 - easeOut(clamp01(lt / 0.5)))); c.rotate(0.04); c.scale(lerp(1, 1.06, clamp01(lt / 6)), lerp(1, 1.06, clamp01(lt / 6)));
    const g = c.createLinearGradient(-500, -220, 500, 220); g.addColorStop(0, '#a9a69c'); g.addColorStop(0.5, '#d4d1c6'); g.addColorStop(1, '#8e8b81'); c.fillStyle = g; c.beginPath(); c.roundRect(-500, -220, 1000, 440, 20); c.fill();
    c.fillStyle = '#2a2a2a'; for (const [x, y] of [[-460, -180], [460, -180], [-460, 180], [460, 180]]) { c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
    c.font = '700 60px "Oswald"'; c.textAlign = 'center'; c.fillStyle = '#222'; c.fillText('AFT STAIR', 0, -90); c.font = '400 38px "Courier Prime"'; c.fillText('OPERATING INSTRUCTIONS', 0, -20);
    c.fillStyle = 'rgba(40,40,40,0.5)'; for (let i = 0; i < 3; i++) c.fillRect(-380, 40 + i * 50, 760 - i * 120, 18); c.restore();
    mono(c, 'ILLUSTRATION · FOUND BY A DEER HUNTER, 1978', W / 2, 860, 30, MUT);
  },
  tie: (c, lt, v, d) => {
    bg(c); c.fillStyle = '#26282c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,0.015)'; c.fillRect(0, i * 18, W, 2); }
    const sc = v.zoom ? lerp(1, 1.7, easeInOut(clamp01(lt / d))) : lerp(1, 1.08, clamp01(lt / d)); c.save(); c.translate(W / 2, 430); c.scale(sc, sc); c.rotate(0.12);
    c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 40; c.fillStyle = '#0c0c0e'; c.beginPath(); c.moveTo(-50, -330); c.lineTo(50, -330); c.lineTo(36, -250); c.lineTo(85, 290); c.lineTo(0, 360); c.lineTo(-85, 290); c.lineTo(-36, -250); c.closePath(); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#0a0a0b'; c.beginPath(); c.moveTo(-60, -360); c.lineTo(60, -360); c.lineTo(40, -270); c.lineTo(-40, -270); c.closePath(); c.fill();
    const gg = c.createLinearGradient(-130, 0, 130, 0); gg.addColorStop(0, '#8a6d2e'); gg.addColorStop(0.5, '#e5c76b'); gg.addColorStop(1, '#8a6d2e'); c.fillStyle = gg; c.fillRect(-130, -20, 260, 26); c.fillStyle = '#efe6d8'; c.beginPath(); c.arc(0, -7, 14, 0, 7); c.fill();
    c.restore(); if (!v.zoom) mono(c, 'EVIDENCE · CLIP-ON TIE & TIE CLIP, SEAT 18-E · ILLUSTRATION', W / 2, 920, 28, MUT);
    if (v.zoom) { const a = clamp01((lt - d * 0.5) / 0.6); c.save(); c.globalAlpha *= a; c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.arc(W / 2 + 40, 520, 170, 0, 7); c.stroke(); c.restore(); }
  },
  particles: (c, lt, v, d) => {
    c.fillStyle = '#060607'; c.fillRect(0, 0, W, H); const cx = W / 2 - 250, cy = 500, r = 380;
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.fillStyle = '#2a2b2e'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 10; c.beginPath(); c.moveTo(cx - r, cy - r + i * 22); c.lineTo(cx + r, cy - r + i * 22 + 60); c.stroke(); }
    const kinds = [['#e8e8f0', 'TITANIUM'], ['#c9a43e', 'SPORES'], ['#9aa0a8', 'METALS']];
    for (let i = 0; i < 90; i++) { const k = i % 3; const a = clamp01((lt - 0.3 - (i % 30) * 0.05) / 0.3); const x = cx + ((i * 151) % (2 * r)) - r, y = cy + ((i * 263) % (2 * r)) - r; c.globalAlpha = a; c.fillStyle = kinds[k][0]; c.beginPath(); if (k === 1) c.arc(x, y, 9, 0, 7); else c.rect(x, y, k === 0 ? 7 : 5, k === 0 ? 7 : 5); c.fill(); }
    c.restore(); c.strokeStyle = '#555'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    kinds.forEach(([col, nm], i) => { const [a, dy] = rise(lt, 0.8 + i * 0.4); c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fillRect(1260, 380 + i * 110 + dy - 30, 36, 36); c.restore(); text(c, nm, 1320, 380 + i * 110 + dy, {size: 64, color: i === 0 ? GOLD : TXT, alpha: a, align: 'left', track: 4}); });
    c.textAlign = 'center'; mono(c, v.label ? 'PURE TITANIUM IN 1971: AEROSPACE & CHEMICAL PLANTS' : 'ELECTRON MICROSCOPE VIEW · ILLUSTRATION', W / 2, 960, 30, v.label ? GOLD : MUT, 1, 'center', true);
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
    bg(c); let [a, dy] = rise(lt, 0.2); mono(c, 'CASE STATUS: UNSOLVED', W / 2, 320 + dy, 40, RED, a, 'center', true);
    [a, dy] = rise(lt, 0.5); big(c, 'THE FILEROOM', W / 2, 520 + dy, 170, TXT, a, 8);
    [a, dy] = rise(lt, 1.0); c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.beginPath(); c.roundRect(W / 2 - 230, 620 + dy, 460, 110, 14); c.fill(); c.restore(); big(c, 'SUBSCRIBE', W / 2, 700 + dy, 70, '#fff', a, 6);
    mono(c, 'WHAT DO YOU THINK HAPPENED? TELL US IN THE COMMENTS.', W / 2, 840, 34, GOLD, clamp01(lt - 1.6), 'center', true);
  },
};
function lerpCol(f) { return `rgba(${Math.round(lerp(236, 210, f))},${Math.round(lerp(231, 58, f))},${Math.round(lerp(223, 46, f))},1)`; }

// ---------- illustrated scenes (v4): every sentence gets a picture, not a slide of text ----------
const NAVY = '#1b2230', SIL = '#0e1117', SKIN = '#2a2f3a';
function person(c, x, y, h, o = {}) {
  const col = o.col || SIL, ph = o.walk, sw = ph == null ? 0 : Math.sin(ph) * 0.38, f = o.face === 'left' ? -1 : 1;
  const r = h * 0.075, sh = y - h * 0.8, hip = y - h * 0.46;
  c.save(); c.translate(x, 0); c.scale(f, 1); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  // legs
  c.lineWidth = h * 0.075; for (const s of [sw, -sw]) { c.beginPath(); c.moveTo(0, hip); c.lineTo(Math.sin(s) * h * 0.46, hip + Math.cos(s) * h * 0.46); c.stroke(); }
  // torso / coat
  const bot = o.coat ? y - h * 0.24 : hip + h * 0.02, tw = h * 0.13, bw = o.coat ? h * 0.15 : h * 0.1;
  c.beginPath(); c.moveTo(-tw, sh); c.lineTo(tw, sh); c.lineTo(bw, bot); c.lineTo(-bw, bot); c.closePath(); c.fill();
  if (o.skirt) { c.beginPath(); c.moveTo(-h * 0.1, hip - h * 0.04); c.lineTo(h * 0.1, hip - h * 0.04); c.lineTo(h * 0.15, y - h * 0.22); c.lineTo(-h * 0.15, y - h * 0.22); c.closePath(); c.fill(); }
  // arms
  c.lineWidth = h * 0.06; const as = ph == null ? (o.armUp ? -1.9 : 0.12) : -sw * 0.8;
  c.beginPath(); c.moveTo(tw * 0.8, sh + h * 0.03); c.lineTo(tw * 0.8 + Math.sin(as) * h * 0.34, sh + h * 0.03 + Math.cos(as) * h * 0.34); c.stroke();
  c.beginPath(); c.moveTo(-tw * 0.8, sh + h * 0.03); c.lineTo(-tw * 0.8 - Math.sin(as) * h * 0.34, sh + h * 0.03 + Math.cos(as) * h * 0.34); c.stroke();
  if (o.shirt) { c.fillStyle = '#e8e4dc'; c.beginPath(); c.moveTo(-h * 0.04, sh); c.lineTo(h * 0.04, sh); c.lineTo(0, sh + h * 0.11); c.fill(); c.fillStyle = '#050505'; c.fillRect(-h * 0.008, sh + h * 0.01, h * 0.016, h * 0.1); }
  if (o.case) { const hx = tw * 0.8 + Math.sin(as) * h * 0.34, hy = sh + h * 0.03 + Math.cos(as) * h * 0.34; c.fillStyle = o.caseCol || '#050608'; c.fillRect(hx - h * 0.08, hy, h * 0.16, h * 0.12); }
  if (o.bag) { c.fillStyle = '#3a2f25'; c.fillRect(-tw - h * 0.1, sh + h * 0.3, h * 0.14, h * 0.16); }
  // head
  c.fillStyle = o.headCol || col; c.beginPath(); c.arc(0, sh - r * 1.25, r, 0, 7); c.fill();
  if (o.hat) { c.fillRect(-r * 1.4, sh - r * 2.1, r * 2.8, r * 0.25); c.fillRect(-r * 0.9, sh - r * 2.9, r * 1.8, r * 0.9); }
  if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = 3; c.beginPath(); c.arc(0, sh - r * 1.25, r + 2, -1.2, 1.2); c.stroke(); }
  c.restore();
}
const crowdSpec = [...Array(16)].map((_, i) => ({d: 0.55 + ((i * 37) % 10) / 22, x0: (i * 263) % 2300 - 200, sp: (i % 2 ? 1 : -1) * (60 + ((i * 17) % 50)), kid: i % 5 === 3, bag: i % 3 === 0, coat: i % 4 === 1, skirt: i % 4 === 2}));
function crowd(c, lt, {y = 900, exclude = -1, dim = 1} = {}) {
  const list = crowdSpec.map((p, i) => ({...p, i})).sort((a, b) => a.d - b.d);
  for (const p of list) { if (p.i === exclude) continue; const h = 360 * p.d * (p.kid ? 0.6 : 1); let x = ((p.x0 + p.sp * lt) % 2400 + 2400) % 2400 - 240;
    const shade = Math.round(lerp(60, 14, (p.d - 0.55) / 0.45) * dim); person(c, x, y - (1 - p.d) * 220, h, {col: `rgb(${shade},${shade + 4},${shade + 12})`, walk: lt * 7 + p.i, face: p.sp > 0 ? 'right' : 'left', bag: p.bag, coat: p.coat, skirt: p.skirt}); }
}
function terminalBg(c, lt, {board = true, plane = true} = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b3545'); g.addColorStop(0.62, '#141a24'); g.addColorStop(1, '#0c0f14'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // window wall with dusk sky
  const sky = c.createLinearGradient(0, 120, 0, 600); sky.addColorStop(0, '#3e4f66'); sky.addColorStop(1, '#a8754e'); c.fillStyle = sky; c.fillRect(0, 120, W, 480);
  if (plane) plane727(c, 1250 + Math.sin(lt * 0.2) * 4, 520, 0.42);
  c.fillStyle = '#0f141c'; for (let x = 0; x <= W; x += 240) c.fillRect(x - 6, 120, 12, 480); c.fillRect(0, 110, W, 20); c.fillRect(0, 590, W, 18);
  c.fillStyle = 'rgba(255,220,170,0.05)'; c.fillRect(0, 610, W, 470);
  for (let x = 0; x < W; x += 160) { c.fillStyle = 'rgba(255,255,255,0.03)'; c.fillRect(x, 610, 2, 470); }
  if (board) flapBoard(c, lt, 120, 150);
}
const FLAP = [['DESTINATION', 'FLT', 'TIME', 'STATUS'], ['SEATTLE', '305', '2:50', 'ON TIME'], ['CHICAGO', '412', '3:10', 'BOARDING'], ['SPOKANE', '227', '3:25', 'ON TIME'], ['BOISE', '118', '3:40', 'DELAYED']];
function flapBoard(c, lt, x, y) {
  c.save(); c.fillStyle = '#07090c'; c.fillRect(x, y, 760, 290); c.strokeStyle = '#333'; c.lineWidth = 4; c.strokeRect(x, y, 760, 290);
  const cols = [x + 24, x + 330, x + 450, x + 580]; const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:';
  FLAP.forEach((row, r) => row.forEach((s, k) => { let out = ''; for (let i = 0; i < s.length; i++) { const done = lt > 0.3 + r * 0.25 + i * 0.05; out += done ? s[i] : A[Math.floor((lt * 30 + i * 7 + r * 3) % A.length)]; }
    c.font = `${r ? 700 : 400} ${r ? 34 : 22}px "${r ? 'Courier Prime Bold' : 'Courier Prime'}"`; c.fillStyle = r === 1 ? '#ffd35a' : r ? '#e8dfc8' : '#8a857c'; c.textAlign = 'left'; c.fillText(out, cols[k], y + 50 + r * 56); }));
  c.restore();
}
function cabinBg(c, lt, {shake = 0, tilt = 0, dark = 0} = {}) {
  c.save(); c.translate(W / 2, H / 2); c.rotate(tilt + Math.sin(lt * 23) * shake * 0.002); c.translate(-W / 2, -H / 2);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a3f48'); g.addColorStop(0.5, '#23272e'); g.addColorStop(1, '#121417'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  const vx = W / 2, vy = 430; // vanishing point
  c.fillStyle = '#16181c'; c.beginPath(); c.moveTo(vx - 70, vy + 40); c.lineTo(vx + 70, vy + 40); c.lineTo(vx + 260, H + 10); c.lineTo(vx - 260, H + 10); c.fill(); // aisle
  c.fillStyle = 'rgba(255,230,180,0.08)'; c.beginPath(); c.moveTo(vx - 300, vy - 120); c.lineTo(vx + 300, vy - 120); c.lineTo(W + 200, -100); c.lineTo(-200, -100); c.fill();
  for (let r = 7; r >= 0; r--) { const k = Math.pow(0.72, r), sy = vy + 40 + (H - vy) * k * 0.85, sh = 260 * k, off = 120 + 700 * k;
    for (const side of [-1, 1]) { for (let s = 0; s < 3; s++) { const sx = vx + side * (off * 0.25 + s * 230 * k + 60 * k); c.fillStyle = r % 2 ? '#2e3a52' : '#2a354b'; c.beginPath(); c.roundRect(sx - 95 * k, sy - sh, 190 * k, sh, 18 * k); c.fill();
      if ((r * 3 + s + (side > 0 ? 1 : 0)) % 3) { c.fillStyle = '#0d0f13'; c.beginPath(); c.arc(sx, sy - sh - 22 * k, 34 * k, 0, 7); c.fill(); } } }
    for (const side of [-1, 1]) { const wx = vx + side * (off * 0.25 + 3 * 230 * k + 40 * k); c.fillStyle = dark ? '#0b0d12' : `rgba(190,170,140,${0.5 * k})`; c.beginPath(); c.roundRect(wx - 26 * k, sy - sh - 70 * k, 52 * k, 80 * k, 20 * k); c.fill(); }
  }
  c.restore();
}
function glass(c, x, y, s, lt) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(200,150,70,0.85)'; c.fillRect(-30, -20, 60, 60); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-36, -70); c.lineTo(-30, 40); c.lineTo(30, 40); c.lineTo(36, -70); c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-20 + i * 8, 30 - ((lt * 60 + i * 23) % 50), 3, 0, 7); c.fill(); } c.restore(); }
function noteCard(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#f2eee2'; c.fillRect(-60, -40, 120, 80); c.strokeStyle = 'rgba(30,40,70,0.7)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-45, -18 + i * 18); c.lineTo(40 - i * 12, -18 + i * 18); c.stroke(); } c.restore(); }
function radioWaves(c, x, y, lt, col = GOLD, n = 4, dir = 0) { for (let i = 0; i < n; i++) { const q = ((lt * 0.9 + i / n) % 1); c.save(); c.globalAlpha *= 1 - q; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 30 + q * 220, dir - 0.7, dir + 0.7); c.stroke(); c.restore(); } }
function bill(c, x, y, rot, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#5c6e53'; c.fillRect(-60, -26, 120, 52); c.strokeStyle = '#9db08f'; c.lineWidth = 2.5; c.strokeRect(-54, -20, 108, 40); c.fillStyle = '#c8d3bc'; c.beginPath(); c.ellipse(0, 0, 15, 17, 0, 0, 7); c.fill(); c.font = '700 16px "Oswald"'; c.textAlign = 'left'; c.fillText('20', -50, -4); c.restore(); }
function overline(c, s, lt, y = 150, col = GOLD) { if (!s) return; mono(c, s, W / 2, y, 36, col, clamp01((lt - 0.2) / 0.4), 'center', true); }

Object.assign(S, {
  terminal: (c, lt, v, d) => {
    terminalBg(c, lt, {board: !v.mode || v.mode === 'crowd' ? !v.noboard : false});
    if (v.mode === 'counter') {
      // counter with agent; Cooper walks in and pays cash
      person(c, 1500, 860, 330, {col: '#232a36', face: 'left', skirt: false, shirt: true});
      c.fillStyle = '#5a1d18'; c.fillRect(980, 700, 820, 220); c.fillStyle = '#c23a2e'; c.fillRect(980, 700, 820, 20); c.font = '700 44px "Oswald"'; c.fillStyle = '#efe6d6'; c.textAlign = 'center'; c.letterSpacing = '6px'; c.fillText('NORTHWEST ORIENT', 1390, 800); c.letterSpacing = '0px';
      const p = easeOut(clamp01(lt / 2.2)); person(c, lerp(-150, 860, p), 960, 420, {col: SIL, walk: p < 1 ? lt * 7 : null, coat: true, shirt: true, case: true});
      if (v.cash && lt > 2.4) { for (let i = 0; i < 5; i++) { const q = easeOut(clamp01((lt - 2.4 - i * 0.18) / 0.4)); if (q > 0) bill(c, lerp(900, 1180 + i * 22, q), 690 - i * 4, -0.1 + i * 0.05, 0.9); } }
      if (v.ticket && lt > 1.6) { const q = easeOut(clamp01((lt - 1.6) / 0.5)); c.save(); c.translate(1240, lerp(700, 640, q)); c.rotate(-0.05); c.fillStyle = '#efe9dc'; c.fillRect(-110, -50, 220, 100); c.fillStyle = RED; c.fillRect(-110, -50, 220, 16); c.font = '700 26px "Courier Prime Bold"'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('FLT 305 · SEA', 0, 0); c.fillText('ONE WAY', 0, 34); c.restore(); }
    } else if (v.mode === 'gate') {
      const icons = ['ID', 'BAG', 'METAL'];
      c.fillStyle = '#0b0e13'; c.fillRect(760, 380, 40, 540); c.fillRect(1120, 380, 40, 540); c.fillRect(760, 360, 400, 40); mono(c, 'GATE 12 · TO ALL FLIGHTS', 960, 350, 30, GOLD, 1, 'center', true);
      const p = clamp01(lt / Math.max(3, d - 0.5)); person(c, lerp(300, 1700, p), 960, 420, {col: SIL, walk: lt * 7, coat: true, shirt: true, case: true});
      icons.forEach((s, i) => { const t0 = 0.5 + i * Math.min(0.9, d / 4); const a = clamp01((lt - t0) / 0.3); const x = 560 + i * 400, y = 230; c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.roundRect(x - 120, y - 60, 240, 120, 16); c.fill(); c.restore(); big(c, s === 'METAL' ? 'SCANNER' : s + ' CHECK', x, y + 18, 44, TXT, a, 3);
        const q = easeOut(clamp01((lt - t0 - 0.3) / 0.3)); if (q > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 100, y - 45); c.lineTo(x - 100 + 200 * q, y - 45 + 90 * q); c.stroke(); c.restore(); } });
    } else { crowd(c, lt, {y: 990}); }
    overline(c, v.over, lt, 90);
  },
  cooper: (c, lt, v, d) => {
    if (v.mode === 'fade') { terminalBg(c, lt * 0.5, {board: false}); crowd(c, lt, {y: 990}); const p = clamp01((lt - 0.6) / Math.max(1.5, d - 1.6)); const x = 900 + lt * 60; person(c, x, 990, 380, {col: SIL, walk: lt * 7, coat: true, case: true, rim: `rgba(210,58,46,${1 - p})`}); c.save(); c.globalAlpha *= 1 - p; c.strokeStyle = RED; c.lineWidth = 5; c.strokeRect(x - 110, 560, 220, 440); c.restore(); overline(c, v.over, lt, 120, TXT); return; }
    bg(c); c.fillStyle = 'rgba(255,255,255,0.03)'; for (let y = 200; y < 1000; y += 40) c.fillRect(0, y, W, 1);
    const cx = v.mode === 'describe' ? 760 : W / 2, sc = lerp(1.04, 1, settle(lt));
    c.save(); c.translate(cx, 980); c.scale(sc, sc); c.translate(-cx, -980);
    const g = c.createRadialGradient(cx, 600, 50, cx, 600, 500); g.addColorStop(0, 'rgba(255,240,210,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    person(c, cx, 980, 760, {col: '#0a0c10', coat: true, shirt: true, case: true, rim: 'rgba(255,240,210,0.5)'}); c.restore();
    if (v.mode === 'describe') {
      c.strokeStyle = '#6d6a62'; c.lineWidth = 3; c.beginPath(); c.moveTo(420, 980); c.lineTo(420, 220); c.stroke(); for (let f = 0; f <= 6; f++) { const y = 980 - f * 125; c.beginPath(); c.moveTo(400, y); c.lineTo(440, y); c.stroke(); mono(c, f + ' FT', 380, y + 10, 26, MUT, 1, 'right'); }
      const tags = v.items || []; tags.forEach((s, i) => { const [a, dy] = rise(lt, 0.4 + i * Math.min(0.9, (d - 1) / tags.length)); big(c, s, 1400, 290 + i * 112 + dy, 74, i % 2 ? TXT : GOLD, a, 3); });
      evidence(c, lt, IM.sketchA, 'FBI COMPOSITE', {x: 500, y: 380, maxW: 200, maxH: 200, rot: 3}); return;
    }
    const pts = {shirt: [W / 2 + 6, 420], tie: [W / 2, 470], coat: [W / 2 - 90, 640], case: [W / 2 + 160, 640], suit: [W / 2 + 70, 520]};
    const items = v.items || [];
    items.forEach(([k, s], i) => { const t0 = 0.4 + i * Math.min(1, (d - 0.8) / items.length); const a = clamp01((lt - t0) / 0.3); if (a <= 0) return; const [px, py] = pts[k]; const left = i % 2 === 0; const tx = left ? 420 : 1500, ty = 300 + i * 150;
      c.save(); c.globalAlpha *= a; c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(lerp(px, tx, easeOut(a)), lerp(py, ty, easeOut(a))); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(px, py, 8, 0, 7); c.fill(); c.restore();
      text(c, s, tx + (left ? -10 : 10), ty + 14, {size: 54, color: TXT, alpha: a, align: left ? 'right' : 'left', track: 3}); });
    overline(c, v.over, lt, 120);
  },
  cabin: (c, lt, v, d) => {
    const m = v.mode;
    if (m === 'whisper' || m === 'purse') {
      bg(c); c.fillStyle = '#20252d'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, 400, 50, W / 2, 400, 900); g.addColorStop(0, 'rgba(255,230,190,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (m === 'purse') { c.save(); c.translate(W / 2, 760); c.fillStyle = '#4a3526'; c.beginPath(); c.moveTo(-300, -120); c.lineTo(300, -120); c.lineTo(340, 200); c.lineTo(-340, 200); c.fill(); c.strokeStyle = '#2a1d14'; c.lineWidth = 16; c.beginPath(); c.arc(0, -120, 200, Math.PI, 0); c.stroke();
        const p = easeIn(clamp01((lt - 0.6) / 0.9)); noteCard(c, 0, lerp(-500, -60, p), 2.2, lerp(-0.4, 0.1, p)); if (lt > 1.6) { const q = easeOut(clamp01((lt - 1.6) / 0.4)); c.fillStyle = '#5a4130'; c.beginPath(); c.moveTo(-300, -120); c.lineTo(300, -120); c.lineTo(0, lerp(-120, 60, q)); c.fill(); } c.restore();
        if (lt > 2.4) big(c, '"PROBABLY HIS PHONE NUMBER."', W / 2, 260, 70, TXT, clamp01((lt - 2.4) / 0.4), 3); return; }
      // whisper: two profiles close up
      const lean = easeInOut(clamp01((lt - 0.3) / 1)); c.save(); c.fillStyle = '#0a0c10'; c.translate(lerp(360, 470, lean), 0);
      c.beginPath(); c.ellipse(300, 470, 150, 185, 0.1, 0, 7); c.fill(); c.fillRect(200, 600, 220, 600); c.beginPath(); c.moveTo(430, 450); c.lineTo(470, 520); c.lineTo(420, 540); c.fill(); c.restore();
      c.save(); c.fillStyle = '#1a1f29'; c.beginPath(); c.ellipse(1500, 470, 140, 175, -0.1, 0, 7); c.fill(); c.fillRect(1400, 600, 230, 600); c.fillStyle = '#c23a2e'; c.fillRect(1330, 700, 370, 40); c.restore();
      const q = clamp01((lt - 1.2) / 1.4); const s = '"I HAVE A BOMB."'; const n = Math.floor(q * s.length); text(c, s.slice(0, n), W / 2 + 40, 300, {size: 96, color: RED, track: 4});
      radioWaves(c, lerp(360, 470, lean) + 470, 500, lt, 'rgba(210,58,46,0.8)', 3, 0); return;
    }
    const tilt = m === 'pushback' ? -0.05 * easeInOut(clamp01((lt - 1) / 2)) : 0;
    cabinBg(c, lt, {shake: m === 'pushback' ? 1 : 0, tilt, dark: v.dark});
    // Cooper's row: big foreground seats on the right
    c.save(); c.translate(0, 0); c.fillStyle = '#34415c'; c.beginPath(); c.roundRect(1180, 560, 330, 560, 40); c.fill(); c.beginPath(); c.roundRect(1530, 560, 330, 560, 40); c.fill();
    person(c, 1345, 1250, 900, {col: '#07090c', shirt: false}); c.restore();
    if (m === 'seat' || m === 'glass') { c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.globalAlpha *= clamp01((lt - 0.5) / 0.4); c.strokeRect(1170, 520, 350, 600); c.restore(); mono(c, 'SEAT 18-E', 1345, 500, 40, RED, clamp01((lt - 0.5) / 0.4), 'center', true); if (lt > 1.4) glass(c, 1680, 840, 1.4, lt); if (lt > 1.4) mono(c, 'BOURBON & SODA', 1700, 730, 30, GOLD, clamp01(lt - 1.4), 'center', true); }
    if (m === 'note') { person(c, 700, 1080, 620, {col: '#1c2433', skirt: true, face: 'right'}); const p = easeInOut(clamp01((lt - 0.8) / 1.2)); noteCard(c, lerp(1220, 860, p), lerp(760, 720, p), 1.6, -0.1); mono(c, 'FLORENCE SCHAFFNER · FLIGHT ATTENDANT', 700, 380, 30, GOLD, clamp01(lt / 0.5), 'center', true); }
    if (m === 'sitby') { const p = easeOut(clamp01((lt - 0.3) / 1.2)); c.save(); c.fillStyle = '#1c2433'; c.beginPath(); c.arc(lerp(1950, 1695, p), 520, 62, 0, 7); c.fill(); c.fillRect(lerp(1950, 1695, p) - 100, 590, 200, 400); c.restore(); }
    if (m === 'announce') { c.fillStyle = '#0b0d10'; c.beginPath(); c.arc(W / 2, 90, 50, 0, 7); c.fill(); radioWaves(c, W / 2, 90, lt, GOLD, 4, Math.PI / 2); if (lt > 0.8) big(c, '"A SMALL MECHANICAL PROBLEM"', W / 2, 330, 72, TXT, clamp01((lt - 0.8) / 0.4), 3); }
    if (m === 'pushback') { const tm = v.time; if (tm) { c.save(); c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.roundRect(70, 70, 420, 150, 14); c.fill(); c.restore(); big(c, tm, 280, 175, 96, TXT, 1, 3); } overline(c, v.over, lt, 120); }
    overline(c, m !== 'pushback' ? v.over : null, lt, 120);
  },
  cockpit: (c, lt, v, d) => {
    const sky = c.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#1e2a3d'); sky.addColorStop(1, v.night ? '#0b0f18' : '#8e6a52'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(220,210,200,0.10)'; const x = ((i * 420 - lt * 80) % 2400 + 2400) % 2400 - 300; c.beginPath(); c.ellipse(x, 380 + i * 30, 260, 50, 0, 0, 7); c.fill(); }
    c.fillStyle = '#0a0c10'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 120); c.lineTo(1500, 140); c.lineTo(1160, 560); c.lineTo(760, 560); c.lineTo(420, 140); c.lineTo(0, 120); c.fill();
    c.fillRect(0, 560, W, 520); c.fillStyle = '#161a20'; c.fillRect(0, 600, W, 480);
    for (let i = 0; i < 14; i++) { const x = 360 + (i % 7) * 180, y = 680 + Math.floor(i / 7) * 120; c.fillStyle = '#05070a'; c.beginPath(); c.arc(x, y, 44, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,200,150,0.5)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 38, 0, 7); c.stroke(); const a = lt * (0.3 + i * 0.05) + i; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); c.stroke(); }
    person(c, 520, 1250, 760, {col: '#05070a'}); person(c, 1400, 1250, 760, {col: '#05070a'});
    if (v.mode === 'radio') { radioWaves(c, 520, 560, lt, GOLD, 5, -Math.PI / 2); if (lt > 0.8) { c.save(); c.globalAlpha *= clamp01((lt - 0.8) / 0.4); c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.roundRect(1250, 160, 560, 120, 14); c.fill(); c.restore(); mono(c, 'CAPT. SCOTT → NORTHWEST HQ', 1530, 232, 32, GOLD, clamp01((lt - 0.8) / 0.4), 'center', true); } }
    if (v.stamp) stamp(c, v.stamp, W / 2, 360, lt - Math.min(1.4, d * 0.45), {size: 150, rot: -8});
    overline(c, v.over, lt, 80);
  },
  calendar: (c, lt, v, d) => {
    bg(c); const y0 = v.from, y1 = v.to; const p = easeInOut(clamp01((lt - 0.2) / Math.min(2.4, d - 0.6))); const yr = Math.round(lerp(y0, y1, p)); const flip = (lt * 12) % 1;
    c.save(); c.translate(W / 2, 520); c.fillStyle = '#efe9dc'; c.fillRect(-330, -260, 660, 520); c.fillStyle = RED; c.fillRect(-330, -260, 660, 120); c.fillStyle = '#333'; for (let i = 0; i < 6; i++) c.fillRect(-250 + i * 100, -285, 16, 50);
    c.font = '700 64px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(v.head || 'GARDNER', 0, -175); c.font = '700 230px "Oswald"'; c.fillStyle = INK; c.fillText(String(yr), 0, 140);
    if (p < 1) { c.save(); c.globalAlpha *= 0.55 * (1 - flip); c.translate(0, -140); c.scale(1, 1 - flip); c.fillStyle = '#d8d1c0'; c.fillRect(-330, 0, 660, 60); c.restore(); } c.restore();
    big(c, v.caption || '', W / 2, 870, 64, GOLD, clamp01((lt - 0.5) / 0.4), 4);
  },
  money: (c, lt, v, d) => {
    bg(c); const n = Math.floor(easeOut(clamp01(lt / Math.min(3, d * 0.8))) * 70);
    for (let i = 0; i < n; i++) { const fall = clamp01((lt - i * 0.03) / 0.9); const x = 260 + ((i * 397) % 1400), y = lerp(-80, 820 + ((i * 53) % 200), easeOut(fall)); bill(c, x, y, ((i * 37) % 30 - 15) / 30 + (1 - fall) * Math.sin(lt * 4 + i), 1.15); }
    if (v.value) { const val = counter(lt, v.value, Math.min(2.2, d * 0.6)); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 40; big(c, (v.prefix ?? '$') + fmt(val) + (v.suffix || ''), W / 2, 520, 220, TXT, 1, 4); c.restore(); }
    if (v.caption) { const a = clamp01((lt - 0.6) / 0.4); c.save(); c.globalAlpha *= a * 0.75; c.font = '700 40px "Courier Prime Bold"'; const tw = c.measureText(v.caption).width; c.fillStyle = '#000'; c.beginPath(); c.roundRect(W / 2 - tw / 2 - 30, 590, tw + 60, 70, 12); c.fill(); c.restore(); mono(c, v.caption, W / 2, 638, 40, GOLD, a, 'center', true); }
  },
  fall: (c, lt, v, d) => {
    night(c, 0.8, lt); forest(c); const y = lerp(-200, 1200, clamp01(lt / Math.max(2, d))); c.save(); c.translate(W / 2 + Math.sin(lt * 3) * 40, y); c.rotate(Math.sin(lt * 5) * 0.4);
    c.fillStyle = '#e8e2d6'; c.beginPath(); c.ellipse(0, 0, 40, 110, 0, 0, 7); c.fill(); c.strokeStyle = RED; c.lineWidth = 6; for (let i = -80; i <= 80; i += 22) { c.beginPath(); c.moveTo(-30, i); c.lineTo(30, i + 10); c.stroke(); } c.restore();
    if (lt > 0.8) big(c, v.text || 'IT WOULD NEVER OPEN.', W / 2, 260, 110, TXT, clamp01((lt - 0.8) / 0.4), 4);
  },
  camera: (c, lt, v, d) => {
    c.fillStyle = '#0e0d09'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) bill(c, 560 + (i % 3) * 400, 560 + Math.floor(i / 3) * 140, 0, 2.4);
    const fl = (lt % 0.55) < 0.07 && lt > 0.5; c.fillStyle = '#16181c'; c.fillRect(W / 2 - 160, 0, 320, 300); c.fillStyle = '#050608'; c.beginPath(); c.arc(W / 2, 300, 90, 0, 7); c.fill(); c.fillStyle = '#3a4a6a'; c.beginPath(); c.arc(W / 2, 300, 50, 0, 7); c.fill();
    if (fl) { c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(0, 0, W, H); }
    c.fillStyle = '#000'; c.fillRect(0, 1000, W, 80); for (let i = 0; i < 14; i++) { const x = ((i * 160 - lt * 160) % 2240 + 2240) % 2240 - 160; c.fillStyle = '#2b2a22'; c.fillRect(x, 1012, 140, 56); c.fillStyle = '#555'; c.fillRect(x + 10, 1004, 12, 6); c.fillRect(x + 10, 1070, 12, 6); }
    big(c, v.text || '', W / 2, 160, 90, TXT, clamp01((lt - 0.3) / 0.4), 4); mono(c, 'MICROFILM · EVERY SERIAL NUMBER', W / 2, 960, 32, GOLD, 1, 'center', true);
  },
  sketchq: (c, lt, v, d) => {
    bg(c); evidence(c, lt, IM[v.img || 'sketchA'], v.tag || 'FBI COMPOSITE', {maxW: 520, maxH: 620, x: -300, rot: -2});
    const a = clamp01((lt - 0.5) / 0.5); c.save(); c.globalAlpha *= a; c.font = '700 520px "Oswald"'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('?', 1300 + Math.sin(lt * 2) * 6, 760); c.restore();
    if (v.text) big(c, v.text, 1300, 920, 70, TXT, clamp01((lt - 0.8) / 0.4), 4);
  },
  people: (c, lt, v, d) => {
    if (v.mode === 'stairs') { night(c, 0, lt); c.fillStyle = '#121315'; c.fillRect(0, 820, W, 260); plane727(c, 700, 600, 1.1, {stairs: 1}); for (let i = 0; i < 9; i++) { const p = clamp01((lt - i * 0.35) / 2.5); if (p <= 0) continue; person(c, lerp(1050, 1900, p), 940, 200, {col: '#1c2433', walk: lt * 8 + i, bag: i % 2}); } }
    else { bg(c); const n = v.n || 5; const sp = Math.min(260, 1600 / n); for (let i = 0; i < n; i++) { const [a, dy] = rise(lt, 0.2 + i * Math.min(0.5, (d - 1) / n)); c.save(); c.globalAlpha *= a; const red = v.hi === i; person(c, W / 2 - ((n - 1) * sp) / 2 + i * sp, 820 + dy, 430, {col: red ? '#2a0d0a' : '#141922', coat: red, case: red, shirt: red, rim: red ? RED : 'rgba(255,255,255,0.25)', skirt: v.skirt && v.skirt.includes(i)}); c.restore(); if (v.labels) mono(c, v.labels[i] || '', W / 2 - ((n - 1) * sp) / 2 + i * sp, 885 + dy, 30, red ? RED : MUT, a, 'center', true); } }
    if (v.value != null) { big(c, fmt(counter(lt, v.value, 1.4)), W / 2, 220, 150, TXT, 1, 4); }
    overline(c, v.caption, lt, v.value != null ? 300 : 160);
  },
  ashtray: (c, lt, v, d) => { bg(c); c.save(); c.translate(W / 2, 600); c.fillStyle = '#2c2f35'; c.beginPath(); c.ellipse(0, 0, 420, 170, 0, 0, 7); c.fill(); c.fillStyle = '#17191d'; c.beginPath(); c.ellipse(0, 0, 340, 120, 0, 0, 7); c.fill();
    const n = Math.floor(clamp01((lt - 0.2) / Math.min(2, d * 0.6)) * 8 + 0.001); for (let i = 0; i < n; i++) { c.save(); c.rotate(-0.8 + i * 0.22); c.translate(-180 + i * 48, -20 + (i % 3) * 25); c.fillStyle = '#e9e2d0'; c.fillRect(-55, -9, 90, 18); c.fillStyle = '#c98a4a'; c.fillRect(35, -9, 30, 18); c.restore(); } c.restore();
    big(c, String(n), W / 2, 300, 170, TXT, 1, 4); mono(c, 'RALEIGH CIGARETTE BUTTS · ILLUSTRATION', W / 2, 900, 34, GOLD, 1, 'center', true); },
  prints: (c, lt, v, d) => { bg(c); const n = Math.floor(clamp01((lt - 0.2) / Math.min(2.4, d * 0.7)) * 66 + 0.001);
    for (let i = 0; i < n; i++) { const x = 160 + ((i * 271) % 1600), y = 160 + ((i * 137) % 720); c.save(); c.translate(x, y); c.rotate(i); c.strokeStyle = 'rgba(232,214,160,0.55)'; c.lineWidth = 2; for (let k = 1; k < 7; k++) { c.beginPath(); c.ellipse(0, 0, k * 6, k * 8, 0, 0.3, 6); c.stroke(); } c.restore(); }
    c.save(); c.shadowColor = '#000'; c.shadowBlur = 40; big(c, String(n), W / 2, 590, 260, TXT, 1, 4); c.restore(); mono(c, 'UNIDENTIFIED FINGERPRINTS', W / 2, 700, 44, GOLD, 1, 'center', true); },
  search: (c, lt, v, d) => { night(c, 0.4, lt); c.fillStyle = '#0a0d0b'; for (let i = 0; i < 26; i++) { const x = (i * 83) % W, h2 = 300 + (i * 97) % 300; c.beginPath(); c.moveTo(x, 1080 - h2 - 200); c.lineTo(x - 70, 1080); c.lineTo(x + 70, 1080); c.fill(); }
    for (let i = 0; i < 10; i++) { const x = 140 + i * 190 + Math.sin(lt + i) * 20, y = 960; person(c, x, y, 230, {col: '#050605', walk: lt * 4 + i}); const a = Math.sin(lt * 1.5 + i) * 0.4; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(x, y - 170, x + Math.cos(a - 1.2) * 600, y - 170 + Math.sin(a - 1.2) * 600); g.addColorStop(0, 'rgba(255,240,190,0.35)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 170); c.arc(x, y - 170, 650, a - 1.35, a - 1.05); c.fill(); c.restore(); }
    if (v.value) { c.save(); c.shadowColor = '#000'; c.shadowBlur = 30; big(c, fmt(counter(lt, v.value, 1.4)), W / 2, 300, 170, TXT, 1, 4); c.restore(); } overline(c, v.caption, lt, 380); },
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

// ---------- Alcatraz scenes ----------
function bay(c, lt, {fog = 0.35, beam = true, lights = true} = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(0.55, '#0b1220'); g.addColorStop(1, '#060a12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (lights) for (let i = 0; i < 70; i++) { const x = (i * 211) % W, y = 560 + ((i * 37) % 40); c.fillStyle = `rgba(255,${200 + (i % 4) * 12},140,${0.25 + 0.25 * Math.sin(lt * 2 + i)})`; c.fillRect(x, y, 3, 3); }
  for (let k = 0; k < 7; k++) { c.strokeStyle = `rgba(120,150,190,${0.10 - k * 0.01})`; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 640 + k * 62 + Math.sin(x / 90 + lt * (1.4 + k * 0.2) + k) * (6 + k * 2); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  if (fog) { for (let i = 0; i < 5; i++) { const x = ((lt * 30 + i * 520) % (W + 800)) - 400; const gg = c.createRadialGradient(x, 600, 10, x, 600, 520); gg.addColorStop(0, `rgba(170,180,195,${fog * 0.22})`); gg.addColorStop(1, 'rgba(170,180,195,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); } }
}
function rock(c, x, y, s, lt, beam) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#0c0f14';
  c.beginPath(); c.moveTo(-520, 60); c.lineTo(-430, -10); c.lineTo(-300, -40); c.lineTo(-120, -60); c.lineTo(160, -70); c.lineTo(360, -30); c.lineTo(520, 60); c.closePath(); c.fill();
  c.fillStyle = '#141922'; c.fillRect(-260, -150, 420, 95); c.fillStyle = '#10141b'; c.fillRect(-300, -110, 80, 55); c.fillRect(170, -120, 90, 65);
  for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(255,214,140,0.55)'; c.fillRect(-240 + i * 22, -128, 8, 10); }
  c.fillStyle = '#141922'; c.fillRect(250, -250, 26, 190); c.fillStyle = '#ffd88a'; c.fillRect(246, -268, 34, 20);
  if (beam) { const a = lt * 1.1; c.save(); c.translate(263, -258); c.rotate(a); const gb = c.createLinearGradient(0, 0, 900, 0); gb.addColorStop(0, 'rgba(255,230,170,0.35)'); gb.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = gb; c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -70); c.lineTo(900, 70); c.closePath(); c.fill(); c.restore(); }
  c.restore();
}
function bars(c, x, y, w, h, n = 9, col = '#2a2d33') { c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(x + i * (w / n) - 6, y, 12, h); c.fillRect(x, y, w, 14); c.fillRect(x, y + h * 0.42, w, 10); c.fillRect(x, y + h - 14, w, 14); }
function headShape(c, x, y, s, {hair = '#2a1c12', skin = '#c9a184', eyes = 'closed'} = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = skin; c.beginPath(); c.ellipse(0, 0, 70, 88, 0, 0, 7); c.fill();
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -48, 76, 50, 0, Math.PI, 2 * Math.PI); c.fill(); c.fillRect(-76, -50, 152, 18);
  c.strokeStyle = '#5a3d2c'; c.lineWidth = 4; if (eyes === 'closed') { c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(-24, 8, -12, 0); c.moveTo(12, 0); c.quadraticCurveTo(24, 8, 36, 0); c.stroke(); }
  c.beginPath(); c.moveTo(-14, 44); c.quadraticCurveTo(0, 50, 14, 44); c.stroke(); c.restore();
}
Object.assign(S, {
  island: (c, lt, v, d) => { bay(c, lt, {fog: v.fog ?? 0.35}); const z = 1 + 0.06 * lt / d; rock(c, W / 2, 610, 1.25 * z, lt, true); overline(c, v.caption, lt, 160); },
  cell: (c, lt, v, d) => {
    // night cell: bunk with a sleeping head under a blanket; guard torch sweeps; mode 'reveal' pulls the blanket
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d0f13'); g.addColorStop(1, '#07080a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#15181d'; c.fillRect(420, 230, 1080, 640); c.fillStyle = '#1b1f26'; c.fillRect(520, 660, 860, 70);
    const rev = v.mode === 'reveal' ? easeOut(clamp01((lt - 0.6) / 0.9)) : 0;
    
    c.fillStyle = '#5b6470'; c.beginPath(); c.moveTo(720 + 300 * rev, 610); c.quadraticCurveTo(1000, 560 - 20 * Math.sin(lt * 1.4) * (1 - rev), 1380, 610); c.lineTo(1380, 730); c.lineTo(720 + 300 * rev, 730); c.closePath(); c.fill(); c.fillStyle = '#e6e2d8'; c.beginPath(); c.roundRect(560, 600, 160, 70, 18); c.fill(); headShape(c, 640, 600, 0.75);
    if (rev > 0.4) { c.fillStyle = '#0f1116'; c.fillRect(1020, 640, 340, 90); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.arc(640, 600, 90 + 10 * Math.sin(lt * 6), 0, 7 * clamp01((rev - 0.4) / 0.4)); c.stroke(); }
    const tx = 960 + Math.sin(lt * 0.9) * 420; const gr = c.createRadialGradient(tx, 640, 10, tx, 640, 260); gr.addColorStop(0, 'rgba(255,236,190,0.35)'); gr.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    bars(c, 360, 170, 1200, 760); overline(c, v.caption, lt, 120);
  },
  materials: (c, lt, v, d) => {
    bg(c); const items = v.items || ['SOAP', 'TOOTHPASTE', 'CONCRETE DUST', 'TOILET PAPER', 'PAINT', 'REAL HAIR']; const n = items.length, st = Math.min(0.7, (d - 0.8) / n);
    const draw = [
      (x, y) => { c.fillStyle = '#e9e4d6'; c.beginPath(); c.roundRect(x - 80, y - 45, 160, 90, 26); c.fill(); c.fillStyle = '#cfc8b5'; c.fillRect(x - 50, y - 8, 100, 16); },
      (x, y) => { c.fillStyle = '#e8eef2'; c.beginPath(); c.moveTo(x - 90, y - 30); c.lineTo(x + 60, y - 22); c.lineTo(x + 60, y + 22); c.lineTo(x - 90, y + 30); c.closePath(); c.fill(); c.fillStyle = RED; c.fillRect(x + 60, y - 14, 30, 28); c.fillStyle = '#3a6ea5'; c.fillRect(x - 60, y - 10, 70, 20); },
      (x, y) => { c.fillStyle = '#8d8a84'; c.beginPath(); c.ellipse(x, y + 25, 110, 30, 0, 0, 7); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(200,196,188,0.7)'; c.fillRect(x - 90 + (i * 37) % 180, y + 10 - (i * 13) % 50, 6, 6); } },
      (x, y) => { c.fillStyle = '#f3f0ea'; c.fillRect(x - 70, y - 55, 140, 110); c.fillStyle = '#d6d1c6'; c.beginPath(); c.ellipse(x - 70, y, 22, 55, 0, 0, 7); c.fill(); c.fillStyle = '#9a9488'; c.beginPath(); c.ellipse(x - 70, y, 8, 18, 0, 0, 7); c.fill(); },
      (x, y) => { c.fillStyle = '#c9a184'; c.beginPath(); c.roundRect(x - 60, y - 50, 120, 100, 10); c.fill(); c.fillStyle = '#6b4a35'; c.fillRect(x - 60, y - 50, 120, 22); c.strokeStyle = '#a07a60'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 50, y - 60); c.lineTo(x + 110, y - 120); c.stroke(); },
      (x, y) => { c.strokeStyle = '#3a2618'; c.lineWidth = 5; for (let i = 0; i < 22; i++) { c.beginPath(); c.moveTo(x - 90 + i * 8, y + 40); c.quadraticCurveTo(x - 70 + i * 8, y - 20, x - 60 + i * 9, y - 50 + (i % 3) * 8); c.stroke(); } },
    ];
    const ic = v.icons || items.map((_, i) => i); const cols = Math.min(3, n), x0 = W / 2 - (cols - 1) * 270;
    items.forEach((s, i) => { const col = i % 3, row = Math.floor(i / 3); const x = n === 3 ? 500 + i * 460 : x0 + col * 540, y = (n > 3 ? 400 : 480) + row * 330; const [a, dy] = rise(lt, 0.2 + i * st); c.save(); c.globalAlpha *= a; c.translate(0, dy); c.translate(x, y - 20); c.scale(n > 3 ? 1 : 1.7, n > 3 ? 1 : 1.7); c.translate(-x, -(y - 20)); (draw[ic[i]] || draw[0])(x, y - 20); c.restore(); mono(c, s, x, y + (n > 3 ? 110 : 170) + dy, n > 3 ? 40 : 44, i === n - 1 ? RED : GOLD, a, 'center', true); });
    overline(c, v.caption, lt, 150);
  },
  spoon: (c, lt, v, d) => {
    // a vent grille in the cell wall; a sharpened spoon scrapes and the hole grows
    c.fillStyle = '#1d2026'; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,0.02)'; c.fillRect((i * 173) % W, (i * 91) % H, 220, 4); }
    const p = clamp01(lt / Math.max(1.5, d - 0.5)); c.fillStyle = '#2c3038'; c.fillRect(700, 330, 520, 360);
    c.fillStyle = '#07080a'; const hw = 120 + 260 * p, hh = 80 + 180 * p; c.beginPath(); c.roundRect(960 - hw / 2, 510 - hh / 2, hw, hh, 18); c.fill();
    c.strokeStyle = '#4b505a'; c.lineWidth = 8; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(720 + i * 80, 350); c.lineTo(720 + i * 80, 670); c.stroke(); }
    const sx = 960 + hw / 2 + 40 + Math.sin(lt * 18) * 18, sy = 520 + Math.cos(lt * 18) * 10; c.save(); c.translate(sx, sy); c.rotate(-0.6); c.fillStyle = '#c8ccd2'; c.fillRect(0, -10, 230, 20); c.beginPath(); c.ellipse(-20, 0, 40, 26, 0, 0, 7); c.fill(); c.restore();
    for (let i = 0; i < 26; i++) { const t2 = (lt * 2 + i * 0.13) % 1; c.fillStyle = `rgba(210,205,195,${0.8 * (1 - t2)})`; c.fillRect(960 + hw / 2 + 20 + (i * 17) % 60 - 30, 520 + t2 * 300, 5, 5); }
    overline(c, v.caption, lt, 150);
  },
  raft: (c, lt, v, d) => { bay(c, lt, {fog: 0.5}); rock(c, 380, 560, 0.55, lt, true); const x = 980 + lt * 26, y = 780 + Math.sin(lt * 1.6) * 10;
    c.save(); c.translate(x, y); c.rotate(Math.sin(lt * 1.2) * 0.04); c.fillStyle = '#2d2a22'; c.beginPath(); c.ellipse(0, 0, 260, 46, 0, 0, 7); c.fill(); c.fillStyle = '#3d382b'; c.beginPath(); c.ellipse(0, -10, 230, 32, 0, 0, 7); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = '#0e1014'; c.beginPath(); c.arc(-120 + i * 120, -70, 26, 0, 7); c.fill(); c.fillRect(-140 + i * 120, -50, 40, 46); } c.strokeStyle = '#5a4a30'; c.lineWidth = 8; c.beginPath(); c.moveTo(170, -40); c.lineTo(300, 40); c.stroke(); c.restore();
    overline(c, v.caption, lt, 160); },
});

Object.assign(S, {
  baymap: (c, lt, v, d) => {
    // San Francisco Bay: Alcatraz, Angel Island, Golden Gate, the city; optional animated drift paths
    c.fillStyle = '#0a1422'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1f1a';
    const land = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    land([[0, 1080], [0, 700], [260, 640], [520, 660], [700, 720], [900, 780], [1100, 760], [1300, 820], [1500, 900], [1700, 940], [1920, 900], [1920, 1080]]); // San Francisco
    land([[0, 0], [0, 520], [180, 470], [330, 430], [470, 380], [600, 300], [760, 260], [900, 200], [980, 0]]); // Marin headlands
    land([[1180, 230], [1290, 200], [1390, 240], [1400, 330], [1300, 380], [1200, 350]]); // Angel Island
    c.fillStyle = '#28302a'; c.beginPath(); c.ellipse(1150, 560, 34, 20, -0.3, 0, 7); c.fill(); // Alcatraz
    c.strokeStyle = '#c8553d'; c.lineWidth = 8; c.beginPath(); c.moveTo(250, 650); c.lineTo(300, 455); c.stroke(); // Golden Gate Bridge
    const lab = (s2, x, y, col = MUT, size = 30) => mono(c, s2, x, y, size, col, clamp01((lt - 0.3) / 0.4), 'center', true);
    lab('SAN FRANCISCO', 1200, 990); lab('MARIN', 420, 220); lab('ANGEL ISLAND', 1300, 440, TXT, 30); lab('ALCATRAZ', 1150, 625, RED, 34); lab('GOLDEN GATE', 210, 560, TXT, 26); lab('PACIFIC OCEAN', 140, 860, '#5f7f9f', 28);
    const pulse = 0.5 + 0.5 * Math.sin(lt * 4); c.strokeStyle = `rgba(210,58,46,${0.4 + 0.4 * pulse})`; c.lineWidth = 4; c.beginPath(); c.arc(1150, 560, 50 + 14 * pulse, 0, 7); c.stroke();
    const p = easeInOut(clamp01((lt - 0.6) / Math.max(1.5, d - 1.2)));
    const path = (pts, col, w = 6) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash([18, 12]); c.beginPath(); const n = pts.length - 1, m = p * n; for (let i = 0; i <= Math.floor(m) && i <= n; i++) (i ? c.lineTo(...pts[i]) : c.moveTo(...pts[i])); if (m < n) { const i = Math.floor(m), f = m - i; c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)); } c.stroke(); c.restore(); };
    if (v.route === 'angel') path([[1160, 545], [1190, 470], [1230, 400], [1260, 370]], GOLD);
    if (v.route === 'delft') { path([[1140, 560], [900, 590], [600, 600], [330, 560], [100, 600], [-50, 700]], 'rgba(210,58,46,0.9)'); path([[1140, 555], [950, 520], [700, 480], [420, 470], [330, 470]], GOLD); if (p > 0.95) { lab('BEFORE 11:30 PM: SWEPT OUT TO SEA', 960, 120, RED, 32); lab('11:30 PM–MIDNIGHT: LAND NEAR THE BRIDGE', 960, 170, GOLD, 32); } }
    if (v.distance) lab(v.distance, 960, 120, GOLD, 40);
    if (v.caption) overline(c, v.caption, lt, 70);
  },
  roof: (c, lt, v, d) => {
    // the cellhouse roof at night: ventilator, three figures crossing, a searchlight sweeping
    night(c, 0, lt); c.fillStyle = '#14181f'; c.fillRect(0, 640, W, 440); c.fillStyle = '#1b2029'; c.fillRect(0, 630, W, 18);
    c.fillStyle = '#20262f'; c.fillRect(1320, 470, 150, 170); c.fillStyle = '#2b323d'; c.beginPath(); c.moveTo(1300, 470); c.lineTo(1395, 410); c.lineTo(1490, 470); c.fill();
    c.fillStyle = '#1b2029'; c.fillRect(300, 300, 70, 340); // bakery smokestack
    const sa = Math.sin(lt * 0.7) * 0.7; c.save(); c.translate(1700, 260); c.rotate(Math.PI + sa); const gb = c.createLinearGradient(0, 0, 1400, 0); gb.addColorStop(0, 'rgba(255,240,200,0.30)'); gb.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gb; c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -110); c.lineTo(1400, 110); c.closePath(); c.fill(); c.restore();
    for (let i = 0; i < 3; i++) { const p = clamp01((lt - i * 0.5) / Math.max(2, d - 1)); person(c, lerp(1380, 420, p), 640, 170, {col: '#0b0d10', walk: lt * 7 + i, rim: 'rgba(255,255,255,0.18)'}); }
    overline(c, v.caption, lt, 150);
  },
  letter: (c, lt, v, d) => {
    bg(c); c.save(); c.translate(W / 2, 540); c.rotate(-0.025); c.fillStyle = '#efe9dc'; c.fillRect(-520, -360, 1040, 720); c.strokeStyle = 'rgba(80,110,160,0.35)'; c.lineWidth = 2;
    for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-480, -270 + i * 56); c.lineTo(480, -270 + i * 56); c.stroke(); }
    const lines = v.lines || []; const st = Math.min(1.4, (d - 0.8) / Math.max(1, lines.length)); c.font = '400 46px "Courier Prime"'; c.fillStyle = '#1d2a55'; c.textAlign = 'left';
    lines.forEach((s2, i) => { const k = clamp01((lt - 0.3 - i * st) / st); c.fillText(s2.slice(0, Math.floor(s2.length * k)), -450, -230 + i * 84); });
    c.restore(); mono(c, v.tag || 'ILLUSTRATION · TEXT AS REPORTED BY CBS NEWS', W / 2, 1000, 26, MUT, 1, 'center', true);
    if (v.stamp) stamp(c, v.stamp, W / 2 + 300, 760, lt - Math.min(2.4, d * 0.6), {size: 110, rot: -9});
  },
});

// ---------- Alcatraz 2D story scenes (inserted into alcatraz.mjs before caption()) ----------
// Every scene is a small animated set with characters acting out one sentence.
const ST = STYLES, PO = POSES;
const P2 = (lt, d, a = 0.2, b = 0.6) => easeInOut(clamp01((lt - a) / Math.max(0.6, d - a - b)));
function concrete(c, col = '#262a31') { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + (i % 5) * 0.004})`; c.fillRect((i * 331) % W, (i * 197) % H, 140 + (i % 7) * 30, 3); } }
function lamp(c, x, y, lt, r = 380, a = 0.22) { const g = c.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,226,170,${a})`); g.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
function tier(c, lt, scroll = 0, opts = {}) {
  concrete(c, '#1d2027'); c.fillStyle = '#15171c'; c.fillRect(0, 880, W, 200); c.fillStyle = '#2b2f37'; c.fillRect(0, 870, W, 12);
  for (const [y0, hh] of [[180, 300], [540, 320]]) {
    for (let i = -1; i < 9; i++) { const x = ((i * 260 - scroll) % 2340 + 2340) % 2340 - 260; c.fillStyle = '#121419'; c.fillRect(x + 12, y0, 236, hh); c.fillStyle = '#1b1e24'; c.fillRect(x + 30, y0 + hh - 80, 140, 26);
      if (opts.sleepers !== false) { c.fillStyle = '#d2a27e'; c.beginPath(); c.arc(x + 48, y0 + hh - 92, 14, 0, 7); c.fill(); c.fillStyle = '#5b6470'; c.beginPath(); c.roundRect(x + 62, y0 + hh - 104, 100, 28, 10); c.fill(); }
      c.fillStyle = '#3a3f48'; for (let k = 0; k <= 8; k++) c.fillRect(x + 12 + k * 29, y0, 6, hh); c.fillRect(x + 12, y0, 236, 8); c.fillRect(x + 12, y0 + hh * 0.45, 236, 6); }
    c.fillStyle = '#30353d'; c.fillRect(0, y0 + hh, W, 14); }
  c.strokeStyle = '#3d424b'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 500); c.lineTo(W, 500); c.stroke(); for (let x = -scroll % 120; x < W; x += 120) { c.beginPath(); c.moveTo(x, 500); c.lineTo(x, 540); c.stroke(); }
  for (let x = 160 - (scroll * 0.5) % 640; x < W; x += 640) lamp(c, x, 60, lt, 300, opts.dark ? 0.05 : 0.16);
}
function cellRoom(c, lt, {hole = 0, grille = true, bunkHead = false} = {}) {
  concrete(c, '#2a2f36'); c.fillStyle = '#1b1e23'; c.fillRect(0, 900, W, 180); c.fillStyle = '#343941'; c.fillRect(0, 892, W, 10);
  c.fillStyle = '#3a3f47'; c.fillRect(120, 640, 620, 40); c.fillStyle = '#4e5662'; c.beginPath(); c.roundRect(130, 600, 600, 50, 14); c.fill(); c.fillStyle = '#e6e2d8'; c.beginPath(); c.roundRect(140, 590, 140, 44, 14); c.fill();
  if (bunkHead) headShape(c, 210, 590, 0.42);
  c.fillStyle = '#d9dcdf'; c.beginPath(); c.roundRect(900, 560, 150, 90, 12); c.fill(); c.fillStyle = '#9aa1a8'; c.fillRect(960, 520, 30, 40); // sink
  const vx = 1350, vy = 760; c.fillStyle = '#20242a'; c.fillRect(vx - 120, vy - 90, 240, 180);
  if (hole > 0) { c.fillStyle = '#050608'; c.beginPath(); c.roundRect(vx - 60 - 60 * hole, vy - 40 - 50 * hole, 120 + 120 * hole, 80 + 100 * hole, 16); c.fill(); }
  if (grille) { c.strokeStyle = '#59606b'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(vx - 100 + i * 33, vy - 70); c.lineTo(vx - 100 + i * 33, vy + 70); c.stroke(); } c.strokeRect(vx - 110, vy - 80, 220, 160); }
  lamp(c, 600, 120, lt, 520, 0.18); return [vx, vy];
}
function corridorBG(c, lt) {
  concrete(c, '#1c1f22'); c.fillStyle = '#121416'; c.fillRect(0, 920, W, 160);
  const cols = ['#5a4a3a', '#4a4f57', '#6b5236', '#3f454e']; for (let i = 0; i < 14; i++) { c.fillStyle = cols[i % 4]; c.fillRect(160 + i * 130, 0, 26 + (i % 3) * 10, 920); }
  for (let j = 0; j < 4; j++) { c.fillStyle = cols[(j + 1) % 4]; c.fillRect(0, 180 + j * 190, W, 22); }
  lamp(c, 960, 140, lt, 420, 0.12 + 0.03 * Math.sin(lt * 9));
}
function roofBG(c, lt, beam = true) {
  night(c, 0, lt); c.fillStyle = '#151a22'; c.fillRect(0, 700, W, 380); c.fillStyle = '#1d232d'; c.fillRect(0, 690, W, 14);
  c.fillStyle = '#20262f'; c.fillRect(1380, 540, 160, 150); c.fillStyle = '#2b323d'; c.beginPath(); c.moveTo(1360, 540); c.lineTo(1460, 480); c.lineTo(1560, 540); c.fill();
  c.fillStyle = '#1b2029'; c.fillRect(260, 330, 80, 360); c.fillStyle = '#262c36'; c.fillRect(250, 320, 100, 20);
  if (beam) { const sa = Math.sin(lt * 0.8) * 0.6; c.save(); c.translate(1780, 300); c.rotate(Math.PI + sa); const gb = c.createLinearGradient(0, 0, 1500, 0); gb.addColorStop(0, 'rgba(255,240,200,0.32)'); gb.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gb; c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -120); c.lineTo(1500, 120); c.closePath(); c.fill(); c.restore(); c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(1780, 300, 12, 0, 7); c.fill(); }
}
function sea(c, lt, {fog = 0.4, day = false} = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); if (day) { g.addColorStop(0, '#9fb3c4'); g.addColorStop(0.5, '#7f95a8'); g.addColorStop(1, '#3f5466'); } else { g.addColorStop(0, '#05070c'); g.addColorStop(0.5, '#0c1422'); g.addColorStop(1, '#070b13'); }
  c.fillStyle = g; c.fillRect(0, 0, W, H); if (!day) for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,${200 + (i % 4) * 12},140,${0.2 + 0.2 * Math.sin(lt * 2 + i)})`; c.fillRect((i * 211) % W, 470 + ((i * 37) % 30), 3, 3); }
  for (let k = 0; k < 9; k++) { c.strokeStyle = day ? `rgba(255,255,255,${0.18 - k * 0.015})` : `rgba(120,150,190,${0.12 - k * 0.01})`; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 540 + k * 62 + Math.sin(x / (80 + k * 10) + lt * (1.2 + k * 0.2) + k) * (6 + k * 3); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  if (fog) for (let i = 0; i < 6; i++) { const x = ((lt * 40 + i * 420) % (W + 800)) - 400; const gg = c.createRadialGradient(x, 560, 10, x, 560, 560); gg.addColorStop(0, `rgba(170,180,195,${fog * 0.25})`); gg.addColorStop(1, 'rgba(170,180,195,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); }
}
function raftAt(c, x, y, s, lt, {crew = 3, paddling = true} = {}) {
  c.save(); c.translate(x, y + Math.sin(lt * 1.7) * 8 * s); c.rotate(Math.sin(lt * 1.3) * 0.035); c.scale(s, s);
  c.fillStyle = '#2f2c25'; c.beginPath(); c.ellipse(0, 0, 300, 52, 0, 0, 7); c.fill(); c.fillStyle = '#4a4436'; c.beginPath(); c.ellipse(0, -14, 270, 36, 0, 0, 7); c.fill(); c.strokeStyle = '#6a604c'; c.lineWidth = 3; for (let i = -240; i <= 240; i += 60) { c.beginPath(); c.moveTo(i, -40); c.lineTo(i + 10, 10); c.stroke(); }
  const sty = [ST.prisoner, ST.prisoner2, ST.prisoner3]; for (let i = 0; i < crew; i++) actor(c, -150 + i * 150, -10, 230, paddling ? PO.paddle(lt * 3.2 + i * 0.7) : PO.sitWork(0), sty[i], {tool: paddling ? 'paddle' : null});
  c.restore();
}
function office(c, lt) { concrete(c, '#2b2a27'); c.fillStyle = '#3b3326'; c.fillRect(0, 760, W, 320); c.fillStyle = '#4a3f2e'; c.fillRect(300, 640, 1100, 40); c.fillRect(340, 680, 30, 220); c.fillRect(1330, 680, 30, 220);
  for (let i = 0; i < 3; i++) { c.fillStyle = '#5a5f66'; c.fillRect(1540 + i * 0, 300 + i * 190, 260, 180); c.fillStyle = '#3e4248'; c.fillRect(1640, 370 + i * 190, 60, 14); }
  c.fillStyle = '#1a2533'; c.fillRect(200, 140, 420, 300); c.strokeStyle = '#3b3326'; c.lineWidth = 12; c.strokeRect(200, 140, 420, 300); c.beginPath(); c.moveTo(410, 140); c.lineTo(410, 440); c.stroke(); lamp(c, 900, 520, lt, 380, 0.2); }

Object.assign(S, {
  a_count: (c, lt, v, d) => { const sc = lt * 160; tier(c, lt, sc); actor(c, 760, 870, 330, PO.walk(lt * 5.5), ST.guard, {torch: true}); overline(c, v.caption, lt, 120); },
  a_reach: (c, lt, v, d) => {
    concrete(c, '#1a1d22'); c.fillStyle = '#121419'; c.fillRect(260, 220, 1100, 700); c.fillStyle = '#4e5662'; c.beginPath(); c.roundRect(360, 640, 900, 60, 16); c.fill();
    const fall = v.mode === 'fall' ? clamp01((lt - 0.9) / 0.9) : 0; const hx = 470 + fall * 140, hy = 620 + fall * fall * 300, rot = fall * 4;
    c.fillStyle = '#e6e2d8'; c.beginPath(); c.roundRect(400, 600, 170, 56, 16); c.fill(); c.fillStyle = '#5b6470'; c.beginPath(); c.roundRect(560, 590, 640, 80, 26); c.fill();
    c.save(); c.translate(hx, hy); c.rotate(rot); headShape(c, 0, 0, 0.55); c.restore();
    if (fall >= 1) { c.fillStyle = 'rgba(210,58,46,0.35)'; c.beginPath(); c.arc(hx, hy, 60 + 20 * Math.sin(lt * 9), 0, 7); c.fill(); }
    c.fillStyle = '#3a3f48'; for (let k = 0; k <= 12; k++) c.fillRect(250 + k * 92, 200, 12, 740); c.fillRect(250, 200, 1110, 14); c.fillRect(250, 520, 1110, 10);
    const pose = v.mode === 'fall' && lt > 1.2 ? PO.armsUp() : PO.reach(clamp01(lt / 0.9)); actor(c, 1560, 960, 440, pose, ST.guard, {face: 'left', torch: v.mode !== 'fall'});
    overline(c, v.caption, lt, 120);
  },
  a_headfloor: (c, lt, v, d) => { concrete(c, '#22252b'); c.fillStyle = '#17191d'; c.fillRect(0, 700, W, 380); const p = easeOut(clamp01(lt / 1.4)); c.save(); c.translate(lerp(600, 960, p), 640 - Math.abs(Math.sin(p * 9)) * 90 * (1 - p)); c.rotate(p * 7); headShape(c, 0, 0, 1.3); c.restore();
    if (p > 0.95) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(1000, 640); c.lineTo(1000 + Math.cos(i) * 140, 640 + Math.sin(i) * 60); c.stroke(); } }
    actor(c, 1500, 1000, 520, PO.armsUp(), ST.guard, {face: 'left', alpha: 0.9}); overline(c, v.caption, lt, 120); },
  a_alarm: (c, lt, v, d) => { tier(c, lt, lt * 40, {dark: true}); const a = 0.25 + 0.25 * Math.sin(lt * 10); c.fillStyle = `rgba(210,40,30,${a})`; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) actor(c, ((lt * 520 + i * 360) % (W + 400)) - 200, 870, 320, PO.run(lt * 9 + i), ST.guard, {});
    c.fillStyle = '#d23a2e'; c.beginPath(); c.arc(960, 60, 30, 0, 7); c.fill(); overline(c, v.caption, lt, 140, TXT); },
  a_arrival: (c, lt, v, d) => { sea(c, lt, {fog: 0.25, day: true}); rock(c, 1350, 520, 0.9, lt, false); c.fillStyle = '#4a4036'; c.fillRect(760, 600, 700, 26); for (let i = 0; i < 6; i++) c.fillRect(780 + i * 120, 626, 14, 100);
    const p = P2(lt, d); c.fillStyle = '#d9dcdf'; c.beginPath(); c.moveTo(80 + p * 300, 690); c.lineTo(640 + p * 300, 690); c.lineTo(600 + p * 300, 760); c.lineTo(120 + p * 300, 760); c.fill(); c.fillStyle = '#56606b'; c.fillRect(260 + p * 300, 620, 220, 70);
    actor(c, 800 + p * 380, 600, 220, PO.walk(lt * 5), ST.guard, {}); actor(c, 900 + p * 380, 600, 220, PO.walk(lt * 5 + 1), ST.prisoner, {}); actor(c, 1000 + p * 380, 600, 220, PO.walk(lt * 5 + 2), ST.guard, {});
    overline(c, v.caption, lt, 110, INK); },
  a_cells4: (c, lt, v, d) => { tier(c, lt, 0, {sleepers: false}); const names = v.labels || ['MORRIS', 'J. ANGLIN', 'C. ANGLIN', 'WEST']; const sty = [ST.prisoner, ST.prisoner2, ST.prisoner3, ST.prisoner];
    for (let i = 0; i < names.length; i++) { const x = 400 + i * 360, k = clamp01((lt - 0.3 - i * 0.35) / 0.4); if (k <= 0) continue; actor(c, x + 120, 860, 250, PO.stand(), sty[i], {alpha: k}); const hi = v.hi === i; mono(c, names[i], x + 120, 940, 34, hi ? RED : GOLD, k, 'center', true); if (hi) { c.strokeStyle = RED; c.lineWidth = 5; c.strokeRect(x + 10, 540, 236, 320); } }
    overline(c, v.caption, lt, 120); },
  a_blades: (c, lt, v, d) => { concrete(c, '#2a2723'); c.fillStyle = '#4a3f2e'; c.fillRect(500, 560, 900, 360); c.fillStyle = '#3a3124'; c.fillRect(560, 640, 780, 120); const op = easeOut(clamp01(lt / 0.8)); c.fillStyle = '#5a4b37'; c.fillRect(560, 640 + op * 60, 780, 120);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(760 + i * 170, 690 + op * 60); c.rotate(-0.1 + i * 0.1); c.fillStyle = '#c3c8ce'; c.fillRect(0, 0, 150, 18); c.fillStyle = '#8b9096'; for (let k = 0; k < 15; k++) c.fillRect(k * 10, 18, 5, 6); c.restore(); }
    c.fillStyle = `rgba(255,255,255,${0.6 * Math.max(0, Math.sin(lt * 4))})`; c.beginPath(); c.arc(840, 700 + op * 60, 10, 0, 7); c.fill();
    actor(c, 1520, 980, 460, PO.reach(0.8), ST.prisoner, {face: 'left'}); lamp(c, 960, 300, lt, 500, 0.15); overline(c, v.caption, lt, 120); },
  a_dig: (c, lt, v, d) => { const p = clamp01(lt / Math.max(1.5, d)); const [vx, vy] = cellRoom(c, lt, {hole: v.hole ?? (0.2 + 0.6 * p), grille: false}); const drill = v.mode === 'drill';
    actor(c, vx - 260, 900, 420, PO.kneelWork(lt * (drill ? 30 : 12)), ST.prisoner, {tool: drill ? 'drill' : 'spoon'});
    for (let i = 0; i < (drill ? 40 : 22); i++) { const t2 = (lt * (drill ? 3 : 1.6) + i * 0.09) % 1; c.fillStyle = drill ? `rgba(255,200,120,${0.9 * (1 - t2)})` : `rgba(210,205,195,${0.8 * (1 - t2)})`; c.fillRect(vx - 90 + (i * 37) % 120, vy + t2 * 160, 5, 5); }
    overline(c, v.caption, lt, 120); },
  a_music: (c, lt, v, d) => { tier(c, lt, 0, {sleepers: false}); const sty = [ST.prisoner2, ST.prisoner3, ST.prisoner, ST.prisoner2];
    for (let i = 0; i < 4; i++) { const x = 140 + i * 520; actor(c, x, 860, 240, i === 2 ? PO.kneelWork(lt * 12) : PO.sitWork(lt * 6 + i), sty[i], {tool: i === 2 ? 'spoon' : null}); if (i !== 2) { c.fillStyle = '#7a5a36'; c.beginPath(); c.ellipse(x + 50, 760, 40, 26, 0.4, 0, 7); c.fill(); } }
    c.font = '700 60px "Oswald"'; c.fillStyle = 'rgba(217,194,122,0.85)'; for (let i = 0; i < 10; i++) { const t2 = (lt * 0.5 + i * 0.13) % 1; c.globalAlpha = 1 - t2; c.fillText(i % 2 ? '♪' : '♫', 120 + (i * 197) % 1700, 700 - t2 * 400); } c.globalAlpha = 1;
    c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.arc(1180, 790, 120, 0, 7); c.stroke(); overline(c, v.caption, lt, 120); },
  a_grille: (c, lt, v, d) => { const [vx, vy] = cellRoom(c, lt, {hole: 0.6, grille: false}); const p = easeOut(clamp01((lt - 0.4) / 1.4));
    c.save(); c.translate(lerp(vx - 400, vx, p), lerp(vy - 200, vy, p)); c.fillStyle = '#7d756a'; c.fillRect(-120, -90, 240, 180); c.strokeStyle = '#5b5348'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-100 + i * 33, -70); c.lineTo(-100 + i * 33, 70); c.stroke(); } c.restore();
    actor(c, vx - 330, 900, 420, PO.kneelWork(0.3), ST.prisoner2, {}); mono(c, 'CARDBOARD AND PAPER, PAINTED', vx, vy + 170, 30, GOLD, clamp01(lt - 1.6), 'center', true); overline(c, v.caption, lt, 120); },
  a_periscope: (c, lt, v, d) => { tier(c, lt, 0); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H); actor(c, 420, 870, 320, PO.crouch(), ST.prisoner3, {});
    c.strokeStyle = '#9aa1a8'; c.lineWidth = 6; c.beginPath(); c.moveTo(520, 700); c.lineTo(640, 560); c.stroke(); c.fillStyle = '#cfe3f0'; c.save(); c.translate(640, 560); c.rotate(-0.6); c.fillRect(-26, -18, 52, 36); c.restore();
    const gx = lerp(1800, 1200, P2(lt, d)); actor(c, gx, 870, 320, PO.walk(lt * 5), ST.guard, {face: 'left', torch: true}); overline(c, v.caption, lt, 120); },
  a_sculpt: (c, lt, v, d) => { concrete(c, '#24272d'); c.fillStyle = '#3a3f47'; c.fillRect(500, 640, 920, 40); const p = clamp01(lt / Math.max(1.2, d - 0.4));
    c.save(); c.globalAlpha = 0.35 + 0.65 * p; headShape(c, 960, 520, 1.6, {skin: p > 0.5 ? '#c9a184' : '#d8d3c8', hair: p > 0.75 ? '#2a1c12' : 'rgba(0,0,0,0)'}); c.restore();
    actor(c, 640, 900, 400, PO.sitWork(lt * 8), ST.prisoner, {}); actor(c, 1300, 900, 400, PO.sitWork(lt * 8 + 2), ST.prisoner2, {face: 'left'}); lamp(c, 960, 200, lt, 520, 0.2); overline(c, v.caption, lt, 120); },
  a_pillow: (c, lt, v, d) => { tier(c, lt, lt * 60, {dark: true}); actor(c, 900, 870, 330, PO.walk(lt * 5), ST.guard, {torch: true}); mono(c, '"ALL PRESENT."', 1300, 400, 44, GOLD, clamp01(lt - 0.8), 'center', true); overline(c, v.caption, lt, 120); },
  a_squeeze: (c, lt, v, d) => { corridorBG(c, lt); c.fillStyle = '#2a2f36'; c.fillRect(0, 0, 520, H); c.fillStyle = '#050608'; c.beginPath(); c.roundRect(430, 560, 180, 150, 20); c.fill(); const p = P2(lt, d);
    c.save(); c.translate(lerp(300, 900, p), 700); c.rotate(-Math.PI / 2 + 0.05); actor(c, 0, 0, 330, PO.climb(lt * 6), ST.prisoner, {}); c.restore(); c.fillStyle = '#2a2f36'; c.fillRect(0, 0, 440, H); overline(c, v.caption, lt, 120); },
  a_climb: (c, lt, v, d) => { corridorBG(c, lt); const p = P2(lt, d, 0.1, 0.2); const sty = [ST.prisoner, ST.prisoner2, ST.prisoner3];
    for (let i = 0; i < 3; i++) { const y = 1100 - p * 700 + i * 160; actor(c, 700 + i * 260, y, 320, PO.climb(lt * 6 + i), sty[i], {}); } overline(c, v.caption, lt, 120); },
  a_workshop: (c, lt, v, d) => { concrete(c, '#1b1d21'); c.fillStyle = '#121316'; c.fillRect(0, 880, W, 200); for (let i = 0; i < 7; i++) { c.fillStyle = '#2c3038'; c.fillRect(0, 60 + i * 30, W, 6); }
    const sw = Math.sin(lt * 1.6) * 0.12; c.save(); c.translate(960, 40); c.rotate(sw); c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 260); c.stroke(); c.restore(); lamp(c, 960 + Math.sin(sw) * 260, 300, lt, 600, 0.3);
    const n = Math.floor(clamp01(lt / Math.max(1, d - 0.5)) * 14) + 3; for (let i = 0; i < n; i++) { c.fillStyle = ['#c9a238', '#a88a2e', '#7a6a2a'][i % 3]; c.beginPath(); c.ellipse(1400 + (i % 4) * 30, 860 - i * 18, 200, 24, 0.05 * (i % 3), 0, 7); c.fill(); }
    actor(c, 600, 880, 380, PO.sitWork(lt * 10), ST.prisoner, {}); actor(c, 900, 880, 380, PO.sitWork(lt * 10 + 1.5), ST.prisoner3, {face: 'left'}); c.fillStyle = '#c9a238'; c.beginPath(); c.ellipse(760, 760, 120, 20, 0, 0, 7); c.fill();
    if (v.count) { big(c, fmt(Math.round(counter(lt, v.count, 1.6))) + '+', 1500, 400, 160, TXT, 1, 4); mono(c, 'RAINCOATS', 1500, 470, 40, GOLD, 1, 'center', true); } overline(c, v.caption, lt, 120); },
  a_steam: (c, lt, v, d) => { concrete(c, '#1d1f23'); c.fillStyle = '#6b5236'; c.fillRect(0, 520, W, 70); c.fillStyle = '#8a6a44'; c.fillRect(0, 520, W, 10);
    for (let i = 0; i < 18; i++) { const t2 = (lt * 0.6 + i * 0.11) % 1; c.fillStyle = `rgba(230,230,230,${0.25 * (1 - t2)})`; c.beginPath(); c.arc(200 + (i * 211) % 1500, 500 - t2 * 300, 30 + t2 * 60, 0, 7); c.fill(); }
    const pr = 0.5 + 0.5 * Math.sin(lt * 3); c.fillStyle = '#c9a238'; c.beginPath(); c.roundRect(700, 470 + pr * 20, 520, 40, 10); c.fill(); c.strokeStyle = '#6b5a20'; c.setLineDash([12, 10]); c.lineWidth = 4; c.beginPath(); c.moveTo(720, 490 + pr * 20); c.lineTo(1200, 490 + pr * 20); c.stroke(); c.setLineDash([]);
    actor(c, 960, 900, 420, PO.reach(0.9), ST.prisoner2, {}); overline(c, v.caption, lt, 120); },
  a_pump: (c, lt, v, d) => { concrete(c, '#1b1d21'); c.fillStyle = '#121316'; c.fillRect(0, 880, W, 200); const k = 0.5 + 0.5 * Math.sin(lt * 5); const p = clamp01(lt / Math.max(1.5, d));
    c.fillStyle = '#7a2a24'; c.fillRect(560, 560, 60, 160); c.fillRect(760 + k * 80, 560, 60, 160); c.fillStyle = '#e6e2d8'; for (let i = 0; i < 8; i++) c.fillRect(620 + i * (20 + k * 10), 570, 10, 140);
    c.strokeStyle = '#333'; c.lineWidth = 8; c.beginPath(); c.moveTo(840 + k * 80, 640); c.quadraticCurveTo(1000, 760, 1100, 820); c.stroke();
    c.fillStyle = '#4a4436'; c.beginPath(); c.ellipse(1400, 840, 120 + 260 * p, 20 + 50 * p, 0, 0, 7); c.fill(); actor(c, 420, 880, 380, PO.pull(lt * 5), ST.prisoner3, {}); overline(c, v.caption, lt, 120); },
  a_vent: (c, lt, v, d) => { corridorBG(c, lt); c.fillStyle = '#05070c'; c.fillRect(760, 0, 400, 160); c.strokeStyle = '#59606b'; c.lineWidth = 8; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(780 + i * 50, 0); c.lineTo(780 + i * 50, 160); c.stroke(); }
    c.fillStyle = '#ece6d6'; c.beginPath(); c.arc(1130, 140, 16, 0, 7); c.fill(); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.arc(1130, 140, 40 + 6 * Math.sin(lt * 6), 0, 7); c.stroke(); mono(c, 'SOAP', 1130, 230, 30, RED, clamp01(lt - 0.8), 'center', true);
    actor(c, 960, 520, 360, PO.climb(lt * 4), ST.prisoner, {}); overline(c, v.caption, lt, 120, TXT); },
  a_lightsout: (c, lt, v, d) => { tier(c, lt, 0); const n = Math.floor(clamp01(lt / Math.max(1, d - 0.5)) * 6); c.fillStyle = `rgba(0,0,0,${0.15 * n})`; c.fillRect(0, 0, W, H); mono(c, v.clock || '', 1700, 120, 44, GOLD, 1, 'right', true); overline(c, v.caption, lt, 120); },
  a_west: (c, lt, v, d) => { const [vx, vy] = cellRoom(c, lt, {hole: 0.4, grille: true}); actor(c, vx - 230, 900, 430, PO.pull(lt * 7), ST.prisoner, {});
    c.save(); c.translate(Math.sin(lt * 30) * 3, 0); c.strokeStyle = RED; c.lineWidth = 6; c.strokeRect(vx - 120, vy - 90, 240, 180); c.restore(); mono(c, 'ALLEN WEST · THE GRILLE WON\'T COME FREE', W / 2, 1000, 32, GOLD, clamp01(lt - 0.5), 'center', true); overline(c, v.caption, lt, 120); },
  a_roofrun: (c, lt, v, d) => { roofBG(c, lt); const p = P2(lt, d, 0.1, 0.2); const sty = [ST.prisoner, ST.prisoner2, ST.prisoner3]; const duck = Math.abs(Math.sin(lt * 0.8)) < 0.25;
    for (let i = 0; i < 3; i++) actor(c, lerp(1500, 420, p) + i * 140, 700, 300, duck ? PO.crouch() : PO.run(lt * 9 + i), sty[i], {face: 'left'}); overline(c, v.caption, lt, 140); },
  a_stack: (c, lt, v, d) => { roofBG(c, lt, false); const fence = v.mode === 'fence'; if (fence) { c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(0, 0, W, H); c.strokeStyle = '#59606b'; c.lineWidth = 3; for (let x = 200; x < 1800; x += 40) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 40, 900); c.moveTo(x + 40, 300); c.lineTo(x, 900); c.stroke(); } c.lineWidth = 8; c.beginPath(); c.moveTo(200, 300); c.lineTo(1800, 300); c.stroke(); for (let x = 200; x < 1800; x += 30) { c.beginPath(); c.arc(x, 290, 12, 0, 7); c.stroke(); } }
    const p = P2(lt, d, 0.1, 0.2); for (let i = 0; i < 3; i++) { const y = fence ? 1000 - p * 600 + i * 120 : 420 + p * 520 - i * 140; actor(c, fence ? 700 + i * 250 : 300 + (i % 2) * 6, y, 300, PO.climb(lt * 6 + i), [ST.prisoner, ST.prisoner2, ST.prisoner3][i], {}); } overline(c, v.caption, lt, 140, TXT); },
  a_launch: (c, lt, v, d) => { sea(c, lt, {fog: 0.35}); c.fillStyle = '#0d1014'; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 700); c.lineTo(500, 680); c.lineTo(900, 760); c.lineTo(1200, 900); c.lineTo(1300, 1080); c.fill();
    const p = P2(lt, d); if (v.mode === 'push') { raftAt(c, lerp(900, 1500, p), 860, 0.8, lt, {paddling: p > 0.3}); } else { c.fillStyle = '#4a4436'; c.beginPath(); c.ellipse(700, 800, 120 + 180 * p, 20 + 26 * p, 0, 0, 7); c.fill(); actor(c, 420, 760, 300, PO.kneelWork(lt * 6), ST.prisoner, {}); actor(c, 980, 820, 300, PO.kneelWork(lt * 6 + 1), ST.prisoner2, {face: 'left'}); }
    overline(c, v.caption, lt, 140); },
  a_paddle: (c, lt, v, d) => { sea(c, lt, {fog: v.fog ?? 0.5}); c.fillStyle = 'rgba(200,85,61,0.6)'; c.fillRect(120, 430, 8, 60); c.fillRect(380, 430, 8, 60); c.fillRect(120, 440, 268, 4); raftAt(c, 960 + Math.sin(lt * 0.5) * 40, 800, 1.2, lt); if (v.fade) { c.fillStyle = `rgba(150,160,175,${clamp01(lt / Math.max(1, d)) * 0.85})`; c.fillRect(0, 0, W, H); } overline(c, v.caption, lt, 140, TXT); },
  a_boats: (c, lt, v, d) => { sea(c, lt, {fog: 0.3, day: v.day}); for (let i = 0; i < 3; i++) { const x = ((lt * 60 + i * 700) % (W + 600)) - 300, y = 640 + i * 90; c.fillStyle = '#e8e4dc'; c.beginPath(); c.moveTo(x - 160, y); c.lineTo(x + 160, y); c.lineTo(x + 120, y + 50); c.lineTo(x - 130, y + 50); c.fill(); c.fillStyle = '#c8553d'; c.fillRect(x - 60, y - 60, 120, 60);
    if (!v.day) { c.save(); c.translate(x + 60, y - 50); c.rotate(0.3 + Math.sin(lt + i) * 0.4); const gb = c.createLinearGradient(0, 0, 700, 0); gb.addColorStop(0, 'rgba(255,240,200,0.35)'); gb.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gb; c.beginPath(); c.moveTo(0, 0); c.lineTo(700, -60); c.lineTo(700, 60); c.closePath(); c.fill(); c.restore(); }
    actor(c, x - 80, y, 120, PO.point(), ST.officer, {}); } overline(c, v.caption, lt, 140, v.day ? INK : GOLD); },
  a_packet: (c, lt, v, d) => { sea(c, lt, {fog: 0.2, day: true}); const y = 760 + Math.sin(lt * 2) * 14; c.save(); c.translate(960, y); c.rotate(Math.sin(lt * 1.4) * 0.12); c.fillStyle = '#3a3a3a'; c.beginPath(); c.roundRect(-140, -70, 280, 140, 18); c.fill(); c.fillStyle = '#efe9dc'; c.fillRect(-100, -45, 200, 90); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-80, -25 + i * 20); c.lineTo(80, -25 + i * 20); c.stroke(); } c.restore();
    const p = easeOut(clamp01((lt - 0.8) / 1.2)); c.strokeStyle = '#7a5a36'; c.lineWidth = 10; c.beginPath(); c.moveTo(1700, 200); c.lineTo(lerp(1700, 1080, p), lerp(200, y - 40, p)); c.stroke(); overline(c, v.caption, lt, 140, INK); },
  a_beach: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9aa9b6'); g.addColorStop(0.45, '#7d8f9f'); g.addColorStop(0.46, '#5d7286'); g.addColorStop(0.62, '#c8b48f'); g.addColorStop(1, '#a8946d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 640 + k * 14 + Math.sin(x / 70 + lt * 2 + k) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = v.item === 'paddle' ? '#7a5a36' : '#c9a238'; if (v.item === 'paddle') { c.save(); c.translate(900, 820); c.rotate(-0.3); c.fillRect(-160, -10, 260, 20); c.fillRect(100, -30, 90, 60); c.restore(); } else { c.beginPath(); c.roundRect(820, 760, 240, 150, 30); c.fill(); c.strokeStyle = '#6b5a20'; c.lineWidth = 4; c.stroke(); }
    actor(c, 1300, 900, 360, PO.crouch(), ST.agent, {face: 'left'}); for (let i = 0; i < 3; i++) { const x = (lt * 80 + i * 500) % W; c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, 200 + i * 40); c.quadraticCurveTo(x, 185 + i * 40 + Math.sin(lt * 8 + i) * 8, x + 20, 200 + i * 40); c.stroke(); }
    overline(c, v.caption, lt, 120, INK); },
  a_interview: (c, lt, v, d) => { office(c, lt); actor(c, 700, 900, 400, PO.sitWork(0.2), ST.prisoner, {}); actor(c, 1180, 900, 400, PO.sitWork(lt * 3), ST.agent, {face: 'left', tool: 'paper'});
    if (lt > 0.6 && v.bubble) { c.font = '400 34px "Courier Prime"'; const bt = v.bubble; const bw = c.measureText(bt).width + 80; c.fillStyle = 'rgba(239,233,220,0.95)'; c.beginPath(); c.roundRect(750 - bw / 2, 250, bw, 110, 20); c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(bt, 750, 315); c.textAlign = 'left'; } overline(c, v.caption, lt, 90, TXT); },
  a_carclothes: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#161a20'; c.fillRect(0, 760, W, 320); c.fillStyle = '#2b2f36'; c.fillRect(200, 300, 700, 460); c.fillStyle = '#ffe2a0'; c.globalAlpha = 0.2; c.fillRect(240, 360, 620, 300); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#7a2a24', '#2f3a4f', '#5a5f66', '#3b3326'][i]; c.fillRect(280 + i * 140, 420, 90, 200); }
    c.fillStyle = '#3a4350'; c.beginPath(); c.roundRect(1100, 640, 560, 140, 40); c.fill(); c.beginPath(); c.roundRect(1200, 570, 340, 100, 30); c.fill(); c.fillStyle = '#0b0d10'; c.beginPath(); c.arc(1220, 790, 50, 0, 7); c.arc(1540, 790, 50, 0, 7); c.fill();
    big(c, '?', 550, 260, 160, RED, clamp01(lt - 0.4), 2); big(c, '?', 1380, 520, 160, RED, clamp01(lt - 0.8), 2); overline(c, v.caption, lt, 140); },
  a_closing: (c, lt, v, d) => { sea(c, lt, {fog: 0.2, day: true}); rock(c, 1150, 560, 1.1, lt, false); const p = P2(lt, d); for (let i = 0; i < 6; i++) actor(c, lerp(1100, 400, p) + i * 70, 700, 160, PO.walk(lt * 5 + i), i % 3 === 0 ? ST.guard : ST.prisoner, {face: 'left'});
    c.fillStyle = '#d9dcdf'; c.beginPath(); c.moveTo(100, 700); c.lineTo(520, 700); c.lineTo(490, 760); c.lineTo(130, 760); c.fill(); overline(c, v.caption, lt, 110, INK); },
  a_files: (c, lt, v, d) => { office(c, lt); const n = Math.floor(clamp01(lt / Math.max(1, d - 0.6)) * (v.n || 17)); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#d9b77a' : '#c9a66a'; c.fillRect(760 + (i % 3) * 6, 630 - i * 16, 340, 14); }
    actor(c, 520, 900, 400, PO.sitWork(lt * 4), ST.agent, {}); if (v.stamp) stamp(c, v.stamp, 930, 300, lt - Math.min(1.4, d * 0.6), {size: 110, rot: -8}); overline(c, v.caption, lt, 90, TXT); },
  a_testraft: (c, lt, v, d) => { sea(c, lt, {fog: 0.1, day: true}); c.fillStyle = '#4f5f45'; c.beginPath(); c.moveTo(1400, 560); c.quadraticCurveTo(1700, 480, 1920, 520); c.lineTo(1920, 640); c.lineTo(1400, 640); c.fill(); const p = P2(lt, d); raftAt(c, lerp(500, 1250, p), 760, 0.9, lt, {crew: 2}); overline(c, v.caption, lt, 110, INK); },
  a_scientists: (c, lt, v, d) => { concrete(c, '#20252c'); c.fillStyle = '#111418'; c.fillRect(560, 220, 800, 460); c.fillStyle = '#0a1422'; c.fillRect(580, 240, 760, 420);
    for (let i = 0; i < 120; i++) { const t2 = (lt * 0.25 + i * 0.017) % 1; const x = 1100 - t2 * 500, y = 450 + Math.sin(i) * 60 + t2 * 30 * Math.sin(i * 3); c.fillStyle = i % 3 ? 'rgba(210,58,46,0.8)' : 'rgba(217,194,122,0.9)'; c.fillRect(x, y, 4, 4); }
    actor(c, 420, 980, 420, PO.point(), ST.scientist, {}); actor(c, 1520, 980, 420, PO.stand(), ST.scientist, {face: 'left'}); overline(c, v.caption, lt, 120); },
  a_marshals: (c, lt, v, d) => { concrete(c, '#2b2a27'); const age = clamp01((lt - 0.8) / Math.max(1, d - 1.2)); for (let i = 0; i < 3; i++) { const x = 480 + i * 480; c.fillStyle = '#efe9dc'; c.fillRect(x - 170, 260, 340, 460); mono(c, 'WANTED', x, 320, 44, RED, 1, 'center', true);
    headShape(c, x, 500, 1.3, {hair: age > 0.5 ? '#b9b4ab' : ['#2a1c12', '#6b4a2a', '#1b130d'][i], skin: '#c9a184'}); if (age > 0.3) { c.strokeStyle = 'rgba(90,60,40,0.6)'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - 50, 470 + k * 14); c.lineTo(x + 50, 470 + k * 14); c.stroke(); } }
    mono(c, ['MORRIS', 'J. ANGLIN', 'C. ANGLIN'][i], x, 680, 30, INK, 1, 'center', true); } mono(c, 'ILLUSTRATION · AGE-PROGRESSED', W / 2, 1000, 26, MUT, 1, 'center', true); overline(c, v.caption, lt, 140); },
  a_mail: (c, lt, v, d) => { concrete(c, '#2b2f36'); c.fillStyle = '#3b3326'; c.fillRect(0, 760, W, 320); c.fillStyle = '#5a4a3a'; c.fillRect(300, 560, 1300, 50); mono(c, 'SAN FRANCISCO POLICE · RICHMOND STATION', W / 2, 200, 40, GOLD, 1, 'center', true);
    const p = easeOut(clamp01(lt / 1.0)); c.save(); c.translate(960, lerp(-100, 540, p)); c.rotate((1 - p) * 0.8); c.fillStyle = '#efe9dc'; c.fillRect(-150, -90, 300, 180); c.strokeStyle = '#bbb'; c.lineWidth = 3; c.beginPath(); c.moveTo(-150, -90); c.lineTo(0, 10); c.lineTo(150, -90); c.stroke(); c.restore();
    actor(c, 1300, 900, 420, lt > 1.2 ? PO.reach(1) : PO.stand(), ST.officer, {face: 'left'}); overline(c, v.caption, lt, 120); },
  a_lab: (c, lt, v, d) => { concrete(c, '#20252c'); c.fillStyle = '#efe9dc'; c.fillRect(560, 300, 800, 520); c.strokeStyle = 'rgba(80,110,160,0.35)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(600, 360 + i * 56); c.lineTo(1320, 360 + i * 56); c.stroke(); }
    const mx = 800 + Math.sin(lt * 1.2) * 260, my = 560 + Math.cos(lt * 0.9) * 120; c.strokeStyle = '#2b2b2b'; c.lineWidth = 16; c.beginPath(); c.arc(mx, my, 110, 0, 7); c.stroke(); c.beginPath(); c.moveTo(mx + 80, my + 80); c.lineTo(mx + 200, my + 200); c.stroke();
    c.strokeStyle = 'rgba(60,60,60,0.6)'; c.lineWidth = 2; for (let k = 1; k < 9; k++) { c.beginPath(); c.ellipse(mx, my, k * 9, k * 12, 0.3, 0.3, 6); c.stroke(); }
    for (let i = 0; i < 20; i++) { const y = 260 + i * 30, ph = lt * 3 + i * 0.5; c.fillStyle = '#5f8fb0'; c.beginPath(); c.arc(1600 + Math.sin(ph) * 60, y, 7, 0, 7); c.fill(); c.fillStyle = RED; c.beginPath(); c.arc(1600 - Math.sin(ph) * 60, y, 7, 0, 7); c.fill(); }
    if (v.stamp) stamp(c, v.stamp, 960, 560, lt - Math.min(1.6, d * 0.6), {size: 120, rot: -8}); overline(c, v.caption, lt, 120); },
});

// ---------- Gardner heist 2D story scenes ----------
const GREEN = '#24402f';
function facade(c, lt, x0 = 900) { // Venetian-style palazzo front at night
  c.fillStyle = '#c9bca3'; c.fillRect(x0, 160, 1100, 760); c.fillStyle = '#b3a68c'; c.fillRect(x0, 160, 1100, 18);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = x0 + 70 + k * 170, y = 230 + r * 220; c.fillStyle = (k + r) % 3 === 0 ? 'rgba(255,214,150,0.55)' : '#2a2a2e'; c.beginPath(); c.moveTo(x, y + 150); c.lineTo(x, y + 40); c.arc(x + 40, y + 40, 40, Math.PI, 0); c.lineTo(x + 80, y + 150); c.fill(); }
  c.fillStyle = '#3a2a1e'; c.fillRect(x0 + 120, 760, 110, 160); c.fillStyle = '#e8d8a0'; c.fillRect(x0 + 245, 800, 22, 30);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x0, 160, 1100, 760);
}
function street(c, lt) { night(c, 0, lt); c.fillStyle = '#16181d'; c.fillRect(0, 920, W, 160); c.fillStyle = '#2a2c31'; c.fillRect(0, 912, W, 12);
  c.fillStyle = '#20232a'; c.fillRect(240, 380, 14, 540); lamp(c, 247, 380, lt, 360, 0.3); }
function frameRect(c, x, y, w, h, im, {empty = false, cut = 0} = {}) {
  c.fillStyle = '#b8902f'; c.fillRect(x - 22, y - 22, w + 44, h + 44); c.strokeStyle = '#e2c46a'; c.lineWidth = 4; c.strokeRect(x - 14, y - 14, w + 28, h + 28);
  if (!empty && im) { const s = Math.max(w / im.width, h / im.height); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); c.restore(); }
  if (empty) { c.fillStyle = '#1d3326'; c.fillRect(x, y, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + i * w / 6, y, 3, h); } }
  if (cut > 0) { c.strokeStyle = '#f2f2f2'; c.lineWidth = 5; c.beginPath(); const per = 2 * (w + h), L = per * cut; let d = 0; const pts = [[x + 6, y + 6], [x + w - 6, y + 6], [x + w - 6, y + h - 6], [x + 6, y + h - 6], [x + 6, y + 6]]; c.moveTo(...pts[0]);
    for (let i = 1; i < 5 && d < L; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const seg = Math.hypot(bx - ax, by - ay); const f = Math.min(1, (L - d) / seg); c.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); d += seg; } c.stroke(); }
}
function damask(c) { c.fillStyle = GREEN; c.fillRect(0, 0, W, 900); c.strokeStyle = 'rgba(160,190,140,0.10)'; c.lineWidth = 3; for (let y = 40; y < 900; y += 120) for (let x = 40; x < W; x += 120) { c.beginPath(); c.ellipse(x + ((y / 120) % 2) * 60, y, 26, 40, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#3b2a1d'; c.fillRect(0, 900, W, 180); c.fillStyle = '#4a3624'; c.fillRect(0, 892, W, 10); }
function gallery(c, lt, items, opts = {}) { damask(c); items.forEach((it) => frameRect(c, it.x, it.y, it.w, it.h, it.img ? IM[it.img] : null, it)); if (!opts.lit) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); } }
function torchBeam(c, x, y, ang, len = 700) { const g = c.createRadialGradient(x, y, 5, x + Math.cos(ang) * len * 0.6, y + Math.sin(ang) * len * 0.6, len * 0.6); g.addColorStop(0, 'rgba(255,244,210,0.45)'); g.addColorStop(1, 'rgba(255,244,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - 0.25) * len, y + Math.sin(ang - 0.25) * len); c.lineTo(x + Math.cos(ang + 0.25) * len, y + Math.sin(ang + 0.25) * len); c.closePath(); c.fill(); }
function bubble(c, s2, x, y, lt, t0 = 0.5) { if (lt < t0) return; c.font = '400 34px "Courier Prime"'; const bw = c.measureText(s2).width + 70; c.save(); c.globalAlpha *= clamp01((lt - t0) / 0.3); c.fillStyle = 'rgba(239,233,220,0.95)'; c.beginPath(); c.roundRect(x - bw / 2, y - 50, bw, 90, 18); c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(s2, x, y + 8); c.restore(); }
function car(c, x, y, s = 1, col = '#2c3340') { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.roundRect(-300, -110, 600, 120, 36); c.fill(); c.beginPath(); c.roundRect(-190, -190, 320, 100, 30); c.fill(); c.fillStyle = '#6f8297'; c.fillRect(-170, -175, 120, 70); c.fillRect(-30, -175, 130, 70); c.fillStyle = '#0b0d10'; c.beginPath(); c.arc(-180, 12, 50, 0, 7); c.arc(180, 12, 50, 0, 7); c.fill(); c.fillStyle = '#ffe9b8'; c.fillRect(270, -80, 26, 20); c.restore(); }
const COP = STYLES.officer;

Object.assign(S, {
  g_street: (c, lt, v, d) => { street(c, lt); facade(c, lt, 820); for (let i = 0; i < 5; i++) { const x = ((lt * 90 + i * 380) % (W + 300)) - 150; actor(c, x, 920, 200, POSES.walk(lt * 5 + i), {...STYLES.prisoner2, shirt: i % 2 ? '#2f6b3a' : '#3b4a2d', pants: '#2a2f38', cap: i % 2 ? '#2f8a3f' : null}, {}); }
    for (let i = 0; i < 30; i++) { const t2 = (lt * 0.3 + i * 0.05) % 1; c.fillStyle = `rgba(80,190,90,${0.6 * (1 - t2)})`; c.fillRect((i * 263) % W, t2 * 900, 8, 4); } overline(c, v.caption, lt, 110); },
  g_car: (c, lt, v, d) => { street(c, lt); facade(c, lt, 1000); const p = easeOut(clamp01(lt / 1.4)); car(c, lerp(-300, 560, p), 900, 0.9);
    if (lt > 1.4) { const q = P2(lt - 1.4, d - 1.4, 0, 0.2); actor(c, 640 + q * 360, 920, 330, POSES.walk(lt * 5), COP, {}); actor(c, 760 + q * 360, 920, 330, POSES.walk(lt * 5 + 1.4), COP, {}); } overline(c, v.caption, lt, 110); },
  g_buzz: (c, lt, v, d) => { concrete(c, '#2a2723'); c.fillStyle = '#3a2a1e'; c.fillRect(760, 220, 400, 700); c.fillStyle = '#4a3726'; c.fillRect(790, 250, 340, 640); c.fillStyle = '#555'; c.fillRect(1220, 520, 70, 110); c.fillStyle = '#d23a2e'; c.beginPath(); c.arc(1255, 560, 14, 0, 7); c.fill();
    const k = (lt * 2) % 1; c.strokeStyle = `rgba(217,194,122,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.arc(1255, 575, 40 + k * 90, -0.9, 0.9); c.stroke(); lamp(c, 960, 160, lt, 420, 0.22);
    actor(c, 1460, 960, 440, POSES.point(), COP, {face: 'left'}); actor(c, 1700, 960, 440, POSES.stand(), COP, {face: 'left'}); if (v.bubble) bubble(c, v.bubble, 1350, 300, lt, 0.6); overline(c, v.caption, lt, 110); },
  g_desk: (c, lt, v, d) => { concrete(c, '#23262b'); c.fillStyle = '#4a3f2e'; c.fillRect(300, 620, 1000, 50); c.fillRect(330, 670, 40, 260); c.fillRect(1230, 670, 40, 260);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#111'; c.fillRect(380 + i * 220, 400, 190, 150); c.fillStyle = `rgba(150,200,170,${0.25 + 0.1 * Math.sin(lt * 3 + i)})`; c.fillRect(392 + i * 220, 412, 166, 126); }
    c.fillStyle = '#d23a2e'; c.beginPath(); c.arc(1180, 605, 18, 0, 7); c.fill(); if (v.mode === 'panic') { c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.arc(1180, 605, 40 + 8 * Math.sin(lt * 7), 0, 7); c.stroke(); mono(c, 'THE ONLY ALARM BUTTON', 1180, 700, 30, RED, clamp01(lt - 0.5), 'center', true); }
    const away = v.mode === 'step' ? P2(lt, d) : 0; actor(c, 900 + away * 700, 920, 420, away > 0 && away < 1 ? POSES.walk(lt * 5) : POSES.sitWork(lt * 2), STYLES.guard, {}); overline(c, v.caption, lt, 110); },
  g_cuff: (c, lt, v, d) => { concrete(c, '#262a30'); lamp(c, 960, 150, lt, 520, 0.2); actor(c, 760, 940, 440, POSES.armsUp(), STYLES.guard, {face: 'left'}); actor(c, 1080, 940, 440, POSES.reach(1), COP, {face: 'left'});
    const g = 0.5 + 0.5 * Math.sin(lt * 6); c.strokeStyle = `rgba(220,225,230,${0.6 + 0.4 * g})`; c.lineWidth = 6; c.beginPath(); c.arc(720, 520, 18, 0, 7); c.arc(760, 520, 18, 0, 7); c.stroke(); if (v.bubble) bubble(c, v.bubble, 960, 250, lt, 0.7); overline(c, v.caption, lt, 110); },
  g_tape: (c, lt, v, d) => { concrete(c, '#1f2226'); const p = P2(lt, d); for (let i = 0; i < 8; i++) { c.fillStyle = '#2c3036'; c.fillRect(300 + i * 160, 380 + i * 70, 260, 18); }
    const x = lerp(400, 1400, p), y = lerp(560, 1000, p); const r = actor(c, x, y, 380, POSES.walk(lt * 4), STYLES.guard, {}); c.fillStyle = '#9aa0a6'; c.fillRect(r.head[0] - 30, r.head[1] - 14, 60, 22); actor(c, x - 160, y - 110, 380, POSES.walk(lt * 4 + 1), COP, {}); overline(c, v.caption, lt, 110); },
  g_basement: (c, lt, v, d) => { concrete(c, '#191b1e'); c.fillStyle = '#4b3a2a'; c.fillRect(0, 300, W, 40); c.fillRect(480, 300, 40, 640); c.fillStyle = '#3a3f47'; c.fillRect(1250, 640, 420, 40); c.fillRect(1270, 680, 30, 240); c.fillRect(1620, 680, 30, 240);
    const r1 = actor(c, 560, 940, 360, POSES.sitWork(0), STYLES.guard, {}); c.fillStyle = '#9aa0a6'; c.fillRect(r1.head[0] - 26, r1.head[1] - 12, 52, 20); const r2 = actor(c, 1450, 940, 360, POSES.sitWork(0), STYLES.guard, {face: 'left'}); c.fillStyle = '#9aa0a6'; c.fillRect(r2.head[0] - 26, r2.head[1] - 12, 52, 20);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(620, 820); c.lineTo(1390, 820); c.stroke(); c.setLineDash([]); mono(c, v.dist || 'ABOUT 40 YARDS APART', 1000, 870, 30, GOLD, clamp01(lt - 0.6), 'center', true);
    for (let i = 0; i < 6; i++) { const t2 = (lt * 0.7 + i / 6) % 1; c.fillStyle = `rgba(150,180,200,${0.6 * (1 - t2)})`; c.fillRect(1000 + i * 3, 340 + t2 * 560, 4, 10); } lamp(c, 960, 120, lt, 400, 0.08); overline(c, v.caption, lt, 110); },
  g_dutch: (c, lt, v, d) => { const cut = v.mode === 'cut' ? clamp01((lt - 0.4) / Math.max(1, d - 0.8)) : 0; const emp = v.mode === 'empty';
    gallery(c, lt, [{x: 260, y: 200, w: 380, h: 470, img: 'G04', empty: emp, cut: v.target === 'G04' ? cut : 0}, {x: 780, y: 260, w: 360, h: 400, img: 'G05', empty: emp, cut: v.target === 'G05' ? cut : 0}, {x: 1280, y: 200, w: 380, h: 470, img: 'G07', empty: emp, cut: v.target === 'G07' ? cut : 0}], {lit: v.lit});
    if (!v.lit) { const a = -0.6 + Math.sin(lt * 0.9) * 0.5; torchBeam(c, 1700, 760, Math.PI + a * 0.5); actor(c, 1720, 960, 360, v.mode === 'cut' ? POSES.reach(1) : POSES.walk(lt * 4), COP, {face: 'left'}); }
    if (v.mode === 'cut') { const tgt = {G04: [260, 200, 380, 470], G05: [780, 260, 360, 400], G07: [1280, 200, 380, 470]}[v.target || 'G04']; const per = cut * 4; const side = Math.floor(per) % 4, f = per % 1; const [x, y, w, h] = tgt; const kx = [x + f * w, x + w, x + w - f * w, x][side], ky = [y, y + f * h, y + h, y + h - f * h][side];
      c.save(); c.translate(kx, ky); c.rotate(0.6); c.fillStyle = '#cfd3d8'; c.fillRect(0, -5, 70, 10); c.fillStyle = '#222'; c.fillRect(70, -8, 50, 16); c.restore(); }
    overline(c, v.caption, lt, 70, TXT); },
  g_sensor: (c, lt, v, d) => { damask(c); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H); const sweep = (lt * 0.8) % 1; c.strokeStyle = 'rgba(210,58,46,0.6)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(1700, 200); c.lineTo(200 + i * 300, 900); c.stroke(); }
    c.fillStyle = '#ddd'; c.beginPath(); c.roundRect(1650, 160, 100, 70, 12); c.fill(); c.fillStyle = Math.sin(lt * 12) > 0 ? '#ff3a2e' : '#661812'; c.beginPath(); c.arc(1700, 195, 14, 0, 7); c.fill();
    actor(c, lerp(400, 1000, sweep), 960, 360, POSES.walk(lt * 5), COP, {}); if (v.mode === 'smash') { const p = clamp01((lt - 1) / 0.4); c.save(); c.translate(1700, 195); c.rotate(p * 0.8); c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i) * 80 * p, Math.sin(i) * 80 * p); c.stroke(); } c.restore(); }
    overline(c, v.caption, lt, 110, TXT); },
  g_degas: (c, lt, v, d) => { damask(c); c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(0, 0, W, H); const n = 5, taken = Math.floor(clamp01(lt / Math.max(1, d - 0.5)) * 6);
    for (let i = 0; i < n; i++) { const x = 220 + i * 300; c.fillStyle = '#b8902f'; c.fillRect(x - 12, 300 - 12, 200 + 24, 260 + 24); c.fillStyle = i < taken ? '#1d3326' : '#e8dfc8'; c.fillRect(x, 300, 200, 260); if (i >= taken) { c.strokeStyle = '#6b5a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 30, 500); c.quadraticCurveTo(x + 100, 360 + i * 10, x + 170, 480); c.stroke(); } }
    mono(c, 'FIVE WORKS BY DEGAS', W / 2, 640, 34, GOLD, clamp01(lt - 0.4), 'center', true); actor(c, lerp(1700, 1200, P2(lt, d)), 960, 360, POSES.walk(lt * 5), COP, {face: 'left'}); overline(c, v.caption, lt, 110, TXT); },
  g_flag: (c, lt, v, d) => { damask(c); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H); c.fillStyle = '#7a5a36'; c.fillRect(940, 160, 16, 760); c.fillStyle = '#5a1f22'; c.fillRect(956, 200, 300, 190); c.strokeStyle = '#c9a74a'; c.lineWidth = 8; c.strokeRect(964, 208, 284, 174); c.beginPath(); c.arc(1106, 295, 50, 0.3, Math.PI - 0.3); c.stroke();
    const tw = Math.sin(lt * 8) * 0.3; c.save(); c.translate(948, 150); c.rotate(tw); c.fillStyle = '#c9a74a'; c.beginPath(); c.moveTo(0, -60); c.lineTo(-50, 0); c.lineTo(0, 10); c.lineTo(50, 0); c.closePath(); c.fill(); c.restore();
    actor(c, 760, 960, 420, POSES.armsUp(), COP, {}); c.fillStyle = '#3a2a1e'; c.fillRect(680, 930, 160, 20); mono(c, 'THE BRONZE EAGLE FINIAL', 948, 70, 34, GOLD, clamp01(lt - 0.6), 'center', true); overline(c, v.caption, lt, 990, GOLD); },
  g_blue: (c, lt, v, d) => { c.fillStyle = '#1f2c44'; c.fillRect(0, 0, W, 900); c.fillStyle = '#3b2a1d'; c.fillRect(0, 900, W, 180); frameRect(c, 760, 260, 380, 300, v.mode === 'empty' ? null : IM.G06, {empty: v.mode === 'empty'});
    const k = clamp01(lt / 1.2); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(210,58,46,${0.2 * k})`; c.beginPath(); c.arc(300 + i * 260, 980, 14, 0, 7); c.fill(); } mono(c, v.note || 'THE BLUE ROOM', W / 2, 700, 36, GOLD, k, 'center', true); if (v.q) big(c, '?', W / 2, 200, 150, RED, clamp01(lt - 0.8), 2); overline(c, v.caption, lt, 110, TXT); },
  g_tapes: (c, lt, v, d) => { concrete(c, '#23262b'); c.fillStyle = '#2b2f36'; c.fillRect(560, 420, 800, 220); c.fillStyle = '#111'; c.fillRect(640, 470, 300, 40); const p = easeOut(clamp01((lt - 0.4) / 1)); c.fillStyle = '#1a1a1a'; c.fillRect(660, 470 - p * 200, 260, 120); c.fillStyle = '#e8e4dc'; c.fillRect(700, 490 - p * 200, 180, 30);
    c.fillStyle = '#efe9dc'; for (let i = 0; i < 5; i++) c.fillRect(1100 + i * 6, 470 - (lt > 1.2 ? (lt - 1.2) * 160 : 0) - i * 8, 200, 30); actor(c, 1520, 960, 420, POSES.reach(1), COP, {face: 'left'}); overline(c, v.caption, lt, 110); },
  g_frame_chair: (c, lt, v, d) => { office(c, lt); c.fillStyle = '#2b1e16'; c.fillRect(880, 640, 260, 30); c.fillRect(1060, 420, 30, 220); frameRect(c, 900, 470, 200, 140, null, {empty: true}); mono(c, 'LEFT ON THE SECURITY DIRECTOR\'S CHAIR', W / 2, 980, 32, GOLD, clamp01(lt - 0.5), 'center', true); overline(c, v.caption, lt, 110, TXT); },
  g_trips: (c, lt, v, d) => { street(c, lt); facade(c, lt, 1100); car(c, 540, 900, 0.85); const trip = (lt % 3) / 3; for (let i = 0; i < 2; i++) { const x = lerp(1240, 760, trip) + i * 120; actor(c, x, 920, 330, POSES.walk(lt * 6 + i), COP, {face: 'left'}); c.fillStyle = '#b8902f'; c.fillRect(x - 60, 680, 90, 70); }
    if (v.clock) mono(c, v.clock, 1700, 120, 48, GOLD, 1, 'right', true); overline(c, v.caption, lt, 110); },
  g_morning: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f7389'); g.addColorStop(1, '#c9b79a'); c.fillStyle = g; c.fillRect(0, 0, W, H); facade(c, lt, 820); c.fillStyle = '#4a4d53'; c.fillRect(0, 920, W, 160);
    actor(c, 760, 930, 330, lt < 1.6 ? POSES.walk(lt * 5) : POSES.point(), STYLES.guard, {}); if (v.police) { car(c, lerp(-300, 380, easeOut(clamp01((lt - 0.8) / 1.2))), 910, 0.7, '#1d2433'); c.fillStyle = Math.sin(lt * 14) > 0 ? '#2f6bd2' : '#d23a2e'; c.fillRect(lerp(-300, 380, easeOut(clamp01((lt - 0.8) / 1.2))) - 40, 760, 80, 20); } overline(c, v.caption, lt, 110, INK); },
  g_found: (c, lt, v, d) => { concrete(c, '#191b1e'); c.fillStyle = '#4b3a2a'; c.fillRect(0, 300, W, 40); const r1 = actor(c, 700, 940, 380, POSES.sitWork(0), STYLES.guard, {}); c.fillStyle = '#9aa0a6'; c.fillRect(r1.head[0] - 26, r1.head[1] - 12, 52, 20);
    actor(c, 1200, 940, 400, POSES.point(), COP, {face: 'left'}); actor(c, 1420, 940, 400, POSES.walk(lt * 3), COP, {face: 'left'}); torchBeam(c, 1180, 600, Math.PI - 0.1, 800); overline(c, v.caption, lt, 110); },
  g_floor: (c, lt, v, d) => { c.fillStyle = '#3b2a1d'; c.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { c.save(); c.translate(300 + (i * 233) % 1300, 300 + (i * 157) % 500); c.rotate((i * 0.7) % 1.2 - 0.6); c.strokeStyle = '#c9a238'; c.lineWidth = 18; c.strokeRect(-110, -80, 220, 160); c.strokeStyle = '#e2c46a'; c.lineWidth = 4; c.strokeRect(-96, -66, 192, 132); c.restore(); }
    c.fillStyle = 'rgba(255,240,200,0.12)'; c.beginPath(); c.arc(960, 540, 600, 0, 7); c.fill(); overline(c, v.caption, lt, 110, TXT); },
  g_news: (c, lt, v, d) => { c.fillStyle = '#e8e2d2'; c.fillRect(0, 0, W, H); const sp = easeOut(clamp01(lt / 1)); c.save(); c.translate(W / 2, 520); c.rotate((1 - sp) * 6); c.scale(0.3 + 0.7 * sp, 0.3 + 0.7 * sp); c.fillStyle = '#f6f1e4'; c.fillRect(-640, -380, 1280, 760); c.fillStyle = '#111';
    c.font = '700 120px "Oswald"'; c.textAlign = 'center'; c.fillText(v.head || 'MUSEUM ROBBED', 0, -200); c.font = '700 54px "Oswald"'; c.fillText(v.sub || '13 WORKS STOLEN', 0, -110); for (let i = 0; i < 9; i++) { c.fillStyle = '#bbb'; c.fillRect(-560, -40 + i * 40, 520, 14); c.fillRect(40, -40 + i * 40, 520, 14); } c.restore(); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); },
  g_board: (c, lt, v, d) => { c.fillStyle = '#6b4a2a'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a44'; c.fillRect(120, 100, 1680, 860); const items = v.items || ['INSIDE JOB?', 'THE BOSTON MOB?', 'THE FAKE POLICE'];
    const pos = [[460, 330], [1460, 330], [960, 720], [460, 760], [1460, 760]]; const k = Math.min(items.length, Math.floor(clamp01(lt / Math.max(1, d - 0.6)) * items.length) + 1);
    c.strokeStyle = '#c0392b'; c.lineWidth = 4; for (let i = 1; i < k; i++) { c.beginPath(); c.moveTo(...pos[0]); c.lineTo(...pos[i]); c.stroke(); }
    for (let i = 0; i < k; i++) { const [x, y] = pos[i]; c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * 0.04); c.fillStyle = '#efe9dc'; c.fillRect(-200, -110, 400, 220); headShape(c, -110, 0, 0.6, {hair: '#2a1c12', skin: '#c9a184'}); c.font = '700 40px "Oswald"'; c.fillStyle = INK; c.textAlign = 'left'; c.fillText(items[i], -50, 15); c.restore(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, y - 110, 12, 0, 7); c.fill(); }
    overline(c, v.caption, lt, 60, TXT); },
  g_cctv: (c, lt, v, d) => { c.fillStyle = '#0d0f10'; c.fillRect(0, 0, W, H); c.save(); c.filter = 'grayscale(1) contrast(1.3)'; concrete(c, '#3a3d40'); c.fillStyle = '#5a4a3a'; c.fillRect(820, 260, 320, 620); actor(c, 760, 940, 400, POSES.reach(0.8), STYLES.guard, {}); actor(c, lerp(1300, 1000, P2(lt, d)), 940, 400, POSES.walk(lt * 4), STYLES.agent, {face: 'left'}); c.restore();
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + 0.04 * Math.random()})`; c.fillRect(0, (i * 27 + lt * 300) % H, W, 2); } mono(c, v.stamp || 'MARCH 17, 1990 · NIGHT BEFORE', 120, 80, 34, '#e8e4dc', 1, 'left', true); mono(c, 'ILLUSTRATION OF FBI-RELEASED FOOTAGE', W / 2, 1020, 26, MUT, 1, 'center', true); overline(c, v.caption, lt, 960, GOLD); },
  g_suspects: (c, lt, v, d) => { concrete(c, '#22252a'); for (let i = 0; i < 2; i++) { const x = 640 + i * 640; actor(c, x, 900, 460, POSES.stand(), {...STYLES.shadow, shirt: '#1c1f25', pants: '#14161a'}, {noFace: true}); if (lt > 1 + i * 0.4) stamp(c, 'DECEASED', x, 560, lt - 1 - i * 0.4, {size: 70, rot: -8}); }
    mono(c, v.note || 'THE FBI SAYS BOTH THIEVES ARE DEAD (2015)', W / 2, 1000, 32, GOLD, clamp01(lt - 0.4), 'center', true); overline(c, v.caption, lt, 110); },
  g_reward: (c, lt, v, d) => { c.fillStyle = '#1b2a22'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.save(); c.translate((i * 197) % W, (i * 131 + lt * 60) % H); c.rotate(i); c.fillStyle = 'rgba(120,160,110,0.35)'; c.fillRect(-60, -26, 120, 52); c.restore(); }
    const n = counter(lt, v.value || 10000000, Math.min(2, d * 0.6)); c.save(); c.shadowColor = '#000'; c.shadowBlur = 40; big(c, '$' + fmt(n), W / 2, 560, 200, TXT, 1, 4); c.restore(); mono(c, v.caption2 || 'REWARD FOR INFORMATION', W / 2, 660, 44, GOLD, clamp01(lt - 0.5), 'center', true); overline(c, v.caption, lt, 110); },
  g_visitors: (c, lt, v, d) => { gallery(c, lt, [{x: 360, y: 200, w: 380, h: 470, empty: true}, {x: 1180, y: 260, w: 360, h: 400, empty: true}], {lit: true}); for (let i = 0; i < 3; i++) actor(c, 500 + i * 420 + Math.sin(lt * 0.4 + i) * 30, 980, 360, POSES.stand(), [STYLES.scientist, STYLES.prisoner2, STYLES.agent][i], {face: i === 2 ? 'left' : 'right'}); overline(c, v.caption, lt, 80, TXT); },
});

// ---------- Zodiac cipher 2D story scenes (spliced into fast/zodiac.mjs before caption()) ----------
// Cipher glyphs are an ILLUSTRATION (procedural look-alike symbols), never presented as the real transcription.
const ZINK = '#25306a', ZPAPER = '#ebe4d6';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const LET = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
function glyph(c, id, x, y, s, col = ZINK, lw = 0.1) { // 0-24 letters, 25-36 reversed letters, 37-63 shapes
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * lw); c.lineCap = 'round';
  if (id < 37) { if (id >= 25) c.scale(-1, 1); const ch = LET[id < 25 ? id : (id - 25) * 2 % 25]; c.font = `700 ${s}px "Courier Prime Bold"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, s * 0.04); c.restore(); return; }
  const r = s * 0.36, k = id - 37;
  switch (k % 14) {
    case 0: c.beginPath(); c.moveTo(0, -r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.stroke(); break;
    case 1: c.beginPath(); c.moveTo(0, -r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill(); break;
    case 2: c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); break;
    case 3: c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); break;
    case 4: c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.25, 0, 7); c.fill(); break;
    case 5: c.strokeRect(-r, -r, r * 2, r * 2); break;
    case 6: c.fillRect(-r, -r, r * 2, r * 2); break;
    case 7: c.strokeRect(-r, -r, r * 2, r * 2); c.fillRect(-r, -r, r, r * 2); break;
    case 8: c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); break;
    case 9: c.beginPath(); c.arc(0, 0, r * 0.8, 0, 7); c.moveTo(-r * 1.2, 0); c.lineTo(r * 1.2, 0); c.moveTo(0, -r * 1.2); c.lineTo(0, r * 1.2); c.stroke(); break;
    case 10: c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r * 0.2, -r); c.lineTo(r, -r * 0.2); c.stroke(); break;
    case 11: c.beginPath(); c.moveTo(-r, r); c.lineTo(0, -r); c.lineTo(r, r); c.stroke(); c.beginPath(); c.arc(0, r * 0.3, r * 0.18, 0, 7); c.fill(); break;
    case 12: c.beginPath(); c.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); break;
    default: c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(-r, r); c.lineTo(r, r); c.stroke();
  }
  if (k >= 14) { c.beginPath(); c.arc(r * 0.9, -r * 0.9, r * 0.16, 0, 7); c.fill(); }
  c.restore();
}
const GID = (n, seed = 0) => [...Array(n)].map((_, i) => Math.floor(rnd(i * 3.7 + seed) * 64));
const G340 = GID(340, 1), G408 = GID(408, 7);
// Draw a cipher sheet. Returns geometry so overlays can find cells.
function sheet(c, lt, {n = 340, cx = W / 2, cy = 540, h = 900, reveal = 1, cellFx = null, ink = ZINK, paper = ZPAPER, tilt = -0.012, scale = 1} = {}) {
  const rows = n === 408 ? 24 : 20, cols = 17, ids = n === 408 ? G408 : G340; const cell = (h - 60) / rows; const w = cols * cell + 60;
  c.save(); c.translate(cx, cy); c.rotate(tilt); c.scale(scale, scale); c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 50; c.shadowOffsetY = 24; c.fillStyle = paper; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent';
  c.fillStyle = 'rgba(120,90,60,0.06)'; for (let i = 0; i < 12; i++) c.fillRect(-w / 2 + rnd(i) * w * 0.8, -h / 2 + rnd(i + 9) * h * 0.9, 80 + rnd(i + 3) * 120, 2);
  const shown = Math.floor(reveal * n); const geo = {x0: -w / 2 + 30 + cell / 2, y0: -h / 2 + 30 + cell / 2, cell, rows, cols};
  for (let i = 0; i < Math.min(shown, rows * cols); i++) { const r = Math.floor(i / cols), k = i % cols; const x = geo.x0 + k * cell, y = geo.y0 + r * cell;
    const fx = cellFx ? cellFx(i, r, k, x, y, cell) : null; if (fx === 'skip') continue; glyph(c, ids[i], x, y, cell * 0.62, fx || ink); }
  c.restore(); return geo;
}
const cellXY = (geo, i, cx = W / 2, cy = 540) => [cx + geo.x0 + (i % 17) * geo.cell, cy + geo.y0 + Math.floor(i / 17) * geo.cell];
function deskRoom(c, lt, {wall = '#232a33', warm = 0.25} = {}) { concrete(c, wall); c.fillStyle = '#3b2f24'; c.fillRect(0, 820, W, 260); c.fillStyle = '#4a3b2c'; c.fillRect(0, 812, W, 12); lamp(c, 300, 180, lt, 520, warm); }
function monitor(c, x, y, w, h, drawScreen) { c.fillStyle = '#15171b'; c.beginPath(); c.roundRect(x - 14, y - 14, w + 28, h + 28, 12); c.fill(); c.fillStyle = '#0b1220'; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); drawScreen(x, y, w, h); c.restore(); c.fillStyle = '#15171b'; c.fillRect(x + w / 2 - 20, y + h + 14, 40, 60); c.fillRect(x + w / 2 - 90, y + h + 70, 180, 12); }
function codeLines(c, x, y, w, h, lt, col = 'rgba(120,200,150,0.85)') { c.font = '400 22px "Courier Prime"'; c.textAlign = 'left'; for (let i = 0; i < 14; i++) { const s = (i + Math.floor(lt * 3)) % 9; c.fillStyle = i % 4 === 0 ? 'rgba(217,194,122,0.9)' : col; c.fillRect(x + 30 + (s % 3) * 30, y + 30 + i * 30, 120 + ((s * 97) % 260), 10); } }
function smallGrid(c, x, y, cell, lt, {n = 136, col = 'rgba(217,194,122,0.85)', off = 0} = {}) { for (let i = 0; i < n; i++) glyph(c, G340[(i + off) % 340], x + (i % 17) * cell, y + Math.floor(i / 17) * cell, cell * 0.6, col); }
function paperNews(c, x, y, s, head, sub, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#f3eee2'; c.fillRect(-420, -280, 840, 560); c.fillStyle = '#111'; c.font = '700 30px "Oswald"'; c.textAlign = 'center'; c.fillText('THE DAILY · 1969', 0, -235); c.fillRect(-390, -222, 780, 3); c.font = '700 92px "Oswald"'; c.fillText(head, 0, -130); c.font = '700 42px "Oswald"'; c.fillText(sub || '', 0, -70);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 10; k++) glyph(c, G408[i * 10 + k], -150 + k * 34, -10 + i * 36, 22, '#222'); for (let i = 0; i < 8; i++) { c.fillStyle = '#bbb'; c.fillRect(-390, -20 + i * 32, 200, 10); c.fillRect(220, -20 + i * 32, 170, 10); } c.restore(); }
const ZSTY = {
  dave: {...STYLES.scientist, shirt: '#3e5a7a', pants: '#2b3140', hair: '#5a4632'},
  sam: {...STYLES.scientist, shirt: '#6a4b3a', pants: '#2f343d', hair: '#3a2c20'},
  jarl: {...STYLES.scientist, shirt: '#3d5a44', pants: '#262b33', hair: '#a07a4a'},
  don: {...STYLES.agent, jacket: '#5a4a3a', tie: '#2f3a4f', hat: null},
  bettye: {...STYLES.scientist, shirt: '#8a3d4a', pants: '#3a2f38', hair: '#5a3a22'},
  shadow: {...STYLES.shadow, shirt: '#14161a', pants: '#101216'},
};
function longHair(c, at, col) { if (!at) return; const [hx, hy] = at.head; c.fillStyle = col; c.beginPath(); c.ellipse(hx - 6, hy + 14, 34, 46, 0, 0, 7); c.fill(); }
function worldMap(c, lt, {lon0 = 20, k = 5.2, cy = 560} = {}) {
  c.fillStyle = '#0c1218'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(95,143,176,0.10)'; c.lineWidth = 1; for (let g = -180; g <= 180; g += 15) { const x = W / 2 + (g - lon0) * k; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let g = -75; g <= 75; g += 15) { const y = cy - g * k; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const pr = ([x, y]) => { let dx = x - lon0; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; return [W / 2 + dx * k, cy - y * k]; };
  c.fillStyle = '#20242a'; c.strokeStyle = '#4a4740'; c.lineWidth = 1.2;
  for (const r of LAND) { c.beginPath(); let px = null; r.forEach((p, i) => { const [x, y] = pr(p); if (i && Math.abs(x - px) > W / 2) c.moveTo(x, y); else (i ? c.lineTo(x, y) : c.moveTo(x, y)); px = x; }); c.closePath(); c.fill(); c.stroke(); }
  return pr;
}
const HUBS = [[-79.94, 37.27, 'VIRGINIA', true], [144.96, -37.81, 'MELBOURNE', false], [4.4, 50.85, 'BELGIUM', true]];
function screenTV(c, x, y, w, h, drawIn) { c.fillStyle = '#4a3624'; c.beginPath(); c.roundRect(x - 60, y - 50, w + 220, h + 100, 30); c.fill(); c.fillStyle = '#2a1e14'; c.fillRect(x + w + 50, y + 20, 90, h - 40); for (let i = 0; i < 2; i++) { c.fillStyle = '#c9b27a'; c.beginPath(); c.arc(x + w + 95, y + 70 + i * 110, 26, 0, 7); c.fill(); }
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 40); c.clip(); c.filter = 'grayscale(1) contrast(1.1)'; drawIn(x, y, w, h); c.filter = 'none'; c.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < h; i += 6) c.fillRect(x, y + i, w, 2); c.restore(); }
function wallPhone(c, x, y, lt, ring) { c.fillStyle = '#1b1d21'; c.beginPath(); c.roundRect(x - 50, y - 30, 100, 60, 14); c.fill(); c.fillRect(x - 60, y - 52, 120, 24); if (ring) { const sh = Math.sin(lt * 40) * 4; c.save(); c.translate(sh, 0); c.fillRect(x - 60, y - 58, 120, 24); c.restore(); radioWaves(c, x, y - 40, lt, GOLD, 3, -Math.PI / 2); } }

Object.assign(S, {
  z_grid: (c, lt, v, d) => { bg(c); const n = v.n || 340; const z = lerp(1, 1.06, clamp01(lt / Math.max(d, 4)));
    const hl = v.hl; const kill = hl === 'kill' ? Math.floor(lt * 6) % (n - 4) : -9; const trail = hl === 'trail' ? [33, 97, 151, 220, 288, 350].slice(0, 1 + Math.floor(lt * 1.6)) : [];
    const rep = hl === 'repeat' ? new Set([12, 45, 46, 120, 121, 200, 260, 261, 330, 331]) : null; const sparse = hl === 'sparse';
    const geo = sheet(c, lt, {n, h: 860, cy: 575, scale: z, paper: v.dim ? '#3a3833' : ZPAPER, ink: v.dim ? 'rgba(235,228,214,0.35)' : ZINK, reveal: v.count ? 1 : clamp01(lt / 1.6 + 0.35), cellFx: (i, r, k) => {
      if (rep && rep.has(i) && lt > 0.8) return RED; if (i >= kill && i < kill + 4) return RED; if (trail.some((t) => i >= t && i < t + 4)) return RED; if (sparse && rnd(i * 9) > 0.18 && lt > 1) return 'rgba(37,48,106,0.25)'; return null; }});
    if (v.count) { const p = clamp01((lt - 0.4) / 1.6); for (let r = 0; r < 20 * p; r++) mono(c, String(r + 1), W / 2 - geo.cell * 17 / 2 - 70, 575 + geo.y0 + r * geo.cell + 10, 22, GOLD, 1, 'right', true); if (lt > 1.6) { big(c, '20 × 17', 1650, 560, 110, GOLD, clamp01(lt - 1.6), 3); mono(c, '= 340', 1650, 660, 50, TXT, clamp01(lt - 1.9), 'center', true); } }
    if (v.glow) { const q = 0.5 + 0.5 * Math.sin(lt * 2); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W / 2, 540, 100, W / 2, 540, 700); g.addColorStop(0, `rgba(210,58,46,${0.12 + 0.08 * q})`); g.addColorStop(1, 'rgba(210,58,46,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
    if (v.dim) { c.fillStyle = 'rgba(8,8,10,0.25)'; c.fillRect(0, 0, W, H); }
    mono(c, 'ILLUSTRATION · NOT THE REAL SYMBOLS', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 85); },
  z_path: (c, lt, v, d) => { bg(c); const geo = sheet(c, lt, {h: 900, cx: 760, cellFx: (i, r) => (v.rows && r >= 9 && !v.sections ? 'rgba(37,48,106,0.22)' : null)});
    const cw = geo.cell * 17, x0 = 760 + geo.x0 - geo.cell / 2, y0 = 540 + geo.y0 - geo.cell / 2;
    if (v.sections) { const cols = ['rgba(210,58,46,0.16)', 'rgba(95,143,176,0.18)', 'rgba(217,194,122,0.28)']; const bands = [[0, 9], [9, 18], [18, 20]]; bands.forEach(([a, b2], j) => { const p = clamp01((lt - 0.3 - j * 0.5) / 0.4); if (v.last && j < 2) { c.fillStyle = 'rgba(8,8,10,0.35)'; c.fillRect(x0, y0 + a * geo.cell, cw * p, (b2 - a) * geo.cell); return; } c.fillStyle = cols[j]; c.fillRect(x0, y0 + a * geo.cell, cw * p, (b2 - a) * geo.cell); c.strokeStyle = [RED, BLUE, GOLD][j]; c.lineWidth = 4; c.strokeRect(x0, y0 + a * geo.cell, cw * p, (b2 - a) * geo.cell); if (p > 0.5) mono(c, ['SECTION 1 · 9 ROWS', 'SECTION 2 · 9 ROWS', 'LAST ROWS'][j], 1420, y0 + ((a + b2) / 2) * geo.cell + 10, 34, [RED, BLUE, GOLD][j], p, 'left', true); }); }
    else if (v.rows) { c.strokeStyle = RED; c.lineWidth = 5; c.strokeRect(x0, y0, cw, 9 * geo.cell); mono(c, '9 ROWS', 1420, y0 + 4.5 * geo.cell, 40, RED, clamp01(lt / 0.5), 'left', true); }
    if (v.knight) { const steps = Math.floor(clamp01((lt - 0.4) / Math.max(1, d - 1)) * 40); let r = 0, k = 0; const pts = []; for (let s = 0; s <= steps; s++) { pts.push([x0 + (k + 0.5) * geo.cell, y0 + (r + 0.5) * geo.cell]); r = (r + 1) % 9; k = (k + 2) % 17; }
      c.strokeStyle = 'rgba(210,58,46,0.9)'; c.lineWidth = 4; c.beginPath(); pts.forEach((p, i) => (i && Math.abs(p[0] - pts[i - 1][0]) < geo.cell * 3 && p[1] > pts[i - 1][1] ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); pts.forEach((p, i) => { c.fillStyle = i === pts.length - 1 ? GOLD : RED; c.beginPath(); c.arc(p[0], p[1], i === pts.length - 1 ? 13 : 7, 0, 7); c.fill(); });
      c.font = '700 40px "Courier Prime Bold"'; const msg = 'IHOPEYOUAREHAVINGLOTSOFFUNINTRYINGTOCATCHME'; c.fillStyle = GOLD; c.textAlign = 'left'; const line = msg.slice(0, steps); c.fillText(line.slice(-16), 1400, 540); mono(c, 'READ IN STEPS →', 1400, 470, 30, RED, 1, 'left', true); }
    mono(c, 'ILLUSTRATION · SIMPLIFIED', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 60); },
  z_decode: (c, lt, v, d) => { bg(c); const plain = v.plain || ''; const n = plain.length; const cols = 17, cell = 84, rows = Math.ceil(n / cols); const x0 = W / 2 - (cols * cell) / 2 + cell / 2, y0 = 540 - (rows * cell * 1.6) / 2 + 40;
    const k = Math.floor(clamp01((lt - 0.5) / Math.max(1, Math.min(d - 1, n * 0.08))) * (v.partial ? n : n)); c.fillStyle = 'rgba(235,228,214,0.06)'; c.fillRect(x0 - cell, y0 - cell, cols * cell + cell, rows * cell * 1.6 + cell);
    for (let i = 0; i < n; i++) { const x = x0 + (i % cols) * cell, y = y0 + Math.floor(i / cols) * cell * 1.6; const done = i < k; const fl = i === k ? Math.abs(Math.sin(lt * 20)) : 0;
      glyph(c, (v.n === 408 ? G408 : G340)[i * 7 % 340], x, y - 20, cell * 0.5, done ? 'rgba(160,160,170,0.35)' : 'rgba(235,228,214,0.9)');
      if (done) { c.font = '700 54px "Courier Prime Bold"'; c.textAlign = 'center'; c.fillStyle = v.bad ? (i % 3 ? '#9a6a64' : RED) : GOLD; c.fillText(plain[i], x, y + 52); } else if (fl) { c.fillStyle = `rgba(217,194,122,${fl})`; c.fillRect(x - 24, y + 22, 48, 5); } }
    if (v.bad && lt > 2.2) stamp(c, 'NONSENSE', W / 2, 900, lt - 2.2, {size: 90, rot: -6});
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_scramble: (c, lt, v, d) => { bg(c); if (v.many) { for (let j = 0; j < 7; j++) { const p = easeOut(clamp01((lt - j * 0.3) / 0.6)); c.save(); c.globalAlpha *= p; c.translate(420 + j * 180, 560 + Math.sin(j) * 40 + (1 - p) * 80); c.rotate((j - 3) * 0.06); c.fillStyle = ZPAPER; c.fillRect(-150, -230, 300, 460); for (let i = 0; i < 17 * 11; i++) glyph(c, G340[(i * (j * 2 + 3)) % 340], -128 + (i % 17) * 16, -200 + Math.floor(i / 17) * 38, 12, ZINK); c.restore(); }
      big(c, fmt(Math.floor(easeOut(clamp01(lt / Math.max(1.2, d - 0.8))) * 650000)), W / 2, 960, 90, GOLD, 1, 4); }
    else { const p = easeInOut(clamp01((lt - 0.4) / 1.6)); const cell = 64; const x0 = W / 2 - 8 * cell, y0 = 260; for (let i = 0; i < 170; i++) { const a = i, bI = Math.floor(rnd(i * 5) * 170); const ax = x0 + (a % 17) * cell, ay = y0 + Math.floor(a / 17) * cell, bx = x0 + (bI % 17) * cell, by = y0 + Math.floor(bI / 17) * cell; const arc = Math.sin(p * Math.PI) * 60; glyph(c, G340[i], lerp(ax, bx, p) + arc * (rnd(i) - 0.5), lerp(ay, by, p) - arc, cell * 0.55, i % 9 === 0 ? RED : 'rgba(235,228,214,0.9)'); } }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_reveal: (c, lt, v, d) => { c.fillStyle = '#050607'; c.fillRect(0, 0, W, H); const ws = v.words || []; const y0 = 540 - (ws.length - 1) * 90;
    ws.forEach((w2, j) => { const t0 = j === ws.length - 1 ? 0.3 : -5; let s = ''; for (let i = 0; i < w2.length; i++) { const lock = t0 + 0.4 + i * 0.06; s += w2[i] === ' ' ? ' ' : (lt > lock ? w2[i] : LET[Math.floor(rnd(i + Math.floor(lt * 20)) * 25)]); } big(c, s, W / 2, y0 + j * 180, 130, j === ws.length - 1 ? GOLD : TXT, 1, 10); });
    mono(c, 'FROM THE DECODED 340 CIPHER', W / 2, 960, 30, RED, clamp01(lt - 1.2), 'center', true); },
  z_compute: (c, lt, v, d) => { deskRoom(c, lt, {wall: '#1b2027', warm: 0.12}); monitor(c, 360, 120, 1200, 620, (x, y, w, h) => {
      c.fillStyle = '#0a0f17'; c.fillRect(x, y, w, h); const cnt = v.found ? v.value : Math.floor(easeOut(clamp01(lt / Math.max(1.5, d - 0.5))) * v.value); mono(c, 'READINGS TESTED', x + 40, y + 60, 26, MUT, 1, 'left', true); big(c, fmt(cnt), x + 330, y + 140, 80, GOLD, 1, 2);
      for (let i = 0; i < 12; i++) { const yy = y + 210 + i * 34; const id = Math.floor(lt * (v.scan ? 14 : 5)) + i; let str = ''; for (let k = 0; k < 30; k++) str += LET[Math.floor(rnd(id * 31 + k) * 25)]; const hit = v.found && i === 6; c.font = '400 26px "Courier Prime"'; c.textAlign = 'left'; c.fillStyle = hit ? GOLD : 'rgba(120,200,150,0.6)'; c.fillText(hit ? 'IHOPEYOUAREHAVINGLOTSOFFUNINTRYINGTOCATCHME'.slice(0, 30) : str, x + 40, yy); c.fillStyle = hit ? GOLD : 'rgba(210,58,46,0.7)'; c.fillRect(x + 640, yy - 18, hit ? 480 : 30 + rnd(id + i) * 90, 18); }
      if (v.found) { c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(x + 30, y + 210 + 6 * 34 - 28, w - 60, 38); if (lt > 0.6) mono(c, 'MATCH: ENGLISH WORDS', x + w - 40, y + 60, 30, GOLD, Math.abs(Math.sin(lt * 4)), 'right', true); }
      if (v.scan) { c.fillStyle = 'rgba(217,194,122,0.15)'; c.fillRect(x, y + 190 + ((lt * 200) % 420), w, 30); } });
    actor(c, 1680, 1000, 380, PO.sitWork(lt * 3), ZSTY.jarl, {face: 'left'}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 70); },
  z_score: (c, lt, v, d) => { bg(c); mono(c, 'ENGLISH SCORE', 300, 220, 34, MUT, 1, 'left', true); for (let i = 0; i < 7; i++) { const y = 300 + i * 90; const id = Math.floor(lt * 3) + i; let str = ''; for (let k = 0; k < 22; k++) str += LET[Math.floor(rnd(id * 17 + k) * 25)]; const good = !v.junk && i === 3 && lt > 1.5; const sc = good ? 0.92 : 0.08 + rnd(id * 3) * 0.2;
      c.font = '400 40px "Courier Prime"'; c.textAlign = 'left'; c.fillStyle = good ? GOLD : 'rgba(235,228,214,0.75)'; c.fillText(good ? 'HAVINGLOTSOFFUNINTRY' : str, 300, y); c.fillStyle = '#2a2d33'; c.fillRect(1000, y - 30, 620, 34); c.fillStyle = good ? GOLD : RED; c.fillRect(1000, y - 30, 620 * sc * easeOut(clamp01(lt / 0.8)), 34); }
    if (v.junk && lt > 1) stamp(c, 'NONSENSE', 1310, 860, lt - 1, {size: 80, rot: -6}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_coder: (c, lt, v, d) => { const who = v.who ?? 0; const sty = [ZSTY.dave, ZSTY.sam, ZSTY.jarl][who];
    if (v.mode === 'warehouse') { concrete(c, '#2a2d31'); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { c.fillStyle = '#3a3f46'; c.fillRect(k * 220, 180 + r * 230, 200, 14); c.fillStyle = ['#8a6a44', '#9a7a50', '#7a5a38'][(r + k) % 3]; c.fillRect(k * 220 + 20, 100 + r * 230, 70 + (k % 2) * 40, 80); c.fillRect(k * 220 + 110, 120 + r * 230, 70, 60); } c.fillStyle = '#26292e'; c.fillRect(0, 880, W, 200);
      actor(c, lerp(300, 900, P2(lt, d)), 950, 420, PO.walk(lt * 5), {...sty, shirt: '#c97a2a'}, {}); c.save(); c.translate(lerp(300, 900, P2(lt, d)) + 70, 720); c.fillStyle = '#9a7a50'; c.fillRect(-10, -60, 110, 80); c.restore(); }
    else { deskRoom(c, lt, {wall: ['#232a33', '#2a2730', '#20282a'][who], warm: 0.18});
      if (v.mode === 'math') { c.fillStyle = '#e8e6e0'; c.fillRect(1180, 160, 600, 380); c.strokeStyle = '#2b3a6a'; c.lineWidth = 4; c.font = '400 40px "Courier Prime"'; c.fillStyle = '#2b3a6a'; c.textAlign = 'left'; ['f(r,c) = (r+1, c+2)', 'n = 340', 'Σ log P(x)'].forEach((s, i) => c.fillText(s.slice(0, Math.floor(clamp01((lt - i * 0.6) / 0.8) * s.length)), 1220, 250 + i * 100)); }
      monitor(c, 620, 330, 520, 330, (x, y, w, h) => { if (v.mode === 'program') { c.fillStyle = '#1c2230'; c.fillRect(x, y, w, h); c.fillStyle = '#3a4560'; c.fillRect(x, y, w, 36); mono(c, 'AZdecrypt', x + 20, y + 26, 22, TXT, 1, 'left', true); c.fillStyle = '#2a3245'; c.fillRect(x + 30, y + 260, w - 60, 26); c.fillStyle = GOLD; c.fillRect(x + 30, y + 260, (w - 60) * ((lt * 0.35) % 1), 26); smallGrid(c, x + 50, y + 70, 26, lt, {n: 119}); }
        else { codeLines(c, x, y, w, h, lt); if (v.glow) smallGrid(c, x + 300, y + 40, 18, lt, {n: 102}); } });
      c.fillStyle = '#2c2420'; c.fillRect(560, 760, 760, 26); actor(c, 1400, 990, 440, PO.sitWork(lt * 6), sty, {face: 'left'});
      if (v.glow) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(880, 500, 50, 880, 500, 700); g.addColorStop(0, 'rgba(120,170,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); } }
    label(c, v.place, lt); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); },
  z_globe: (c, lt, v, d) => { const pr = worldMap(c, lt, {lon0: 30 + 10 * Math.sin(lt * 0.1), k: 4.6, cy: 520}); const pts = HUBS.map((h) => pr(h));
    if (v.links || lt > 1.2) { c.save(); c.strokeStyle = GOLD; c.lineWidth = 3; c.setLineDash([12, 10]); c.lineDashOffset = -lt * 40; const pairs = [[0, 2], [2, 1], [1, 0]]; pairs.forEach(([a, b2], j) => { const p = easeOut(clamp01((lt - 0.6 - j * 0.4) / 0.8)); if (p <= 0) return; const [ax, ay] = pts[a], [bx, by] = pts[b2]; const mx = (ax + bx) / 2, my = Math.min(ay, by) - 160; c.beginPath(); c.moveTo(ax, ay); for (let t = 0; t <= p; t += 0.02) { const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by; c.lineTo(x, y); } c.stroke(); }); c.restore(); }
    HUBS.forEach((h, i) => { const a = clamp01((lt - i * 0.35) / 0.4); const [x, y] = pts[i]; const q = (lt * 0.8 + i * 0.3) % 1; c.save(); c.globalAlpha *= a; c.strokeStyle = RED; c.lineWidth = 3; c.globalAlpha *= 1 - q; c.beginPath(); c.arc(x, y, 10 + q * 50, 0, 7); c.stroke(); c.restore(); c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); c.restore(); mono(c, h[2], x + (h[3] ? 24 : -24), y + 12, 34, TXT, a, h[3] ? 'left' : 'right', true); });
    overline(c, v.caption, lt, 90); },
  z_bay: (c, lt, v, d) => { c.fillStyle = '#0e141a'; c.fillRect(0, 0, W, H); const z = lerp(1, 1.05, clamp01(lt / d)); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
    c.fillStyle = '#20242a'; c.fillRect(0, 0, W, H); c.fillStyle = '#16354a'; const water = [[640, 1080], [700, 860], [760, 760], [700, 640], [620, 560], [520, 520], [470, 440], [560, 380], [760, 360], [900, 330], [1000, 300], [1080, 330], [1040, 400], [900, 430], [820, 470], [860, 560], [980, 700], [1060, 860], [1100, 1080]];
    c.beginPath(); water.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 520); c.lineTo(470, 470); c.lineTo(520, 540); c.lineTo(0, 640); c.fill(); c.fillStyle = '#1f4a63'; c.beginPath(); c.ellipse(1540, 200, 70, 150, 0.3, 0, 7); c.fill(); c.restore();
    const pins = {'SAN FRANCISCO': [560, 620], 'VALLEJO': [1000, 260], 'LAKE BERRYESSA': [1540, 200], 'BENICIA': [1110, 360]}; (v.pins || ['SAN FRANCISCO', 'VALLEJO', 'LAKE BERRYESSA']).forEach((n, i) => { const a = clamp01((lt - 0.3 - i * 0.5) / 0.4); const [x, y] = pins[n]; c.save(); c.globalAlpha *= a; c.fillStyle = RED; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.restore(); mono(c, n, x + 26, y + 12, 34, TXT, a, 'left', true); });
    mono(c, 'MAP NOT TO SCALE', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 80); },
  z_road: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#0d1013'; c.beginPath(); c.moveTo(0, 760); for (let x = 0; x <= W; x += 60) c.lineTo(x, 700 - 60 * Math.sin(x / 300) - 30 * Math.sin(x / 90)); c.lineTo(W, 1080); c.lineTo(0, 1080); c.fill();
    c.fillStyle = 'rgba(240,240,255,0.9)'; c.beginPath(); c.arc(1500, 200, 46, 0, 7); c.fill(); c.fillStyle = 'rgba(14,18,24,1)'; c.beginPath(); c.arc(1520, 190, 42, 0, 7); c.fill();
    if (v.lot) { c.fillStyle = '#15181c'; c.fillRect(0, 820, W, 260); c.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 6; i++) c.fillRect(200 + i * 300, 860, 10, 180); c.fillStyle = '#20232a'; c.fillRect(1600, 420, 12, 420); lamp(c, 1606, 420, lt, 420, 0.25); }
    else { c.fillStyle = '#17191d'; c.beginPath(); c.moveTo(0, 900); c.lineTo(W, 820); c.lineTo(W, 940); c.lineTo(0, 1040); c.fill(); c.strokeStyle = 'rgba(217,194,122,0.4)'; c.setLineDash([40, 40]); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 970); c.lineTo(W, 880); c.stroke(); c.setLineDash([]); }
    const z = lerp(1, 1.08, clamp01(lt / d)); c.save(); c.translate(860, 880); c.scale(z * 0.8, z * 0.8); car(c, 0, 0, 1, '#3a3f4a'); c.restore(); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 0, W, H); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_taxi: (c, lt, v, d) => { night(c, 0, lt); for (let i = 0; i < 9; i++) { const x = i * 230 - 40, h2 = 330 + (i % 3) * 60; c.fillStyle = ['#2a2f3a', '#332c35', '#2c3530'][i % 3]; c.fillRect(x, 860 - h2, 220, h2); c.beginPath(); c.moveTo(x - 10, 860 - h2); c.lineTo(x + 110, 860 - h2 - 80); c.lineTo(x + 230, 860 - h2); c.fill(); for (let w2 = 0; w2 < 2; w2++) for (let r = 0; r < 2; r++) { c.fillStyle = (i + w2 + r) % 3 === 0 ? 'rgba(255,214,150,0.55)' : '#15171b'; c.fillRect(x + 40 + w2 * 90, 860 - h2 + 60 + r * 130, 50, 90); } }
    c.fillStyle = '#121418'; c.fillRect(0, 860, W, 220); c.fillStyle = '#2a2c31'; c.fillRect(0, 852, W, 10); c.fillStyle = '#20232a'; c.fillRect(1500, 470, 12, 390); lamp(c, 1506, 470, lt, 380, 0.28);
    const x = v.dark ? 980 : lerp(-300, 2200, clamp01(lt / Math.max(3, d))); c.save(); c.translate(x, 990); c.scale(0.8, 0.8); car(c, 0, 0, 1, '#c9a227'); c.fillStyle = '#2a2a2a'; c.fillRect(-60, -230, 120, 40); mono(c, 'TAXI', 0, -200, 26, '#e8d27a', 1, 'center', true); c.restore();
    if (v.dark) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(200,210,230,0.06)'; for (let i = 0; i < 4; i++) c.fillRect(0, 500 + i * 90 + Math.sin(lt + i) * 20, W, 70); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_candles: (c, lt, v, d) => { c.fillStyle = '#07080a'; c.fillRect(0, 0, W, H); const n = v.n || 5, tot = n + (v.plus || 0); const sp = 240, x0 = W / 2 - ((tot - 1) * sp) / 2;
    for (let i = 0; i < tot; i++) { const x = x0 + i * sp, surv = i >= n; const a = surv ? clamp01((lt - 0.4 - (i - n) * 0.4) / 0.5) : (v.plus ? 1 : clamp01((lt - 0.2 - i * 0.35) / 0.4)); if (a <= 0) continue; c.save(); c.globalAlpha *= a;
      if (surv) { c.fillStyle = 'rgba(120,160,210,0.15)'; c.beginPath(); c.arc(x, 620, 120, 0, 7); c.fill(); c.fillStyle = '#9cb8d8'; c.beginPath(); c.arc(x, 620, 26, 0, 7); c.fill(); c.restore(); continue; }
      c.fillStyle = '#e8e0cc'; c.fillRect(x - 26, 640, 52, 220); const f = 1 + 0.08 * Math.sin(lt * 9 + i * 2); const g = c.createRadialGradient(x, 600, 5, x, 600, 160 * f); g.addColorStop(0, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(x - 200, 400, 400, 400); c.fillStyle = '#ffd690'; c.beginPath(); c.ellipse(x, 605, 12 * f, 30 * f, 0, 0, 7); c.fill(); c.restore(); }
    if (v.plus) mono(c, 'SURVIVED', x0 + (n + 0.5) * sp, 820, 30, '#9cb8d8', clamp01(lt - 0.8), 'center', true); overline(c, v.caption, lt, 200); },
  z_typer: (c, lt, v, d) => { concrete(c, '#1c1d20'); lamp(c, 1300, 150, lt, 700, 0.3); c.fillStyle = '#3b2f24'; c.fillRect(0, 700, W, 380); c.save(); c.translate(960, 820); c.rotate(-0.05); c.fillStyle = '#efe9dc'; c.fillRect(-380, -250, 760, 500); c.strokeStyle = '#25306a'; c.lineWidth = 4;
    const n = Math.floor(lt * 2.2); for (let i = 0; i < Math.min(n, 9); i++) { c.beginPath(); for (let x = -340; x < 300 - (i % 3) * 60; x += 14) c.lineTo(x, -200 + i * 46 + Math.sin(x * 0.3 + i) * 6); c.stroke(); }
    const px = -340 + ((lt * 300) % 600), py = -200 + Math.min(n, 8) * 46; c.restore(); actor(c, 1720, 1100, 700, PO.reach(0.9), ZSTY.shadow, {face: 'left', noFace: true}); c.fillStyle = '#111'; c.save(); c.translate(960 + px, 820 + py - 30); c.rotate(0.7); c.fillRect(-6, -110, 12, 120); c.restore();
    c.save(); c.translate(400, 560); c.rotate(0.1); c.fillStyle = '#e2d8c4'; c.fillRect(-160, -100, 320, 200); c.strokeStyle = '#b8ad96'; c.lineWidth = 3; c.beginPath(); c.moveTo(-160, -100); c.lineTo(0, 10); c.lineTo(160, -100); c.stroke(); c.restore();
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_mail3: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#15181d'; c.fillRect(0, 900, W, 180); const tg = v.one ? [['CHRONICLE', 1450]] : [['CHRONICLE', 900], ['EXAMINER', 1260], ['TIMES-HERALD', 1620]];
    tg.forEach(([n, x], i) => { c.fillStyle = '#2b2f37'; c.fillRect(x - 150, 380, 300, 520); for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) { c.fillStyle = (r + k + i) % 3 ? 'rgba(255,214,150,0.5)' : '#15171b'; c.fillRect(x - 120 + k * 90, 420 + r * 90, 60, 50); } mono(c, n, x, 360, 32, GOLD, 1, 'center', true); });
    c.fillStyle = '#2d4a7a'; c.beginPath(); c.roundRect(240, 600, 220, 300, 30); c.fill(); c.fillStyle = '#1d2d4a'; c.fillRect(270, 660, 160, 18); mono(c, 'U.S. MAIL', 350, 760, 28, '#e8e4dc', 1, 'center', true);
    tg.forEach(([, x], i) => { const p = easeInOut(clamp01((lt - 0.4 - i * 0.35) / 1.4)); if (p <= 0) return; const ex = lerp(350, x, p), ey = lerp(640, 600, p) - Math.sin(p * Math.PI) * 300; c.save(); c.translate(ex, ey); c.rotate(Math.sin(p * 6) * 0.2); c.fillStyle = '#efe9dc'; c.fillRect(-60, -38, 120, 76); c.strokeStyle = '#aaa'; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, -38); c.lineTo(0, 4); c.lineTo(60, -38); c.stroke(); c.restore(); });
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110); },
  z_three: (c, lt, v, d) => { bg(c); const parts = [['VALLEJO TIMES-HERALD', 0], ['SF EXAMINER', 1], ['SF CHRONICLE', 2]]; const p = easeInOut(clamp01((lt - 0.8) / 1.4));
    parts.forEach(([n, i]) => { const yA = 200 + i * 290, yB = 300 + i * 230; const y = lerp(yA, yB, p), x = lerp(560 + i * 400, 960, p); c.save(); c.translate(x, y); c.rotate(lerp((i - 1) * 0.08, 0, p)); c.fillStyle = ZPAPER; c.fillRect(-380, -100, 760, 210); for (let r = 0; r < 4; r++) for (let k = 0; k < 17; k++) glyph(c, G408[(i * 136 + r * 17 + k) % 408], -340 + k * 42, -70 + r * 46, 26, ZINK); c.restore(); mono(c, n, x, y + 150, 26, GOLD, 1 - p, 'center', true); });
    if (p >= 1) mono(c, 'ONE MESSAGE · 408 SYMBOLS', W / 2, 1010, 34, GOLD, clamp01(lt - 2.2), 'center', true); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 80); },
  z_newsroom: (c, lt, v, d) => { concrete(c, '#2a2925'); c.fillStyle = '#3b3326'; c.fillRect(0, 760, W, 320); for (let i = 0; i < 3; i++) { lamp(c, 300 + i * 650, 120, lt, 300, 0.15); c.fillStyle = '#4a3f2e'; c.fillRect(120 + i * 620, 700, 460, 30); c.fillStyle = '#2b2b2e'; c.fillRect(220 + i * 620, 640, 140, 60); }
    actor(c, 520, 930, 360, PO.sitWork(lt * 5), STYLES.prisoner2, {}); actor(c, 1760, 930, 360, PO.sitWork(lt * 5 + 1), STYLES.agent, {face: 'left'});
    const ed = actor(c, 1060, 960, 470, lt > 1 ? PO.reach(0.7) : PO.stand(), ZSTY.don, {face: 'left', tool: lt > 1.4 ? 'paper' : null});
    if (v.envelope) { const p = easeOut(clamp01(lt / 0.9)); c.save(); c.translate(lerp(1500, 880, p), lerp(300, 690, p)); c.rotate((1 - p) * 2); c.fillStyle = '#efe9dc'; c.fillRect(-90, -55, 180, 110); c.strokeStyle = '#999'; c.beginPath(); c.moveTo(-90, -55); c.lineTo(0, 5); c.lineTo(90, -55); c.stroke(); c.restore(); }
    if (v.bubble) bubble(c, v.bubble, 1060, 300, lt, 0.8); mono(c, 'ILLUSTRATION · A 1969 NEWSROOM', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110, TXT); },
  z_press: (c, lt, v, d) => { concrete(c, '#1f2126'); for (let i = 0; i < 4; i++) { const x = 300 + i * 440; c.fillStyle = '#3a3e46'; c.beginPath(); c.arc(x, 300, 110, 0, 7); c.fill(); c.strokeStyle = '#5a606a'; c.lineWidth = 10; c.beginPath(); c.arc(x, 300, 80, lt * 4 + i, lt * 4 + i + 4); c.stroke(); }
    c.fillStyle = '#e8e2d2'; for (let k = 0; k < 8; k++) { const x = ((lt * 600 + k * 300) % 2400) - 240; c.fillRect(x, 430, 200, 8); }
    const sp = easeOut(clamp01((lt - 0.3) / 0.9)); paperNews(c, W / 2, 640, 0.3 + 0.75 * sp, v.head || 'CODED LETTER', v.sub, (1 - sp) * 5); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); },
  z_phones: (c, lt, v, d) => { concrete(c, '#262830'); c.fillStyle = '#3b3326'; c.fillRect(0, 760, W, 320); for (let i = 0; i < 4; i++) { const x = 260 + i * 470; c.fillStyle = '#4a3f2e'; c.fillRect(x - 180, 700, 360, 26); const ring = Math.floor(lt * 2 + i) % 2 === 0; wallPhone(c, x - 80, 670, lt, ring); actor(c, x + 90, 930, 340, i % 2 ? PO.sitWork(lt * 4 + i) : PO.reach(0.6), STYLES.officer, {face: 'left', tool: 'paper'}); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110, TXT); },
  z_board: (c, lt, v, d) => { c.fillStyle = '#5a3e24'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a44'; c.fillRect(120, 100, 1680, 860); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(120 + rnd(i) * 1680, 100 + rnd(i + 99) * 860, 4, 4); }
    const items = v.items || ['SUSPECT', 'SUSPECT', 'SUSPECT', 'SUSPECT', 'SUSPECT', 'SUSPECT']; const pos = v.one ? [[960, 500]] : [[420, 300], [960, 280], [1500, 300], [420, 720], [960, 740], [1500, 720]];
    const k = v.one ? 1 : Math.min(items.length, Math.floor(clamp01(lt / Math.max(1, d - 0.6)) * items.length) + 1); c.strokeStyle = '#c0392b'; c.lineWidth = 4; for (let i = 1; i < k; i++) { c.beginPath(); c.moveTo(...pos[i - 1]); c.lineTo(...pos[i]); c.stroke(); }
    for (let i = 0; i < k; i++) { const [x, y] = pos[i]; const s = v.one ? 1.5 : 1; c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * 0.04); c.scale(s, s); c.fillStyle = '#efe9dc'; c.fillRect(-180, -120, 360, 240); c.fillStyle = '#2a2d33'; c.beginPath(); c.arc(-80, -10, 50, 0, 7); c.fill(); c.fillRect(-140, 40, 120, 60); c.font = '700 70px "Oswald"'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('?', -80, 10); c.font = '700 30px "Oswald"'; c.fillStyle = INK; c.textAlign = 'left'; const nm = items[i].split(' '); nm.forEach((w2, j) => c.fillText(w2, 0, -20 + j * 36)); c.restore(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, y - 120 * s, 12, 0, 7); c.fill(); }
    if (v.stamp) stamp(c, v.stamp, 960, v.one ? 860 : 540, lt - Math.min(1.4, d * 0.5), {size: 110, rot: -8}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, '#e8e4dc', 0.8, 'right'); overline(c, v.caption, lt, 60, TXT); },
  z_glyphs: (c, lt, v, d) => { c.fillStyle = '#d9d0bd'; c.fillRect(0, 0, W, H); const sets = {letters: [0, 17, 9, 14, 3], backwards: [25, 27, 30, 33, 35], shapes: [37, 38, 41, 46, 45, 51]}; if (v.kind === 'all') { for (let i = 0; i < 64; i++) { const a = clamp01((lt - i * 0.025) / 0.3); c.save(); c.globalAlpha *= a; glyph(c, i, 280 + (i % 16) * 90, 330 + Math.floor(i / 16) * 130, 70, ZINK); c.restore(); } }
    else { const s = sets[v.kind]; s.forEach((id, i) => { const a = clamp01((lt - i * 0.18) / 0.3); const x = W / 2 - ((s.length - 1) * 260) / 2 + i * 260; c.save(); c.globalAlpha *= a; c.translate(0, 30 * (1 - a)); glyph(c, id, x, 520, 190, ZINK, 0.08); c.restore(); }); big(c, {letters: 'ORDINARY LETTERS', backwards: 'BACKWARDS LETTERS', shapes: 'SHAPES AND SYMBOLS'}[v.kind], W / 2, 860, 70, '#2b2722', clamp01(lt / 0.4), 4); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, '#6b655c', 0.8, 'right'); if (v.caption) overline(c, v.caption, lt, 120, RED); },
  z_homo: (c, lt, v, d) => { bg(c); if (v.word) { const w2 = v.word; w2.split('').forEach((ch, i) => { const x = W / 2 - 1.5 * 230 + i * 230; c.fillStyle = 'rgba(235,228,214,0.08)'; c.fillRect(x - 90, 300, 180, 200); big(c, ch, x, 450, 150, i >= 2 ? GOLD : TXT, 1, 2);
        if (v.fan) { const syms = ch === 'L' ? (i === 2 ? [41, 53, 7] : [12, 44, 59]) : ch === 'K' ? [10, 47] : [8, 38]; syms.forEach((s, j) => { const a = clamp01((lt - 0.4 - j * 0.3 - i * 0.15) / 0.4); c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(217,194,122,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 510); c.lineTo(x - 70 + j * 70, 650); c.stroke(); c.fillStyle = ZPAPER; c.fillRect(x - 100 + j * 70, 650, 60, 60); glyph(c, s, x - 70 + j * 70, 680, 40, ZINK); c.restore(); }); } }); }
    else { big(c, v.letter || 'E', 520, 640, 380, GOLD, 1, 2); const syms = [37, 3, 46, 26, 52]; syms.forEach((s, j) => { const a = v.fan ? clamp01((lt - 0.3 - j * 0.3) / 0.4) : (j === 0 ? 1 : 0); const y = 260 + j * 150; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(217,194,122,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(720, 520); c.lineTo(1200, y); c.stroke(); c.fillStyle = ZPAPER; c.fillRect(1210, y - 55, 110, 110); glyph(c, s, 1265, y, 80, ZINK); c.restore(); }); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 140); },
  z_freq: (c, lt, v, d) => { bg(c); const F = [['E', 12.7], ['T', 9.1], ['A', 8.2], ['O', 7.5], ['I', 7.0], ['N', 6.7], ['S', 6.3], ['H', 6.1], ['R', 6.0], ['D', 4.3], ['L', 4.0], ['C', 2.8], ['U', 2.8], ['M', 2.4], ['W', 2.4]]; const p = easeOut(clamp01(lt / 1)); const fl = v.flat ? easeInOut(clamp01((lt - 0.5) / 1.5)) : 0;
    F.forEach(([ch, f], i) => { const x = 330 + i * 86, h0 = f * 46 * p, h = lerp(h0, 150 * p, fl); c.fillStyle = (v.mark === ch || (v.flat && ch === 'E')) ? RED : 'rgba(217,194,122,0.8)'; c.fillRect(x - 30, 860 - h, 60, h); mono(c, ch, x, 910, 34, TXT, 1, 'center', true); });
    if (v.mark) { const a = clamp01((lt - 0.5) / 0.4); mono(c, '12.7% OF ALL LETTERS', 640, 230, 44, RED, a, 'left', true); }
    if (v.flat) mono(c, 'NO LETTER STANDS OUT', W / 2, 230, 44, GOLD, fl, 'center', true); overline(c, v.caption, lt, 120, TXT); },
  z_kitchen: (c, lt, v, d) => { concrete(c, '#3a3428'); c.fillStyle = '#c9b48a'; c.fillRect(0, 0, W, 120); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#e0d4b4' : '#d4c49e'; c.fillRect(i * 220, 760, 220, 320); }
    c.fillStyle = '#6b4a2a'; c.fillRect(1400, 200, 340, 260); c.fillStyle = '#9ec0d8'; c.fillRect(1420, 220, 300, 220); c.fillStyle = 'rgba(30,40,60,0.6)'; c.fillRect(1420, 220, 300, 220); lamp(c, 960, 220, lt, 560, 0.32); c.fillStyle = '#2a2a2a'; c.fillRect(955, 0, 10, 220);
    c.fillStyle = '#7a5a36'; c.fillRect(520, 700, 880, 34); c.fillRect(560, 734, 30, 250); c.fillRect(1330, 734, 30, 250); for (let i = 0; i < 3; i++) { c.fillStyle = i === 1 ? '#f3eee2' : '#e6dfcf'; c.beginPath(); c.moveTo(760 + i * 140, 700); c.lineTo(880 + i * 140, 700); c.lineTo(900 + i * 140, 690); c.lineTo(780 + i * 140, 690); c.fill(); } c.fillStyle = '#c9a227'; c.save(); c.translate(1000, 688); c.rotate(-0.2); c.fillRect(-60, -4, 120, 8); c.restore();
    const don = actor(c, 640, 980, 430, PO.sitWork(lt * 2), ZSTY.don, {}); const bet = actor(c, 1280, 980, 410, PO.sitWork(lt * 2 + 2), ZSTY.bettye, {face: 'left', tool: 'paper'}); longHair(c, bet, '#5a3a22'); actor(c, 1280, 980, 410, PO.sitWork(lt * 2 + 2), ZSTY.bettye, {face: 'left', tool: 'paper'});
    if (v.bubble) bubble(c, v.bubble, 960, 380, lt, 0.4); if (v.stamp) stamp(c, v.stamp, 960, 420, lt - 0.8, {size: 130, rot: -8});
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 300, TXT); },
  z_tv: (c, lt, v, d) => { concrete(c, '#24201c'); c.fillStyle = '#3b2f24'; c.fillRect(0, 900, W, 180); screenTV(c, 440, 170, 900, 640, (x, y, w, h) => { c.fillStyle = '#6a6a6a'; c.fillRect(x, y, w, h); c.fillStyle = '#4a4a4a'; c.fillRect(x, y + h * 0.7, w, h * 0.3); c.fillStyle = '#7a7a7a'; c.fillRect(x + 80, y + 60, w - 160, 160);
      c.save(); c.translate(x, y); c.scale(0.9, 0.9); c.fillStyle = '#3a3a3a'; c.fillRect(120, 470, 780, 50); actor(c, 300, 640, 360, PO.sitWork(lt * 2), {...STYLES.agent, hat: null}, {face: 'right'}); actor(c, 720, 640, 360, PO.sitWork(lt * 2 + 1), {...STYLES.agent, hat: null, jacket: '#555', hair: '#ddd'}, {face: 'left'}); c.restore();
      const ph = [x + w / 2, y + h * 0.62]; c.fillStyle = '#1a1a1a'; c.beginPath(); c.roundRect(ph[0] - 40, ph[1] - 20, 80, 40, 10); c.fill(); if (v.ring) radioWaves(c, ph[0], ph[1] - 20, lt, '#fff', 3, -Math.PI / 2);
      mono(c, 'LIVE', x + 70, y + 60, 34, '#fff', Math.floor(lt * 2) % 2, 'left', true); });
    if (v.bubble) bubble(c, v.bubble, 890, 160, lt, 0.5); if (v.stamp) stamp(c, v.stamp, 890, 500, lt - 0.7, {size: 100, rot: -8}); mono(c, 'ILLUSTRATION · OCTOBER 1969', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 70, TXT); },
  z_fbi: (c, lt, v, d) => { if (v.modern) { concrete(c, '#1d2229'); for (let i = 0; i < 3; i++) { c.fillStyle = '#c9b48a'; c.fillRect(1300 + i * 150, 620 - i * 40, 140, 100); c.fillStyle = '#a8925f'; c.fillRect(1300 + i * 150, 620 - i * 40, 140, 16); mono(c, 'ZODIAC', 1370 + i * 150, 690 - i * 40, 18, INK, 1, 'center', true); } c.fillStyle = '#2d3138'; c.fillRect(0, 760, W, 320); monitor(c, 360, 330, 520, 320, (x, y, w, h) => codeLines(c, x, y, w, h, lt, 'rgba(150,180,220,0.7)')); c.fillStyle = '#3a3f48'; c.fillRect(300, 740, 700, 26); c.fillRect(940, 840, 120, 16); c.fillRect(990, 840, 16, 140); actor(c, 1060, 980, 440, PO.sitWork(lt * 2), {...STYLES.agent, hat: null}, {face: 'left'}); }
    else { concrete(c, '#2b2a27'); c.fillStyle = '#5a5f66'; for (let i = 0; i < 4; i++) { c.fillRect(1480 + (i % 2) * 190, 280 + Math.floor(i / 2) * 260, 170, 240); c.fillStyle = '#4a4f56'; c.fillRect(1490 + (i % 2) * 190, 300 + Math.floor(i / 2) * 260, 150, 6); c.fillStyle = '#5a5f66'; }
      c.fillStyle = '#4a3f2e'; c.fillRect(300, 680, 1000, 34); c.strokeStyle = '#3a2f24'; c.lineWidth = 12; c.beginPath(); c.moveTo(700, 700); c.lineTo(640, 900); c.moveTo(900, 700); c.lineTo(960, 900); c.stroke(); c.save(); c.translate(800, 670); c.scale(1, 0.3); c.fillStyle = ZPAPER; c.fillRect(-260, -300, 520, 600); for (let i = 0; i < 120; i++) glyph(c, G340[i], -230 + (i % 12) * 40, -260 + Math.floor(i / 12) * 54, 30, ZINK); c.restore();
      actor(c, 520, 960, 440, PO.sitWork(lt * 3), STYLES.agent, {}); actor(c, 1100, 960, 440, PO.point(), {...STYLES.agent, jacket: '#3a3f48'}, {face: 'left'}); lamp(c, 800, 140, lt, 500, 0.22); }
    if (v.stamp) stamp(c, v.stamp, 800, 380, lt - 0.6, {size: 120, rot: -8}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 110, TXT); },
  z_crowd: (c, lt, v, d) => { bg(c); for (let i = 0; i < 9; i++) { const x = 160 + i * 200, y = 980 - (i % 2) * 60; const st = [STYLES.prisoner2, STYLES.scientist, STYLES.agent, ZSTY.bettye, ZSTY.dave][i % 5]; actor(c, x, y, 340, PO.reach(0.6 + 0.2 * Math.sin(lt * 2 + i)), st, {tool: 'paper'}); if (v.claims && i % 3 === 1) { const a = clamp01((lt - 0.3 - i * 0.12) / 0.3); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(239,233,220,0.95)'; c.beginPath(); c.roundRect(x - 90, y - 520, 180, 70, 14); c.fill(); c.font = '700 32px "Oswald"'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('SOLVED!', x, y - 472); c.restore(); } }
    if (!v.claims) for (let i = 0; i < 30; i++) { const t2 = (lt * 0.2 + i * 0.033) % 1; glyph(c, G340[i * 11 % 340], (i * 263) % W, 120 + t2 * 380, 38, `rgba(217,194,122,${0.6 * (1 - t2)})`); }
    if (v.stamp) stamp(c, v.stamp, W / 2, 330, lt - 0.6, {size: 120, rot: -8}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 80); },
  z_z13: (c, lt, v, d) => { bg(c); c.save(); c.translate(W / 2, 520); c.rotate(-0.015); c.fillStyle = ZPAPER; c.fillRect(-820, -200, 1640, 400); c.restore(); const ids = [37, 9, 51, 46, 3, 14, 59, 46, 24, 39, 46, 9, 40];
    if (v.lead) { const s2 = 'My name is —'; c.font = '400 80px "Courier Prime"'; c.fillStyle = ZINK; c.textAlign = 'left'; c.fillText(s2.slice(0, Math.floor(clamp01(lt / 1) * s2.length)), -760 + W / 2, 470); }
    ids.forEach((id, i) => { const a = clamp01((lt - 0.3 - i * 0.12) / 0.3); const x = W / 2 - 600 + i * 100, y = v.lead ? 590 : 520; c.save(); c.globalAlpha *= a; glyph(c, id, x, y, 70, ZINK); c.restore(); });
    if (v.glow) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W / 2, 560, 50, W / 2, 560, 900); g.addColorStop(0, `rgba(217,194,122,${0.12 + 0.06 * Math.sin(lt * 2)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
    if (v.many) { const names = ['???', 'A NAME?', 'A HOAX?', '???', 'NO ANSWER']; const k = Math.floor(lt * 2.2) % names.length; big(c, names[k], W / 2, 900, 90, RED, 1, 6); }
    mono(c, 'ILLUSTRATION · NOT THE REAL SYMBOLS', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 170); },
  z_map32: (c, lt, v, d) => { c.fillStyle = '#e6dcc3'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160,60,40,0.55)'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 150 + i * 140); for (let x = 0; x <= W; x += 80) c.lineTo(x, 150 + i * 140 + Math.sin(x / 200 + i) * 40); c.stroke(); } c.strokeStyle = 'rgba(60,90,140,0.4)'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 820); c.quadraticCurveTo(600, 700, 1200, 900); c.stroke();
    const p = easeOut(clamp01(lt / 1)); c.save(); c.translate(1100, 450); c.strokeStyle = ZINK; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 90 * p, 0, 7); c.moveTo(-130 * p, 0); c.lineTo(130 * p, 0); c.moveTo(0, -130 * p); c.lineTo(0, 130 * p); c.stroke(); c.restore();
    c.fillStyle = 'rgba(239,233,220,0.95)'; c.fillRect(200, 860, 1520, 120); for (let i = 0; i < 32; i++) { const a = clamp01((lt - 0.5 - i * 0.04) / 0.2); c.save(); c.globalAlpha *= a; glyph(c, G340[(i * 13) % 340], 250 + i * 45, 920, 34, ZINK); c.restore(); }
    mono(c, 'ILLUSTRATION · NOT THE REAL MAP OR SYMBOLS', W - 90, H - 40, 22, '#6b655c', 0.8, 'right'); overline(c, v.caption, lt, 90, RED); },
  z_cinema: (c, lt, v, d) => { c.fillStyle = '#060607'; c.fillRect(0, 0, W, H); const fl = 0.85 + 0.15 * Math.sin(lt * 13) * Math.sin(lt * 7); c.fillStyle = `rgba(200,210,230,${0.9 * fl})`; c.fillRect(360, 110, 1200, 520); c.save(); c.beginPath(); c.rect(360, 110, 1200, 520); c.clip(); c.fillStyle = '#20242c'; c.fillRect(360, 110, 1200, 520); smallGrid(c, 620, 170, 40, lt, {n: 170, col: `rgba(235,228,214,${0.7 * fl})`}); c.restore();
    const g = c.createLinearGradient(960, 630, 960, 0); g.addColorStop(0, 'rgba(200,210,230,0.12)'); g.addColorStop(1, 'rgba(200,210,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(900, 1080); c.lineTo(360, 630); c.lineTo(1560, 630); c.lineTo(1020, 1080); c.fill();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = 100 + i * 160 + (r % 2) * 80, y = 860 + r * 90; c.fillStyle = '#0d0e10'; c.beginPath(); c.arc(x, y - 90, 40, 0, 7); c.fill(); c.fillRect(x - 60, y - 50, 120, 200); } mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 70, GOLD); },
  z_email: (c, lt, v, d) => { deskRoom(c, lt, {wall: '#1f252c', warm: 0.15}); monitor(c, 460, 140, 1000, 600, (x, y, w, h) => { c.fillStyle = '#eef0f3'; c.fillRect(x, y, w, h); c.fillStyle = '#d6dae0'; c.fillRect(x, y, w, 60); c.font = '400 32px "Courier Prime"'; c.fillStyle = '#333'; c.textAlign = 'left'; c.fillText('To: FBI', x + 40, y + 120); c.fillText('Subject: the 340 cipher', x + 40, y + 170); c.fillStyle = '#bbb'; for (let i = 0; i < 6; i++) c.fillRect(x + 40, y + 230 + i * 44, 600 + ((i * 97) % 280), 14);
      if (v.sent) { const p = easeIn(clamp01((lt - 0.2) / 0.8)); c.save(); c.translate(lerp(x + w / 2, x + w + 200, p), lerp(y + h / 2, y - 200, p)); c.fillStyle = '#f6f1e4'; c.fillRect(-80, -50, 160, 100); c.strokeStyle = '#999'; c.beginPath(); c.moveTo(-80, -50); c.lineTo(0, 10); c.lineTo(80, -50); c.stroke(); c.restore(); if (lt > 1.2) { c.fillStyle = '#dfeee2'; c.fillRect(x + 40, y + h - 130, w - 80, 90); c.fillStyle = '#2a5a3a'; c.font = '700 34px "Oswald"'; c.fillText('Reply received', x + 70, y + h - 72); } } });
    actor(c, 1640, 1000, 400, PO.sitWork(lt * 3), ZSTY.dave, {face: 'left'}); if (v.stamp) stamp(c, v.stamp, 960, 460, lt - 1.6, {size: 120, rot: -8}); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 70, TXT); },
  z_news2020: (c, lt, v, d) => { c.fillStyle = '#0a0c10'; c.fillRect(0, 0, W, H); if (v.phones) { for (let i = 0; i < 5; i++) { const a = easeOut(clamp01((lt - i * 0.25) / 0.5)); const x = 260 + i * 350, y = 560 + (1 - a) * 200 + (i % 2) * 40; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate((i - 2) * 0.05); c.fillStyle = '#1b1d22'; c.beginPath(); c.roundRect(-140, -280, 280, 560, 36); c.fill(); c.fillStyle = '#e9ecf0'; c.fillRect(-122, -250, 244, 500); c.fillStyle = '#c0392b'; c.fillRect(-122, -250, 244, 70); c.font = '700 26px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('BREAKING', 0, -205); c.fillStyle = '#111'; c.font = '700 34px "Oswald"'; ['ZODIAC', 'CIPHER', 'SOLVED'].forEach((s, j) => c.fillText(s, 0, -120 + j * 46)); c.fillStyle = '#bbb'; for (let j = 0; j < 5; j++) c.fillRect(-100, 30 + j * 36, 200, 12); c.restore(); } }
    else { c.fillStyle = '#14181f'; c.fillRect(160, 120, 1600, 760); c.fillStyle = '#1f2a3a'; c.fillRect(160, 120, 1600, 600); smallGrid(c, 980, 200, 34, lt, {n: 170, col: 'rgba(235,228,214,0.7)'}); actor(c, 560, 760, 460, PO.stand(), {...STYLES.agent, hat: null, jacket: '#2f3a4f'}, {}); c.fillStyle = '#c0392b'; c.fillRect(160, 720, 1600, 90); big(c, 'ZODIAC CIPHER SOLVED AFTER 51 YEARS', W / 2, 790, 62, '#fff', 1, 2); c.fillStyle = '#0c0e12'; c.fillRect(160, 810, 1600, 70); const tk = 'FBI: CIPHER SOLVED BY PRIVATE CITIZENS · INVESTIGATION ONGOING · '; c.save(); c.beginPath(); c.rect(160, 810, 1600, 70); c.clip(); mono(c, tk + tk, 1760 - ((lt * 220) % 1800), 857, 34, GOLD, 1, 'left', true); c.restore(); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 70); },
  z_message: (c, lt, v, d) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, W, H); smallGrid(c, 260, 120, 84, lt, {n: 136, col: 'rgba(235,228,214,0.05)'}); const L = v.lines || []; const st = Math.min(1.1, (d - 0.8) / Math.max(1, L.length)); const y0 = 540 - ((L.length - 1) * 110) / 2;
    L.forEach((s, i) => { const k = clamp01((lt - 0.2 - i * st) / st); c.font = '700 78px "Courier Prime Bold"'; c.textAlign = 'center'; c.fillStyle = GOLD; c.fillText(s.slice(0, Math.floor(s.length * k)), W / 2, y0 + i * 110); });
    if (v.circle) { const p = easeOut(clamp01((lt - 0.8) / 0.6)); c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.ellipse(W / 2, y0 - 25, 330, 90, -0.05, -1.9, -1.9 + p * 6.6); c.stroke(); }
    mono(c, 'THE 340 CIPHER, AS SOLVED (ORIGINAL SPELLING)', W / 2, 1000, 26, MUT, 1, 'center', true); overline(c, v.caption, lt, 140, RED); },
  z_paper: (c, lt, v, d) => { bg(c); for (let i = 3; i >= 0; i--) { const p = easeOut(clamp01((lt - i * 0.3) / 0.6)); c.save(); c.globalAlpha *= p; c.translate(560 + i * 270, 560 + (1 - p) * 80); c.rotate((i - 1.5) * 0.06); c.fillStyle = '#f7f5ef'; c.fillRect(-230, -320, 460, 640); c.fillStyle = '#222';
      if (i === 0) { c.font = '700 26px "EB Garamond"'; c.textAlign = 'center'; ['The Solution of the', "Zodiac Killer's", '340-Character Cipher'].forEach((s, j) => c.fillText(s, 0, -240 + j * 34)); c.font = '400 20px "EB Garamond"'; c.fillText('Oranchak · Blake · Van Eycke', 0, -110); }
      else { for (let r = 0; r < 6; r++) for (let k = 0; k < 10; k++) glyph(c, G340[(i * 60 + r * 10 + k) % 340], -160 + k * 36, -240 + r * 40, 24, '#333'); }
      c.fillStyle = '#bbb'; for (let j = 0; j < 9; j++) c.fillRect(-190, (i === 0 ? -60 : 20) + j * 30, 380 - (j % 3) * 40, 10); c.restore(); }
    mono(c, 'ILLUSTRATION · ARXIV PREPRINT, 2024', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 90); },
  z_symbol: (c, lt, v, d) => { c.fillStyle = '#d9d0bd'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(120,90,60,0.06)'; c.fillRect(rnd(i) * W, rnd(i + 5) * H, 300, 3); } const p = v.draw ? easeInOut(clamp01((lt - 0.2) / 1.4)) : 1;
    c.save(); c.translate(W / 2, 500); c.strokeStyle = ZINK; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 190, -Math.PI / 2, -Math.PI / 2 + 6.3 * clamp01(p * 1.6)); c.stroke(); const q = clamp01((p - 0.6) / 0.4); c.beginPath(); c.moveTo(-280, 0); c.lineTo(-280 + 560 * q, 0); c.moveTo(0, -280); c.lineTo(0, -280 + 560 * q); c.stroke(); c.restore();
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, '#6b655c', 0.8, 'right'); overline(c, v.caption, lt, 900, RED); },
});

Object.assign(S, {
  z_bus: (c, lt, v, d) => { c.fillStyle = '#9fb3c4'; c.fillRect(0, 0, W, 700); c.fillStyle = '#7f9a6a'; c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= W; x += 80) c.lineTo(x, 560 - 50 * Math.sin(x / 260)); c.lineTo(W, 760); c.lineTo(0, 760); c.fill(); c.fillStyle = '#3a3d42'; c.fillRect(0, 760, W, 320); c.strokeStyle = 'rgba(240,220,120,0.6)'; c.setLineDash([60, 50]); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 920); c.lineTo(W, 920); c.stroke(); c.setLineDash([]);
    const x = lerp(-500, 1300, clamp01(lt / Math.max(3, d))); c.save(); c.translate(x, 880); c.fillStyle = '#e8b326'; c.beginPath(); c.roundRect(-380, -260, 760, 250, 26); c.fill(); c.fillStyle = '#1b1d22'; c.fillRect(-380, -100, 760, 14); for (let i = 0; i < 6; i++) { c.fillStyle = '#7fa0bf'; c.fillRect(-340 + i * 110, -230, 90, 90); } c.fillStyle = '#0b0d10'; c.beginPath(); c.arc(-230, 0, 55, 0, 7); c.arc(230, 0, 55, 0, 7); c.fill(); c.font = '700 40px "Oswald"'; c.fillStyle = '#1b1d22'; c.textAlign = 'center'; c.fillText('SCHOOL BUS', 0, -40); c.restore();
    if (v.escort) { c.save(); c.translate(x - 750, 900); c.scale(0.7, 0.7); car(c, 0, 0, 1, '#1d2433'); c.fillStyle = '#fff'; c.fillRect(-160, -100, 320, 30); const f = Math.floor(lt * 6) % 2; c.fillStyle = f ? RED : BLUE; c.fillRect(-60, -215, 50, 26); c.fillStyle = f ? BLUE : RED; c.fillRect(10, -215, 50, 26); c.restore(); }
    c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, 0, W, H); mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, '#e8e4dc', 0.8, 'right'); overline(c, v.caption, lt, 110, INK); },
  z_transpose: (c, lt, v, d) => { bg(c); const msg = 'MEETMEATTHEOLDMILLATNOON'; const cols = 6, rows = 4, cell = 120, x0 = W / 2 - (cols * cell) / 2 + cell / 2, y0 = 220;
    for (let i = 0; i < msg.length; i++) { const r = Math.floor(i / cols), k = i % cols; const x = x0 + k * cell, y = y0 + r * cell; const a = v.cols ? 1 : clamp01((lt - 0.2 - i * 0.06) / 0.2); c.fillStyle = 'rgba(235,228,214,0.08)'; c.fillRect(x - cell / 2 + 4, y - cell / 2 + 4, cell - 8, cell - 8); const ord = k * rows + r; const hl = v.cols && !v.mixed && ord < (lt - 0.3) * 8; c.save(); c.globalAlpha *= a; if (v.sym) glyph(c, (msg.charCodeAt(i) * 7) % 64, x, y, 64, hl ? RED : TXT); else big(c, msg[i], x, y + 30, 80, hl ? RED : TXT, 1, 0); c.restore(); }
    if (v.cols) { let out = ''; for (let k = 0; k < cols; k++) for (let r = 0; r < rows; r++) out += msg[r * cols + k]; const n = v.mixed ? out.length : Math.max(0, Math.floor((lt - 0.3) * 8)); const s2 = out.slice(0, n); if (v.sym) { for (let i = 0; i < s2.length; i++) glyph(c, (s2.charCodeAt(i) * 7) % 64, W / 2 - 23 * 30 + i * 60, 820, 44, GOLD); } else big(c, s2, W / 2, 850, 70, GOLD, 1, 10); }
    mono(c, 'A SIMPLE EXAMPLE · NOT THE ZODIAC\'S METHOD', W / 2, 1010, 26, MUT, 1, 'center', true); overline(c, v.caption, lt, 120); },
  z_scratch: (c, lt, v, d) => { c.fillStyle = '#d9d0bd'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, 540); c.rotate(-0.02); c.fillStyle = '#f3eee2'; c.fillRect(-640, -400, 1280, 800); c.strokeStyle = 'rgba(80,110,160,0.3)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-600, -330 + i * 62); c.lineTo(600, -330 + i * 62); c.stroke(); } c.restore();
    const G = ['Q = E ?', '8 = T ?', 'P = A ?', 'K = S ?', '/ = I ?', 'Z = L ?']; G.forEach((g, i) => { const t0 = 0.2 + i * 0.45; const a = clamp01((lt - t0) / 0.3); c.font = '400 64px "Fell"'; c.fillStyle = `rgba(50,50,60,${a})`; c.textAlign = 'left'; const x = i % 2 ? 1060 : 420, y = 260 + Math.floor(i / 2) * 200; c.fillText(g, x, y); if (i < 5 && lt > t0 + 0.4) { const p = clamp01((lt - t0 - 0.4) / 0.25); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 10, y - 20); c.lineTo(x - 10 + 260 * p, y - 20 - 10 * p); c.stroke(); } });
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, '#6b655c', 0.8, 'right'); overline(c, v.caption, lt, 990, RED); },
});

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
  c.font = '400 22px "Courier Prime"'; c.fillStyle = MUT; c.textAlign = 'left'; c.letterSpacing = '2px';
  c.fillText(`THE FILEROOM · ZODIAC CIPHER · CH.${ch.chapter} ${ch.title.toUpperCase()}`, 70, H - 40); c.restore();
}

const canvas = createCanvas(W, H); const ctx = canvas.getContext('2d');
function frame(t, n) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (const b of beats) { if (t < b.from || t >= b.to) continue; const lt = t - b.from, a = Math.min(clamp01(lt / b.fade), clamp01((b.to - t) / b.fade)); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; b.draw(ctx, lt, t); ctx.restore(); }
  finish(ctx, n); if (!SHORT) { hud(ctx, t); if (!args.includes('--nocaps')) caption(ctx, t); }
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
  const vs = cb ? [].concat(cb.v || []) : []; const WIDE = new Set(['chutes', 'jump', 'plane', 'island', 'raft', 'baymap', 'roof', 'a_roofrun', 'a_paddle', 'a_boats', 'a_cells4', 'a_music', 'a_closing', 'a_marshals', 'a_arrival', 'a_launch', 'a_testraft', 'g_street', 'g_car', 'g_trips', 'g_degas', 'g_board', 'g_visitors', 'g_morning', 'z_globe', 'z_bay', 'z_mail3', 'z_crowd', 'z_candles', 'z_phones', 'z_news2020', 'z_cinema']); const FIT = new Set(['z_coder', 'z_path', 'z_compute', 'z_email']);
  if (vs.some((v) => v && FIT.has(v.t))) vc.drawImage(canvas, 0, 0, 1920, 1080, 0, 555, VW, VW * 9 / 16);
  else if (vs.some((v) => v && WIDE.has(v.t))) vc.drawImage(canvas, 0, 0, 1920, 1080, -60, 560, VW + 120, (VW + 120) * 9 / 16);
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
