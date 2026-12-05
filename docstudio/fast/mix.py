# Mix narration + ambient bed + timed sound effects onto a silent render, loudness -14 LUFS.
# python3 fast/mix.py <video> <voice> <bed> <bed_volume> <sfx.json> <out>
import json, subprocess, sys
video, voice, bed, bedv, sfxj, out = sys.argv[1:7]
j = json.load(open(sfxj)); D = j['dur']; P = '/home/claude/rem/public/'
ins = ['-i', voice, '-i', bed]
fl = [f"[1]atrim=0:{D},volume={bedv},afade=t=in:d=1,afade=t=out:st={D-2.5}:d=2.5[bed]"]; mix = ['[0]', '[bed]']
for i, (n, t, v) in enumerate(j['fx']):
    ins += ['-i', P + f'sfx/{n}.wav']; ms = int(max(0, t) * 1000)
    fl.append(f"[{i+2}]adelay={ms}|{ms},volume={v}[f{i}]"); mix.append(f'[f{i}]')
fl.append(''.join(mix) + f"amix={len(mix)}:normalize=0,apad,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=11[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-i', video, '-filter_complex', ';'.join(fl), '-map', f'{len(j["fx"])+2}:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out], check=True)
print('mixed', out)
