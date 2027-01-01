"""Evaluate measured behaviour separately from the authored shot labels."""
import math
def assess(shots,trace):
 errors=[];notes=[];worlds={};angles=set()
 for q in shots:
  h=q['hit'];r=trace[h];rows=[trace[i] for i in range(q['at'],q['end'])]
  worlds.setdefault(q['location'],[]).extend(rows)
  a,b=r['a'],r['b'];angles.add((round(abs(a[0]-b[0])*4),round(r['cam'][1]*.7)))
  gazes=[v for t in rows if t['f']<h and not t.get('hidden') for v in t.get('gaze',[])]
  if gazes and sum(v>25 for v in gazes)>len(gazes)*.4:notes.append(f'Check gaze before frame {h}')
  follow=rows[h-q['at']+1:h-q['at']+10]
  if follow and r.get('root'):
   move=max(math.dist(t['root'],r['root']) for t in follow)
   if q['held'] and move>1.25:notes.append(f'Check launch after block {h}')
   if q['ok'] and not q['held'] and q['weight']>=1 and move<.06 and all(abs(t['roll']-r['roll'])<.08 for t in follow):notes.append(f'Weak physical follow-through {h}')
  if q['ok'] and not q['held'] and q['weight']>=1 and not any(t.get('response') for t in [r,*follow]):notes.append(f'Check environmental reaction {h}')
  if any(t.get('axis',1)<-.05 for t in rows):notes.append(f'Check line of action near {h}')
 for loc,rows in worlds.items():
  if max(t.get('meshes',0) for t in rows)<=2 and max(t.get('layers',0) for t in rows)<=2:
   errors.append('P1 sparse set '+loc+' — inspect geometry and add real spatial detail')
  elif max(t.get('layers',0) for t in rows)<3:notes.append('Check spatial depth '+loc)
 if len(shots)>=5 and len(angles)<2:notes.append('Similar framing despite shot labels')
 return errors,notes
