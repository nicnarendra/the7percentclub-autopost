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
    terminalBg(c, lt, {board: v.mode !== 'counter'});
    if (v.mode === 'counter') {
      // counter with agent; Cooper walks in and pays cash
      c.fillStyle = '#5a1d18'; c.fillRect(980, 700, 820, 220); c.fillStyle = '#c23a2e'; c.fillRect(980, 700, 820, 20); c.font = '700 44px "Oswald"'; c.fillStyle = '#efe6d6'; c.textAlign = 'center'; c.letterSpacing = '6px'; c.fillText('NORTHWEST ORIENT', 1390, 800); c.letterSpacing = '0px';
      person(c, 1500, 900, 330, {col: '#232a36', face: 'left', skirt: false, shirt: true});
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
      const tags = v.items || []; tags.forEach((s, i) => { const [a, dy] = rise(lt, 0.4 + i * Math.min(0.9, (d - 1) / tags.length)); big(c, s, 1400, 360 + i * 130 + dy, 78, i % 2 ? TXT : GOLD, a, 3); });
      evidence(c, lt, IM.sketchA, 'FBI COMPOSITE', {x: 650, y: 330, maxW: 230, maxH: 260, rot: 3}); return;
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
    c.font = '700 64px "Oswald"'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('NORJAK', 0, -175); c.font = '700 230px "Oswald"'; c.fillStyle = INK; c.fillText(String(yr), 0, 140);
    if (p < 1) { c.save(); c.globalAlpha *= 0.9; c.translate(0, -140); c.scale(1, Math.cos(flip * Math.PI / 2)); c.fillStyle = '#e2dccd'; c.fillRect(-330, 0, 660, 400); c.restore(); } c.restore();
    big(c, v.caption || '', W / 2, 960, 64, GOLD, clamp01((lt - 0.5) / 0.4), 4);
  },
  money: (c, lt, v, d) => {
    bg(c); const n = Math.floor(easeOut(clamp01(lt / Math.min(3, d * 0.8))) * 70);
    for (let i = 0; i < n; i++) { const fall = clamp01((lt - i * 0.03) / 0.9); const x = 260 + ((i * 397) % 1400), y = lerp(-80, 700 + ((i * 53) % 220), easeOut(fall)); bill(c, x, y, ((i * 37) % 30 - 15) / 30 + (1 - fall) * Math.sin(lt * 4 + i), 1.15); }
    if (v.value) { const val = counter(lt, v.value, Math.min(2.2, d * 0.6)); c.save(); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 40; big(c, (v.prefix || '$') + fmt(val) + (v.suffix || ''), W / 2, 520, 220, TXT, 1, 4); c.restore(); }
    if (v.caption) mono(c, v.caption, W / 2, 640, 40, GOLD, clamp01((lt - 0.6) / 0.4), 'center', true);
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
    else { bg(c); const n = v.n || 5; const sp = Math.min(260, 1600 / n); for (let i = 0; i < n; i++) { const [a, dy] = rise(lt, 0.2 + i * Math.min(0.5, (d - 1) / n)); c.save(); c.globalAlpha *= a; const red = v.hi === i; person(c, W / 2 - ((n - 1) * sp) / 2 + i * sp, 820 + dy, 430, {col: red ? '#2a0d0a' : '#141922', coat: red, case: red, shirt: red, rim: red ? RED : 'rgba(255,255,255,0.25)', skirt: v.skirt && v.skirt.includes(i)}); c.restore(); if (v.labels) mono(c, v.labels[i] || '', W / 2 - ((n - 1) * sp) / 2 + i * sp, 880 + dy, 22, red ? RED : MUT, a, 'center', true); } }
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
