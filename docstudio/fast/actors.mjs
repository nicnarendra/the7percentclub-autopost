// Flat 2D character rig for story scenes (any channel). actor(c, x, y, h, pose, style)
// x,y = point between the feet (ground); h = standing height in px. Angles in radians, 0 = limb hanging straight down,
// positive = swings forward (toward the direction the actor faces). pose.lean tilts the torso forward.
export const STYLES = {
  prisoner: {skin: '#d2a27e', hair: '#2a1c12', shirt: '#7d8ea3', pants: '#3d4a5c', shoe: '#15181d'},
  prisoner2: {skin: '#e0b391', hair: '#6b4a2a', shirt: '#8798ad', pants: '#425066', shoe: '#15181d'},
  prisoner3: {skin: '#c99872', hair: '#1b130d', shirt: '#74859a', pants: '#3a4658', shoe: '#15181d'},
  guard: {skin: '#d9ab86', hair: '#30241a', shirt: '#2f3a4f', pants: '#232b3a', shoe: '#0d0f12', cap: '#1d2433'},
  agent: {skin: '#d6a985', hair: '#2b2118', shirt: '#e8e4dc', pants: '#22262d', shoe: '#0d0f12', jacket: '#2a2f38', tie: '#7a2a24', hat: '#1c1f25'},
  scientist: {skin: '#e3b897', hair: '#8a6a45', shirt: '#dfe6ee', pants: '#3a4150', shoe: '#1a1d22'},
  officer: {skin: '#c9966f', hair: '#1f1712', shirt: '#33405a', pants: '#262f42', shoe: '#0d0f12', cap: '#1f2738'},
  shadow: {skin: '#0b0d10', hair: '#0b0d10', shirt: '#0b0d10', pants: '#0b0d10', shoe: '#0b0d10'},
};
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f); return `rgb(${r},${g},${b})`; };

export const POSES = {
  stand: () => ({}),
  walk: (ph) => ({lLeg: [Math.sin(ph) * 0.45, -Math.max(0, -Math.sin(ph)) * 0.7], rLeg: [-Math.sin(ph) * 0.45, -Math.max(0, Math.sin(ph)) * 0.7], lArm: [-Math.sin(ph) * 0.4, 0.3], rArm: [Math.sin(ph) * 0.4, 0.3]}),
  run: (ph) => ({lean: 0.25, lLeg: [Math.sin(ph) * 0.8, -(Math.max(0, -Math.sin(ph)) * 1.4 + 0.2)], rLeg: [-Math.sin(ph) * 0.8, -(Math.max(0, Math.sin(ph)) * 1.4 + 0.2)], lArm: [-Math.sin(ph) * 0.9, 1.2], rArm: [Math.sin(ph) * 0.9, 1.2]}),
  crouch: () => ({lean: 0.55, drop: 0.3, lLeg: [1.25, -2.0], rLeg: [0.95, -1.85], lArm: [0.9, 0.6], rArm: [1.1, 0.5]}),
  kneelWork: (ph) => ({lean: 0.35, drop: 0.3, lLeg: [1.5, -1.6], rLeg: [0.2, -1.55], lArm: [1.3 + Math.sin(ph) * 0.25, 0.3], rArm: [1.5 + Math.sin(ph + 1) * 0.3, 0.2]}),
  sitWork: (ph) => ({drop: 0.34, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5], lArm: [1.1 + Math.sin(ph) * 0.15, 0.7], rArm: [1.0 + Math.sin(ph + 2) * 0.15, 0.9]}),
  reach: (p = 1) => ({lean: 0.15 * p, rArm: [1.5 * p, 0.05], lArm: [0.2, 0.2]}),
  climb: (ph) => ({lArm: [Math.PI - 0.3 + Math.sin(ph) * 0.35, 0.2], rArm: [Math.PI - 0.3 - Math.sin(ph) * 0.35, 0.2], lLeg: [0.6 + Math.sin(ph) * 0.5, -1.2], rLeg: [0.6 - Math.sin(ph) * 0.5, -1.2]}),
  paddle: (ph) => ({drop: 0.36, lean: 0.25 + Math.sin(ph) * 0.15, lLeg: [1.5, -1.4], rLeg: [1.5, -1.4], lArm: [1.2 + Math.sin(ph) * 0.6, 0.4], rArm: [1.0 + Math.sin(ph) * 0.6, 0.6]}),
  pull: (ph) => ({lean: -0.15 + Math.sin(ph) * 0.08, lLeg: [0.35, 0.1], rLeg: [-0.3, 0.05], lArm: [1.45 - Math.sin(ph) * 0.2, 0.1], rArm: [1.4 - Math.sin(ph) * 0.2, 0.15]}),
  point: () => ({rArm: [1.6, 0], lArm: [0.1, 0.2]}),
  armsUp: () => ({lArm: [2.6, 0.2], rArm: [2.6, 0.2]}),
  sleep: () => ({}),
};

let GROW = 0;
function limb(c, x, y, a1, a2, l1, l2, w, col, f) {
  w += GROW;
  const x1 = x + Math.sin(a1) * l1 * f, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a1 + a2) * l2 * f, y2 = y1 + Math.cos(a1 + a2) * l2;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  return [x2, y2];
}

function drawActor(c, x, y, h, pose = {}, style = STYLES.prisoner, o = {}) {
  const K = o._col, G = o._grow || 0; if (K) { const m = {}; for (const k in style) m[k] = K; style = m; }
  const f = o.face === 'left' ? -1 : 1, s = style; const lean = pose.lean || 0, drop = (pose.drop || 0) * h;
  const P = LOOK.prop || {}, PW = P.w || 1, PT = P.torso || 1;
  const th = h * 0.25 * (P.leg || 1), sh = h * 0.24 * (P.leg || 1), to = h * 0.31 * (P.body || 1), ua = h * 0.16, fa = h * 0.15, r = h * 0.072 * (P.head || 1);
  const hipX = x, hipY = y - th - sh + drop;
  const shX = hipX + Math.sin(lean) * to * f, shY = hipY - Math.cos(lean) * to;
  const L = (p, d) => p || d;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; GROW = G;
  // back limbs (darker)
  limb(c, hipX, hipY, ...L(pose.rLeg, [0.08, 0]), th, sh, h * 0.085 * PW, shade(s.pants, 0.75), f);
  const bh = limb(c, shX, shY + h * 0.02, ...L(pose.rArm, [0.12, 0.15]), ua, fa, h * 0.065 * PW, shade(s.jacket || s.shirt, 0.75), f);
  // torso
  c.save(); c.translate(hipX, hipY); c.rotate(lean * f); c.fillStyle = s.jacket || s.shirt; c.beginPath(); c.roundRect(-h * 0.085 * PT - G / 2, -to - h * 0.01 - G / 2, h * 0.17 * PT + G, to + h * 0.04 + G, h * 0.05 * PT); c.fill();
  if (s.jacket) { c.fillStyle = s.shirt; c.beginPath(); c.moveTo(-h * 0.025 * f, -to); c.lineTo(h * 0.03 * f, -to); c.lineTo(0, -to + h * 0.12); c.fill(); c.fillStyle = s.tie; c.fillRect(-h * 0.008, -to + h * 0.01, h * 0.016, h * 0.11); }
  if (s === STYLES.guard || s === STYLES.officer) { c.fillStyle = '#c9a74a'; c.beginPath(); c.arc(h * 0.04 * f, -to + h * 0.08, h * 0.014, 0, 7); c.fill(); }
  c.restore();
  // front limbs
  limb(c, hipX, hipY, ...L(pose.lLeg, [-0.08, 0]), th, sh, h * 0.085 * PW, s.pants, f);
  const fh = limb(c, shX, shY + h * 0.02, ...L(pose.lArm, [-0.12, 0.15]), ua, fa, h * 0.065 * PW, s.jacket || s.shirt, f);
  c.fillStyle = s.skin; for (const [hx, hy] of [bh, fh]) { c.beginPath(); c.arc(hx, hy, h * 0.03, 0, 7); c.fill(); }
  // head
  const hx = shX + Math.sin(lean) * r * 1.3 * f, hy = shY - r * 1.25;
  c.fillStyle = s.skin; c.beginPath(); c.arc(hx, hy, r + G / 2, 0, 7); c.fill();
  c.fillStyle = s.hair; c.beginPath(); c.arc(hx - r * 0.15 * f, hy - r * 0.2, r * 0.98, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  if (!o.noFace && !K && !LOOK.noFace) { c.fillStyle = '#1a1410'; c.beginPath(); c.arc(hx + r * 0.45 * f, hy - r * 0.05, r * 0.12, 0, 7); c.fill(); }
  if (s.cap) { c.fillStyle = s.cap; c.beginPath(); c.roundRect(hx - r * 1.05, hy - r * 1.15, r * 2.1, r * 0.7, r * 0.3); c.fill(); c.fillRect(hx - r * 0.1 * f, hy - r * 0.55, r * 1.3 * f, r * 0.22); }
  if (s.hat) { c.fillStyle = s.hat; c.fillRect(hx - r * 1.4, hy - r * 0.75, r * 2.8, r * 0.28); c.beginPath(); c.roundRect(hx - r * 0.9, hy - r * 1.6, r * 1.8, r * 0.95, r * 0.25); c.fill(); }
  // props in the front hand
  if (o.torch) { const [tx, ty] = fh; c.fillStyle = '#2b2b2b'; c.fillRect(tx - 6, ty - 6, 30 * f, 12); const g = c.createRadialGradient(tx + 30 * f, ty, 4, tx + 260 * f, ty + 40, 220); g.addColorStop(0, 'rgba(255,240,190,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(tx + 30 * f, ty); c.lineTo(tx + 520 * f, ty - 160); c.lineTo(tx + 520 * f, ty + 220); c.closePath(); c.fill(); }
  if (o.tool === 'spoon') { const [tx, ty] = fh; c.save(); c.translate(tx, ty); c.rotate(-0.5 * f); c.fillStyle = '#cfd3d8'; c.fillRect(0, -4, 60 * f, 8); c.beginPath(); c.ellipse(64 * f, 0, 14, 9, 0, 0, 7); c.fill(); c.restore(); }
  if (o.tool === 'paddle') { const [tx, ty] = fh; c.save(); c.translate(tx, ty); c.rotate(0.6 * f); c.fillStyle = '#7a5a36'; c.fillRect(-4, -60, 8, 170); c.fillRect(-14, 100, 28, 50); c.restore(); }
  if (o.tool === 'paper') { const [tx, ty] = fh; c.fillStyle = '#efe9dc'; c.fillRect(tx - 10, ty - 30, 46 * f, 60); }
  if (o.tool === 'drill') { const [tx, ty] = fh; c.fillStyle = '#5b636e'; c.fillRect(tx - 10, ty - 16, 60 * f, 32); c.fillStyle = '#c9ced4'; c.fillRect(tx + 50 * f, ty - 3, 34 * f, 6); }
  GROW = 0; c.restore();
  return {head: [hx, hy], hand: fh, backHand: bh};
}

// ---------- Per-episode looks (12 Dec 2026, owner's ask: no two recent episodes should look or move alike) ----------
// Each long episode picks ONE look with setLook() at the top of fast/<case>.mjs and draws lookOverlay() at the end of
// every frame. docstudio/looks.json records which look each episode used; tools/repeat_check.py refuses a look that one
// of the last 3 long episodes used. A case may add its own STYLES (clothes, hair, build) for its real people.
const mix = (a, b, f) => { const p = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  if (!/^#[0-9a-f]{6}$/i.test(a)) return a; const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
const grey = (h) => { if (!/^#[0-9a-f]{6}$/i.test(h)) return h; const n = parseInt(h.slice(1), 16); const g = Math.round(((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11).toString(16).padStart(2, '0'); return '#' + g + g + g; };
export const LOOKS = {
  classic: {about: 'Flat colour figures (Alcatraz to Lufthansa, Dec 2026). Retired for new episodes until 3 others have run.'},
  noir: {prop: {head: 0.85, w: 0.75, torso: 0.85, leg: 1.12}, about: 'Black ink silhouettes with a cold rim light, heavy grain, near-monochrome rooms. Night cases, 1940s-60s.',
    sil: '#0a0b0e', rim: 'rgba(190,210,235,0.85)', noFace: true, tint: (c) => grey(c), grain: 0.16, bars: true},
  cutout: {prop: {head: 1.3, w: 1.4, torso: 1.35, leg: 0.9}, about: 'Paper cut-out figures with a white cut edge and a cast shadow, kraft-paper texture. Heists, capers.',
    edge: '#f4efe4', drop: 'rgba(20,12,4,0.38)', jitter: 0.035, tint: (c) => mix(c, '#c9a66b', 0.18), paper: true},
  sketch: {prop: {head: 1.05, w: 0.9}, about: 'Pencil line drawing: dark outline over a pale wash, hatching in the margins. Investigations, codes, trials.',
    ink: '#24211c', tint: (c) => mix(c, '#f1ece0', 0.55), hatch: true},
  painted: {prop: {head: 1.12, w: 1.15, torso: 1.15}, about: 'Soft gouache figures with blurred edges and warm light, canvas texture. Human stories, loss, old cases.',
    soft: 7, tint: (c) => mix(c, '#d9a46a', 0.12), canvas: true},
  blueprint: {prop: {head: 1.0, w: 0.95}, about: 'Engineer\'s blueprint: white line figures over cyan-blue fills, faint grid. Tunnels, plans, heists built like projects.',
    ink: '#eaf3ff', tint: (c) => mix(c, '#24557f', 0.62), grid: true},
  poster: {prop: {head: 1.2, w: 1.25, torso: 1.2}, about: 'Screen-print poster: thick black outline, bold flat colour, halftone dots. Big daylight capers, the 2000s.',
    edge: '#111111', grow: 4, tint: (c) => mix(c, '#f0b23c', 0.12), dots: true},
  chalk: {prop: {head: 1.05, w: 0.85, leg: 1.05}, about: 'Chalk on a slate board: dusty white outlines over dark muted fills, smudges. Insider jobs, plans worked out on a board.',
    ink: '#ebe8de', tint: (c) => mix(c, '#33403b', 0.58), dust: true},
  woodcut: {prop: {head: 1.15, w: 1.55, torso: 1.45, leg: 0.95, body: 1.05}, about: 'Two-colour print: deep red and black on cream, chunky figures, rough ink. Historic cases before 1950.',
    edge: '#16100c', tint: (c) => { const n = /^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0x808080; const l = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; return l > 150 ? '#efe4cf' : l > 70 ? '#9b2c22' : '#16100c'; }, grow: 4, paper: true},
};
let LOOK = LOOKS.classic, LOOK_NAME = 'classic';
export function setLook(name) { if (!LOOKS[name]) throw new Error('unknown look ' + name); LOOK = LOOKS[name]; LOOK_NAME = name; return LOOK; }
export const lookName = () => LOOK_NAME;
const tintStyle = (s) => { if (!LOOK.tint) return s; const m = {}; for (const k in s) m[k] = LOOK.tint(s[k]); return m; };
export function actor(c, x, y, h, pose = {}, style = STYLES.prisoner, o = {}) {
  const L = LOOK, st = tintStyle(style);
  if (L === LOOKS.classic) return drawActor(c, x, y, h, pose, style, o);
  c.save();
  if (L.jitter) { const j = Math.sin(x * 0.013 + y * 0.007) * L.jitter; c.translate(x, y); c.rotate(j); c.translate(-x, -y); }
  if (L.drop) drawActor(c, x + h * 0.035, y + h * 0.03, h, pose, st, {...o, _col: L.drop, torch: false, tool: null});
  if (L.rim) drawActor(c, x - 3, y - 2, h, pose, st, {...o, _col: L.rim, _grow: 3, torch: false, tool: null});
  if (L.edge) drawActor(c, x, y, h, pose, st, {...o, _col: L.edge, _grow: L.grow ? 6 : 7, torch: false, tool: null});
  if (L.ink) drawActor(c, x, y, h, pose, st, {...o, _col: L.ink, _grow: 6, torch: false, tool: null});
  if (L.soft) { c.shadowColor = 'rgba(60,30,10,0.35)'; c.shadowBlur = L.soft; }
  const out = drawActor(c, x, y, h, pose, L.sil ? Object.fromEntries(Object.keys(st).map((k) => [k, L.sil])) : st, {...o, _grow: L.grow || 0});
  c.restore(); return out;
}
// Texture over the whole frame for the current look. Call at the end of each frame: lookOverlay(ctx, W, H, t).
export function lookOverlay(c, W, H, t = 0) {
  const L = LOOK; if (L === LOOKS.classic) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const rnd = (i) => { const v = Math.sin(i * 12.9898 + Math.floor(t * 12) * 78.233) * 43758.5453; return v - Math.floor(v); };
  if (L.grain) { c.fillStyle = `rgba(255,255,255,${L.grain * 0.35})`; for (let i = 0; i < 1400; i++) c.fillRect(rnd(i) * W, rnd(i + 9e3) * H, 2, 2);
    c.fillStyle = `rgba(0,0,0,${L.grain})`; for (let i = 0; i < 1400; i++) c.fillRect(rnd(i + 3e3) * W, rnd(i + 6e3) * H, 2, 2); }
  if (L.bars) { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.25, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (L.paper) { c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(214,190,150,0.16)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(120,90,50,0.08)'; c.lineWidth = 1; for (let i = 0; i < 160; i++) { const x = (i * 7919) % W, y = (i * 104729) % H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + (i % 40), y + ((i % 7) - 3)); c.stroke(); } }
  if (L.hatch) { c.strokeStyle = 'rgba(36,33,28,0.10)'; c.lineWidth = 2; for (let i = -H; i < W; i += 14) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 120, 120); c.stroke(); c.beginPath(); c.moveTo(i + H - 120, H - 120); c.lineTo(i + H, H); c.stroke(); } }
  if (L.grid) { c.strokeStyle = 'rgba(220,235,255,0.10)'; c.lineWidth = 1; for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
  if (L.dots) { c.fillStyle = 'rgba(20,14,8,0.07)'; for (let y = 4; y < H; y += 12) for (let x = (y / 12) % 2 ? 10 : 4; x < W; x += 12) { c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); } }
  if (L.dust) { c.fillStyle = 'rgba(235,232,222,0.10)'; for (let i = 0; i < 900; i++) c.fillRect(rnd(i) * W, rnd(i + 4e3) * H, 2 + (i % 3), 1); c.fillStyle = 'rgba(235,232,222,0.035)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(((i * 7919) % 97) / 97 * W, ((i * 104729) % 89) / 89 * H, 260, 70, 0.3, 0, 7); c.fill(); } }
  if (L.canvas) { c.globalCompositeOperation = 'overlay'; c.fillStyle = 'rgba(255,240,215,0.10)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); c.globalCompositeOperation = 'source-over'; }
  c.restore();
}
// More actions, so the same few poses don't carry every story.
Object.assign(POSES, {
  lookBack: () => ({lean: -0.05, lArm: [0.15, 0.2], rArm: [0.1, 0.25]}),
  phone: () => ({rArm: [0.4, 2.4], lArm: [0.15, 0.3]}),
  carry: () => ({lean: 0.08, lArm: [0.9, 1.1], rArm: [0.9, 1.0]}),
  headInHands: () => ({drop: 0.34, lean: 0.55, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5], lArm: [1.9, 1.5], rArm: [1.8, 1.6]}),
  argue: (ph = 0) => ({lean: 0.12, rArm: [1.9 + Math.sin(ph * 3) * 0.3, 0.4], lArm: [0.9, 0.7]}),
  shrug: () => ({lArm: [0.6, -1.9], rArm: [0.6, -1.9]}),
  peek: () => ({lean: 0.35, drop: 0.08, lArm: [1.2, 0.5], rArm: [0.4, 0.3], lLeg: [0.3, -0.4], rLeg: [-0.1, -0.2]}),
  read: () => ({lean: 0.12, lArm: [1.0, 1.0], rArm: [1.0, 0.9]}),
  type: (ph = 0) => ({drop: 0.34, lean: 0.2, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5], lArm: [1.15 + Math.sin(ph * 9) * 0.08, 0.5], rArm: [1.1 + Math.sin(ph * 9 + 2) * 0.08, 0.55]}),
  drive: () => ({drop: 0.34, lLeg: [1.5, -1.3], rLeg: [1.45, -1.3], lArm: [1.3, 0.2], rArm: [1.25, 0.25]}),
  dig: (ph = 0) => ({lean: 0.4 + Math.sin(ph) * 0.15, lArm: [1.6 + Math.sin(ph) * 0.4, 0.2], rArm: [1.3 + Math.sin(ph) * 0.4, 0.3], lLeg: [0.35, -0.3], rLeg: [-0.25, -0.1]}),
  handshake: () => ({rArm: [1.3, 0.25], lArm: [0.12, 0.2]}),
  slump: () => ({lean: 0.25, drop: 0.05, lArm: [0.05, 0.05], rArm: [0.05, 0.05]}),
  wave: (ph = 0) => ({rArm: [2.6, 0.3 + Math.sin(ph * 6) * 0.4], lArm: [0.12, 0.2]}),
  lie: () => ({}),
  crawl: (ph = 0) => ({lean: 1.25, drop: 0.42, lArm: [1.45 + Math.sin(ph) * 0.35, -0.2], rArm: [1.45 - Math.sin(ph) * 0.35, -0.2], lLeg: [1.6 + Math.sin(ph) * 0.2, -1.6], rLeg: [1.6 - Math.sin(ph) * 0.2, -1.7]}),
  push: (ph = 0) => ({lean: 0.4, lArm: [1.45, 0.1 + Math.sin(ph) * 0.1], rArm: [1.4, 0.15 + Math.sin(ph) * 0.1], lLeg: [0.45, -0.2], rLeg: [-0.35, -0.1]}),
  hammer: (ph = 0) => ({lean: 0.15, rArm: [2.4 - Math.abs(Math.sin(ph * 2)) * 1.3, 0.3], lArm: [1.2, 0.4]}),
  sitChair: () => ({drop: 0.3, lLeg: [1.55, -1.5], rLeg: [1.5, -1.5], lArm: [0.6, 0.9], rArm: [0.5, 1.0]}),
});
