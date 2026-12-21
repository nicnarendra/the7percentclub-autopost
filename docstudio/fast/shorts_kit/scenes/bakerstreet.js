// ---------- Baker Street scenes (b_ prefix; blueprint look: white-line cross-sections of the street, the tunnel and the vault). Built new for this case. ----------
const BP = '#1d4e7e', BL = 'rgba(235,244,255,0.92)', BLD = 'rgba(235,244,255,0.35)', AMB = '#ffcf5a';
const ST_GA = {skin: '#e9d8c4', hair: '#3a2a1a', shirt: '#7d8a96', pants: '#3e4a56', shoe: '#1a1a1a'};
const ST_GB = {skin: '#e2c9ae', hair: '#6a4a2a', shirt: '#a07a5a', pants: '#4a3a2e', shoe: '#1a1a1a'};
const ST_RR = {skin: '#ecd2b4', hair: '#8a8478', shirt: '#c8b88a', pants: '#5a5246', shoe: '#1a1a1a'}; // radio ham Robert Rowlands
const ST_BOB = {skin: '#e0c0a0', hair: '#2a2018', shirt: '#1e2a44', pants: '#1a2236', shoe: '#0c0c0c', hat: '#1a2236'};
function bpBg(c) { wash(c, BP); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
function ob(c, x, y, w, h, {lw = 4, col = BL, fill = null, dash = null} = {}) { c.save(); if (fill) { c.fillStyle = fill; c.fillRect(x - w / 2, y - h / 2, w, h); } c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash(dash); c.strokeRect(x - w / 2, y - h / 2, w, h); c.restore(); }
function note(c, s, x, y, a = 1, size = 26) { mono(c, s, x, y, size, BL, a, 'center', true); }
function facade(c, x, y, w, h, name, lit = false) { ob(c, x, y - h / 2, w, h); for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) ob(c, x + k * w * 0.28, y - h + 80 + r * 120, w * 0.16, 70, {lw: 3, fill: lit && r === 0 && k === 0 ? 'rgba(255,207,90,0.5)' : null}); ob(c, x, y - 60, w * 0.7, 110, {lw: 3}); note(c, name, x, y - 52, 1, 24); }
function crossSection(c, y0 = 560) { line(c, [[0, y0], [W, y0]], {lw: 5, col: BL}); c.save(); c.globalAlpha *= 0.25; for (let x = 0; x < W; x += 40) line(c, [[x, y0 + 10], [x + 30, y0 + 40]], {lw: 2, col: BL}); c.restore(); }
function radioSet(c, x, y, s = 1, lt = 0) { c.save(); c.translate(x, y); c.scale(s, s); box(c, 0, 0, 300, 170, '#2a2a2a', {r: 10, lw: 4, ink: BL}); box(c, -60, -20, 140, 70, '#c8a050', {r: 6}); line(c, [[-110, -20], [-10, -20]], {lw: 2, col: '#2a2a2a'}); const n = -110 + ((lt * 30) % 100); line(c, [[n, -50], [n, 10]], {lw: 3, col: '#d23a2e'});
  disc(c, 90, -20, 26, '#555', {lw: 3, ink: BL}); disc(c, 90, 45, 18, '#555'); line(c, [[120, -85], [190, -260]], {lw: 4, col: BL}); c.restore(); }
function waves(c, x, y, lt, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = AMB; c.lineWidth = 4; for (let k = 0; k < 4; k++) { const r = ((lt * 120 + k * 60) % 240) + 20; c.globalAlpha = a * (1 - r / 260); c.beginPath(); c.arc(x, y, r, -0.9, 0.9); c.stroke(); } c.restore(); }

Object.assign(S, {
  b_radio: (c, lt, v, d) => { const m = v.mode || 'listen'; bpBg(c); ob(c, 960, 900, 1500, 30, {lw: 3}); ob(c, 700, 760, 600, 40, {lw: 3}); radioSet(c, 700, 660, 1, lt); actor(c, 1180, 900, 480, m === 'call' ? POSES.phone() : POSES.sitChair(), ST_RR, {face: 'left'});
    waves(c, 830, 560, lt, 0.9); if (m === 'listen') { tag(c, '"...WE\'RE IN..."', 960, 180, lt - 0.8, {size: 44}); tag(c, 'A RADIO HAM · LONDON · 1971', 960, 980, lt - 0.3, {size: 34}); }
    else { tag(c, '2 A.M. · HE CALLS SCOTLAND YARD', 960, 180, lt - 0.3, {size: 40}); }
    illus(c, lt, BL); },
  b_street: (c, lt, v, d) => { bpBg(c); line(c, [[0, 880], [W, 880]], {lw: 5, col: BL}); facade(c, 560, 880, 340, 560, 'LE SAC · 189', true); facade(c, 960, 880, 340, 560, 'CHICKEN INN'); facade(c, 1360, 880, 340, 560, 'LLOYDS BANK · 185');
    const a = clamp01((lt - 0.8) / 0.6); if (a > 0) { c.save(); c.globalAlpha *= a; line(c, [[560, 260], [560, 200], [1360, 200], [1360, 260]], {lw: 4, col: AMB, dash: [14, 10]}); note(c, 'TWO DOORS APART', 960, 180, 1, 30); c.restore(); }
    actor(c, lerp(380, 520, easeOut(clamp01(lt / 1.2))), 880, 260, POSES.walk(ph(lt, 6)), ST_GA, {}); tag(c, 'BAKER STREET · LONDON', 960, 990, lt - 0.3, {size: 36}); illus(c, lt, BL); },
  b_tunnel: (c, lt, v, d) => { bpBg(c); crossSection(c, 430); for (const [x, n] of [[480, 'LE SAC'], [960, 'CHICKEN INN'], [1440, 'LLOYDS BANK']]) { ob(c, x, 270, 380, 300, {lw: 3}); note(c, n, x, 270, 0.9, 26); }
    ob(c, 1440, 760, 300, 260, {lw: 5, col: AMB}); note(c, 'VAULT', 1440, 770, 1, 34); const p = easeInOut(clamp01(lt / Math.max(2, d - 0.3))); const tx = lerp(560, 1240, p);
    line(c, [[480, 440], [480, 760]], {lw: 70, col: 'rgba(10,20,40,0.6)'}); line(c, [[480, 760], [tx, 760]], {lw: 90, col: 'rgba(10,20,40,0.6)'}); line(c, [[450, 440], [450, 715], [tx, 715]], {lw: 3, col: BL}); line(c, [[510, 440], [510, 805], [tx, 805]], {lw: 3, col: BL});
    for (let x = 600; x < tx; x += 90) line(c, [[x, 715], [x, 805]], {lw: 3, col: BLD}); actor(c, tx - 40, 800, 150, POSES.crawl(ph(lt, 6)), ST_GA, {}); actor(c, tx - 170, 800, 150, POSES.dig(ph(lt, 5)), ST_GB, {});
    big(c, `${Math.round(40 * p)} FT`, 900, 940, 70, AMB); note(c, 'UNDER THE RESTAURANT', 900, 990, 0.9, 26); illus(c, lt, BL); },
  b_roof: (c, lt, v, d) => { wash(c, '#0f2a48'); for (let i = 0; i < 30; i++) disc(c, (i * 331) % W, (i * 71) % 380, 1.6, 'rgba(255,255,255,0.6)'); box(c, 960, 880, W, 400, '#163a60'); for (let x = 200; x < W; x += 300) { ob(c, x, 700, 80, 120, {lw: 3}); }
    const r = actor(c, 900, 900, 460, POSES.phone(), ST_GB, {face: 'right'}); waves(c, r.hand[0] + 40, r.hand[1] - 30, lt, 0.8); for (let k = 0; k < 4; k++) disc(c, 1350 + k * 60, 560 - k * 20, 10, AMB, {a: 0.5 + osc(lt, 4 + k, 0.4)});
    tag(c, 'THE LOOKOUT · ON A ROOFTOP', 960, 150, lt - 0.3, {size: 38}); illus(c, lt, BL); },
  b_vault: (c, lt, v, d) => { const m = v.mode || 'break'; bpBg(c); ob(c, 960, 560, 1200, 700, {lw: 6}); for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { const x = 420 + k * 120, y = 300 + r * 110; const open = m !== 'break' && ((k * 7 + r * 3) % 4 !== 0 || m === 'empty');
      ob(c, x, y, 100, 90, {lw: 3, fill: open ? 'rgba(10,20,40,0.65)' : null}); if (!open) disc(c, x + 30, y, 6, BL); }
    if (m === 'break') { const p = easeOut(clamp01(lt / 1.4)); disc(c, 960, 900, 110 * p, 'rgba(10,20,40,0.9)', {lw: 5, ink: AMB}); actor(c, 960, lerp(1100, 960, p), 300, POSES.climb(ph(lt, 5)), ST_GA, {}); glow(c, 960, 880, 260, 'rgba(255,207,90,0.4)', p); tag(c, 'THE NIGHT OF 11 SEPTEMBER 1971', 960, 140, lt - 0.3, {size: 38}); }
    if (m === 'empty') { actor(c, 1300, 1000, 420, POSES.headInHands(), ST_BOB, {face: 'left'}); actor(c, 620, 1000, 420, POSES.armsUp(), ST_GA, {}); const n = v.still ? 268 : Math.round(268 * easeOut(clamp01(lt / 1.4))); box(c, 960, 150, 560, 110, 'rgba(10,20,40,0.85)'); big(c, `${n} BOXES EMPTIED`, 960, 180, 64, AMB); }
    if (m === 'cash') { for (let i = 0; i < 26; i++) { const t = (lt * 0.6 + i / 26) % 1; c.save(); c.translate(500 + (i * 173) % 920, 220 + t * 700); c.rotate(i + t * 4); cash(c, 0, 0, 110, 46, '#d9c27a'); c.restore(); } for (let i = 0; i < 6; i++) { c.save(); c.translate(560 + i * 160, 420 + osc(lt, 2 + i, 20)); disc(c, 0, 0, 22, '#f2f2f2', {lw: 3, ink: '#888'}); c.restore(); } }
    illus(c, lt, BL); },
  b_police: (c, lt, v, d) => { const m = v.mode || 'search'; bpBg(c);
    if (m === 'search') { for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const i = r * 8 + k, on = i < 32 * clamp01(lt / Math.max(1.5, d - 0.5)); ob(c, 420 + k * 155, 280 + r * 150, 120, 100, {lw: 3, fill: on ? 'rgba(255,207,90,0.25)' : null}); note(c, 'BANK', 420 + k * 155, 288 + r * 150, on ? 1 : 0.4, 20); if (on) line(c, [[390 + k * 155, 288 + r * 150], [405 + k * 155, 305 + r * 150], [450 + k * 155, 260 + r * 150]], {lw: 5, col: AMB}); }
      tag(c, '750 BANKS CHECKED', 960, 960, lt - 0.3, {size: 44}); }
    else { line(c, [[0, 940], [W, 940]], {lw: 4, col: BL}); ob(c, 1200, 620, 520, 620, {lw: 6}); disc(c, 1200, 620, 160, null, {lw: 8, ink: AMB}); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + lt * 0.3; line(c, [[1200, 620], [1200 + Math.cos(a) * 140, 620 + Math.sin(a) * 140]], {lw: 4, col: AMB}); } box(c, 1200, 830, 140, 60, '#2a3a50', {lw: 3, ink: BL}); note(c, 'TIME LOCK', 1200, 838, 1, 22);
      actor(c, 640, 940, 460, lt < 1.6 ? POSES.reach(1) : POSES.shrug(), ST_BOB, {}); actor(c, 420, 940, 440, POSES.lookBack(), ST_BOB, {face: 'left'}); tag(c, 'THE DOOR LOOKED UNTOUCHED', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt, BL); },
});
