"""Strip frame berurutan dari proxy + beberapa frame resolusi asli."""
import cv2,numpy as np,sys
from pathlib import Path
r=Path(sys.argv[1]); cap=cv2.VideoCapture(str(r/'frames/proxy.mp4'))
strips={'cabut':(608,2,14),'lari-seret':(908,3,14),'lepas':(1070,2,14),'pintu-whip':(309,1,14),'menoleh':(258,2,14),'gulung':(1402,4,14)}
want={}
for k,(s,st,n) in strips.items():
    for j in range(n): want.setdefault(s+j*st,[]).append((k,j))
got={k:[None]*v[2] for k,v in strips.items()}; i=0
while i<=max(want):
    ok,f=cap.read()
    if not ok: break
    if i in want:
        t=cv2.resize(f,(200,356),interpolation=cv2.INTER_AREA); cv2.putText(t,str(i),(5,16),0,.5,(0,0,255),2)
        for k,j in want[i]: got[k][j]=t
    i+=1
ks=list(strips)
for a in range(0,6,3):
    cv2.imwrite(str(r/f'frames/detail-{a//3+1}.jpg'),np.vstack([np.vstack([np.hstack(got[k][:7]),np.hstack(got[k][7:])]) for k in ks[a:a+3]]),[1,85])
c=cv2.VideoCapture(str(r/'source/input.mp4')); big=[]
for t in (5.0,16.2,30.3,47.2): c.set(0,t*1000); big.append(cv2.resize(c.read()[1],(720,1280),interpolation=cv2.INTER_AREA))
cv2.imwrite(str(r/'frames/full-1.jpg'),np.hstack(big[:2]),[1,90]); cv2.imwrite(str(r/'frames/full-2.jpg'),np.hstack(big[2:]),[1,90])
