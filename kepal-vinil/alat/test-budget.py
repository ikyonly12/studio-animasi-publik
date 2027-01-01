import json,tempfile,shutil,subprocess
from pathlib import Path
with tempfile.TemporaryDirectory() as t:
 p=Path(t);(p/'alat').mkdir();(p/'episodes/test').mkdir(parents=True)
 for name in ('serial.mjs','produce.py'):shutil.copy('alat/'+name,p/'alat')
 (p/'episodes/test/story.json').write_text('{}')
 (p/'alat/render.mjs').write_text("throw Error('forced test')")
 def run(name):
  return subprocess.run(['node','alat/serial.mjs','episodes/test/story.json',name,'draft'],cwd=p,capture_output=True,text=True)
 for i in range(3):assert run(str(i)).returncode!=0
 state=p/'production/test/STATE.json'
 d=json.loads(state.read_text())
 assert len(d['runs'])==2 and d['status']=='BLOCKED'
 d['spent']=3601;state.write_text(json.dumps(d))
 (p/'episodes/test/story.json').write_text('{"change":1}')
 assert run('new').returncode!=0 and len(json.loads(state.read_text())['runs'])==2
 print('Retry and time limits passed')
