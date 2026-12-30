from bus import *
from foley import cloth,voice,spatial
info=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{impacts,breaks,cast}from'./mesin/rush.js';import{actors}from'./mesin/combat.js';console.log(JSON.stringify([...impacts.map(e=>({...e,mass:actors[cast[e.side]].mass})),...breaks]))"]))
t=time(10)
add('wind',0,noise(t,75,430)*(.024+.012*np.sin(4*t))+noise(t,1100,4300)*.006,-.2)
for f in [0,3,6,9,13,18,22,29,39,44,55,71,86,92,98,113,125,130,145,153,160,171,177,188,200,207,214,217,229]:
 cloth(f,.29 if f%2 else -.28)
 if f in [3,6,9,18,29,39,145,153,214]:thump(f,.19,.14,112)
for e in info:
 f=e['f'];kind=e.get('type');p=-.32 if f in [47,101,111,127,141] else .23
 if kind:
  glass=kind=='glass';car=kind=='car'
  thump(f,.54 if glass else 1.06,p,91 if glass else 54)
  bits(f,1.76,p)
  fx(3 if glass else 1,f,.46 if glass else .65,p,0,.44,1.65 if glass else .73)
  if car:ring(f,.29,p,389)
  crack(f,.35,.39,p)
 elif e['force']:
  g=e['force']/10;mass=e['mass']**.5
  sweep(f-4,4,.16+.17*g,(-p,p))
  thump(f,(.28+.92*g)*min(1.22,mass),p,(130-78*g)/mass)
  thump(f+.41,.21+.28*g,-p,229-92*g)
  add('vinyl',f,noise(time(.19),340,5750)*np.exp(-time(.19)*39),p,.34+.6*g)
  if g>.6:crack(f,.28,.28,p)
  if e['zone']!='guard':voice('pain',f+2,p,130 if e['side']==0 else 218)
for f,frames,pan in [(1,11,(-.7,.48)),(51,17,(.26,-.68)),(80,10,(-.5,.12)),(90,10,(.6,-.21)),(105,20,(.56,-.8)),(149,25,(.55,-.45)),(211,7,(-.76,.5)),(226,14,(-.4,.32))]:
 t=time(frames/24)
 spatial('move',f,noise(t,63,1340)*np.sin(np.pi*t/t[-1])**2,14,1,pan,.48)
for f,n,side in [(1,13,0),(56,34,1),(87,17,0),(146,28,0),(169,41,1),(209,18,0)]:
 t=time(n/24);u=t/t[-1]
 a=(np.sin(u*np.pi)**.7)*(.6+.31*np.cos(51*u))
 if side:v=(np.sin(6.283*t*(49+24*u))+noise(t,96,640)*.49)*a
 else:v=(noise(t,1500,9600)+np.sin(4000*t)*.21)*a;crack(f,.2,.22,-.33)
 add('power',f,v,.32 if side else -.4,.27)
for f in [10,30,42,97,150,173,218]:voice('effort',f,.24,117 if f==42 else 183)
voice('breath',201,-.31,152)
for bus in ['wind','power','move']:
 stems[bus]*=np.interp(np.arange(N)/2000,[0,43,45,46.97,47,98,100,100.97,101,201,204,211,213,218,220,221.97,222],[1,1,.21,.21,1,1,.03,.03,1,1,.08,.08,1,1,.04,.04,1])[:,None]
master()
