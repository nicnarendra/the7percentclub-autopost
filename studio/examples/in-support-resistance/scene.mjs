// 7% Club Short, 15 Dec 2026: Chart Seekho #1, support and resistance. Drawn illustrative chart, no stock, no call. Navy series colour.
import { kit } from '../../lib/kit.mjs';
const SERIES = '#27406b', CH = '#1d1d1f', YEL = '#d99a00', RED = '#e0452f', GRN = '#2f9a5a', DIM = '#8a9099';
function board(ctx, R, t) {
  ctx.fillStyle = '#fdfdfc'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = '#e6ebf2'; ctx.lineWidth = 2; for (let x = 0; x < 1080; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = 0; y < 1920; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 440, 84, 42) : ctx.rect(40, 40, 440, 84); ctx.fill();
  R.text(ctx, 'CHART SEEKHO #1', 260, 98, { size: 48, c: '#ffffff' });
  R.text(ctx, 'Illustration · seekhne ke liye, tip nahi', 540, 1860, { size: 30, c: DIM, weight: 'normal' });
}
const K = await kit(import.meta.url, { lead: 0.3, bg: board, cap: { c: CH, num: SERIES, y: 1600, size: 80 } });
const { S, at, R } = K;
const { fig, text, writeText, strokePath, circlePts, pop, ramp, ss, lerp, clamp } = R;
const w = (ctx, s, x, y, t0, t, o = {}) => writeText(ctx, s, x, y, t0, t, { c: CH, ...o });
const stamp = (ctx, s, x, y, t0, t, o = {}) => { const k = pop(t, t0, 0.35); if (k <= 0) return; text(ctx, s, x, y, { c: o.c || YEL, size: o.size || 150, scale: lerp(1.6, 1, k), alpha: clamp(k * 2), rot: o.rot || -0.04 }); };
const man = (ctx, t, x, y, mood, arms, seed = 5, s0 = 0.75) => fig(ctx, { x, y: Math.min(y - 90, 1300), s: s0 * 1.45, seed, t, c: CH, mood, arms: arms || [[-120, -150], [120, -150]], legs: [[-16, -12], [16, 12]] });
const SUP = 1000, RES = 620;
const PRICE = [[130, 880], [230, 990], [330, 760], [430, 630], [520, 820], [610, 995], [700, 800], [790, 625], [880, 740], [960, 1000]];
const BREAK = [[130, 900], [250, 1000], [370, 760], [480, 625], [590, 800], [700, 620], [790, 470], [880, 600], [960, 470]];
const chart = (ctx, t, t0, pts = PRICE, seed = 1, dur = 0.9) => strokePath(ctx, pts, { w: 8, c: CH, seed, prog: ss(clamp((t - t0) / dur)) });
const hline = (ctx, y, c, t0, t, seed, lab) => { strokePath(ctx, [[100, y], [990, y]], { w: 9, c, seed, prog: ss(clamp((t - t0) / 0.35)) }); if (lab) text(ctx, lab, 980, y - 22, { size: 50, c, align: 'right', alpha: ramp(t, t0 + 0.2, 0.25) }); };
const ball = (ctx, x, y, c = YEL) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); strokePath(ctx, circlePts(x, y, 30, 30, 16), { w: 5, c: CH, seed: 9 }); };

function s0(ctx, t) { // two lines, half the game
  chart(ctx, t, S(0)); const tl = at(0, 'lines');
  hline(ctx, SUP, GRN, tl, t, 2); hline(ctx, RES, RED, tl + 0.15, t, 3);
  stamp(ctx, 'AADHA KHEL', 540, 1300, at(0, 'aadha'), t, { size: 120, c: SERIES });
}
function s1(ctx, t) { // support, price bounced up again and again
  chart(ctx, t, -10); hline(ctx, SUP, GRN, S(1), t, 2, 'SUPPORT');
  const tu = at(1, 'yahan'); const k = clamp((t - tu) / 1.8); if (k > 0) { const ph = k * 3, x = lerp(200, 880, k), y = SUP - 30 - Math.abs(Math.sin(ph * Math.PI)) * 300; ball(ctx, x, y); }
  w(ctx, 'baar-baar upar', 540, 1250, tu + 0.3, t, { size: 76, c: GRN, dur: 0.4 });
}
function s2(ctx, t) { // resistance, price stopped again and again
  chart(ctx, t, -10); hline(ctx, RES, RED, S(2), t, 3, 'RESISTANCE');
  const tu = at(2, 'yahan'); const k = clamp((t - tu) / 1.8); if (k > 0) { const ph = k * 3, x = lerp(200, 880, k), y = RES + 30 + Math.abs(Math.sin(ph * Math.PI)) * 300; ball(ctx, x, y); }
  w(ctx, 'baar-baar ruka', 540, 1250, tu + 0.3, t, { size: 76, c: RED, dur: 0.4 });
  man(ctx, t, 860, 1500, 'neutral', [[-60, -200], [60, -200]], 11, 0.55);
}
function s3(ctx, t) { // how to draw: through 2-3 turning points
  chart(ctx, t, -10); text(ctx, 'KAISE KHEENCHEIN?', 540, 300, { size: 80, c: SERIES, alpha: ramp(t, S(3), 0.2) });
  const lows = [PRICE[1], PRICE[5], PRICE[9]]; const t2 = at(3, '2');
  lows.forEach(([x, y], i) => { const k = pop(t, t2 + i * 0.25, 0.3); if (k > 0) strokePath(ctx, circlePts(x, y, 38 * k, 38 * k, 16), { w: 6, c: GRN, seed: 20 + i }); });
  hline(ctx, SUP, GRN, at(3, 'wahin'), t, 2);
}
function s4(ctx, t) { // more touches, stronger
  chart(ctx, t, -10); const lows = [PRICE[1], PRICE[5], PRICE[9]];
  let n = 0; lows.forEach((p, i) => { if (t > S(4) + 0.3 + i * 0.5) n = i + 1; });
  strokePath(ctx, [[100, SUP], [990, SUP]], { w: 6 + n * 6, c: GRN, seed: 2 });
  text(ctx, String(n), 540, 1250, { size: 160, c: GRN, alpha: n ? 1 : 0 });
  stamp(ctx, 'UTNI MAZBOOT', 540, 400, at(4, 'utni'), t, { size: 100, c: SERIES });
}
function s5(ctx, t) { // the line can break
  const tt = at(5, 'toot'); chart(ctx, t, S(5) - 0.6, BREAK, 4, 1.2);
  strokePath(ctx, [[100, RES], [990, RES]], { w: 9, c: RED, seed: 3 });
  if (t > tt) { const k = ss(clamp((t - tt) / 0.3)); strokePath(ctx, [[740, RES - 40], [770, RES + 10], [750, RES + 40], [790, RES + 80]], { w: 7, c: CH, seed: 30, prog: k }); }
  stamp(ctx, 'TOOT SAKTI HAI', 540, 1250, tt, t, { size: 100, c: RED });
}
function s6(ctx, t) { // broken resistance becomes the next support
  chart(ctx, t, -10, BREAK, 4); const ts = at(6, 'support'); const k = ss(clamp((t - ts + 0.4) / 0.6));
  const c = k < 0.5 ? RED : GRN; strokePath(ctx, [[100, RES], [990, RES]], { w: 9, c, seed: 3 });
  text(ctx, k < 0.5 ? 'RESISTANCE' : 'NAYA SUPPORT', 980, RES - 22, { size: 50, c, align: 'right' });
  if (t > ts) { const b = clamp((t - ts) / 1.2); ball(ctx, lerp(820, 960, b), RES - 30 - Math.abs(Math.sin(b * 2 * Math.PI)) * 160); }
}
function s7(ctx, t) { // for learning, not a tip
  ctx.save(); ctx.translate(320, 760); strokePath(ctx, [[-200, -260], [200, -260], [200, 260], [-200, 260]], { w: 8, c: SERIES, close: true, seed: 40 }); ctx.restore();
  w(ctx, 'SEEKHO', 320, 780, S(7), t, { size: 90, c: SERIES, dur: 0.35 });
  const tt = at(7, 'tip'); w(ctx, 'TIP', 780, 780, tt - 0.2, t, { size: 110, c: DIM, dur: 0.2 });
  if (t > tt) { const k = ss(clamp((t - tt) / 0.3)); strokePath(ctx, [[660, 660], [900, 880]], { w: 14, c: RED, seed: 41, prog: k }); strokePath(ctx, [[900, 660], [660, 880]], { w: 14, c: RED, seed: 42, prog: clamp(k * 2 - 1) }); }
  man(ctx, t, 540, 1480, 'grin', [[-60, 40], [150, -150]], 43, 0.6);
}
function s8(ctx, t) { // chart or just news?
  const tn = at(8, 'news');
  ctx.save(); ctx.globalAlpha = ramp(t, S(8), 0.2); strokePath(ctx, [[120, 450], [500, 450], [500, 950], [120, 950]], { w: 7, c: CH, close: true, seed: 50 });
  strokePath(ctx, [[150, 880], [230, 760], [310, 820], [390, 640], [470, 700]], { w: 7, c: GRN, seed: 51 }); text(ctx, 'CHART', 310, 1030, { size: 64, c: SERIES }); ctx.restore();
  ctx.save(); ctx.globalAlpha = ramp(t, tn, 0.2); strokePath(ctx, [[580, 450], [960, 450], [960, 950], [580, 950]], { w: 7, c: CH, close: true, seed: 52 });
  text(ctx, 'NEWS', 770, 540, { size: 70, c: CH }); for (let i = 0; i < 6; i++) strokePath(ctx, [[620, 620 + i * 50], [920, 620 + i * 50]], { w: 5, c: DIM, seed: 53 + i }); text(ctx, 'NEWS', 770, 1030, { size: 64, c: RED }); ctx.restore();
  stamp(ctx, 'COMMENT KARO', 540, 1250, at(8, 'comment'), t, { size: 90, c: YEL, rot: 0 });
}
function s9(ctx, t) { // teaser: salary doubled, savings zero
  w(ctx, 'KAL SHAAM 7 BAJE', 540, 330, S(9), t, { size: 84, c: GRN, dur: 0.35 });
  const tp = at(9, 'pagaar'); const k = pop(t, tp, 0.35);
  if (k > 0) { ctx.save(); ctx.translate(540, 780); ctx.scale(k, k); strokePath(ctx, [[-200, -200], [200, -200], [160, 220], [-160, 220]], { w: 8, c: CH, close: true, seed: 60 });
    for (let i = 0; i < 4; i++) { const x = -120 + i * 80, y = 230 + ((t * 2 + i * 0.3) % 1) * 160; ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); }
    text(ctx, 'SAVING = 0?', 0, 20, { size: 66, c: RED }); ctx.restore(); }
  const tf = at(9, 'follow'); const b = pop(t, tf, 0.3); if (b > 0) { ctx.save(); ctx.translate(540, 1250); ctx.scale(b, b);
    ctx.fillStyle = SERIES; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-230, -70, 460, 120, 60) : ctx.rect(-230, -70, 460, 120); ctx.fill(); text(ctx, 'FOLLOW', 0, 20, { size: 64, c: '#ffffff' }); ctx.restore(); }
}
await K.run([[0, s0], [S(1) - 0.12, s1], [S(2) - 0.12, s2], [S(3) - 0.12, s3], [S(4) - 0.12, s4], [S(5) - 0.12, s5], [S(6) - 0.12, s6], [S(7) - 0.12, s7], [S(8) - 0.12, s8], [S(9) - 0.12, s9]],
  { end: 'The 7% Club', disclaimer: 'Sirf educational content. Investment advice nahi.' });
