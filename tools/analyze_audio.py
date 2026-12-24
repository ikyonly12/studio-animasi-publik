"""Loudness, jeda, onset, dan estimasi F0 dari CAMPURAN (bukan VO murni)."""
import sys,json,subprocess,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly,stft
from pathlib import Path
r=Path(sys.argv[1]); w=r/'audio/reference.wav'
x,sr=sf.read(w); side=np.sqrt(((x[:,0]-x[:,1])**2).mean())/np.sqrt(((x.sum(1))**2).mean()); m=resample_poly(x.mean(1),1,3); sr=16000
f,t,Z=stft(m,sr,nperseg=1024,noverlap=864); S=np.abs(Z)
b=lambda a,c:20*np.log10(np.sqrt((S[(f>=a)&(f<c)]**2).sum(0))+1e-9)
sp=b(300,3400); lo=b(30,150); hi=b(4000,8000)
th=np.percentile(sp,95)-16; q=sp<th; pauses=[];s=None
for i,v in enumerate(np.append(q,False)):
    if v and s is None:s=i
    if not v and s is not None:
        if t[i-1]-t[s]>.18:pauses.append((round(float(t[s]),2),round(float(t[i-1]),2)))
        s=None
flux=np.maximum(0,np.diff(np.log1p(50*S),axis=1)).sum(0); k=flux>flux.mean()+2.5*flux.std()
on=[]
for i in np.where(k)[0]:
    if not on or t[i+1]-on[-1]>.12:on.append(round(float(t[i+1]),2))
F=[]
for i in range(0,len(m)-800,480):
    fr=m[i:i+800]*np.hanning(800); a=np.fft.irfft(np.abs(np.fft.rfft(fr,2048))**2)[:400]
    L=np.arange(40,200); j=L[a[L].argmax()]
    if a[0]>0 and a[j]/a[0]>.55 and np.sqrt((fr**2).mean())>.02:F.append(sr/j)
e=subprocess.run(['ffmpeg','-hide_banner','-i',str(w),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
d=dict(loudness=re.findall(r'(I|LRA|Peak):\s+(-?[\d.]+)',e.split('Summary:')[-1]),side_ratio=round(float(side),3),pauses=pauses,pause_total=round(sum(b-a for a,b in pauses),2),onsets=on,f0_mix_pct10_50_90=[round(float(v)) for v in np.percentile(F,[10,50,90])],f0_n=len(F),
 energi_per_2s=[[int(a),*(round(float(v[(t>=a)&(t<a+2)].mean()),1) for v in (lo,sp,hi))] for a in range(0,52,2)])
json.dump(d,open(r/'beats.json','w'),indent=1); print(json.dumps(d))
