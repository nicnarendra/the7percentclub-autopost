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
