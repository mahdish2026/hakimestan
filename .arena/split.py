import sys
from PIL import Image; im=Image.open('zz-full.png'); print(im.size)
h=im.size[1]; n=(h+1599)//1600; pre=sys.argv[1]
for i in range(n): im.crop((0,i*1600,im.size[0],min(h,(i+1)*1600))).save(f'{pre}{i}.png')
print(n)
