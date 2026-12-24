"""python tools/qc_klip.py klip.mp4 total shard keluaran.png : kedipan area statis, sambungan shard, strip gerak."""
import sys,cv2,numpy as np
v,tot,n,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; c=cv2.VideoCapture(v); F=[]
while True:
    ok,f=c.read()
    if not ok: break
    F.append(cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA))
assert len(F)==tot,(len(F),tot); G=np.stack(F).astype(np.float32)
batas={i*tot//n for i in range(1,n)}
for nama,(x0,y0,x1,y1) in dict(meja=(20,480,60,520),langit=(110,75,170,110),air=(250,300,330,400),rumah=(0,230,28,290)).items():
    m=G[:,y0:y1,x0:x1].mean((1,2,3)); d=np.abs(np.diff(m)); b=[d[i-1] for i in batas]; l=[d[i-1] for i in range(1,tot) if i not in batas]
    print(f'{nama:7s} terang {m.mean():6.2f} rentang {np.ptp(m):5.2f} | lompatan maks {d.max():.2f} di f{d.argmax()+1} | rata2 sambungan {np.mean(b):.3f} vs dalam shard {np.mean(l):.3f}')
D=np.abs(np.diff(G,axis=0)).mean((1,2,3)); print('gerak total per 5 frame',[round(float(D[i:i+5].mean()),2) for i in range(0,tot-1,5)]); print('frame beku:',[i+1 for i in range(tot-1) if D[i]<.02])
s=[3,12,20,23,26,28,30,33,38,48,67,85]; cv2.imwrite(out,np.vstack([np.hstack([cv2.putText(cv2.resize(F[i],(270,480)).copy(),f'f{i}',(8,24),0,.6,(255,255,255),2) for i in s[k:k+6]]) for k in (0,6)]))
