# Memeriksa ZIP paket: python tools/periksa.py film-lampion-2.0.0.zip
import sys,json,hashlib,zipfile
from pathlib import PurePosixPath as P
def cek(ok,msg):
    if not ok: raise SystemExit("GAGAL "+msg)
with zipfile.ZipFile(sys.argv[1]) as z:
    cek(z.testzip() is None,"CRC")
    fs={}
    for item in z.infolist():
        p=P(item.filename)
        cek(not p.is_absolute() and '..' not in p.parts and '\\' not in item.filename and ':' not in item.filename,"path")
        cek((item.external_attr>>16)&0o170000 != 0o120000,"symlink")
        if item.is_dir(): continue
        cek(len(p.parts)>1 and p.parts[0]=='film-lampion',"root")
        k='/'.join(p.parts[1:])
        cek(k not in fs and not set(p.parts)&{'node_modules','cache','.git','__pycache__','.env','out'} and not k.endswith('.pyc'),k)
        fs[k]=z.read(item)
    for k in ['SKILL.md','MANIFEST.json','VERSION','package.json','package-lock.json','README.md','requirements.txt']:
        cek(k in fs,k)
    m=json.loads(fs['MANIFEST.json'])
    v=fs['VERSION'].decode().strip()
    cek(v==m['versi']==json.loads(fs['package.json'])['version']==json.loads(fs['package-lock.json'])['version'],"versi")
    rows=m['berkas']
    cek(len(rows)==len(fs)-1 and {x['p'] for x in rows}==set(fs)-{'MANIFEST.json'},"cakupan manifest")
    for x in rows:
        b=fs[x['p']]
        cek(len(b)==x['byte'] and hashlib.sha256(b).hexdigest()==x['sha256'],x['p'])
    print("OK",v,len(rows),"berkas terverifikasi")
