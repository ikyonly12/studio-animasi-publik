import subprocess as sp,time,json,sys,pathlib,tempfile
size=sys.argv[1] if len(sys.argv)>1 else '270x480'
jobs=sys.argv[2] if len(sys.argv)>2 else '2'
root=pathlib.Path(__file__).resolve().parents[1]
(root/'out').mkdir(exist_ok=True)
out=pathlib.Path(tempfile.mkdtemp(prefix='ukur-',dir=root/'out'))
rows=[]
for i,(a,b) in enumerate([(0,2),(5,7),(21,23)]):
 t=time.monotonic()
 sp.run(['node','tools/render.mjs','--scene','raja-emas','--mode','video','--format','portrait','--size',size,'--from',str(a),'--to',str(b),'--jobs',jobs,'--out',out,'--name',str(i)],cwd=root,check=True)
 sec=time.monotonic()-t
 f=out/f'{i}.mp4'
 s=json.loads(sp.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,width,height,duration','-of','json',f]))['streams'][0]
 if int(s['nb_read_frames'])!=60 or abs(float(s['duration'])-2)>.034 or str(s['width'])+'x'+str(s['height'])!=size:sys.exit('Gagal '+str(s))
 rows.append(dict(start=a,seconds=round(sec,2),jobs=jobs,**s))
 (out/'ukur.json').write_text(json.dumps(rows,indent=2))
 print(rows[-1],flush=True)
print(out)
