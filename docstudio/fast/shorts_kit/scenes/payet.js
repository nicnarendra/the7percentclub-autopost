// ---------- Pascal Payet scenes (p_ prefix; cutout look: paper figures on a sunny Provence palette). Built new for this case. ----------
const ST_PP = {skin: '#d9a982', hair: '#2a1d14', shirt: '#e8e2d2', pants: '#4a5560', shoe: '#1a1a1a'}; // prisoner
const ST_MASK = {skin: '#1c1c1c', hair: '#1c1c1c', shirt: '#2a2a30', pants: '#1f1f24', shoe: '#111'}; // masked men
const ST_PILOT = {skin: '#e0b48e', hair: '#7a5a3a', shirt: '#f2f2ee', pants: '#2c3a54', shoe: '#111', cap: '#1d2a44'};
const ST_GUARD = {skin: '#cf9e78', hair: '#2a2018', shirt: '#5d7aa0', pants: '#26324a', shoe: '#111', cap: '#26324a'};
const ST_POL = {skin: '#d6a985', hair: '#3a2a1a', shirt: '#22304a', pants: '#1a2236', shoe: '#111'};
function pSky(c, top = '#7fc4ef', bot = '#f3e6c2') { grad(c, top, bot, 0, 760); disc(c, 1500, 170, 70, '#fff3b0'); glow(c, 1500, 170, 220, 'rgba(255,240,170,0.6)'); for (const [x, y, s] of [[420, 180, 1], [980, 120, 0.7], [1250, 260, 0.8]]) { for (const k of [-1, 0, 1]) disc(c, x + k * 50 * s, y + (k ? 10 : -10) * s, 46 * s, 'rgba(255,255,255,0.9)'); } }
function hills(c, y = 720) { c.fillStyle = '#9db36a'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 80) c.lineTo(x, y - 60 - Math.sin(x * 0.006) * 50); c.lineTo(W, H); c.lineTo(0, H); c.fill(); for (let i = 0; i < 9; i++) { const x = 300 + i * 150; box(c, x, y - 40, 14, 60, '#5b4a2a'); disc(c, x, y - 90, 34, '#4f6b3a'); } }
function heli(c, x, y, s = 1, lt = 0, {face = 1, col = '#d8d4cc'} = {}) { c.save(); c.translate(x, y); c.scale(s * face, s);
  shape(c, [[-150, -40], [60, -60], [150, -20], [150, 40], [-120, 40]], col, {lw: 5, ink: '#1a1a1a'}); shape(c, [[60, -50], [140, -20], [140, 20], [60, 20]], '#8fd0f0', {lw: 4, ink: '#1a1a1a'});
  box(c, -270, -20, 240, 26, col, {lw: 4, ink: '#1a1a1a'}); box(c, -390, -32, 22, 80, '#1a1a1a'); line(c, [[-60, 50], [-90, 80], [110, 80], [130, 50]], {lw: 6, col: '#1a1a1a'});
  box(c, 0, -76, 16, 30, '#1a1a1a'); const w = 300 * Math.abs(Math.cos(lt * 30)); line(c, [[-w, -92], [w, -92]], {lw: 8, col: '#1a1a1a'}); c.restore(); }
function roof(c, y, {wire = true} = {}) { box(c, 960, y + 200, W, 400, '#c8b8a0'); box(c, 960, y, W, 24, '#8a7a64'); for (let x = 120; x < W; x += 260) box(c, x, y + 160, 120, 90, '#6a5a48', {r: 4});
  if (wire) for (let x = 0; x < W; x += 36) { line(c, [[x, y - 4], [x + 18, y - 40], [x + 36, y - 4]], {lw: 3, col: '#555'}); } }
function wallCell(c) { wash(c, '#cfc6b4'); box(c, 960, 980, W, 200, '#9c917c'); box(c, 960, 300, 260, 220, '#7fb6d8', {lw: 10, ink: '#3a3a3a'}); for (let k = -2; k <= 2; k++) line(c, [[960 + k * 50, 190], [960 + k * 50, 410]], {lw: 8, col: '#3a3a3a'}); box(c, 560, 840, 380, 70, '#6a6250', {r: 6}); }
const PP = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_PP, o);

Object.assign(S, {
  p_heli: (c, lt, v, d) => { const m = v.mode || 'roof'; pSky(c);
    if (m === 'roof' || m === 'grasse') { roof(c, 760); const dn = easeOut(clamp01(lt / 1.4)); heli(c, 960, lerp(-80, 560, dn), 1, lt); if (lt > 1.2) { const r = actor(c, 640, 760, 300, POSES.run(ph(lt, 9)), ST_MASK, {}); actor(c, 1300, 760, 300, POSES.point(), ST_MASK, {face: 'left'}); }
      tag(c, m === 'grasse' ? 'GRASSE PRISON · 14 JULY 2007' : 'A PRISON ROOF IN FRANCE', 960, 960, lt - 0.4, {size: 38}); }
    else if (m === 'away') { hills(c); const p = easeIn(clamp01(lt / Math.max(1.5, d))); heli(c, lerp(760, 1500, p), lerp(560, 200, p), lerp(1, 0.55, p), lt); tag(c, 'GONE IN MINUTES', 960, 960, lt - 0.3); }
    else if (m === 'luynes') { hills(c); box(c, 960, 800, 900, 220, '#d8cdb6', {lw: 6, ink: '#6a5e4a'}); roof(c, 690, {wire: false}); const p = easeInOut(clamp01(lt / 2)); heli(c, 960, lerp(560, 260, p), 0.9, lt); line(c, [[960, lerp(620, 320, p)], [960, lerp(660, 380, p)]], {lw: 4, col: '#222'}); PP(c, 960, lerp(860, 560, p), 220, POSES.armsUp(), {}); tag(c, 'LUYNES · 2001', 960, 140, lt - 0.3); }
    else if (m === 'three') { roof(c, 760); heli(c, 960, 520, 1, lt); for (let i = 0; i < 3; i++) actor(c, lerp(500 + i * 120, 820 + i * 60, easeOut(clamp01((lt - i * 0.2) / 1.4))), 760, 280, POSES.run(ph(lt, 9) + i), ST_PP, {}); tag(c, 'LUYNES · 2003 · THREE OTHER INMATES', 960, 140, lt - 0.3, {size: 36}); }
    illus(c, lt); },
  p_cell: (c, lt, v, d) => { const m = v.mode || 'base'; wallCell(c);
    if (m === 'base') { PP(c, 560, 830, 420, POSES.sitChair(), {}); stamp(c, '30 YEARS', 1240, 560, lt - 0.6, {size: 120, rot: -7}); tag(c, 'SENTENCED FOR MURDER', 1240, 760, lt - 1.0, {size: 36}); }
    else if (m === 'add') { PP(c, 560, 830, 420, POSES.headInHands(), {}); const n = 30 + Math.round(7 * easeOut(clamp01((lt - 0.6) / 1.0))); box(c, 1240, 560, 420, 200, '#f6f0e2', {lw: 6, ink: '#222', r: 6}); big(c, `${n} YEARS`, 1240, 600, 100, '#c43a2e'); tag(c, '+7 FOR THE 2003 ESCAPE', 1240, 780, lt - 1.2, {size: 36}); }
    else { c.fillStyle = 'rgba(30,30,40,0.35)'; c.fillRect(0, 0, W, H); const x = lerp(1300, 600, easeInOut(clamp01(lt / 3))); PP(c, x, 960, 420, POSES.walk(ph(lt, 4)), {face: x < 900 ? 'right' : 'left'}); actor(c, 1520, 960, 440, POSES.stand(), ST_GUARD, {face: 'left'}); tag(c, 'MOVED · SOLITARY · WATCHED', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt); },
  p_hijack: (c, lt, v, d) => { pSky(c, '#9fd4f2'); box(c, 960, 900, W, 360, '#8e8a80'); for (let x = 0; x < W; x += 140) box(c, x, 860, 70, 8, '#f2efe6'); box(c, 1500, 560, 260, 380, '#e8e2d2', {lw: 6, ink: '#555'}); box(c, 1500, 400, 200, 60, '#7fb6d8');
    heli(c, 860, 760, 0.95, 0, {}); actor(c, 1080, 900, 330, POSES.armsUp(), ST_PILOT, {face: 'left'}); for (let i = 0; i < 4; i++) actor(c, 1260 + i * 80 - easeOut(clamp01(lt / 1.2)) * 60, 900, 320, i === 0 ? POSES.point() : POSES.walk(ph(lt, 6) + i), ST_MASK, {face: 'left'});
    tag(c, 'CANNES–MANDELIEU AIRPORT', 960, 140, lt - 0.3, {size: 38}); illus(c, lt); },
  p_pilot: (c, lt, v, d) => { pSky(c); hills(c); heli(c, 1260, 700, 0.85, 0); const p = easeOut(clamp01(lt / 1.6)); actor(c, lerp(1080, 720, p), 900, 360, POSES.walk(ph(lt, 5)), ST_PILOT, {face: 'left'}); actor(c, 520, 900, 360, POSES.wave(lt * 6), ST_POL, {});
    tag(c, 'THE PILOT WALKED AWAY UNHARMED', 960, 140, lt - 0.3, {size: 38}); illus(c, lt); },
  p_caught: (c, lt, v, d) => { grad(c, '#f2b25c', '#f6dfb0', 0, 760); box(c, 960, 900, W, 360, '#c9b694'); for (let i = 0; i < 5; i++) box(c, 380 + i * 290, 520, 220, 420, ['#e8c9a0', '#d9a77a', '#efe0c4', '#c98a62', '#e6d2b0'][i], {lw: 4, ink: '#6a5236'});
    const p = easeInOut(clamp01(lt / 1.5)); PP(c, lerp(900, 980, p), 900, 380, p < 1 ? POSES.lookBack() : POSES.armsUp(), {face: 'left'}); actor(c, lerp(1500, 1180, p), 900, 400, POSES.point(), ST_POL, {face: 'left'}); actor(c, lerp(420, 740, p), 900, 400, POSES.run(ph(lt, 8)), ST_POL, {});
    tag(c, 'MATARÓ, NEAR BARCELONA · SEPT 2007', 960, 140, lt - 0.3, {size: 36}); illus(c, lt); },
});
