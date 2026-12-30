from bus import *
from foley import voice,spatial,cloth
info=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {plan} from './mesin/gerbang.js';console.log(JSON.stringify(plan))"]))
t=time(10)
for side in [-.65,.65]:
 add('wind',0,(noise(t,95,420)*.024+noise(t,1800,4700)*.006)*(.73+.22*np.sin(t*3+side)),side)
for f in [3,13,31,47,56,75,95,113,139,157,177,194,224,231]:
 cloth(f,.23 if f%2 else -.26)
 thump(f,.135,.21,109)
for e in info['events']:
 f=e['hit'];m=e['m'];p=.46 if e['side'] else -.44
 g=min(1,.24+.149*m['energy'])
 sweep(f-5,5,.21*g,(p,-p*.55))
 if e['response'] in ('guard','bind','disarm'):
  thump(f,.74*g,p*.23,95-34*g)
  fx(3,f,.47*g,p*.25,0,.32,m['pitch'])
  ring(f,.34*g,p*.16,694 if e['side'] else 986)
  ring(f+.5,.115*g,-p*.13,1481)
  crack(f,.13,.18*g,p*.31)
 elif e['key']=='crush':
  thump(f,1.46,-.18,51);bits(f,1.64,-.22);fx(1,f,.77,-.3,0,.61,.8);crack(f,.51,.63,-.14)
 elif e['key']=='sweep':
  spatial('move',f-5,noise(time(.49),95,1960)*np.sin(time(.49)*np.pi/.49)**2,7,1,(.76,-.69),.23)
for e in info['casts']:
 p=.43 if e['side'] else -.44
 if e['key']=='passive':continue
 t=time((e['hit']-e['frame']+5)/24);u=t/t[-1]
 src=noise(t,120,1540) if e['side'] else noise(t,1440,7400)
 v=src*(.58+.42*np.cos(t*e['tone']))+.52*np.sin(6.283*e['tone']*t*(.48+u*.23))
 add('power',e['frame'],v*np.sin(np.pi*u)**2,p,.142)
 if not e['side']:crack(e['hit'],.24,.28,p)
for f,p,h in [(20,.31,123),(41,-.29,189),(82,.42,111),(102,-.4,186),(122,.4,108),(168,-.38,190),(197,.48,99),(215,-.45,193)]:voice('effort',f,p,h)
voice('breath',141,-.36,144)
sweep(219,14,.21,(0,.8));ring(238,.29,.74,452);thump(238,.36,.74,98)
for bus in ['move','wind','power']:
 stems[bus]*=np.interp(np.arange(N)/2000,[0,198,200,201.98,202],[1,1,.06,.06,1])[:,None]
master()
