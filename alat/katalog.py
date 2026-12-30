import sys,json,base64,io
from pathlib import Path
from scipy.io.wavfile import write
import numpy as np
from PIL import Image
folder=Path(sys.argv[1])
def data(raw):return base64.b64encode(raw).decode()
items=[]
for j in range(160):
 raw=(folder/('%03d.jpg'%j)).read_bytes()
 im=Image.open(io.BytesIO(raw));im.load();assert im.size==(162,288)
 e=json.loads((folder/('%03d.json'%j)).read_text())
 assert e['index']==j
 rng=np.random.default_rng(11+j);sr=16000
 mode=j%10;dur=[.31,.22,.46,.59,.58,.34,.67,.43,.76,.95][mode]
 t=np.arange(int(dur*sr))/sr;u=t/dur;hz=e['hz']
 noise=rng.standard_normal(len(t));r=j//10
 phase=6.283*hz*t*(1+(.08+.041*mode)*np.exp(-7*u)+.077*np.sin(13*u))
 env=(1-np.exp(-90*u))*(1-u)**1.85*(.75+.25*np.sin((mode+1)*u*6.283))
 rough=noise*.24+np.roll(noise,1)*.13
 y=np.sin(phase)*.53+rough+np.cos(phase*1.46)*.18
 if r in (0,1,5,12):y=rough*1.5+np.sin(phase)*.21
 if r in (4,6,8,14) or mode==9:y+=np.sin(6.283*t*(66+78*np.exp(-23*t)))*.63
 wav=io.BytesIO();write(wav,sr,(np.tanh(y)*env*23000).astype('<i2'))
 items.append(dict(**e,img=data(raw),wav=data(wav.getvalue())))
assert len({(i['el'],i['mode']) for i in items})==160
html="""<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vinil • Lab 160</title><style>
*{box-sizing:border-box}body{background:#121324;color:#f1f2ff;font:16px system-ui;margin:auto;max-width:1100px;padding:24px}h1{font-size:clamp(28px,6vw,54px);letter-spacing:-.05em;margin:10px 0}small{color:#70e9e6;font-weight:bold;letter-spacing:.12em}p{line-height:1.5;color:#c4c3e5;max-width:680px}select,button{font:inherit;background:#272942;border:1px solid #494c70;color:white;padding:10px;border-radius:10px;cursor:pointer}select{margin:6px 4px 12px 0}button{text-align:left;padding:7px}button:hover,button:focus{border-color:#70e9e6}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:12px}img{width:100%;border-radius:6px}b,span{display:block;padding:3px;text-transform:capitalize}span{font-size:13px;color:#c4c3e5}nav{position:sticky;top:0;background:#121324;padding:4px 0}output{font-size:13px;color:#70e9e6}</style>
<small>KEPAL VINIL • 2.0 ALPHA</small><h1>Lab 160 / Jarum & Rival</h1>
<p>Pilih elemen atau mode. Ketuk gambar untuk mendengar contoh efek suara sintetis. Setiap gambar menunjukkan satu pose uji. Audio katalog terpisah dari campuran film Lintas.</p>
<nav><select id="el" aria-label="Elemen"></select><select id="mode" aria-label="Mode"></select><output></output></nav><main></main><script>
const all=DATA, player=new Audio(), out=document.querySelector('output');
for(const key of ['el','mode']){const sel=document.getElementById(key);sel.add(new Option(key==='el'?'Semua elemen':'Semua mode',''));for(const x of new Set(all.map(i=>i[key])))sel.add(new Option(x,x));sel.onchange=show}
function show(){const root=document.querySelector('main');root.replaceChildren();for(const i of all){
if(['el','mode'].some(k=>document.getElementById(k).value && document.getElementById(k).value!==i[k]))continue;
const b=document.createElement('button');b.innerHTML='<img alt="" loading="lazy" src="data:image/jpeg;base64,'+i.img+'"><b>'+i.el+'</b><span>▶ '+i.mode+'</span>';b.onclick=()=>{player.src='data:audio/wav;base64,'+i.wav;player.play();out.textContent=i.el+' / '+i.mode};root.append(b)}out.textContent=root.children.length+' sampel'}show()
</script></html>"""
Path(sys.argv[2]).write_text(html.replace('DATA',json.dumps(items)))
