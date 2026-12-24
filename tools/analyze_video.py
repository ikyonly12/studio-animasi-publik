"""Satu kali decode proxy: skor cut, energi gerak, palet, dan lembar kontak bertimecode."""
import sys,cv2,csv,json,numpy as np
from pathlib import Path
r=Path(sys.argv[1]); cap=cv2.VideoCapture(str(r/'frames/proxy.mp4'))
prev=ph=None; rows=[]; thumbs=[]; nxt=0.0; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    t=cap.get(cv2.CAP_PROP_POS_MSEC)/1000
    s=cv2.resize(f,(90,160),interpolation=cv2.INTER_AREA)
    h=cv2.calcHist([cv2.cvtColor(s,cv2.COLOR_BGR2HSV)],[0,1],None,[24,16],[0,180,0,256]); cv2.normalize(h,h,1,0,cv2.NORM_L1)
    g=s.astype(np.int16)
    d=0 if prev is None else float(np.abs(g-prev).mean()); hd=0 if ph is None else float(cv2.compareHist(ph,h,cv2.HISTCMP_BHATTACHARYYA))
    rows.append((i,round(t,3),round(d,2),round(hd,3))); prev,ph=g,h
    if t>=nxt-1e-3:
        th=cv2.resize(f,(216,384),interpolation=cv2.INTER_AREA)
        cv2.rectangle(th,(0,0),(70,20),(0,0,0),-1); cv2.putText(th,f'{t:.2f}',(4,15),0,.5,(255,255,255),1,cv2.LINE_AA); thumbs.append(th); nxt+=.5
    i+=1
with open(r/'frame_metrics.csv','w',newline='') as o: w=csv.writer(o); w.writerow(['frame','t','diff','hist']); w.writerows(rows)
n=28
for k in range(0,len(thumbs),n):
    b=thumbs[k:k+n]; b+=[np.zeros_like(b[0])]*(n-len(b))
    cv2.imwrite(str(r/f'frames/sheet-{k//n+1}.jpg'),np.vstack([np.hstack(b[j:j+7]) for j in range(0,n,7)]),[1,88])
c=[x for x in rows if x[2]>18 or x[3]>.38]
print(i,'frame',len(thumbs),'thumb'); print(c)
