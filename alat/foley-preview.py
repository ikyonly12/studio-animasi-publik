"""Temporary unpitched noise, friction and resonant impact cues. Replace with approved sound design."""
import numpy as np, scipy.signal as s, sys
from scipy.io.wavfile import write
rng=np.random.default_rng(426)
sr=48000
y=np.zeros((96000,2))
def noise(t,lo,hi):
 a=s.sosfilt(s.butter(3,[lo,hi],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
 return a/(np.std(a)+.00001)
def cue(f,d,pan,shape):
 i=int(f*2000);t=np.arange(min(round(sr*d),len(y)-i))/sr
 t1=t/d
 v=shape(t)*np.minimum(1,(1-t1)*17)
 pan=pan(t1) if callable(pan) else pan
 y[i:i+len(t),0]+=v*np.sqrt(.5-.5*pan)
 y[i:i+len(t),1]+=v*np.sqrt(.5+.5*pan)
cue(0,2,0,lambda t:.008*noise(t,125,550)*np.sin(np.pi*t/2)**.35)
for f in [6,13]:
 cue(f,.16,-.36,lambda t:.16*noise(t,1300,7000)*np.exp(-156*t)+.12*np.sin(2*np.pi*1130*t)*np.exp(-39*t))
cue(6,.63,-.36,lambda t:(.024*noise(t,400,3900)+.041*np.sin(6.283*(130*t+270*t*t)))*np.sin(np.pi*t/.63)**.75)
cue(15,.251,lambda t:t-.66,lambda t:(noise(t,120,730)*.124+noise(t,1000,4200)*.042)*np.sin(np.pi*t/.251)**1.9)
if '--miss' not in sys.argv:
 cue(21,.53,.16,lambda t:.78*np.sin(6.283*(54*t+4.3*(1-np.exp(-47*t))))*np.exp(-12*t)+noise(t,65,260)*.31*np.exp(-20*t)+.38*noise(t,1050,8900)*np.exp(-63*t))
 cue(21.65,.26,.28,lambda t:noise(t,330,1040)*.22*np.exp(-26*t))
 cue(23,.49,.34,lambda t:noise(t,500,3400)*.045*np.sin(np.pi*t/.49)**.8*(1+.48*np.sin(220*t)))
 for f in [25,26.3,27.5,30,31.7,35.8]:
  cue(f,.12,.46,lambda t:noise(t,1610,6100)*.061*np.exp(-87*t))
 cue(33,.28,.4,lambda t:.16*noise(t,72,364)*np.exp(-24*t))
y=np.tanh(y*1.42)
y*=.87/np.max(np.abs(y))
write(sys.argv[1],sr,(y*32767).astype('int16'))
