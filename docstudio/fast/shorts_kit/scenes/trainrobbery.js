// ---------- Great Train Robbery scenes (t_ prefix; noir look: black figures with a cold rim light, night railway, one red light). Built new for this case. ----------
const ST_GANG = {skin: '#c99a76', hair: '#2a2018', shirt: '#3d4148', pants: '#24272c', shoe: '#101010', cap: '#2e3238'};
const ST_GANG2 = {skin: '#d6a985', hair: '#4a3a2a', shirt: '#4a4438', pants: '#2c2a26', shoe: '#101010'};
const ST_JM = {skin: '#d8ae8c', hair: '#bdb5a8', shirt: '#2f3e5a', pants: '#26324a', shoe: '#101010', cap: '#22304a'}; // driver Jack Mills, 58, railway cap
const ST_JUDGE = {skin: '#dcb08d', hair: '#e8e4da', shirt: '#eee8dc', pants: '#1a1a1a', shoe: '#101010', jacket: '#2a1414', tie: '#eee8dc'};
const ST_COP = {skin: '#d2a07a', hair: '#2a2018', shirt: '#1e2636', pants: '#1a2030', shoe: '#0c0c0c', hat: '#1a2030'};
const NIGHT1 = '#0b1018', NIGHT2 = '#1d2833', EMB = '#1a1f1c', RAIL = '#5d646c';
const G1 = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_GANG, o);
const G2 = (c, x, y, h, p, o = {}) => actor(c, x, y, h, p, ST_GANG2, o);
function tSky(c, lt, {moon = true} = {}) { grad(c, NIGHT1, NIGHT2, 0, 760); if (moon) { glow(c, 1450, 190, 160, 'rgba(220,230,240,0.35)'); disc(c, 1450, 190, 46, '#dfe4e8'); }
  for (let i = 0; i < 40; i++) disc(c, (i * 337) % W, (i * 91) % 420, 1.6, 'rgba(255,255,255,0.5)');
  c.fillStyle = '#0e1412'; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= W; x += 60) c.lineTo(x, 660 - Math.abs(Math.sin(x * 0.011)) * 70 - (x % 180 ? 0 : 30)); c.lineTo(W, 760); c.lineTo(0, 760); c.fill(); }
function tTrack(c, y, {scroll = 0} = {}) { c.fillStyle = EMB; c.fillRect(0, y, W, H - y); for (let x = -((scroll * 60) % 60); x < W; x += 60) box(c, x, y + 18, 40, 12, '#2c2a26'); line(c, [[0, y + 8], [W, y + 8]], {lw: 6, col: RAIL}); line(c, [[0, y + 26], [W, y + 26]], {lw: 6, col: RAIL}); }
function tSignal(c, x, y, {green = 1, red = 0, glove = 0} = {}) { box(c, x, y - 230, 18, 460, '#2a2e33'); box(c, x, y - 500, 110, 210, '#15181b', {r: 14});
  disc(c, x, y - 545, 34, green > 0.05 ? `rgba(80,220,120,${0.25 + 0.75 * green})` : '#16301f'); glow(c, x, y - 545, 200, 'rgba(80,220,120,0.5)', green);
  disc(c, x, y - 455, 34, red > 0.05 ? `rgba(240,60,50,${0.25 + 0.75 * red})` : '#3a1412'); glow(c, x, y - 455, 260, 'rgba(240,60,50,0.55)', red);
  if (glove > 0) { c.save(); c.globalAlpha *= glove; shape(c, [[x - 40, y - 585], [x + 40, y - 585], [x + 46, y - 520], [x - 46, y - 515]], '#3b3128'); for (let i = 0; i < 4; i++) box(c, x - 30 + i * 20, y - 600, 14, 34, '#3b3128', {r: 6}); c.restore(); }
  for (let k = 0; k < 6; k++) line(c, [[x - 40, y - 330 + k * 42], [x + 40, y - 330 + k * 42]], {lw: 4, col: '#3a3f45'}); }
function tLoco(c, x, y, s = 1, {lamp = 1} = {}) { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, -150, 620, 190, '#2b3a34', {r: 12}); box(c, -250, -210, 120, 90, '#9fb2a8', {r: 6}); shape(c, [[-310, -245], [310, -245], [300, -270], [-300, -270]], '#24302b');
  box(c, 60, -150, 360, 16, '#c8b25a'); for (const wx of [-220, -120, 120, 220]) { disc(c, wx, -40, 34, '#151515'); disc(c, wx, -40, 12, '#555'); } box(c, 0, -60, 600, 26, '#1a1a1a');
  glow(c, -320, -110, 180, 'rgba(255,240,200,0.5)', lamp); disc(c, -316, -110, 14, '#fff5d6'); mono(c, 'D326', 160, -195, 34, '#c8c0a8', 0.9, 'center', true); c.restore(); }
function tCoach(c, x, y, s = 1, label = 'ROYAL MAIL') { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, -150, 600, 190, '#5c1f1c', {r: 10}); for (let i = 0; i < 5; i++) box(c, -220 + i * 110, -175, 70, 60, '#26100f', {r: 4}); box(c, 0, -95, 560, 6, '#c8b25a');
  mono(c, label, 0, -100, 30, '#e8d9a8', 0.9, 'center', true); for (const wx of [-200, -120, 120, 200]) disc(c, wx, -40, 30, '#151515'); c.restore(); }
function mailbag(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, [[-38, 40], [38, 40], [30, -30], [12, -48], [-12, -48], [-30, -30]], '#9a8a68', {lw: 3, ink: '#2a2418'}); line(c, [[-14, -44], [14, -44]], {lw: 6, col: '#4a3a26'}); mono(c, 'GPO', 0, 14, 20, '#3a2e1e', 1, 'center', true); c.restore(); }
function torchBeam(c, x, y, ang, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); const g = c.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, 'rgba(255,240,190,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -90); c.lineTo(420, 90); c.fill(); c.restore(); }
function lorry(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); box(c, -60, -170, 380, 230, '#4b4f3a', {r: 6}); box(c, 200, -130, 150, 150, '#3e4230', {r: 10}); box(c, 230, -160, 70, 60, '#8a9a96', {r: 4}); for (const wx of [-170, 40, 220]) { disc(c, wx, -40, 42, '#121212'); disc(c, wx, -40, 14, '#555'); } c.restore(); }
function farmhouse(c, x, y) { shape(c, [[x - 330, y - 260], [x, y - 430], [x + 330, y - 260]], '#2a2622'); box(c, x, y - 130, 600, 260, '#4a4038'); for (const wx of [-170, 170]) { box(c, x + wx, y - 150, 90, 90, '#e8c070'); glow(c, x + wx, y - 150, 160, 'rgba(255,200,110,0.35)'); line(c, [[x + wx, y - 195], [x + wx, y - 105]], {lw: 4, col: '#2a2622'}); }
  box(c, x, y - 70, 90, 140, '#2a2016'); box(c, x + 200, y - 380, 50, 110, '#2a2622'); }
function monopoly(c, x, y, s = 1, lt = 0) { c.save(); c.translate(x, y); c.scale(s, s * 0.5); box(c, 0, 0, 520, 520, '#d9e8d2', {lw: 6, ink: '#2a2a2a'}); const cols = ['#8b4a2b', '#9bd1f0', '#d13a8e', '#f08a24', '#e03030', '#f0d020', '#2a9a4a', '#2a4ab0'];
  for (let i = 0; i < 8; i++) { const t = i / 8; box(c, -260 + t * 520 + 32, -235, 60, 30, cols[i]); box(c, 235, -260 + t * 520 + 32, 30, 60, cols[(i + 4) % 8]); } box(c, 0, 0, 300, 120, '#c83c2c', {r: 8}); c.restore();
  c.save(); c.translate(x, y); c.font = '700 40px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('MONOPOLY', 0, 14); c.restore(); }
function ketchup(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, [[-30, 0], [30, 0], [34, -120], [14, -160], [14, -200], [-14, -200], [-14, -160], [-34, -120]], '#b3221c', {lw: 3, ink: '#3a0a08'}); box(c, 0, -205, 34, 22, '#eee', {r: 4}); box(c, 0, -70, 54, 44, '#f2ead6', {r: 4}); c.restore(); }
function fprint(c, x, y, s = 1, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(120,200,255,0.9)'; c.lineWidth = 2.4; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x, y, (8 + k * 6) * s, (11 + k * 7.5) * s, 0.2, 0.3, 6.0); c.stroke(); } c.restore(); }

Object.assign(S, {
  t_signal: (c, lt, v, d) => { const m = v.mode || 'glove'; tSky(c, lt); tTrack(c, 840); const sx = 1060;
    if (m === 'glove') { const p = easeInOut(clamp01((lt - 0.6) / 1.2)); tSignal(c, sx, 840, {green: 1 - p, glove: p}); G1(c, sx - 120, 840, 560, POSES.climb(ph(lt, 4)), {}); tag(c, 'A GLOVE OVER THE GREEN LIGHT', 960, 140, lt - 0.4); }
    else if (m === 'battery') { const p = easeOut(clamp01((lt - 1.0) / 0.5)); tSignal(c, sx, 840, {green: 0, glove: 1, red: p}); G2(c, sx + 170, 840, 520, POSES.kneelWork(ph(lt, 3)), {face: 'left'}); box(c, sx + 60, 820, 110, 70, '#7a6a3a', {r: 6, lw: 3}); mono(c, '6V', sx + 60, 830, 28, '#1a1a1a', 1, 'center', true);
      line(c, [[sx + 60, 790], [sx + 20, 700], [sx + 4, 420]], {lw: 3, col: '#c43', dash: [8, 6]}); tag(c, 'A BATTERY LIGHTS THE RED', 960, 140, lt - 0.4); }
    else { tSignal(c, sx, 840, {red: 0.85 + osc(lt, 8, 0.15), glove: 1}); const p = easeOut(clamp01(lt / Math.max(1.5, d - 0.4))); glow(c, 300 + p * 300, 700, 160 + p * 120, 'rgba(255,240,200,0.6)'); disc(c, 300 + p * 300, 700, 10 + p * 8, '#fff5d6'); }
    tag(c, 'SEARS CROSSING · 3 A.M.', 960, 990, lt - 0.8, {size: 36}); illus(c, lt); },
  t_cab: (c, lt, v, d) => { const m = v.mode || 'brake'; wash(c, '#141a1e'); box(c, 960, 380, 1180, 440, '#0b1018', {r: 20, lw: 16, ink: '#2b3a34'}); disc(c, 1150, 380, 16, '#e83a2e'); glow(c, 1150, 380, 260, 'rgba(240,60,50,0.45)', 0.8 + osc(lt, 7, 0.2));
    box(c, 960, 860, W, 380, '#1f2a26'); box(c, 700, 720, 240, 90, '#2a3530', {r: 8}); for (let i = 0; i < 3; i++) { disc(c, 640 + i * 60, 710, 22, '#d8d2c0', {lw: 3, ink: '#111'}); line(c, [[640 + i * 60, 710], [640 + i * 60 + 14 * Math.cos(lt * (i + 1)), 696]], {lw: 3, col: '#111'}); }
    if (m === 'brake') { const p = easeInOut(clamp01((lt - 0.5) / 1.0)); actor(c, 1180, 1020, 640, p < 0.5 ? POSES.sitChair() : POSES.pull(ph(lt, 2)), ST_JM, {face: 'left'}); line(c, [[980, 700], [980 + 40 * p, 600]], {lw: 14, col: '#777'}); tag(c, 'DRIVER JACK MILLS STOPS THE TRAIN', 960, 140, lt - 0.3, {size: 38}); }
    else { c.save(); c.globalAlpha *= 0.85; actor(c, 1160, 1030, 620, POSES.headInHands(), ST_JM, {face: 'left'}); c.restore(); c.fillStyle = 'rgba(5,8,10,0.45)'; c.fillRect(0, 0, W, H); G1(c, 560, 1030, 600, POSES.point(), {}); tag(c, 'JACK MILLS · 58 · TRAIN DRIVER', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt); },
  t_train: (c, lt, v, d) => { const m = v.mode || 'stop'; tSky(c, lt); const roll = m === 'move' ? easeInOut(clamp01(lt / Math.max(2, d))) * 260 : 0;
    if (m === 'bridge') { c.fillStyle = '#121614'; c.fillRect(0, 700, W, 380); shape(c, [[560, 1080], [560, 860], [640, 790], [1280, 790], [1360, 860], [1360, 1080]], '#232624'); c.fillStyle = NIGHT1; c.beginPath(); c.ellipse(960, 1080, 260, 220, 0, Math.PI, 0); c.fill(); tTrack(c, 690); }
    else tTrack(c, 840);
    const ty = m === 'bridge' ? 690 : 840; tLoco(c, 520 + roll, ty, 1, {lamp: 1}); tCoach(c, 1160 + roll, ty, 1, 'TRAVELLING POST OFFICE'); tCoach(c, 1780 + roll, ty, 1, 'ROYAL MAIL');
    if (m === 'stop') { for (let i = 0; i < 4; i++) { const x = lerp(1700 - i * 150, 1100 - i * 170, easeOut(clamp01((lt - 0.3 - i * 0.15) / 1.6))); const r = (i % 2 ? G2 : G1)(c, x, 860, 360, POSES.run(ph(lt, 9) + i), {face: 'left'}); torchBeam(c, r.hand[0], r.hand[1], Math.PI + 0.2, 0.8); } tag(c, 'THE GANG TAKES OVER THE TRAIN', 960, 140, lt - 0.3); }
    if (m === 'bridge') tag(c, 'BRIDEGO BRIDGE · 8 AUGUST 1963', 960, 140, lt - 0.3);
    illus(c, lt); },
  t_chain: (c, lt, v, d) => { tSky(c, lt, {moon: false}); c.fillStyle = '#141916'; c.beginPath(); c.moveTo(0, 520); c.lineTo(820, 520); c.lineTo(1500, 980); c.lineTo(W, 980); c.lineTo(W, H); c.lineTo(0, H); c.fill(); tCoach(c, 420, 520, 0.9, 'HVP COACH'); lorry(c, 1560, 990, 0.9);
    const men = [[760, 560], [900, 650], [1040, 745], [1180, 840], [1320, 930]]; men.forEach(([x, y], i) => (i % 2 ? G2 : G1)(c, x, y, 330, i % 3 === 2 ? POSES.reach(1) : POSES.carry(), {face: i % 2 ? 'left' : 'right'}));
    for (let k = 0; k < 7; k++) { const t = ((lt * 0.7 + k / 7) % 1); const seg = t * 4, i = Math.min(3, Math.floor(seg)), f = seg - i; const [x1, y1] = men[i], [x2, y2] = men[i + 1]; mailbag(c, lerp(x1, x2, f) + 30, lerp(y1, y2, f) - 230 - Math.sin(f * Math.PI) * 40, 0.8, f * 0.5); }
    const n = Math.min(120, Math.floor(clamp01(lt / Math.max(2, d - 0.5)) * 120)); box(c, 960, 130, 520, 90, 'rgba(12,12,14,0.84)'); big(c, `${n} MAILBAGS`, 960, 158, 70, GOLD); mono(c, 'IN ABOUT 30 MINUTES', 960, 220, 30, TXT, 0.9, 'center', true); illus(c, lt); },
  t_cash: (c, lt, v, d) => { wash(c, '#12100c'); glow(c, 960, 520, 620, 'rgba(255,200,120,0.18)'); box(c, 960, 960, W, 260, '#221c14'); const p = clamp01(lt / Math.max(1.5, d - 0.4));
    for (let i = 0; i < 70 * p; i++) { const x = 760 + ((i * 97) % 400), y = 880 - Math.floor(i / 12) * 26; cash(c, x, y, 110, 46, i % 3 ? '#8a9a6a' : '#a8a070'); }
    for (let k = 0; k < 10; k++) { const t = (lt * 0.9 + k * 0.1) % 1; c.save(); c.translate(600 + k * 90 + Math.sin(k) * 40, 200 + t * 640); c.rotate(t * 6 + k); cash(c, 0, 0, 100, 42, '#a8a070'); c.restore(); }
    mailbag(c, 520, 860, 1.6, -0.4); mailbag(c, 1400, 870, 1.5, 0.3); illus(c, lt); },
  t_farm: (c, lt, v, d) => { const m = v.mode || 'hide';
    if (m === 'hide') { tSky(c, lt); box(c, 960, 930, W, 300, '#151a14'); farmhouse(c, 900, 840); lorry(c, 1450, 900, 0.7); G1(c, 1200, 900, 300, POSES.carry(), {face: 'left'}); G2(c, 1290, 900, 300, POSES.walk(ph(lt, 6)), {face: 'left'}); tag(c, 'LEATHERSLADE FARM · 27 MILES AWAY', 960, 140, lt - 0.3, {size: 38}); illus(c, lt); return; }
    wash(c, '#2a2118'); glow(c, 960, 160, 700, 'rgba(255,200,110,0.35)'); line(c, [[960, 0], [960, 120]], {lw: 3, col: '#111'}); disc(c, 960, 140, 24, '#ffe2a0'); box(c, 960, 930, W, 300, '#3a2e22'); box(c, 960, 780, 900, 40, '#5a4330', {r: 6});
    if (m === 'monopoly') { monopoly(c, 960, 730, 1, lt); G1(c, 560, 960, 520, POSES.sitWork(ph(lt, 2)), {}); G2(c, 1360, 960, 520, lt % 2 < 1 ? POSES.argue(lt) : POSES.shrug(), {face: 'left'}); for (let k = 0; k < 6; k++) cash(c, 760 + k * 40, 700 - k * 5, 90, 36, '#a8a070'); tag(c, 'PASSING THE TIME WITH MONOPOLY', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'wipe') { monopoly(c, 760, 730, 0.8, lt); ketchup(c, 1180, 760, 0.9); const r = G1(c, 1420, 960, 540, POSES.reach(0.8 + osc(lt, 9, 0.2)), {face: 'left'}); box(c, r.hand[0], r.hand[1], 70, 40, '#e8e0cc', {r: 8}); G2(c, 460, 960, 520, POSES.lookBack(), {face: 'right'}); tag(c, 'WIPED CLEAN BEFORE THEY FLED', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'prints') { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H); monopoly(c, 780, 740, 0.9, lt); ketchup(c, 1240, 780, 1.1); const a = clamp01((lt - 0.5) / 0.6); fprint(c, 700, 720, 1.2, a); fprint(c, 1240, 690, 0.9, clamp01((lt - 1.1) / 0.6));
      const mx = lerp(1500, 1260, easeOut(clamp01(lt / 1.2))); disc(c, mx, 640, 110, 'rgba(200,230,255,0.12)', {lw: 14, ink: '#999'}); line(c, [[mx + 80, 720], [mx + 190, 860]], {lw: 22, col: '#555'}); tag(c, 'FINGERPRINTS LEFT BEHIND', 960, 140, lt - 0.3); }
    illus(c, lt); },
  t_court: (c, lt, v, d) => { wash(c, '#1c1712'); box(c, 960, 380, 1300, 300, '#3a2a1c', {lw: 6, ink: '#120c08'}); box(c, 960, 170, 260, 200, '#4a3424', {r: 120}); disc(c, 960, 160, 70, '#c8a050'); actor(c, 960, 520, 420, POSES.read(), ST_JUDGE, {});
    for (let i = 0; i < 5; i++) { const r = (i % 2 ? G2 : G1)(c, 520 + i * 220, 1040, 420, [POSES.slump(), POSES.headInHands(), POSES.lookBack(), POSES.slump(), POSES.stand()][i], {face: 'right'}); }
    actor(c, 1620, 1040, 440, POSES.stand(), ST_COP, {face: 'left'}); stamp(c, '30 YEARS', 960, 640, lt - 0.9, {size: 140, rot: -8}); tag(c, 'AYLESBURY · APRIL 1964', 960, 90, lt - 0.3, {size: 36}); illus(c, lt); },
  t_wall: (c, lt, v, d) => { wash(c, '#20232a'); box(c, 960, 520, W, 820, '#3c3a36'); for (let y = 120; y < 940; y += 60) for (let x = (y / 60) % 2 ? 0 : 60; x < W; x += 120) box(c, x, y, 116, 56, '#46433e', {lw: 2, ink: '#2a2826'}); box(c, 960, 1010, W, 140, '#1a1c20');
    const up = easeInOut(clamp01((lt - 0.3) / 1.6)); line(c, [[1080, 130], [1020, 960]], {lw: 10, col: '#8a7a5a'}); line(c, [[1160, 130], [1100, 960]], {lw: 10, col: '#8a7a5a'}); for (let k = 0; k < 12; k++) line(c, [[1074 - k * 5, 190 + k * 66], [1154 - k * 5, 190 + k * 66]], {lw: 6, col: '#8a7a5a'});
    G2(c, 1080, lerp(960, 330, up), 380, POSES.climb(ph(lt, 5)), {}); tag(c, 'RONNIE BIGGS · WANDSWORTH PRISON · 1965', 960, 990, lt - 0.3, {size: 36}); illus(c, lt); },
});
