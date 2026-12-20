// 7% Club week Short (30 Dec): Rakesh Jhunjhunwala's story as a lesson in holding good companies. Investor-story Shorts are a top
// format in Hindi finance; own script from public sources (Wikipedia; Business Today, 14 Aug 2022), own drawings, people drawn as
// generic figures (no likeness).
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Sources: Wikipedia; Business Today, 14 Aug 2022. Drawings are illustrations. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark, moneyBag, coinStack, doc } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const kid = (ctx, t, x, y, mood, arms, seed = 900) => man(ctx, t, x, y, mood, arms, seed, 0.72);
// a city skyline strip (Mumbai, illustrated)
function skyline(ctx, y, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= 0.55 * k; const hs = [180, 260, 140, 320, 220, 380, 200, 280, 160, 240];
  hs.forEach((h, i) => { box(ctx, 40 + i * 102, y - h, 92, h, { fill: '#cfd8e2', c: '#9aa9b8', lw: 3, seed: 700 + i }); for (let r = 0; r < h / 40 - 1; r++) { ctx.fillStyle = '#f3d98a'; ctx.fillRect(56 + i * 102, y - h + 20 + r * 40, 18, 14); ctx.fillRect(86 + i * 102, y - h + 20 + r * 40, 18, 14); } });
  ctx.restore(); }

function s0(ctx, t) { // 1985. Mumbai ka ek ladka, ₹5,000 lekar share bazaar mein aaya.
  stamp(ctx, '1985', 540, 330, S(0), t, { size: 170, c: NAVY });
  skyline(ctx, 1220, ramp(t, at(0, 'mumbai') - 0.2, 0.5)); label(ctx, 'MUMBAI', 540, 1290, DIM, { size: 44, alpha: ramp(t, at(0, 'mumbai'), 0.3) });
  const tl = at(0, 'ladka'); if (t > tl - 0.2) { const k = ramp(t, tl, 2.2); kid(ctx, t, lerp(120, 600, k), 1470, 'happy', [[60, -60], [-30, 20]], 901); }
  const tr = at(0, '₹5,000'); if (t > tr - 0.1) { P.pill(ctx, '₹5,000', 760, 700, GRN, pop(t, tr, 0.35), 70); H.hit('coin', tr + 0.05, 0.4); }
  if (t > at(0, 'share') - 0.1) { box(ctx, 760, 820, 230, 300, { fill: '#e7edf3', c: SLATE, lw: 6, seed: 905 }); text(ctx, 'SHARE', 875, 900, { size: 40, c: SLATE }); text(ctx, 'BAZAAR', 875, 950, { size: 40, c: SLATE }); }
}
function s1(ctx, t) { // Naam, Rakesh Jhunjhunwala. Pita tax officer the, aur ghar par akhbaar padhte hue, bazaar ki baatein karte the.
  P.pill(ctx, 'RAKESH JHUNJHUNWALA', 540, 330, NAVY, pop(t, at(1, 'rakesh'), 0.35), 54);
  const tp = at(1, 'pita'); if (t > tp - 0.2) { // a table, the father reading, the son listening
    box(ctx, 220, 1180, 640, 30, { fill: '#c9a27a', c: SLATE, lw: 5, seed: 911 }); strokePath(ctx, [[260, 1210], [260, 1420]], { w: 8, c: SLATE, seed: 912 }); strokePath(ctx, [[820, 1210], [820, 1420]], { w: 8, c: SLATE, seed: 913 });
    R.fig(ctx, { x: 330, y: 1440, s: 0.85, c: CH, mood: 'neutral', seed: 914, t, arms: [[70, -90], [90, -60]], legs: [[-16, -12], [16, 12]] }); label(ctx, 'PITA: TAX OFFICER', 330, 600, SLATE, { size: 40, alpha: ramp(t, at(1, 'tax'), 0.3) }); }
  const ta = at(1, 'akhbaar'); P.paper(ctx, 470, 950, 260, 260, ['SENSEX'], pop(t, ta, 0.35), 915, -0.12);
  const tb = at(1, 'baatein'); if (t > tb - 0.1) { R.bubble(ctx, 400, 720, 360, 110, 'BAZAAR...', pop(t, tb, 0.3), '#fff3d6', 916, 44); kid(ctx, t, 780, 1440, 'smug', [[-50, -120], [20, 10]], 917); }
}
function s2(ctx, t) { // 1986. Tata Tea ka share, ₹43 mein khareeda. 3 mahine mein, ₹143 par becha.
  stamp(ctx, '1986', 540, 320, S(2), t, { size: 140, c: NAVY, sfx: 'page' });
  // tea cup with steam
  scaleIn(ctx, pop(t, at(2, 'tata'), 0.35), 220, 620, () => { box(ctx, -90, -60, 180, 140, { fill: '#ffffff', c: SLATE, lw: 6, seed: 921 }); strokePath(ctx, [[90, -30], [130, -20], [130, 30], [90, 40]], { w: 6, c: SLATE, seed: 922 });
    for (let i = 0; i < 3; i++) strokePath(ctx, [[-40 + i * 40, -80], [-30 + i * 40 + Math.sin(t * 4 + i) * 8, -120], [-40 + i * 40, -160]], { w: 4, c: DIM, seed: 923 + i }); text(ctx, 'TATA TEA', 0, 140, { size: 38, c: NAVY }); });
  const tb = at(2, '₹43'), ts = at(2, '₹143'); const B = { x0: 380, x1: 1000, top: 520, bot: 1200, min: 30, max: 160 }, pts = [[0, 43], [2, 55], [4, 70], [6, 92], [8, 118], [10, 143]];
  if (t > tb - 0.1) { P.pill(ctx, '₹43', C.X(0, B, 11) + 30, C.Y(43, B) + 70, BLUE, pop(t, tb, 0.3), 50); P.slip(ctx, 'BUY', 240, 1000, GRN, pop(t, tb, 0.3), 924); }
  C.path(ctx, pts, B, 11, { prog: clamp((t - tb - 0.2) / Math.max(0.8, ts - tb - 0.2)), c: GRN, w: 11 });
  if (t > ts - 0.1) { P.pill(ctx, '₹143', C.X(10, B, 11) - 40, C.Y(143, B) - 60, GRN, pop(t, ts, 0.3), 54); P.slip(ctx, 'SELL', 240, 1160, RED, pop(t, ts + 0.1, 0.3), 925); label(ctx, '3 MAHINE', 700, 1290, DIM, { size: 44 }); H.hit('coin', ts + 0.05, 0.45, 'turn'); }
}
function s3(ctx, t) { // Par asli daulat, jaldi ke saudon se nahi bani.
  w(ctx, 'ASLI DAULAT?', 540, 330, S(3), t, { size: 100, c: NAVY });
  const tj = at(3, 'jaldi'); for (let i = 0; i < 4; i++) { P.slip(ctx, i % 2 ? 'SELL' : 'BUY', 220 + i * 210, 760, i % 2 ? RED : GRN, pop(t, tj - 0.3 + i * 0.1, 0.3), 931 + i, (i - 1.5) * 0.08); }
  const tn = at(3, 'nahi'); if (t > tn - 0.1) { crossMark(ctx, 540, 760, clamp((t - tn) / 0.35), 5, 936); H.hit('error', tn + 0.05, 0.3); }
  label(ctx, 'JALDI KE SAUDE', 540, 940, RED, { size: 52, alpha: ramp(t, tj, 0.3) });
  // a small sapling hints at the slow way
  if (t > tn) { const k = ramp(t, tn + 0.2, 0.8); strokePath(ctx, [[540, 1400], [540, 1400 - 200 * k]], { w: 10, c: '#7a5a3a', seed: 937 }); if (k > 0.5) { ctx.fillStyle = GRN; ctx.beginPath(); ctx.ellipse(540, 1200 - 40 * k, 90 * k, 60 * k, 0, 0, Math.PI * 2); ctx.fill(); } }
}
function s4(ctx, t) { // Unhone Titan jaisi company chuni, jiska kaarobaar saal dar saal badh raha tha. Aur phir, saalon tak nahi becha.
  const tt = at(4, 'titan'); P.clock(ctx, 220, 560, 120, 10, 10, pop(t, tt, 0.4), 941); label(ctx, 'TITAN', 220, 740, NAVY, { size: 56, alpha: ramp(t, tt, 0.3) });
  const tk = at(4, 'kaarobaar'); for (let i = 0; i < 7; i++) { const h = (60 + i * i * 9 + i * 20) * ramp(t, tk + i * 0.12, 0.35); box(ctx, 420 + i * 80, 820 - h, 56, h, { fill: '#cde8d6', c: GRN, lw: 4, seed: 942 + i }); }
  label(ctx, 'KAAROBAAR', 660, 880, GRN, { size: 44, alpha: ramp(t, tk, 0.3) });
  const ts = at(4, 'saalon'); if (t > ts - 0.2) { const yr = Math.floor(2002 + clamp((t - ts) / 1.4) * 19); P.pill(ctx, String(yr), 540, 1080, SLATE, 1, 70); }
  stamp(ctx, 'NAHI BECHA', 540, 1320, at(4, 'becha'), t, { size: 110, c: GRN, why: 'turn' });
}
function s5(ctx, t) { // Beech mein kai baar bazaar gira. Share bhi gire. Par company achhi thi, to wo tike rahe.
  const B = { x0: 80, x1: 1000, top: 460, bot: 1100, min: 0, max: 100 }, pts = [[0, 10], [2, 22], [3, 12], [5, 30], [6, 18], [8, 42], [9, 26], [11, 55], [12, 40], [14, 78], [15, 92]];
  const tg = at(5, 'gira'); const k = clamp((t - S(5)) / Math.max(1.2, at(5, 'achhi') - S(5))); C.path(ctx, pts, B, 16, { prog: k, c: SLATE, w: 10 });
  [[3, 12], [6, 18], [9, 26], [12, 40]].forEach(([a, v], i) => { if (k * 15 > a) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(C.X(a, B, 16), C.Y(v, B), 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } });
  if (t > tg) label(ctx, 'GIRAAVAT', 300, 420, RED, { size: 54, alpha: ramp(t, tg, 0.3) });
  const tr = at(5, 'tike'); R.fig(ctx, { x: 540, y: 1460, s: 0.8, c: CH, mood: t > tr ? 'smug' : 'worried', seed: 951, t, arms: [[-60, -40], [60, -40]], legs: [[-30, -8], [30, 8]] });
  if (t > tr - 0.1) P.pill(ctx, 'HOLD', 820, 1300, GRN, pop(t, tr, 0.35), 60);
}
function s6(ctx, t) { // 2021 tak, akele Titan mein unki hissedaari, ₹7,000 crore se zyaada ki thi.
  stamp(ctx, '2021', 540, 320, S(6), t, { size: 140, c: NAVY, sfx: 'page' }); P.clock(ctx, 230, 620, 100, 10, 10, 1, 961); label(ctx, 'TITAN', 230, 780, NAVY, { size: 48 });
  const tc = at(6, '₹7,000'); const v = 7000 * clamp((t - tc + 0.5) / 1.0); if (t > tc - 0.5) { P.pill(ctx, '₹' + Math.round(v).toLocaleString('en-IN') + ' CRORE+', 620, 640, GRN, 1, 60); }
  for (let i = 0; i < 6; i++) { const k = pop(t, tc + i * 0.12, 0.3); if (k > 0) scaleIn(ctx, k, 220 + (i % 3) * 320, 1140 + Math.floor(i / 3) * 220, () => moneyBag(ctx, 0, 60, 1.4, 962 + i)); }
  if (t > tc) H.hit('coin', tc + 0.1, 0.45, 'turn');
}
function s7(ctx, t) { // 14 August 2022 ko, unka nidhan hua. Tab unki sampatti, lagbhag 5.8 arab dollar thi.
  P.pill(ctx, '14 AUGUST 2022', 540, 340, SLATE, pop(t, S(7), 0.35), 60);
  // a lit diya, calm
  const k = ramp(t, at(7, 'nidhan') - 0.2, 0.6); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; fillPoly(ctx, [[400, 900], [680, 900], [620, 980], [460, 980]], '#c98a4a', 971, 0.3);
    const f = 1 + Math.sin(t * 7) * 0.06; ctx.fillStyle = '#f2b233'; ctx.beginPath(); ctx.ellipse(540, 840, 30 * f, 64 * f, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(540, 856, 14, 34 * f, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const ts = at(7, 'sampatti'); if (t > ts - 0.1) { P.pill(ctx, '$5.8 ARAB', 540, 1220, GRN, pop(t, ts, 0.35), 70); label(ctx, 'LAGBHAG', 540, 1340, DIM, { size: 42 }); }
}
function s8(ctx, t) { // Log unhe Bharat ka Big Bull kehte hain.
  // a drawn bull (simple shapes) and the crowd's applause
  const k = pop(t, S(8) + 0.1, 0.45); scaleIn(ctx, k, 540, 840, () => { fillPoly(ctx, [[-220, 0], [120, -10], [170, -70], [240, -60], [250, 20], [180, 60], [150, 160], [110, 160], [100, 70], [-120, 80], [-140, 170], [-180, 170], [-190, 70], [-240, 40]], '#5a4632', 981, 0.4);
    strokePath(ctx, [[190, -70], [170, -130], [210, -110]], { w: 10, c: '#efe6d2', seed: 982 }); strokePath(ctx, [[230, -64], [260, -120], [280, -90]], { w: 10, c: '#efe6d2', seed: 983 });
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(215, -30, 8, 0, Math.PI * 2); ctx.fill(); });
  stamp(ctx, 'BIG BULL', 540, 380, at(8, 'big'), t, { size: 150, c: YEL, why: 'turn' }); label(ctx, 'BHARAT KA', 540, 480, NAVY, { size: 52, alpha: ramp(t, at(8, 'bharat'), 0.3) });
  P.crowd(ctx, t, 140, 1470, 8, 115, 0.42, GRN, 'grin', 8, 984);
}
function s9(ctx, t) { // Sabak ye hai. Achha share dhoondhna aadha kaam hai. Baaki aadha, use giraavat mein pakde rehna hai.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.8 }); w(ctx, 'SABAK', 540, 320, S(9), t, { size: 110, c: NAVY });
  const td = at(9, 'dhoondhna'), tp = at(9, 'pakde');
  // left half: magnifying glass over a share list; right half: holding on through a dip
  scaleIn(ctx, pop(t, td - 0.1, 0.4), 290, 800, () => { for (let i = 0; i < 4; i++) box(ctx, -150, -170 + i * 80, 300, 56, { fill: i === 2 ? '#cde8d6' : '#ffffff', c: '#c9d2dc', lw: 3, seed: 991 + i });
    const mx = Math.sin(t * 2) * 30; ctx.strokeStyle = SLATE; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(40 + mx, 20, 70, 0, Math.PI * 2); ctx.stroke(); strokePath(ctx, [[90 + mx, 70], [150 + mx, 140]], { w: 14, c: SLATE, seed: 995 }); });
  label(ctx, 'DHOONDHO: 50%', 290, 1100, BLUE, { size: 46, alpha: ramp(t, at(9, 'aadha'), 0.3) });
  if (t > tp - 0.2) { const B = { x0: 560, x1: 1000, top: 620, bot: 980, min: 0, max: 100 }; C.path(ctx, [[0, 40], [2, 60], [4, 25], [6, 50], [8, 85]], B, 9, { prog: ramp(t, tp - 0.2, 1.2), c: SLATE, w: 8 });
    label(ctx, 'PAKDE RAHO: 50%', 790, 1100, GRN, { size: 46, alpha: ramp(t, tp, 0.3) }); R.fig(ctx, { x: 790, y: 1460, s: 0.6, c: CH, mood: 'smug', seed: 996, t, arms: [[-50, -60], [50, -60]], legs: [[-26, -8], [26, 8]] }); }
}
function s10(ctx, t) { // Aap apna sabse achha share, kitne saal rakhte ho? Comment karo.
  w(ctx, 'KITNE SAAL?', 540, 330, S(10), t, { size: 100, c: NAVY });
  [['1 SAAL', BLUE], ['5 SAAL', GRN], ['10+', YEL]].forEach(([s, c], i) => P.pill(ctx, s, 220 + i * 320, 650, c, pop(t, S(10) + 0.3 + i * 0.15, 0.3), 54));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
