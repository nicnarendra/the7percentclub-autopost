// Real map scene (owner's rule, 12 Dec 2026): whenever the script talks about a place, show a real map or a real photo of it,
// never a dark background with dots. Maps come from docstudio/lab (OpenStreetMap tiles, ODbL, credit in the description):
// fast/assets/maps/<id>.png + <id>.json {pins_px: {name: [x, y]}, credit}.
// Script: A("realmap", map="lh_canarsie", route=["jfk", "canarsie"], pins={"jfk": "JFK AIRPORT"}, caption="...")
import fs from 'fs';
import {img, text, clamp01, easeOut, easeInOut} from './kit.mjs';
const R = new URL('..', import.meta.url).pathname; const MAPS = {};
for (const f of fs.existsSync(R + 'fast/assets/maps') ? fs.readdirSync(R + 'fast/assets/maps') : []) if (f.endsWith('.json')) {
  const id = f.slice(0, -5); MAPS[id] = {...JSON.parse(fs.readFileSync(R + 'fast/assets/maps/' + f)), im: await img(R + 'fast/assets/maps/' + id + '.png')}; }
export const mapIds = () => Object.keys(MAPS);
export function realmap(c, lt, v, d, W, H) {
  const m = MAPS[v.map]; if (!m) throw new Error('no real map ' + v.map + ' in fast/assets/maps');
  const route = v.route || []; const P = (k) => m.pins_px[k];
  // slow push-in towards the route's middle (or the first pin)
  const pts = route.length ? route.map(P) : Object.keys(v.pins || {}).map(P); const fx = pts.length ? pts.reduce((a, p) => a + p[0], 0) / pts.length : W / 2;
  const fy = pts.length ? pts.reduce((a, p) => a + p[1], 0) / pts.length : H / 2; const z = 1 + 0.12 * easeInOut(clamp01(lt / Math.max(d, 1)));
  c.save(); c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); c.filter = 'saturate(0.75) contrast(1.05)'; c.drawImage(m.im, 0, 0, W, H); c.filter = 'none';
  c.fillStyle = 'rgba(10,10,12,0.18)'; c.fillRect(0, 0, W, H);
  if (route.length > 1) { // the route draws itself
    const p = easeOut(clamp01((lt - 0.5) / Math.min(2.2, d * 0.6))); let L = 0; const segs = [];
    for (let i = 1; i < route.length; i++) { const a = P(route[i - 1]), b = P(route[i]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l]); L += l; }
    let left = L * p; c.save(); c.strokeStyle = '#d23a2e'; c.lineWidth = 9 / z; c.lineCap = 'round'; c.setLineDash([26 / z, 16 / z]); c.beginPath();
    for (const [a, b, l] of segs) { if (left <= 0) break; const k = Math.min(1, left / l); c.moveTo(a[0], a[1]); c.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); left -= l; } c.stroke(); c.restore();
  }
  const names = v.pins || Object.fromEntries(route.map((k) => [k, k.toUpperCase()])); let i = 0;
  for (const [k, label] of Object.entries(names)) { const q = P(k); if (!q) continue; const a = easeOut(clamp01((lt - 0.3 - i * 0.5) / 0.4)); i++;
    c.save(); c.globalAlpha *= a; c.fillStyle = '#d23a2e'; c.strokeStyle = '#fff'; c.lineWidth = 5 / z; c.beginPath(); c.arc(q[0], q[1], 16 / z * (0.6 + 0.4 * a), 0, 7); c.fill(); c.stroke();
    c.font = `700 ${40 / z}px "Oswald"`; const tw = c.measureText(label).width;
    // put the label on the left when another pin sits under the right-hand label, so no pin is hidden
    const left = Object.keys(names).some((o) => o !== k && P(o) && P(o)[0] > q[0] && P(o)[0] < q[0] + tw + 120 && Math.abs(P(o)[1] - q[1]) < 80);
    const bx = left ? q[0] - 26 / z - tw - 28 / z : q[0] + 26 / z; c.fillStyle = 'rgba(12,12,14,0.85)'; c.fillRect(bx, q[1] - 34 / z, tw + 28 / z, 56 / z);
    c.fillStyle = '#f4efe6'; c.textAlign = 'left'; c.fillText(label, bx + 14 / z, q[1] + 8 / z); c.restore(); }
  c.restore();
  if (v.caption) text(c, v.caption, W / 2, H - 150, {font: 'Courier Prime Bold', weight: 400, size: 40, color: '#f4efe6', alpha: clamp01((lt - 0.4) / 0.4), track: 2});
  text(c, '© OpenStreetMap contributors', W - 30, H - 24, {font: 'Courier Prime', weight: 400, size: 18, color: '#222', alpha: 0.8, align: 'right'});
}
