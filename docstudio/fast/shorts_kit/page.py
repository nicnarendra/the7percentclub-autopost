import json, os, re, html, glob, importlib.util, subprocess
R = '/home/user/the7percentclub-autopost'; OUT = f'{R}/docstudio/.preview-fr'
LOOK = {"trainrobbery": "Noir", "payet": "Paper cut-out", "bakerstreet": "Blueprint", "dannemora": "Pencil sketch", "fortaleza": "Poster print", "insider": "Chalkboard plan", "woodengun": "Woodcut print"}
ORDER = ["trainrobbery", "payet", "bakerstreet", "dannemora", "fortaleza", "insider", "woodengun"]
posts = sorted(glob.glob(f'{R}/plans/fileroom-shorts-27dec-2jan/*/post.json'))
IST = {"2026-12-27": "Mon 28 Dec", "2026-12-28": "Tue 29 Dec", "2026-12-29": "Wed 30 Dec", "2026-12-30": "Thu 31 Dec", "2026-12-31": "Fri 1 Jan", "2027-01-01": "Sat 2 Jan", "2027-01-02": "Sun 3 Jan"}
ET = {"2026-12-27": "Sun 27 Dec", "2026-12-28": "Mon 28 Dec", "2026-12-29": "Tue 29 Dec", "2026-12-30": "Wed 30 Dec", "2026-12-31": "Thu 31 Dec", "2027-01-01": "Fri 1 Jan", "2027-01-02": "Sat 2 Jan"}
cards = []
for c, p in zip(ORDER, posts):
    post = json.load(open(p)); y = post['youtube']; d = post['publish_at'][:10]
    spec = importlib.util.spec_from_file_location('sc', f'{R}/docstudio/examples/{c}/score.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    sc = m.SC['short']['score']
    bs = open(f'{R}/docstudio/examples/{c}/build_shorts.py').read(); head = json.loads(re.search(r'"head": (\{[^}]*\})', bs).group(1))
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'/tmp/fr/{c}/video.mp4'], capture_output=True, text=True).stdout)
    desc = y['description']; summ = desc.split('\n\n')[1]; src = re.search(r'SOURCES: (.*)', desc).group(1); imgs = re.search(r'IMAGES \(Wikimedia Commons\): (.*)', desc)
    e = html.escape
    music = ''.join(f'<li><b>{e(s["track"])}</b> <span>{s["from"]:.0f}–{s["to"]:.0f} s · {e(s["mood"])}</span><br>{e(s["story"])}</li>' for s in sc)
    cards.append(f'''<article id="{c}"><div class="vid"><video src="{c}.mp4" poster="{c}.jpg" controls playsinline preload="metadata"></video></div>
<div class="info"><p class="when">{ET[d]} · 7 PM ET <span>({IST[d]} · 5:30 AM IST)</span></p><h2>{e(y["title"].replace(" #shorts", ""))}</h2>
<p class="hdr">On screen: {e(head["kicker"])} / {e(head["l1"])} / {e(head["l2"])}</p><p>{e(summ)}</p>
<dl><dt>Length</dt><dd>{dur:.0f} s</dd><dt>Look</dt><dd>{LOOK[c]}, drawn new for this case</dd></dl>
<details><summary>Music plan, matched to the story</summary><ol class="music">{music}</ol></details>
<details><summary>Sources and image credits</summary><p>{e(src)}</p><p>{e(imgs.group(1)) if imgs else ""}</p></details></div></article>''')
nav = ''.join(f'<a href="#{c}">{ET[json.load(open(p))["publish_at"][:10]][4:]}</a>' for c, p in zip(ORDER, posts))
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fileroom Shorts, 27 Dec to 2 Jan</title>
<meta name="claude:search" content="A preview page with seven vertical true-crime Shorts for a YouTube channel, one for each evening from 27 December to 2 January. Each video plays in the page, with its posting time, summary, music plan and sources. Dark case-file look.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Work+Sans:wght@400;600&display=swap">
<style>:root{{color-scheme:dark;--bg:#0f0f11;--ink:#ece8e1;--mut:#a39d94;--acc:#e0483a;--card:#19191c}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Work Sans",system-ui,sans-serif;overflow-x:clip}}
header{{padding:28px 16px 8px;max-width:1100px;margin:auto}}h1{{font:700 40px/1.05 Oswald,sans-serif;margin:0 0 10px}}header p{{color:var(--mut);margin:0 0 6px;max-width:68ch}}
.state{{display:inline-block;background:var(--acc);color:#fff;font-weight:600;padding:4px 10px;border-radius:4px;margin:8px 0}}
nav{{position:sticky;top:0;background:var(--bg);display:flex;gap:6px;overflow-x:auto;padding:10px 16px;max-width:1100px;margin:auto;z-index:2}}nav a{{flex:none;color:var(--ink);text-decoration:none;border:1px solid #3a3a40;border-radius:20px;padding:8px 14px;font-size:14px}}
main{{max-width:1100px;margin:auto;padding:8px 16px 48px;display:grid;gap:22px}}article{{background:var(--card);border-radius:10px;padding:16px;display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:22px;scroll-margin-top:64px}}
.vid video{{width:100%;aspect-ratio:9/16;background:#000;border-radius:8px;display:block}}h2{{font:700 30px/1.1 Oswald,sans-serif;margin:4px 0 8px}}
.when{{color:var(--acc);font-weight:600;margin:0}}.when span{{color:var(--mut);font-weight:400}}.hdr{{font:500 14px Oswald,sans-serif;letter-spacing:.5px;color:#d8c27a}}
dl{{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:10px 0}}dt{{color:var(--mut)}}dd{{margin:0}}details{{border-top:1px solid #303036;padding:10px 0}}summary{{cursor:pointer;font-weight:600;min-height:28px}}
.music{{padding-left:20px;margin:8px 0}}.music li{{margin:6px 0}}.music span{{color:var(--mut);font-size:14px}}details p{{font-size:14px;color:#cfc9c0}}
@media(max-width:700px){{article{{grid-template-columns:1fr}}.vid{{max-width:340px;margin:auto;width:100%}}h1{{font-size:32px}}}}</style></head><body>
<header><h1>Seven Fileroom Shorts, 27 Dec to 2 Jan</h1><p class="state">Waiting for your approval · nothing is queued</p>
<p>Seven new whole-story Shorts, one a night at 7 PM ET (5:30 AM IST the next morning). Each case has its own drawn look, real photos and real maps where they exist, and music that changes with the story. Each one ends on a question to pull comments.</p></header>
<nav>{nav}</nav><main>{"".join(cards)}</main></body></html>'''
open(f'{OUT}/index.html', 'w').write(page); print(len(page))
