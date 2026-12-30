import sys,json,subprocess as sp,os
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
p=Path(sys.argv[1]);d=json.loads((p/'plan.json').read_text());n=d['n'];w=d['width']
audio=np.zeros((2000*n,2));rng=np.random.default_rng(9)
for h in d['hits']:
 if not h['ok']:continue
 a=h['f']*2000;t=np.arange(min(len(audio)-a,12500))/48000
 freq=173 if h['held'] else 74
 y=(np.sin(6.283*t*(freq+130*np.exp(-65*t)))*np.exp(-22*t)+rng.normal(size=len(t))*.41*np.exp(-45*t))
 audio[a:a+len(t)]+=y[:,None]*.34
for name,gain in [('muse',.77),('bed',.18)]:
 f=p/(name+'.wav')
 if not f.exists():continue
 if name=='bed':
  rights=json.loads((p/'bed-license.json').read_text())
  if not all(rights.get(x) for x in ('author','source','license')) or rights.get('authorized') is not True:raise ValueError('music rights')
 v=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(f),'-ar','48000','-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)
 if len(v)>len(audio) and name=='muse':raise ValueError('voice exceeds timeline')
 audio[:len(v)]+=gain*v[:len(audio)]
write(p/'mix.wav',48000,np.int16(np.tanh(audio)*27000))
vf='format=yuv420p'
s=w/540
if (p/'captions.srt').stat().st_size:vf=f"subtitles=captions.srt:force_style='FontName=DejaVu Sans,FontSize={10*s:g},Bold=1,Outline={max(1,round(s))},Shadow=0,MarginV={round(54*s)},MarginL={round(18*s)},MarginR={round(24*s)},Alignment=2',"+vf
sp.run(['ffmpeg','-v','error','-y','-framerate','24','-i','%05d.jpg','-i','mix.wav','-vf',vf,'-frames:v',str(n),'-c:v','libx264','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart','episode.mp4'],cwd=p,check=True)
v=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(p/'episode.mp4')]))['streams']
assert v[0]['width']==w and v[0]['height']==w*16//9 and int(v[0]['nb_frames'])==n and abs(float(v[1]['duration'])-n/24)<.05
