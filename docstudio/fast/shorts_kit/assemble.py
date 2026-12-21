import sys, re
case, look, why, title = sys.argv[1:5]
D = '/home/user/the7percentclub-autopost/docstudio/'
h1 = open('/tmp/fr/head1.txt').read().replace('fast/hoffa.mjs', f'fast/{case}.mjs').replace("setLook('sketch'); // an investigation told in pencil (rule 7; recent long episodes: classic, painted, cutout)", f"setLook('{look}'); // {why}").replace("'fast/assets/hoffa/'", f"'fast/assets/{case}/'")
h1 = re.sub(r'^// Jimmy Hoffa.*$', f'// {title}: beat renderer for the standalone Short. Case scenes use the {case[0]}_ prefix.', h1, flags=re.M)
h1 = h1.replace("if (f.endsWith('.jpg'))", "if (/\\.(jpg|png)$/.test(f))").replace("IM[f.slice(0, -4)]", "IM[f.replace(/\\.(jpg|png)$/, '')]")
tail = open('/tmp/fr/tail.txt').read().replace('JIMMY HOFFA', title.upper())
sc = open(f'/tmp/fr/scenes/{case}.js').read()
open(D + f'fast/{case}.mjs', 'w').write(h1 + open('/tmp/fr/head2.txt').read() + open('/tmp/fr/helpers.js').read() + sc + '\n' + tail)
print('wrote fast/%s.mjs' % case)
