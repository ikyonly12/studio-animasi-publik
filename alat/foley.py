import numpy as np
from bus import add,noise,time,rate,decode,Path
from scipy.signal import iirpeak,lfilter
def spatial(bus,f,x,dist0,dist1,pan,level):
 t=np.arange(len(x))/rate
 path=np.linspace(dist0,dist1,len(x))
 audible=t+(path-path[0])/343
 if len(x)<2 or np.min(np.diff(audible))<=0:raise ValueError('invalid trajectory')
 y=np.interp(t,audible,x,right=0)/(1+.15*path)
 add(bus,f,y,pan,level)
def cloth(f,pan,duration=.16):
 t=time(duration)
 y=(noise(t,650,3000)*.58+noise(t,3000,8200)*.24)*np.sin(t*np.pi/duration)**2
 spatial('move',f,y,5,4,pan,.059)
def voice(kind,f,pan,pitch,seed=0):
 path=Path('audio/'+kind+'.wav')
 if path.exists():
  add('vo',f,decode(path),pan,.48)
  return
 # Temporary nonverbal formant source. No speaker identity or speech.
 duration={'breath':.36,'effort':.149,'pain':.263}[kind]
 t=time(duration);v=t/duration
 pulse=np.sin(np.pi*v)**.67
 fr=pitch*(1+.32*np.sin(np.pi*v)-.41*v+.025*np.sin(t*160))
 phase=np.cumsum(fr)/rate
 air=noise(t,130,4100)
 source=air if kind=='breath' else np.tanh(3*np.sin(phase*6.283))+.36*air
 y=np.zeros_like(source)
 for c,b,g in [(552,4,1),(1270,7,.56),(2570,9,.23)]:
  y+=g*lfilter(*iirpeak(c*(1.17 if kind=='pain' else 1),b,fs=rate),source)
 add('vo',f,y*pulse/(np.max(np.abs(y))+.00001),pan,.085 if kind=='breath' else .21)
def foley():
 for f in [17,25,33,44,52,56,67,78,88,104,115,129,141,166,180,197,221]:cloth(f,-.25 if f%2 else .26)
 for k,f,p,h in [('breath',12,-.4,138),('effort',27,-.3,184),('effort',56,.4,128),('pain',62,-.45,193),('breath',74,-.42,163),('effort',141,.4,128),('pain',149,-.44,175),('breath',170,-.36,131),('effort',203,.19,138)]:voice(k,f,p,h)
 for f in [19,116,187]:
  t=time(.46)
  x=noise(t,120,1650)*np.sin(t*np.pi/.46)**2
  spatial('move',f,x,9,1,(.66,-.7),.13)
