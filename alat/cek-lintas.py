from PIL import Image
from pathlib import Path
import json,sys,numpy as np
from scipy.io.wavfile import read
def region(root,f):
 return np.array(Image.open(root/('%03d.jpg'%f)).convert('L'),dtype=float)
src,clean=map(Path,sys.argv[1:3])
for p in sorted(clean.glob('*.jpg')):
 f=int(p.stem);a=region(src,f);b=region(clean,f)
 assert a.shape==b.shape
 h,w=a.shape
 heads=json.loads((src/('%03d.json'%f)).read_text())['heads']
 for j,(x,y,z) in enumerate(heads):
  y0,x0=np.ogrid[:h,:w]
  area=(y0-h*(1-y)/2)**2+(x0-w*(1+x)/2)**2<(.095*w)**2
  if area.sum()<120:continue
  ratio=(abs(a-b)[area]>90).mean()
  if ratio>.4:print(f,'face',j,'review',round(ratio,3))
rate,s=read(src/'audio.wav')
assert rate==48000 and s.shape==(480000,2)
for f in [14,23,33,47,90,101,111,127,141,222]:
 assert np.max(np.abs(s[f*2000:(f+1)*2000].astype(float)))>4600
print('Checked',len(list(clean.glob('*.jpg'))),'clean references and ten audio windows.')
