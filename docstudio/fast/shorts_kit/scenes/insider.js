// ---------- Dunbar depot robbery scenes (i_ prefix; chalk look: an inside job drawn like a plan on a chalkboard). Built new for this case. ----------
const CH = 'rgba(240,238,228,0.92)', CHD = 'rgba(240,238,228,0.35)', CHY = '#f2d36a', CHR = '#e8756a', BOARD = '#2f3a35';
const ST_AP = {skin: '#d8b48e', hair: '#3a2a1a', shirt: '#d8d2b8', pants: '#3a4450', shoe: '#1a1a1a', tie: '#7a2a2a'}; // Allen Pace, inspector
const ST_C1 = {skin: '#8a5a3a', hair: '#111', shirt: '#2a2a2e', pants: '#1e1e22', shoe: '#111', cap: '#1e1e22'};
const ST_C2 = {skin: '#c8946a', hair: '#2a1a10', shirt: '#3a3a40', pants: '#22222a', shoe: '#111'};
const ST_GD = {skin: '#a8724c', hair: '#1a1a1a', shirt: '#4a6a8a', pants: '#2a3a4a', shoe: '#111', cap: '#2a3a4a'};
const ST_BRK = {skin: '#e0b896', hair: '#8a6a3a', shirt: '#f0ece0', pants: '#4a4a52', shoe: '#222', tie: '#2a4a7a'};
const ST_JDG = {skin: '#c89a74', hair: '#ccc', shirt: '#eee', pants: '#111', shoe: '#111', jacket: '#111'};
function board(c) { wash(c, BOARD); c.save(); c.globalAlpha = 0.06; for (let i = 0; i < 90; i++) line(c, [[(i * 211) % W, (i * 97) % H], [(i * 211) % W + 140, (i * 97) % H + 20]], {lw: 12, col: '#fff'}); c.restore(); box(c, 960, 1060, W, 40, '#6a4a2a'); }
function cl(c, pts, {col = CH, lw = 5, dash = null, p = 1} = {}) { if (p <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } let left = tot * p; const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / L[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); left -= L[i - 1]; } line(c, out, {lw, col, dash}); }
function crect(c, x, y, w, h, o = {}) { cl(c, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]], o); }
function cam(c, x, y, ang, lt, on = true) { c.save(); c.translate(x, y); c.rotate(ang); box(c, 0, 0, 60, 30, null, {lw: 4, ink: CH}); if (on) { c.globalAlpha *= 0.25 + osc(lt, 3, 0.08); shape(c, [[30, 0], [330, -110], [330, 110]], CHR); } c.restore(); }
function chalkText(c, s, x, y, size = 40, col = CH, a = 1) { mono(c, s, x, y, size, col, a, 'center', true); }

Object.assign(S, {
  i_depot: (c, lt, v, d) => { board(c); const p = clamp01(lt / 1.6); crect(c, 960, 560, 1100, 560, {p}); cl(c, [[410, 280], [960, 140], [1510, 280]], {p}); chalkText(c, 'DUNBAR ARMORED · CASH DEPOT', 960, 250, 36, CH, p);
    crect(c, 700, 700, 220, 260, {p: clamp01((lt - 0.6) / 1)}); crect(c, 1220, 600, 300, 200, {col: CHY, p: clamp01((lt - 1.0) / 1)}); chalkText(c, '$$$ VAULT', 1220, 612, 34, CHY, clamp01((lt - 1.4) / 0.4));
    if (v.mode === 'who') { actor(c, 1580, 1040, 460, POSES.point(), ST_AP, {face: 'left'}); tag(c, 'THE MAN PAID TO KEEP IT SAFE', 960, 980, lt - 0.8, {size: 36}); } illus(c, lt, CH); },
  i_plan: (c, lt, v, d) => { board(c); crect(c, 900, 520, 1000, 620, {col: CHD}); for (const [x, y, a] of [[430, 230, 0.6], [1380, 230, 2.5], [430, 810, -0.6], [1380, 810, -2.5]]) cam(c, x, y, a, lt);
    cl(c, [[520, 760], [700, 760], [700, 520], [1100, 520], [1100, 360], [1300, 360]], {col: CHY, lw: 6, dash: [16, 12], p: clamp01((lt - 0.4) / 2.2)}); const r = actor(c, 1580, 1040, 480, POSES.reach(1), ST_AP, {face: 'left'});
    box(c, r.hand[0] - 20, r.hand[1] - 10, 70, 46, '#222', {r: 6, lw: 3, ink: CH}); disc(c, r.hand[0] - 20, r.hand[1] - 10, 12, '#555'); tag(c, 'WHERE EVERY CAMERA POINTED', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, CH); },
  i_door: (c, lt, v, d) => { wash(c, '#1b2320'); board(c); crect(c, 960, 600, 280, 460); const op = easeOut(clamp01((lt - 0.4) / 0.8)); shape(c, [[820, 370], [820 + 280 * (1 - op * 0.6), 370 + op * 30], [820 + 280 * (1 - op * 0.6), 830 - op * 30], [820, 830]], '#3a4a44', {lw: 4, ink: CH});
    glow(c, 960, 600, 300, 'rgba(242,211,106,0.35)', op); actor(c, 1180, 1040, 460, POSES.reach(0.9), ST_AP, {face: 'left'}); for (let i = 0; i < 5; i++) { const x = lerp(1700 + i * 90, 1000 + i * 40, easeInOut(clamp01((lt - 0.8 - i * 0.18) / 1.4))); actor(c, x, 1040, 400, POSES.walk(ph(lt, 6) + i), i % 2 ? ST_C1 : ST_C2, {face: 'left'}); }
    tag(c, 'HIS OWN KEYS · SEPTEMBER 1997', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, CH); },
  i_guards: (c, lt, v, d) => { const m = v.mode || 'break'; board(c); crect(c, 960, 300, 1300, 40, {col: CHD});
    if (m === 'break') { box(c, 780, 860, 300, 18, null, {lw: 4, ink: CH}); line(c, [[690, 870], [690, 1040]], {lw: 4, col: CH}); line(c, [[870, 870], [870, 1040]], {lw: 4, col: CH}); actor(c, 680, 1040, 420, POSES.sitWork(ph(lt, 2)), ST_GD, {}); actor(c, 880, 1040, 420, POSES.sitChair(), ST_GD, {face: 'left'}); for (let k = 0; k < 2; k++) actor(c, lerp(1700, 1220 + k * 150, easeOut(clamp01((lt - 0.4 - k * 0.2) / 1.0))), 1040, 440, POSES.crouch(), k ? ST_C1 : ST_C2, {face: 'left'}); cam(c, 1500, 260, 2.6, lt, false); cl(c, [[1440, 200], [1560, 320]], {col: CHR, lw: 6}); tag(c, 'THE GUARDS\' BREAK', 960, 140, lt - 0.3, {size: 40}); }
    else { actor(c, 700, 1040, 420, POSES.sitChair(), ST_GD, {}); actor(c, 940, 1040, 420, POSES.sitChair(), ST_GD, {face: 'left'}); for (const x of [700, 940]) { box(c, x, 890, 130, 18, '#b8b0a0'); box(c, x, 930, 130, 18, '#b8b0a0'); }
      stamp(c, '0 SHOTS', 1380, 560, lt - 0.6, {size: 120, rot: -6, color: CHY}); tag(c, 'TAPED UP · NOT ONE SHOT FIRED', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt, CH); },
  i_vault: (c, lt, v, d) => { board(c); crect(c, 600, 560, 560, 520, {col: CHY}); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const gone = v.still ? true : (r * 4 + k) < 16 * clamp01(lt / Math.max(1.5, d - 0.5)); if (!gone) cash(c, 470 + k * 90, 380 + r * 110, 80, 60, '#7fa36a'); }
    box(c, 1380, 720, 460, 260, '#c9c4b2', {lw: 5, ink: CH}); box(c, 1640, 760, 140, 180, '#c9c4b2', {lw: 5, ink: CH}); disc(c, 1250, 860, 40, '#111'); disc(c, 1620, 860, 40, '#111');
    const t = (lt * 0.9) % 1; const r = actor(c, lerp(880, 1160, t), 1040, 420, POSES.carry(), ST_C1, {}); cash(c, r.hand[0], r.hand[1] - 20, 90, 60, '#7fa36a'); actor(c, lerp(1160, 880, (t + 0.5) % 1), 1040, 420, POSES.walk(ph(lt, 6)), ST_C2, {face: 'left'}); illus(c, lt, CH); },
  i_calendar: (c, lt, v, d) => { board(c); const yrs = ['1997', '1998', '1999']; const k = Math.min(2, Math.floor(lt / Math.max(0.6, (d - 0.4) / 3))); crect(c, 960, 520, 520, 520); cl(c, [[700, 380], [1220, 380]]); chalkText(c, yrs[k], 960, 600, 180, CHY);
    for (let i = 0; i < 12; i++) disc(c, 760 + (i % 6) * 80, 330, 10, CH); actor(c, 1520, 1040, 440, POSES.read(), ST_GD, {face: 'left'}); tag(c, 'NO ARRESTS', 960, 980, lt - 0.4, {size: 40}); illus(c, lt, CH); },
  i_broker: (c, lt, v, d) => { board(c); crect(c, 960, 800, 900, 30, {col: CHD}); box(c, 960, 790, 700, 20, '#6a4a2a'); actor(c, 600, 1040, 460, POSES.reach(1), ST_C1, {}); actor(c, 1320, 1040, 460, lt < 1.6 ? POSES.stand() : POSES.lookBack(), ST_BRK, {face: 'left'});
    for (let i = 0; i < 5; i++) { cash(c, 900 + i * 30, 760 - i * 14, 110, 50, '#7fa36a'); box(c, 900 + i * 30, 760 - i * 14, 26, 52, '#e8e0c4'); } c.save(); c.globalAlpha *= clamp01((lt - 1.2) / 0.5); disc(c, 960, 730, 110, null, {lw: 7, ink: CHR}); c.restore();
    tag(c, 'CASH STILL IN ITS BANK STRAPS', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, CH); },
  i_court: (c, lt, v, d) => { board(c); crect(c, 960, 380, 1100, 260, {col: CHD}); actor(c, 960, 500, 320, POSES.read(), ST_JDG, {}); actor(c, 620, 1040, 460, POSES.headInHands(), ST_AP, {}); actor(c, 1260, 1040, 460, POSES.stand(), ST_GD, {face: 'left'});
    stamp(c, '24 YEARS', 1000, 620, lt - 0.6, {size: 100, rot: -6, color: CHY}); tag(c, 'ALLEN PACE · SENTENCED 2001', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, CH); },
});
