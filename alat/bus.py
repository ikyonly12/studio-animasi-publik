"""Create a single deterministic mix from frame-stamped cues. Optional user-supplied dialogue and licensed bed."""
import numpy as np, scipy.signal as sp, sys,subprocess,os,json
from scipy.io.wavfile import write
from pathlib import Path
rate=48000
N=10*rate
rng=np.random.default_rng(302)
stems={k:np.zeros((N,2)) for k in ['wind','vinyl','metal','power','debris','move','vo','music']}
def decode(name):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(name),'-ac','2','-ar','48000','-f','f32le','-']),dtype='<f4').reshape(-1,2)
def add(bus,f,v,pan=0,vol=1):
 if v.ndim==1:v=np.repeat(v[:,None],2,axis=1)
 i=round(f*2000);end=min(N,i+len(v))
 if i<0 or end<=i:raise ValueError(f)
 v=v[:end-i]*vol
 p=np.linspace(*pan,len(v)) if isinstance(pan,tuple) else np.full(len(v),pan)
 stems[bus][i:end]+=v*np.sqrt(np.column_stack((1-p,1+p))*.5)
def noise(t,l,h):
 z=sp.sosfilt(sp.butter(3,[l,h],btype='bandpass',fs=rate,output='sos'),rng.normal(size=len(t)))
 return z/max(np.std(z),1e-7)
def time(d):return np.arange(int(rate*d))/rate
def thump(f,g,p,freq=65):
 t=time(.55);wave=np.sin(6.283*(freq*t+4.3*(1-np.exp(-47*t))))
 add('vinyl',f,wave*np.exp(-13*t)+noise(t,85,340)*.42*np.exp(-30*t)+noise(t,670,8100)*.42*np.exp(-81*t),p,g)
def sweep(f,frames,g,p):
 t=time(frames/24);u=24*t/frames
 add('move',f,(noise(t,110,810)+.25*noise(t,960,8000))*np.sin(np.pi*u)**2,p,g)
def ring(f,g,p,key):
 t=time(.71)
 add('metal',f,sum(np.sin(6.283*t*key*i)*np.exp(-t*(5+i*3))/i for i in (1,1.67,2.49,3.95))+noise(t,1700,8500)*np.exp(-140*t),p,g)
def crack(f,d,g,p):
 t=time(d)
 add('power',f,noise(t,800,7900)*np.exp(-t*6/d)*(np.sin(119*t)+.72),p,g)
def bits(f,g,p):
 for i in range(27):
  t=time(.12);h=rng.uniform(150,3800)
  add('debris',f+rng.exponential(3.1),noise(t,h,h*1.9)*np.exp(-t*rng.uniform(44,141)),p+rng.uniform(-.32,.32),rng.uniform(.02,.09)*g)
import base64
for i,raw in enumerate(json.loads(Path('audio/elevenlabs.json').read_text())):
 path=Path('audio/ding%d.mp3'%i)
 if not path.exists():path.write_bytes(base64.b64decode(raw,validate=True))
bank=[decode('audio/ding%d.mp3'%i) for i in range(4)]
def fx(idx,f,g,p,offset=0,stop=None,pitch=1):
 z=bank[idx][int(rate*offset):None if stop==None else int(rate*stop)]
 if pitch!=1:z=sp.resample_poly(z,100,round(100*pitch))
 add('metal',f,z,p,g)
def master():
 frames=np.arange(N)/2000
 if Path('audio/muse.wav').exists():add('vo',0,decode('audio/muse.wav'))
 if Path('audio/bed.wav').exists():
  rights=json.loads(Path('audio/bed-license.json').read_text())
  assert rights.get('license') and rights.get('author') and rights.get('source') and rights.get('authorized')==True
  add('music',0,decode('audio/bed.wav'),vol=.34)
 voice=stems['vo']
 env=sp.fftconvolve(np.max(np.abs(voice),axis=1),np.ones(4500)/4500,mode='same')
 duck=1-.58*np.clip(env*10,0,1)
 stems['music']*=duck[:,None]
 src=sum(stems.values())
 for d,g in [(0.044,.148),(.083,.109),(.121,.064),(.18,.047),(.237,.032)]:
  delay=int(rate*d)
  src[delay:]+=sp.sosfilt(sp.butter(2,3500,fs=rate,output='sos'),src[:-delay,::-1],axis=0)*g
 src*=np.interp(frames,[0,.2,234,240],[0,1,1,0])[:,None]
 src=np.tanh(src*1.53)*.666
 write(sys.argv[1],rate,np.int16(src*32767))
