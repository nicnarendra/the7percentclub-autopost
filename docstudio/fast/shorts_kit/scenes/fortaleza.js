// ---------- Fortaleza Central Bank tunnel scenes (f_ prefix; poster look: bold flat colours in hot Brazilian light). Built new for this case. ----------
const ST_FA = {skin: '#b97c52', hair: '#1a120c', shirt: '#e2a23a', pants: '#2a3c5a', shoe: '#1a1a1a'};
const ST_FB = {skin: '#8a5a3a', hair: '#1a120c', shirt: '#2f8a6a', pants: '#3a2a22', shoe: '#1a1a1a'};
const ST_FC = {skin: '#c99068', hair: '#3a2416', shirt: '#d8d2c2', pants: '#4a4a52', shoe: '#1a1a1a', cap: '#c43a2e'};
const ST_CLERK = {skin: '#c08a62', hair: '#2a1a10', shirt: '#f2f2ee', pants: '#2a2a34', shoe: '#111', tie: '#1e3a6a'};
const ST_FPOL = {skin: '#a8724c', hair: '#111', shirt: '#2a2a2a', pants: '#1c1c1c', shoe: '#0c0c0c', cap: '#1c1c1c'};
const SUN = '#f6c34a', TERRA = '#c4572e', TEAL = '#1e7a7a', CREAM = '#f6ecd4', INKF = '#14110e';
function fSky(c) { grad(c, '#f7a23a', '#fbe0a6', 0, 700); disc(c, 1480, 200, 110, '#fff2c0'); }
function soil(c, y0) { box(c, 960, (y0 + H) / 2, W, H - y0, '#8a5a34'); c.save(); c.globalAlpha = 0.25; for (let i = 0; i < 60; i++) disc(c, (i * 197) % W, y0 + 30 + (i * 53) % (H - y0 - 40), 6 + (i % 4) * 3, '#5a3a20'); c.restore(); }
function notes(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 4; k++) { box(c, 0, -k * 14, 150, 64, k % 2 ? '#e8c86a' : '#f0d47a', {r: 4, lw: 3, ink: INKF}); } box(c, 0, -42, 40, 64, '#ffffff', {r: 2}); mono(c, 'R$50', 0, -30, 26, INKF, 1, 'center', true); c.restore(); }
function shopFront(c, x, y, lit = false) { box(c, x, y - 230, 560, 460, CREAM, {lw: 6, ink: INKF}); box(c, x, y - 400, 580, 90, TEAL, {lw: 6, ink: INKF}); text(c, 'GRAMA SINTÉTICA', x, y - 384, {size: 46, color: CREAM});
  box(c, x - 120, y - 150, 200, 300, '#3a2a22', {lw: 5, ink: INKF}); box(c, x + 150, y - 220, 180, 140, lit ? '#fff2a0' : '#8fd0d8', {lw: 5, ink: INKF}); for (let k = 0; k < 6; k++) shape(c, [[x + 80 + k * 26, y - 160], [x + 92 + k * 26, y - 200], [x + 104 + k * 26, y - 160]], '#3fae5a'); }

Object.assign(S, {
  f_vault: (c, lt, v, d) => { const m = v.mode || 'hole'; wash(c, '#e9dfc8'); box(c, 960, 300, W, 600, '#d6ccb2'); box(c, 960, 860, W, 440, '#b8ad94', {lw: 0}); for (let k = 0; k < 6; k++) box(c, 260 + k * 280, 380, 220, 420, '#7f8a8a', {lw: 6, ink: INKF});
    const p = easeOut(clamp01(lt / 1.0)); c.save(); c.translate(960, 870); c.scale(1, 0.36); disc(c, 0, 0, 170 * p, '#1a120c', {lw: 8, ink: INKF}); c.restore();
    if (m === 'hole') { actor(c, lerp(1500, 1260, easeOut(clamp01(lt / 1.2))), 1000, 440, lt < 1.6 ? POSES.walk(ph(lt, 5)) : POSES.armsUp(), ST_CLERK, {face: 'left'}); tag(c, 'MONDAY · 8 AUGUST 2005', 960, 120, lt - 0.3, {size: 40}); }
    else { actor(c, 960, lerp(1150, 940, easeOut(clamp01((lt - 0.3) / 1.0))), 300, POSES.climb(ph(lt, 5)), ST_FA, {}); const r = actor(c, 640, 1000, 420, POSES.carry(), ST_FB, {}); notes(c, r.hand[0], r.hand[1] - 20, 0.8); tag(c, 'ONE WEEKEND IN AUGUST', 960, 120, lt - 0.3, {size: 40}); }
    illus(c, lt, INKF); },
  f_shop: (c, lt, v, d) => { fSky(c); box(c, 960, 960, W, 240, '#a89a82'); box(c, 960, 840, W, 20, '#6a5e4e'); shopFront(c, 700, 840, lt > 1.2); box(c, 1440, 500, 380, 680, '#e4e0d6', {lw: 6, ink: INKF}); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) box(c, 1360 + k * 160, 280 + r * 130, 110, 80, '#9fc8d8', {lw: 4, ink: INKF}); text(c, 'BANCO CENTRAL', 1440, 230, {size: 36, color: INKF});
    actor(c, lerp(300, 560, easeOut(clamp01(lt / 1.5))), 900, 300, POSES.carry(), ST_FC, {}); tag(c, 'ABOUT 80 METRES FROM THE BANK', 960, 120, lt - 0.3, {size: 38}); illus(c, lt, INKF); },
  f_dig: (c, lt, v, d) => { wash(c, '#3a2a20'); soil(c, 0); glow(c, 960, 360, 520, 'rgba(255,220,140,0.45)'); line(c, [[960, 0], [960, 230]], {lw: 4, col: INKF}); disc(c, 960, 250, 24, '#fff2b0');
    actor(c, 760, 900, 460, POSES.dig(ph(lt, 6)), ST_FA, {}); actor(c, 1180, 900, 460, POSES.hammer(ph(lt, 7)), ST_FB, {face: 'left'}); for (let i = 0; i < 8; i++) { const t = (lt * 1.3 + i / 8) % 1; disc(c, 860 + i * 20, 760 - Math.sin(t * Math.PI) * 120, 8, '#5a3a20'); }
    actor(c, 1500, 900, 440, POSES.carry(), ST_FC, {face: 'left'}); box(c, 1500, 700, 120, 80, '#c8a878', {lw: 3, ink: INKF}); tag(c, 'BEHIND THE SHOP DOOR', 960, 120, lt - 0.3, {size: 40}); illus(c, lt, CREAM); },
  f_section: (c, lt, v, d) => { const m = v.mode || 'plain'; grad(c, '#f7a23a', '#fbe0a6', 0, 360); box(c, 960, 360, W, 20, '#6a5e4e'); soil(c, 370); shopFront(c, 560, 360); c.save(); c.translate(1440, 360); box(c, 0, -170, 380, 340, '#e4e0d6', {lw: 6, ink: INKF}); text(c, 'BANCO CENTRAL', 0, -200, {size: 34, color: INKF}); c.restore();
    box(c, 1440, 760, 260, 200, '#7f8a8a', {lw: 6, ink: INKF}); text(c, 'VAULT', 1440, 774, {size: 44, color: CREAM}); const p = m === 'plain' ? easeInOut(clamp01(lt / Math.max(2, d - 0.4))) : 1; const tx = lerp(640, 1310, p);
    line(c, [[560, 420], [560, 800], [tx, 800]], {lw: 80, col: '#2a1a10'}); if (m === 'detail') { for (let x = 640; x < 1310; x += 90) { line(c, [[x, 760], [x, 840]], {lw: 8, col: '#c8a060'}); line(c, [[x - 30, 760], [x + 30, 760]], {lw: 8, col: '#c8a060'}); }
      for (let x = 680; x < 1310; x += 160) { disc(c, x, 775, 9, '#fff2a0'); glow(c, x, 775, 60, 'rgba(255,240,160,0.6)'); } const fx = 700 + ((lt * 200) % 500); line(c, [[fx, 800], [fx + 30, 800]], {lw: 3, col: '#bfe8f0'}); line(c, [[fx + 60, 805], [fx + 90, 805]], {lw: 3, col: '#bfe8f0'}); tag(c, 'LIGHTS · WOOD SUPPORTS · AIR CONDITIONING', 960, 960, lt - 0.3, {size: 32}); }
    else { line(c, [[560, 900], [1310, 900]], {lw: 4, col: CREAM}); line(c, [[560, 880], [560, 920]], {lw: 4, col: CREAM}); line(c, [[1310, 880], [1310, 920]], {lw: 4, col: CREAM}); big(c, `${Math.round(78 * p)} METRES`, 935, 980, 64, SUN); line(c, [[440, 380], [440, 800]], {lw: 4, col: CREAM}); mono(c, '4 M DOWN', 440, 600, 28, CREAM, 1, 'right', true); }
    illus(c, lt, INKF); },
  f_cash: (c, lt, v, d) => { const m = v.mode || 'pile'; wash(c, '#1e6a6a'); c.save(); c.globalAlpha = 0.12; for (let y = 0; y < H; y += 18) for (let x = (y / 18) % 2 ? 9 : 0; x < W; x += 18) disc(c, x, y, 4, '#000'); c.restore();
    const n = m === 'empty' ? 18 : 18 + Math.round(40 * easeOut(clamp01(lt / 1.6))); for (let i = 0; i < n; i++) notes(c, 520 + (i % 8) * 125, 900 - Math.floor(i / 8) * 70, 0.75);
    if (m === 'empty') { for (let i = 0; i < 40; i++) { c.save(); c.globalAlpha = 0.25; notes(c, 520 + (i % 8) * 125, 900 - Math.floor(i / 8) * 70 - 140, 0.75); c.restore(); } tag(c, 'ABOUT A THIRD WAS RECOVERED', 960, 140, lt - 0.3, {size: 38}); }
    else tag(c, '3.5 TONNES OF R$50 NOTES', 960, 140, lt - 0.3, {size: 40}); illus(c, lt, CREAM); },
  f_court: (c, lt, v, d) => { wash(c, '#e9dfc8'); box(c, 960, 360, 1200, 280, TERRA, {lw: 6, ink: INKF}); actor(c, 960, 470, 300, POSES.read(), ST_CLERK, {}); for (let i = 0; i < 6; i++) actor(c, 460 + i * 200, 1040, 360, [POSES.slump(), POSES.headInHands(), POSES.stand(), POSES.lookBack(), POSES.slump(), POSES.shrug()][i], i % 2 ? ST_FA : ST_FB, {});
    actor(c, 1700, 1040, 400, POSES.stand(), ST_FPOL, {face: 'left'}); const k = Math.round(119 * easeOut(clamp01((lt - 0.3) / 1.4))); box(c, 960, 140, 560, 100, INKF); big(c, `${k} CONVICTIONS`, 960, 170, 60, SUN); illus(c, lt, INKF); },
});
