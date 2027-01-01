"""Durable bounded controller. No automatic retry or publication."""
import os,sys,json,time,subprocess as sp,signal,hashlib,shutil,re
from pathlib import Path as P
def save(p,x):
 tmp=p.with_suffix('.tmp')
 tmp.write_text(json.dumps(x,indent=2,ensure_ascii=False))
 tmp.replace(p)
def fingerprint(files):
 h=hashlib.sha256()
 for f in sorted(files):
  if f.is_file():h.update(str(f).encode()+b'\0'+f.read_bytes())
 return h.hexdigest()
def rank(doc):
 return (len(doc.get('errors',[])),len(doc.get('warnings',[])))
def main():
 args=sys.argv[1:]
 if len(args)<2:sys.exit('node alat/serial.mjs episodes/ID/story.json NAME [draft|preview|master] [plan|board|status]')
 src,name=args[:2];mode=args[2] if len(args)>2 else 'preview';task=args[3] if len(args)>3 else 'local'
 if not re.fullmatch('[A-Za-z0-9_-]+',name) or mode not in ('draft','preview','master'):sys.exit('Invalid output')
 if task not in ('local','plan','board','join','status') and not re.fullmatch('[0-9]|[1-3][0-9]',task):sys.exit('Unknown task')
 if (task.isdigit() or task=='join') and os.getenv('GITHUB_ACTIONS')!='true':sys.exit('Shard jobs only in CI')
 root=P(src).resolve().parent
 if root.parent!=P('episodes').resolve() or P(src).name!='story.json':sys.exit('Use episodes/ID/story.json')
 base=P('production')/root.name
 if task.isdigit():base=base/('shard-'+task)
 base.mkdir(parents=True,exist_ok=True)
 state=base/'STATE.json'
 d=json.loads(state.read_text()) if state.exists() else dict(status='NEW',spent=0,attempts={},runs=[],best={},publish=False)
 if task=='status':print(json.dumps(d,indent=2));return
 lock=base/'active.pid'
 if lock.exists():
  try:os.kill(int(lock.read_text()),0)
  except ProcessLookupError:lock.unlink()
  else:sys.exit('Existing attempt active. No retry.')
 try:
  with lock.open('x') as l:l.write(str(os.getpid()))
 except FileExistsError:sys.exit('Busy')
 try:
  def checkpoint(status,msg):
   d.update(status=status,next=msg)
   save(state,d);(base/'NEXT_ACTION.md').write_text(msg+'\n')
   save(base/'BUDGET.json',dict(seconds=d['spent'],maxSeconds=3600,invocations=len(d['runs']),limit=18,attempts=d['attempts']))
   save(base/'ERRORS.json',[x for x in d['runs'] if x.get('error')])
   print(status,msg,flush=True)
  if d['status']=='IN_PROGRESS':
   run=d['runs'][-1];run['error']='interrupted'
   d['spent']+=min(run['timeout'],max(0,time.time()-run['start']))
  if task in ('local','board') and d.get('output',name)!=name:
   sys.exit('Resume with the original output name '+d['output'])
  if task in ('local','board') and not d.get('output') and d['best']:d['output']=name
  key=fingerprint([P(src),root/'set.js',*root.glob('audio/*'),*P('mesin').glob('*.js'),*P('alat').glob('*.py'),*P('alat').glob('*.mjs'),P('index.html')])
  token=mode+'-'+task
  rid=token+'-'+key
  if mode=='master':rid+=fingerprint([P(src+'.review.json'),P(src+'.inspection.json')])
  out=P('output')/name/mode
  if task=='board':rid+='-'+name
  if task in ('local','board') and (out/'owner.txt').exists() and (out/'owner.txt').read_text()!=root.name:sys.exit('Output belongs to another episode')
  already=next((x for x in d['runs'] if x['id']==rid and x.get('done')),None)
  if already and task=='local' and all((P(already['path'])/f).is_file() for f in ('episode.mp4','inspection.json','plan.json')):
   if mode!='master':shutil.copy2(P(already['path'])/'inspection.json',P(src+'.inspection.json'))
   checkpoint('REVIEW_REQUIRED' if already.get('error') else 'DRAFT_COMPLETE','Review cached archive only: '+already['path'])
   print('Cached. Do not repeat.',already['path'])
   if mode=='master' and already.get('error'):sys.exit(2)
   return
  remaining=int(3600-d['spent'])
  if task=='local' and mode!='master':
   prev=[x for x in d['runs'] if x['task']==token and x.get('issues')]
   if len(prev)>=3 and all(x['issues'][0] for x in prev[-3:]):
    checkpoint('REVIEW_REQUIRED','Three takes with critical issues. Keep the best take and report the blocker.');sys.exit(2)
   if len(prev)>=2 and prev[-1]['issues'][0]==0 and prev[-2]['issues'][0]==0 and prev[-1]['issues'][1]>=prev[-2]['issues'][1] and prev[-1]['issues'][1]>0:
    checkpoint('REVIEW_REQUIRED','Minor issues did not improve. Keep best and inspect. Do not repeat this mode.');sys.exit(2)
  if remaining<=0 or len(d['runs'])>=18 or d['attempts'].get(rid,0)>=2 or sum(x['task']==token for x in d['runs'])>=7:
   checkpoint('REVIEW_REQUIRED' if d['best'] else 'BLOCKED','Limit reached. Stop. Keep best draft and report unresolved issues.');sys.exit(2)
  if task=='local' and mode!='master' and sum(x['task'] in ['draft-local','preview-local'] for x in d['runs'])>=7:
   checkpoint('REVIEW_REQUIRED','Six revision slots used. Stop.');sys.exit(2)
  if len(d['runs'])>=3 and all(x.get('fingerprint') and x.get('fingerprint')==d['runs'][-1].get('fingerprint') and x['task']==token for x in d['runs'][-3:]):
   checkpoint('REVIEW_REQUIRED' if d['best'] else 'BLOCKED','Same failure three times. Stop this stage, report best take.');sys.exit(2)
  if len(d['runs'])>=2 and all(x.get('error') and x.get('fingerprint')==d['runs'][-1].get('fingerprint') and x['task']==token for x in d['runs'][-2:]) and d['runs'][-1]['id']==rid:
   checkpoint('BLOCKED','Repeated failure. Stop.');sys.exit(2)
  out.mkdir(parents=True,exist_ok=True)
  if (out/'owner.txt').exists() and (out/'owner.txt').read_text()!=root.name:sys.exit('Choose new output name')
  (out/'owner.txt').write_text(root.name)
  timeout=min(remaining,{'plan':30,'board':240}.get(task,1500 if mode=='master' else 900))
  run=dict(id=rid,task=token,start=time.time(),timeout=timeout,path=str(out))
  d['runs'].append(run);d['attempts'][rid]=d['attempts'].get(rid,0)+1
  checkpoint('IN_PROGRESS','Inspect latest log before resuming.')
  log=base/('run-%02d.log'%len(d['runs']))
  with log.open('w') as f:
   proc=sp.Popen(['node','alat/render.mjs',*args],stdout=f,stderr=f,start_new_session=True,env=dict(os.environ,VINIL_SESSION=root.name))
   try:code=proc.wait(timeout=timeout)
   except (sp.TimeoutExpired,KeyboardInterrupt):
    if os.name=='posix':os.killpg(proc.pid,signal.SIGKILL)
    else:sp.run(['taskkill','/T','/F','/PID',str(proc.pid)])
    proc.wait();code=124
  d['spent']+=time.time()-run['start']
  text=log.read_text(errors='replace');print(text[-1100:])
  if code:
   detail=next((x for x in text.splitlines() if x.startswith(('Error:', 'TypeError:', 'ValueError:'))),text[-300:] or 'timeout')
   run.update(error=detail,fingerprint=hashlib.sha256(detail.encode()).hexdigest()[:16])
   repeats=sum(x.get('fingerprint')==run['fingerprint'] for x in d['runs'])
   checkpoint('REVIEW_REQUIRED' if d['best'] else 'BLOCKED',('Stop repeating this error. ' if repeats>=2 else 'Diagnose once before changing input. ')+str(log));sys.exit(2)
  run['done']=True
  if task not in ('local','join'):
   checkpoint('CHECKPOINT','Inspect '+str(log)+' then proceed once.');return
  inspection=json.loads((out/'inspection.json').read_text())
  score=rank(inspection);run['issues']=score
  if mode!='master':
   shutil.copy2(out/'inspection.json',P(src+'.inspection.json'))
  if inspection['errors']:
   run['error']=str(inspection['errors'][:3])
   run['fingerprint']=hashlib.sha256(run['error'].encode()).hexdigest()[:16]
  archive=base/('take-%02d'%len(d['runs']));archive.mkdir(exist_ok=True)
  for x in ('episode.mp4','inspection.json','plan.json','QC.json','captions.srt'):
   shutil.copy2(out/x,archive/x)
  if (root/'audio').is_dir():shutil.copytree(root/'audio',archive/'audio',dirs_exist_ok=True)
  for x in [P(src),root/'set.js',*out.glob('board-*.jpg')]:shutil.copy2(x,archive/x.name)
  d['output']=name
  run['path']=str(archive)
  old=d['best'].get(mode)
  if not old or score<tuple(old['issues']):
   d['best'][mode]=dict(path=str(archive),issues=score)
   shutil.copy2(archive/'episode.mp4',base/('best-'+mode+'.mp4'))
  save(base/'BEST_VERSION.json',d['best'])
  checkpoint('REVIEW_REQUIRED' if score[0] else 'DRAFT_COMPLETE','Stop automatic work. Inspect '+str(archive)+' and compare with BEST_VERSION.json. No auto-publish.')
  if score[0] and mode=='master':sys.exit(2)
 finally:lock.unlink(missing_ok=True)
if __name__=='__main__':main()
