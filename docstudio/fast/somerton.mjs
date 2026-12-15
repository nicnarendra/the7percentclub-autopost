// The Somerton Man (Adelaide 1948): beat renderer for Shorts and the episode. Case scenes use the s_ prefix.
// node fast/episode.mjs <timings.json> <out.mp4> [--t0 s --t1 s] [--stills a b c]
import fs from 'fs';
import {createCanvas} from '@napi-rs/canvas';
import {spawn} from 'child_process';
import * as topo from 'topojson-client';
import {actor, POSES, STYLES, setLook, lookOverlay} from './actors.mjs';
import {realmap} from './realmap.mjs';
setLook('painted'); // Somerton Man: soft gouache, warm light; a human story of an unnamed man (rule 7; last 3 episodes were classic)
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
for (const dir of ['alcatraz', 'gardner'].concat(fs.existsSync(R + 'fast/assets/lufthansa') ? ['lufthansa'] : []).concat(fs.existsSync(R + 'fast/assets/archive_lufthansa') ? ['archive_lufthansa'] : []).concat(['somerton'])) for (const f of fs.readdirSync(R + 'fast/assets/' + dir)) if (f.endsWith('.jpg')) IM[f.slice(0, -4)] = await img(R + 'fast/assets/' + dir + '/' + f);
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
const FILL = 'SOMERTON BEACH ADELAIDE DECEASED UNKNOWN MALE INQUEST CORONER POLICE STATION SUITCASE LABELS REMOVED WITNESS GLENELG TRAM STATEMENT FOUND DECEMBER EXHIBIT RUBAIYAT TORN PAGE TELEPHONE FILE REFERENCE'.split(' ');
const MATCH_CUTS = (() => { const ts = [0]; let d = 0.27; while (ts[ts.length - 1] < 2.7) { ts.push(ts[ts.length - 1] + d); d = Math.max(0.067, d * 0.85); } return ts; })();
const matchIdx = (lt) => { let k = 0; while (k + 1 < MATCH_CUTS.length && MATCH_CUTS[k + 1] <= lt) k++; return k; };
const SER = [...Array(40)].map((_, i) => `L ${String(10000000 + ((i * 7919 * 13) % 89999999)).slice(0, 8)} ${'ABCDEFGHJK'[i % 10]}`);

// ---------- scenes ----------
const S = {
  photo: (c, lt, v, d) => { const kb = v.kb || [1.05, 1.18, [0, 0], [-2, 0]]; const e = settle(lt); c.save(); c.translate(0, 60 * (1 - e)); if (e < 0.97) c.filter = `blur(${(24 * (1 - e)).toFixed(1)}px)`;
    kenBurns(c, IM[v.img], lt / d, {from: kb[0] + 0.04 * (1 - e), to: kb[1], fx: kb[2], tx: kb[3]}); c.restore(); if (v.focus) focusMark(c, v.focus[0] * W, v.focus[1] * H, v.focus[2] * W, lt); c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, 0, W, H); label(c, v.label, lt); if (v.title) { const [a, dy] = rise(lt, 0.4); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 30; big(c, v.title, W / 2, 560 + dy, 150, TXT, a, 6); c.restore(); } },
  archive: (c, lt, v, d) => S.evidence(c, lt, {...v, rot: v.rot ?? 1.2}, d), // newspaper page, FBI file, court record
  realmap: (c, lt, v, d) => realmap(c, lt, v, d, W, H), // real OpenStreetMap map (fast/realmap.mjs)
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
    bg(c); let [a, dy] = rise(lt, 0.2); mono(c, v.status || 'CASE STATUS: UNSOLVED', W / 2, 320 + dy, 40, RED, a, 'center', true);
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

// ---------- Somerton Man scenes (s_ prefix; painted look; Adelaide 1948-49). Built new for this case (rule 7). ----------
// Shorts show the centre 1440 px of the frame, so every subject sits between x 300 and 1620.
const SANDC = '#d8c29c', WALLC = '#a39884', SEAC = '#5b87a0';
const ST_WEBB = {skin: '#e2b893', hair: '#5a4330', shirt: '#efe9dc', pants: '#6b5139', shoe: '#2a1d14', jacket: '#7d6d5b', tie: '#8a2b2b'};
const ST_SWIM = {skin: '#d9a882', hair: '#3a2a1c', shirt: '#2f5573', pants: '#22384c', shoe: '#c99a76'};
const ST_BEAU = {skin: '#d7a986', hair: '#2b2018', shirt: '#e8e4dc', pants: '#2e333c', shoe: '#14161a', jacket: '#3a3f4a', tie: '#2a3a5a', hat: '#2a2b30'};
const ST_BELLE = {skin: '#e8bf9c', hair: '#7a4a2a', shirt: '#9c4a4a', pants: '#8f4343', shoe: '#3a2a22'};
const ST_COP = {skin: '#d8a985', hair: '#2a2018', shirt: '#2a3550', pants: '#222b40', shoe: '#0d0f12', cap: '#1c2333'};
const ST_DET = {skin: '#d2a07c', hair: '#3a2a1e', shirt: '#e6e1d6', pants: '#3b3a3f', shoe: '#121316', jacket: '#4a4a52', tie: '#5a2a2a', hat: '#2e2e33'};
const ST_PROF = {skin: '#e6c0a0', hair: '#ece8de', shirt: '#e8e4dc', pants: '#3a3a40', shoe: '#1a1a1a', jacket: '#dedad0', tie: '#3a3a40'};
const ST_NURSE = {skin: '#e9c3a3', hair: '#4a2f1e', shirt: '#cfd8e0', pants: '#cfd8e0', shoe: '#e8e8e8'};
const ST_FIND = {skin: '#d4a27c', hair: '#2a1e14', shirt: '#d9d2c2', pants: '#4a4038', shoe: '#1a1410', jacket: '#5a5246', hat: '#3a342c'};
function sIll(c, lt) { mono(c, 'ILLUSTRATION', 1640, 118, 24, 'rgba(240,232,215,0.75)', clamp01(lt / 0.4), 'right', true); }
function sSky(c, top, bot, y1 = 620) { const g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, y1); }
function sWarm(c, a = '#4a3326', b = '#22160f') { const g = c.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, W * 0.7); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// The Somerton seawall seen from the sand, the two-storey home on the bank above it (after the 1948 police photo)
function sShore(c, lt, time = 'dawn', cam = 0) {
  const sk = {dawn: ['#93a9c2', '#f1c79d'], dusk: ['#2a2d4d', '#c97a58'], day: ['#8fb3cf', '#e9e2cf']}[time];
  sSky(c, sk[0], sk[1]); c.save(); c.translate(-cam * 40, 0);
  if (time !== 'day') { const sx = time === 'dawn' ? 520 : 1450; const g = c.createRadialGradient(sx, 420, 10, sx, 420, 380); g.addColorStop(0, time === 'dawn' ? 'rgba(255,226,170,0.75)' : 'rgba(255,170,110,0.55)'); g.addColorStop(1, 'rgba(255,200,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 640); }
  c.fillStyle = time === 'dusk' ? '#4d5640' : '#8c9467'; c.beginPath(); c.moveTo(-100, 560); for (let x = -100; x <= 2100; x += 60) c.lineTo(x, 548 + Math.sin(x * 0.01) * 10); c.lineTo(2100, 640); c.lineTo(-100, 640); c.fill();
  const hx = 1080; if (time !== 'day') { c.fillStyle = time === 'dusk' ? '#7a6f63' : '#e6dccb'; c.fillRect(hx, 330, 520, 230); c.fillStyle = time === 'dusk' ? '#5b4c44' : '#9a5d48'; poly(c, [[hx - 20, 335], [hx + 260, 250], [hx + 540, 335]], c.fillStyle);
  c.fillStyle = time === 'dusk' ? '#3a3330' : '#c8bba6'; c.fillRect(hx, 430, 520, 14); for (let i = 0; i < 7; i++) { c.fillStyle = time === 'dusk' ? (i % 3 ? '#e8c27a' : '#2a2626') : '#5c6b78'; c.fillRect(hx + 30 + i * 70, 360, 40, 52); c.fillRect(hx + 30 + i * 70, 470, 40, 60); } }
  else { for (let i = 0; i < 5; i++) { const x = 380 + i * 280, h2 = 90 + (i % 3) * 40; c.fillStyle = ['#d9cbb2', '#c9b89a', '#e3d6bf'][i % 3]; c.fillRect(x, 560 - h2, 220, h2 + 60); c.fillStyle = '#9a5d48'; c.fillRect(x - 10, 550 - h2, 240, 16); c.fillStyle = '#5c6b78'; c.fillRect(x + 30, 590 - h2, 50, 40); c.fillRect(x + 130, 590 - h2, 50, 40); } }
  c.fillStyle = '#6e6a60'; for (let x = 200; x < 2000; x += 260) c.fillRect(x, 470, 8, 120);
  c.fillStyle = time === 'dusk' ? '#6c6558' : WALLC; c.fillRect(-100, 620, 2200, 170); c.strokeStyle = 'rgba(60,50,40,0.25)'; c.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let x = -100 + (r % 2) * 60; x < 2100; x += 120) c.strokeRect(x, 620 + r * 42, 120, 42);
  c.fillStyle = 'rgba(40,30,20,0.25)'; c.fillRect(-100, 776, 2200, 14);
  for (let s = 0; s < 6; s++) { c.fillStyle = time === 'dusk' ? '#5a544a' : '#b9ae99'; c.fillRect(1620 + s * 34, 640 + s * 26, 160, 26); }
  c.fillStyle = time === 'dusk' ? '#8a7b62' : SANDC; c.fillRect(-100, 790, 2200, 300);
  c.fillStyle = 'rgba(120,96,60,0.18)'; for (let i = 0; i < 90; i++) c.fillRect((i * 523) % 2100 - 100, 800 + ((i * 241) % 270), 22 + (i % 5) * 8, 4);
  c.restore();
  if (time !== 'day') for (let i = 0; i < 3; i++) { const bx = ((lt * 60 + i * 420) % 1700) + 200, by = 180 + i * 50 + Math.sin(lt * 2 + i) * 10; c.strokeStyle = 'rgba(40,40,50,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 16, by); c.quadraticCurveTo(bx - 8, by - 8 - Math.sin(lt * 9 + i) * 5, bx, by); c.quadraticCurveTo(bx + 8, by - 8 - Math.sin(lt * 9 + i) * 5, bx + 16, by); c.stroke(); }
}
// the unknown man, seated in the sand with his head back against the wall, legs out (no injury, no detail)
const SEATED = (arm = 0) => ({drop: 0.47, lean: -0.32, lLeg: [1.5, 0.02], rLeg: [1.42, 0.05], lArm: [0.25 + arm * 2.3, 0.2], rArm: [0.35, 0.25]});
function sMan(c, x, lt, arm = 0, h = 330) { actor(c, x, 835, h, SEATED(arm), ST_WEBB, {face: 'left'}); }
function sCaption(c, s, lt, y = 1000) { if (s) mono(c, s, W / 2, y, 34, '#f4ece0', clamp01((lt - 0.3) / 0.4), 'center', true); }

Object.assign(S, {
  s_beach: (c, lt, v, d) => {
    const m = v.mode || 'wide', p = clamp01(lt / d);
    if (m === 'empty') { sShore(c, lt, 'dusk'); c.strokeStyle = 'rgba(120,40,30,0.7)'; c.lineWidth = 10; c.beginPath(); c.moveTo(900, 830); c.lineTo(1000, 900); c.moveTo(1000, 830); c.lineTo(900, 900); c.stroke(); return; }
    if (m === 'night') { // 30 Nov 1948, about 7 pm: a couple walks past; the man lifts an arm and lets it fall
      sShore(c, lt, 'dusk'); const arm = Math.sin(clamp01((lt - 3.9) / 1.6) * Math.PI) * (lt > 3.9 ? 1 : 0); sMan(c, 960, lt, arm, 280);
      const x = lerp(1700, 420, clamp01(lt / (d * 0.95))), stop = lt > 3.9 && lt < 5.6;
      actor(c, x, 900, 330, stop ? POSES.lookBack(0) : POSES.walk(lt * 5), ST_BEAU, {face: 'left'});
      actor(c, x + 110, 905, 300, stop ? POSES.point() : POSES.walk(lt * 5 + 1.6), ST_BELLE, {face: stop ? 'right' : 'left'});
      c.fillStyle = 'rgba(10,14,40,0.28)'; c.fillRect(0, 0, W, H); sCaption(c, '30 NOVEMBER 1948 · ABOUT 7 PM', lt, 160); sIll(c, lt); return;
    }
    const cam = m === 'wide' ? p : 0; sShore(c, lt, 'dawn', cam); sMan(c, 960 - cam * 40, lt);
    if (m === 'wide') { c.fillStyle = 'rgba(255,240,220,0.08)'; c.fillRect(0, 0, W, H); sCaption(c, 'SOMERTON BEACH · SOUTH AUSTRALIA', lt, 170); sIll(c, lt); return; }
    // find: a local man back from a swim walks along the sand, stops, looks, points
    const k = clamp01(lt / 2.6), x = lerp(1640, 1250, easeOut(k));
    actor(c, x, 920, 360, k < 1 ? POSES.walk(lt * 6) : lt < 3.4 ? POSES.lookBack(0) : POSES.point(), ST_SWIM, {face: 'left'});
    c.save(); c.translate(x - 10, 920 - 290); c.fillStyle = '#e9e3d6'; c.fillRect(-14, 0, 28, 120); c.restore();
    if (lt > 3.4) { c.save(); c.globalAlpha *= clamp01((lt - 3.4) / 0.4); c.strokeStyle = 'rgba(210,58,46,0.9)'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(960, 800, 200, 110, 0, 0, 7); c.stroke(); c.restore(); }
    sCaption(c, '1 DECEMBER 1948 · JUST AFTER DAWN', lt, 170); sIll(c, lt);
  },
  s_suit: (c, lt, v, d) => {
    sWarm(c, '#5a4232', '#1c130d'); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 880, W, 200);
    const e = easeOut(clamp01(lt / 0.6)); c.save(); c.globalAlpha *= e; actor(c, 820, 960, 700, POSES.slump(), ST_WEBB, {face: 'right'}); c.restore();
    const tags = [['NEAT SUIT', 0.2, GOLD, 420], ['POLISHED SHOES', 0.9, GOLD, 860], ['NO WALLET', 2.0, RED, 560], ['NO NAME', 3.2, RED, 700]];
    tags.forEach(([s, t0, col, y], i) => { const a = easeOut(clamp01((lt - t0) / 0.35)); if (a <= 0) return; c.save(); c.globalAlpha *= a;
      c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(i === 1 ? 900 : 880, i === 1 ? 940 : y + 20); c.lineTo(1120 - 40 * (1 - a), y - 12); c.stroke();
      c.fillStyle = 'rgba(20,14,10,0.8)'; c.fillRect(1120, y - 52, 470, 70); c.restore(); big(c, s, 1355, y, 56, col, a, 3); });
    if (lt > 3.2) stamp(c, '?', 760, 380, lt - 3.2, {size: 160, rot: 8}); sIll(c, lt);
  },
  s_labels: (c, lt, v, d) => { // a jacket's inside collar: every maker's label is snipped away
    sWarm(c, '#3c2b20', '#140d09'); poly(c, [[560, 230], [1360, 230], [1500, 1080], [420, 1080]], '#7d6d5b'); poly(c, [[760, 230], [1160, 230], [1060, 520], [860, 520]], '#5e5143');
    c.strokeStyle = 'rgba(40,30,20,0.4)'; c.lineWidth = 3; c.setLineDash([10, 8]); c.strokeRect(800, 560, 320, 120); c.setLineDash([]);
    const cut = clamp01((lt - 0.9) / 0.5), fall = easeIn(clamp01((lt - 1.4) / 0.9));
    c.save(); c.translate(960 + fall * 120, 620 + fall * 520); c.rotate(fall * 0.9); c.fillStyle = '#efe7d4'; c.fillRect(-150, -50, 300, 100); c.fillStyle = '#7a2a24';
    c.font = '700 34px "Oswald"'; c.textAlign = 'center'; c.fillText('TAILORED BY', 0, -6); c.font = '400 26px "Courier Prime"'; c.fillText('— ——— ——', 0, 30); c.restore();
    const sx = lerp(1500, 1140, easeOut(clamp01(lt / 0.8))), op = lt < 0.9 ? 0.45 : 0.45 - 0.4 * Math.sin(cut * Math.PI);
    c.save(); c.translate(sx, 600); for (const s of [1, -1]) { c.save(); c.rotate(s * op); c.fillStyle = '#c8ccd2'; c.beginPath(); c.moveTo(20, -14 * s); c.lineTo(-320, -4 * s); c.lineTo(-320, 4 * s); c.lineTo(20, 24 * s); c.closePath(); c.fill(); c.strokeStyle = '#2a2a2e'; c.lineWidth = 14; c.beginPath(); c.ellipse(80, 46 * s, 46, 34, 0, 0, 7); c.stroke(); c.restore(); }
    c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.restore();
    overline(c, 'EVERY LABEL CUT OUT', lt, 170, RED); sIll(c, lt);
  },
  s_lab: (c, lt, v, d) => { // the 1948 pathology lab: tests for poison come back clean
    sWarm(c, '#3e4a48', '#141a19'); c.fillStyle = '#5a4634'; c.fillRect(300, 760, 1320, 40); c.fillRect(330, 800, 30, 220); c.fillRect(1560, 800, 30, 220);
    for (let i = 0; i < 9; i++) { const x = 420 + i * 70; c.fillStyle = 'rgba(220,235,230,0.35)'; c.fillRect(x, 300, 40, 90); c.fillStyle = ['#7a3', '#a74', '#57a', '#b55'][i % 4]; c.globalAlpha = 0.5; c.fillRect(x, 340, 40, 50); c.globalAlpha = 1; }
    c.fillStyle = '#4a3a2c'; c.fillRect(380, 390, 700, 14);
    const lift = Math.sin(lt * 1.5) * 0.2; actor(c, 1300, 1000, 560, POSES.reach(0.8 + lift * 0.2), ST_PROF, {face: 'left'});
    for (let i = 0; i < 5; i++) { const x = 900 + i * 60, lvl = 0.6 - 0.1 * Math.sin(lt * 2 + i); c.strokeStyle = 'rgba(230,240,240,0.8)'; c.lineWidth = 4; c.strokeRect(x, 640, 34, 120); c.fillStyle = 'rgba(190,220,200,0.55)'; c.fillRect(x + 2, 640 + 120 * (1 - lvl), 30, 120 * lvl); }
    actor(c, 560, 1000, 520, POSES.read(), ST_DET, {face: 'right', tool: 'paper'});
    if (v.stamp) stamp(c, 'NO POISON FOUND', 960, 300, lt - 0.3, {size: 110, rot: -7});
    sCaption(c, 'ADELAIDE · DECEMBER 1948', lt, 160); sIll(c, lt);
  },
  s_unclaimed: (c, lt, v, d) => { // a police front desk; nobody comes to name him
    sWarm(c, '#4b4034', '#1a140f'); c.fillStyle = '#6a5a46'; c.fillRect(300, 300, 1320, 360);
    c.fillStyle = '#9fb3bf'; c.fillRect(340, 330, 520, 280); c.fillStyle = 'rgba(30,30,30,0.15)'; c.fillRect(596, 330, 8, 280);
    for (let i = 0; i < 2; i++) { const x = ((lt * 140 + i * 360) % 760) + 260; c.save(); c.beginPath(); c.rect(340, 330, 520, 280); c.clip(); actor(c, x, 640, 230, POSES.walk(lt * 6 + i), i ? ST_BELLE : ST_BEAU, {}); c.restore(); }
    c.fillStyle = '#efe7d4'; c.save(); c.translate(1180, 470); c.rotate(-0.03); c.fillRect(-150, -150, 300, 300); c.fillStyle = '#3a342c'; c.beginPath(); c.arc(0, -40, 50, 0, 7); c.fill(); c.fillRect(-70, 20, 140, 70);
    c.fillStyle = '#7a2a24'; c.font = '700 30px "Oswald"'; c.textAlign = 'center'; c.fillText('UNKNOWN MAN', 0, -112); c.fillText('CAN YOU HELP?', 0, 130); c.restore();
    actor(c, 960, 1040, 520, lt > 0.6 ? POSES.shrug() : POSES.stand(), ST_COP, {face: 'right'});
    c.fillStyle = '#5a4634'; c.fillRect(300, 800, 1320, 280); c.fillStyle = '#3e3024'; c.fillRect(300, 800, 1320, 20);
    const days = Math.min(30, Math.floor(lt * 14) + 1); mono(c, `DAY ${days}`, 1480, 900, 44, GOLD, 1, 'center', true); mono(c, 'UNCLAIMED', 1480, 950, 30, TXT, 1, 'center', true); sIll(c, lt);
  },
  s_pocket: (c, lt, v, d) => { // the professor re-examines the trousers; a fob pocket sewn into the waistband
    sWarm(c, '#4a3a2a', '#150f0a'); lamp(c, 760, 180, lt, 620, 0.25); c.fillStyle = '#5c4632'; c.fillRect(300, 720, 1320, 360);
    c.fillStyle = '#6b5139'; poly(c, [[520, 760], [1020, 760], [1100, 1060], [860, 1060], [770, 880], [680, 1060], [440, 1060]], '#6b5139'); c.fillStyle = '#5b442f'; c.fillRect(520, 760, 500, 40);
    c.fillStyle = '#3a2a1e'; c.fillRect(1290, 860, 150, 22); c.fillRect(1300, 880, 18, 200); c.fillRect(1412, 880, 18, 200); actor(c, 1360, 1050, 600, POSES.sitWork(lt * 2), ST_PROF, {face: 'left'});
    const a = easeOut(clamp01((lt - (v.scrap ? 0.1 : 1.4)) / 0.5)); if (a <= 0) { sIll(c, lt); return; }
    c.save(); c.globalAlpha *= a; c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.moveTo(860, 780); c.lineTo(760, 560); c.stroke();
    c.beginPath(); c.arc(760, 400, 210, 0, 7); c.save(); c.clip(); c.fillStyle = '#6b5139'; c.fillRect(540, 180, 440, 440); c.fillStyle = '#5b442f'; c.fillRect(540, 300, 440, 70);
    c.strokeStyle = '#d7883a'; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(700, 330, 110, 90); c.setLineDash([]);
    if (v.scrap) { const pull = easeOut(clamp01((lt - 0.3) / 1.2)); c.save(); c.translate(755, 380 + pull * 90); c.rotate(-0.06 * pull); c.fillStyle = '#efe7d4';
      const w = lerp(50, 300, clamp01((lt - 1.4) / 0.8)); c.fillRect(-w / 2, -26, w, 52); if (w > 240) { c.fillStyle = '#2b2722'; c.font = '700 38px "Courier Prime"'; c.textAlign = 'center'; c.fillText('Tamám Shud', 0, 13); } c.restore();
      c.strokeStyle = '#c8ccd2'; c.lineWidth = 8; c.beginPath(); c.moveTo(760 + 60, 380 + pull * 90 - 10); c.lineTo(880, 300 + pull * 60); c.stroke(); }
    c.restore(); c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(760, 400, 210, 0, 7); c.stroke(); c.restore();
    mono(c, v.scrap ? 'ROLLED UP INSIDE' : 'A HIDDEN FOB POCKET', 760, 160, 38, GOLD, a, 'center', true); sIll(c, lt);
  },
  s_book: (c, lt, v, d) => { // a 1940s copy of the Rubaiyat of Omar Khayyam (FitzGerald translation)
    const m = v.mode || 'closed'; sWarm(c, '#3f2c1f', '#120c08'); lamp(c, 1500, 140, lt, 700, 0.22); c.fillStyle = '#4a3424'; c.fillRect(0, 760, W, 320);
    if (m === 'closed') { const e = easeOut(clamp01(lt / 0.6)); c.save(); c.translate(960, 600 + 40 * (1 - e)); c.rotate(-0.06); c.fillStyle = '#5a2a22'; c.fillRect(-230, -300, 460, 600); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(-200, -270, 400, 540);
      c.fillStyle = GOLD; c.font = '700 54px "Oswald"'; c.textAlign = 'center'; c.fillText('RUBAIYAT', 0, -90); c.font = '400 30px "Courier Prime"'; c.fillText('OF OMAR KHAYYAM', 0, -40); c.restore(); return; }
    // open book
    const e = easeOut(clamp01(lt / 0.5)); c.save(); c.globalAlpha *= e; c.fillStyle = '#efe7d4'; c.fillRect(380, 260, 570, 640); c.fillRect(970, 260, 570, 640); c.fillStyle = 'rgba(60,40,20,0.25)'; c.fillRect(940, 260, 40, 640);
    c.strokeStyle = 'rgba(60,50,40,0.45)'; c.lineWidth = 3; for (const x0 of [440, 1030]) for (let i = 0; i < 9; i++) { const y = 330 + i * 52 + (i >= 4 ? 30 : 0); if (x0 === 1030 && i > 6) continue; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 380 + ((i * 37) % 70), y); c.stroke(); }
    if (m === 'torn') { c.fillStyle = '#4a3424'; poly(c, [[1260, 900], [1540, 900], [1540, 700], [1430, 740], [1380, 800], [1300, 830]], '#3a281c');
      c.restore(); c.save(); c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.ellipse(1400, 800, 200, 120, -0.1, -1.9, -1.9 + 6.6 * easeOut(clamp01((lt - 0.4) / 0.5))); c.stroke(); c.restore(); mono(c, 'TORN OUT', 1400, 980, 40, RED, clamp01((lt - 0.6) / 0.3), 'center', true); sIll(c, lt); return; }
    c.fillStyle = '#2b2722'; c.font = '700 44px "Courier Prime"'; c.textAlign = 'center'; c.fillText('TAMÁM SHUD', 1255, 820); c.restore();
    if (m === 'words') { c.fillStyle = 'rgba(10,8,6,0.55)'; c.fillRect(0, 0, W, H); const a1 = easeOut(clamp01((lt - 0.2) / 0.4)), a2 = easeOut(clamp01((lt - 1.0) / 0.4));
      big(c, 'TAMÁM SHUD', W / 2, 470, 120, TXT, a1, 6); mono(c, 'PERSIAN', W / 2, 560, 36, RED, a1, 'center', true); big(c, '"ENDED" · "FINISHED"', W / 2, 720, 92, GOLD, a2, 4); return; }
    const q = clamp01((lt - 2.5) / 0.5); if (q > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(1110, 840); c.lineTo(1110 + 290 * easeOut(q), 840); c.stroke(); c.restore(); }
    mono(c, 'THE LAST WORDS OF THE BOOK', W / 2, 180, 38, GOLD, clamp01((lt - 2.5) / 0.4), 'center', true); sIll(c, lt);
  },
  s_search: (c, lt, v, d) => { // police go through bookshop shelves, copy by copy
    sWarm(c, '#3a2d22', '#120d09');
    for (let r = 0; r < 5; r++) { c.fillStyle = '#4a3626'; c.fillRect(300, 180 + r * 170, 1320, 18); for (let i = 0; i < 34; i++) { const x = 310 + i * 38, h2 = 110 + ((i * 37 + r * 11) % 40); c.fillStyle = ['#6a3a2a', '#3a4a5a', '#5a5a3a', '#7a6a4a', '#4a2a3a'][(i + r) % 5]; c.fillRect(x, 180 + r * 170 - h2, 32, h2); } }
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
    actor(c, 700, 1040, 560, POSES.reach(0.6 + 0.3 * Math.sin(lt * 1.6)), ST_DET, {face: 'right'});
    actor(c, 1250, 1040, 540, POSES.read(), ST_COP, {face: 'left', tool: 'paper'});
    const n = Math.floor(lt * 3); mono(c, `COPIES CHECKED: ${n}`, W / 2, 160, 38, GOLD, 1, 'center', true); sIll(c, lt);
  },
  s_desk: (c, lt, v, d) => { // July 1949: a man walks into a police station with a book
    sWarm(c, '#4b4034', '#1a140f'); c.fillStyle = '#6a5a46'; c.fillRect(300, 280, 1320, 420);
    const k = easeOut(clamp01(lt / 1.6)), x = lerp(1700, 1180, k);
    actor(c, x, 1030, 560, k < 1 ? POSES.carry() : POSES.handshake(), ST_FIND, {face: 'left'});
    c.fillStyle = '#5a2a22'; const bx = k < 1 ? x - 60 : 1040 - 40 * easeOut(clamp01((lt - 1.6) / 0.8)); c.fillRect(bx - 40, 690, 80, 100);
    actor(c, 640, 1030, 540, lt > 2.0 ? POSES.reach(0.8) : POSES.stand(), ST_COP, {face: 'right'});
    c.fillStyle = '#5a4634'; c.fillRect(760, 800, 400, 280); mono(c, 'JULY 1949', W / 2, 170, 40, GOLD, clamp01(lt / 0.4), 'center', true); sIll(c, lt);
  },
  s_car: (c, lt, v, d) => { // a parked car near the Glenelg beach; the book lay on the floor in the back
    sShore(c, lt, 'day'); c.fillStyle = 'rgba(40,30,20,0.12)'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#5d5a55'; c.fillRect(0, 800, W, 170); c.fillStyle = '#d9cfa8'; for (let x = 0; x < W; x += 160) c.fillRect(x, 882, 80, 6); car(c, 820, 930, 0.95, '#2f3a33');
    const glow = 0.5 + 0.5 * Math.sin(lt * 4); c.save(); c.globalAlpha *= clamp01((lt - 0.6) / 0.4); c.fillStyle = '#5a2a22'; c.fillRect(700, 800, 70, 46); c.strokeStyle = `rgba(217,194,122,${glow})`; c.lineWidth = 5; c.strokeRect(690, 790, 90, 66); c.restore();
    actor(c, lerp(1560, 1250, easeOut(clamp01(lt / 1.2))), 1010, 470, lt < 1.2 ? POSES.walk(lt * 6) : POSES.peek(), ST_FIND, {face: 'left'});
    mono(c, 'GLENELG · SOUTH AUSTRALIA', W / 2, 170, 38, GOLD, clamp01(lt / 0.4), 'center', true); sIll(c, lt);
  },
  s_code: (c, lt, v, d) => { // the five lines, typed out under a lamp; nobody has solved them
    sWarm(c, '#2e3330', '#0c0e0d'); const L = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];
    L.forEach((s, i) => { const n = Math.floor(clamp01((lt - i * 0.18) / 0.35) * s.length); mono(c, s.slice(0, n), 760, 290 + i * 100, 64, i === 1 ? MUT : TXT, 1, 'center', true);
      if (i === 1 && n === s.length) { c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.moveTo(600, 270 + i * 100); c.lineTo(920, 270 + i * 100); c.stroke(); } });
    actor(c, 1360, 1020, 480, POSES.headInHands(), ST_DET, {face: 'left'}); c.fillStyle = '#4a3a2c'; c.fillRect(1120, 860, 480, 26);
    if (v.hint) mono(c, 'EACH LETTER, THE START OF A WORD?', 700, 840, 30, GOLD, clamp01((lt - 1) / 0.4), 'center', true); else if (lt > 1.3) stamp(c, 'UNSOLVED', 760, 860, lt - 1.3, {size: 110, rot: -6}); sIll(c, lt);
  },
  s_phone: (c, lt, v, d) => { // a phone number in the back of the book; a detective rings it
    sWarm(c, '#3d3a33', '#121110'); c.fillStyle = '#5a4634'; c.fillRect(300, 780, 1320, 300);
    c.save(); c.translate(700, 640); c.rotate(-0.08); c.fillStyle = '#efe7d4'; c.fillRect(-230, -250, 460, 330); c.fillStyle = '#2b2722'; c.font = '700 48px "Courier Prime"'; c.textAlign = 'center';
    c.filter = 'blur(9px)'; c.fillText('X 0000', 0, -80); c.filter = 'none'; c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -95, 150, 60, 0, -1.9, -1.9 + 6.6 * easeOut(clamp01((lt - 0.3) / 0.6))); c.stroke(); c.restore();
    actor(c, 1300, 1030, 540, POSES.phone(), ST_DET, {face: 'left'}); radioWaves(c, 1240, 560, lt, GOLD, 3, Math.PI);
    mono(c, 'A PHONE NUMBER', W / 2, 170, 40, GOLD, clamp01(lt / 0.4), 'center', true); sIll(c, lt);
  },
  s_door: (c, lt, v, d) => { // a front door in Glenelg; the nurse says she does not know the man
    sSky(c, '#8fb3cf', '#e9e2cf', 1080); c.fillStyle = '#d9cbb2'; c.fillRect(300, 200, 1320, 760); c.fillStyle = '#9a5d48'; c.fillRect(260, 170, 1400, 50);
    c.fillStyle = '#4a5a50'; c.fillRect(1020, 440, 240, 520); c.fillStyle = '#1c1a18'; const open = v.shut ? 1 - easeInOut(clamp01((lt - 0.8) / 1.2)) : easeOut(clamp01(((v.deny ? 0 : 0.6) + lt) / 0.8)); c.fillRect(1020, 440, 240 * open, 520);
    c.fillStyle = '#5c6b78'; c.fillRect(420, 380, 200, 220); c.fillRect(1380, 380, 160, 220); c.fillStyle = '#8a7b62'; c.fillRect(300, 960, 1320, 120);
    if (!v.shut || lt < 1.3) sWoman(c, 1140, 960, 420, v.deny && !v.shut ? POSES.shrug() : POSES.stand(), ST_NURSE, {face: 'left'}); if (v.shut) { c.fillStyle = '#4a5a50'; c.fillRect(1020 + 240 * open, 440, 240 * (1 - open), 520); }
    const x = v.deny ? 800 : lerp(420, 800, easeOut(clamp01(lt / 1.2)));
    actor(c, x, 990, 440, v.deny ? POSES.read() : lt < 1.2 ? POSES.walk(lt * 6) : POSES.handshake(), ST_DET, {face: 'right', tool: v.deny ? 'paper' : null});
    if (v.deny) { if (!v.shut) bubble(c, '"I don\'t know him."', 1140, 330, lt, 0.3); } else mono(c, 'GLENELG · 1949', W / 2, 150, 40, '#2b2722', clamp01(lt / 0.4), 'center', true); sIll(c, lt);
  },
});

// ---------- Somerton Man EPISODE scenes (19 Dec 2026), all new for the full documentary ----------
const ST_LYON = {skin: '#dcae88', hair: '#4a3a2c', shirt: '#e9e4d8', pants: '#54504a', shoe: '#2a2018', jacket: '#8a7a5e', tie: '#3f5a4a', hat: '#6b5c44'};
const ST_WIFE = {skin: '#ecc5a4', hair: '#8a5a34', shirt: '#4f7a78', pants: '#436a68', shoe: '#3a2a22'};
const ST_SAL = {skin: '#dcae8a', hair: '#777777', shirt: '#2b2f44', pants: '#23263a', shoe: '#101218', cap: '#8a2a2a'};
const ST_ABB = {skin: '#e3bb98', hair: '#8c8880', shirt: '#e8ecef', pants: '#3a4250', shoe: '#1b1b1e', jacket: '#4d6076', tie: '#4d6076'};
const ST_RACH = {skin: '#efc8a6', hair: '#7a4428', shirt: '#b8553f', pants: '#3a3f55', shoe: '#2a2022'};
const ST_FITZ = {skin: '#efcdb0', hair: '#c9a56a', shirt: '#6b4a78', pants: '#33303c', shoe: '#1c1a1e'};
const ST_STUA = {skin: '#c98f66', hair: '#1c1512', shirt: '#4a8a6a', pants: '#39445a', shoe: '#eeeeee'};
const ST_STUB = {skin: '#e8c09e', hair: '#3a2a1e', shirt: '#d9a441', pants: '#4a4a52', shoe: '#dddddd'};
const ST_TECH = {skin: '#d9a884', hair: '#2a2018', shirt: '#eef2f4', pants: '#eef2f4', shoe: '#e0e4e6'};
const ST_DOR = {skin: '#ecc4a4', hair: '#33241a', shirt: '#6d7f9c', pants: '#5f708c', shoe: '#2a2428'};
const ST_CHAS = {skin: '#e2b893', hair: '#5a4330', shirt: '#dcd4c2', pants: '#5b4a3a', shoe: '#2a1d14'};
const ST_BAKE = {skin: '#dfb08a', hair: '#8a7a6a', shirt: '#f2ede2', pants: '#d9d3c6', shoe: '#4a3a2c'};
const ST_MUM = {skin: '#e8c0a0', hair: '#6a5646', shirt: '#7a4a52', pants: '#6a4048', shoe: '#2a2022'};
const ST_BOY = {skin: '#eac09c', hair: '#6a4a2e', shirt: '#c9b48a', pants: '#4a5a6a', shoe: '#3a2a1e'};
const ST_ARMY = {skin: '#d8a680', hair: '#3a2a1c', shirt: '#8a7f55', pants: '#7c724c', shoe: '#3a2a1a', cap: '#6f6642'};
const ST_HAIR = {skin: '#d9ac88', hair: '#2d2118', shirt: '#b8a98c', pants: '#4b4238', shoe: '#1c1612'};
const ST_SPY = {skin: '#b98f70', hair: '#1a1512', shirt: '#4a443a', pants: '#2b2824', shoe: '#12100e', jacket: '#5b5344', tie: '#222222', hat: '#39342b'};
const sBusy = (lt, n, st) => Math.floor(clamp01(lt / st) * n + 0.001);
// a lit interior: wall, skirting, floorboards, window with daylight
function sRoom(c, {wall = '#b59a78', floor = '#6a4c34', fy = 880, win = null, day = '#cfe0e6', dark = 0} = {}) {
  const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, wall); g.addColorStop(1, wall); c.fillStyle = g; c.fillRect(0, 0, W, fy);
  const l = c.createRadialGradient(W * 0.4, 200, 60, W * 0.4, 200, 1300); l.addColorStop(0, 'rgba(255,236,200,0.30)'); l.addColorStop(1, 'rgba(40,20,5,0.38)'); c.fillStyle = l; c.fillRect(0, 0, W, fy);
  c.fillStyle = floor; c.fillRect(0, fy, W, H - fy); c.strokeStyle = 'rgba(30,15,5,0.25)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, fy + 24 + i * 42); c.lineTo(W, fy + 24 + i * 42); c.stroke(); }
  c.fillStyle = 'rgba(50,28,12,0.55)'; c.fillRect(0, fy - 22, W, 22);
  if (win) { const [x, y, w, h] = win; c.fillStyle = '#e9dfc9'; c.fillRect(x - 14, y - 14, w + 28, h + 28); c.fillStyle = day; c.fillRect(x, y, w, h); c.fillStyle = '#e9dfc9'; c.fillRect(x + w / 2 - 5, y, 10, h); c.fillRect(x, y + h / 2 - 5, w, 10);
    c.save(); c.globalAlpha *= 0.14; poly(c, [[x, y + h], [x + w, y + h], [x + w + 320, H], [x + 120, H]], '#fff3cf'); c.restore(); }
  if (dark) { c.fillStyle = `rgba(14,12,26,${dark})`; c.fillRect(0, 0, W, H); }
}
function sTable(c, x, y, w, col = '#7a5638', h = 170) { c.fillStyle = col; c.fillRect(x, y, w, 26); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, y + 20, w, 8); c.fillStyle = col; c.fillRect(x + 24, y + 26, 22, h); c.fillRect(x + w - 46, y + 26, 22, h); }
function sPaper(c, x, y, w, h, rot = 0, col = '#f1e9d6') { c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(30,15,5,0.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
function sLines(c, x, y, w, n, gap = 26) { c.strokeStyle = 'rgba(60,45,30,0.5)'; c.lineWidth = 4; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x, y + i * gap); c.lineTo(x + w * (0.72 + ((i * 37) % 28) / 100), y + i * gap); c.stroke(); } }
// plaster bust, three-quarter front (generic features; not a likeness)
function sBust(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= o.alpha ?? 1;
  c.fillStyle = '#5a4634'; c.fillRect(-120, 150, 240, 30); const g = c.createLinearGradient(-120, 0, 130, 0); g.addColorStop(0, '#f2ece0'); g.addColorStop(0.6, '#d9cfbd'); g.addColorStop(1, '#a89a84'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-190, 150); c.quadraticCurveTo(-180, 70, -60, 50); c.lineTo(60, 50); c.quadraticCurveTo(180, 70, 190, 150); c.closePath(); c.fill(); c.fillRect(-48, 0, 96, 70);
  c.beginPath(); c.ellipse(0, -70, 84, 112, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-86, -66, 16, 30, 0, 0, 7); c.ellipse(86, -66, 16, 30, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,74,56,0.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-46, -78); c.quadraticCurveTo(-32, -70, -18, -78); c.moveTo(18, -78); c.quadraticCurveTo(32, -70, 46, -78); c.moveTo(0, -72); c.lineTo(-8, -36); c.lineTo(6, -32); c.moveTo(-24, -6); c.quadraticCurveTo(0, 0, 24, -6); c.stroke();
  c.strokeStyle = 'rgba(120,100,78,0.5)'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(0, -86, 92 - i * 2, Math.PI + 0.35 + i * 0.28, Math.PI + 0.52 + i * 0.28); c.stroke(); } c.restore(); }
function sCase(c, x, y, s, open = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#5b3a24'; if (open) { c.save(); c.translate(0, -120); c.scale(1, open); c.fillStyle = '#4a2e1c'; c.fillRect(-330, -260, 660, 260); c.fillStyle = '#c9ab7c'; c.fillRect(-306, -238, 612, 226); c.restore(); }
  c.fillStyle = '#6f4629'; c.beginPath(); c.roundRect(-330, -120, 660, open ? 130 : 330, 14); c.fill(); if (!open) { c.strokeStyle = '#3a2414'; c.lineWidth = 16; c.beginPath(); c.arc(0, -120, 56, Math.PI, 0); c.stroke(); c.fillStyle = '#c9a44a'; c.fillRect(-220, -70, 50, 34); c.fillRect(170, -70, 50, 34); c.fillStyle = 'rgba(30,15,5,0.35)'; c.fillRect(-330, 30, 660, 8); }
  c.restore(); }
function sGold(c, s, lt, y = 130) { if (!s) return; c.save(); c.font = '700 36px "Courier Prime Bold"'; const tw = c.measureText(s).width; c.globalAlpha *= clamp01((lt - 0.2) / 0.4); c.fillStyle = 'rgba(28,18,10,0.62)'; c.beginPath(); c.roundRect(W / 2 - tw / 2 - 40, y - 42, tw + 80, 62, 10); c.fill(); c.restore(); overline(c, s, lt, y); }
function sLabel(c, s, x, y, a = 1, size = 30, col = '#fff3d8') { c.save(); c.globalAlpha *= a; c.font = `700 ${size}px "Courier Prime Bold"`; const tw = c.measureText(s).width; c.fillStyle = 'rgba(28,18,10,0.72)'; c.fillRect(x - tw / 2 - 16, y - size * 0.95, tw + 32, size * 1.4); c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, x, y); c.restore(); }
function sGlasses(c, r, h, f = 1) { const [x, y] = r.head, k = h * 0.072; c.strokeStyle = '#2a2a2e'; c.lineWidth = 4; c.beginPath(); c.arc(x + k * 0.45 * f, y - k * 0.05, k * 0.36, 0, 7); c.moveTo(x + k * 0.1 * f, y - k * 0.05); c.lineTo(x - k * 0.7 * f, y - k * 0.15); c.stroke(); }
function sHair(c, r, h, f = 1, col = '#5a3a28') { const [x, y] = r.head, k = h * 0.082; c.fillStyle = col; c.beginPath(); c.arc(x - k * 0.25 * f, y - k * 0.1, k * 1.12, Math.PI * 0.75, Math.PI * 1.85); c.fill(); c.beginPath(); c.ellipse(x - k * 0.75 * f, y + k * 0.65, k * 0.5, k * 1.0, 0.15 * f, 0, 7); c.fill(); }
function sSkirt(c, x, y, h, col) { c.fillStyle = col; poly(c, [[x - h * 0.085, y - h * 0.52], [x + h * 0.085, y - h * 0.52], [x + h * 0.15, y - h * 0.2], [x - h * 0.15, y - h * 0.2]], col); }
// a woman: actor with long hair and a skirt (period scenes)
function sWoman(c, x, y, h, pose, st, o = {}) { const f = o.face === 'left' ? -1 : 1; const r = actor(c, x, y, h, pose, st, o); if (!o.noSkirt) sSkirt(c, x, y, h, st.pants); sHair(c, r, h, f, st.hair); return r; }
function sHelix(c, x0, x1, y, amp, lt, {gap = 0, col1 = '#c9573f', col2 = '#4f7a9a'} = {}) { const n = Math.round((x1 - x0) / 34); for (let i = 0; i <= n; i++) { const x = x0 + i * 34, br = gap && Math.sin(i * 2.7) > 1 - gap; if (br) continue; const a = i * 0.42 + lt * 1.6, y1 = y + Math.sin(a) * amp, y2 = y - Math.sin(a) * amp;
    c.strokeStyle = 'rgba(240,226,196,0.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); for (const [yy, cc, z] of [[y1, col1, Math.cos(a)], [y2, col2, -Math.cos(a)]]) { c.fillStyle = cc; c.beginPath(); c.arc(x, yy, 13 + z * 4, 0, 7); c.fill(); } } }
function sNode(c, x, y, r, col, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.arc(x, y - r * 0.5, r * 0.5, 0, 7); c.fill(); c.beginPath(); c.arc(x, y + r * 0.75, r * 0.85, Math.PI, 0); c.fill(); c.restore(); }

Object.assign(S, {
  s_shoes: (c, lt, v, d) => { // polished shoes at the end of outstretched legs, on sand
    sSky(c, '#b9c6cf', '#f1cf9f', 560); c.fillStyle = WALLC; c.fillRect(0, 470, W, 150); c.fillStyle = SANDC; c.fillRect(0, 600, W, 480); c.fillStyle = 'rgba(120,96,60,0.2)'; for (let i = 0; i < 80; i++) c.fillRect((i * 523) % W, 620 + ((i * 241) % 440), 30, 5);
    const z = 1 + 0.06 * clamp01(lt / d); c.save(); c.translate(960, 780); c.scale(z, z); for (const k of [0, 1]) { c.save(); c.translate(k * 120 - 40, k * -46); c.fillStyle = k ? '#6b5139' : '#5d4631'; poly(c, [[-760, -70], [-120, -62], [-110, 46], [-760, 60]], k ? '#6b5139' : '#5d4631'); c.fillStyle = '#3a2a20'; c.fillRect(-124, -54, 46, 92);
      c.fillStyle = '#4a2314'; c.beginPath(); c.moveTo(-84, -64); c.quadraticCurveTo(0, -84, 60, -190); c.quadraticCurveTo(150, -220, 170, -150); c.quadraticCurveTo(140, 30, 10, 60); c.lineTo(-84, 56); c.closePath(); c.fill(); c.strokeStyle = '#1d0d06'; c.lineWidth = 12; c.beginPath(); c.moveTo(172, -150); c.quadraticCurveTo(142, 34, 10, 64); c.lineTo(-84, 60); c.stroke();
      const sh = ((lt * 0.45 + k * 0.2) % 1.2); c.save(); c.globalAlpha *= 0.75; c.strokeStyle = '#ffe9c0'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(50 + sh * 40, -150 + sh * 60); c.lineTo(80 + sh * 30, -110 + sh * 70); c.stroke(); c.restore(); c.restore(); } c.restore(); sGold(c, 'FRESHLY POLISHED', lt); sIll(c, lt); },
  s_records: (c, lt, v, d) => { // the fingerprint bureau: cards go out, answers come back
    const m = v.mode; sRoom(c, {wall: '#8f8468', floor: '#4d3826', dark: 0.12}); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { c.fillStyle = (i + r) % 2 ? '#6b5236' : '#735a3c'; c.fillRect(1120 + i * 82, 190 + r * 150, 78, 144); c.fillStyle = '#d8c79a'; c.fillRect(1136 + i * 82, 226 + r * 150, 46, 22); c.fillStyle = '#2a1c10'; c.fillRect(1150 + i * 82, 280 + r * 150, 18, 8); }
    if (m === 'prints') { sPaper(c, 560, 470, 640, 440, -0.04); c.save(); c.translate(560, 470); c.rotate(-0.04); const n = sBusy(lt, 10, Math.max(1, d - 0.6)); for (let i = 0; i < 10; i++) { const x = -250 + (i % 5) * 125, y = -70 + Math.floor(i / 5) * 170; c.strokeStyle = 'rgba(60,45,30,0.35)'; c.lineWidth = 2; c.strokeRect(x - 52, y - 70, 104, 140); if (i < n) { c.strokeStyle = 'rgba(30,25,40,0.8)'; c.lineWidth = 3; for (let k = 1; k < 7; k++) { c.beginPath(); c.ellipse(x, y + k, k * 6, k * 8.5, 0.12 * (i % 3), 0.5, 6.0); c.stroke(); } } } c.restore(); actor(c, 1180, 930, 520, POSES.reach(0.8 + 0.2 * Math.sin(lt * 3)), ST_COP, {face: 'left'}); sGold(c, 'HIS FINGERPRINTS', lt); }
    else { const kn = m === 'keane'; sTable(c, 200, 760, 800, '#6a4a2e'); for (let i = 0; i < 4; i++) { const t0 = 0.2 + i * Math.min(0.45, d / 6), p = easeOut(clamp01((lt - t0) / 0.4)); if (p <= 0) continue; const x = lerp(-300, 290 + i * 200, p); sPaper(c, x, 560 - (i % 2) * 40, 186, 250, (i % 2 ? 1 : -1) * 0.05); sLines(c, x - 66, 500 - (i % 2) * 40, 130, 4, 24); c.save(); c.translate(x, 630 - (i % 2) * 40); c.rotate(-0.14); c.fillStyle = RED; c.font = '700 32px "Oswald"'; c.textAlign = 'center'; c.fillText(kn ? 'KEANE?' : 'NO MATCH', 0, 0); c.restore(); }
      actor(c, 1140, 930, 520, kn ? POSES.read() : POSES.shrug(), ST_DET, {face: 'left', tool: kn ? 'paper' : null}); sGold(c, kn ? 'SEARCHING FOR T. KEANE' : 'NOBODY KNEW HIM', lt); } sIll(c, lt); },
  s_spy: (c, lt, v, d) => { // the spy people imagined: a night street, a trench coat
    sSky(c, '#1d2438', '#4a3f52', H); c.fillStyle = '#232230'; for (let i = 0; i < 6; i++) { const x = i * 340 - 60, h2 = 360 + (i * 97) % 220; c.fillRect(x, 880 - h2, 300, h2); } for (let i = 0; i < 24; i++) if ((i * 7) % 5 < 2) { c.fillStyle = 'rgba(240,196,110,0.55)'; c.fillRect(20 + (i % 12) * 168, 560 + Math.floor(i / 12) * 130, 34, 48); } c.fillStyle = '#33303a'; c.fillRect(0, 880, W, 200);
    c.fillStyle = '#15131a'; c.fillRect(1240, 260, 16, 630); c.fillRect(1180, 250, 80, 12); const g = c.createRadialGradient(1190, 280, 10, 1190, 280, 560); g.addColorStop(0, 'rgba(255,214,140,0.65)'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(600, 0, 1200, 900); c.fillStyle = '#ffe7b0'; c.beginPath(); c.arc(1190, 278, 18, 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,150,0.2)'; c.beginPath(); c.ellipse(1190, 925, 300, 40, 0, 0, 7); c.fill();
    if (v.mode === 'walk') { const x = lerp(300, 1150, clamp01(lt / d)); actor(c, x, 930, 480, POSES.walk(lt * 5), ST_SPY, {}); sGold(c, 'A SPY?', lt); }
    else if (v.mode === 'gone') { c.save(); c.globalAlpha *= 1 - clamp01((lt - 0.4) / Math.max(0.8, d * 0.5)); actor(c, 1080, 930, 480, POSES.lookBack(), ST_SPY, {}); c.restore(); sGold(c, 'NO PROOF', lt); }
    else { const r = actor(c, 1080, 930, 480, POSES.read(), ST_SPY, {face: 'left', tool: 'paper'}); for (let i = 0; i < 5; i++) { const q = (lt * 0.3 + i / 5) % 1; c.fillStyle = `rgba(230,225,215,${0.3 * (1 - q)})`; c.beginPath(); c.arc(r.head[0] - 40 - q * 60, r.head[1] + 10 - q * 150, 10 + q * 26, 0, 7); c.fill(); } sGold(c, 'A SPY?', lt); } sIll(c, lt); },
  s_hotel: (c, lt, v, d) => { // the hotel lounge, Sydney 1945
    sRoom(c, {wall: '#8a5f4a', floor: '#5a3322', win: [250, 220, 330, 380], day: '#f0cf9a'}); lamp(c, 1300, 190, lt, 560, 0.3); for (let i = 0; i < 3; i++) { c.fillStyle = '#3f6a4a'; c.beginPath(); c.ellipse(1700 + Math.cos(i * 2) * 60, 600 + Math.sin(i * 2) * 50 + Math.sin(lt + i) * 4, 70, 26, i, 0, 7); c.fill(); } c.fillStyle = '#7a4a30'; c.fillRect(1660, 660, 90, 240);
    if (v.mode === 'alone') { seat(c, 960, 930, 480); sWoman(c, 960, 930, 480, POSES.headInHands(), ST_NURSE, {noSkirt: true}); c.save(); c.globalAlpha *= 0.4 * (1 - clamp01(lt / d)); actor(c, 1420, 930, 500, POSES.walk(lt * 3), ST_WEBB, {}); c.restore(); sGold(c, 'A LOVER?', lt); }
    else { sTable(c, 780, 720, 360, '#6a4026', 190); const give = v.mode === 'give', p = give ? easeOut(clamp01((lt - 0.7) / 1)) : 0; seat(c, 660, 930, 480); seat(c, 1260, 930, 480, 'left'); sWoman(c, 660, 930, 480, give ? {...POSES.reach(0.7), ...{drop: 0.34, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5]}} : {...POSES.read(), drop: 0.34, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5]}, ST_NURSE, {noSkirt: true});
      actor(c, 1260, 930, 480, POSES.sitWork(lt), ST_ARMY, {face: 'left'}); const bx = lerp(800, 1090, p); c.fillStyle = '#7a2a24'; c.save(); c.translate(bx, give ? 690 : 640); c.rotate(-0.1); c.fillRect(-46, -30, 92, 60); c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(-38, -22, 76, 44); c.restore(); sGold(c, give ? 'LT. ALF BOXALL · SYDNEY, 1945' : 'THE SAME BOOK OF POEMS', lt); } sIll(c, lt); },
  s_cast: (c, lt, v, d) => { // the plaster cast: being made, its hairs, and the nurse's reaction
    const m = v.mode; if (m === 'hairs') { sWarm(c, '#6a5644', '#1e1610'); const z = lerp(1.9, 2.5, easeInOut(clamp01(lt / d))); c.save(); c.translate(960, 720); sBust(c, 0, 0, z); c.restore(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = 880 + i * 46; c.beginPath(); c.moveTo(x, 330 - i * 4); c.bezierCurveTo(x + 10, 290, x + 34 + Math.sin(lt * 2 + i) * 8, 250, x + 22 + Math.sin(lt * 2 + i) * 14, 200); c.stroke(); }
      const p = easeOut(clamp01((lt - 0.8) / 0.5)); c.strokeStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.ellipse(960, 270, 170, 120, 0, -1.9, -1.9 + 6.4 * p); c.stroke(); sGold(c, 'A FEW HAIRS, CAUGHT IN THE PLASTER', lt, 110); sIll(c, lt); return; }
    sRoom(c, {wall: '#a39a86', floor: '#5d4a38', win: [1480, 200, 260, 330]}); sTable(c, 720, 680, 480, '#6f5238', 220); const by = 550; if (m === 'make') { const k = clamp01(lt / Math.max(1.5, d - 0.5)); sBust(c, 960, by, 0.86); c.save(); c.beginPath(); c.rect(700, 200, 520, 520 * (1 - k)); c.clip(); c.globalAlpha *= 0.5; c.fillStyle = '#e9e2d4'; c.fillRect(820, 360, 280, 320); c.restore(); for (let i = 0; i < 6; i++) { const q = (lt * 0.9 + i / 6) % 1; c.fillStyle = `rgba(240,234,222,${0.7 * (1 - q)})`; c.beginPath(); c.arc(1060 + Math.sin(i * 3) * 30 * q, 520 + q * 150, 7, 0, 7); c.fill(); } actor(c, 1300, 930, 520, POSES.kneelWork(lt * 4), {...ST_TECH, shirt: '#b9a98c', pants: '#5a4a3a'}, {face: 'left'}); c.fillStyle = '#e9e2d4'; c.fillRect(600, 640, 90, 60); sGold(c, 'A PLASTER CAST · 1949', lt); sIll(c, lt); return; }
    sBust(c, 960, by, 0.86); const arrive = m === 'show'; const x = arrive ? lerp(200, 560, easeOut(clamp01(lt / 1.4))) : m === 'faint' ? lerp(560, 500, easeOut(clamp01(lt / 1))) : m === 'away' ? 480 : 520; const pose = arrive ? (lt < 1.4 ? POSES.walk(lt * 5) : POSES.stand()) : m === 'faint' ? {...POSES.slump(), lean: -0.18 - 0.03 * Math.sin(lt * 3), lArm: [1.9, 1.6]} : m === 'away' ? POSES.lookBack() : POSES.shrug();
    sWoman(c, x, 930, 480, pose, ST_NURSE, {face: m === 'away' && lt > 0.9 ? 'left' : 'right'}); actor(c, 1420, 930, 520, arrive ? POSES.point() : m === 'deny' ? POSES.read() : POSES.stand(), ST_DET, {face: 'left', tool: m === 'deny' ? 'paper' : null}); if (m === 'deny') bubble(c, '"I don\'t know him."', 560, 300, lt, 0.4); sGold(c, {show: 'DO YOU KNOW THIS MAN?', faint: '"COMPLETELY TAKEN ABACK"', away: 'SHE WOULD NOT LOOK AGAIN', deny: 'HER ANSWER NEVER CHANGED'}[m], lt); sIll(c, lt); },
  s_tree: (c, lt, v, d) => { // the family tree: grows, counts, then finds one man
    const m = v.mode; sWarm(c, '#5a4a36', '#17110b'); const rows = 6, n = m === 'grow' ? 1 + 5 * clamp01(lt / Math.max(1.5, d - 0.8)) : 6; const pos = (r, i, k) => [960 + (i - (k - 1) / 2) * (1660 / Math.max(k, 5)), 800 - r * 122]; const one = m === 'one', zr = 3, zi = 4;
    for (let r = 0; r < rows; r++) { const k = [1, 2, 5, 9, 14, 20][r]; const a = clamp01(n - r); if (a <= 0) continue; for (let i = 0; i < k; i++) { const [x, y] = pos(r, i, k); if (r) { const pk = [1, 2, 5, 9, 14, 20][r - 1], [px, py] = pos(r - 1, Math.floor((i * pk) / k), pk); c.strokeStyle = `rgba(224,196,140,${(one ? 0.18 : 0.45) * a})`; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py - 26); c.bezierCurveTo(px, py - 70, x, y + 80, x, y + 34); c.stroke(); } if (!(one && r === zr && i === zi)) sNode(c, x, y, r < 2 ? 34 : 24, ['#d9a35a', '#7fa08a', '#b86a4a', '#8a9ab8'][(i + r) % 4], a * (one ? 0.35 : 0.95)); } }
    if (m === 'count') { c.fillStyle = 'rgba(20,14,8,0.5)'; c.fillRect(0, 0, W, H); big(c, fmt(counter(lt, 4000, Math.min(2.4, d * 0.6))), W / 2, 560, 280, TXT, 1, 6); mono(c, 'PEOPLE IN ONE FAMILY TREE', W / 2, 660, 42, GOLD, clamp01(lt - 0.4), 'center', true); }
    if (one) { const [x, y] = pos(zr, zi, 9), p = easeOut(clamp01((lt - 0.4) / 0.7)); const g = c.createRadialGradient(x, y, 8, x, y, 240 * p + 10); g.addColorStop(0, 'rgba(255,220,140,0.65)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(x - 260, y - 260, 520, 520); sNode(c, x, y, 34 + 34 * p, '#ffe2a0'); sGold(c, 'ONE MAN', lt); } else if (m === 'grow') sGold(c, 'BUILDING THE FAMILY TREE', lt, 110); sIll(c, lt); },
  s_road: (c, lt, v, d) => { // a man with a suitcase, walking out of every record
    const p = clamp01(lt / d); sSky(c, '#c9b79a', '#f2d9ac', 640); c.fillStyle = '#9aa07a'; c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= W; x += 60) c.lineTo(x, 600 + Math.sin(x * 0.006) * 26); c.lineTo(W, H); c.lineTo(0, H); c.fill(); poly(c, [[930, 610], [990, 610], [1420, H], [500, H]], '#c9b08a'); for (let i = 0; i < 6; i++) { const k = (i + 1) / 6, yy = 620 + k * k * 260, hh = 60 + k * 320; c.fillStyle = '#5a4a3a'; c.fillRect(960 + 90 + k * 560, yy - hh, 8 + k * 10, hh); c.fillRect(960 + 90 + k * 560 - 30 * k - 10, yy - hh + 12 * k, 60 * k + 24, 5 + k * 5); }
    const s = v.mode === 'back' ? lerp(1, 0.72, p) : lerp(0.95, 0.4, easeInOut(p)), y = 610 + 330 * s, h = 480 * s; c.save(); if (v.mode === 'fade') c.globalAlpha *= 1 - clamp01((p - 0.55) / 0.4); const r = actor(c, 960, y, h, POSES.walk(lt * 5), {...ST_WEBB, skin: ST_WEBB.hair}, {noFace: true, face: 'right'}); c.fillStyle = '#6f4629'; c.fillRect(r.hand[0] - h * 0.1, r.hand[1], h * 0.22, h * 0.15); c.restore(); if (v.mode === 'fade') sGold(c, 'APRIL 1947 · THE LAST RECORD', lt); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,230,190,0.15)'); g.addColorStop(1, 'rgba(60,30,10,0.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H); sIll(c, lt); },
  s_prom: (c, lt, v, d) => { // the evening of 30 November: the esplanade above the sand, the steps, the couple
    const m = v.mode; if (m === 'arm') { sShore(c, lt, 'dusk'); c.save(); c.translate(960, 830); c.scale(1.9, 1.9); c.translate(-960, -850); const k = lt < 1.6 ? easeInOut(clamp01((lt - 0.3) / 1.2)) : 1 - easeIn(clamp01((lt - Math.min(2.6, d * 0.55)) / 0.4)); sMan(c, 990, lt, k, 300); c.restore(); c.fillStyle = 'rgba(16,14,44,0.25)'; c.fillRect(0, 0, W, H); sIll(c, lt); return; }
    sSky(c, '#39406a', '#e59a6a', 560); const g = c.createRadialGradient(420, 540, 10, 420, 540, 420); g.addColorStop(0, 'rgba(255,214,150,0.9)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(0, 100, 900, 460); c.fillStyle = '#4b6c86'; c.fillRect(0, 560, W, 150); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,214,160,0.45)'; c.fillRect(330 + ((i * 53) % 200) - i * 4, 572 + i * 9, 90 + Math.sin(lt * 2 + i) * 40, 3); }
    c.fillStyle = '#8f7f66'; c.fillRect(0, 700, W, 60); c.fillStyle = '#7a6b56'; c.fillRect(0, 760, W, 320); c.strokeStyle = '#e6dcc6'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 640); c.lineTo(W, 640); c.stroke(); for (let x = 60; x < W; x += 180) { c.fillStyle = '#e6dcc6'; c.fillRect(x, 632, 10, 130); }
    for (const x of [520, 1420]) { c.fillStyle = '#3a352e'; c.fillRect(x, 330, 12, 440); if (m !== 'walk') { const q = c.createRadialGradient(x + 6, 320, 6, x + 6, 320, 320); q.addColorStop(0, 'rgba(255,226,160,0.75)'); q.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = q; c.fillRect(x - 320, 0, 640, 660); } c.fillStyle = '#fff0c8'; c.beginPath(); c.arc(x + 6, 320, 20, 0, 7); c.fill(); }
    if (m === 'lamp') { c.fillStyle = 'rgba(14,16,44,0.42)'; c.fillRect(0, 0, W, H); seat(c, 1080, 930, 460); seat(c, 1230, 930, 440); c.fillStyle = '#5a4634'; c.fillRect(980, 790, 360, 20); actor(c, 1080, 930, 460, POSES.sitWork(0.3), ST_BEAU, {face: 'left'}); sWoman(c, 1230, 930, 430, POSES.sitWork(1), ST_BELLE, {face: 'left', noSkirt: true}); sGold(c, 'ABOUT 7:30 PM · THE STREET LIGHTS ARE ON', lt); }
    else { const x = m === 'leave' ? lerp(900, 1700, clamp01(lt / d)) : lerp(300, 1180, clamp01(lt / d)); actor(c, x, 930, 480, POSES.walk(lt * 5), ST_LYON, {}); sWoman(c, x - 150, 930, 440, POSES.walk(lt * 5 + 1.4), ST_WIFE, {}); if (m === 'leave') bubble(c, '"He must be drunk."', Math.min(x, 1450), 330, lt, 0.2); else sGold(c, 'NOVEMBER 30, 1948 · ABOUT 7 PM', lt); } sIll(c, lt); },
  s_swim: (c, lt, v, d) => { // dawn: John Lyons wades out of the sea with a towel
    sSky(c, '#9fb6cc', '#f6d3a6', 520); const g = c.createRadialGradient(1350, 500, 10, 1350, 500, 380); g.addColorStop(0, 'rgba(255,236,190,0.95)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(800, 100, 1100, 460); c.fillStyle = '#6f9bb0'; c.fillRect(0, 520, W, 330); for (let k = 0; k < 7; k++) { c.strokeStyle = `rgba(255,248,232,${0.5 - k * 0.05})`; c.lineWidth = 3 + k; c.beginPath(); for (let x = 0; x <= W; x += 24) { const y = 545 + k * 46 + Math.sin(x / 110 + lt * 1.5 + k * 1.7) * (4 + k * 1.6); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = SANDC; c.beginPath(); c.moveTo(0, 850); for (let x = 0; x <= W; x += 40) c.lineTo(x, 835 + Math.sin(x / 190 + lt) * 14); c.lineTo(W, H); c.lineTo(0, H); c.fill(); const p = clamp01(lt / Math.max(1.5, d)), x = lerp(1200, 820, p), y = lerp(860, 960, p); const r = actor(c, x, y, lerp(380, 500, p), POSES.walk(lt * 5), ST_SWIM, {face: 'left'}); c.fillStyle = '#f2ece0'; c.beginPath(); c.roundRect(r.head[0] - 40, r.head[1] + 34, 80, 30, 12); c.fill(); c.fillRect(r.head[0] + 18, r.head[1] + 40, 24, 120); sGold(c, 'DECEMBER 1 · DAWN', lt); sIll(c, lt); },
  s_cop: (c, lt, v, d) => { // a constable keeps people back from the seawall; notebook out
    sShore(c, lt, 'dawn'); actor(c, 760, 930, 500, POSES.read(), ST_COP, {tool: 'paper'}); actor(c, 1350, 930, 470, POSES.point(), ST_SWIM, {face: 'left'}); for (let i = 0; i < 3; i++) actor(c, 1520 + i * 110, 700, 180, POSES.stand(), [ST_BEAU, ST_BELLE, ST_FIND][i], {face: 'left'}); c.strokeStyle = '#efe6d0'; c.lineWidth = 7; c.beginPath(); c.moveTo(380, 820); c.quadraticCurveTo(960, 870, 1560, 820); c.stroke(); for (const x of [380, 1560]) { c.fillStyle = '#5a4634'; c.fillRect(x - 6, 740, 12, 170); } sGold(c, 'NO MARKS OF VIOLENCE', lt); sIll(c, lt); },
  s_cig: (c, lt, v, d) => { // close on the jacket collar with a half-smoked cigarette
    sWarm(c, '#8a6f54', '#2a1c12'); const z = 1 + 0.08 * clamp01(lt / d); c.save(); c.translate(960, 560); c.scale(z, z); poly(c, [[-700, 560], [-620, -60], [-200, -300], [200, -300], [640, -60], [740, 560]], '#7d6d5b'); poly(c, [[-200, -300], [0, 220], [200, -300]], '#efe9dc'); poly(c, [[-40, -260], [40, -260], [60, 260], [-60, 260]], '#8a2b2b'); poly(c, [[-210, -310], [-420, -40], [-160, 140], [-20, 180]], '#6a5b4a'); poly(c, [[210, -310], [420, -40], [160, 140], [20, 180]], '#75654f');
    c.save(); c.translate(300, -60); c.rotate(-0.5); c.fillStyle = '#f7f1e4'; c.fillRect(-90, -16, 150, 32); c.fillStyle = '#6a6259'; c.fillRect(60, -16, 30, 32); c.restore(); c.restore(); focusMark(c, 1265, 500, 130, lt, 0.4); sGold(c, 'A HALF-SMOKED CIGARETTE', lt); sIll(c, lt); },
  s_pockets: (c, lt, v, d) => { // the contents of his pockets, laid on a police table
    c.fillStyle = '#6a4c34'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#644731' : '#705138'; c.fillRect(0, i * 138, W, 134); } const g = c.createRadialGradient(960, 480, 100, 960, 480, 1050); g.addColorStop(0, 'rgba(255,232,190,0.32)'); g.addColorStop(1, 'rgba(20,10,4,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const items = [['RAIL TICKET · UNUSED', 400, 340, () => { c.fillStyle = '#d9c08a'; c.fillRect(-130, -60, 260, 120); c.fillStyle = INK; c.font = '700 30px "Oswald"'; c.textAlign = 'center'; c.fillText('ADELAIDE', 0, -16); c.fillText('HENLEY BEACH', 0, 24); }], ['BUS TICKET', 960, 340, () => { c.fillStyle = '#a9c0a0'; c.fillRect(-90, -80, 180, 160); c.fillStyle = INK; c.font = '700 60px "Oswald"'; c.textAlign = 'center'; c.fillText('7d', 0, 24); }], ['COMB', 1500, 340, () => { c.fillStyle = '#c3c8cc'; c.fillRect(-140, -36, 280, 26); for (let i = 0; i < 23; i++) c.fillRect(-138 + i * 12, -12, 6, 50); }], ['CHEWING GUM', 400, 700, () => { c.fillStyle = '#e2c23a'; c.fillRect(-120, -40, 240, 80); c.fillStyle = '#b03a2a'; c.fillRect(-120, -8, 240, 16); }], ['MATCHES', 960, 700, () => { c.fillStyle = '#b5452f'; c.fillRect(-90, -50, 180, 100); c.fillStyle = '#e8d6a8'; c.fillRect(-74, -34, 148, 68); for (let i = 0; i < 5; i++) { c.fillStyle = '#d9b77a'; c.fillRect(100 + i * 16, -44, 6, 86); c.fillStyle = '#7a1f14'; c.beginPath(); c.arc(103 + i * 16, -44, 7, 0, 7); c.fill(); } }], ['CIGARETTES', 1500, 700, () => { c.fillStyle = '#4a6a4a'; c.fillRect(-100, -70, 200, 140); c.fillStyle = '#f5efe2'; for (let i = 0; i < 7; i++) c.fillRect(-88 + i * 26, -120, 18, 60); }]];
    const all = v.empty, n = v.n; items.forEach(([s, x, y, f], i) => { if (i >= n) return; const base = n === 6 && !all ? (i < 2 ? -9 : 0.15 + (i - 2) * Math.min(1.2, d / 4.6)) : 0.1 + i * 1.6; const t0 = all ? -9 : base, p = easeOut(clamp01((lt - t0) / 0.35)); if (p <= 0) return; const yy = n === 2 ? 480 : y, xx = n === 2 ? 560 + i * 780 : x, sc = n === 2 ? 1.7 : 1.05; c.save(); c.globalAlpha *= p * (all ? 0.55 : 1); c.translate(xx, yy + 60 * (1 - p)); c.rotate(((i * 13) % 7 - 3) / 60); c.scale(sc, sc); c.shadowColor = 'rgba(20,8,0,0.55)'; c.shadowBlur = 18; c.shadowOffsetY = 8; f(); c.restore(); if (!all) sLabel(c, s, xx, yy + (n === 2 ? 200 : 130), p, 30); });
    if (all) stamp(c, 'NO NAME', 960, 520, lt - 0.4, {size: 170, rot: -7}); sIll(c, lt); },
  s_exam: (c, lt, v, d) => { // the doctors' room at the hospital: measuring, writing; the table is far off and covered
    const m = v.mode; sRoom(c, {wall: '#9fb0a6', floor: '#7d7a6c', win: [240, 200, 280, 340]}); c.fillStyle = '#d9ded8'; c.fillRect(1130, 640, 560, 30); c.fillStyle = '#aab2ac'; c.fillRect(1160, 670, 18, 220); c.fillRect(1640, 670, 18, 220); c.fillStyle = '#eef0ea'; c.beginPath(); c.moveTo(1150, 640); c.quadraticCurveTo(1200, 570, 1300, 590); c.quadraticCurveTo(1450, 560, 1660, 610); c.lineTo(1670, 720); c.lineTo(1150, 720); c.fill();
    if (m === 'hands') { sWarm(c, '#b7a58a', '#3a2c1e'); c.save(); c.translate(960, 520); for (const s of [-1, 1]) { c.save(); c.translate(s * 260, 20); c.scale(s, 1); c.fillStyle = '#e2b893'; c.beginPath(); c.roundRect(-110, -60, 220, 240, 60); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-104 + i * 54, -220 + Math.abs(i - 1.4) * 22, 46, 210, 23); c.fill(); } c.save(); c.translate(-96, 70); c.rotate(-0.8); c.beginPath(); c.roundRect(-30, -150, 48, 170, 24); c.fill(); c.restore(); c.fillStyle = '#efe9dc'; c.fillRect(-100, 170, 200, 120); c.restore(); } c.restore(); sGold(c, 'NO SIGN OF MANUAL WORK', lt); sIll(c, lt); return; }
    if (m === 'height') { c.fillStyle = '#efe6d0'; c.fillRect(920, 200, 70, 690); c.fillStyle = INK; for (let i = 0; i < 24; i++) c.fillRect(920, 210 + i * 28, i % 4 ? 24 : 46, 4); c.save(); c.globalAlpha *= 0.85; actor(c, 800, 890, 600, POSES.stand(), ST_WEBB, {}); c.restore(); const y = lerp(250, 340, easeOut(clamp01(lt / 1))); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(700, y); c.lineTo(1000, y); c.stroke(); sLabel(c, '5 FT 11 IN', 1120, y + 10, clamp01((lt - 0.8) / 0.4), 40); sLabel(c, 'ABOUT 40 TO 45', 1180, y + 80, clamp01((lt - 1.3) / 0.4), 34); }
    else if (m === 'cover') { actor(c, 900, 930, 520, POSES.slump(), ST_PROF, {face: 'right'}); actor(c, 620, 930, 520, POSES.stand(), ST_COP, {}); sGold(c, 'BUYING TIME', lt); }
    else { actor(c, 860, 930, 560, {...POSES.read(), lArm: [1.0, 1.0 + 0.1 * Math.sin(lt * 8)]}, ST_PROF, {tool: 'paper'}); sPaper(c, 420, 420, 380, 260, -0.05); c.save(); c.translate(420, 420); c.rotate(-0.05); c.font = '700 28px "Courier Prime Bold"'; c.fillStyle = INK; c.textAlign = 'center'; ['"... the death could', 'not have been', 'natural."'].forEach((s, i) => c.fillText(s, 0, -50 + i * 44)); c.fillStyle = RED; c.font = '400 22px "Courier Prime"'; c.fillText('DR. JOHN DWYER', 0, 96); c.restore(); } sIll(c, lt); },
  s_news: (c, lt, v, d) => { // an Adelaide front page, December 1948 (drawn; not a real page)
    sWarm(c, '#6a5440', '#20150d'); const e = easeOut(clamp01(lt / 0.8)); c.save(); c.translate(960, 560 + 80 * (1 - e)); c.rotate(lerp(-0.16, -0.025, e)); c.scale(lerp(0.7, 1, e), lerp(0.7, 1, e)); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 40; c.fillStyle = '#ece2ca'; c.fillRect(-620, -440, 1240, 1000); c.shadowColor = 'transparent'; c.fillStyle = INK; c.textAlign = 'center'; c.font = '700 44px "Cinzel"'; c.fillText('ADELAIDE · DECEMBER 1948', 0, -376); c.fillRect(-580, -350, 1160, 5); c.font = '700 130px "Oswald"'; c.fillText(v.head, 0, -205); c.font = '400 42px "EB Garamond"'; c.fillText(v.sub, 0, -145); c.fillRect(-580, -118, 1160, 3);
    c.fillStyle = '#b9ac92'; c.fillRect(-180, -90, 360, 420); headShape(c, 0, 80, 1.25, {hair: '#4a3a2c', skin: '#8d8069', eyes: 'closed'}); c.fillStyle = '#6a5e4c'; c.beginPath(); c.moveTo(-150, 330); c.quadraticCurveTo(-130, 210, 0, 205); c.quadraticCurveTo(130, 210, 150, 330); c.fill(); sLines(c, -570, -70, 340, 18, 24); sLines(c, 220, -70, 340, 18, 24); c.restore(); sIll(c, lt); },
  s_viewers: (c, lt, v, d) => { // people queue to see him, and come out shaking their heads
    sRoom(c, {wall: '#a89c80', floor: '#5f4c38'}); c.fillStyle = '#4c5e52'; c.fillRect(1440, 290, 250, 590); c.fillStyle = '#d9c9a0'; c.fillRect(1475, 350, 180, 60); mono(c, 'ENQUIRIES', 1565, 390, 28, INK, 1, 'center', true); const Q = [ST_WIFE, ST_LYON, ST_DOR, ST_HAIR, ST_MUM]; const P = [POSES.slump, POSES.stand, POSES.lookBack, POSES.shrug, POSES.walk];
    Q.forEach((st, i) => { const x = v.shake ? 1320 - i * 250 - lt * 26 : 320 + i * 225 + lt * 22; const pose = v.shake ? (i === 1 ? POSES.shrug() : i === 3 ? POSES.headInHands() : POSES.walk(lt * 4 + i)) : P[i](lt * 3); const f = v.shake ? 'left' : 'right'; const sit = v.shake && i === 3; if (sit) seat(c, x, 930, 470, f); (i % 2 ? actor : sWoman)(c, x, 930, 470, pose, st, {face: f, noSkirt: true}); }); actor(c, 1760, 930, 490, POSES.stand(), ST_COP, {face: 'left'}); sGold(c, v.shake ? 'NOT HIM' : 'HUSBANDS. BROTHERS. SONS.', lt); sIll(c, lt); },
  s_cloak: (c, lt, v, d) => { // the station cloakroom: a man hands over a case; it waits on the shelf
    sRoom(c, {wall: '#86694c', floor: '#4a3524'}); c.fillStyle = '#5d4329'; for (let r = 0; r < 3; r++) c.fillRect(780, 330 + r * 190, 1040, 18); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { if (r === 1 && i === 2) continue; if ((i * 5 + r * 3) % 4 === 0) continue; const x = 800 + i * 170, hh = 90 + ((i * 31 + r * 17) % 50); c.fillStyle = ['#4f5f68', '#7a3f2c', '#6b6338', '#8a6b48'][(i + r) % 4]; c.beginPath(); c.roundRect(x, 330 + r * 190 - hh, 130, hh, 10); c.fill(); c.strokeStyle = 'rgba(20,10,0,0.5)'; c.lineWidth = 6; c.beginPath(); c.arc(x + 65, 330 + r * 190 - hh, 18, Math.PI, 0); c.stroke(); }
    if (v.mode === 'shelf') { const g = c.createRadialGradient(1210, 460, 20, 1210, 460, 330); g.addColorStop(0, 'rgba(255,224,150,0.5)'); g.addColorStop(1, 'rgba(255,224,150,0)'); c.fillStyle = g; c.fillRect(800, 100, 800, 760); sCase(c, 1208, 466, 0.26); actor(c, 900, 930, 500, lt < 1.2 ? POSES.lookBack() : POSES.reach(1), {...ST_COP, shirt: '#3f4a3a', pants: '#333333', cap: '#3a3f30'}, {}); sGold(c, 'JANUARY 14, 1949', lt); }
    else { c.fillStyle = '#6f4c2e'; c.fillRect(860, 690, 900, 40); c.fillStyle = '#5b3d24'; c.fillRect(880, 730, 860, 200); actor(c, 1300, 900, 470, POSES.reach(0.7), {...ST_COP, shirt: '#3f4a3a', pants: '#333333', cap: '#3a3f30'}, {face: 'left'}); c.fillStyle = '#6f4c2e'; c.fillRect(860, 690, 900, 40); c.fillStyle = '#5b3d24'; c.fillRect(880, 730, 860, 200); const p = clamp01(lt / 1.6), x = lerp(180, 700, easeOut(p)); const r = actor(c, x, 930, 500, p < 1 ? POSES.walk(lt * 5) : POSES.reach(0.9), ST_WEBB, {}); if (p < 1) sCase(c, r.hand[0], r.hand[1] + 60, 0.28); else sCase(c, lerp(800, 1010, easeOut(clamp01((lt - 1.6) / 0.6))), 630, 0.28); sGold(c, 'NOVEMBER 30, 1948 · ABOUT 11 AM', lt); } sIll(c, lt); },
  s_case: (c, lt, v, d) => { // the open suitcase on a table; contents, tools, or the Keane name tags
    c.fillStyle = '#54402f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(960, 420, 60, 960, 480, 1000); g.addColorStop(0, 'rgba(255,228,180,0.35)'); g.addColorStop(1, 'rgba(15,8,3,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const m = v.mode;
    if (m === 'names') { const T = [['T. KEANE', 'ON A TIE', '#7a2f3a'], ['KEANE', 'ON A LAUNDRY BAG', '#d8cfb8'], ['KEAN', 'ON A SINGLET', '#efe9dc']]; T.forEach(([s, w, col], i) => { const p = easeOut(clamp01((lt - 0.1 - i * 0.35) / 0.4)); if (p <= 0) return; const x = 400 + i * 560; c.save(); c.globalAlpha *= p; c.translate(x, 500 + 50 * (1 - p)); c.rotate((i - 1) * 0.05); c.fillStyle = col; if (i === 0) poly(c, [[-70, -300], [70, -300], [130, 240], [0, 330], [-130, 240]], col); else if (i === 1) { c.beginPath(); c.roundRect(-210, -260, 420, 560, 50); c.fill(); c.strokeStyle = '#8a7a5a'; c.lineWidth = 12; c.beginPath(); c.moveTo(-150, -190); c.quadraticCurveTo(0, -140, 150, -190); c.stroke(); } else poly(c, [[-190, -260], [-100, -260], [-70, -130], [70, -130], [100, -260], [190, -260], [210, 300], [-210, 300]], col); c.fillStyle = '#fbf5e6'; c.fillRect(-120, -20, 240, 84); c.strokeStyle = '#a3402c'; c.setLineDash([8, 6]); c.lineWidth = 3; c.strokeRect(-112, -12, 224, 68); c.setLineDash([]); c.fillStyle = '#8a2a1e'; c.font = '700 48px "EB Garamond"'; c.textAlign = 'center'; c.fillText(s, 0, 38); c.restore(); sLabel(c, w, x, 880, p, 30); }); if (v.dim) { c.fillStyle = 'rgba(10,6,3,0.45)'; c.fillRect(0, 0, W, H); } sIll(c, lt); return; }
    sCase(c, 960, 800, 1.5, easeOut(clamp01((lt + 0.2) / 0.6))); const I = m === 'tools' ? [['TABLE KNIFE, CUT DOWN', 480, 420, () => { c.fillStyle = '#d5dadd'; poly(c, [[-150, -22], [20, -22], [20, 22], [-110, 22]], '#d5dadd'); c.fillStyle = '#efe4c4'; c.beginPath(); c.roundRect(20, -24, 150, 48, 16); c.fill(); }], ['SCISSORS', 960, 420, () => { c.strokeStyle = '#cfd5d8'; c.lineWidth = 16; c.beginPath(); c.moveTo(-140, -60); c.lineTo(70, 40); c.moveTo(-140, 60); c.lineTo(70, -40); c.stroke(); c.lineWidth = 12; c.strokeStyle = '#30302f'; c.beginPath(); c.arc(106, 58, 34, 0, 7); c.moveTo(140, -58); c.arc(106, -58, 34, 0, 7); c.stroke(); }], ['STENCILLING BRUSH', 1440, 420, () => { c.fillStyle = '#a9713c'; c.beginPath(); c.roundRect(-30, -24, 200, 48, 20); c.fill(); c.fillStyle = '#b9bec2'; c.fillRect(-80, -32, 56, 64); c.fillStyle = '#2c231a'; c.fillRect(-150, -36, 72, 72); }]] : [['PYJAMAS', 480, 410, () => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#8fb0c4' : '#dfe8ea'; c.fillRect(-120 + i * 40, -80, 40, 160); } }], ['SLIPPERS', 830, 410, () => { for (const k of [-1, 1]) { c.fillStyle = '#a2332c'; c.beginPath(); c.ellipse(k * 52, 0, 42, 92, 0, 0, 7); c.fill(); c.fillStyle = '#4a1512'; c.beginPath(); c.ellipse(k * 52, 30, 26, 46, 0, 0, 7); c.fill(); } }], ['DRESSING GOWN', 1170, 410, () => { poly(c, [[-130, -90], [130, -90], [150, 100], [-150, 100]], '#8e2f2f'); c.strokeStyle = 'rgba(240,220,180,0.6)'; c.lineWidth = 5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 50, -90); c.lineTo(i * 54, 100); c.moveTo(-138, i * 36); c.lineTo(138, i * 36); c.stroke(); } }], ['SHAVING KIT', 1500, 410, () => { c.fillStyle = '#e8e0cc'; c.fillRect(-70, -70, 60, 140); c.fillStyle = '#c9a44a'; c.fillRect(-80, -84, 80, 18); c.fillStyle = '#7a4a2a'; c.fillRect(40, 10, 34, 80); c.fillStyle = '#efe6d2'; c.beginPath(); c.ellipse(57, -26, 32, 50, 0, 0, 7); c.fill(); }]];
    I.forEach(([s, x, y, f], i) => { const t0 = 0.5 + i * Math.min(1.1, (d - 1) / I.length), p = easeOut(clamp01((lt - t0) / 0.5)); if (p <= 0) return; c.save(); c.globalAlpha *= p; c.translate(lerp(960, x, p), lerp(800, y, p)); c.rotate(((i * 11) % 5 - 2) / 40); c.scale(1.15, 1.15); c.shadowColor = 'rgba(10,5,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 8; f(); c.restore(); sLabel(c, s, x, y - 150, p, 28); }); sIll(c, lt); },
  s_sew: (c, lt, v, d) => { // the mended trouser pocket: orange stitches appear one by one
    c.fillStyle = '#6b5139'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,26,14,0.16)'; c.lineWidth = 4; for (let i = -H; i < W; i += 18) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); } poly(c, [[560, 260], [1360, 260], [1330, 860], [590, 860]], '#5c452f'); c.fillStyle = '#4a3726'; c.fillRect(540, 230, 840, 44); const n = sBusy(lt, 18, Math.max(1.4, d - 0.8)); c.lineCap = 'round'; c.strokeStyle = '#e88a34'; c.lineWidth = 12; for (let i = 0; i < n; i++) { const x = 630 + i * 38, y = 420 + Math.sin(i * 0.5) * 26; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 18, y + 22); c.stroke(); } const x = 630 + n * 38, y = 420 + Math.sin(n * 0.5) * 26; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x + 60, y - 120, x + 120, y - 60); c.stroke(); c.strokeStyle = '#dfe4e8'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 10, y + 46); c.lineTo(x + 130, y - 70); c.stroke(); const g = c.createRadialGradient(960, 480, 80, 960, 500, 1000); g.addColorStop(0, 'rgba(255,232,190,0.22)'); g.addColorStop(1, 'rgba(10,5,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); sGold(c, 'THE SAME ORANGE THREAD', lt); sIll(c, lt); },
  s_search2: (c, lt, v, d) => { // a detective at a desk of telephone directories, ringing one Keane after another
    sRoom(c, {wall: '#8c7a5c', floor: '#4d3b2a', win: [1430, 200, 290, 340], day: '#b9c6cc'}); sTable(c, 420, 700, 980, '#6c4c30', 200); for (let i = 0; i < 6; i++) { c.fillStyle = ['#b4793c', '#8c3f30', '#5f6f52'][i % 3]; c.fillRect(1080 + (i % 2) * 10, 664 - i * 36, 250, 34); } seat(c, 700, 930, 500); actor(c, 700, 930, 500, {...POSES.sitWork(0.4), rArm: POSES.phone().rArm}, ST_DET, {}); sPaper(c, 960, 650, 220, 80, -0.03); const N = ['J. KEANE · NO', 'P. KEANE · NO', 'W. KEANE · NO', 'T. KEANE · ?']; N.forEach((s, i) => sLabel(c, s, 330, 260 + i * 74, clamp01((lt - 0.4 - i * Math.min(0.7, d / 6)) / 0.3), 34, i === 3 ? GOLD : '#fff3d8')); radioWaves(c, 640, 420, lt, GOLD, 3, Math.PI); sIll(c, lt); },
  s_file: (c, lt, v, d) => { // the case file: closed as a false trail, blacked out, gathering dust
    const m = v.mode; sWarm(c, '#5d4a38', '#150e08'); c.fillStyle = '#4a3524'; c.fillRect(0, 780, W, 300); c.save(); c.translate(960, 530); c.rotate(-0.03); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 30; c.fillStyle = '#c69f62'; c.fillRect(-480, -300, 960, 620); c.fillRect(-480, -350, 300, 60); c.shadowColor = 'transparent';
    if (m === 'black') { c.fillStyle = '#f3ebd8'; c.fillRect(-430, -260, 860, 540); c.fillStyle = INK; c.font = '700 40px "Courier Prime Bold"'; c.textAlign = 'left'; ['WITNESS STATEMENT', 'NAME:', 'ADDRESS:', 'TELEPHONE:', 'KNEW THE DECEASED:  NO'].forEach((s, i) => c.fillText(s, -380, -180 + i * 92)); for (let i = 0; i < 3; i++) { const p = easeInOut(clamp01((lt - 0.5 - i * 0.5) / 0.5)); c.fillStyle = '#16120e'; c.fillRect(-120, -124 + i * 92, 480 * p, 50); } }
    else { c.fillStyle = '#f3ebd8'; c.fillRect(-250, -190, 500, 150); c.fillStyle = INK; c.font = '700 44px "Courier Prime Bold"'; c.textAlign = 'center'; c.fillText(m === 'dust' ? 'UNKNOWN MAN' : 'T. KEANE', 0, -120); c.font = '400 32px "Courier Prime"'; c.fillText(m === 'dust' ? 'SOMERTON · 1948' : 'LINE OF ENQUIRY', 0, -70); } c.restore();
    if (m === 'close') stamp(c, 'FALSE TRAIL?', 960, 650, lt - 1.1, {size: 110, rot: -8}); if (m === 'dust') { c.fillStyle = `rgba(206,196,176,${0.42 * clamp01(lt / d)})`; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { const q = (lt * 0.08 + i * 0.137) % 1; c.fillStyle = 'rgba(255,244,220,0.5)'; c.beginPath(); c.arc((i * 331) % W + Math.sin(lt + i) * 30, q * H, 2 + (i % 3), 0, 7); c.fill(); } } if (m === 'black') sGold(c, 'SHE ASKED TO STAY ANONYMOUS', lt, 110); sIll(c, lt); },
  s_prof: (c, lt, v, d) => { // Professor Cleland alone with the clothes on a rail
    sRoom(c, {wall: '#97876c', floor: '#57432f', win: [230, 190, 320, 380], day: '#d9e2dc'}); c.fillStyle = '#4a3a2a'; c.fillRect(1020, 260, 660, 12); c.fillRect(1030, 260, 12, 630); c.fillRect(1660, 260, 12, 630); for (const [x, col, w, h2] of [[1140, '#7d6d5b', 200, 330], [1350, '#efe9dc', 180, 300], [1550, '#6b5139', 130, 470]]) { const s = Math.sin(lt * 1.2 + x) * 0.015; c.save(); c.translate(x, 272); c.rotate(s); c.strokeStyle = '#999'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.stroke(); poly(c, [[-w * 0.3, 26], [w * 0.3, 26], [w / 2, h2], [-w / 2, h2]], col); c.restore(); } const x = lerp(640, 900, easeOut(clamp01(lt / 1.8))); actor(c, x, 930, 540, lt < 1.8 ? POSES.walk(lt * 4) : {...POSES.peek(), rArm: [1.5, 0.1]}, ST_PROF, {}); sGold(c, 'PROFESSOR JOHN CLELAND', lt); sIll(c, lt); },
  s_reporter: (c, lt, v, d) => { // a police reporter at his typewriter recognises the words
    sRoom(c, {wall: '#7f7258', floor: '#46382a', dark: 0.12}); lamp(c, 1060, 330, lt, 520, 0.4); sTable(c, 660, 700, 900, '#5f452d', 200); c.fillStyle = '#2b2d2f'; c.beginPath(); c.roundRect(960, 600, 260, 104, 18); c.fill(); c.fillStyle = '#f3ebd8'; c.fillRect(1010, 500 - 10 * Math.floor(lt * 3 % 4), 160, 110); seat(c, 720, 930, 500); const r = actor(c, 720, 930, 500, lt < 1.5 ? POSES.type(lt) : {...POSES.type(0), rArm: [2.5, 0.2]}, ST_HAIR, {}); if (lt > 1.5) bubble(c, '"I know those words."', r.head[0] - 20, r.head[1] - 190, lt, 1.5); for (let i = 0; i < 5; i++) sPaper(c, 1360 + i * 8, 680 - i * 9, 220, 12, 0.02 * i); sGold(c, 'A REPORTER, AND A GOOD MEMORY', lt); sIll(c, lt); },
  s_poem: (c, lt, v, d) => { // Persian garden: wine, bread, an evening that ends (what the poems are about)
    const p = clamp01(lt / d); sSky(c, p < 0.5 ? '#3a4a78' : '#2f3c66', '#f0a868', 760); const sy = lerp(420, 660, p), g = c.createRadialGradient(1280, sy, 10, 1280, sy, 480); g.addColorStop(0, 'rgba(255,226,160,0.95)'); g.addColorStop(0.15, 'rgba(255,200,120,0.6)'); g.addColorStop(1, 'rgba(255,180,100,0)'); c.fillStyle = g; c.fillRect(700, 0, 1200, 900); c.fillStyle = '#4a5a44'; c.fillRect(0, 740, W, 340); for (let i = 0; i < 5; i++) { c.fillStyle = '#2d3a30'; c.beginPath(); c.ellipse(1080 + i * 190, 600, 40, 190, 0, 0, 7); c.fill(); }
    c.fillStyle = '#5a3a24'; c.fillRect(300, 420, 46, 420); for (let i = 0; i < 9; i++) { c.fillStyle = ['#7a8a4a', '#8c9a54', '#66783e'][i % 3]; c.beginPath(); c.arc(320 + Math.cos(i * 0.9) * 170, 350 + Math.sin(i * 0.9) * 90 + Math.sin(lt + i) * 5, 90, 0, 7); c.fill(); } for (let i = 0; i < 12; i++) { const q = (lt * 0.16 + i / 12) % 1; c.fillStyle = `rgba(240,170,150,${0.9 * (1 - q)})`; c.beginPath(); c.ellipse(320 + Math.sin(i * 2 + lt) * 160 + q * 200, 400 + q * 440, 9, 5, lt + i, 0, 7); c.fill(); }
    c.fillStyle = '#8e2f3a'; c.beginPath(); c.ellipse(800, 880, 330, 46, 0, 0, 7); c.fill(); c.fillStyle = '#b5713c'; c.beginPath(); c.roundRect(890, 760, 70, 110, 26); c.fill(); c.fillRect(912, 730, 26, 40); c.fillStyle = '#d9b070'; c.beginPath(); c.ellipse(1040, 862, 70, 26, 0, 0, 7); c.fill(); actor(c, 690, 900, 420, {...POSES.read(), drop: 0.45, lLeg: [1.5, -0.5], rLeg: [1.3, -1.4]}, {skin: '#b98358', hair: '#e6e0d4', shirt: '#2f6a70', pants: '#2a5c62', shoe: '#7a4a2a'}, {tool: 'paper'}); sIll(c, lt); },
  s_grave: (c, lt, v, d) => { // West Terrace: the small service in 1949, and the police tent in 2021
    sSky(c, v.mode === 'dig' ? '#8fb4cf' : '#8f9cab', v.mode === 'dig' ? '#dfe8e4' : '#cfc7b6', 620); c.fillStyle = '#7f8660'; c.fillRect(0, 610, W, 470); for (let i = 0; i < 12; i++) { const x = 60 + i * 168, h2 = 70 + (i % 3) * 26; c.fillStyle = i % 2 ? '#c9c2b2' : '#b5ad9b'; c.beginPath(); c.roundRect(x, 620 - h2, 60, h2 + 14, [26, 26, 0, 0]); c.fill(); } for (let i = 0; i < 4; i++) { c.fillStyle = '#46553c'; c.beginPath(); c.ellipse(200 + i * 520, 520, 54, 170, 0, 0, 7); c.fill(); }
    if (v.mode === 'dig') { c.fillStyle = '#e9eef0'; poly(c, [[620, 420], [960, 300], [1300, 420], [1300, 860], [620, 860]], '#e9eef0'); c.fillStyle = '#c2ccd0'; c.fillRect(880, 520, 160, 340); actor(c, 780, 930, 440, POSES.dig(lt * 3), {...ST_TECH, shirt: '#3f6fa0', pants: '#3a6694'}, {}); actor(c, 1180, 930, 440, POSES.kneelWork(lt * 3), {...ST_TECH, shirt: '#3f6fa0', pants: '#3a6694'}, {face: 'left'}); actor(c, 1520, 930, 460, POSES.stand(), {...ST_COP, shirt: '#b9c9d9'}, {face: 'left'}); c.fillStyle = '#e7c84a'; c.fillRect(0, 800, 600, 26); c.fillRect(1320, 800, 600, 26); sGold(c, 'WEST TERRACE CEMETERY · MAY 2021', lt); }
    else { c.fillStyle = '#5a4432'; c.beginPath(); c.ellipse(960, 900, 250, 46, 0, 0, 7); c.fill(); c.fillStyle = '#7a5a3c'; c.beginPath(); c.roundRect(770, 800, 380, 84, 12); c.fill(); c.fillStyle = '#f0ead8'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(900 + i * 30, 796 - (i % 2) * 10, 15, 0, 7); c.fill(); } actor(c, 620, 930, 460, POSES.read(), ST_SAL, {tool: 'paper'}); for (const [x, st, q] of [[1270, ST_DET, POSES.slump()], [1400, ST_BEAU, POSES.stand()], [1530, ST_LYON, POSES.slump()]]) actor(c, x, 930, 450, q, {...st, hat: null}, {face: 'left'}); for (let i = 0; i < 60; i++) { const q = (lt * 1.4 + i * 0.137) % 1; c.strokeStyle = 'rgba(220,230,238,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo((i * 331) % W, q * H); c.lineTo((i * 331) % W - 6, q * H + 34); c.stroke(); } sGold(c, 'NO FAMILY CAME', lt); } sIll(c, lt); },
  s_fit: (c, lt, v, d) => { // the scrap slides into the torn corner and matches
    sWarm(c, '#7a6248', '#20150c'); c.save(); c.translate(960, 560); c.fillStyle = '#efe3c8'; poly(c, [[-560, -420], [560, -420], [560, 60], [470, 80], [400, 50], [300, 90], [180, 70], [110, 100], [110, 420], [-560, 420]], '#efe3c8'); sLines(c, -480, -330, 760, 9, 46); const p = easeInOut(clamp01((lt - 0.05) / 0.75)); c.translate(lerp(520, 330, p), lerp(330, 190, p)); c.rotate(lerp(0.4, 0, p)); poly(c, [[-210, -80], [-150, -100], [-30, -78], [70, -118], [140, -86], [226, -106], [226, 120], [-214, 120]], '#e9dcbe'); c.fillStyle = INK; c.font = '700 48px "EB Garamond"'; c.textAlign = 'center'; c.fillText('Tamám Shud', 0, 26); c.restore(); stamp(c, 'MATCH', 560, 720, lt - 0.85, {size: 130, rot: -8}); sIll(c, lt); },
  s_uv: (c, lt, v, d) => { // a detective sweeps an ultraviolet lamp over the back cover
    c.fillStyle = '#100c1c'; c.fillRect(0, 0, W, H); c.save(); c.translate(1080, 520); c.rotate(0.03); c.fillStyle = '#2c1c24'; c.fillRect(-420, -330, 840, 660); c.restore(); const x = 820 + (Math.sin(lt * 1.1 - 1.2) * 0.5 + 0.5) * 520, g = c.createRadialGradient(x, 520, 20, x, 520, 420); g.addColorStop(0, 'rgba(150,110,255,0.55)'); g.addColorStop(1, 'rgba(90,60,220,0)'); c.fillStyle = g; c.fillRect(300, 0, 1600, H); ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'].forEach((s, i) => { for (let k = 0; k < s.length; k++) { const lx = 790 + k * 46, a = Math.max(0, 1 - Math.abs(lx - x) / 300); c.save(); c.globalAlpha *= a; c.font = '700 54px "Courier Prime Bold"'; c.fillStyle = '#e6dcff'; c.fillText(s[k], lx, 330 + i * 92); c.restore(); } }); const r = actor(c, 420, 960, 560, POSES.reach(1), ST_DET, {}); c.strokeStyle = '#5a5470'; c.lineWidth = 26; c.beginPath(); c.moveTo(r.hand[0], r.hand[1]); c.lineTo(x - 60, 190); c.stroke(); c.fillStyle = '#cdb8ff'; c.beginPath(); c.roundRect(x - 100, 160, 200, 40, 16); c.fill(); sIll(c, lt); },
  s_navy: (c, lt, v, d) => { // codebreakers at their desks: 1949, then 1978
    sRoom(c, v.old ? {wall: '#8d8a6e', floor: '#4a463c'} : {wall: '#6f7c84', floor: '#3f3c3a'}); c.fillStyle = '#24312c'; c.fillRect(560, 170, 800, 330); ['WRGOABABD', 'WTBIMPANETP', 'ITTMTSAMSTGAB'].forEach((s, i) => mono(c, s, 960, 255 + i * 84, 58, 'rgba(240,240,228,0.85)', 1, 'center', true)); const q = clamp01((lt - 1) / 0.6); c.strokeStyle = 'rgba(240,120,100,0.9)'; c.lineWidth = 10; c.beginPath(); c.moveTo(620, 200); c.lineTo(620 + 680 * q, 200 + 270 * q); c.stroke(); const un = v.old ? {...ST_STUA, shirt: '#d8c08a', pants: '#6a4a34'} : {...ST_COP, shirt: '#e9ecec', pants: '#2a3350', cap: '#f2f2ee'}; for (let i = 0; i < 3; i++) { const x = 400 + i * 520; sTable(c, x - 30, 730, 330, '#5f4934', 170); seat(c, x, 930, 440); actor(c, x, 930, 440, i === 1 ? POSES.headInHands() : i ? POSES.argue(lt) && {...POSES.sitWork(lt), rArm: [2.4, 0.4]} : POSES.type(lt), un, {}); sPaper(c, x + 130, 716, 130, 16, 0.03); } sGold(c, v.old ? 'TOO FEW LETTERS TO SOLVE' : 'NAVAL INTELLIGENCE · 1949', lt); sIll(c, lt); },
  s_board: (c, lt, v, d) => { // the incident board: first Boxall, later every theory at once
    c.fillStyle = '#8a6a46'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = i % 2 ? 'rgba(60,36,14,0.16)' : 'rgba(255,230,180,0.1)'; c.fillRect((i * 733) % W, (i * 419) % H, 9, 6); } const card = (x, y, w, h, rot, fn, p = 1) => { if (p <= 0) return; c.save(); c.globalAlpha *= p; c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(30,15,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 7; c.fillStyle = '#f1e8d4'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent'; fn(); c.fillStyle = RED; c.beginPath(); c.arc(0, -h / 2 + 14, 11, 0, 7); c.fill(); c.restore(); }; const tx = (s, y, sz = 40, col = INK) => { c.font = `700 ${sz}px "Oswald"`; c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, 0, y); };
    if (v.mode === 'boxall') { const p = easeOut(clamp01(lt / 0.5)), q = easeOut(clamp01((lt - 0.9) / 0.7)); card(560, 480, 420, 560, -0.03, () => { headShape(c, 0, -40, 1.5, {hair: '#5a4330', skin: '#c9b496', eyes: 'closed'}); tx('UNKNOWN MAN', 220, 48); }, p); card(1360, 480, 420, 560, 0.03, () => { headShape(c, 0, -40, 1.5, {hair: '#3a2a1c', skin: '#c9a184', eyes: 'open'}); c.fillStyle = '#6f6642'; c.beginPath(); c.roundRect(-120, -190, 240, 70, 20); c.fill(); tx('LT. ALF BOXALL', 220, 48); }, p); c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.moveTo(560, 220); c.lineTo(560 + 800 * q, 220); c.stroke(); big(c, '= ?', 960, 540, 150, RED, q, 4); }
    else { const T = [['A SPY', 360, 330], ['A CODE', 840, 250], ['POISON', 1400, 310], ['A LOVER', 420, 700], ['MURDER', 1480, 710], ['A SAILOR', 960, 790]]; c.strokeStyle = 'rgba(190,40,30,0.85)'; c.lineWidth = 5; T.forEach(([, x, y], i) => { const p = easeOut(clamp01((lt - 0.2 - i * 0.28) / 0.4)); c.beginPath(); c.moveTo(960, 520); c.lineTo(lerp(960, x, p), lerp(520, y, p)); c.stroke(); }); T.forEach(([s, x, y], i) => card(x, y, 320, 150, ((i * 7) % 5 - 2) / 40, () => tx(s, 30, 62, i % 2 ? '#8a2a1e' : INK), easeOut(clamp01((lt - 0.4 - i * 0.28) / 0.3)))); card(960, 510, 280, 300, 0.01, () => { c.save(); c.translate(0, 10); headShape(c, 0, -30, 1, {hair: '#5a4330', skin: '#c9b496'}); c.restore(); tx('WHO?', 124, 44, RED); }); } sIll(c, lt); },
  s_boxall: (c, lt, v, d) => { // Sydney: Alf Boxall opens his own front door, then his own copy of the book
    if (v.mode === 'page') { sWarm(c, '#7a5f44', '#20140c'); c.save(); c.translate(960, 540); c.fillStyle = '#efe3c8'; c.fillRect(-620, -380, 600, 760); c.fillRect(20, -380, 600, 760); c.fillStyle = 'rgba(60,30,10,0.3)'; c.fillRect(-20, -380, 40, 760); sLines(c, -560, -300, 460, 13, 48); sLines(c, 80, -300, 460, 8, 48); c.fillStyle = INK; c.font = '700 60px "EB Garamond"'; c.textAlign = 'center'; c.fillText('Tamám Shud', 320, 240); const p = easeOut(clamp01((lt - 0.4) / 0.6)); c.strokeStyle = '#4f8a5a'; c.lineWidth = 10; c.beginPath(); c.ellipse(320, 222, 220, 70, 0, -1.9, -1.9 + 6.5 * p); c.stroke(); c.restore(); sGold(c, 'THE LAST PAGE WAS STILL THERE', lt, 110); sIll(c, lt); return; }
    sSky(c, '#93b9d4', '#e8dfc4', H); c.fillStyle = '#b4583e'; c.fillRect(420, 190, 1080, 720); c.strokeStyle = 'rgba(80,30,15,0.25)'; c.lineWidth = 3; for (let y = 190; y < 910; y += 34) { c.beginPath(); c.moveTo(420, y); c.lineTo(1500, y); c.stroke(); } c.fillStyle = '#e9dfc9'; c.fillRect(1000, 400, 270, 510); const o = easeOut(clamp01(lt / 0.7)); c.fillStyle = '#2a1c14'; c.fillRect(1016, 416, 238, 494); c.fillStyle = '#3f6a5a'; c.fillRect(1016, 416, 238 * (1 - o * 0.85), 494); c.fillStyle = '#cfe0e6'; c.fillRect(540, 400, 280, 260); c.fillStyle = '#7f8a5a'; c.fillRect(0, 900, W, 180); if (o > 0.5) { const r = actor(c, 1140, 920, 470, POSES.wave(lt), {...ST_ARMY, cap: null, shirt: '#e4dcc8', pants: '#5a5f6a'}, {face: 'left'}); bubble(c, '"I\'m Alf Boxall."', r.head[0] + 20, r.head[1] - 110, lt, 0.8); } actor(c, 660, 930, 490, lt < 1.6 ? POSES.stand() : POSES.lookBack(), ST_DET, {}); sGold(c, 'SYDNEY · 1949', lt); sIll(c, lt); },
  s_tv: (c, lt, v, d) => { // a living room, 2013: the daughter speaks on television (no likeness)
    sRoom(c, {wall: '#6f6a74', floor: '#4a3f3a', dark: 0.2}); c.fillStyle = '#17181b'; c.beginPath(); c.roundRect(620, 190, 900, 530, 16); c.fill(); const g = c.createLinearGradient(640, 210, 1500, 700); g.addColorStop(0, '#5d86a3'); g.addColorStop(1, '#2f4a63'); c.fillStyle = g; c.fillRect(642, 212, 856, 486); c.save(); c.beginPath(); c.rect(642, 212, 856, 486); c.clip(); seat(c, 900, 760, 470); sWoman(c, 900, 760, 470, {...POSES.sitWork(lt), lArm: [0.9, 0.9 + 0.2 * Math.sin(lt * 3)]}, {...ST_MUM, shirt: '#8a4a5a'}, {noSkirt: true}); seat(c, 1260, 760, 470, 'left'); actor(c, 1260, 760, 470, POSES.sitWork(0), ST_ABB, {face: 'left'}); c.restore(); bubble(c, '"My mother knew him."', 1060, 290, lt, 0.7); const fl = 0.10 + 0.03 * Math.sin(lt * 11); c.fillStyle = `rgba(150,190,230,${fl})`; c.fillRect(0, 0, W, H); c.fillStyle = '#2f2a30'; c.beginPath(); c.roundRect(560, 880, 1020, 300, 60); c.fill(); for (const x of [840, 1080, 1300]) { c.fillStyle = '#1f1a1e'; c.beginPath(); c.arc(x, 850, 58, 0, 7); c.fill(); } sGold(c, 'WHAT SHE BELIEVED (PARAPHRASED)', lt, 120); sIll(c, lt); },
  s_bin: (c, lt, v, d) => { // the police storeroom, 1980s: the suitcase goes out with the rubbish
    sRoom(c, {wall: '#8b8d84', floor: '#5a5a54'}); for (let r = 0; r < 3; r++) { c.fillStyle = '#676a66'; c.fillRect(1120, 310 + r * 190, 700, 14); for (let i = 0; i < 5; i++) { c.fillStyle = ['#b08a58', '#c19a66', '#a67f4e'][(i + r) % 3]; c.fillRect(1140 + i * 134, 310 + r * 190 - 110, 118, 110); c.fillStyle = '#efe6d0'; c.fillRect(1160 + i * 134, 310 + r * 190 - 76, 76, 34); } } const p = easeInOut(clamp01((lt - 0.4) / Math.max(1, d - 1))), x = lerp(1060, 640, p); const r = actor(c, x, 930, 500, p < 1 ? POSES.carry() : POSES.stand(), {...ST_COP, shirt: '#a9bccb', pants: '#2f3a4a'}, {face: 'left'}); const fall = easeIn(clamp01((lt - d * 0.72) / 0.4)); sCase(c, lerp(x - 90, 430, fall), lerp(680, 830, fall), 0.36); c.fillStyle = '#3f5a4a'; c.beginPath(); c.roundRect(270, 720, 320, 210, 12); c.fill(); c.fillStyle = '#2f4638'; c.fillRect(260, 710, 340, 24); sGold(c, '"NO LONGER REQUIRED"', lt); sIll(c, lt); },
  s_abbott: (c, lt, v, d) => { // Derek Abbott's office at the university: reading, nights, students, the photograph
    const m = v.mode, nt = m === 'night'; sRoom(c, {wall: '#8fa0a6', floor: '#5f5348', win: [220, 190, 340, 380], day: nt ? '#1a2342' : '#cfe3ea', dark: nt ? 0.34 : 0}); c.fillStyle = '#5b4632'; c.fillRect(1380, 160, 440, 730); for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) { c.fillStyle = ['#a5553f', '#4f6f86', '#c29a4a', '#61744f', '#7a5a78'][(i * 3 + r) % 5]; const hh = 84 + ((i * 29 + r * 13) % 30); c.fillRect(1396 + i * 34, 296 + r * 140 - hh, 28, hh); }
    if (nt) lamp(c, 1130, 420, lt, 460, 0.5); if (m === 'students') { c.fillStyle = '#f4f6f4'; c.fillRect(640, 170, 660, 400); ['WRGOABABD', 'WTBIMPANETP', 'MLIABOAIAQC'].forEach((s, i) => mono(c, s, 970, 250 + i * 66, 48, '#2b3a55', 1, 'center', true)); for (let i = 0; i < 14; i++) { const hh = [60, 44, 30, 18, 38, 12, 52, 22, 40, 26, 16, 34, 48, 20][i] * clamp01((lt - 0.4 - i * 0.07) / 0.4); c.fillStyle = '#c8553d'; c.fillRect(690 + i * 42, 548 - hh, 28, hh); } const r = actor(c, 1240, 930, 510, POSES.point(), ST_ABB, {face: 'left'}); sGlasses(c, r, 510, -1); actor(c, 520, 930, 470, POSES.read(), ST_STUA, {tool: 'paper'}); sWoman(c, 760, 930, 460, POSES.argue(lt), ST_STUB, {noSkirt: true}); sGold(c, 'COUNTING THE LETTERS', lt); sIll(c, lt); return; }
    sTable(c, 760, 710, 560, '#7a5c3e', 190); c.fillStyle = '#2b2e33'; if (m !== 'photo') { c.fillRect(1010, 560, 190, 120); c.fillStyle = '#9fc6dc'; c.fillRect(1020, 570, 170, 100); c.fillStyle = '#2b2e33'; c.fillRect(1090, 680, 30, 30); }
    if (m === 'photo') { sPaper(c, 1030, 440, 320, 400, 0.02); headShape(c, 1030, 410, 1.5, {hair: '#4a3a2c', skin: '#b9a88e'}); c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.arc(1136, 416, 46, 0, 6.3 * easeOut(clamp01((lt - 0.8) / 0.6))); c.stroke(); const r = actor(c, 700, 930, 520, POSES.peek(), ST_ABB, {}); sGlasses(c, r, 520); sGold(c, 'SOMETHING ABOUT THE EARS', lt); }
    else if (m === 'sure') { const r = actor(c, 700, 930, 530, POSES.handshake(), ST_ABB, {}); sGlasses(c, r, 530); big(c, '99.99%', 1090, 390, 150, '#fff3d8', easeOut(clamp01((lt - 0.4) / 0.5)), 4); sLabel(c, 'DEREK ABBOTT · JULY 2026', 1090, 470, clamp01((lt - 0.8) / 0.4), 30); }
    else { seat(c, 820, 930, 500); const r = actor(c, 820, 930, 500, nt ? POSES.type(lt) : {...POSES.read(), drop: 0.34, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5]}, ST_ABB, {tool: nt ? null : 'paper'}); sGlasses(c, r, 500); if (nt) { c.save(); c.translate(390, 300); c.strokeStyle = '#f0e3b8'; c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); c.restore(); } sGold(c, nt ? 'NIGHT AFTER NIGHT' : 'DEREK ABBOTT · ELECTRICAL ENGINEER', lt); } sIll(c, lt); },
  s_horse: (c, lt, v, d) => { // maybe just a private note: a man at a small table writing first letters
    sRoom(c, {wall: '#9a7f5e', floor: '#54402c', win: [1480, 200, 280, 340], day: '#f2cf96'}); sTable(c, 820, 710, 440, '#6b4b2f', 190); seat(c, 740, 930, 500); actor(c, 740, 930, 500, {...POSES.sitWork(lt * 5), lean: 0.22}, ST_WEBB, {}); sPaper(c, 1030, 690, 190, 30, 0.02); const WD = [['M', 'ET'], ['L', 'ATE'], ['I', 'N'], ['A', 'UTUMN']]; WD.forEach(([a, b2], i) => { const p = clamp01((lt - 0.3 - i * 0.35) / 0.3); if (p <= 0) return; c.save(); c.globalAlpha *= p; c.textAlign = 'left'; c.font = '700 76px "Oswald"'; c.fillStyle = '#ffe2a0'; const x = 300 + i * 255; c.fillText(a, x, 330); const w1 = c.measureText(a).width; c.globalAlpha *= 0.6; c.fillStyle = '#fff6e2'; c.font = '400 60px "Oswald"'; c.fillText(b2, x + w1 + 4, 330); c.restore(); }); sGold(c, 'FIRST LETTERS ONLY? (AN EXAMPLE)', lt); sIll(c, lt); },
  s_ear: (c, lt, v, d) => { // the ear and the teeth: what was unusual, side by side when two
    sWarm(c, '#7a6a58', '#1f1711'); const ear = (x, y, s, p) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#dcb08c'; c.beginPath(); c.ellipse(0, 0, 120, 190, 0.08, 0, 7); c.fill(); c.beginPath(); c.ellipse(-30, 170, 60, 66, 0, 0, 7); c.fill(); c.strokeStyle = '#8a5a3c'; c.lineWidth = 12; c.beginPath(); c.arc(10, -40, 92, 2.6, 6.9); c.stroke(); c.fillStyle = '#a8754f'; c.beginPath(); c.ellipse(4, -56, 58, 62, 0, 0, 7); c.fill(); c.fillStyle = '#8f5f40'; c.beginPath(); c.ellipse(-6, 54, 44, 38, 0, 0, 7); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 9; c.beginPath(); c.ellipse(4, -56, 82, 82, 0, -1.9, -1.9 + 6.4 * p); c.stroke(); c.restore(); }; const teeth = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#a8524a'; c.beginPath(); c.roundRect(-230, -90, 460, 110, 50); c.fill(); for (const [k, w, h2] of [[-150, 64, 110], [-34, 66, 120], [34, 66, 120], [150, 64, 110]]) { c.fillStyle = '#f6f0e0'; c.beginPath(); c.roundRect(k - w / 2, -20, w - 4, h2, 14); c.fill(); } c.strokeStyle = GOLD; c.lineWidth = 7; c.setLineDash([12, 9]); for (const k of [-92, 92]) { c.beginPath(); c.roundRect(k - 26, -14, 52, 96, 12); c.stroke(); } c.setLineDash([]); c.restore(); };
    const p = easeOut(clamp01((lt - 0.4) / 0.6)); if (v.two) { for (const [x, s] of [[520, 'THE UNKNOWN MAN'], [1400, "THE NURSE'S SON"]]) { ear(x - 130, 440, 0.95, p); teeth(x + 190, 450, 0.62); sLabel(c, s, x, 800, 1, 40); } big(c, '=', 960, 520, 170, GOLD, clamp01((lt - 0.7) / 0.3)); } else { ear(560, 460, 1.4, p); teeth(1330, 460, 1.25); sLabel(c, 'UPPER HOLLOW LARGER THAN THE LOWER', 600, 850, p, 30); sLabel(c, 'TWO TEETH THAT NEVER GREW', 1340, 850, clamp01((lt - 1.4) / 0.4), 30); } sIll(c, lt); },
  s_boy: (c, lt, v, d) => { // the nurse and her small son on the Glenelg jetty (no likeness)
    sSky(c, '#8fbad6', '#f4e6c4', 560); c.fillStyle = '#6fa0b8'; c.fillRect(0, 540, W, 260); for (let i = 0; i < 24; i++) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect((i * 271 + lt * 20) % W, 560 + (i * 37) % 220, 70, 4); } c.fillStyle = '#8a6b4a'; c.fillRect(0, 790, W, 290); c.strokeStyle = 'rgba(50,30,12,0.35)'; c.lineWidth = 4; for (let x = 0; x < W; x += 90) { c.beginPath(); c.moveTo(x, 790); c.lineTo(x - 120, H); c.stroke(); } c.fillStyle = '#efe6d2'; c.fillRect(0, 650, W, 14); for (let x = 40; x < W; x += 210) c.fillRect(x, 650, 14, 150); const x = lerp(760, 960, clamp01(lt / d)); sWoman(c, x, 930, 470, POSES.walk(lt * 4), ST_NURSE, {}); actor(c, x + 170, 930, 270, v.q ? POSES.point() : POSES.wave(lt), ST_BOY, {}); if (v.q) { c.save(); c.globalAlpha *= 0.28 + 0.1 * Math.sin(lt * 2); actor(c, x + 340, 930, 510, POSES.stand(), ST_WEBB, {face: 'left'}); c.restore(); big(c, '?', x + 340, 340, 150, '#fff3d8', clamp01((lt - 0.4) / 0.4)); } else sGold(c, 'HER SON, BORN 1947', lt); sIll(c, lt); },
  s_rachel: (c, lt, v, d) => { // Rachel Egan and Derek Abbott
    const m = v.mode; if (m === 'tree') { sWarm(c, '#6a5a46', '#1b130c'); const N = [['THE SOMERTON MAN?', 620, 260, '#c9a36a'], ['THE NURSE', 1300, 260, '#cfd8e0'], ['HER SON', 960, 500, '#8fa88f'], ['RACHEL', 960, 750, '#d0694f'], ['DEREK', 1420, 750, '#6f8aa6']]; const cut = v.cut ? easeOut(clamp01((lt - 1.2) / 0.6)) : 0; const line = (a, b2, col) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(a[1], a[2] + 30); c.lineTo(b2[1], b2[2] - 50); c.stroke(); }; c.save(); c.globalAlpha *= 1 - cut * 0.85; c.setLineDash([18, 14]); line(N[0], N[2], '#e8c27a'); c.setLineDash([]); c.restore(); line(N[1], N[2], '#e8dcc0'); line(N[2], N[3], '#e8dcc0'); c.strokeStyle = '#e07a5f'; c.lineWidth = 9; c.beginPath(); c.moveTo(1060, 750); c.lineTo(1330, 750); c.stroke(); N.forEach(([s, x, y, col], i) => { const a = clamp01((lt - i * 0.18) / 0.3) * (i === 0 ? 1 - cut * 0.5 : 1); sNode(c, x, y, 50, col, a); sLabel(c, s, x, y + 96, a, 30); }); if (v.cut) stamp(c, 'NOT RELATED', 700, 440, lt - 1.2, {size: 90, rot: -9}); sIll(c, lt); return; }
    if (m === 'letter') { sRoom(c, {wall: '#c4a88a', floor: '#7a5a40', win: [1340, 180, 340, 400], day: '#bfe0ea'}); sTable(c, 820, 720, 420, '#8a6644', 180); const r = sWoman(c, 720, 930, 500, POSES.read(), ST_RACH, {noSkirt: true, tool: 'paper'}); sPaper(c, 1040, 440, 380, 260, 0.04); c.save(); c.translate(1040, 440); c.rotate(0.04); c.fillStyle = INK; c.font = '400 36px "EB Garamond"'; c.textAlign = 'center'; c.fillText('A professor in Adelaide', 0, -40); c.fillText('would like to meet you.', 0, 10); c.restore(); sGold(c, 'RACHEL EGAN', lt); sIll(c, lt); return; }
    sRoom(c, {wall: '#7a4f4a', floor: '#4a3028', win: [1440, 180, 320, 380], day: '#28365e'}); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,220,150,${0.6 + 0.3 * Math.sin(lt * 3 + i)})`; c.beginPath(); c.arc(200 + i * 190, 150 + Math.sin(i) * 24, 10, 0, 7); c.fill(); } lamp(c, 960, 560, lt, 420, 0.5); sTable(c, 780, 730, 360, '#f0e6d4', 180); seat(c, 640, 930, 500); seat(c, 1280, 930, 500, 'left'); const r = actor(c, 640, 930, 500, {...POSES.sitWork(0.5), lArm: [1.25, 0.15]}, ST_ABB, {}); sGlasses(c, r, 500); sWoman(c, 1280, 930, 490, {...POSES.sitWork(0.5), lArm: [1.25, 0.15]}, ST_RACH, {face: 'left', noSkirt: true}); const q = (lt * 0.5) % 1; c.save(); c.globalAlpha *= 0.8 * (1 - q); c.fillStyle = '#e0604a'; c.translate(960, 480 - q * 130); c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-46, -8, -24, -44, 0, -18); c.bezierCurveTo(24, -44, 46, -8, 0, 26); c.fill(); c.restore(); sIll(c, lt); },
  s_dna: (c, lt, v, d) => { // the double helix: an idea, in fragments, then readable
    const m = v.mode; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2f4a55'); g.addColorStop(1, '#4d3a34'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,236,200,0.12)'; c.beginPath(); c.arc((i * 397 + lt * 14) % W, (i * 211) % H, 3 + (i % 5) * 2, 0, 7); c.fill(); }
    if (m === 'broken') { for (let k = 0; k < 6; k++) { c.save(); c.translate(310 + k * 270, 480 + Math.sin(lt + k * 2) * 60); c.rotate(Math.sin(k * 3 + lt * 0.3) * 0.7); sHelix(c, -100, 90, 0, 70, lt + k, {gap: 0.2}); c.restore(); } sGold(c, 'OLD HAIR, BROKEN DNA', lt); } else if (m === 'idea') { sHelix(c, 560, 1900, 480, 150, lt); const r = actor(c, 360, 930, 540, POSES.lookBack(), ST_ABB, {}); sGlasses(c, r, 540); } else { sHelix(c, 60, 1880, 470, 170, lt); const n = sBusy(lt % 8, 40, 3); for (let i = 0; i < n; i++) { c.fillStyle = ['#e8a04a', '#7fb08a', '#d0694f', '#8fb0d0'][i % 4]; c.font = '700 34px "Courier Prime Bold"'; c.textAlign = 'left'; c.fillText('ACGT'[(i * 7) % 4], 110 + i * 43, 780); } } sIll(c, lt); },
  s_museum: (c, lt, v, d) => { // the police museum: the bust behind glass, visitors pass
    sRoom(c, {wall: '#6f7466', floor: '#4f4436'}); lamp(c, 960, 110, lt, 620, 0.45); c.fillStyle = '#4a3a2a'; c.fillRect(760, 700, 400, 230); sBust(c, 960, 530, 0.84); c.fillStyle = 'rgba(210,232,236,0.16)'; c.fillRect(760, 240, 400, 460); c.strokeStyle = '#d8c79a'; c.lineWidth = 8; c.strokeRect(760, 240, 400, 460); const s = ((lt * 0.3) % 1.4) * 400; c.fillStyle = 'rgba(255,255,255,0.12)'; poly(c, [[760 + s * 0.8, 240], [800 + s * 0.8, 240], [740 + s * 0.8, 700], [700 + s * 0.8, 700]].map(([a, b2]) => [Math.max(764, Math.min(1156, a)), b2]), 'rgba(255,255,255,0.14)'); c.fillStyle = '#e9dfc5'; c.fillRect(840, 740, 240, 70); mono(c, 'UNKNOWN MAN', 960, 786, 28, INK, 1, 'center', true); actor(c, lerp(260, 560, clamp01(lt / d)), 930, 470, POSES.walk(lt * 4), ST_STUB, {}); actor(c, 1440, 930, 500, POSES.stand(), {...ST_COP, hair: '#999999'}, {face: 'left'}); sGold(c, 'THE POLICE MUSEUM, ADELAIDE', lt); sIll(c, lt); },
  s_hair: (c, lt, v, d) => { // one strand: drawn out with tweezers, then measured
    if (v.mode === 'pull') { sWarm(c, '#8a8378', '#26201a'); c.fillStyle = '#e4dccb'; c.beginPath(); c.ellipse(900, 1080, 900, 420, 0, 0, 7); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(120,100,78,0.2)'; c.beginPath(); c.arc(200 + (i * 173) % 1400, 760 + (i * 91) % 300, 6 + (i % 4) * 5, 0, 7); c.fill(); } const p = easeInOut(clamp01((lt - 0.6) / Math.max(1, d - 1.4))), tx = lerp(1000, 1180, p), ty = lerp(660, 300, p); c.strokeStyle = '#8a5a2c'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(960, 690); c.bezierCurveTo(960, 560, tx - 120, ty + 120, tx, ty); c.stroke(); c.strokeStyle = '#cfd6da'; c.lineWidth = 18; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 420, ty - 210); c.moveTo(tx, ty); c.lineTo(tx + 460, ty - 130); c.stroke(); c.fillStyle = '#7fb0c4'; c.beginPath(); c.ellipse(tx + 500, ty - 190, 130, 80, -0.4, 0, 7); c.fill(); sGold(c, 'ONE STRAND AT A TIME', lt); }
    else { c.fillStyle = '#dfe6e6'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,90,100,0.14)'; c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } const p = easeOut(clamp01((lt - 0.2) / 1.2)); c.strokeStyle = '#7a4a22'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 60 * p; i++) { const x = 360 + i * 20, y = 440 + Math.sin(i * 0.12) * 26; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.fillStyle = '#f0d58a'; c.fillRect(320, 600, 1280, 120); c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i <= 50; i++) { c.beginPath(); c.moveTo(360 + i * 24, 600); c.lineTo(360 + i * 24, i % 10 ? 630 : 660); c.stroke(); if (i % 10 === 0) mono(c, String(i / 10), 360 + i * 24, 700, 34, INK, 1, 'center', true); } sLabel(c, '5 CENTIMETRES · NO ROOT', 960, 300, clamp01((lt - 0.8) / 0.4), 44); } sIll(c, lt); },
  s_lab2: (c, lt, v, d) => { // the modern side: the lab, the call to California, the upload, the wait
    const m = v.mode; sRoom(c, {wall: '#b9c8ca', floor: '#8a9290', win: m === 'wait' ? [260, 180, 360, 380] : null, day: '#27325a'});
    if (m === 'bench') { c.fillStyle = '#e8eeee'; c.fillRect(300, 690, 1320, 34); c.fillStyle = '#aab6b8'; c.fillRect(330, 724, 1260, 190); c.fillStyle = '#f3f6f6'; c.beginPath(); c.roundRect(1240, 470, 300, 220, 20); c.fill(); c.fillStyle = '#2f4a55'; c.fillRect(1270, 500, 180, 90); for (let i = 0; i < 12; i++) { c.fillStyle = ['#e8a04a', '#7fb08a', '#d0694f'][i % 3]; const hh = 10 + 60 * Math.abs(Math.sin(lt * 3 + i)); c.fillRect(1278 + i * 14, 586 - hh, 9, hh); } for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(120,170,190,0.7)'; c.fillRect(560 + i * 30, 630, 16, 60); } actor(c, 900, 930, 520, POSES.kneelWork(lt * 2) && {...POSES.reach(0.9 + 0.1 * Math.sin(lt * 4))}, ST_TECH, {}); c.fillStyle = '#e8eeee'; c.fillRect(300, 690, 1320, 34); c.fillStyle = '#aab6b8'; c.fillRect(330, 724, 1260, 190); sGold(c, 'A FEW HAIRS LEFT', lt); }
    else if (m === 'call') { c.fillStyle = '#d7b98a'; c.fillRect(960, 0, 960, 880); c.fillStyle = '#8a6a48'; c.fillRect(960, 880, 960, 200); c.fillStyle = '#2b2722'; c.fillRect(952, 0, 16, H); const r = actor(c, 480, 930, 530, POSES.phone(), ST_ABB, {}); sGlasses(c, r, 530); sWoman(c, 1440, 930, 510, POSES.phone(), ST_FITZ, {face: 'left', noSkirt: true}); radioWaves(c, 960, 420, lt, RED, 3, 0); sLabel(c, 'DEREK ABBOTT · ADELAIDE', 480, 200, 1, 32); sLabel(c, 'COLLEEN FITZPATRICK · USA', 1440, 200, clamp01((lt - 0.4) / 0.4), 32); }
    else if (m === 'upload') { c.fillStyle = '#23262b'; c.beginPath(); c.roundRect(420, 180, 1080, 620, 22); c.fill(); c.fillStyle = '#eef3f2'; c.fillRect(446, 206, 1028, 560); c.fillStyle = '#2f5a66'; c.fillRect(446, 206, 1028, 70); mono(c, 'FAMILY DNA DATABASE', 960, 252, 34, '#fff', 1, 'center', true); for (let i = 0; i < 40; i++) sNode(c, 520 + (i % 10) * 98, 380 + Math.floor(i / 10) * 92, 20, (i * 7) % 11 === 3 && lt > 2 ? '#d0694f' : '#9ab0b4', 1); const p = clamp01((lt - 0.3) / Math.max(1, d - 1.2)); c.fillStyle = '#c9d4d4'; c.fillRect(520, 710, 880, 24); c.fillStyle = '#4f8a6a'; c.fillRect(520, 710, 880 * p, 24); }
    else { sTable(c, 800, 710, 520, '#7a5c3e', 190); c.fillStyle = '#23262b'; c.fillRect(980, 540, 220, 140); c.fillStyle = '#cfe8e4'; c.fillRect(990, 550, 200, 120); c.save(); c.translate(1090, 610); c.rotate(lt * 4); c.strokeStyle = '#4f7a8a'; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 34, 0, 4.6); c.stroke(); c.restore(); seat(c, 760, 930, 500); const r = actor(c, 760, 930, 500, POSES.headInHands(), ST_ABB, {}); sWoman(c, 1480, 930, 490, POSES.stand(), ST_RACH, {face: 'left', noSkirt: true}); sGold(c, 'JULY 22, 2022', lt); } sIll(c, lt); },
  s_match: (c, lt, v, d) => { // two sides of a family closing on one person
    const m = v.mode; sWarm(c, '#4d5a50', '#141710'); const N = (x, y, r, col, s, a) => { sNode(c, x, y, r, col, a); if (s) sLabel(c, s, x, y + r + 50, a, 30); }; const L = (x0, y0, x1, y1, p, col) => { c.strokeStyle = col; c.lineWidth = 8; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); c.stroke(); c.setLineDash([]); }; const t = (a) => easeOut(clamp01((lt - a) / 0.8)); L(470, 400, 900, 470, m === 'one' ? t(0.3) : 1, '#d9a35a'); if (m !== 'one') L(1450, 400, 1020, 470, m === 'two' ? t(0.5) : 1, '#7fb0a0'); N(470, 400, 66, '#d9a35a', "FATHER'S SIDE: A DISTANT COUSIN", 1); if (m !== 'one') N(1450, 400, 66, '#7fb0a0', "MOTHER'S SIDE: A RELATIVE", m === 'two' ? t(0.2) : 1); const yes = m === 'yes'; if (yes) { const g = c.createRadialGradient(960, 480, 20, 960, 480, 420); g.addColorStop(0, 'rgba(255,224,150,0.7)'); g.addColorStop(1, 'rgba(255,224,150,0)'); c.fillStyle = g; c.fillRect(500, 60, 920, 840); } sNode(c, 960, 480, 100, yes ? '#ffe2a0' : '#8d8574', 1); if (!yes) big(c, '?', 960, 545, 130, '#2b2722', 1); if (yes) stamp(c, 'A MATCH', 960, 760, lt - 0.5, {size: 150, rot: -5}); sIll(c, lt); },
  s_cards: (c, lt, v, d) => { // index cards of lives: birth and death, until one has no ending
    const m = v.mode; c.fillStyle = '#5f4b38'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(960, 460, 60, 960, 500, 1000); g.addColorStop(0, 'rgba(255,230,185,0.35)'); g.addColorStop(1, 'rgba(15,8,2,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const card = (x, y, s, rot, nm, b0, d0, hot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = hot ? '#fff3cf' : '#efe5cd'; c.fillRect(-250, -150, 500, 300); c.shadowColor = 'transparent'; c.fillStyle = '#a3402c'; c.fillRect(-250, -92, 500, 4); c.fillStyle = INK; c.textAlign = 'left'; c.font = '700 40px "Courier Prime Bold"'; c.fillText(nm, -220, -108); c.fillText('BORN  ' + b0, -220, -20); c.fillText('DIED  ' + (d0 || ''), -220, 60); if (!d0) { c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.ellipse(20, 46, 130, 44, 0, -1.9, -1.9 + 6.5 * easeOut(clamp01((lt - 0.6) / 0.6))); c.stroke(); } c.restore(); };
    if (m === 'flip') { const k = Math.floor(lt * 6); for (let i = 6; i >= 0; i--) { const q = (lt * 6) % 1, n = k + i; const off = i === 0 ? q * 900 : 0; card(960 + off + i * 7, 500 - i * 9 - off * 0.2, 1.25, i === 0 ? q * 0.5 : ((n * 7) % 5 - 2) / 90, 'RELATIVE No. ' + (1200 + n * 37), 1880 + (n * 13) % 40, 1930 + (n * 17) % 60); } }
    else if (m === 'nodeath') { for (let i = 0; i < 8; i++) if (i !== 2) card(300 + (i % 4) * 440, 320 + Math.floor(i / 4) * 340, 0.8, ((i * 7) % 5 - 2) / 60, 'RELATIVE', 1890 + i * 3, 1940 + i * 5); card(300 + 2 * 440, 320, lerp(0.8, 1.25, easeOut(clamp01(lt / 0.8))), 0, 'RELATIVE', 1905, null, true); } else { card(960, 480, 1.6, -0.02, 'SON OF A BAKER', 1905, null, true); sLabel(c, 'LAST HEARD OF: APRIL 1947', 960, 850, clamp01((lt - 1.6) / 0.4), 40); } sIll(c, lt); },
  s_reveal: (c, lt, v, d) => { // the bust warms into a living man (generic face, not a portrait)
    sWarm(c, '#6a5440', '#150d07'); const p = easeInOut(clamp01((lt - 0.4) / Math.max(1, d * 0.6))); const g = c.createRadialGradient(960, 430, 20, 960, 430, 640); g.addColorStop(0, `rgba(255,222,160,${0.2 + 0.4 * p})`); g.addColorStop(1, 'rgba(255,222,160,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); sBust(c, 960, 600, 1.7, {alpha: 1 - p}); c.save(); c.globalAlpha *= p; actor(c, 960, 1240, 1040, POSES.stand(), {...ST_WEBB}, {}); c.restore(); sIll(c, lt); },
  s_family: (c, lt, v, d) => { // the Webb bakery in Melbourne: the shop, the six children, the war
    const m = v.mode; if (m === 'shop') { sSky(c, '#a9c4d4', '#f3dcb0', H); c.fillStyle = '#8a7a66'; c.fillRect(0, 900, W, 180); for (const [x, w, hh, col] of [[60, 420, 520, '#a5654a'], [1440, 440, 560, '#8f7a5c']]) { c.fillStyle = col; c.fillRect(x, 900 - hh, w, hh); c.fillStyle = '#46586a'; for (let i = 0; i < 4; i++) c.fillRect(x + 60 + (i % 2) * 180, 940 - hh + Math.floor(i / 2) * 170, 90, 110); } c.fillStyle = '#d9c39a'; c.fillRect(480, 250, 960, 650); c.fillStyle = '#7a2f24'; c.fillRect(480, 250, 960, 100); c.font = '700 64px "Cinzel"'; c.fillStyle = '#f6e6bd'; c.textAlign = 'center'; c.fillText('WEBB · BAKER', 960, 322); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f3ead4' : '#b5452f'; poly(c, [[480 + i * 80, 350], [560 + i * 80, 350], [552 + i * 80, 440], [472 + i * 80, 440]], c.fillStyle); } c.fillStyle = '#3a2a20'; c.fillRect(560, 480, 480, 290); for (let i = 0; i < 12; i++) { c.fillStyle = '#d99a4a'; c.beginPath(); c.ellipse(610 + (i % 6) * 76, 600 + Math.floor(i / 6) * 120, 32, 20, 0, 0, 7); c.fill(); } c.fillStyle = '#5a3a28'; c.fillRect(1130, 470, 200, 430); actor(c, 1180, 930, 460, POSES.wave(lt), ST_BAKE, {face: 'left'}); actor(c, lerp(300, 820, clamp01(lt / d)), 930, 290, POSES.run(lt * 7), ST_BOY, {}); sGold(c, "A BAKER'S SON", lt); sIll(c, lt); return; }
    sRoom(c, {wall: '#c2a680', floor: '#7a5a3e', win: m === 'bake' ? [1440, 180, 300, 340] : [220, 180, 300, 340]}); if (m === 'bake') { c.fillStyle = '#8c4a36'; c.fillRect(180, 260, 480, 640); c.fillStyle = '#1c110b'; c.beginPath(); c.roundRect(270, 450, 300, 190, [90, 90, 0, 0]); c.fill(); c.fillStyle = `rgba(255,${140 + 30 * Math.sin(lt * 9)},50,0.75)`; c.beginPath(); c.ellipse(420, 626, 120, 46 + 8 * Math.sin(lt * 7), 0, Math.PI, 0); c.fill(); actor(c, 820, 930, 510, POSES.pull(lt * 3), ST_BAKE, {face: 'left'}); sTable(c, 1000, 740, 620, '#a5794c', 170); for (let i = 0; i < 6; i++) { c.fillStyle = '#d99a4a'; c.beginPath(); c.ellipse(1080 + i * 94, 722, 40, 26, 0, 0, 7); c.fill(); } actor(c, 1300, 930, 360, POSES.carry(), ST_BOY, {face: 'left'}); sGold(c, 'THE FAMILY BAKERY', lt); sIll(c, lt); return; }
    const K = [[ST_BAKE, 490], [ST_MUM, 460], [ST_LYON, 450], [ST_WIFE, 420], [ST_DOR, 400], [ST_HAIR, 380], [ST_STUA, 350], [ST_BOY, 300]]; K.forEach(([st, h], i) => { const x = 330 + i * 180; const gone = m === 'gone' && (i === 6); c.save(); if (gone) c.globalAlpha *= 1 - 0.85 * clamp01((lt - 0.8) / 1.2); if (m === 'gone' && i !== 6) { c.globalAlpha *= 0.9; } const s2 = {...st, hat: null, cap: null, skin: '#e0b48e'}; const hot = m === 'six' && i === 7; if (hot) { const g = c.createRadialGradient(x, 760, 10, x, 760, 260); g.addColorStop(0, `rgba(255,226,150,${0.8 * clamp01((lt - 0.8) / 0.5)})`); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(x - 260, 480, 520, 500); } if ([1, 3, 4].includes(i)) sWoman(c, x, 920, h, m === 'gone' ? POSES.slump() : POSES.stand(), s2, {}); else actor(c, x, 920, h, m === 'gone' && i < 6 ? POSES.slump() : i === 7 ? POSES.wave(lt) : POSES.stand(), i === 6 && m === 'gone' ? {...ST_ARMY} : s2, {}); c.restore(); }); if (m === 'six') sLabel(c, 'CHARLES, THE YOUNGEST', 1500, 560, clamp01((lt - 0.8) / 0.4), 32); else sGold(c, 'ROY WEBB DIED A PRISONER OF WAR, 1943', lt); sIll(c, lt); },
  s_football: (c, lt, v, d) => { // Australian rules, 1921: the under-16s; then tools on a bench
    sSky(c, '#9cc0da', '#eaf0dc', 520); c.fillStyle = '#6f9450'; c.fillRect(0, 510, W, 570); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,30,0,0.06)'; poly(c, [[i * 260, 510], [i * 260 + 130, 510], [i * 320 - 100, H], [i * 320 - 320, H]], c.fillStyle); } c.fillStyle = '#f5f0e4'; for (const [x, hh] of [[820, 300], [900, 420], [1020, 420], [1100, 300]]) c.fillRect(x, 560 - hh, 12, hh); const T = {skin: '#e0b48e', hair: '#4a3222', shirt: '#b03a34', pants: '#f0eadc', shoe: '#2a1c12'}; const U = {...T, shirt: '#2f4a7a', hair: '#8a6a3a'}; const p = clamp01(lt / Math.max(1.4, d)); actor(c, lerp(300, 900, p), 900, 430, POSES.run(lt * 8), T, {}); actor(c, lerp(120, 640, p), 930, 440, POSES.run(lt * 8 + 2), U, {}); actor(c, 1400, 890, 420, POSES.armsUp(), T, {face: 'left'}); const q = (lt * 0.55) % 1; c.save(); c.translate(lerp(900, 1400, q), 620 - Math.sin(q * Math.PI) * 330); c.rotate(lt * 6); c.fillStyle = '#8a3f22'; c.beginPath(); c.ellipse(0, 0, 38, 24, 0, 0, 7); c.fill(); c.restore(); sGold(c, 'TECHNICAL COLLEGE FOOTBALL · 1921', lt); sIll(c, lt); },
  s_bench: (c, lt, v, d) => { // Charles Webb at an instrument maker's bench
    sRoom(c, {wall: '#8f8066', floor: '#514030', win: [1380, 180, 340, 360], day: '#d7e2df'}); for (let i = 0; i < 9; i++) { c.strokeStyle = '#4a3a2c'; c.lineWidth = 10; const x = 260 + i * 74; c.beginPath(); c.moveTo(x, 220); c.lineTo(x, 320 + (i % 3) * 34); c.stroke(); c.fillStyle = ['#b0402c', '#c9a44a', '#4f6f86'][i % 3]; c.fillRect(x - 9, 200, 18, 60); } lamp(c, 1060, 390, lt, 420, 0.5); sTable(c, 760, 690, 820, '#7a5638', 220); c.save(); c.translate(1130, 600); c.fillStyle = '#b98a42'; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.fill(); c.fillStyle = '#f3ead4'; c.beginPath(); c.arc(0, 0, 64, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * 0.524; c.beginPath(); c.moveTo(Math.cos(a) * 48, Math.sin(a) * 48); c.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); c.stroke(); } const a = Math.sin(lt * 1.7) * 1.1 - 1.57; c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); c.stroke(); c.restore(); seat(c, 860, 930, 520); const r = actor(c, 860, 930, 520, {...POSES.sitWork(lt * 3), lean: 0.25}, ST_CHAS, {}); c.strokeStyle = '#d9dee0'; c.lineWidth = 7; c.beginPath(); c.moveTo(r.hand[0], r.hand[1]); c.lineTo(1070, 620); c.stroke(); sGold(c, 'ELECTRICAL ENGINEER · INSTRUMENT MAKER', lt); sIll(c, lt); },
  s_handdown: (c, lt, v, d) => { // a jacket and a tie pass from one man to another
    sRoom(c, {wall: '#b79c78', floor: '#6f5238', win: [220, 190, 300, 360]}); const p = easeInOut(clamp01((lt - 0.4) / 1.2)); actor(c, 620, 930, 520, POSES.handshake(), {...ST_HAIR, hair: '#6a5a4a', shirt: '#8d9aa0'}, {}); actor(c, 1300, 930, 520, p > 0.6 ? POSES.carry() : POSES.reach(0.8), ST_CHAS, {face: 'left'}); c.save(); c.translate(lerp(800, 1130, p), 620); c.rotate(Math.sin(lt * 3) * 0.04); poly(c, [[-70, -80], [70, -80], [100, 130], [-100, 130]], '#7d6d5b'); poly(c, [[-10, -80], [14, -80], [20, 60], [2, 90], [-18, 60]], '#8a2b2b'); c.fillStyle = '#fbf5e6'; c.fillRect(-44, 50, 88, 36); c.fillStyle = '#8a2a1e'; c.font = '700 26px "EB Garamond"'; c.textAlign = 'center'; c.fillText('KEANE', 0, 77); c.restore(); sLabel(c, "HIS SISTER'S HUSBAND: KEANE", 620, 250, clamp01((lt - 0.2) / 0.3), 32); sLabel(c, 'CHARLES WEBB', 1300, 250, clamp01((lt - 0.7) / 0.3), 32); sIll(c, lt); },
  s_telegram: (c, lt, v, d) => { // the doorstep in wartime: a telegram boy, two names
    sSky(c, '#9aa4ae', '#cfc4b2', H); c.fillStyle = '#b39a78'; c.fillRect(700, 180, 1220, 740); c.fillStyle = '#7a5a44'; c.fillRect(700, 150, 1220, 44); c.fillStyle = '#2a1e18'; c.fillRect(1180, 400, 240, 520); c.fillStyle = '#54686f'; c.fillRect(820, 400, 220, 250); c.fillRect(1550, 400, 220, 250); c.fillStyle = '#8a8672'; c.fillRect(0, 900, W, 180); sWoman(c, 1300, 925, 460, lt > 1.4 ? POSES.headInHands() : POSES.read(), ST_MUM, {face: 'left', noSkirt: lt > 1.4, tool: lt > 1.4 ? null : 'paper'}); const b0 = 560; c.strokeStyle = '#2b2b2b'; c.lineWidth = 9; for (const x of [300, 500]) { c.beginPath(); c.arc(x, 860, 70, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(300, 860); c.lineTo(380, 750); c.lineTo(480, 760); c.lineTo(500, 860); c.moveTo(480, 760); c.lineTo(476, 700); c.stroke(); actor(c, 780, 930, 430, POSES.slump(), {...ST_BOY, cap: '#33404f', shirt: '#4a5a6a', pants: '#3a4654'}, {}); void b0; sGold(c, '1943 · TWO LOSSES IN ONE YEAR', lt); sIll(c, lt); },
  s_wedding: (c, lt, v, d) => { // 4 October 1941, a Melbourne church
    sSky(c, '#a9cbe0', '#f6ead0', H); c.fillStyle = '#b9a88c'; c.fillRect(560, 240, 800, 680); poly(c, [[520, 250], [960, 30], [1400, 250]], '#8a7458'); c.fillStyle = '#5a3a28'; c.beginPath(); c.roundRect(850, 470, 220, 450, [110, 110, 0, 0]); c.fill(); c.fillStyle = '#d9b25a'; c.beginPath(); c.arc(960, 340, 60, 0, 7); c.fill(); c.fillStyle = '#9aa77a'; c.fillRect(0, 900, W, 180); actor(c, 890, 930, 480, POSES.wave(lt), {...ST_WEBB, jacket: '#3a3f4a', pants: '#2f343e'}, {face: 'left'}); sWoman(c, 1040, 930, 450, POSES.stand(), {...ST_DOR, shirt: '#f4efe6', pants: '#f4efe6'}, {face: 'left'}); c.fillStyle = '#e07a7a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(1010 + i * 12, 690 + (i % 2) * 12, 12, 0, 7); c.fill(); } for (let i = 0; i < 40; i++) { const q = (lt * 0.4 + i * 0.137) % 1; c.fillStyle = ['#fff', '#f2c4c4', '#f5dc9a'][i % 3]; c.fillRect(560 + (i * 197) % 800, 200 + q * 720, 9, 9); } sGold(c, 'OCTOBER 4, 1941', lt); sIll(c, lt); },
  s_flat: (c, lt, v, d) => { // the flat in South Yarra: home, apart, early to bed, the storm, the door
    const m = v.mode, nt = m === 'bed' || m === 'storm'; sRoom(c, {wall: '#a8927a', floor: '#604834', win: [820, 190, 320, 340], day: m === 'home' ? '#f2d4a0' : m === 'bed' ? '#c98a6a' : nt ? '#2a3150' : '#c3ccd0', dark: m === 'storm' ? 0.3 : m === 'bed' ? 0.15 : 0});
    if (m === 'home') { sTable(c, 800, 730, 360, '#8a6644', 180); seat(c, 660, 930, 490); seat(c, 1290, 930, 480, 'left'); actor(c, 660, 930, 490, {...POSES.read(), drop: 0.34, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5]}, ST_CHAS, {tool: 'paper'}); sWoman(c, 1290, 930, 470, POSES.sitWork(lt), ST_DOR, {face: 'left', noSkirt: true}); for (const x of [880, 1050]) { c.fillStyle = '#f3ead4'; c.fillRect(x, 696, 46, 34); } sGold(c, 'SOUTH YARRA, MELBOURNE', lt); }
    else if (m === 'apart') { seat(c, 420, 930, 490, 'left'); actor(c, 420, 930, 490, POSES.sitWork(0), ST_CHAS, {face: 'left'}); sWoman(c, 1500, 930, 470, POSES.lookBack(), ST_DOR, {}); const g = clamp01(lt / d); c.fillStyle = `rgba(30,20,20,${0.25 * g})`; c.fillRect(760, 0, 440, H); sGold(c, '"NO PARTICULAR FRIENDS OF HIS OWN"', lt); }
    else if (m === 'bed') { c.fillStyle = '#5a3f2a'; c.fillRect(240, 560, 40, 340); c.fillRect(240, 760, 760, 60); c.fillRect(980, 680, 34, 220); c.fillStyle = '#e8e0cf'; c.beginPath(); c.roundRect(290, 650, 180, 100, 40); c.fill(); c.fillStyle = '#4f6a7a'; c.beginPath(); c.moveTo(400, 770); c.quadraticCurveTo(560, 620, 760, 680); c.quadraticCurveTo(900, 680, 985, 770); c.fill(); c.fillStyle = '#e2b893'; c.beginPath(); c.arc(420, 690, 46, 0, 7); c.fill(); c.fillStyle = '#5a4330'; c.beginPath(); c.arc(408, 676, 48, 2.2, 5.4); c.fill(); c.save(); c.translate(1380, 420); c.fillStyle = '#efe6d0'; c.beginPath(); c.arc(0, 0, 130, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(-38, 66); c.moveTo(0, 0); c.lineTo(0, -100); c.stroke(); c.restore(); sWoman(c, 1400, 930, 380, POSES.stand(), ST_DOR, {face: 'left'}); sGold(c, 'SEVEN O\'CLOCK', lt); }
    else if (m === 'storm') { if ((lt * 0.7) % 1 < 0.1) { c.fillStyle = 'rgba(220,230,255,0.22)'; c.fillRect(0, 0, W, H); } actor(c, 560, 930, 520, POSES.stand(), {...STYLES.shadow}, {noFace: true}); seat(c, 1380, 930, 470, 'left'); sWoman(c, 1380, 930, 470, POSES.headInHands(), ST_DOR, {face: 'left', noSkirt: true}); for (let i = 0; i < 26; i++) { const q = (lt * 1.8 + i * 0.137) % 1; c.strokeStyle = 'rgba(200,215,235,0.5)'; c.lineWidth = 3; c.beginPath(); const x = 826 + (i * 67) % 308, y = 192 + q * 300; c.moveTo(x, y); c.lineTo(x - 5, y + 34); c.stroke(); } sGold(c, 'WHAT SHE TOLD THE DIVORCE COURT', lt); }
    else { c.fillStyle = '#e9dfc9'; c.fillRect(1330, 330, 300, 560); c.fillStyle = '#f7dca2'; c.fillRect(1350, 350, 260, 540); const x = lerp(760, 1480, easeInOut(clamp01(lt / d))); const r = sWoman(c, x, 930, 470, POSES.walk(lt * 4), ST_DOR, {}); sCase(c, r.hand[0], r.hand[1] + 50, 0.24); seat(c, 420, 930, 490); actor(c, 420, 930, 490, POSES.sitWork(0), ST_CHAS, {face: 'left'}); sGold(c, 'SEPTEMBER 1946', lt); } sIll(c, lt); },
  s_poet: (c, lt, v, d) => { // Charles writing poems alone by lamplight
    sRoom(c, {wall: '#6a5a4a', floor: '#3c2d22', win: [1380, 170, 320, 380], day: '#1c2444', dark: 0.22}); lamp(c, 1120, 400, lt, 560, 0.6); sTable(c, 820, 710, 560, '#5f432b', 190); seat(c, 780, 930, 520); actor(c, 780, 930, 520, {...POSES.sitWork(lt * 3), lean: 0.3}, ST_CHAS, {}); sPaper(c, 1060, 696, 220, 26, 0.01); for (let i = 0; i < 7; i++) { const q = clamp01((lt - i * 0.35) / 1.2); if (q <= 0) continue; const x = lerp(1080, 320 + (i * 211) % 520, q), y = lerp(690, 200 + (i * 97) % 340, q); sPaper(c, x, y, 120, 150, Math.sin(i * 2 + lt) * 0.3); sLines(c, x - 40, y - 46, 80, 4, 24); } c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(1600, 260, 34, 0, 7); c.fill(); sGold(c, '"HE HAS WRITTEN MANY POEMS"', lt); sIll(c, lt); },
  s_train: (c, lt, v, d) => { // the night train to Adelaide: the carriage window, a man looking out
    c.fillStyle = '#5b3c28'; c.fillRect(0, 0, W, H); c.fillStyle = '#26335a'; c.fillRect(760, 170, 900, 470); c.save(); c.beginPath(); c.rect(760, 170, 900, 470); c.clip(); for (let k = 0; k < 3; k++) { c.fillStyle = ['#34426a', '#2a3554', '#1c2440'][k]; c.beginPath(); c.moveTo(700, 660); for (let x = 700; x <= 1700; x += 30) c.lineTo(x, 470 + k * 60 + Math.sin(x * 0.012 + lt * (0.7 + k) + k * 2) * 34); c.lineTo(1700, 660); c.fill(); } for (let i = 0; i < 5; i++) { const x = 1700 - ((lt * 520 + i * 260) % 1100); c.fillStyle = '#0f1424'; c.fillRect(x, 260, 12, 400); } c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(1440, 270, 36, 0, 7); c.fill(); c.restore(); c.strokeStyle = '#c9a46a'; c.lineWidth = 18; c.strokeRect(760, 170, 900, 470); c.fillStyle = '#7a3a34'; c.beginPath(); c.roundRect(230, 420, 320, 420, 40); c.fill(); c.beginPath(); c.roundRect(230, 720, 660, 120, 30); c.fill(); c.fillStyle = '#4a2f20'; c.fillRect(0, 840, W, 240); const b0 = Math.sin(lt * 9) * 3; actor(c, 640, 930 + b0, 560, {...POSES.sitWork(0.2), lean: -0.08}, ST_WEBB, {}); c.fillStyle = '#4a2f20'; c.fillRect(0, 110, 700, 16); sCase(c, 360, 84, 0.22); sGold(c, 'WHY ADELAIDE?', lt, 730); sIll(c, lt); },
  s_album: (c, lt, v, d) => { // the family album; two pages stuck together; the names beneath
    const m = v.mode; c.fillStyle = '#70543b'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(960, 480, 60, 960, 500, 1000); g.addColorStop(0, 'rgba(255,234,194,0.45)'); g.addColorStop(1, 'rgba(20,10,2,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const fam = (x, y, s, names) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#f2ead6'; c.fillRect(-330, -230, 660, 460); c.beginPath(); c.rect(-306, -206, 612, 412); c.clip(); c.fillStyle = '#b7a283'; c.fillRect(-306, -206, 612, 412); c.fillStyle = '#8f7c60'; c.fillRect(-306, 90, 612, 130); const sp = (k) => ({skin: '#d3bd98', hair: '#54432f', shirt: k, pants: '#5a4935', shoe: '#33281c'}); [[-210, 190, 300, '#e2d4b6'], [-70, 190, 280, '#6d5a42'], [80, 190, 290, '#a08a68'], [215, 190, 310, '#d8c8a6']].forEach(([px, py, h, col], i) => actor(c, px, py, h, i === 3 ? POSES.wave(0.2) : POSES.stand(), sp(col), {face: i < 2 ? 'right' : 'left'})); c.restore(); if (names) { c.fillStyle = INK; c.font = '400 46px "Fell"'; c.textAlign = 'center'; names.forEach(([s2, dx], i) => { const a = clamp01((lt - 0.3 - i * Math.min(0.9, d / 6)) / 0.4); c.save(); c.globalAlpha *= a; c.fillText(s2, x + dx * s, y + 290 * s); c.restore(); }); } };
    c.fillStyle = '#2c211a'; c.beginPath(); c.roundRect(230, 110, 1460, 800, 20); c.fill(); c.fillStyle = '#d9c8a4'; c.fillRect(260, 135, 690, 750); c.fillRect(970, 135, 690, 750); if (m === 'open') { const p = easeInOut(clamp01(lt / 1.2)); for (let i = 0; i < 4; i++) { sPaper(c, 430 + (i % 2) * 340, 330 + Math.floor(i / 2) * 340, 270, 200, ((i * 5) % 3 - 1) * 0.03, '#f2ead6'); c.fillStyle = '#a8946f'; c.fillRect(320 + (i % 2) * 340, 250 + Math.floor(i / 2) * 340, 220, 150); } fam(1315, 470, 0.9); c.fillStyle = '#4a2f20'; c.save(); c.translate(960, 0); c.scale(1 - 2 * p, 1); if (p < 1) c.fillRect(0, 110, 730, 800); c.restore(); sGold(c, 'THE WEBB FAMILY ALBUM', lt, 90); }
    else if (m === 'stuck') { const p = easeInOut(clamp01((lt - 0.5) / Math.max(1, d - 1))); fam(1315, 470, 0.9); c.save(); c.globalAlpha *= 1; c.fillStyle = '#cbb88f'; poly(c, [[970, 135], [1660 - p * 620, 135 - p * 40], [1660 - p * 700, 885 + p * 30], [970, 885]], '#cbb88f'); c.fillStyle = 'rgba(60,40,20,0.3)'; poly(c, [[1640 - p * 620, 135 - p * 40], [1660 - p * 620, 135 - p * 40], [1660 - p * 700, 885 + p * 30], [1630 - p * 700, 885 + p * 30]], 'rgba(60,40,20,0.3)'); c.restore(); c.fillStyle = '#e2b48e'; c.beginPath(); c.ellipse(1690 - p * 660, 560, 70, 44, -0.3, 0, 7); c.fill(); sPaper(c, 600, 480, 420, 300, -0.03, '#f2ead6'); c.fillStyle = '#a8946f'; c.fillRect(420, 360, 360, 220); }
    else { c.fillStyle = '#d9c8a4'; c.fillRect(260, 135, 1400, 750); fam(960, 430, 1.35, [['Grandpa', -210], ['Grandma', -70], ['Roy', 80], ['Charlie', 215]]); const a = clamp01((lt - d * 0.62) / 0.5); if (a > 0) { c.save(); c.globalAlpha *= a; c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.ellipse(960 + 215 * 1.35, 808, 120, 48, -0.04, -1.9, -1.9 + 6.5 * a); c.stroke(); c.restore(); } } sIll(c, lt); },
  s_will: (c, lt, v, d) => { // a solicitor's office: the sister leaves money to a brother she thinks is alive
    sRoom(c, {wall: '#a38f72', floor: '#5b4532', win: [1400, 180, 320, 380], day: '#e6dcc0'}); sTable(c, 720, 720, 560, '#6f4c30', 190); seat(c, 620, 930, 490); sWoman(c, 620, 930, 480, POSES.sitWork(lt * 2), {...ST_MUM, hair: '#cfc8bc', shirt: '#6f7a68'}, {noSkirt: true}); actor(c, 1440, 930, 510, POSES.read(), ST_DET, {face: 'left', tool: 'paper'}); sPaper(c, 1000, 400, 520, 300, -0.02); c.save(); c.translate(1000, 400); c.rotate(-0.02); c.fillStyle = INK; c.font = '700 44px "EB Garamond"'; c.textAlign = 'center'; c.fillText('To my brother Charles', 0, -40); c.font = '400 34px "EB Garamond"'; c.fillText('if he is living', 0, 20); c.restore(); sLabel(c, '1955 · PARAPHRASED', 1000, 610, clamp01((lt - 0.6) / 0.4), 28); sIll(c, lt); },
  s_coroner: (c, lt, v, d) => { // the coroner's desk: the report still to come; an empty court
    sRoom(c, {wall: '#8c7455', floor: '#4a3726'}); if (v.mode === 'file') { for (let i = 0; i < 4; i++) { c.fillStyle = '#e9eef0'; c.fillRect(220 + i * 420, 200, 300, 220); sLines(c, 250 + i * 420, 250, 230, 5, 34); } for (let i = 0; i < 2; i++) { const x = 560 + i * 620; sTable(c, x - 20, 730, 380, '#6c5238', 170); seat(c, x, 930, 480); actor(c, x, 930, 480, i ? POSES.type(lt) : POSES.sitWork(lt * 2), {...ST_COP, cap: null, shirt: '#b9c9d9', pants: '#2f3a4a'}, {}); for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#c69f62' : '#d9b77a'; c.fillRect(x + 180, 710 - k * 22, 160, 18); } } sGold(c, 'POLICE REPORT: NOT YET FINISHED', lt); sIll(c, lt); return; }
    c.fillStyle = '#6a4a2e'; c.fillRect(560, 420, 800, 480); c.fillStyle = '#7d5a3a'; c.fillRect(520, 390, 880, 50); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(30,15,5,0.3)'; c.fillRect(600 + i * 150, 470, 120, 380); } c.fillStyle = '#3f2a1c'; c.beginPath(); c.roundRect(860, 190, 200, 210, 30); c.fill(); c.fillStyle = '#d9b25a'; c.beginPath(); c.arc(960, 130, 44, 0, 7); c.fill(); sCase(c, 960, 366, 0.0001); c.fillStyle = '#c69f62'; c.fillRect(830, 340, 260, 46); mono(c, 'SOMERTON · 1948', 960, 372, 24, INK, 1, 'center', true); const x = 300 + ((lt * 40) % 260); poly(c, [[x, 0], [x + 200, 0], [x + 760, H], [x + 420, H]], 'rgba(255,236,190,0.10)'); sGold(c, 'ONLY THE CORONER CAN MAKE IT OFFICIAL', lt, 560); sIll(c, lt); },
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

// ---------- Lufthansa heist 2D story scenes (inserted into lufthansa.mjs before caption()) ----------
const MASK = {skin: '#16181c', hair: '#16181c', shirt: '#1f232a', pants: '#171a1f', shoe: '#0b0c0e', jacket: '#23272e', tie: '#23272e'};
const WORK = {skin: '#d6a985', hair: '#3a2a1c', shirt: '#6f86a6', pants: '#39404c', shoe: '#14161a'};
const WORK2 = {skin: '#e2b896', hair: '#6b4a2a', shirt: '#8a9bb3', pants: '#3d4452', shoe: '#14161a'};
const MGR = {skin: '#dcae8c', hair: '#8a6a45', shirt: '#e6e1d6', pants: '#2c3038', shoe: '#111', jacket: '#4a4f58', tie: '#5a2a24'};
const GENT = {skin: '#d9a982', hair: '#2b2018', shirt: '#e8e4dc', pants: '#2a2522', shoe: '#0d0f12', jacket: '#3d322b', tie: '#8a6a2a'};
const HOOD = {skin: '#cf9f7c', hair: '#1c1512', shirt: '#d8d2c6', pants: '#2a2d33', shoe: '#0d0f12', jacket: '#55493d', tie: '#2a2d33'};
const WIFE = {skin: '#e3b897', hair: '#a5672f', shirt: '#b05a7a', pants: '#b05a7a', shoe: '#2a1a1a'};
const ILL = (c) => mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right');
function gun(c, h, f = 1) { const [x, y] = h; c.save(); c.translate(x, y); c.scale(f, 1); c.fillStyle = '#0a0b0d'; c.fillRect(-4, -10, 46, 14); c.fillRect(-4, -10, 12, 30); c.restore(); }
function masked(c, x, y, h, pose, o = {}) {
  const r = actor(c, x, y, h, pose, MASK, {...o, noFace: true}); const f = o.face === 'left' ? -1 : 1; const hr = h * 0.072;
  c.fillStyle = '#c9a184'; c.beginPath(); c.roundRect(r.head[0] - hr * 0.2 + hr * 0.25 * f - hr * 0.35, r.head[1] - hr * 0.28, hr * 0.95, hr * 0.32, hr * 0.15); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(r.head[0] + hr * 0.45 * f, r.head[1] - hr * 0.12, hr * 0.1, 0, 7); c.fill();
  if (o.gun) gun(c, r.hand, f); return r;
}
function seat(c, x, y, h, face = 'right') { const f = face === 'left' ? -1 : 1; c.fillStyle = '#3b2f25'; c.fillRect(x - h * 0.16 * f - (f < 0 ? h * 0.3 : 0), y - h * 0.27, h * 0.3, h * 0.045); c.fillRect(x - h * 0.15 * f - (f < 0 ? h * 0.03 : 0), y - h * 0.27, h * 0.03, h * 0.27); c.fillRect(x + h * 0.11 * f - (f < 0 ? h * 0.03 : 0), y - h * 0.27, h * 0.03, h * 0.27); c.fillRect(x - h * 0.17 * f - (f < 0 ? h * 0.035 : 0), y - h * 0.62, h * 0.035, h * 0.36); }
function dim(c, v) { if (v.dim) { c.fillStyle = 'rgba(6,6,8,0.55)'; c.fillRect(0, 0, W, H); } }
function sodium(c, x, y, r = 520, a = 0.28) { const g = c.createRadialGradient(x, y, 10, x, y + r * 0.4, r); g.addColorStop(0, `rgba(255,170,80,${a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(x - r, y - 40, r * 2, r * 1.6); c.fillStyle = '#ffcf8a'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); }
function jumbo(c, x, y, s, {lights = true, flip = false, lt = 0} = {}) { // 747 side view
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.fillStyle = '#cfd3d8';
  c.beginPath(); c.moveTo(-520, 0); c.quadraticCurveTo(-560, -10, -540, -40); c.lineTo(-360, -70); c.quadraticCurveTo(-300, -130, -200, -120); c.lineTo(-60, -80); c.lineTo(420, -70); c.lineTo(560, -210); c.lineTo(620, -210); c.lineTo(600, -60); c.quadraticCurveTo(560, 0, 480, 10); c.lineTo(-460, 20); c.closePath(); c.fill();
  c.fillStyle = '#1f3b66'; c.fillRect(-480, -40, 960, 12); c.fillStyle = '#e5b73b'; c.beginPath(); c.arc(588, -150, 26, 0, 7); c.fill();
  c.fillStyle = '#9aa0a6'; c.beginPath(); c.moveTo(-80, -20); c.lineTo(160, -20); c.lineTo(20, 110); c.lineTo(-80, 110); c.closePath(); c.fill(); c.fillStyle = '#7b8189'; c.fillRect(-40, 40, 110, 34); c.fillRect(100, 10, 90, 30);
  c.fillStyle = '#2a3340'; for (let i = 0; i < 22; i++) c.fillRect(-320 + i * 32, -56, 12, 12); c.fillRect(-250, -108, 70, 18);
  c.fillStyle = '#222'; c.fillRect(-380, 20, 10, 40); c.fillRect(40, 20, 12, 40); c.beginPath(); c.arc(-375, 62, 14, 0, 7); c.arc(46, 62, 16, 0, 7); c.fill();
  if (lights) { c.fillStyle = (lt * 2) % 1 < 0.15 ? '#ff4a3a' : '#5a1a14'; c.beginPath(); c.arc(-100, -90, 7, 0, 7); c.fill(); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(-540, -10, 9, 0, 7); c.fill(); }
  c.restore();
}
function cargoBldg(c, x, w, lt) { c.fillStyle = '#1a2230'; c.fillRect(x, 470, w, 450); c.fillStyle = '#232d3e'; c.fillRect(x, 470, w, 18);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#10151d'; c.fillRect(x + 60 + i * (w - 120) / 4, 700, (w - 120) / 4 - 40, 220); c.fillStyle = '#2a3445'; for (let k = 0; k < 8; k++) c.fillRect(x + 60 + i * (w - 120) / 4, 708 + k * 26, (w - 120) / 4 - 40, 3); }
  c.fillStyle = '#f2c94c'; c.font = '700 44px "Oswald"'; c.textAlign = 'left'; c.fillText('LUFTHANSA CARGO', x + 60, 545); c.fillStyle = '#c9ced4'; c.font = '700 30px "Oswald"'; c.fillText('BLDG 261', x + 60, 600);
  for (let i = 0; i < 6; i++) { c.fillStyle = (i * 7 + Math.floor(lt)) % 5 ? 'rgba(255,220,150,0.55)' : 'rgba(255,220,150,0.15)'; c.fillRect(x + w - 380 + (i % 3) * 110, 520 + Math.floor(i / 3) * 70, 70, 40); } }
function van(c, x, y, s = 1, {doors = 0, lights = true} = {}) { c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#0c0d10'; c.beginPath(); c.roundRect(-260, -230, 470, 220, 18); c.fill(); c.beginPath(); c.moveTo(210, -170); c.lineTo(300, -120); c.lineTo(310, -10); c.lineTo(210, -10); c.closePath(); c.fill();
  c.fillStyle = '#2e3a4a'; c.beginPath(); c.moveTo(220, -160); c.lineTo(285, -122); c.lineTo(285, -90); c.lineTo(220, -90); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(-250, -200, 450, 6);
  c.fillStyle = '#1b1d22'; c.fillRect(-270, -20, 590, 18); c.fillStyle = '#050506'; c.beginPath(); c.arc(-160, 0, 46, 0, 7); c.arc(200, 0, 46, 0, 7); c.fill(); c.fillStyle = '#555'; c.beginPath(); c.arc(-160, 0, 16, 0, 7); c.arc(200, 0, 16, 0, 7); c.fill();
  if (lights) { const g = c.createRadialGradient(320, -60, 4, 520, -40, 260); g.addColorStop(0, 'rgba(255,245,210,0.5)'); g.addColorStop(1, 'rgba(255,245,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(310, -70); c.lineTo(760, -180); c.lineTo(760, 60); c.closePath(); c.fill(); c.fillStyle = '#fff3c8'; c.fillRect(300, -78, 14, 22); }
  c.fillStyle = '#c0392b'; c.fillRect(-268, -190, 10, 26);
  if (doors > 0) { c.fillStyle = '#16181d'; c.fillRect(-260 - 120 * doors, -226, 120 * doors, 212); c.fillStyle = '#2a2015'; c.fillRect(-255, -222, 30, 200); }
  c.restore(); }
function sedan(c, x, y, s = 1, col = '#4a3b2a', {trunk = 0, pink = false} = {}) { c.save(); c.translate(x, y); c.scale(s, s); const k = pink ? '#e58fb5' : col;
  c.fillStyle = k; c.beginPath(); c.moveTo(-330, -20); c.lineTo(-320, -95); c.lineTo(-170, -105); c.lineTo(-100, -175); c.lineTo(110, -175); c.lineTo(190, -105); c.lineTo(330, -95); c.lineTo(340, -20); c.closePath(); c.fill();
  if (pink) { c.beginPath(); c.moveTo(-330, -95); c.lineTo(-380, -130); c.lineTo(-330, -105); c.fill(); }
  c.fillStyle = '#9db3c9'; c.fillRect(-85, -160, 85, 52); c.fillRect(10, -160, 90, 52); c.fillStyle = pink ? '#f3f0ea' : '#888'; c.fillRect(-335, -40, 680, 10);
  c.fillStyle = '#060607'; c.beginPath(); c.arc(-200, -10, 42, 0, 7); c.arc(210, -10, 42, 0, 7); c.fill(); c.fillStyle = '#bbb'; c.beginPath(); c.arc(-200, -10, 16, 0, 7); c.arc(210, -10, 16, 0, 7); c.fill();
  if (trunk) { c.save(); c.translate(-320, -100); c.rotate(-1.1 * trunk); c.fillStyle = k; c.fillRect(0, -8, 150, 16); c.restore(); c.fillStyle = '#0b0b0d'; c.fillRect(-325, -100, 140, 40); }
  c.restore(); }
function carton(c, x, y, s = 1, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.fillStyle = '#b88d5a'; c.fillRect(-40, -34, 80, 68); c.fillStyle = '#9c7446'; c.fillRect(-40, -34, 80, 10); c.fillStyle = 'rgba(40,30,20,0.6)'; c.fillRect(-4, -34, 8, 68); c.restore(); }
function roomBg(c, col = '#2b2f36', floor = '#1a1c20') { concrete(c, col); c.fillStyle = floor; c.fillRect(0, 900, W, 180); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, 892, W, 8); }
function wallClock(c, x, y, r, hh, mm) { c.fillStyle = '#e8e4dc'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 5; c.stroke(); const ha = ((hh % 12) + mm / 60) / 12 * 6.283, ma = mm / 60 * 6.283; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); c.stroke(); c.strokeStyle = RED; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ma) * r * 0.8, y - Math.cos(ma) * r * 0.8); c.stroke(); }
function card(c, x, y, name, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 20; c.fillStyle = o.hi ? '#f7efe0' : '#e9e2d2'; c.fillRect(-120, -150, 240, 300); c.shadowColor = 'transparent';
  c.fillStyle = '#b9b1a0'; c.fillRect(-100, -130, 200, 190); headShape(c, 0, -30, 0.85, {hair: '#2a1c12', skin: o.hi ? '#c9a184' : '#a7998a', eyes: 'open'}); c.fillStyle = '#4b4f57'; c.fillRect(-90, 40, 180, 20);
  c.font = `700 ${name.length > 12 ? 26 : 32}px "Oswald"`; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(name, 0, 110);
  c.fillStyle = '#c0392b'; c.beginPath(); c.arc(0, -140, 10, 0, 7); c.fill(); c.restore(); }

const BOARD = [['STACKS EDWARDS', 'DEAD'], ['MARTIN KRUGMAN', 'MISSING'], ['TOMMY DESIMONE', 'MISSING'], ['LOUIS CAFORA', 'MISSING'], ['JOE MANRI', 'DEAD'], ['ROBERT McMAHON', 'DEAD'], ['PAOLO LiCASTRI', 'DEAD'], ['RICHARD EATON', 'DEAD']];

Object.assign(S, {
  l_airport: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = 'rgba(255,190,120,0.06)'; c.fillRect(0, 600, W, 120);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,${200 + (i % 3) * 20},150,${0.3 + 0.3 * ((i * 7) % 3) / 3})`; c.fillRect((i * 151) % W, 640 + (i % 4) * 8, 4, 3); }
    c.fillStyle = '#0f131a'; c.fillRect(140, 330, 60, 380); c.fillStyle = '#18202b'; c.beginPath(); c.moveTo(90, 330); c.lineTo(250, 330); c.lineTo(230, 260); c.lineTo(110, 260); c.closePath(); c.fill(); c.fillStyle = 'rgba(140,220,200,0.45)'; c.fillRect(115, 270, 110, 40);
    cargoBldg(c, 1060, 820, lt); c.fillStyle = '#121418'; c.fillRect(0, 920, W, 160); c.fillStyle = '#1f2228'; c.fillRect(0, 910, W, 10);
    for (let i = 0; i < 26; i++) { const x = (i * 80 + lt * 30) % (W + 80) - 40; c.fillStyle = (Math.floor(lt * 3) + i) % 3 ? 'rgba(90,150,255,0.9)' : 'rgba(90,150,255,0.35)'; c.beginPath(); c.arc(x, 990, 5, 0, 7); c.fill(); }
    if (v.plane) { const p = clamp01(lt / Math.max(3, d)); if (v.land) jumbo(c, lerp(-500, 900, p), lerp(260, 820, easeOut(p)), 0.55, {lt}); else jumbo(c, lerp(-600, 700, p), 860, 0.6, {lt}); }
    sodium(c, 980, 420, 420, 0.18); dim(c, v); ILL(c); overline(c, v.caption, lt, 160); },
  l_van: (c, lt, v, d) => { night(c, 0, lt); cargoBldg(c, 380, 1300, lt); c.fillStyle = '#131518'; c.fillRect(0, 920, W, 160); c.fillStyle = '#25282d'; c.fillRect(0, 912, W, 10); sodium(c, 300, 300, 560, 0.25);
    let x; if (v.leave) { x = lerp(900, 2500, easeIn(clamp01((lt - 0.3) / Math.max(1.5, d - 0.6)))); if (v.buick) sedan(c, x - 700, 990, 0.8, '#3c4a3a'); }
    else if (v.stop || v.parked) x = v.stop ? lerp(-400, 900, easeOut(clamp01(lt / 1.6))) : 900; else x = lerp(-500, 2400, clamp01(lt / Math.max(3, d)));
    van(c, x, 990, 1, {doors: v.hostage ? 1 : 0, lights: !v.parked});
    if (v.crew && lt > 1.6) for (let i = 0; i < 4; i++) { const q = clamp01((lt - 1.7 - i * 0.3) / 2); if (q > 0) masked(c, lerp(1000, 1500 + i * 70, q), 960, 300, POSES.walk(lt * 6 + i), {gun: i % 2 === 0}); }
    if (v.hostage) { const q = clamp01((lt - 0.4) / 1.8); actor(c, lerp(1300, 760, q), 960, 310, q < 1 ? POSES.walk(lt * 4) : POSES.armsUp(), WORK, {face: 'left'}); masked(c, lerp(1460, 920, q), 960, 320, POSES.point(), {face: 'left', gun: true}); }
    if (v.inside) { const k = 0.5 + 0.5 * Math.sin(lt * 3); c.strokeStyle = `rgba(210,58,46,${0.5 + 0.4 * k})`; c.lineWidth = 6; c.beginPath(); c.roundRect(600, 720, 660, 320, 30); c.stroke(); }
    ILL(c); overline(c, v.caption, lt, 160); },
  l_gate: (c, lt, v, d) => { night(c, 0, lt); sodium(c, 1500, 200, 600, 0.22); c.fillStyle = '#121418'; c.fillRect(0, 900, W, 180);
    c.strokeStyle = 'rgba(170,180,190,0.35)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 34) { c.beginPath(); c.moveTo(x, 160); c.lineTo(x + 700, 900); c.moveTo(x + 700, 160); c.lineTo(x, 900); c.stroke(); }
    c.fillStyle = '#5a6068'; c.fillRect(0, 150, W, 14); c.fillRect(940, 150, 22, 760); c.fillRect(0, 880, W, 14);
    if (lt > 1.6) for (let i = 0; i < 3; i++) { const q = clamp01((lt - 1.6 - i * 0.35) / 2.2); if (q > 0) masked(c, lerp(1250, 2100, q), 1000, 360, POSES.walk(lt * 6 + i), {}); }
    const cut = v.cut ? clamp01((lt - 0.6) / 0.5) : 0; c.save(); c.translate(950, 520); c.strokeStyle = '#9aa0a6'; c.lineWidth = 12; for (let i = -3; i <= 3; i++) { if (cut >= 1 && i === 0) continue; c.beginPath(); c.ellipse(i * 34, 0, 22, 12, 0, 0, 7); c.stroke(); }
    const fall = cut >= 1 ? easeIn(clamp01((lt - 1.1) / 0.6)) * 380 : 0; c.translate(0, 30 + fall); c.rotate(fall / 300); c.fillStyle = '#b8902f'; c.beginPath(); c.roundRect(-40, 0, 80, 90, 10); c.fill(); c.strokeStyle = '#c9ced4'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 26, Math.PI, 0); c.stroke(); c.restore();
    if (v.cut) { const k = clamp01(lt / 0.6) - cut * 0.4; c.save(); c.translate(950 - 30 + 60 * (1 - k), 520); c.strokeStyle = '#d23a2e'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-500, -120 * (1 - cut * 0.7)); c.lineTo(-20, -6); c.moveTo(-500, 120 * (1 - cut * 0.7)); c.lineTo(-20, 6); c.stroke(); c.restore(); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_stairs: (c, lt, v, d) => { roomBg(c, '#23272d', '#16181b'); lamp(c, 1500, 140, lt, 420, 0.14 + 0.03 * Math.sin(lt * 13));
    c.fillStyle = '#353a42'; for (let i = 0; i < 12; i++) c.fillRect(300 + i * 100, 900 - i * 55, 110, 55 + i * 55); c.fillRect(1400, 295, 520, 605); c.fillStyle = '#41474f'; c.fillRect(1400, 295, 520, 10); c.strokeStyle = '#555c66'; c.lineWidth = 8; c.beginPath(); c.moveTo(300, 760); c.lineTo(1400, 155); c.stroke();
    if (v.look) { const w = clamp01(lt / 1.4); actor(c, lerp(-100, 230, w), 960, 340, w < 1 ? POSES.walk(lt * 4) : POSES.point(), WORK2, {}); const q = clamp01((lt - 1) / 1.8); const mx = lerp(1250, 900, q); masked(c, mx, 900 - (mx - 350) * 0.55, 300, POSES.walk(lt * 4), {face: 'left', gun: true}); }
    else for (let i = 0; i < 4; i++) { const q = ((lt * 0.18 + i * 0.22) % 1); masked(c, 350 + q * 1100, 900 - q * 605, 280, (i === 3 ? POSES.lookBack() : POSES.walk(lt * 5 + i)), {gun: i === 0}); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_lunch: (c, lt, v, d) => { const m = v.mode || 'sit'; roomBg(c, '#3a3a33', '#24231f'); lamp(c, 960, 110, lt, 520, 0.22);
    c.fillStyle = '#7d2a26'; c.fillRect(1560, 380, 170, 520); c.fillStyle = '#f0e2b6'; c.fillRect(1585, 410, 120, 200); c.fillStyle = '#222'; c.fillRect(1585, 640, 120, 40);
    const tm = v.clock ? v.clock.split(':').map(Number) : (m === 'free' ? [4, 32] : [3, 10]); wallClock(c, 400, 260, 70, tm[0], tm[1]);
    c.fillStyle = '#5b4a36'; c.fillRect(560, 700, 760, 34); c.fillRect(600, 734, 24, 170); c.fillRect(1260, 734, 24, 170); c.fillStyle = '#e8e4dc'; c.fillRect(700, 676, 30, 26); c.fillRect(1100, 676, 30, 26);
    const ws = [[680, WORK], [880, WORK2], [1080, WORK], [1240, WORK2]];
    ws.forEach(([x, st], i) => { let pose = i % 3 === 1 ? {...POSES.sitWork(0), ...POSES.read(), drop: 0.34, lLeg: POSES.sitWork(0).lLeg, rLeg: POSES.sitWork(0).rLeg} : POSES.sitWork(lt * 1.5 + i); if (m === 'hands' || m === 'enter') pose = lt > (m === 'enter' ? 1.4 : 0.3) ? POSES.armsUp() : pose; if (m === 'cuffs') pose = {...POSES.stand(), lArm: [-0.6, -0.4], rArm: [-0.6, -0.4]}; if (m === 'free') pose = i % 2 ? POSES.wave(lt) : POSES.shrug();
      if (m === 'sit' || m === 'grab') seat(c, x, 920, 330, i < 2 ? 'right' : 'left'); const r = actor(c, x, 920, 330, pose, st, {face: i < 2 ? 'right' : 'left'}); if (m === 'cuffs') { c.strokeStyle = '#d8dce0'; c.lineWidth = 4; c.beginPath(); c.arc(x - (i < 2 ? 46 : -46), 690, 10, 0, 7); c.stroke(); } });
    if (m === 'grab') { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H); const q = clamp01((lt - 0.4) / 1); actor(c, 900, 940, 400, q > 0.3 ? POSES.armsUp() : POSES.walk(lt * 4), WORK2, {}); masked(c, lerp(1500, 1060, easeOut(q)), 940, 410, POSES.reach(1), {face: 'left', gun: true}); }
    if (m === 'enter' || m === 'hands' || m === 'cuffs') { const q = m === 'enter' ? easeOut(clamp01(lt / 1.4)) : 1; masked(c, lerp(2050, 1480, q), 940, 380, POSES.point(), {face: 'left', gun: true}); masked(c, lerp(2200, 1700, q), 940, 380, POSES.stand(), {face: 'left', gun: true}); if (m === 'enter') actor(c, lerp(1900, 1380, q), 940, 360, POSES.walk(lt * 4), WORK2, {face: 'left'}); }
    if (m === 'free') { c.fillStyle = '#222'; c.fillRect(300, 480, 60, 90); const k = (lt * 2) % 1; c.strokeStyle = `rgba(217,194,122,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.arc(330, 500, 40 + k * 70, -0.9, 0.9); c.stroke(); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_lure: (c, lt, v, d) => { roomBg(c, '#2d3138', '#1b1d21'); lamp(c, 700, 130, lt, 480, 0.2);
    if (v.phone) { c.fillStyle = '#2a2a2a'; c.fillRect(820, 420, 70, 110); actor(c, 760, 940, 420, POSES.phone(), WORK2, {}); masked(c, 1080, 940, 430, POSES.point(), {face: 'left', gun: true}); const k = (lt * 1.6) % 1; c.strokeStyle = `rgba(217,194,122,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.arc(855, 440, 50 + k * 120, -2.3, -0.8); c.stroke(); }
    else if (v.walk) { const q = clamp01(lt / Math.max(1.5, d - 0.6)); c.fillStyle = '#121418'; c.fillRect(1500, 360, 220, 540); actor(c, lerp(200, 1380, q), 940, 420, q < 1 ? POSES.walk(lt * 5) : (v.guns ? POSES.armsUp() : POSES.stand()), MGR, {});
      if (v.guns && q > 0.6) { masked(c, 1620, 940, 430, POSES.point(), {face: 'left', gun: true}); masked(c, 1800, 940, 430, POSES.point(), {face: 'left', gun: true}); } }
    else { c.fillStyle = '#4a3f2e'; c.fillRect(600, 640, 700, 34); c.fillRect(630, 674, 26, 230); c.fillRect(1250, 674, 26, 230); c.fillStyle = '#e8e4dc'; for (let i = 0; i < 4; i++) c.fillRect(700 + i * 70, 620 - i * 3, 60, 20); seat(c, 960, 940, 420); actor(c, 960, 940, 420, POSES.type(lt * 2), MGR, {}); c.fillStyle = '#222'; c.fillRect(1180, 600, 70, 40); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_vault: (c, lt, v, d) => {
    if (v.plan) { c.fillStyle = '#123150'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      const p = easeOut(clamp01(lt / 1.6)); c.strokeStyle = '#e8f0f8'; c.lineWidth = 5; c.strokeRect(560, 300, 800 * p, 400 * p); c.lineWidth = 12; c.strokeStyle = '#f2c94c'; c.beginPath(); c.moveTo(560, 450); c.lineTo(560, 550); c.stroke(); c.strokeStyle = RED; c.beginPath(); c.moveTo(1360, 450); c.lineTo(1360, 550); c.stroke();
      const t = (k) => clamp01((lt - k) / 0.4); mono(c, 'DOOR 1', 470, 430, 30, '#f2c94c', t(0.8), 'center', true); mono(c, 'VAULT ROOM ~10 × 20 FT', 960, 510, 34, '#e8f0f8', t(1.2), 'center', true); mono(c, 'DOOR 2 → ALARM', 1500, 430, 30, RED, t(1.6), 'center', true);
      for (let i = 0; i < 10; i++) carton(c, 640 + (i % 5) * 140, 600 + Math.floor(i / 5) * 70, 0.9, t(1.8) * 0.8); mono(c, 'SCHEMATIC · ILLUSTRATION', W / 2, 820, 28, '#9fb4c8', 1, 'center', true); overline(c, v.caption, lt, 160, '#e8f0f8'); return; }
    roomBg(c, '#2a2d31', '#18191c'); lamp(c, 960, 110, lt, 460, 0.18);
    const op = v.open || 0, swing = op ? easeOut(clamp01((lt - 0.3) / 1.4)) : 0; const ox = 520, ow = 880, oy = 220, oh = 680;
    c.fillStyle = '#0c0d10'; c.fillRect(ox, oy, ow, oh);
    if (op) { const g = c.createRadialGradient(960, 520, 20, 960, 520, 520); g.addColorStop(0, v.glow ? 'rgba(255,214,120,0.5)' : 'rgba(255,240,210,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ox, oy, ow, oh);
      if (!v.empty) for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) carton(c, 640 + k * 108, 840 - r * 74, 1.15, swing);
      else { c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 30; i++) c.fillRect(ox + (i * 97) % ow, oy + (i * 61 + lt * 20) % oh, 3, 3); big(c, '?', 960, 640, 260, RED, clamp01((lt - 0.8) / 0.5), 4); }
      c.fillStyle = '#3d4148'; c.fillRect(1240, 300, 120, 560); c.fillStyle = op === 2 ? '#7a2a24' : '#4a4f58'; c.fillRect(1250, 310, 100, 540);
      const on = v.alarm && (lt * 4) % 1 < 0.5; c.fillStyle = on ? '#ff3a2e' : '#5a1a14'; c.beginPath(); c.arc(1300, 270, 18, 0, 7); c.fill(); if (on) { c.fillStyle = 'rgba(255,40,30,0.12)'; c.fillRect(0, 0, W, H); }
      mono(c, 'DOOR 2', 1300, 900 + 40, 26, op === 2 ? RED : MUT, 1, 'center', true); }
    c.save(); c.translate(ox, oy); c.scale(1 - swing * 0.85, 1); c.fillStyle = '#6b7079'; c.fillRect(0, 0, ow, oh); c.fillStyle = '#7d828b'; c.fillRect(30, 30, ow - 60, oh - 60); c.fillStyle = '#585c64'; c.beginPath(); c.arc(ow / 2, oh / 2, 110, 0, 7); c.fill();
    c.save(); c.translate(ow / 2, oh / 2); c.rotate(swing * 3); c.strokeStyle = '#c9ced4'; c.lineWidth = 16; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 2.09) * 90, Math.sin(i * 2.09) * 90); c.stroke(); } c.restore(); c.restore();
    if (v.walkers) { const q = clamp01(lt / Math.max(1.6, d - 0.6)); actor(c, lerp(1950, 1480, q), 960, 400, q < 1 ? POSES.walk(lt * 4) : POSES.reach(0.8), MGR, {face: 'left'}); masked(c, lerp(2150, 1700, q), 960, 410, POSES.point(), {face: 'left', gun: true}); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_cartons: (c, lt, v, d) => { roomBg(c, '#24262a', '#16171a'); lamp(c, 960, 100, lt, 520, 0.2); const n = v.n || 72;
    if (v.load) { van(c, 1450, 990, 0.9, {doors: 1, lights: false}); const k = Math.floor(counter(lt, n, Math.max(1.5, d - 0.8))); for (let i = 0; i < 6; i++) { const q = ((lt * 0.7 + i / 6) % 1); carton(c, lerp(300, 1120, q), 760 - Math.sin(q * 3.14) * 160, 1.1); }
      for (let i = 0; i < 2; i++) masked(c, lerp(260, 1000, (lt * 0.3 + i * 0.5) % 1), 960, 340, POSES.carry(), {}); big(c, String(k), 380, 300, 170, TXT, 1, 4); mono(c, 'CARTONS LOADED', 380, 370, 32, GOLD, 1, 'center', true); ILL(c); overline(c, v.caption, lt, 110); return; }
    const k = v.carry ? n : Math.floor(counter(lt, n, Math.min(2.2, d * 0.6))); for (let i = 0; i < k; i++) carton(c, 420 + (i % 12) * 98, 860 - Math.floor(i / 12) * 72, 1.1, v.ghost ? 0.4 : 1);
    if (v.carry) for (let i = 0; i < 3; i++) { const q = ((lt * 0.25 + i / 3) % 1); const r = masked(c, lerp(300, 2000, q), 960, 360, POSES.carry(), {alpha: v.ghost ? 0.4 : 1}); carton(c, r.hand[0] + 20, r.hand[1] - 40, 1, v.ghost ? 0.4 : 1); }
    c.save(); c.shadowColor = '#000'; c.shadowBlur = 30; big(c, String(k), W / 2, 360, 170, TXT, 1, 4); c.restore(); if (!v.carry) mono(c, 'CARTONS OF CASH', W / 2, 420, 34, GOLD, 1, 'center', true); ILL(c); overline(c, v.caption, lt, 110); },
  l_bills: (c, lt, v, d) => { c.fillStyle = '#121510'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) bill(c, 300 + (i % 4) * 440, 300 + Math.floor(i / 4) * 230, ((i * 13) % 9 - 4) / 40, 3);
    const p = clamp01((lt - 0.6) / 1.2); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(560, 420, 800, 200); mono(c, 'SERIAL Nos. RECORDED:', 960, 490, 40, TXT, 1, 'center', true); big(c, 'NONE', 960, 590, 90, RED, p, 6); ILL(c); overline(c, v.caption, lt, 110); },
  l_jewels: (c, lt, v, d) => { c.fillStyle = '#16080c'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a0f1c'; c.beginPath(); c.roundRect(360, 300, 1200, 560, 30); c.fill();
    for (let i = 0; i < 22; i++) { const x = 460 + (i * 211) % 1000, y = 380 + (i * 137) % 420, s = 14 + (i % 4) * 8; const tw = 0.5 + 0.5 * Math.sin(lt * 4 + i * 1.7); c.fillStyle = i % 3 ? '#d9c27a' : '#cfe8ff'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.8, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.8, y); c.closePath(); c.fill();
      c.strokeStyle = `rgba(255,255,255,${tw})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * 1.6 * tw, y); c.lineTo(x + s * 1.6 * tw, y); c.moveTo(x, y - s * 1.6 * tw); c.lineTo(x, y + s * 1.6 * tw); c.stroke(); }
    c.strokeStyle = '#c9a74a'; c.lineWidth = 6; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const x = 480 + i * 24, y = 640 + k * 50 + Math.sin(i * 0.4 + k) * 30; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } ILL(c); overline(c, v.caption, lt, 160); },
  l_news: (c, lt, v, d) => S.g_news(c, lt, v, d),
  l_spend: (c, lt, v, d) => { if (v.gone) { night(c, 0, lt); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#1e2026' : '#23252b'; c.fillRect(i * 330, 360 + (i % 3) * 60, 320, 600); c.fillStyle = 'rgba(255,220,150,0.25)'; c.fillRect(i * 330 + 60, 440 + (i % 3) * 60, 60, 80); } c.fillStyle = '#16181d'; c.fillRect(0, 920, W, 160); lamp(c, 400, 380, lt, 360, 0.2); sedan(c, 1000, 980, 1, null, {pink: true}); c.fillStyle = 'rgba(8,8,12,0.45)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(180,140,90,0.6)'; c.fillRect((i * 173 + lt * 40) % W, (i * 89 + lt * 120) % 900, 10, 6); } ILL(c); overline(c, v.caption, lt, 160); return; }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3e4a63'); g.addColorStop(1, '#a98d72'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#2b2a2c'; c.fillRect(0, 300, W, 620); for (let i = 0; i < 8; i++) { c.fillStyle = '#f0d9a0'; c.fillRect(120 + i * 230, 380, 120, 160); c.fillStyle = '#c9a74a'; c.fillRect(120 + i * 230, 360, 120, 16); }
    c.fillStyle = '#4a4d53'; c.fillRect(0, 920, W, 160);
    if (v.pink) { const p = easeOut(clamp01(lt / 1.8)); sedan(c, lerp(-400, 820, p), 1000, 1.05, null, {pink: true}); if (p > 0.95) { actor(c, 1360, 960, 330, POSES.wave(lt), WIFE, {face: 'left'}); actor(c, 1520, 960, 360, POSES.handshake(), GENT, {face: 'left'}); } }
    else { sedan(c, 700, 1000, 1, '#2c3b55'); for (let i = 0; i < 3; i++) actor(c, 1180 + i * 200, 960, 360, (i === 1 ? POSES.carry() : POSES.walk(lt * 4 + i)), [GENT, HOOD, GENT][i], {face: 'left'}); for (let i = 0; i < 14; i++) { const q = (lt * 0.5 + i / 14) % 1; bill(c, 1300 + Math.sin(i * 3) * 300, lerp(200, 900, q), lt * 2 + i, 0.9); } }
    ILL(c); overline(c, v.caption, lt, 160); },
  l_board: (c, lt, v, d) => { c.fillStyle = '#5c3f24'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a44'; c.fillRect(70, 70, 1780, 940); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(60,40,20,0.18)'; c.fillRect((i * 197) % 1780 + 70, (i * 331) % 940 + 70, 4, 4); }
    const n = 8, marks = v.marks ?? 0; const pos = (i) => [250 + (i % 4) * 470, 330 + Math.floor(i / 4) * 400];
    c.save(); c.translate(W / 2, 520); c.fillStyle = '#efe9dc'; c.fillRect(-150, -60, 300, 120); c.font = '700 40px "Oswald"'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('THE HEIST', 0, -6); c.font = '400 24px "Courier Prime"'; c.fillText('JFK · DEC 11, 1978', 0, 32); c.restore();
    c.strokeStyle = '#b02a20'; c.lineWidth = 3; for (let i = 0; i < n; i++) { const [x, y] = pos(i); c.beginPath(); c.moveTo(W / 2, 520); c.lineTo(x, y); c.stroke(); }
    for (let i = 0; i < n; i++) { const [x, y] = pos(i); const [a] = rise(lt, 0.05 * i); c.save(); c.globalAlpha *= a; card(c, x, y, BOARD[i][0], {hi: v.hi === i, rot: ((i * 37) % 7 - 3) / 100}); c.restore();
      if (v.hi === i) { c.strokeStyle = `rgba(210,58,46,${0.6 + 0.4 * Math.sin(lt * 5)})`; c.lineWidth = 8; c.strokeRect(x - 130, y - 160, 260, 320); }
      if (i < marks) { const f0 = v.from ?? marks - 1; const fresh = i >= f0 && !v.q; stamp(c, BOARD[i][1], x, y + 20, fresh ? lt - 0.7 - (i - f0) * Math.min(0.45, (d - 1.5) / Math.max(1, marks - f0)) : 5, {size: 58, rot: -12}); } }
    if (v.hill) { const [a, dy] = rise(lt, 0.8); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, H); c.restore(); card(c, W / 2, 540 + dy, 'HENRY HILL', {hi: true}); mono(c, 'STILL ALIVE', W / 2, 760, 40, GOLD, a, 'center', true); }
    if (v.q) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); big(c, '?', W / 2, 640, 320, RED, clamp01((lt - 0.4) / 0.5), 4); }
    if (v.caption) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(W / 2 - 560, 925, 1120, 60); } overline(c, v.caption, lt, 968, TXT); },
  l_court: (c, lt, v, d) => { c.fillStyle = '#3a2a1c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#43301f' : '#3d2c1d'; c.fillRect(i * 160, 0, 160, 700); }
    const jr = actor(c, 960, 600, 360, POSES.stand(), {skin: '#d9ab86', hair: '#bbb', shirt: '#111', pants: '#111', shoe: '#111', jacket: '#0c0c0e', tie: '#0c0c0e'}, {});
    c.fillStyle = '#5a3f26'; c.fillRect(560, 400, 800, 300); c.fillStyle = '#6b4c2e'; c.fillRect(540, 380, 840, 30); c.fillStyle = '#d9c27a'; c.beginPath(); c.arc(960, 520, 50, 0, 7); c.fill(); c.fillStyle = '#5a3f26'; c.beginPath(); c.arc(960, 520, 36, 0, 7); c.fill();
    c.fillStyle = '#2a1d12'; c.fillRect(0, 700, W, 380);
    if (v.witness) { c.fillStyle = '#6b4c2e'; c.fillRect(1380, 560, 300, 200); actor(c, 1530, 640, 280, POSES.argue(lt), HOOD, {face: 'left'}); const k = (lt * 1.2) % 1; c.strokeStyle = `rgba(217,194,122,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.arc(1480, 420, 40 + k * 100, 2.4, 3.9); c.stroke(); }
    if (v.defence) actor(c, 1300, 1000, 420, POSES.point(), {...GENT, jacket: '#22262e'}, {face: 'left'});
    c.fillStyle = '#4a3420'; c.fillRect(300, 800, 700, 40); c.fillRect(330, 840, 30, 240); c.fillRect(940, 840, 30, 240);
    seat(c, 560, 1000, 400); seat(c, 780, 1000, 400); actor(c, 560, 1000, 400, POSES.sitWork(v.silent ? 0 : lt), {...GENT, hair: v.stamp === 'NOT GUILTY' ? '#c9c9c9' : '#2b2018'}, {face: 'right'}); actor(c, 780, 1000, 400, {...POSES.sitWork(0), ...POSES.read(), drop: 0.34, lLeg: POSES.sitWork(0).lLeg, rLeg: POSES.sitWork(0).rLeg}, {...GENT, jacket: '#22262e'}, {face: 'right'});
    if (v.silent) { c.fillStyle = 'rgba(239,233,220,0.95)'; c.beginPath(); c.roundRect(420, 470, 160, 90, 18); c.fill(); big(c, '...', 500, 535, 60, INK, 1, 2); }
    const gv = clamp01((lt - 0.6) / 0.25); c.save(); c.translate(1120, 370); c.rotate(-0.8 + gv * 0.8); c.fillStyle = '#5a3a1e'; c.fillRect(0, -12, 90, 24); c.fillRect(80, -30, 40, 60); c.restore();
    if (v.stamp) stamp(c, v.stamp, W / 2, 620, lt - 1.0, {size: v.stamp.length > 8 ? 120 : 150, rot: -8});
    ILL(c); overline(c, v.caption, lt, 110, TXT); },
  l_bookie: (c, lt, v, d) => { roomBg(c, '#2c2620', '#1a1612'); lamp(c, 960, 260, lt, 560, 0.3); for (let i = 0; i < 8; i++) { const q = (lt * 0.15 + i / 8) % 1; c.fillStyle = `rgba(200,200,200,${0.08 * (1 - q)})`; c.beginPath(); c.arc(900 + Math.sin(i + lt) * 60, 600 - q * 400, 30 + q * 60, 0, 7); c.fill(); }
    c.fillStyle = '#245c3a'; c.fillRect(520, 640, 880, 40); c.fillStyle = '#3b2a1d'; c.fillRect(560, 680, 30, 220); c.fillRect(1330, 680, 30, 220);
    for (let i = 0; i < 9; i++) { c.save(); c.translate(640 + i * 80, 630); c.rotate(((i * 13) % 7 - 3) / 20); c.fillStyle = '#efe9dc'; c.fillRect(-30, -12, 60, 24); c.restore(); }
    seat(c, 760, 940, 400); actor(c, 760, 940, 400, v.whisper ? {...POSES.sitWork(0), lean: 0.4} : {...POSES.sitWork(0), rArm: POSES.phone().rArm}, WORK, {}); const kr = actor(c, 1220, 940, 420, v.ask ? POSES.point() : POSES.argue(lt), HOOD, {face: 'left'});
    mono(c, 'WERNER', 760, 1010, 26, MUT, 1, 'center', true); mono(c, 'KRUGMAN', 1220, 1010, 26, MUT, 1, 'center', true);
    if (v.dice) for (let i = 0; i < 2; i++) { const q = clamp01(lt / 1.2); c.save(); c.translate(lerp(600, 960 + i * 60, q), 600 - Math.abs(Math.sin(q * 9)) * 80 * (1 - q)); c.rotate(lt * 8 * (1 - q)); c.fillStyle = '#efe9dc'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#111'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.restore(); }
    if (v.debt) { const n = counter(lt, v.debt, 1.4); c.save(); c.shadowColor = '#000'; c.shadowBlur = 30; big(c, '$' + fmt(n), 960, 300, 150, RED, 1, 4); c.restore(); mono(c, 'OWED', 960, 360, 36, TXT, clamp01(lt - 0.6), 'center', true); }
    if (v.whisper) bubble(c, 'THE LUFTHANSA VAULT ...', 960, 300, lt, 0.5);
    if (v.ask) { c.fillStyle = '#222'; c.fillRect(kr.hand[0] - 10, kr.hand[1] - 40, 24, 60); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_cargo: (c, lt, v, d) => { roomBg(c, '#2a2f36', '#1c1f24'); c.fillStyle = '#0e1116'; c.fillRect(1240, 180, 600, 720); c.fillStyle = '#152033'; c.fillRect(1260, 200, 560, 520); jumbo(c, 1700, 600, 0.45, {lt});
    for (let i = 0; i < 4; i++) lamp(c, 200 + i * 300, 90, lt, 300, 0.12);
    const crates = [[260, 820], [420, 820], [580, 820], [340, 700], [500, 700], [900, 820], [1060, 820], [980, 700]];
    crates.forEach(([x, y], i) => { const a = v.missing ? 1 - clamp01((lt - 0.5 - i * 0.3) / 0.4) * (i % 2) : 1; c.save(); c.globalAlpha *= a; c.fillStyle = '#7a5c3a'; c.fillRect(x - 70, y - 55, 140, 110); c.strokeStyle = '#5a4028'; c.lineWidth = 6; c.strokeRect(x - 70, y - 55, 140, 110); c.beginPath(); c.moveTo(x - 70, y - 55); c.lineTo(x + 70, y + 55); c.stroke();
      if (v.cash && i === 6) { c.fillStyle = `rgba(255,214,120,${0.35 + 0.25 * Math.sin(lt * 4)})`; c.fillRect(x - 90, y - 75, 180, 150); c.font = '700 22px "Oswald"'; c.fillStyle = '#111'; c.textAlign = 'center'; c.fillText('U.S. CURRENCY', x, y + 8); } c.restore(); });
    const fx = lerp(-300, 700, ((lt * 0.12) % 1)); c.fillStyle = '#c9a238'; c.fillRect(fx, 840, 160, 70); c.fillRect(fx + 110, 740, 20, 110); c.fillStyle = '#222'; c.beginPath(); c.arc(fx + 30, 915, 20, 0, 7); c.arc(fx + 130, 915, 20, 0, 7); c.fill();
    const wr = actor(c, 780, 940, 360, v.who ? POSES.walk(lt * 3) : POSES.dig(lt * 3), WORK, {}); if (v.who) { c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(wr.head[0], wr.head[1], 46, 0, 7); c.stroke(); mono(c, v.who, wr.head[0], wr.head[1] - 70, 30, GOLD, clamp01(lt - 0.4), 'center', true); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_truck: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#15171b'; c.fillRect(0, 880, W, 200); c.fillStyle = '#e8d27a'; for (let i = 0; i < 10; i++) c.fillRect(i * 220 - ((lt * 60) % 220), 975, 110, 8);
    c.fillStyle = '#8a8f96'; c.fillRect(300, 480, 820, 400); c.fillStyle = '#c0392b'; c.fillRect(1120, 600, 280, 280); c.fillStyle = '#9db3c9'; c.fillRect(1250, 630, 120, 100); c.fillStyle = '#060607'; for (const x of [400, 600, 1000, 1300]) { c.beginPath(); c.arc(x, 890, 46, 0, 7); c.fill(); }
    actor(c, 1520, 920, 360, POSES.armsUp(), WORK2, {face: 'left'}); masked(c, 1760, 920, 380, POSES.point(), {face: 'left', gun: true}); sedan(c, 1700, 1060, 0.7, '#2b2b30');
    stamp(c, 'HIJACKED', 700, 640, lt - 0.9, {size: 110, rot: -8}); ILL(c); overline(c, v.caption, lt, 160); },
  l_map: (c, lt, v, d) => { c.fillStyle = '#16314a'; c.fillRect(0, 0, W, H); const land = '#2d3a2e', edge = '#3f5140';
    c.fillStyle = land; c.beginPath(); c.moveTo(0, 0); c.lineTo(520, 0); c.lineTo(560, 300); c.lineTo(500, 620); c.lineTo(420, 1080); c.lineTo(0, 1080); c.fill();
    c.beginPath(); c.moveTo(640, 0); c.lineTo(1920, 0); c.lineTo(1920, 640); c.lineTo(1700, 700); c.lineTo(1560, 640); c.lineTo(1420, 760); c.lineTo(1150, 720); c.lineTo(900, 820); c.lineTo(760, 760); c.lineTo(700, 520); c.lineTo(760, 260); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(560, 0); c.lineTo(640, 0); c.lineTo(700, 300); c.lineTo(620, 420); c.closePath(); c.fill(); c.strokeStyle = edge; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#1b3a56'; c.beginPath(); c.ellipse(1300, 820, 330, 120, -0.1, 0, 7); c.fill();
    const L = (s, x, y, col = '#9fb4a2') => mono(c, s, x, y, 30, col, 1, 'center', true); L('NEW JERSEY', 240, 500); L('MANHATTAN', 610, 200); L('BROOKLYN', 1000, 560); L('QUEENS', 1350, 260); L('JAMAICA BAY', 1300, 830, '#6f93b5');
    const P = {jfk: [1640, 720], oz: [1240, 520], can: [1060, 760], nj: [260, 700]}; const pin = (k, s) => { const [x, y] = P[k]; c.fillStyle = RED; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); mono(c, s, x, y - 26, 28, TXT, 1, 'center', true); };
    pin('jfk', 'JFK AIRPORT'); pin('oz', "ROBERT'S LOUNGE"); if (v.route !== 'jfk') pin('can', 'CANARSIE'); if (v.route === 'nj') pin('nj', 'JUNKYARD (NJ)');
    const path = {jfk: [P.oz, P.jfk], canarsie: [P.jfk, P.can], nj: [P.can, [700, 700], P.nj]}[v.route] || [P.oz, P.jfk]; const p = easeInOut(clamp01((lt - 0.4) / Math.min(2.4, d - 0.8)));
    c.strokeStyle = GOLD; c.lineWidth = 7; c.setLineDash([18, 12]); c.beginPath(); let tot = 0; const seg = []; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(l); tot += l; }
    let rem = tot * p; c.moveTo(...path[0]); for (let i = 1; i < path.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); c.lineTo(lerp(path[i - 1][0], path[i][0], f), lerp(path[i - 1][1], path[i][1], f)); rem -= seg[i - 1]; } c.stroke(); c.setLineDash([]);
    mono(c, 'SCHEMATIC MAP · NOT TO SCALE', W - 60, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 100, TXT); },
  l_chain: (c, lt, v, d) => { bg(c); const n = v.n || v.names.length; const sp = Math.min(440, 1600 / n); const x0 = W / 2 - ((n - 1) * sp) / 2;
    for (let i = 0; i < n; i++) { const t0 = 0.2 + i * Math.min(0.8, (d - 1) / n); const [a, dy] = rise(lt, t0); c.save(); c.globalAlpha *= a; card(c, x0 + i * sp, 520 + dy, v.names[i], {hi: v.hi === i, rot: (i % 2 ? 1 : -1) * 0.02}); c.restore();
      if (i > 0) { const p = clamp01((lt - t0 + 0.2) / 0.4); c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + (i - 1) * sp + 130, 520); c.lineTo(x0 + (i - 1) * sp + 130 + (sp - 260) * p, 520); c.stroke(); if (p > 0.9) { c.fillStyle = GOLD; c.beginPath(); c.moveTo(x0 + i * sp - 130, 520); c.lineTo(x0 + i * sp - 150, 505); c.lineTo(x0 + i * sp - 150, 535); c.fill(); } } }
    overline(c, v.caption, lt, 200); },
  l_bar: (c, lt, v, d) => { roomBg(c, '#2a1d18', '#1a120e'); c.fillStyle = '#3a271c'; c.fillRect(0, 200, W, 360); for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) { c.fillStyle = ['#4a6b3a', '#7a3a2a', '#c9a238', '#3a4a6b'][(i + r) % 4]; c.fillRect(120 + i * 78, 250 + r * 100, 26, 70); }
    c.fillStyle = '#5a3a24'; c.fillRect(0, 640, 1100, 70); c.fillStyle = '#4a2f1e'; c.fillRect(0, 710, 1060, 200);
    const nb = 0.75 + 0.25 * Math.sin(lt * 9) * (Math.sin(lt * 2.3) > 0.8 ? 1 : 0); c.save(); c.shadowColor = '#ff5a6a'; c.shadowBlur = 30; c.globalAlpha *= nb; c.font = '700 64px "Oswald"'; c.fillStyle = '#ff8a96'; c.textAlign = 'center'; c.fillText("ROBERT'S LOUNGE", 1540, 340); c.restore();
    for (let i = 0; i < 3; i++) { seat(c, 200 + i * 260, 920, 340); actor(c, 200 + i * 260, 920, 340, (i === 2 ? {...POSES.sitWork(0), rArm: POSES.phone().rArm} : POSES.sitWork(lt + i)), [HOOD, GENT, HOOD][i], {face: 'right'}); }
    c.fillStyle = '#5a3a24'; c.fillRect(1250, 720, 480, 30); c.fillRect(1470, 750, 30, 160); lamp(c, 1490, 470, lt, 380, 0.3);
    const bk = actor(c, 1560, 940, 430, v.table ? {...POSES.point(), lean: 0.15} : POSES.handshake(), GENT, {face: 'left'}); seat(c, 1300, 940, 380); actor(c, 1300, 940, 380, POSES.sitWork(lt * 1.3), HOOD, {face: 'right'});
    if (v.table) { c.fillStyle = '#efe9dc'; c.fillRect(1320, 690, 220, 28); c.strokeStyle = '#1d2a55'; c.lineWidth = 2; c.strokeRect(1340, 694, 70, 20); }
    if (v.one) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, H); const r = actor(c, 960, 960, 440, POSES.slump(), {skin: '#8a5a3c', hair: '#1a120e', shirt: '#6b4a3a', pants: '#2a2522', shoe: '#111'}, {}); mono(c, v.one, 960, r.head[1] - 80, 36, GOLD, clamp01(lt - 0.3), 'center', true); }
    else { mono(c, 'JIMMY BURKE', bk.head[0], bk.head[1] - 70, 30, GOLD, clamp01(lt - 0.4), 'center', true); }
    if (v.bug) { const k = (lt * 1.4) % 1; c.fillStyle = '#111'; c.fillRect(1470, 420, 40, 22); c.strokeStyle = `rgba(210,58,46,${1 - k})`; c.lineWidth = 4; for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(1490, 430, 30 + k * 90 + j * 30, -0.7, 0.7); c.stroke(); } c.fillStyle = (lt % 1) < 0.5 ? RED : '#5a1a14'; c.beginPath(); c.arc(120, 110, 14, 0, 7); c.fill(); mono(c, 'REC', 150, 120, 34, RED, 1, 'left', true); }
    dim(c, v); ILL(c); if (!v.bug) overline(c, v.caption, lt, 110); else overline(c, v.caption, lt, 200); },
  l_split: (c, lt, v, d) => { bg(c); const n = 6; const cx = W / 2, cy = 420; const sh = v.shrink ? Math.floor(clamp01((lt - 0.3) / Math.max(1, d - 1)) * 5) : 0;
    for (let i = 0; i < 16; i++) bill(c, cx - 120 + (i % 4) * 80, cy + 60 - Math.floor(i / 4) * 30, 0, 1.3);
    for (let i = 0; i < n; i++) { const x = 360 + i * 240, y = 960; if (i < sh) { stamp(c, 'GONE', x, 800, 5, {size: 50, rot: -10}); continue; }
      const out = v.stall ? 0.12 * Math.sin(lt * 3 + i) * 0 : clamp01((lt - 0.4 - i * 0.2) / 0.8); if (!v.stall) bill(c, lerp(cx, x, easeOut(out)), lerp(cy, 560, easeOut(out)), 0, 1.1); actor(c, x, y, 300, [POSES.shrug(), POSES.argue(lt + i), POSES.stand()][i % 3], i % 2 ? HOOD : GENT, {face: x < cx ? 'right' : 'left'}); }
    if (v.stall) { wallClock(c, 1700, 240, 70, 3, (lt * 40) % 60); mono(c, 'WAITING ...', W / 2, 620, 34, GOLD, 1, 'center', true); }
    if (v.shrink) { big(c, String(6 - sh), 1700, 300, 120, RED, 1, 4); mono(c, 'SHARES LEFT', 1700, 360, 30, TXT, 1, 'center', true); }
    ILL(c); overline(c, v.caption, lt, 160); },
  l_garage: (c, lt, v, d) => { roomBg(c, '#2b2a27', '#1c1b19'); lamp(c, 960, 120, lt, 560, 0.24); c.fillStyle = '#3a3d42'; c.fillRect(0, 160, W, 40); for (let i = 0; i < 6; i++) { c.fillStyle = '#4a4d53'; c.fillRect(1500 + (i % 3) * 120, 300 + Math.floor(i / 3) * 90, 100, 60); }
    sedan(c, 560, 990, 0.95, '#3c4a5a', {trunk: 1}); sedan(c, 1340, 990, 0.95, '#4a3b2a', {trunk: 1}); van(c, 2100, 990, 0.9, {doors: 1, lights: false});
    if (v.load) for (let i = 0; i < 4; i++) { const q = ((lt * 0.6 + i / 4) % 1); carton(c, lerp(1820, i % 2 ? 1060 : 280, q), 840 - Math.sin(q * 3.14) * 200, 1); }
    const r = actor(c, 900, 960, 420, POSES.argue(lt), GENT, {face: 'right'}); mono(c, 'JIMMY BURKE', r.head[0], r.head[1] - 70, 30, GOLD, clamp01(lt - 0.4), 'center', true); ILL(c); overline(c, v.caption, lt, 110); },
  l_crusher: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3e4652'); g.addColorStop(1, '#6b5a48'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3330'; c.fillRect(0, 900, W, 180);
    for (let i = 0; i < 7; i++) { c.fillStyle = ['#5a3a2a', '#3a4a5a', '#6b6b2a'][i % 3]; c.fillRect(80 + i * 60, 820 - i * 50, 260, 50); }
    c.fillStyle = '#c9a238'; c.fillRect(800, 300, 80, 600); c.fillRect(1400, 300, 80, 600); c.fillRect(800, 260, 680, 60); const pr = v.idle ? 0.15 : 0.5 + 0.5 * Math.sin(lt * 1.5); c.fillStyle = '#6b7079'; c.fillRect(880, 320 + pr * 300, 520, 80);
    c.fillStyle = '#4a4f58'; c.fillRect(880, 820, 520, 80); if (v.idle) { mono(c, 'NO VAN', 1140, 760, 54, RED, clamp01(lt - 0.5), 'center', true); } else { const hh = Math.max(0.15, (820 - (400 + pr * 300)) / 420); c.save(); c.translate(1140, 820); c.scale(0.85, hh); van(c, -20, 0, 1, {lights: false}); c.restore(); }
    ILL(c); overline(c, v.caption, lt, 160); },
  l_hydrant: (c, lt, v, d) => { night(c, 0, lt); for (let i = 0; i < 5; i++) { c.fillStyle = ['#3a2a24', '#2f2a2a', '#3a3028'][i % 3]; c.fillRect(i * 400, 300, 390, 620); for (let k = 0; k < 6; k++) { c.fillStyle = (i + k) % 4 ? 'rgba(255,220,150,0.08)' : 'rgba(255,220,150,0.45)'; c.fillRect(i * 400 + 50 + (k % 3) * 110, 360 + Math.floor(k / 3) * 160, 70, 100); } }
    c.fillStyle = '#16181d'; c.fillRect(0, 920, W, 160); c.fillStyle = '#2a2c31'; c.fillRect(0, 900, W, 22); lamp(c, 260, 380, lt, 360, 0.3);
    van(c, 1060, 1000, 0.95, {lights: false}); c.fillStyle = '#c0392b'; c.fillRect(1460, 840, 40, 70); c.fillRect(1450, 830, 60, 16); c.fillRect(1440, 860, 80, 14);
    if (v.plates) { c.fillStyle = '#e8d27a'; c.fillRect(780, 900, 90, 40); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.arc(825, 920, 70, 0, 7); c.stroke(); mono(c, 'STOLEN PLATES', 825, 820, 30, RED, clamp01(lt - 0.4), 'center', true); }
    if (v.police) { const p = easeOut(clamp01((lt - 0.2) / 1.4)); sedan(c, lerp(-400, 300, p), 1040, 0.75, '#1d2433'); c.fillStyle = Math.sin(lt * 14) > 0 ? '#2f6bd2' : '#d23a2e'; c.fillRect(lerp(-400, 300, p) - 30, 900, 60, 16); c.fillStyle = Math.sin(lt * 14) > 0 ? 'rgba(47,107,210,0.08)' : 'rgba(210,58,46,0.08)'; c.fillRect(0, 0, W, H);
      if (p > 0.9) { const r = actor(c, 640, 960, 340, POSES.walk(lt * 3), STYLES.officer, {}); torchBeam(c, r.hand[0], r.hand[1], -0.1, 600); } }
    else { const q = clamp01((lt - 0.4) / Math.max(1.4, d - 1)); actor(c, lerp(1500, 2100, q), 960, 330, POSES.walk(lt * 5), {skin: '#8a5a3c', hair: '#1a120e', shirt: '#6b4a3a', pants: '#2a2522', shoe: '#111'}, {}); }
    ILL(c); overline(c, v.caption, lt, 110); },
  l_prints: (c, lt, v, d) => { c.fillStyle = '#15171b'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2d33'; c.lineWidth = 70; c.beginPath(); c.arc(960, 600, 330, 0, 7); c.stroke(); c.fillStyle = '#2a2d33'; c.fillRect(940, 600, 40, 330); c.fillRect(640, 580, 640, 40);
    const p = clamp01((lt - 0.3) / 1.4); for (let k = 0; k < 2; k++) { const fx = 760 + k * 360, fy = 420 + k * 40; c.save(); c.globalAlpha *= p; c.strokeStyle = 'rgba(230,220,190,0.75)'; c.lineWidth = 3; for (let r = 6; r < 60; r += 7) { c.beginPath(); c.ellipse(fx, fy, r * 0.75, r, 0.3, 0.3, 6.0); c.stroke(); } c.restore(); }
    const mx = lerp(600, 1160, easeInOut(clamp01(lt / Math.max(2, d)))), my = 440; c.strokeStyle = '#c9ced4'; c.lineWidth = 14; c.beginPath(); c.arc(mx, my, 130, 0, 7); c.stroke(); c.beginPath(); c.moveTo(mx + 92, my + 92); c.lineTo(mx + 220, my + 220); c.stroke(); c.fillStyle = 'rgba(200,220,255,0.08)'; c.beginPath(); c.arc(mx, my, 124, 0, 7); c.fill();
    if (lt > 1.6) mono(c, 'MATCH: PARNELL EDWARDS', W / 2, 960, 40, RED, clamp01(lt - 1.6), 'center', true); ILL(c); overline(c, v.caption, lt, 110); },
  l_fbi: (c, lt, v, d) => { roomBg(c, '#2a2e35', '#1b1d22'); for (let i = 0; i < 3; i++) lamp(c, 400 + i * 560, 100, lt, 360, 0.16);
    c.fillStyle = '#6b4a2a'; c.fillRect(1200, 230, 560, 340); for (let i = 0; i < 8; i++) { c.save(); c.translate(1260 + (i % 4) * 130, 290 + Math.floor(i / 4) * 150); c.rotate(((i * 7) % 5 - 2) / 50); c.fillStyle = '#e9e2d2'; c.fillRect(0, 0, 100, 120); c.fillStyle = '#777'; c.fillRect(10, 10, 80, 70); c.restore(); }
    c.fillStyle = '#4a3f2e'; c.fillRect(200, 640, 820, 34); c.fillRect(230, 674, 26, 230); c.fillRect(960, 674, 26, 230);
    if (v.listen) { c.fillStyle = '#3a3d42'; c.fillRect(460, 520, 340, 120); for (let k = 0; k < 2; k++) { c.save(); c.translate(540 + k * 180, 560); c.rotate(lt * 3); c.strokeStyle = '#c9ced4'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-44, 0); c.lineTo(44, 0); c.moveTo(0, -44); c.lineTo(0, 44); c.stroke(); c.restore(); }
      seat(c, 700, 940, 420); const r = actor(c, 700, 940, 420, POSES.type(lt * 3), STYLES.agent, {}); c.strokeStyle = '#111'; c.lineWidth = 8; c.beginPath(); c.arc(r.head[0], r.head[1], 36, 3.4, 6.0); c.stroke(); for (let i = 0; i < 30; i++) { c.fillStyle = GOLD; const hgt = 10 + Math.abs(Math.sin(lt * 9 + i)) * 50; c.fillRect(1240 + i * 16, 760 - hgt / 2, 8, hgt); } }
    else if (v.hill) { seat(c, 560, 940, 400); seat(c, 1000, 940, 400, 'left'); actor(c, 560, 940, 400, POSES.sitWork(lt), STYLES.agent, {}); actor(c, 1000, 940, 400, POSES.headInHands(), {...HOOD, jacket: '#2a2d33'}, {face: 'left'}); c.fillStyle = '#3a3d42'; c.fillRect(740, 600, 120, 40); c.fillStyle = (lt % 1) < 0.5 ? RED : '#5a1a14'; c.beginPath(); c.arc(840, 620, 8, 0, 7); c.fill(); mono(c, 'HENRY HILL', 1000, 500, 30, GOLD, clamp01(lt - 0.4), 'center', true); bubble(c, 'JIMMY BURKE ...', 1060, 340, lt, 0.8); }
    else { for (let i = 0; i < 3; i++) actor(c, 380 + i * 300, 940, 400, [POSES.read(), POSES.point(), POSES.phone()][i], STYLES.agent, {face: i === 2 ? 'left' : 'right'}); }
    dim(c, v); ILL(c); overline(c, v.caption, lt, 110); },
  l_missing: (c, lt, v, d) => { c.fillStyle = '#3a2a24'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 46) for (let x = (y / 46) % 2 ? -60 : 0; x < W; x += 120) { c.fillStyle = (x + y) % 3 ? '#4a3128' : '#43302a'; c.fillRect(x + 3, y + 3, 114, 40); }
    lamp(c, 960, 80, lt, 600, 0.22); const fl = Math.sin(lt * 3) * 0.02; c.save(); c.translate(960, 600); c.rotate(-0.03 + fl); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; c.fillStyle = '#efe9dc'; c.fillRect(-330, -420, 660, 840); c.shadowColor = 'transparent';
    c.font = '700 130px "Oswald"'; c.fillStyle = '#111'; c.textAlign = 'center'; c.fillText('MISSING', 0, -270); c.fillStyle = '#9a9488'; c.fillRect(-180, -230, 360, 380); headShape(c, 0, -60, 1.2, {hair: '#2a1c12', skin: '#8a8278', eyes: 'open'});
    c.font = `700 ${v.name.length > 16 ? 44 : 60}px "Oswald"`; c.fillStyle = '#111'; c.fillText(v.name, 0, 230); c.font = '400 32px "Courier Prime"'; c.fillText('LAST SEEN 1979', 0, 300); c.restore();
    c.fillStyle = '#ddd'; c.beginPath(); c.arc(960 - 300, 200, 8, 0, 7); c.arc(960 + 300, 200, 8, 0, 7); c.fill(); ILL(c); overline(c, v.caption, lt, 130, TXT); },
  l_shadow: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#1a1c20'; c.fillRect(0, 0, 500, H); c.fillRect(1420, 0, 500, H); lamp(c, 960, 260, lt, 420, 0.18); c.fillStyle = '#121316'; c.fillRect(0, 920, W, 160);
    for (let i = 0; i < 3; i++) actor(c, 700 + i * 200, 960, 400, i === 0 ? POSES.peek() : POSES.stand(), STYLES.shadow, {noFace: true, face: 'left'}); actor(c, 1300, 960, 400, POSES.stand(), STYLES.shadow, {noFace: true});
    big(c, '?', 960, 420, 220, RED, clamp01((lt - 0.6) / 0.5), 4); ILL(c); overline(c, v.caption, lt, 110, TXT); },
  l_tape: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#16181d'; c.fillRect(0, 920, W, 160); const fl = Math.sin(lt * 12) > 0; c.fillStyle = fl ? 'rgba(47,107,210,0.10)' : 'rgba(210,58,46,0.10)'; c.fillRect(0, 0, W, H);
    if (v.fire) { for (let i = 0; i < 18; i++) { const q = (lt * 0.8 + i / 18) % 1; c.fillStyle = `rgba(255,${120 + (i % 3) * 40},40,${0.7 * (1 - q)})`; c.beginPath(); c.arc(900 + Math.sin(i * 2.3 + lt) * 140, 860 - q * 380, 30 + (1 - q) * 30, 0, 7); c.fill(); } c.fillStyle = '#2a2622'; c.beginPath(); c.moveTo(600, 920); c.lineTo(820, 760); c.lineTo(1040, 780); c.lineTo(1220, 920); c.fill(); }
    else if (v.truck) { c.fillStyle = '#d8dde2'; c.fillRect(500, 480, 760, 400); c.fillStyle = '#3a4a5a'; c.fillRect(1260, 620, 240, 260); c.fillStyle = 'rgba(200,230,255,0.5)'; for (let i = 0; i < 20; i++) c.fillRect(520 + (i * 53) % 720, 500 + (i * 31) % 360, 18, 3); mono(c, 'REFRIGERATED', 880, 640, 40, '#5a6b7a', 1, 'center', true); c.fillStyle = '#060607'; for (const x of [620, 820, 1380]) { c.beginPath(); c.arc(x, 890, 44, 0, 7); c.fill(); } }
    else { sedan(c, 900, 990, 1.05, '#3b3f46'); }
    sedan(c, 1680, 1040, 0.7, '#1d2433'); c.fillStyle = fl ? '#2f6bd2' : '#d23a2e'; c.fillRect(1650, 900, 60, 16); actor(c, 300, 960, 340, POSES.phone(), STYLES.officer, {}); actor(c, 1450, 960, 340, POSES.point(), STYLES.officer, {face: 'left'});
    c.save(); c.translate(0, 820); c.rotate(-0.03); c.fillStyle = '#f2c94c'; c.fillRect(-20, 0, W + 60, 40); c.font = '700 26px "Oswald"'; c.fillStyle = '#111'; c.textAlign = 'left'; for (let x = 20; x < W; x += 420) c.fillText('POLICE LINE · DO NOT CROSS', x, 30); c.restore(); ILL(c); overline(c, v.caption, lt, 110); },
  l_arrest: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b6b80'); g.addColorStop(1, '#9a8a74'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a4a'; c.fillRect(200, 260, 900, 660); c.fillStyle = '#3a2a1c'; c.fillRect(560, 560, 180, 360); for (let i = 0; i < 2; i++) { c.fillStyle = '#d9d2c0'; c.fillRect(300 + i * 560, 380, 140, 120); }
    c.fillStyle = '#4a4d53'; c.fillRect(0, 920, W, 160); sedan(c, 1500, 1010, 0.9, '#1d2433'); c.fillStyle = Math.sin(lt * 14) > 0 ? '#2f6bd2' : '#d23a2e'; c.fillRect(1470, 860, 60, 16);
    actor(c, 900, 960, 400, {...POSES.walk(lt * 2), lArm: [-0.6, -0.4], rArm: [-0.6, -0.4]}, {...HOOD, jacket: '#2a2d33'}, {}); actor(c, 760, 960, 400, POSES.walk(lt * 2), STYLES.officer, {}); actor(c, 1060, 960, 400, POSES.walk(lt * 2 + 1), STYLES.agent, {});
    mono(c, 'HENRY HILL', 900, 470, 30, GOLD, clamp01(lt - 0.4), 'center', true); dim(c, v); ILL(c); overline(c, v.caption, lt, 110); },
  l_prison: (c, lt, v, d) => { roomBg(c, '#30343a', '#1d2024'); c.fillStyle = '#4a4f58'; c.fillRect(1100, 640, 600, 40); c.fillRect(1100, 680, 30, 220); lamp(c, 1300, 140, lt, 420, 0.18); c.fillStyle = '#20242a'; c.fillRect(1240, 260, 160, 100); c.strokeStyle = '#3a3f48'; c.lineWidth = 8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1240 + i * 53, 260); c.lineTo(1240 + i * 53, 360); c.stroke(); }
    const st = {...GENT, jacket: null, shirt: '#8a8f80', pants: '#5a5f52', hair: v.old ? '#d0d0d0' : '#2b2018'}; if (v.young) actor(c, lerp(500, 1000, 0.5 + 0.5 * Math.sin(lt * 0.8)), 940, 420, POSES.walk(lt * 4), st, {face: Math.cos(lt * 0.8) > 0 ? 'right' : 'left'}); else actor(c, 1300, 900, 400, (v.old ? POSES.headInHands() : POSES.sitWork(0)), st, {face: 'left'});
    bars(c, 0, 80, W, 920, 14, '#202328'); dim(c, v); ILL(c); if (v.caption) { c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(W / 2 - 520, 100, 1040, 64); } overline(c, v.caption, lt, 145, TXT); },
  l_witsec: (c, lt, v, d) => { night(c, 0, lt); c.fillStyle = '#15171b'; c.fillRect(0, 700, W, 380); c.fillStyle = '#e8d27a'; for (let i = 0; i < 12; i++) { const q = ((lt * 0.6 + i / 12) % 1); const y = lerp(720, 1100, q); const w = lerp(4, 40, q); c.fillRect(W / 2 - w / 2, y, w, 20 * q + 2); }
    c.fillStyle = '#0c0d10'; c.beginPath(); c.moveTo(W / 2 - 40, 700); c.lineTo(W / 2 + 40, 700); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.globalAlpha = 0.3; c.fill(); c.globalAlpha = 1;
    const s = lerp(1, 0.4, clamp01(lt / Math.max(2, d))); c.save(); c.translate(W / 2, 800 + 200 * s); c.scale(s, s); c.fillStyle = '#2a2d33'; c.beginPath(); c.roundRect(-260, -180, 520, 160, 30); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-230, -110, 60, 24); c.fillRect(170, -110, 60, 24); c.fillStyle = '#9db3c9'; c.fillRect(-170, -170, 340, 60); for (let i = 0; i < 3; i++) { c.fillStyle = '#16181c'; c.beginPath(); c.arc(-100 + i * 100, -140, 22 - (i === 2 ? 6 : 0), 0, 7); c.fill(); } c.restore();
    const sg = (lt * 0.5) % 1; c.save(); c.translate(lerp(1100, 2000, sg), lerp(620, 420, sg)); c.scale(lerp(0.4, 1.4, sg), lerp(0.4, 1.4, sg)); c.fillStyle = '#2e6b3a'; c.fillRect(-150, -60, 300, 120); c.font = '700 40px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('A NEW LIFE', 0, 14); c.restore(); ILL(c); overline(c, v.caption, lt, 160); },
  l_hoops: (c, lt, v, d) => { c.fillStyle = '#7a5a36'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, 1080, 360, 3.14, 6.28); c.stroke(); c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
    c.fillStyle = '#111'; c.fillRect(660, 120, 600, 240); const a = 60 + Math.floor(lt * 3) % 10, b = a - 3 - (Math.floor(lt) % 2); c.font = '700 120px "Oswald"'; c.fillStyle = '#ff5a3a'; c.textAlign = 'center'; c.fillText(String(a), 830, 300); c.fillText(String(b), 1090, 300); mono(c, 'HOME   ·   AWAY', W / 2, 170, 30, '#ddd', 1, 'center', true);
    const q = (lt * 0.7) % 1; c.fillStyle = '#d2691e'; c.beginPath(); c.arc(lerp(400, 1500, q), 700 - Math.sin(q * 3.14) * 260, 40, 0, 7); c.fill(); for (let i = 0; i < 4; i++) actor(c, 400 + i * 380, 980, 380, POSES.run(lt * 6 + i), {...WORK, shirt: i % 2 ? '#8a1a2a' : '#e8e4dc'}, {face: i % 2 ? 'left' : 'right'});
    stamp(c, 'FIXED', 1500, 520, lt - 1, {size: 110}); ILL(c); overline(c, v.caption, lt, 420, TXT); },
  l_book: (c, lt, v, d) => { bg(c); const p = easeOut(clamp01(lt / 1)); c.save(); c.translate(W / 2, 590 + 60 * (1 - p)); c.rotate(-0.04); c.scale(0.92, 0.92); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 60; c.fillStyle = '#1a1a1c'; c.fillRect(-300, -420, 600, 840); c.shadowColor = 'transparent'; c.fillStyle = '#2a2a2e'; c.fillRect(-300, -420, 30, 840);
    c.font = '700 120px "Oswald"'; c.fillStyle = '#efe9dc'; c.textAlign = 'center'; c.fillText('WISEGUY', 15, -80); c.font = '400 36px "Courier Prime"'; c.fillText('NICHOLAS PILEGGI', 15, 300); c.fillStyle = RED; c.fillRect(-200, -40, 430, 6); c.restore();
    mono(c, 'ILLUSTRATION · NOT THE ORIGINAL COVER', W / 2, 1050, 24, MUT, 1, 'center'); overline(c, v.caption, lt, 120, TXT); },
  l_cinema: (c, lt, v, d) => { const up = v.lightsup ? clamp01((lt - 0.5) / 1.5) : 0; c.fillStyle = `rgb(${10 + up * 60},${10 + up * 50},${12 + up * 40})`; c.fillRect(0, 0, W, H);
    const fl = 0.7 + 0.3 * Math.sin(lt * 23) * Math.sin(lt * 7); c.fillStyle = `rgba(200,210,230,${(v.lightsup ? 0.3 : 0.75) * fl})`; c.fillRect(360, 170, 1200, 480); const g = c.createLinearGradient(960, 1080, 960, 170); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${0.08 * fl})`); c.fillStyle = g; c.beginPath(); c.moveTo(900, 1080); c.lineTo(360, 640); c.lineTo(1560, 640); c.lineTo(1020, 1080); c.fill();
    if (v.reel) { c.save(); c.translate(960, 380); c.rotate(lt * 2); c.strokeStyle = '#222'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 180, 0, 7); c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.256) * 95, Math.sin(i * 1.256) * 95, 45, 0, 7); c.stroke(); } c.restore(); }
    else { c.font = '700 110px "Oswald"'; c.fillStyle = 'rgba(20,20,24,0.8)'; c.textAlign = 'center'; c.fillText(v.lightsup ? 'THE END?' : 'GOODFELLAS', 960, 420); c.font = '400 40px "Courier Prime"'; if (!v.lightsup) c.fillText('1990', 960, 490); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = 120 + i * 150 + (r % 2) * 60, y = 820 + r * 100; c.fillStyle = '#050506'; c.beginPath(); c.arc(x, y - 60, 34, 0, 7); c.fill(); c.fillRect(x - 50, y - 30, 100, 140); }
    mono(c, 'ILLUSTRATION', W - 90, H - 40, 22, MUT, 0.8, 'right'); overline(c, v.caption, lt, 125, TXT); },
  l_raid: (c, lt, v, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24324a'); g.addColorStop(1, '#8a6a58'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#2b2a2c'; c.fillRect(100, 300, 900, 620); c.fillStyle = '#1a1a1c'; c.fillRect(480, 600, 160, 320); c.fillStyle = '#4a4d53'; c.fillRect(0, 920, W, 160);
    sedan(c, 1550, 1010, 0.9, '#15171b'); const q = clamp01(lt / Math.max(2, d - 0.5)); const x = lerp(600, 1150, q);
    actor(c, x, 960, 380, {...POSES.walk(lt * 1.6), lArm: [-0.6, -0.4], rArm: [-0.6, -0.4]}, {...GENT, hair: '#d0d0d0', jacket: '#3a3a40'}, {}); for (const dx of [-170, 170]) { const r = actor(c, x + dx, 960, 400, POSES.walk(lt * 1.6 + dx), {...STYLES.agent, jacket: '#1a2440', hat: null}, {}); }
    for (const dx of [-170, 170]) { c.font = '700 30px "Oswald"'; c.fillStyle = '#f2c94c'; c.textAlign = 'center'; c.fillText('FBI', x + dx, 960 - 400 * 0.62); }
    mono(c, 'JANUARY 2014', 1700, 110, 40, GOLD, 1, 'right', true); ILL(c); overline(c, v.caption, lt, 180); },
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
  c.font = '400 24px "Courier Prime"'; c.fillStyle = MUT; c.textAlign = 'right'; c.letterSpacing = '2px';
  c.fillText(`THE FILEROOM · THE SOMERTON MAN · CH.${ch.chapter} ${ch.title.toUpperCase()}`, W - 70, 60); c.restore();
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
  const vs = cb ? [].concat(cb.v || []) : []; const WIDE = new Set(['chutes', 'jump', 'plane', 'island', 'raft', 'baymap', 'roof', 'a_roofrun', 'a_paddle', 'a_boats', 'a_cells4', 'a_music', 'a_closing', 'a_marshals', 'a_arrival', 'a_launch', 'a_testraft', 'g_street', 'g_car', 'g_trips', 'g_degas', 'g_board', 'g_visitors', 'g_morning', 'l_airport', 'l_van', 'l_board', 'l_map', 'l_chain', 'l_split', 'l_garage', 'l_hydrant', 'l_tape', 'l_spend', 'l_court', 'l_bar', 'l_cargo', 'l_truck', 'l_raid', 'l_lunch', 'l_cartons', 'l_vault', 's_match', 's_tree', 's_cards', 's_board', 's_ear', 's_lab2', 's_family', 's_museum', 's_hair', 's_coroner']);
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
