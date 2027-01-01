"""Run a bounded local step. Keep the ledger outside disposable caches."""
import json,sys,time,re,os,subprocess as sp,signal
from pathlib import Path
limits={'rute':30,'direct':180,'pratinjau':900,'siap':240,'animatic':1800}
if len(sys.argv)<3:sys.exit('python tools/produksi.py ID direct|rute|pratinjau|siap|animatic [shot,shot]')
ep,step,*args=sys.argv[1:]
if step not in limits or not re.fullmatch('[a-z0-9][a-z0-9-]*',ep) or (args and (step!='pratinjau' or len(args)!=1)):sys.exit('Argumen salah')
root=Path('episodes')/ep
if not (root/'episode.json').is_file():sys.exit('Episode belum ada')
ledger=root/'produksi-r2.json'
lock=root/'.produksi.lock'
try:lock.mkdir()
except FileExistsError:sys.exit('Proses masih aktif atau terputus. Periksa pemilik lock.')
try:
 (lock/'pid').write_text(str(os.getpid()))
 rows=json.loads(ledger.read_text()) if ledger.exists() else []
 # Anggaran baru yang disetujui pengguna dicatat sebagai baris anggaran di ledger;
 # kegagalan sebelum persetujuan itu tidak lagi menahan langkah berikutnya.
 # Riwayat lama tidak dihapus dan batas 20 panggilan/3600 detik tetap berlaku.
 segar=max([i for i,x in enumerate(rows) if x['step']=='anggaran' and x.get('status')=='disetujui'] or [-1])
 last=[x for x in rows[segar+1:] if x['step']==step][-2:]
 aktif=rows[segar+1:] if segar>=0 else rows
 if len(aktif)>=20 or sum(x.get('seconds',0) for x in aktif)>=3600 or (len(last)==2 and all(x['status']!='ok' for x in last)):sys.exit('STOP. Simpan hasil terakhir dan laporkan penyebab. Perlu keputusan pengguna.')
 def save():
  tmp=ledger.with_suffix('.tmp')
  tmp.write_text(json.dumps(rows,indent=2));tmp.replace(ledger)
 cmd=['node','tools/'+step+'.mjs','--episode',ep]
 if args:cmd+=['--shot',args[0]]
 if step in ('animatic','pratinjau'):
  cmd+=['--out',f'out/style-03/{ep}/{step}-{time.time_ns()}']
 if step=='animatic':cmd+=['--adaptif','1']
 row={'step':step,'status':'interrupted','cmd':cmd,'start':time.time()}
 rows.append(row);save();t=time.monotonic()
 if step in ('animatic','pratinjau'):
  status=sp.run(['node','tools/rute.mjs','--episode',ep],timeout=30).returncode
  if status:
   row.update(status='route-error',seconds=round(time.monotonic()-t,2),code=status)
   save();sys.exit(status)
 p=sp.Popen(cmd,start_new_session=os.name!='nt')
 try:code=p.wait(timeout=max(1,min(limits[step],3600-sum(x.get('seconds',0) for x in aktif)-(time.monotonic()-t))))
 except (sp.TimeoutExpired,KeyboardInterrupt):
  if os.name=='nt':sp.run(['taskkill','/T','/F','/PID',str(p.pid)],timeout=12)
  else:
   try:os.killpg(p.pid,signal.SIGKILL)
   except ProcessLookupError:pass
  p.wait(timeout=10);code=124
 row.update(status='ok' if not code else 'timeout/interrupt' if code==124 else 'error',seconds=round(time.monotonic()-t,2),code=code)
 save();sys.exit(code)
finally:
 (lock/'pid').unlink(missing_ok=True);lock.rmdir()
