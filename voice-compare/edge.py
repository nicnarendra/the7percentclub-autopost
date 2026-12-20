# Microsoft neural Hindi voices (same voices Azure Speech sells) through the free Edge read-aloud service.
# SAMPLE ONLY: for monetized videos the same voice must be made through a paid/free-tier Azure Speech account.
import asyncio, json, os, sys, edge_tts
H = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(f"{H}/lines.json", encoding="utf-8"))["voice"]
async def main():
    vs = [v["ShortName"] for v in await edge_tts.list_voices() if v["Locale"] == "hi-IN"]; print("hi-IN voices:", vs, flush=True)
    for v in vs:
        out = f"{H}/out/azure_{v.split('-')[2].replace('Neural','')}.mp3"
        await edge_tts.Communicate(" ".join(L), v).save(out); print("made", out, flush=True)
        await edge_tts.Communicate(" ".join(L), v, rate="+22%").save(out.replace(".mp3", "_fast.mp3")); print("made fast", flush=True)
asyncio.run(main())
