import sys, glob
from PIL import Image, ImageDraw
for sc in sys.argv[1:]:
    fs = sorted(glob.glob('/tmp/shots/tafriq-%s-*.png' % sc), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
    ims = [Image.open(f) for f in fs]; ims = [im.resize((int(im.size[0]*.85), int(im.size[1]*.85))) for im in ims]; w, h = ims[0].size
    cols = 2; rows = (len(ims) + 1) // 2
    S = Image.new('RGB', (w * cols, h * rows), 'white')
    for k, im in enumerate(ims):
        S.paste(im, ((k % cols) * w, (k // cols) * h)); ImageDraw.Draw(S).text(((k % cols) * w + 5, (k // cols) * h + h - 14), str(k), fill='red')
    S.save('/tmp/shots/sheet-%s.png' % sc)
