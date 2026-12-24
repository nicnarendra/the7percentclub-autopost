# Waits for Kaggle GPU quota, pushes the 2-8 Jan Abhay voice kernel once, waits for it to finish,
# then starts the January build workflow in reuse mode. State lives in remakes/jvoice-state.json on this branch.
import json, os, subprocess, time, shutil
BR = 'claude/project-thread-k81sto'; ST = 'remakes/jvoice-state.json'
U = os.environ['KAGGLE_USERNAME'].strip(); KN = open('remakes/kernel.txt').read().strip(); KID = f'{U}/{KN}'
END = time.time() + float(os.environ.get('MAXH', '5.4')) * 3600
sh = lambda c: subprocess.run(c, shell=True, capture_output=True, text=True)
def load():
    sh(f'git pull -q --rebase origin {BR}')
    return json.load(open(ST)) if os.path.exists(ST) else {}
def save(s, msg):
    json.dump(s, open(ST, 'w'), indent=1)
    sh('git add -f ' + ST + (' remakes/reuse' if os.path.exists('remakes/reuse') else ''))
    sh(f'git commit -qm "{msg}"')
    for _ in range(6):
        if sh(f'git pull -q --rebase origin {BR} && git push -q origin HEAD:{BR}').returncode == 0: return
        time.sleep(7)
sh('git config user.name "7club-autopost"; git config user.email "actions@users.noreply.github.com"')
os.makedirs('/tmp/k', exist_ok=True); shutil.copy('remakes/maya.py', '/tmp/k/run.py')
json.dump({"id": KID, "title": KN, "code_file": "run.py", "language": "python", "kernel_type": "script", "is_private": True,
           "enable_gpu": True, "enable_internet": True, "machine_shape": "NvidiaTeslaT4",
           "dataset_sources": [], "competition_sources": [], "kernel_sources": []}, open('/tmp/k/kernel-metadata.json', 'w'))
while time.time() < END:
    s = load(); now = time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())
    if s.get('state') in ('done', 'error'): print('already', s['state']); break
    if s.get('state') != 'pushed':
        r = sh('kaggle kernels push -p /tmp/k --accelerator NvidiaTeslaT4'); out = (r.stdout + r.stderr).strip()
        print(now, out[-300:])
        if r.returncode == 0 and 'error' not in out.lower():
            s.update(state='pushed', pushed=now); save(s, 'Jan voice: pushed to Kaggle')
        else:
            s['blocked'] = now + ' ' + out[-160:]
            if int(time.time()) % 3600 < 700: save(s, 'Jan voice: still waiting for Kaggle GPU quota')
    else:
        st = sh(f'kaggle kernels status {KID}').stdout.strip().splitlines()[-1:] or ['']
        print(now, st[0])
        if 'COMPLETE' in st[0]:
            open('remakes/reuse', 'w').write('use last Kaggle output\n'); s.update(state='done', done=now); save(s, 'Jan voice: Kaggle job complete')
            print(sh(f'gh workflow run jan-shorts.yml --ref {BR}').stdout); break
        if any(x in st[0] for x in ('ERROR', 'CANCEL')): s.update(state='error', error=now + ' ' + st[0]); save(s, 'Jan voice: Kaggle job failed'); break
    time.sleep(600)
