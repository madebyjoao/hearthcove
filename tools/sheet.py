# python3 tools/sheet.py out.png w h cols file...  : contact sheet
import sys
from PIL import Image
o,w,h,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:]
g=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)),'white')
for i,x in enumerate(f):g.paste(Image.open(x).convert('RGB').resize((w,h)),((i%c)*w,i//c*h))
g.save(o)
