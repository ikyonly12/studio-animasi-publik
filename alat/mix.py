from bus import *
cues=json.loads(subprocess.check_output(['node','alat/cues.mjs']))
F={e['n']:e['f'] for e in cues}
t=time(10)
for p in [-.71,.71]:
 add('wind',0,(noise(t,68,410)*.012+noise(t,500,2100)*.003)*(.76+.23*np.sin(3*t+p)),p)
fx(0,1,.43,.21,.38,1.2);ring(2,.035,.3,430)
sweep(8,10,.039,(.42,-.25));ring(16,.068,.24,534)
sweep(18,6,.061,(-.36,-.7));sweep(22,8,.22,(.51,-.22))
for f,g,p in [(F['slam'],.86,-.22),(F['breach'],1.04,-.39),(F['landing'],1.1,.32)]:
 fx(0,f,g,p,0,.43,.8);thump(f,.92*g,p,51);fx(2,f+1.45,.64*g,p,1.02,1.63,.78);bits(f+1,1.2,p);ring(f,.116,p,168)
for f,p in [(71,-.31),(83,-.35),(120,.36),(112,-.52),(178,-.32),(194,.25)]:
 thump(f,.16,p,96);crack(f+.51,.13,.06,p)
sweep(42,9,.12,(-.75,.14))
for f,g,p in [(55,.39,.13),(65,.62,.23)]:
 sweep(f-(2 if f==55 else 4),2 if f==55 else 4,g*.17,(-.48,p));fx(3,f,g,p,0,.26,1.43 if f==55 else .88);thump(f,g,p,109 if f==55 else 77)
sweep(71,7,.23,(.55,-.41));sweep(77,6,.105,(-.41,.26));ring(80,.091,.25,420)
sweep(87,6,.20,(.61,-.24))
sweep(95,5,.095,(-.36,.48))
sweep(102,3,.22,(.55,-.25))
ring(93,.12,-.09,655);thump(105,.57,-.22,64)
sweep(120,7,.156,(.25,.75));sweep(126,7,.17,(.77,-.2))
sweep(130,7,.28,(.72,-.55))
for f,g in [(93,.68),(105,.86)]:
 thump(f,g,-.08);fx(0,f,g*.65,.01,0,.35);ring(f,.24,-.08,398);ring(f+1,.084,-.16,921);crack(f+.4,.46,.18,-.11)
for f in [97,110,122,134,143]:
 t=time(.21)
 add('power',f,noise(t,2000,7100)*np.exp(-24*t)*.066,-.25)
 ring(f,.047,-.22,1220)
t=time(2.01);u=t/2.01
add('power',105,(noise(t,65,690)*.52+noise(t,2300,6800)*.14+np.sin(6.283*(59*t+27*t*t+11*t**3)))*(.034+.12*u)*(.75+.25*np.sin(37*t+25*t*t)),(-.16,-.4))
for f in [116,123.5,140]:crack(f,.36,.095,-.31)
sweep(143,9,.18,(-.84,.34));fx(1,152.6,.77,.18,0,.65);thump(155,1.1,.16,50);crack(155,.73,.24,.07)
fx(2,158,.63,.1,1.02,1.61,.94);ring(159,.14,.15,225)
sweep(159,11,.21,(-.22,.79));sweep(166,8,.121,(.23,.82))
for f in [164,177]:sweep(f,5,.066,(.42,.03))
drop=F['drop']
fx(0,drop,.87,-.29,0,.433,.71);ring(drop,.22,-.29,153);ring(drop+4,.069,-.26,230)
thump(drop,.75,-.25,58)
for f in [30,137]:
 thump(f+.3,.61,-.2,44);ring(f+1,.16,-.21,118)
for f in [12,44,78,117]:
 sweep(f,6,.13,(.14,.39));ring(f+1,.084,.14,205)
t=time(.29)
add('move',43,noise(t,260,2650)*np.sin(np.pi*t/.29)**2*.15,(-.61,.2))
for f,p in [(130,-.24),(134,-.69)]:
 t=time(.176);u=t/.176
 add('power',f,(noise(t,1350,6800)*.38+np.sin(6.283*(840*t+1700*t*t))*.68)*np.sin(np.pi*u)**2,p,.2)
sweep(131,4,.17,(-.21,-.83))
fx(0,drop+5,.35,-.29,.43,1.3,.83)
for start,end,p0,p1 in json.loads(subprocess.check_output(['node','alat/tapak.mjs'])):
 sweep(start-2,3,.051,(p0,p1))
 crack(start-.35,.099,.057,p0)
 thump(end,.11 if end==155 else .24,p1,91)
 t=time(.164)
 add('move',end+.26,noise(t,550,3800)*np.exp(-t*23)*.084,p1)
# Floor transfer, sole drag and structure-borne reverberation.
for e in cues:
 f=e['f'];a=e['force']/9;p=np.clip(e['x']/9,-.72,.72)
 t=time(.49)
 add('debris',f+.8,(noise(t,100,290)*.57+noise(t,400,1050)*.18)*np.exp(-9*t),p,.36*a*a)
 if e['n'] in ('cross','jab','echo','block','landing'):
  t=time(.32)
  add('move',f+1.3,noise(t,370,2500)*np.sin(np.pi*t/.32)**2*(.6+.4*np.cos(t*166)),p,.22*a)
 if a>.6:
  ring(f+2.5,.085*a,p,188)
  thump(f+1.2,.43*a,p,86)
ring(176,.25,.59,247)
ring(179,.155,.62,128)
crack(177,.23,.23,.51)
t=time(2.5)
add('debris',176,(noise(t,2300,8400)*.7+noise(t,590,1800)*.49)*(.28+.72*np.exp(-3*t)),.47,.072)
t=time(.52)
add('debris',drop,noise(t,520,6900)*np.exp(-8*t),-.19,.155)
motion=np.asarray(json.loads(subprocess.check_output(['node','alat/angin.mjs'])))
t=time(10)
for i,(low,high,gain) in enumerate([(140,1590,.085),(290,2900,.077),(820,5100,.037),(690,4200,.038)]):
 samples=np.arange(N)/2000
 envelope=np.interp(samples,np.arange(240)-.68,motion[:,i,0])
 pan=np.interp(samples,np.arange(240),motion[:,i,1])
 stems['move']+=(noise(t,low,high)*gain*envelope)[:,None]*np.sqrt(np.column_stack([1-pan,1+pan])*.5)
# Suppress movement and background just before the release. 48 kHz / 24 fps.
frames=np.arange(N)/2000
for bus in ['wind','power','move']:
 stems[bus]*=np.interp(frames,[0,150,152,154.95,155,239],[1,1,.018,.018,1,1])[:,None]
master()
