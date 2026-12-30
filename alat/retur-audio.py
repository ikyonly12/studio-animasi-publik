from bus import *
cues=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {beats} from './mesin/retur.js';console.log(JSON.stringify(beats))"]))
frames=np.arange(N)/2000
t=time(10)
for p in [-.8,.8]:add('wind',0,noise(t,76,670)*.014,p)
t=time(.7)
add('metal',0,(noise(t,570,4400)*.07+noise(t,77,470)*.09)*np.sin(t*4.45)**.6,(.47,-.2))
for i in range(1,16,2):ring(i,.041,.5-i*.05,388+i*23)
for f in [16,21,26,34,44,55,77,82,97,113,130,177,184,220]:
 thump(f,.21,-.33 if f<90 else .26,96)
 sweep(f-2,4,.045,(-.2,.2))
for e in cues:
 f,n,g=e['f'],e['n'],e['power']/10
 p={'wall':-.62,'crater':-.28,'lift':-.22,'charge':.55,'return':.6}.get(n,.14)
 if n in ('jab','cross','counter','kick','lift','wall','crater'):
  thump(f,g*1.42,p,123-78*g)
  fx(3 if g<.7 else 1,f,.36+g*.52,p,0,.21+g*.55,1.6-.81*g)
  if n in ('wall','crater'):
   bits(f,1.55,p);crack(f,.61,.59,p)
   thump(f+1.2,.7,p,42)
   t=time(.77);add('metal',f+1,np.sin(t*21164)*np.exp(-t*5)*.033)
  if n in ('lift','crater'):ring(f,.27,p,314);fx(0,f,.45,p,0,.52,.74)
  if n!='wall':sweep(f-3,3,.13+g*.11,(-p,p))
 if n in ('feint','sweep','launch','dash','rebound'):
  sweep(f-2,8,.22,(.68,-.68) if n in ('sweep','throw','launch') else (-.67,.52))
 if n in ('blink','return'):
  sweep(f-2,4,.19,(-.75,.76));crack(f,.21,.36,p);ring(f,.14,p,928)
 if n=='catch':
  thump(f,.28,.08,156);sweep(f-2,2,.062,(-.38,.08))
 if n=='kick':
  sweep(55,5,.21,(.55,-.38));thump(f,.68,-.31,48);crack(f,.13,.26,-.32)
 if n=='charge':
  t=time(1.82)
  add('power',f,(np.sin(6.28*(48*t+54*t*t))+.26*noise(t,430,2700))*t**1.4,(.4,-.13),.071)
  for i in range(4):sweep(182+i*5,6,.13+i*.036,(.75,-.4))
for k in ['move','wind','power','metal']:
 stems[k]*=np.interp(frames,[0,203,205,207.95,208,240],[1,1,.03,.03,1,1])[:,None]
from foley import foley
foley()
master()
