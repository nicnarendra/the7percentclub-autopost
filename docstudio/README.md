# The Fileroom documentary studio (channel key `fr`)

True-crime documentaries for **The Fileroom** (@fileroomdocs, channel UCw0qaVuxQqs5WBroO-HN1Aw).
English narration, global audience. The reference standard is the D.B. Cooper episode and its Shorts
(`examples/cooper/`): match or beat that quality every time.

The plan is `plans/fileroom.csv` (date, ET slot, format, slug, title, playlist, status).
Posting times (from 11 Dec 2026, owner's ask: the audience is ~95% US): long episodes at **3:00 PM ET**, Shorts at
**7:00 PM ET**, on the plan's date in US Eastern time. Write publish_at as `<date>T15:00:00-05:00` (long) or
`<date>T19:00:00-05:00` (Short); from 14 Mar 2027 US daylight time applies, so use `-04:00`. In IST that is
1:30 AM (long) and 5:30 AM (Short) the next morning.
Cadence (from 8 Dec 2026): ONE post a day in a 3-day cycle. Day 1: the long episode at 3 PM ET. Day 2 and day 3:
one Short each at 7 PM ET about that episode (no Short on episode days). Each Short links to its episode.
When the plan runs out, add the next cases in the same 3-day rhythm.

## Non-negotiable rules (from Narendra)

1. Load and follow the **documentary-retention-editing** skill for every script, render, mix and thumbnail.
2. **Tell the whole story in animated 2D, one scene per sentence.** Every sentence gets its own animated 2D scene with
   characters acting it out (use `fast/actors.mjs`: `actor()` with POSES walk/run/crouch/kneelWork/sitWork/reach/climb/
   paddle/pull/point/armsUp and STYLES prisoner/guard/agent/officer/scientist), unless a real photo of that moment exists.
   No scene type may cover a large share of the video: measure screen time per scene type before rendering
   (see `examples/alcatraz/remap.py`) and keep every type under about 10%. Text cards (`big`, `num`, `list`) always sit on
   an animated `bg` scene. Build new scenes for each case (`fast/<case>.mjs`, the Alcatraz `a_*` scenes are the model).
3. **Music and sound must match the story.** Score the emotional arc (`score` cue list): tension for set-up,
   music drop + boom/wind at the shock moment, low drone for dread, sombre for loss, unresolved for the open question.
   Never a single generic bed, never a light/bouncy track under a dark story ("Investigations" is only for
   playful puzzle moments). Describe the cue plan in the approval message.
4. **Facts checked today** against primary or reputable sources (FBI, court records, museum/agency pages, major
   newspapers). No guesswork presented as fact; say "believed", "the FBI thinks" where it is a theory.
   No gore, no real victims' photos used for shock.
5. **Every video waits for approval** (`"approved": false`). Never set approved yourself.
6. Never queue a broken video: check stills, voice QA and loudness first. If blocked, report and stop.

## Setup
```bash
bash docstudio/setup.sh          # npm canvas, kokoro-onnx + model, faster-whisper, ffmpeg
```

## Making a Short (35–55 s, 1080x1920)
Work in `/tmp/fr/<slug>/` (renders are big; never commit work files).
1. Script JSON like `examples/cooper/short2.json`: `voice` "am_michael", `beats` [{say, cap?, v, pause?}],
   `head` {kicker, l1, l2} (the title band; l2 is gold), `score` and `fx` cue lists
   (see `examples/cooper/short2_timings_with_score.json`). Hook in the first sentence; end with a question
   that sends viewers to the full episode.
2. `python docstudio/tools/tts.py short.json /tmp/fr/<slug>/s --short` → s_narr.wav + s_timings.json.
   Put the `score`/`fx` times after voicing (use the beat start times in s_timings.json).
3. `python docstudio/tools/qa_voice.py s_timings.json s_narr.wav` (number formatting mismatches are fine).
4. `python docstudio/tools/mix_scored.py s_timings.json s_narr.wav s_mix.wav`
5. Renderer: copy `docstudio/fast/episode.mjs` to `docstudio/fast/<case>.mjs` the first time for a new case and
   add the case's scenes there (keep shared scenes as they are). Stills first:
   `node docstudio/fast/<case>.mjs s_timings.json /tmp/fr/<slug>/st --short --stills 1 5 10 ...` — look at them,
   fix overlaps, cut-off subjects (wide subjects show whole automatically for chutes/jump/plane; add yours to `WIDE`).
6. Full render, then mux: `ffmpeg -i pic.mp4 -i s_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest video.mp4`.
   Loudness must be about −14 LUFS (`-af ebur128`).

## Making an episode (12–18 min, 1920x1080)
Same flow with `examples/cooper/episode.json` as the model: chapters (`{"chapter": n, "title", "music"}`),
a cold-open hook, an open loop before every chapter break, `sfx`/`amb` cues, photos with `focus` marks,
a match cut, a sign-off "subscribe to The Fileroom".
- Photos: list Commons files in photos.json, `python docstudio/tools/fetch_photos.py photos.json <dir>`;
  credits.md gives author + licence for the description. Prefer public domain / CC BY / CC BY-SA.
- Voice: `python docstudio/tools/tts.py episode.json /tmp/fr/<slug>/e` (episode mode).
- Mix: `python docstudio/tools/mix_episode.py e_timings.json e_narr.wav e_mix.wav` (set `intro_music` and
  `drone_chapters` in the timings when needed; chapter `music` must fit each chapter's mood).
- Render in two parallel halves: `--t0 0 --t1 <mid>` and `--t0 <mid>`, then concat (about 25 min on 2 CPUs).
- Captions: `python docstudio/tools/make_srt.py e_timings.json captions.srt`.
- Thumbnail: adapt `docstudio/fast/thumb.mjs` (1280x720, 3 options, big 2–4 word hook, one face/object, red stamp).

## Queueing (posting robot)
Folder `channels/fr/queue/<YYYY-MM-DD>-<HHMM>-<slug>/` with `post.json`:
```json
{"format": "short" | "long", "publish_at": "2026-12-12T19:00:00-05:00", "platforms": ["youtube"], "approved": false,
 "youtube": {"title": "...", "description": "...", "tags": [...], "categoryId": "27", "privacy": "public",
             "playlist": "shorts|unsolved|heists|cons|cracked|escapes", "synthetic": false},
 "comment": "Case file question: ... Full documentary: <link>"}
```
- Shorts: `video.mp4` in the folder (under 100 MB).
- Episodes: `thumbnail.png` + `captions.srt` in the folder; the mp4 goes to an orphan branch (over GitHub's 100 MB limit):
  `split -b 95m -d video.mp4 part`, push the parts to branch `media/fr-<folder>`, and set `"video_branch"`,
  `"video_parts"` and `"video_bytes"` in post.json. The robot joins them and deletes the branch after posting.
- Descriptions: hook, 3–4 sentence summary, chapters (episodes), SOURCES, "Some scenes are illustrations",
  MUSIC credits (Kevin MacLeod, incompetech.com, CC BY 4.0, with track names), IMAGES credits, hashtags.
- Mark the plan row `Queued` in plans/fileroom.csv. Commit with `git pull --rebase --autostash` first.

## Approval
Send Narendra each video (SendUserFile) with title, publish time (ET and IST), a 2-line summary, the music plan and sources.
When he approves in chat: set `"approved": true`, push, then start the robot at once
(REST `POST /repos/nicnarendra/the7percentclub-autopost/actions/workflows/post.yml/dispatches`
with `{"ref":"main","inputs":{"mode":"post","channel":"fr"}}`). The robot uploads it as a YouTube-scheduled
video, so it goes live at the exact minute. Approval must come at least 20 minutes before the slot.
