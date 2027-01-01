import json,sys,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageStat
p=Path(sys.argv[1])
m=json.loads((p/'plan.json').read_text())
frames=m['n']
errors=[]
checks=[]
for i in range(frames):
 f=p/f'{i:05}.jpg'
 with Image.open(f) as im:
  im.load()
  if im.width!=m['width'] or im.height*9!=im.width*16:errors.append(f'size {i}')
  small=im.convert('L').resize((32,48))
  if ImageStat.Stat(small).stddev[0]<3:errors.append(f'blank {i}')
  checks.append(hashlib.sha256(small.tobytes()).hexdigest())
 if i>=11 and len(set(checks[-12:]))==1:errors.append(f'frozen {i}')
trace={}
for file in sorted(p.glob('trace-*.json')):
 for row in json.loads(file.read_text()):trace[row['f']]=row
from editor import assess
warnings=[]
if set(trace)!=set(range(frames)):errors.append('P0 incomplete telemetry')
else:
 def inside(v):return all(isinstance(x,(int,float)) and abs(x)<=1 for x in v)
 extra,advice=assess(m["shots"],trace);errors.extend(extra);warnings.extend(advice)
 cameras=[]
 for q in m['shots']:
  h=q['hit'];rows=[trace[i] for i in range(q['at'],q['end'])]
  hit=trace[h];cameras.append(hit['cam'])
  if not any(r['focus'] for r in rows):errors.append(f'P1 focus outside camera at {h}')
  if q['ok'] and (not inside(hit['tip']) or abs(hit['gap'])>.08):errors.append(f'P1 contact at {h}')
  if sum(not inside(r['a']) and not inside(r['b']) for r in rows)>len(rows)*.35:errors.append(f'P1 lost subjects at {h}')
  if sum(r['side']<0 for r in rows)>len(rows)*.25:warnings.append(f'P2 screen direction at {h}')
  if not inside(hit['a']) or not inside(hit['b']):warnings.append(f'P2 inspect face at {h}')
  if q['at']>0 and any(abs(trace[q['at']-1]['cam'][i]-rows[0]['cam'][i])>6 for i in range(3)):warnings.append(f'P2 inspect cut {q["at"]}')
 if len(cameras)>=4 and max(max(a)-min(a) for a in zip(*cameras))<.04:errors.append('P1 camera static across fight')
 for loc in m.get('locations',[]):
  shown=set()
  for q in m['shots']:
   if q['location']==loc['id']:
    for i in range(q['at'],q['end']):shown.update(trace[i]['visible'])
  if set(loc['landmarks'])-shown:errors.append('P1 missing landmarks '+loc['id'])
for a,b,line in m.get('subs',[]):
 if len(line)*24/(b-a)>21:warnings.append(f'P2 caption speed {a}')
for name in m.get('requiredAudio',[]):
 if not (p/(name+'.wav')).is_file():errors.append('P1 missing audio '+name)

for k in range(0,len(m['shots']),6):
 group=m['shots'][k:k+6]
 sheet=Image.new('RGB',(4*180,len(group)*344))
 draw=ImageDraw.Draw(sheet)
 for a,q in enumerate(group):
  for j,i in enumerate([q['at'],q['hit'],min(q['hit']+3,q['end']-1),q['end']-1]):
   with Image.open(p/f'{i:05}.jpg') as im:sheet.paste(im.resize((180,320)),(180*j,a*344))
   draw.text((180*j+4,a*344+323),f"{i} {q['angle']} {q['outcome']}")
 sheet.save(p/f'board-{k//6:02}.jpg',quality=92)
evidence=hashlib.sha256(''.join(checks).encode()).hexdigest()
report=dict(warnings=warnings,evidence=evidence,key=m['key'],errors=m['errors']+errors,frameCount=frames,contactFrames=[q['hit'] for q in m['shots']],observations=[dict(frame=q['hit'],location=q['location'],focus=q['focus'],setEvidence='',note='') for q in m['shots']],fixes=[],approved=False)
(p/'inspection.json').write_text(json.dumps(report,indent=2))
print('QC',errors[:5],warnings[:5])
