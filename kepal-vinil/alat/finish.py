import sys,json,subprocess as sp,os
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
p=Path(sys.argv[1]);d=json.loads((p/'plan.json').read_text());n=d['n'];w=d['width']
audio=np.zeros((2000*n,2));rng=np.random.default_rng(9)
for h in d['hits']:
 if (p/'sfx.wav').is_file():break
 q=d.get('shots',[{}]*len(d['hits']))[d['hits'].index(h)]
 weight=q.get('weight',.6)
 a=max(0,h['f']*2000-5700)
 t=np.arange(min(5700,len(audio)-a))/48000
 whoosh=np.convolve(rng.normal(size=len(t)),np.ones(10)/10,mode='same')*np.sin(np.pi*t/.119)**2
 audio[a:a+len(t)]+=whoosh[:,None]*(.14+.1*weight)
 if not h['ok']:continue
 a=h['f']*2000;t=np.arange(min(len(audio)-a,12500))/48000
 freq=173 if h['held'] else 115-43*weight
 y=(np.sin(6.283*t*(freq+130*np.exp(-65*t)))*np.exp(-22*t)+rng.normal(size=len(t))*.41*np.exp(-45*t))
 audio[a:a+len(t)]+=y[:,None]*(.19+.19*weight)
for name,gain in [('sfx',.76),('muse',.77),('bed',.18)]:
 f=p/(name+'.wav')
 if not f.exists():continue
 if name=='bed':
  rights=json.loads((p/'bed-license.json').read_text())
  if not all(rights.get(x) for x in ('author','source','license')) or rights.get('authorized') is not True:raise ValueError('music rights')
 v=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(f),'-ar','48000','-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)
 if len(v)>len(audio) and name in ('muse','sfx'):raise ValueError('voice exceeds timeline')
 audio[:len(v)]+=gain*v[:len(audio)]
write(p/'mix.wav',48000,np.int16(np.tanh(audio)*27000))
vf='format=yuv420p'
if (p/'captions.srt').stat().st_size:vf="subtitles=captions.srt:force_style='FontName=DejaVu Sans,FontSize=10,Bold=1,Outline=1,Shadow=0,MarginV=39,MarginL=18,MarginR=24,Alignment=2',"+vf
sp.run(['ffmpeg','-v','error','-y','-framerate','24','-i','%05d.jpg','-i','mix.wav','-vf',vf,'-frames:v',str(n),'-c:v','libx264','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart','episode.mp4'],cwd=p,check=True)
v=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(p/'episode.mp4')]))['streams']
assert v[0]['width']==w and v[0]['height']==w*16//9 and int(v[0]['nb_frames'])==n and abs(float(v[1]['duration'])-n/24)<.05
