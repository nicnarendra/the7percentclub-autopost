import sys,glob
from PIL import Image
d=sys.argv[1]
fs=sorted(glob.glob(f'{d}/st-*.jpg'),key=lambda f:float(f.split('st-')[1][:-4]))
ims=[Image.open(f).crop((0,360,1080,1560)).resize((360,400)) for f in fs]
cols=5; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*360,rows*400),'white')
for i,im in enumerate(ims): S.paste(im,((i%cols)*360,(i//cols)*400))
S.save(f'{d}/sheet.jpg',quality=80)
