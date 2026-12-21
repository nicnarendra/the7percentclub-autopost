# Daily production playbook

This repo makes and posts faceless, hand-drawn stickman finance videos for two YouTube channels:

| Channel key | Channel | Audience | Daily output | Queue folder | Plan |
|---|---|---|---|---|---|
| `in` | The 7% Club (@the.7percentclub) | India, Hinglish | 1 Short daily at 19:00 IST sharp (PM rows only; AM rows are backups) | `queue/` | `plans/india.csv` |
| `fr` | The Fileroom (@fileroomdocs) | Global, English true crime | 1 Short daily 7 PM ET; from 27 Dec each Short is one whole case (no Part 1/2/3); long episode only when a case's Short passes ~1,000 views (owner OK 21 Dec) | `channels/fr/queue/` | Setup pack doc |
| `us` | The Boring Rich Club (@boringrichclub) | USA | 1 Short daily at 7 PM ET (long-form stopped, owner 9 Dec) | `channels/us/queue/` | `plans/us.csv` |

The posting robot (`.github/workflows/post.yml`) runs on GitHub's servers four times a day and uploads every queue item
whose `publish_at` has passed. **Production never uploads anything itself: it only adds finished items to the queue.**

## Goal of each daily run

Keep each channel's queue filled **3 days ahead**. Work through the plan in date order:
1. Rows with Status `Planned` whose publish time is still in the future, earliest first.
2. Stop when the queue covers the next 3 days, or after the per-run cap
   (US: 2 long + 2 Shorts; India: 4 Shorts), so one run never takes too long.
3. If a row's publish time has already passed and it was never made, set its Status to `Skipped`. Never post late.

## Setup (fresh session)

```bash
git clone https://github.com/nicnarendra/the7percentclub-autopost && cd the7percentclub-autopost
bash studio/setup.sh          # node canvas, Kokoro TTS (free, open source) + model files, ffmpeg check
```

Work in `studio/work/<slug>/`, which is git-ignored.

## What's working

Read `plans/notes.md` before picking work (if it exists). The weekly growth review rewrites it every Monday
with what is winning and what to avoid. Follow it when you choose hooks, titles, topics and length.

## Language

- **The 7% Club (India) is in Hinglish from 28 Nov 2026**, the way young Indians actually talk about money.
  - **Voice (`lines.json`):**
    - Casual spoken Hinglish, written in Devanagari so the Hindi voice pronounces it right. English words are spelled in Devanagari too: मंथली, इन्वेस्ट, ग्रोथ, लेट, रिटर्न्स, परसेंट, पर ईयर, सेम, जज करो, फ़र्स्ट ईयर. SIP/SEBI/EMI/F&O can stay in Latin.
    - Prefer the everyday word over formal Hindi: "करीब" not "लगभग", "परसेंट" not "प्रतिशत", "जज करो" not "आँकिए".
    - Speak numbers as words.
    - Run `python studio/tts.py <dir> --lang hi --speed 1.12 --gap 0.28` (voice hm_omega).
  - **Kabir voice (Sarvam, current India voice, see `studio/kabir_voice.py`):** owner feedback 29 Nov 2026, the voice must be easy to follow:
    - Short sentences: one idea each, about 12 words max. Split long lines instead of packing facts in.
    - Everyday Hindi over rare English jargon ("नकली भीड़" not "astroturfing", "group वालों के आदमी" not "operators", "post" not "claims"). Keep English only for words people really say (profit, SIP, loss, group, app, screenshot).
    - Don't speak long dates or fiddly numbers; put them on screen ("SEBI ने भी warning दी है" + "22 Oct 2026" as text).
    - Pace 1.05 (kabir_voice.py default). A Short may run up to ~57 s if clarity needs it.
    - **Voice consistency (owner feedback 7 Dec 2026: "different voices in every video", "words not matching").**
      Sarvam gives a slightly different take on every request, so each line is voiced 3 times
      (lines.json `"takes": 3`, `"temperature": 0.4`, `"speaker": "kabir"`, `"pace": 1.05`; kabir_voice.py request writes these).
      After the takes arrive, run `python studio/kabir_voice.py pick <work-dir> <slug>`: per line it keeps the take that is
      clearest, closest to Kabir's reference pitch (110 Hz) and has no stutter, and it flags any caption number the voice did not say.
      Never use a voice.wav that was not built by `pick`.
    - **Captions = the exact words Kabir speaks.** If the voice says "48 sau crore se zyada", the caption says
      "₹4,800 crore se zyada", never "₹4,843 crore". Precise figures (₹4,843.57 cr, 80.3%) go in the on-screen graphics only.
      Fix every NUMBERS warning from `pick` before rendering.
    - After the voice arrives, run `python studio/kabir_voice.py check <work-dir> <slug>` and read every line's "heard" text. Rewrite any line flagged UNCLEAR or where a key word (Hindi or English) is garbled, delete voice-jobs/<slug>/voice.wav and timing.json, and request again before building scenes.
  - **Captions (`display.json`):** one entry per line of lines.json, the same sentence in **Roman Hinglish** with digits and ₹ ("₹5,000 ka monthly SIP, ₹50 lakh ban sakta hai."). tts.py takes caption words and timings from it, so `at(i, 'word')` cues use the Roman words.
  - **On-screen text and carousels:** Roman Hinglish only, **no Devanagari** ("GROWTH LATE DIKHTI HAI", "12% per year maan kar"). Render normally (no STUDIO_LANG), so the Caveat hand font is used.
  - **Examples:** `studio/examples/in-hi-sip/` (lines, display, scene, carousel.json) and `studio/examples/in-hi-revenge/`.
    The second one uses `studio/lib/kit.mjs`, which handles timing, captions, transitions and rendering, so a new Short only needs its scene functions. Prefer it.
  - **YouTube title, description and IG/FB caption:** Hinglish in Roman script (e.g. "₹500 SIP se Crorepati? Sach jaano #Shorts"). Disclaimer: "📌 Sirf educational content. SEBI-registered nahi. Investment advice nahi."
  - **The 7% Club trading-lesson titles (owner, 21 Dec 2026):** word the title the way traders search, as a question or a "kaise" phrase with the concept named up front (e.g. "Candlestick Kaise Padhein? 10 Candle Jo Har Chart Pe Dikhti Hain #Shorts", "VWAP Kya Hai? Intraday Ki Sabse Zaroori Line #Shorts"). Keep the hook in the first line of the video, not only in the title. Applies to Shorts made from 21 Dec 2026 on; the 22 Dec-1 Jan queue stays as approved.
  - **Judging a 7% Club video:** go by YouTube views, watch time and saves, not Facebook views (the Facebook Page has almost no followers, so its numbers say nothing about the video).
  - **Brand name, spoken:** always "द सेवन परसेंट क्लब" (The Seven Percent Club), never "7%" read as a symbol.
  - **Trend-led Shorts (owner's decision, 16 Dec 2026: "Yes, switch to trends").** This replaces the evergreen plan rows
    and the 14 Dec teaser ending. Every 7% Club Short now follows these rules:
    - **Topic:** one finance story trending that week in India (RBI move, gold or silver move, rupee, inflation print,
      big IPO, SEBI or bank rule change, a deadline). Never repeat a topic or its core idea; check the last 30 queue
      items first (salary, CTC and tax-on-salary ideas are used up for now).
    - **Hook:** the first 2 seconds say what it costs or saves the viewer in ₹
      ("Bank ne EMI nahi badhayi? Toh samjho aapka loan 4 saal lamba ho gaya.").
    - **Value:** one thing most people don't know, worked out in real rupees for a normal salary, loan or FD.
      Don't give the answer away in the first 7 seconds: state the stake, then build to the reveal.
    - **Facts:** every figure checked against RBI, SEBI, NSE, the bank or a named news report before it is voiced,
      with the source in the description. No buy or sell advice.
    - **Ending:** no "kal shaam 7 baje" teaser or follow promo (viewers swiped away there, 14-15 Dec retention).
      End on the payoff line plus a one-line question to comment on. The follow ask lives only in the caption.
    - **Picture:** every sentence its own scene, no single template for most of the video; music by mood (score.json).
  - **Series (from 14 Dec 2026):** every India Short belongs to the series in the plan's Pillar column:
    **Asli Hisaab #N** (your own ₹ question, accent green #2f9a5a), **Chart Seekho #N** (searchable chart how-to, navy #27406b),
    **Market Ki Kahani #N** (one real market story + "iska aapke liye matlab", red #e0452f). Part 2 uses its parent's colour.
    Show a small badge top-left for the whole video ("ASLI HISAAB #3") and put the series in the title's end
    only if it fits in 100 characters. Weekly mix: 3 Asli Hisaab, 2 Chart Seekho, 1 Market Ki Kahani, 1 Part 2 / follow-up.
  - **Length and pace (from 14 Dec 2026):** 28-40 s, never over 45 s. Line 1 (the hook) must be spoken within 1.5 s,
    with no intro, logo or silence before it. Something on screen changes at least every 2-3 s.
  - **Pronunciation:** before voicing, check `studio/pronunciation-hi.md` if it exists and add any word the voice got wrong.
  - **IG/FB caption:** hook line, 2-3 short lines, a send line ("Yeh us dost ko bhejo jo ..."), a two-option question
    ("A ya B? Comment mein batao"), disclaimer, 5-8 hashtags incl. #the7percentclub. Never "comment YES"-style bait.
- **The Boring Rich Club (US) stays in English** (voice am_michael).

## Making one video

1. **Research and fact-check first.** Every number on screen must come from a current, official or reputable source,
   found with web search *today*: SEBI, RBI, NSE, Income Tax dept, Federal Reserve, IRS, BLS, SPIVA and similar.
   Prefer the newest data release. For example, the Fed's 2025 Survey of Consumer Finances replaced the 2022 one in Oct 2026.
   Illustrations, such as compounding at an assumed return, must say so on screen ("assumes 12% a year, not guaranteed").
2. **Script** → `lines.json`, one sentence per item.
   - **Line 1 is the hook.** It says the title's promise in the first 2 seconds, using the plan's hook (formulas are in the sheet's "Hook formulas" tab: F1–F8 India, G1–G10 US).
   - **Lengths:** India Shorts 28–40 s (about 70–100 words); US Shorts 35–45 s. Long-form 6–10 min, about 850–1,400 words, in chapters.
   - **Write for the ear:** short sentences, numbers as words where TTS might misread them ("thirty-three thousand dollars").
     `studio/tts.py` already fixes 401(k), IRA, HSA, ETF, S&P 500, SIP, F&O, SEBI, years and ₹.
   - **Endings:**
     - US Short: points to the same day's long video ("The full guide is on our channel").
     - India: ends on the payoff and a question (see Trend-led Shorts); no follow or teaser line.
   - **Never:** stock tips, "guaranteed returns", fake urgency, or copying another creator's script.
3. **Voice:**
   - Shorts: `python studio/tts.py studio/work/<slug> --speed 1.05 --gap 0.3`
   - Long-form: `python studio/tts.py studio/work/<slug> --speed 0.95 --gap 0.4`
4. **Scenes** → copy the closest example into your work folder as `scene.mjs` and rewrite the scene functions:
   - **Style per channel:** The 7% Club (India) uses **B1 Minimal Line Art**. The Boring Rich Club (US) uses
     **B2 Colorful Hand-Drawn**: warm paper `#F3EFE6`, fine ink `#3a3a37`, muted flat props (terracotta `#b86f52`, sage `#9fb39a`,
     mustard `#d9b45f`, dusty blue `#7f9bb3`, rose `#e3a89a`), a tan desk/floor band, two-tone thin handwritten headings
     (ink + terracotta), people with coloured shirts, and Noto Sans captions on a rounded ivory label. Copy the helper
     functions (`ink`, `shape`, `rect`, `hand`, `sans`, `heading`, `person`, `desk`, caption block) from the B2 example for both US Shorts and US long-form.
   - US Short (B2): `studio/examples/us-day2-short-b2-youre-not-behind/`
   - US long-form (B2): `studio/examples/us-day2-long-b2/` (a B1 long-form scene converted with `python studio/b2_restyle.py in.mjs out.mjs`: warm paper, B2 palette, thin hand headings, Noto Sans numbers, finer ink figures). Prefer drawing new B2 props/colour fills directly over relying on the converter alone.
   - 9:16 Short with camera motion (B1): `studio/examples/us-day1-short-7-steps/`
   - 9:16 Short with charts: `studio/examples/in-day1-sip/`
   - 16:9 long-form with 9 chapters: `studio/examples/us-day2-youre-not-behind/` (best reference)
   - 16:9 long-form with a steps tracker: `studio/examples/us-day1-start-from-zero/`

   Drawing helpers live in `studio/lib/draw.mjs` (`fig`, `text`, `writeText`, `card`, `box`, `strokePath`, `coinStack`,
   `phone`, `checkMark`, `crossMark`, `pop`, `ramp`, …). Time everything off `segments.json` / `words.json` with `S(i)` and `at(i, 'word')`.

   **Variety and motion are required.** Every 5–10 seconds something should move or change: counters counting up, people walking or
   jumping, bars growing, cards flipping, camera pans, crowds lighting up. Don't hold one static layout for long.

   Style: paper background, Caveat hand font, ink #1d1d1f, green #2f9a5a, red #e0452f, navy #27406b.
   The font has no "→" glyph, so don't use it.
5. **Check before rendering.** `node scene.mjs --stills 2 10 25 …` with 8–12 times spread across the video. Then look at
   each PNG. Fix any overlaps, cut-off text, figures standing below their floor, or text under captions
   (Shorts burn captions at y≈1580, so keep content above y≈1480).
6. **Render and mix:**
   - `node scene.mjs`, which writes `picture.mp4`.
   - Then `python studio/mix.py studio/work/<slug> --lead <LEAD> --score score.json` (for long-form also pass `--chapters i,j,k`).
     `score.json` scores the story scene by scene: which line starts each story section, its mood and a track from
     `audio/moods.json` that fits it; the turns get a hit. Never one generic bed under the whole video (owner, 12 Dec 2026:
     "background sound should match with the scripts and storyline").
   - Sound check, before anything is queued: `python tools/sound_check.py studio/work/<slug>/sound.json` must print OK.
   - Check the loudness is about −14 LUFS: `ffmpeg -i final.mp4 -af ebur128 -f null -`.
7. **Long-form extras:**
   - A 1280×720 `thumbnail.png`: big 2–4 word text, one emotion figure. See `thumb.mjs` in the long-form examples.
   - Chapters ("0:00 Intro" first) go in the description.
8. **Description:**
   - Starts with a keyword-rich summary of 1–2 sentences.
   - Then chapters (long-form), "Numbers in this video" with the sources named, a question for comments, and the disclaimer.
   - Disclaimer India: "📌 Educational content only. Not SEBI-registered. Not investment advice."
   - Disclaimer US: "📌 Educational content only, not financial advice."
9. **Queue it:**
   ```bash
   python studio/enqueue.py studio/work/<slug> --channel us --slug <slug> --format long \
     --publish 2026-11-29T15:00:00-05:00 --title "..." --description-file studio/work/<slug>/description.txt \
     --tags "a,b,c" --playlist start-here --lead 0.4 --day 3
   ```
   - Playlists: see `config/channel.json` (India) and `channels/us/channel.json` (US).
   - Shorts get " #Shorts" added automatically.
   - India Shorts also go to Facebook Reels and Instagram Reels: always pass `--caption-file` (hook line, 2–4 short lines, a question, the disclaimer, 5–8 hashtags incl. #the7percentclub). Without it they post to YouTube only.
   - Titles must be ≤ 100 characters.
10. **India only: Instagram carousel** for every India Short, posted the next day at 13:00 IST.
    - Make a folder `queue/<YYYY-MM-DD>-1300-carousel-<slug>/` (date = the day after the Short).
    - Write `carousel.json` there with 5-7 slides: hook, 2-4 stat/point/compare slides, end. See the header of
      `studio/carousel.mjs` and the example `queue/2026-11-26-1300-carousel-sip-feels-slow/`.
    - Run `node studio/carousel.mjs <folder>`, then look at every slide image and fix overlaps or cut-off text.
    - Write `post.json` with `"format": "carousel"`, `"platforms": ["instagram_carousel"]`, `publish_at` and a `caption`
      (hook, the key numbers, a save prompt, a question, the disclaimer, 5–8 hashtags incl. #the7percentclub).
    - Slides must be committed and pushed before 13:00 IST that day: Instagram downloads them from the public repo.
11. **Optional first comment:** the robot automatically posts a first comment under every YouTube video:
    a link to the same day's long video (US Shorts) or the playlist, plus a question. To choose the question, put
    `"question": "..."` in post.json. To write the whole comment yourself, use `"comment": "..."`.
12. **Update the plan:** set the row's Status in `plans/*.csv` to `Queued`.

## Monetisation and originality checks (every video, every channel)

YouTube reviews a channel as a whole when it applies for the Partner Programme: it samples the newest, most-viewed and
highest-watch-time videos plus titles, thumbnails, descriptions and the About text. Reused or "inauthentic" (templated,
mass-produced) content can get the whole channel refused. Meta deprioritises and can demonetise unoriginal Reels.
Before queuing, the video must pass all of these:

1. **Own work:** script, maths and visuals are made here. No clips, screenshots of other videos, news-channel footage,
   or text read out from an article. A market or crime story is retold in our own words with our own analysis
   ("iska aapke liye matlab" / why it worked, what it teaches).
2. **Not interchangeable:** each video has its own storyline, its own worked numbers and at least 3 scene layouts not used
   in the channel's previous 5 videos. The same series badge, intro and ending are fine; the middle must differ.
   Never re-render an old script with new numbers.
3. **No AI "expert":** the narrator never claims to be a person, CA, adviser or SEBI-registered expert, and never says
   "main aapko advice deta hoon" / "as a financial advisor". No buy/sell calls, no named stock tips. Keep the disclaimer.
4. **AI disclosure (`youtube.synthetic`):** `false` for drawn, stickman or clearly illustrated video (no disclosure needed).
   Set `true` if any shot is a realistic AI image or video of a real person, place or event, or a realistic scene that never happened.
5. **Advertiser-friendly:** no gore, graphic injury, weapons in use or crime-scene photos; describe violence briefly
   and without detail, never in the first 10 s or the thumbnail. No shock words in titles ("murdered", "brutal", "dead body").
6. **Facts:** every number has a named source in the description, checked today; assumptions are said on screen.
7. **Clean file for Meta:** upload our own mp4 only, no other app's watermark or end card.
8. **Not made for kids:** keep `selfDeclaredMadeForKids` false; content is for adults.

Record the result in post.json as `"checks": "originality ok; layouts new; synthetic false; sources: ..."`.
Publishing still needs the owner's yes (`require_approval`); these checks are what makes that yes quick.

## Finishing the run

- Housekeeping: delete `video.mp4` from queue items that were posted (`results.youtube.id` set) more than 3 days ago.
  This keeps the repo small. Keep `post.json`.
- Commit and push: `git pull --rebase && git add -A && git commit -m "Queue <dates>" && git push`.
  End the commit message with the attribution lines your system instructions give.
- Report in a few lines: what was queued (title, channel, publish time), anything skipped, and anything that failed.

## Never

- Touch `.github/workflows`, `scripts/` or secrets unless a run is broken and the fix is obvious. Then say exactly what changed.
- Upload to YouTube or Meta directly, or change channel settings by hand.
- Overwrite a queue item that has already been posted (`enqueue.py` refuses).


**Fileroom look and archive (from 19 Dec 2026):** every long episode gets its own look and characters (no look reused within 3 episodes, no scene borrowed from an earlier case, at least 10 different actions) and, for true cases, at least 12 real archive shots under a free licence with credits in the description. Rules 7 and 8 in `docstudio/README.md`; `docstudio/tools/repeat_check.py` must pass before render.

## The Fileroom (`fr`)

- Made with the documentary pipeline (not the stickman studio) and the documentary-retention-editing skill.
- Every item needs the owner's approval (`require_approval`): set `"approved": true` in post.json only after he says yes,
  push, then start the robot at once (REST: POST /repos/nicnarendra/the7percentclub-autopost/actions/workflows/post.yml/dispatches
  with ref=main, inputs mode=post, channel=fr).
- **Schedule-ahead** (`schedule_ahead` in channels/fr/channel.json): once approved, the robot uploads straight away as a
  scheduled video and YouTube publishes it at `publish_at` to the minute, so GitHub delays can't make it late. A few minutes
  after the slot the robot confirms it is public (`live_confirmed`) and makes it public itself if YouTube didn't.
  Approve at least 20 minutes before the slot; later than that it posts publicly at the slot instead.
- Shorts: commit `video.mp4` in the queue folder as usual (under 100 MB).
- Long episodes are over GitHub's 100 MB file limit: split the mp4 with `split -b 95m -d video.mp4 part` and push the parts
  to an orphan branch `media/fr-<folder>` (it is deleted automatically after posting). In post.json set
  `"video_branch": "media/fr-<folder>"`, `"video_parts": ["part00", "part01", ...]` and `"video_bytes": <size>`.
  Keep `thumbnail.png` and `captions.srt` in the queue folder.
- post.json youtube block: `categoryId` "27", `playlist` one of unsolved/heists/cons/cracked/escapes/shorts,
  `"synthetic": false` (illustrations, not realistic AI people). Put the first comment in post.json `"comment"`.
- **Standalone Shorts (from 27 Dec 2026, owner OK 21 Dec):** each Short tells one whole heist or escape with its own payoff,
  no "(Part N)" title, and `"comment"` is just the question. The parts rules below apply only to cases already split
  (Antwerp, Hoffa). See plans/notes.md, The Fileroom.
- **Linking the parts (from 17 Dec 2026):** the Shorts "Related video" field and end screens have no API, so link with
  what the API allows, written by the producer:
  - Part 2 and Part 3 descriptions start with "Part 1: https://youtu.be/<id>" (and Part 2's link), taken from the earlier
    parts' `results.youtube.id`. If an earlier part isn't posted yet, the robot's seo step leaves the description as queued,
    so also put the links in `"comment"`.
  - post.json `"comment"` for Part 1 and 2: "Part <n+1> tomorrow at 7 PM ET. Full episode Saturday 3 PM ET." (Fileroom slots are US Eastern from 11 Dec 2026: long 3 PM ET, Shorts 7 PM ET) plus the question.
    Part 3 and the episode-day Short leave `"comment"` empty: the robot then links the same day's long episode itself.
  - Episode description lists the three parts' links under "Watch the case in 3 parts".
