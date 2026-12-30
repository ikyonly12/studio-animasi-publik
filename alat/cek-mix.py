import numpy as np
from scipy.io.wavfile import read
from pathlib import Path
import tempfile,shutil,sys,subprocess,json
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)
 (p/'audio').mkdir()
 shutil.copy(root/'audio/elevenlabs.json',p/'audio')
 script='from bus import *;master()'
 def run():
  subprocess.run([sys.executable,'-c',script,'out.wav'],cwd=p,env={**__import__('os').environ,'PYTHONPATH':str(root/'alat')},check=True)
  return read(p/'out.wav')[1].astype(float)
 from scipy.io.wavfile import write
 for name,f in [('muse',42),('bed',113)]:
  x=np.zeros((480000,2),np.int16);x[f*2000:f*2000+100]=18000
  write(p/'audio'/(name+'.wav'),48000,x)
 (p/'audio/bed-license.json').write_text(json.dumps(dict(author='test',license='own',source='generated calibration impulse',authorized=True)))
 x=run()
 for f in (42,113):
  assert abs(x[f*2000]).max()>3000 and abs(x[f*2000-1]).max()==0
 print('Two reference pulses aligned to samples',42*2000,113*2000)
