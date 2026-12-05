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

function limb(c, x, y, a1, a2, l1, l2, w, col, f) {
  const x1 = x + Math.sin(a1) * l1 * f, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a1 + a2) * l2 * f, y2 = y1 + Math.cos(a1 + a2) * l2;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  return [x2, y2];
}

export function actor(c, x, y, h, pose = {}, style = STYLES.prisoner, o = {}) {
  const f = o.face === 'left' ? -1 : 1, s = style; const lean = pose.lean || 0, drop = (pose.drop || 0) * h;
  const th = h * 0.25, sh = h * 0.24, to = h * 0.31, ua = h * 0.16, fa = h * 0.15, r = h * 0.072;
  const hipX = x, hipY = y - th - sh + drop;
  const shX = hipX + Math.sin(lean) * to * f, shY = hipY - Math.cos(lean) * to;
  const L = (p, d) => p || d;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  // back limbs (darker)
  limb(c, hipX, hipY, ...L(pose.rLeg, [0.08, 0]), th, sh, h * 0.085, shade(s.pants, 0.75), f);
  const bh = limb(c, shX, shY + h * 0.02, ...L(pose.rArm, [0.12, 0.15]), ua, fa, h * 0.065, shade(s.jacket || s.shirt, 0.75), f);
  // torso
  c.save(); c.translate(hipX, hipY); c.rotate(lean * f); c.fillStyle = s.jacket || s.shirt; c.beginPath(); c.roundRect(-h * 0.085, -to - h * 0.01, h * 0.17, to + h * 0.04, h * 0.05); c.fill();
  if (s.jacket) { c.fillStyle = s.shirt; c.beginPath(); c.moveTo(-h * 0.025 * f, -to); c.lineTo(h * 0.03 * f, -to); c.lineTo(0, -to + h * 0.12); c.fill(); c.fillStyle = s.tie; c.fillRect(-h * 0.008, -to + h * 0.01, h * 0.016, h * 0.11); }
  if (s === STYLES.guard || s === STYLES.officer) { c.fillStyle = '#c9a74a'; c.beginPath(); c.arc(h * 0.04 * f, -to + h * 0.08, h * 0.014, 0, 7); c.fill(); }
  c.restore();
  // front limbs
  limb(c, hipX, hipY, ...L(pose.lLeg, [-0.08, 0]), th, sh, h * 0.085, s.pants, f);
  const fh = limb(c, shX, shY + h * 0.02, ...L(pose.lArm, [-0.12, 0.15]), ua, fa, h * 0.065, s.jacket || s.shirt, f);
  c.fillStyle = s.skin; for (const [hx, hy] of [bh, fh]) { c.beginPath(); c.arc(hx, hy, h * 0.03, 0, 7); c.fill(); }
  // head
  const hx = shX + Math.sin(lean) * r * 1.3 * f, hy = shY - r * 1.25;
  c.fillStyle = s.skin; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill();
  c.fillStyle = s.hair; c.beginPath(); c.arc(hx - r * 0.15 * f, hy - r * 0.2, r * 0.98, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  if (!o.noFace) { c.fillStyle = '#1a1410'; c.beginPath(); c.arc(hx + r * 0.45 * f, hy - r * 0.05, r * 0.12, 0, 7); c.fill(); }
  if (s.cap) { c.fillStyle = s.cap; c.beginPath(); c.roundRect(hx - r * 1.05, hy - r * 1.15, r * 2.1, r * 0.7, r * 0.3); c.fill(); c.fillRect(hx - r * 0.1 * f, hy - r * 0.55, r * 1.3 * f, r * 0.22); }
  if (s.hat) { c.fillStyle = s.hat; c.fillRect(hx - r * 1.4, hy - r * 0.75, r * 2.8, r * 0.28); c.beginPath(); c.roundRect(hx - r * 0.9, hy - r * 1.6, r * 1.8, r * 0.95, r * 0.25); c.fill(); }
  // props in the front hand
  if (o.torch) { const [tx, ty] = fh; c.fillStyle = '#2b2b2b'; c.fillRect(tx - 6, ty - 6, 30 * f, 12); const g = c.createRadialGradient(tx + 30 * f, ty, 4, tx + 260 * f, ty + 40, 220); g.addColorStop(0, 'rgba(255,240,190,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(tx + 30 * f, ty); c.lineTo(tx + 520 * f, ty - 160); c.lineTo(tx + 520 * f, ty + 220); c.closePath(); c.fill(); }
  if (o.tool === 'spoon') { const [tx, ty] = fh; c.save(); c.translate(tx, ty); c.rotate(-0.5 * f); c.fillStyle = '#cfd3d8'; c.fillRect(0, -4, 60 * f, 8); c.beginPath(); c.ellipse(64 * f, 0, 14, 9, 0, 0, 7); c.fill(); c.restore(); }
  if (o.tool === 'paddle') { const [tx, ty] = fh; c.save(); c.translate(tx, ty); c.rotate(0.6 * f); c.fillStyle = '#7a5a36'; c.fillRect(-4, -60, 8, 170); c.fillRect(-14, 100, 28, 50); c.restore(); }
  if (o.tool === 'paper') { const [tx, ty] = fh; c.fillStyle = '#efe9dc'; c.fillRect(tx - 10, ty - 30, 46 * f, 60); }
  if (o.tool === 'drill') { const [tx, ty] = fh; c.fillStyle = '#5b636e'; c.fillRect(tx - 10, ty - 16, 60 * f, 32); c.fillStyle = '#c9ced4'; c.fillRect(tx + 50 * f, ty - 3, 34 * f, 6); }
  c.restore();
  return {head: [hx, hy], hand: fh, backHand: bh};
}
