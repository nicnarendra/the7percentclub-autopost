// ---------- Dannemora escape scenes (d_ prefix; sketch look: pencil drawings on paper for a quiet, methodical escape). Built new for this case. ----------
const ST_RM = {skin: '#e3c2a0', hair: '#6b5a48', shirt: '#2f6b3a', pants: '#2f6b3a', shoe: '#222'}; // Matt, prison greens
const ST_DS = {skin: '#e8cbb0', hair: '#3a2a1e', shirt: '#2f6b3a', pants: '#2f6b3a', shoe: '#222'}; // Sweat
const ST_JMW = {skin: '#ead0b6', hair: '#b88a4a', shirt: '#8a6a9a', pants: '#3a3a48', shoe: '#222'}; // prison worker
const ST_CO = {skin: '#dcb896', hair: '#3a2a1a', shirt: '#4a5a6a', pants: '#2a3440', shoe: '#111', cap: '#2a3440'};
const ST_TPR = {skin: '#d8b08a', hair: '#2a2018', shirt: '#5a6a3a', pants: '#3e4a2a', shoe: '#111', hat: '#4a3a22'};
const PAP = '#efe8d8', PEN = '#3b3833';
function paper(c, tint = PAP) { wash(c, tint); c.save(); c.globalAlpha = 0.07; for (let i = 0; i < 160; i++) line(c, [[(i * 151) % W, (i * 89) % H], [(i * 151) % W + 60, (i * 89) % H + 8]], {lw: 1, col: PEN}); c.restore(); }
function hatch(c, x, y, w, h, a = 0.35, step = 14) { c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip(); c.globalAlpha *= a; for (let k = -h; k < w + h; k += step) line(c, [[x - w / 2 + k, y - h / 2], [x - w / 2 + k - h, y + h / 2]], {lw: 2, col: PEN}); c.restore(); }
function sk(c, x, y, w, h, {lw = 4, fill = null, a = 0} = {}) { box(c, x, y, w, h, fill, {lw, ink: PEN}); if (a) hatch(c, x, y, w, h, a); }
function bars(c, x, y, w, h, n = 7) { sk(c, x, y, w, h, {lw: 6}); for (let k = 1; k < n; k++) line(c, [[x - w / 2 + k * w / n, y - h / 2], [x - w / 2 + k * w / n, y + h / 2]], {lw: 6, col: PEN}); }
function pipe(c, x0, x1, y, r = 70) { box(c, (x0 + x1) / 2, y, x1 - x0, r * 2, '#b9b2a2', {lw: 5, ink: PEN}); hatch(c, (x0 + x1) / 2, y + r * 0.5, x1 - x0, r, 0.3); for (let x = x0 + 120; x < x1; x += 240) line(c, [[x, y - r], [x, y + r]], {lw: 4, col: PEN}); }
function tree(c, x, y, s = 1) { line(c, [[x, y], [x, y - 140 * s]], {lw: 8 * s, col: PEN}); shape(c, [[x - 70 * s, y - 80 * s], [x, y - 300 * s], [x + 70 * s, y - 80 * s]], '#7d8f6a', {lw: 3, ink: PEN}); }

Object.assign(S, {
  d_cell: (c, lt, v, d) => { paper(c); sk(c, 960, 560, 1300, 760, {a: 0.12}); bars(c, 1360, 560, 420, 600); for (const [x, y] of [[640, 820]]) { sk(c, x, y, 560, 110, {fill: '#d8d0bc'}); }
    const p = clamp01((lt - 0.6) / 0.8); shape(c, [[420, 770], [520, 720], [700, 730], [860, 760], [860, 790], [420, 790]], '#5a7a5a', {lw: 3, ink: PEN}); disc(c, 400, 760, 32, '#6a5a48', {lw: 3, ink: PEN});
    if (p > 0) { c.save(); c.globalAlpha *= p; tag(c, 'CLOTHES, NOT A MAN', 640, 640, lt - 0.6, {size: 34}); c.restore(); }
    const fx = lerp(1700, 1360, easeOut(clamp01(lt / 1.0))); glow(c, fx - 120, 520, 220, 'rgba(255,230,150,0.45)'); actor(c, fx, 940, 460, POSES.point(), ST_CO, {face: 'left'});
    tag(c, '5:17 A.M. COUNT · 6 JUNE 2015', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, PEN); },
  d_meat: (c, lt, v, d) => { paper(c); sk(c, 960, 840, 1400, 60, {fill: '#c8bea8'}); shape(c, [[620, 800], [1100, 800], [1060, 700], [660, 700]], '#c9705a', {lw: 4, ink: PEN}); for (let i = 0; i < 40; i++) disc(c, 680 + (i * 37) % 380, 720 + (i * 13) % 70, 7, '#a8503e');
    const p = easeOut(clamp01((lt - 0.6) / 0.8)); c.save(); c.translate(860, lerp(760, 560, p)); c.rotate(-0.2); box(c, 0, 0, 300, 26, '#c8ccd2', {lw: 3, ink: PEN}); for (let k = -140; k < 140; k += 12) line(c, [[k, 13], [k + 6, 20]], {lw: 2, col: PEN}); c.restore();
    c.save(); c.translate(980, lerp(760, 610, clamp01((lt - 1.0) / 0.8))); c.rotate(0.4); box(c, 0, 0, 160, 16, '#9aa0a8', {lw: 3, ink: PEN}); c.restore();
    actor(c, 1420, 880, 440, POSES.reach(0.9), ST_JMW, {face: 'left'}); tag(c, 'HACKSAW BLADES IN GROUND BEEF', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, PEN); },
  d_cut: (c, lt, v, d) => { paper(c); sk(c, 960, 560, 1500, 800, {a: 0.08}); sk(c, 760, 640, 300, 360, {lw: 6}); const p = clamp01(lt / Math.max(1.5, d - 0.3)); const per = 4 * 300 * p; let left = per;
    c.save(); c.strokeStyle = '#d23a2e'; c.lineWidth = 6; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(610, 460); const seg = [[910, 460], [910, 820], [610, 820], [610, 460]]; let px = 610, py = 460; for (const [qx, qy] of seg) { const L = Math.hypot(qx - px, qy - py); const f = Math.min(1, left / L); c.lineTo(px + (qx - px) * f, py + (qy - py) * f); left -= L; if (left <= 0) break; px = qx; py = qy; } c.stroke(); c.restore();
    actor(c, 1080, 940, 500, POSES.kneelWork(ph(lt, 10)), ST_RM, {face: 'left'}); tag(c, 'THROUGH THE BACK OF THE CELL', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, PEN); },
  d_pipe: (c, lt, v, d) => { const m = v.mode || 'maze'; paper(c, '#e4dccb');
    if (m === 'maze') { for (const [x0, x1, y] of [[200, 1700, 300], [200, 1100, 560], [800, 1700, 800]]) pipe(c, x0, x1, y, 40); for (const x of [500, 1100, 1450]) { box(c, x, 560, 60, 520, '#b9b2a2', {lw: 4, ink: PEN}); }
      actor(c, lerp(400, 900, easeInOut(clamp01(lt / 2.4))), 1000, 360, POSES.walk(ph(lt, 5)), ST_RM, {}); actor(c, lerp(260, 760, easeInOut(clamp01((lt - 0.3) / 2.4))), 1000, 350, POSES.walk(ph(lt, 5) + 1), ST_DS, {}); glow(c, 1500, 400, 220, 'rgba(255,240,200,0.4)'); tag(c, 'CATWALKS, TUNNELS AND PIPES', 960, 140, lt - 0.3, {size: 38}); }
    else { pipe(c, 150, 1500, 620, 150); const p = easeInOut(clamp01(lt / Math.max(2, d - 0.5))); c.save(); c.beginPath(); c.rect(150, 480, 1350, 280); c.clip(); actor(c, lerp(300, 1100, p), 760, 260, POSES.crawl(ph(lt, 7)), ST_RM, {}); actor(c, lerp(120, 920, p), 760, 260, POSES.crawl(ph(lt, 7) + 1), ST_DS, {}); c.restore();
      line(c, [[1550, 980], [1550, 300]], {lw: 6, col: PEN}); line(c, [[1640, 980], [1640, 300]], {lw: 6, col: PEN}); for (let y = 340; y < 980; y += 70) line(c, [[1550, y], [1640, y]], {lw: 4, col: PEN}); sk(c, 1595, 250, 220, 40, {fill: '#8a8478'});
      tag(c, 'INTO A STEAM PIPE · OUT A MANHOLE', 960, 140, lt - 0.3, {size: 36}); }
    illus(c, lt, PEN); },
  d_manhole: (c, lt, v, d) => { grad(c, '#2a3040', '#4a5060', 0, 700); paper(c, 'rgba(0,0,0,0)'); box(c, 960, 880, W, 400, '#6a6a62'); for (let i = 0; i < 6; i++) { box(c, 300 + i * 280, 500, 180, 380, '#3a3a40', {lw: 3, ink: '#222'}); box(c, 300 + i * 280, 460, 60, 60, i % 2 ? '#e8d27a' : '#2a2a30'); }
    const p = easeOut(clamp01(lt / 1.2)); c.save(); c.translate(960 + p * 160, 880); c.scale(1, 0.35); disc(c, 0, 0, 120, '#3a3a3a', {lw: 6, ink: '#111'}); c.restore(); c.save(); c.translate(960, 880); c.scale(1, 0.35); disc(c, 0, 0, 110, '#0a0a0a'); c.restore();
    actor(c, 960, lerp(1120, 900, easeOut(clamp01((lt - 0.5) / 1.0))), 360, POSES.climb(ph(lt, 5)), ST_RM, {}); tag(c, 'A BLOCK OUTSIDE THE WALLS', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, '#eee'); },
  d_note: (c, lt, v, d) => { paper(c, '#d8d0c0'); pipe(c, 100, 1820, 620, 220); const p = easeOut(clamp01(lt / 0.9)); c.save(); c.translate(960, 620 + (1 - p) * 60); c.rotate(-0.06); box(c, 0, 0, 560, 300, '#fbf6e6', {lw: 4, ink: PEN}); for (let k = 0; k < 4; k++) line(c, [[-240, -80 + k * 50], [240, -80 + k * 50]], {lw: 1, col: 'rgba(80,110,160,0.5)'});
    const s = 'Have a nice day!'; const n = Math.floor(clamp01((lt - (v.typeAt ?? 0.7)) / 1.0) * s.length); c.font = 'italic 700 64px "Oswald"'; c.fillStyle = PEN; c.textAlign = 'center'; c.fillText(s.slice(0, n), 0, 20); disc(c, 0, -170, 14, '#c43a2e'); c.restore();
    tag(c, 'LEFT ON THE PIPE', 960, 140, lt - 0.3, {size: 38}); illus(c, lt, PEN); },
  d_search: (c, lt, v, d) => { const m = v.mode || 'woods'; paper(c, '#e6e2d0'); for (let i = 0; i < 14; i++) tree(c, 80 + i * 140 + (i % 2) * 40, 760 + (i % 3) * 40, 1 + (i % 3) * 0.2);
    if (m === 'woods') { for (let k = 0; k < 6; k++) { const x = lerp(1800, 300, clamp01((lt * 0.35 + k * 0.12) % 1)); actor(c, x, 980, 300, POSES.walk(ph(lt, 5) + k), k % 2 ? ST_TPR : ST_CO, {face: 'left'}); }
      const n = Math.round(800 * easeOut(clamp01(lt / 1.6))); box(c, 960, 150, 560, 100, 'rgba(240,234,220,0.9)', {lw: 3, ink: PEN}); big(c, `${n}+ OFFICERS`, 960, 178, 60, PEN); mono(c, 'ABOUT 3 WEEKS IN THE WOODS', 960, 240, 28, PEN, 1, 'center', true); }
    else if (m === 'end') { actor(c, 760, 980, 380, POSES.lie(), ST_RM, {}); actor(c, 1180, 980, 400, POSES.stand(), ST_TPR, {face: 'left'}); c.fillStyle = 'rgba(230,226,208,0.35)'; c.fillRect(0, 0, W, H); tag(c, 'NEAR MALONE · 26 JUNE', 960, 140, lt - 0.3, {size: 38}); }
    else { actor(c, 900, 980, 360, POSES.lie(), ST_DS, {}); actor(c, 1180, 980, 400, POSES.point(), ST_TPR, {face: 'left'}); actor(c, 640, 980, 400, POSES.stand(), ST_CO, {}); tag(c, 'NEAR CONSTABLE · 28 JUNE', 960, 140, lt - 0.3, {size: 38}); }
    illus(c, lt, PEN); },
});
