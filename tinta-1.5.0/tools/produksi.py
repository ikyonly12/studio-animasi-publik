"""Run a bounded local step. Keep the ledger outside disposable caches."""
import json,sys,time,re,os,hashlib,subprocess as sp,signal
from pathlib import Path
limits={'rute':30,'direct':180,'pratinjau':900,'siap':240,'animatic':1800}
# Pemeriksaan data gratis. Yang dihitung hanya langkah yang menggambar; gangguan mesin tidak memakan jatah kreatif.
GRATIS={'rute','direct','siap'}
LINGKUNGAN=re.compile(r'Chrome berhenti|BATAS WAKTU|ENOSPC|EADDRINUSE|ECONNRE|Chrome tidak ditemukan|WebGL|ENOMEM|Killed|ERR_MODULE_NOT_FOUND',re.I)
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
 sidik=hashlib.sha256(b''.join(p.read_bytes() for p in sorted([*root.glob('*.json'),*Path('scenes').glob('*/adegan.js')]) if p.name not in ('produksi-r2.json','siap.json','action-qc.json','timeline.json'))).hexdigest()[:16]
 kreatif=[x for x in rows if x['step'] not in GRATIS and x['status']!='lingkungan']
 bobot=sum(.25 if x.get('shot') else 1 for x in kreatif)
 pakai=sum(x.get('seconds',0) for x in kreatif)
 sama=[x for x in rows if x['step']==step and x['status'] not in ('ok','lingkungan') and x.get('sidik')==sidik]
 rusak=[x for x in rows[-3:] if x['status']=='lingkungan']
 if step not in GRATIS and (bobot>=20 or pakai>=5400):sys.exit(f'STOP. Jatah gambar habis ({bobot:g} dari 20 putaran, {pakai:.0f} dari 5400 detik). Hasil terakhir tersimpan.')
 if sama:sys.exit('STOP. Langkah ini sudah gagal dan naskah, adegan, serta misi belum berubah. Perbaiki penyebabnya dulu; mengulang tidak akan mengubah hasil.')
 if len(rusak)==3:sys.exit('STOP. Tiga gangguan mesin berturut-turut. Ini masalah Chrome, disk, atau paket, bukan film. Jalankan node tools/doctor.mjs')
 def save():
  tmp=ledger.with_suffix('.tmp')
  tmp.write_text(json.dumps(rows,indent=2));tmp.replace(ledger)
 cmd=['node','tools/'+step+'.mjs','--episode',ep]
 if args:cmd+=['--shot',args[0]]
 if step in ('animatic','pratinjau'):
  cmd+=['--out',f'out/style-03/{ep}/{step}-{time.time_ns()}']
 if step=='animatic':cmd+=['--adaptif','1']
 row={'step':step,**({'shot':args[0]} if args else {}),'sidik':sidik,'status':'interrupted','cmd':cmd,'start':time.time()}
 rows.append(row);save();t=time.monotonic()
 if step in ('animatic','pratinjau'):
  status=sp.run(['node','tools/rute.mjs','--episode',ep],timeout=30).returncode
  if status:
   row.update(status='route-error',seconds=round(time.monotonic()-t,2),code=status)
   save();sys.exit(status)
 log=lock/'log';keluar=open(log,'wb')
 p=sp.Popen(cmd,start_new_session=os.name!='nt',stderr=keluar)
 try:code=p.wait(timeout=max(1,min(limits[step],5400-pakai if step not in GRATIS else limits[step])))
 except (sp.TimeoutExpired,KeyboardInterrupt):
  if os.name=='nt':sp.run(['taskkill','/T','/F','/PID',str(p.pid)],timeout=12)
  else:
   try:os.killpg(p.pid,signal.SIGKILL)
   except ProcessLookupError:pass
  p.wait(timeout=10);code=124
 keluar.close();teks=log.read_text(errors='replace');sys.stderr.write(teks)
 row.update(status='ok' if not code else 'lingkungan' if LINGKUNGAN.search(teks) else 'timeout/interrupt' if code==124 else 'error',seconds=round(time.monotonic()-t,2),code=code)
 save();sys.exit(code)
finally:
 (lock/'pid').unlink(missing_ok=True);(lock/'log').unlink(missing_ok=True);lock.rmdir()
