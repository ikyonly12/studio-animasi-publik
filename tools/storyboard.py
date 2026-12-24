"""Dipanggil tools/animatic.mjs: lembar storyboard dan pita label untuk video."""
import json,sys,textwrap
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1],encoding='utf8')); F=lambda n:ImageFont.load_default(n); W=250; G=[Image.open(p['berkas']).convert('RGB') for p in d['papan']]; h=round(W*G[0].height/G[0].width); shot=list(dict.fromkeys(p['shot'] for p in d['papan'])); kol=3; T=64; J=54
K=Image.new('RGB',(kol*(W+12)+12+230,J+len(shot)*(h+T)+12),'#14181f'); D=ImageDraw.Draw(K); D.text((12,10),f"{d['episode']}  |  {d['label']}",font=F(20),fill='#ffd48a'); D.text((12,34),f"{d['total']} frame, {d['total']/d['fps']:.2f} dtk, {len(shot)} shot",font=F(13),fill='#aab4c4')
for i,(p,g) in enumerate(zip(d['papan'],G)):
    r,c=shot.index(p['shot']),i%kol; x,y=12+c*(W+12),J+r*(h+T); K.paste(g.resize((W,h),Image.LANCZOS),(x,y)); D.text((x,y+h+4),f"{p['shot']} {p['peran']}  f{p['frame']}  {p['detik']:.2f} dtk",font=F(13),fill='#ffffff')
    if c==0: D.multiline_text((12+kol*(W+12),y+4),p['shot']+'\n'+textwrap.fill(p['tampilan'].replace('/','/ '),28).replace('/ ','/')+'\n\n'+textwrap.fill(p['intent'],28),font=F(14),fill='#d5dbe6',spacing=5)
K.save(sys.argv[2]); w,hh=G[0].size; L=Image.new('RGBA',(w,hh),(0,0,0,0)); D=ImageDraw.Draw(L); n=max(10,w//24); D.rectangle((0,0,w,n+10),fill=(0,0,0,150)); D.text((6,4),f"ANIMATIC  {d['label']}",font=F(n),fill=(255,212,138,255)); L.save(sys.argv[3])
