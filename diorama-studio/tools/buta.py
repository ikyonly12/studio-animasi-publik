"""python tools/buta.py phonon.wav eleven.wav folder-baru"""
from pathlib import Path
import subprocess as sp,sys,secrets,json,re
x,y,d=sys.argv[1:]
dest=Path(d)
dest.mkdir(parents=True)
labels=[('Phonon',x),('ElevenLabs',y)]
secrets.SystemRandom().shuffle(labels)
key={}
for tag,(name,f) in zip('AB',labels):
 p=dest/(tag+'.wav')
 sp.run(['ffmpeg','-v','error','-xerror','-i',f,'-map_metadata','-1','-af','loudnorm=I=-16:TP=-1.5:LRA=7','-ac','1','-ar','48000',p],check=True)
 msg=sp.run(['ffmpeg','-hide_banner','-i',p,'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
 report=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',msg).group())
 if abs(float(report['input_i'])+16)>1:sys.exit('Level tidak sebanding atau hening. Ulangi dengan rekaman lebih panjang.')
 key[tag]=dict(provider=name,LUFS=report['input_i'],peak=report['input_tp'])
(dest/'kunci.json').write_text(json.dumps(key,indent=2))
(dest/'nilai.csv').write_text('sample,pronunciation,acting,pacing,consistency,listening_comfort,notes\nA,,,,,,\nB,,,,,,\n')
print('Bagikan A.wav, B.wav dan nilai.csv saja. Buka kunci setelah penilaian.')
