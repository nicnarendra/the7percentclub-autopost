# Shorts kit (Fileroom standalone Shorts, Dec 2026)
How the 7 Shorts for 27 Dec 2026 to 2 Jan 2027 were built. Work folder was /tmp/fr/<case>.
1. scenes/<case>.js: the case's own scenes (prefix = first letter of the case).
2. `python3 assemble.py <case> <look> "<why>" "<Title>"` writes fast/<case>.mjs from head1 + head2 + helpers + scenes + tail.
3. examples/<case>/build_shorts.py writes /tmp/fr/<case>/short.json; `python3 tools/tts.py ... --short` voices it.
4. Stills: `node fast/<case>.mjs <timings> <out> --short --stills t1 t2 ...`, then sheet.py for a contact sheet.
5. examples/<case>/score.py holds the music plan; `finish.sh <case>` mixes, runs sound_check, renders and muxes.
6. page.py builds the in-app preview page; plans/fileroom-shorts-27dec-2jan/make_posts.py writes the post.json drafts (approved false).
