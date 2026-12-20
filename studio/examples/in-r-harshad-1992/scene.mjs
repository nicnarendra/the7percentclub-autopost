// 7% Club week Short (25 Dec): the 1992 Harshad Mehta scam as a trading lesson. Market-history stories are among the most viewed
// Hindi finance Shorts; own script from public sources (Wikipedia "1992 Indian stock market scam"), own drawings, no film footage.
// People are drawn as generic figures (no likeness); buildings are labelled illustrations.
import { lesson, COL } from '../../lib/lesson.mjs';
import * as C from '../../lib/candles.mjs';
import { props } from '../../lib/wk.mjs';
const { CH, YEL, RED, GRN, BLUE, DIM, NAVY, SLATE } = COL;
const K = await lesson(import.meta.url, 'Source: Wikipedia, 1992 Indian stock market scam. Drawings are illustrations. Education only.');
const { S, E, at, R, H } = K;
const { text, strokePath, pop, ramp, clamp, lerp, box, fillPoly, checkMark, crossMark, doc, moneyBag, coinStack } = R;
const { w, stamp, scaleIn, man, label, cta } = H;
const P = props(R);
const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');

// a classical bank building with columns
function bank(ctx, x, y, s, name, seed, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  fillPoly(ctx, [[-170, -150], [0, -240], [170, -150]], '#dfe6ee', seed, 0.4); strokePath(ctx, [[-170, -150], [0, -240], [170, -150]], { w: 6, c: SLATE, seed, close: true });
  box(ctx, -170, -150, 340, 30, { fill: '#dfe6ee', c: SLATE, lw: 5, seed: seed + 1 });
  for (let i = 0; i < 5; i++) box(ctx, -150 + i * 68, -118, 28, 190, { fill: '#ffffff', c: SLATE, lw: 4, seed: seed + 2 + i });
  box(ctx, -190, 72, 380, 34, { fill: '#dfe6ee', c: SLATE, lw: 5, seed: seed + 8 }); text(ctx, name, 0, -168, { size: 30, c: NAVY }); ctx.restore(); }
// the exchange tower (illustration)
function tower(ctx, x, y, s, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= k;
  box(ctx, -110, -620, 220, 620, { fill: '#cfd8e2', c: SLATE, lw: 6, seed: 801 });
  for (let r = 0; r < 18; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c) % 5 ? '#8ea3b8' : '#f3d98a'; ctx.fillRect(-92 + c * 48, -596 + r * 32, 36, 18); }
  box(ctx, -150, -40, 300, 40, { fill: '#b9c4cf', c: SLATE, lw: 5, seed: 802 }); text(ctx, 'STOCK EXCHANGE', 0, -660, { size: 34, c: NAVY }); ctx.restore(); }
// a broker in a suit (generic, no likeness)
const broker = (ctx, t, x, y, s, mood, arms, seed = 820) => { R.fig(ctx, { x, y, s, c: CH, mood, seed, t, arms: arms || [[-30, 20], [30, 20]], legs: [[-16, -10], [16, 10]] });
  const ny = y - 128 * s; fillPoly(ctx, [[x - 8 * s, ny + 4 * s], [x + 8 * s, ny + 4 * s], [x + 4 * s, ny + 60 * s], [x - 4 * s, ny + 60 * s]], RED, seed + 1, 0.2); };

function s0(ctx, t) { // 1992. Ek share, sirf 3 mahine mein, lagbhag ₹200 se ₹9,000 pahunch gaya.
  stamp(ctx, '1992', 540, 330, S(0), t, { size: 170, c: NAVY });
  const t2 = at(0, 'lagbhag'), t9 = at(0, 'pahunch'); const k = clamp((t - t2) / Math.max(0.8, t9 - t2 + 0.4));
  const B = { x0: 120, x1: 960, top: 520, bot: 1300, min: 0, max: 10000 }, pts = [[0, 200], [3, 400], [6, 1100], [9, 2600], [12, 5200], [14, 9000]];
  strokePath(ctx, [[120, 520], [120, 1300], [960, 1300]], { w: 5, c: SLATE, seed: 11 });
  C.path(ctx, pts, B, 15, { prog: k, c: GRN, w: 12 }); const [a, v] = C.tipOf(pts, Math.max(0.001, k));
  if (k > 0) { P.pill(ctx, fmt(v), Math.min(820, C.X(a, B, 15) + 40), C.Y(v, B) - 60, GRN, 1, 46); }
  label(ctx, '3 MAHINE', 540, 1370, DIM, { size: 46, alpha: ramp(t, at(0, 'mahine'), 0.3) });
  if (k >= 1) H.hit('bell', t9 + 0.4, 0.4, 'turn');
}
function s1(ctx, t) { // Share tha ACC, cement company. Aur iske peechhe tha, Bombay ka sabse mashhoor broker, Harshad Mehta.
  const ta = at(1, 'acc'); scaleIn(ctx, pop(t, ta, 0.4), 280, 640, () => { box(ctx, -150, -170, 300, 340, { fill: '#d8d2c4', c: SLATE, lw: 6, seed: 830 }); text(ctx, 'ACC', 0, -20, { size: 90, c: NAVY }); text(ctx, 'CEMENT', 0, 60, { size: 44, c: SLATE }); });
  const tb = at(1, 'bombay'); tower(ctx, 800, 1100, 0.9, ramp(t, tb - 0.3, 0.5)); label(ctx, 'BOMBAY', 800, 1170, DIM, { size: 40, alpha: ramp(t, tb, 0.3) });
  const th = at(1, 'harshad'); if (t > th - 0.3) { broker(ctx, t, 330, 1440, 0.85, 'smug', [[-40, -40], [60, -130]]); P.pill(ctx, 'HARSHAD MEHTA', 330, 1070, NAVY, pop(t, th, 0.35), 40); H.hit('pop', th + 0.05, 0.3); }
}
function s2(ctx, t) { // Log use bazaar ka Big Bull kehte the. Jo wo khareedta, poora bazaar khareedta.
  broker(ctx, t, 260, 1200, 1.0, 'grin', [[-60, -150], [70, -150]]);
  stamp(ctx, 'BIG BULL', 540, 340, at(2, 'big'), t, { size: 140, c: YEL, rot: -0.05, why: 'turn' });
  const tk = at(2, 'khareedta'); P.slip(ctx, 'BUY', 260, 720, GRN, pop(t, tk, 0.3), 840);
  const tp = at(2, 'poora'); for (let i = 0; i < 8; i++) { const q = pop(t, tp + i * 0.08, 0.3); if (q <= 0) continue; P.slip(ctx, 'BUY', 560 + (i % 3) * 150, 620 + Math.floor(i / 3) * 130, GRN, q * 0.75, 850 + i, (i % 3 - 1) * 0.1); }
  if (t > tp) { P.crowd(ctx, t, 520, 1450, 5, 110, 0.45, GRN, 'grin', 12, 860); H.hit('click', tp + 0.05, 0.2); }
}
function s3(ctx, t) { // Par itna paisa aaya kahan se? Bankon se.
  w(ctx, 'PAISA KAHAN SE?', 540, 330, S(3), t, { size: 88, c: NAVY });
  scaleIn(ctx, pop(t, S(3) + 0.3, 0.4), 540, 720, () => { text(ctx, '?', 0, 90, { size: 300, c: YEL }); });
  const tb = at(3, 'bankon'); bank(ctx, 540, 1200, 1.2, 'BANK', 870, pop(t, tb, 0.4)); if (t > tb) H.hit('drop', tb + 0.05, 0.45, 'turn');
}
function s4(ctx, t) { // Bank aapas mein sarkari bond ka len-den karte the, aur beech mein broker hota tha. Harshad ne isi raaste se, bankon ka paisa share bazaar mein laga diya.
  bank(ctx, 210, 640, 0.85, 'BANK A', 880); bank(ctx, 870, 640, 0.85, 'BANK B', 890);
  const tbond = at(4, 'bond'); if (t > tbond) { const k = ((t - tbond) * 0.7) % 1; P.slip(ctx, 'BOND', lerp(330, 750, k), 560, BLUE, 0.8, 900); P.slip(ctx, '₹', lerp(750, 330, k), 700, GRN, 0.8, 901); }
  const tbr = at(4, 'broker'); if (t > tbr - 0.2) { broker(ctx, t, 540, 1090, 0.7, 'smug', [[-70, -80], [70, -80]]); label(ctx, 'BROKER', 540, 1150, NAVY, { size: 38, alpha: ramp(t, tbr, 0.3) }); }
  const tl = at(4, 'laga'), ts = at(4, 'share'); if (t > ts - 0.4) { tower(ctx, 860, 1480, 0.5, ramp(t, ts - 0.4, 0.4)); P.arrow(ctx, 600, 960, 820, 1200, RED, ramp(t, ts, 0.6), 12, 902);
    for (let i = 0; i < 3; i++) { const q = clamp(((t - ts) * 0.8 + i / 3) % 1); if (t > ts + 0.4) R.text(ctx, '₹', lerp(620, 820, q), lerp(990, 1210, q), { size: 54, c: GRN }); } }
  if (t > tl) label(ctx, 'BANK KA PAISA SHARE MEIN', 540, 330, RED, { size: 54, alpha: ramp(t, tl, 0.3) });
}
function s5(ctx, t) { // Kai saudon mein, paise ke badle bas ek bank raseed hoti thi. Aur kuch raseedon ke peechhe, koi bond tha hi nahi.
  const tr = at(5, 'raseed'); scaleIn(ctx, pop(t, tr - 0.2, 0.4), 340, 760, () => { doc(ctx, -200, -200, 400, 400, 910, 'RASEED'); text(ctx, '₹ 500 CR', 0, 150, { size: 50, c: NAVY }); });
  const tk = at(5, 'kuch'), tn = at(5, 'nahi'); if (t > tk - 0.1) { // open box behind the receipt: empty
    const k = ramp(t, tk, 0.5); box(ctx, 620, 600, 340, 300, { fill: '#efe6d2', c: SLATE, lw: 6, seed: 911 }); fillPoly(ctx, [[620, 600], [960, 600], [960 - 60 * k, 600 - 90 * k], [620 + 60 * k, 600 - 90 * k]], '#e1d4b6', 912, 0.4);
    label(ctx, 'BOND?', 790, 770, DIM, { size: 64, alpha: ramp(t, tk + 0.2, 0.3) }); }
  if (t > tn - 0.1) { crossMark(ctx, 790, 750, clamp((t - tn) / 0.35), 3.2, 913); stamp(ctx, 'KHAALI', 790, 1060, tn + 0.1, t, { size: 100, c: RED, why: 'turn' }); }
  if (t > tk) man(ctx, t, 190, 1460, 'shock', [[-90, -150], [90, -150]], 914, 0.55);
}
function s6(ctx, t) { // April 1992 mein, patrakaar Sucheta Dalal ne ye khel akhbaar mein khol diya.
  stamp(ctx, 'APRIL 1992', 540, 320, S(6), t, { size: 100, c: NAVY, sfx: 'page', gain: 0.4 });
  const tp = at(6, 'patrakaar'); if (t > tp - 0.2) { man(ctx, t, 230, 1440, 'neutral', [[60, -110], [80, -60]], 920, 0.75); label(ctx, 'PATRAKAAR', 230, 1060, BLUE, { size: 40, alpha: ramp(t, tp, 0.3) }); }
  const ts = at(6, 'sucheta'); P.pill(ctx, 'SUCHETA DALAL', 540, 470, BLUE, pop(t, ts, 0.35), 46);
  const ta = at(6, 'akhbaar'); P.paper(ctx, 680, 880, 560, 560, ['BANK KA', 'PAISA BAZAAR', 'MEIN!'], pop(t, ta - 0.1, 0.45), 922, 0.05); if (t > ta) H.hit('page', ta + 0.05, 0.45, 'turn');
}
function s7(ctx, t) { // Bankon ne paisa wapas maanga. Khareed ruk gayi, aur bazaar dhadaam. Aage ke mahinon mein Sensex, lagbhag aadha reh gaya.
  const tw = at(7, 'wapas'); bank(ctx, 230, 600, 0.7, 'BANK', 930); if (t > tw - 0.1) R.bubble(ctx, 560, 470, 380, 110, 'PAISA WAPAS!', pop(t, tw, 0.3), '#fde2dd', 931, 44, RED);
  const td = at(7, 'dhadaam'); stamp(ctx, 'DHADAAM', 680, 700, td, t, { size: 120, c: RED, rot: 0.05, why: 'turn', gain: 0.6 });
  const ts = at(7, 'sensex'); const B = { x0: 120, x1: 960, top: 860, bot: 1360, min: 2000, max: 4800 }, pts = [[0, 4400], [2, 4500], [4, 3900], [6, 3300], [8, 2900], [10, 2600], [12, 2500]];
  if (t > ts - 0.3) { const k = clamp((t - ts + 0.3) / 1.6); C.path(ctx, pts, B, 13, { prog: k, c: RED, w: 11 }); const [, v] = C.tipOf(pts, Math.max(0.001, k));
    P.pill(ctx, 'SENSEX ' + Math.round(v / 10) * 10, 760, 900, RED, 1, 42); label(ctx, 'AADHA', 860, 1420, RED, { size: 54, alpha: ramp(t, at(7, 'aadha'), 0.3) }); }
}
function s8(ctx, t) { // November mein CBI ne Harshad ko giraftaar kiya. Saza hui, aur 2001 mein, hiraasat mein hi uski maut ho gayi.
  const tc = at(8, 'cbi'); P.pill(ctx, 'NOVEMBER 1992', 540, 330, NAVY, pop(t, S(8), 0.35), 54);
  broker(ctx, t, 540, 1150, 0.9, t > at(8, 'saza') ? 'sad' : 'worried', [[-20, 60], [20, 60]]);
  if (t > tc) { const k = ramp(t, tc, 0.6); for (let i = 0; i < 7; i++) strokePath(ctx, [[300 + i * 80, 560 - (1 - k) * 600], [300 + i * 80, 1220 - (1 - k) * 600]], { w: 12, c: SLATE, seed: 940 + i });
    strokePath(ctx, [[280, 560 - (1 - k) * 600], [800, 560 - (1 - k) * 600]], { w: 14, c: SLATE, seed: 948 }); P.pill(ctx, 'CBI', 860, 640, RED, pop(t, tc, 0.3), 50); H.hit('drop', tc + 0.3, 0.5, 'turn'); }
  const t1 = at(8, '2001'); P.pill(ctx, '2001', 860, 1400, SLATE, pop(t, t1, 0.35), 50);
}
function s9(ctx, t) { // Sabak ye hai. Jo share bina kamaai ke, kuch hi mahinon mein kai guna ho jaaye, pehle poochho, paisa kahan se aa raha hai.
  H.hit('drop', S(9) + 0.02, 0.5, 'turn', { cut: 0.8 }); w(ctx, 'SABAK', 540, 300, S(9), t, { size: 110, c: NAVY });
  const B = { x0: 120, x1: 960, top: 450, bot: 1000, min: 0, max: 100 }, pts = [[0, 8], [3, 12], [5, 30], [7, 55], [9, 92]];
  C.path(ctx, pts, B, 10, { prog: ramp(t, at(9, 'kai'), 1.0), c: GRN, w: 11 }); label(ctx, 'BHAAV', 900, 470, GRN, { size: 40 });
  const tk = at(9, 'kamaai'); if (t > tk - 0.1) { for (let i = 0; i < 5; i++) { const h = 40 * ramp(t, tk + i * 0.08, 0.3); box(ctx, 200 + i * 150, 1180 - h, 90, h, { fill: '#cfd8e2', c: SLATE, lw: 4, seed: 960 + i }); }
    label(ctx, 'KAMAAI: FLAT', 540, 1260, SLATE, { size: 48, alpha: ramp(t, tk, 0.3) }); }
  const tp = at(9, 'poochho'); if (t > tp - 0.1) { man(ctx, t, 880, 1460, 'worried', [[-40, -140], [70, 0]], 961, 0.55); R.bubble(ctx, 560, 1400, 520, 110, 'PAISA KAHAN SE?', pop(t, tp, 0.3), '#fff3d6', 962, 46); }
}
function s10(ctx, t) { // Kya aapne kabhi kisi share ko, aise bina wajah bhaagte dekha hai? Comment karo.
  w(ctx, 'BINA WAJAH TEZI?', 540, 320, S(10), t, { size: 84, c: NAVY });
  const B = { x0: 160, x1: 920, top: 460, bot: 900, min: 0, max: 100 }; C.path(ctx, [[0, 10], [3, 14], [6, 40], [9, 90]], B, 10, { prog: ramp(t, S(10) + 0.2, 1.0), c: GRN, w: 10 });
  scaleIn(ctx, pop(t, at(10, 'wajah'), 0.35), 820, 560, () => text(ctx, '?', 0, 60, { size: 180, c: YEL }));
  cta(ctx, t, at(10, 'comment'));
}
await K.run([s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]);
