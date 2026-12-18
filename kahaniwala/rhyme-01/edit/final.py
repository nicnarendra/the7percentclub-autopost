# Assemble the AI clips on the beat timeline + Hindi karaoke lyrics, title, end card. usage: final.py edl.json audio.wav out.mp4
import sys, json, subprocess, numpy as np, imageio.v3 as iio, skia
from PIL import Image
sys.path.insert(0, '/home/user/work/rhyme'); import render as R
EDL = json.load(open(sys.argv[1])); AUD = sys.argv[2]; OUT = sys.argv[3]
W, H, FPS = 1280, 720, 24; END = EDL['end']
clips = {}
def frames_of(p):
    if p not in clips:
        fr = iio.imread(p, plugin='pyav'); out = []
        for f in fr:   # any 16:9-ish size -> cover 1280x720
            im = Image.fromarray(f); sc = max(W / im.width, H / im.height); w2, h2 = round(im.width * sc), round(im.height * sc)
            im = im.resize((w2, h2), Image.LANCZOS); x0, y0 = (w2 - W) // 2, (h2 - H) // 2; out.append(np.asarray(im)[y0:y0 + H, x0:x0 + W])
        clips[p] = np.stack(out)
    return clips[p]
def shot_at(t):
    cur = None
    for s in EDL['shots']:
        if s['t0'] <= t: cur = s
    return cur
def src_frame(s, t):
    fr = frames_of(s['clip']); src = s.get('src0', 0) + (t - s['t0']) * s.get('speed', 1.0)
    i = int(np.clip(round(src * s.get('fps', 24)), 0, len(fr) - 1)); return fr[i]
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-i', AUD, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-movflags', '+faststart', '-map_metadata', '-1', OUT], stdin=subprocess.PIPE)
n = int(END * FPS)
for k in range(n):
    t = k / FPS; s = shot_at(t); img = src_frame(s, t).astype(np.float32)
    xf = s.get('xfade', 0)
    if xf and t < s['t0'] + xf:                       # dissolve from the previous shot
        prev = [p for p in EDL['shots'] if p['t0'] < s['t0']][-1]; a = (t - s['t0']) / xf
        img = img * a + src_frame(prev, t).astype(np.float32) * (1 - a)
    if t > END - 0.5: img *= max(0, (END - t) / 0.5)   # fade out
    if t < 0.25: img *= t / 0.25
    arr = np.concatenate([np.clip(img, 0, 255).astype(np.uint8), np.full((H, W, 1), 255, np.uint8)], 2).copy()
    surf = skia.Surface(arr); cv = surf.getCanvas()
    R.draw_title(cv, t, EDL.get('title', [0.4, 5.1])[0], EDL.get('title', [0.4, 5.1])[1]); R.draw_lyrics(cv, t); R.draw_end(cv, t)
    surf.flushAndSubmit()
    ff.stdin.write(arr.tobytes())
ff.stdin.close(); ff.wait(); print('wrote', OUT, n, 'frames')
