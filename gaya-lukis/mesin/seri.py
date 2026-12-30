"""python3 seri.py cerita.txt profil.json folder-baru [render|pratinjau]"""
import sys,subprocess as sp,json,hashlib,os,pathlib,tempfile,textwrap,shutil
P=pathlib.Path
script=P(__file__).resolve().with_name('cerita.mjs')
story,profile,out=map(lambda s:P(s).resolve(),sys.argv[1:4])
cfg=json.loads(profile.read_text())
out.mkdir(parents=True,exist_ok=True)
voice=out/'suara'
voice.mkdir(exist_ok=True)
cache=profile.parent/'.cache-tts'
cache.mkdir(exist_ok=True)
def run(*args,**kw):sp.run(args,check=True,**kw)
def node(mode,path,folder):
 run('node',script,mode,story,path,env=dict(os.environ,SUARA=str(folder),TANPA_DIALOG='1'))
def manifest(folder):
 p=out/'timing.json'
 node('manifest',p,folder)
 return json.loads(p.read_text())
with tempfile.TemporaryDirectory() as empty: lines=manifest(empty)['lines']
if not lines: print('Tanpa dialog')
cmd=cfg.get('argv',[])
if cmd and (not isinstance(cmd,list) or not all('{'+k+'}' in str(cmd) for k in ('voice','model','text','out'))):sys.exit('Periksa argv')
requests=[]
for i,u in enumerate(lines,1):
 v=cfg['cast'][u['siapa']]
 if not v.get('voice') or not v.get('model'):sys.exit('Profil kosong')
 data=dict(v,text=u['teks'],style=u.get('cara',''),speaker=u['siapa'])
 key=hashlib.sha256(json.dumps([cmd,data],sort_keys=True).encode()).hexdigest()
 dest=voice/f'{i}.wav'
 requests.append(dict(data,out=str(dest),key=key))
(out/'antrian.json').write_text(json.dumps(requests,ensure_ascii=False,indent=2))
lock=out/'identitas.json'
stamp=json.dumps(requests,sort_keys=True)
if lock.exists() and lock.read_text()!=stamp:sys.exit('Naskah atau suara berubah. Gunakan folder baru agar rekaman tidak tertukar.')
lock.write_text(stamp)
if len(sys.argv)>4 and any(str(x['voice']).startswith('ISI_') for x in requests):sys.exit('Isi ID suara seri terlebih dahulu')
for r in requests:
 dest=P(r['out'])
 f=cache/(r['key']+'.wav')
 if cmd and not f.exists():
  with tempfile.TemporaryDirectory(dir=cache) as tmp:
   p=P(tmp)/'hasil.wav'
   run(*(x.format_map(dict(r,out=str(p))) for x in cmd))
   run('ffmpeg','-v','error','-xerror','-i',p,'-map','0:a:0','-ar','48000','-ac','1',P(tmp)/'mono.wav')
   if (P(tmp)/'mono.wav').stat().st_size<4800:sys.exit('Rekaman terlalu pendek')
   (P(tmp)/'mono.wav').replace(f)
 if cmd:shutil.copyfile(f,dest)
missing=[x['out'] for x in requests if not P(x['out']).is_file()]
if not missing:
 for r in requests:
  peak=sp.check_output(['ffmpeg','-v','error','-xerror','-i',r['out'],'-ac','1','-ar','8000','-f','s16le','-'])
  if len(peak)<800 or max(map(abs,memoryview(peak).cast('h')))<410:sys.exit('Audio kosong '+r['out'])
elif len(sys.argv)>4:sys.exit('Lengkapi antrian.json dahulu')
else:print('SRT sementara. Belum lengkap:',len(missing))
m=manifest(voice)
def tc(t):
 x=round(t*1000)
 return f'{x//3600000:02}:{x//60000%60:02}:{x//1000%60:02},{x%1000:03}'
s=[]
for i,u in enumerate(m['lines']):
 a=u['t']
 b=min(a+u['d'],m['lines'][i+1]['t'] if i+1<len(lines) else m['durasi'])
 if b<=a:sys.exit('Dialog bertumpuk, tinjau manual')
 words=u['teks'].split()
 def balance(words):
  raw=' '.join(words)
  if len(raw)<=24:return [raw]
  choices=[]
  for j in range(1,len(words)):
   a1=' '.join(words[:j])
   if len(a1)>24:break
   b1=' '.join(words[j:])
   if len(b1)<=24:choices.append((abs(len(a1)-len(b1)),[a1,b1]))
  if choices:return min(choices)[1]
  return textwrap.wrap(raw,24)
 rows=balance(words)
 if len(rows)>2:
  options=[]
  for j in range(1,len(words)):
   left,right=balance(words[:j]),balance(words[j:])
   if max(len(left),len(right))<=2:options.append((abs(len(' '.join(left))-len(' '.join(right))),left,right))
  if options:
   _,l,r=min(options)
   rows=l+([''] if len(l)==1 else [])+r
 groups=['\n'.join(rows[j:j+2]).strip() for j in range(0,len(rows),2)]
 n=sum(map(len,groups))
 t=a
 for g in groups:
  z=t+(b-a)*len(g)/n
  if z-t<.7 or len(g)/(z-t)>20:print('Cek kecepatan baca',tc(t),g)
  s.append(f'{len(s)+1}\n{tc(t)} --> {tc(z)}\n{g}\n')
  t=z
(out/'dialog.srt').write_text('\n'.join(s))
if len(sys.argv)>4:
 mode=sys.argv[4]
 if mode not in ('render','pratinjau'):sys.exit('Mode salah')
 clean=out/'bersih.mp4'
 clean.unlink(missing_ok=True)
 node(mode,clean,voice)
 if abs(float(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',clean]))-m['durasi'])>.06:sys.exit('Durasi berbeda')
 if s:run('ffmpeg','-v','error','-y','-i',clean,'-vf',"subtitles=dialog.srt:force_style='FontName=DejaVu Sans,FontSize=10,Outline=1,Shadow=0,MarginV=54,MarginL=12,MarginR=12'",'-crf','17','-c:a','copy','teks.mp4',cwd=out)
