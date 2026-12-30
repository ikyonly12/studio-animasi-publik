from PIL import Image,ImageStat,ImageChops,ImageEnhance,ImageDraw
import sys,json,os,numpy as np
from pathlib import Path
from scipy.io.wavfile import read
root=Path(sys.argv[1])
out=root/'picture';out.mkdir(exist_ok=True)
prev=None;diffs=[]
def zoom(im,k,at):
 w,h=im.size;x,y=at
 return im.transform((w,h),Image.Transform.AFFINE,(1/k,0,x*(1-1/k),0,1/k,y*(1-1/k)),Image.Resampling.BILINEAR)
for f in range(240):
 im=Image.open(root/('%03d.jpg'%f)).convert('RGB')
 assert im.size==(540,960)
 small=im.resize((54,96));stat=ImageStat.Stat(small)
 assert max(stat.stddev)>22 and max(stat.mean)>45,('dark or occluded',f)
 if prev:
  diff=sum(ImageStat.Stat(ImageChops.difference(prev,small)).mean)/3;diffs.append(diff)
  assert diff>.01,('duplicate',f)
 prev=small
 if f in [5,6,7,8,52,53,54,80,81,82,106,107,108,109,154,155,156,157,158,159,160,227,228,229]:
  orig=im.copy()
  for a in [.048,.031,.017]:im=Image.blend(im,zoom(orig,1+a,(270,454)),.123)
 if f in [48,49,102,103,128,129,223,224]:
  y,x=np.indices((960,540),dtype=np.float32)
  r=np.hypot(y-454,x-270);amp=.048*np.exp(-((r-(125 if f in [48,102,128,223] else 221))/40)**2)
  X=np.clip(np.round(x+(x-270)*amp),0,539).astype(int);Y=np.clip(np.round(y+(y-454)*amp),0,959).astype(int)
  im=Image.fromarray(np.array(im)[Y,X])
 if f in [13,22,32,46,100,221]:
  layer=Image.new('L',im.size);d=ImageDraw.Draw(layer)
  d.ellipse((130,365,376,610),fill=68)
  from PIL import ImageFilter
  im=Image.composite(im.transform(im.size,Image.Transform.AFFINE,(.83,0,12 if f not in (46,100) else 75,0,1,0),Image.Resampling.BILINEAR),im,layer.filter(ImageFilter.GaussianBlur(24)))
 im.save(out/('%03d.png'%f),compress_level=1)
rate,a=read(root/'audio.wav')
assert rate==48000 and a.shape==(480000,2)
for f in [14,23,33,47,90,101,111,127,141,222]:
 assert abs(a[2000*f:2000*(f+1)].astype(float)).max()>4600,f
print('240 images, minimum adjacent delta',min(diffs),'audio transients checked')
