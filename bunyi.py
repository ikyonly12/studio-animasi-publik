# Suara sintesis: python bunyi.py <klip>. Semua dibuat dari nol, tanpa rekaman orang lain.
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;k=sys.argv[1];E=json.load(open(f'out/{k}.json'));rs=np.random.default_rng(sum(map(ord,k)))
N=int((E['dur']+.9)*SR);mx=np.zeros((N,2));sub=np.zeros(N)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):
    return sosfilt(butter(o,[max(20,a),min(b,SR/2.1)],'band',fs=SR,output='sos'),x)
nz=lambda d:rs.standard_normal(int(d*SR))
def put(x,t,g=1,pan=0,bus=None):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]*g
    if bus is not None:bus[i:i+len(x)]+=x;return
    mx[i:i+len(x),0]+=x*np.sqrt((1-pan)/2)*1.41;mx[i:i+len(x),1]+=x*np.sqrt((1+pan)/2)*1.41
def boom(f0,f1,d,dec):
    t=T(d);return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*26))/SR)*np.exp(-t*dec)
def crack(d=.05,lo=900,hi=7000,dec=90):t=T(d);return bp(nz(d),lo,hi)*np.exp(-t*dec)
def whoosh(d,f=700,sharp=2.2):
    t=T(d);u=t/d;e=np.sin(np.pi*u**sharp)**2;n=nz(d);out=np.zeros_like(n);B=512
    a=bp(n,f*.5,f*1.4);b=bp(n,f*1.4,f*4);return (a*(1-u)+b*u)*e
def ring(fs,d,dec):
    t=T(d);return sum(np.sin(2*np.pi*f*t+rs.random()*6)*np.exp(-t*dec*(1+i*.35))/(1+i*.45) for i,f in enumerate(fs))
def grains(d,n,lo,hi,dec=5):
    x=np.zeros(int(d*SR))
    for _ in range(n):
        t0=rs.random()**1.8*d;g=ring([rs.uniform(lo,hi),rs.uniform(lo,hi)*1.6],.07,70)*rs.uniform(.1,1)*np.exp(-t0*dec*.5);i=int(t0*SR);m=min(len(g),len(x)-i);x[i:i+m]+=g[:m]
    return x
def hit(p,mat,block):
    d=boom(150,42,.5,9)*1.25*p+np.pad(crack(.04,300,3200,80)*1.5,(0,int(.46*SR)))+np.pad(bp(nz(.16),120,900)*np.exp(-T(.16)*28)*1.3,(0,int(.34*SR)))
    put(np.tanh(d*1.5),0,0) if False else None
    return np.tanh(d*1.6)
def material(t,p,block,h):
    if k=='bara':
        put(ring([196,311,523,847,1370,2210],1.5 if block else 1.1,4.5),t,.26*p*(1.5 if block else 1));put(crack(.12,2500,11000,30),t,.5*p);put(grains(.7,60,3000,8000),t+.02,.05)
    if k=='porselen':
        put(ring([1180,1930,2870,4210],.5,13),t,.16*p);put(crack(.09,2500,12000,45),t,.6*p);put(grains(1.1,int(70*p),2200,6800),t+.03,.12)
    if k=='badai':
        d=1.9 if h['final'] else .9;x=bp(nz(d),500,6500)*np.exp(-T(d)*(1.9 if h['final'] else 4.5));put(x,t,.42*p)
        if h['final']:put(boom(80,28,1.6,2.4),t,.8)
    if k=='gerhana':
        put(ring([92,139,186],1.4,3),t,.3*p);put(crack(.05,1500,9000,70),t,.5*p)
        if h['clash']:put(ring([330,415,622,933],2.2,2),t,.14);put(boom(70,30,1.4,2.6),t,.8)
    if k=='arkade':
        tt=T(.22);f=np.where(tt<.05,880,440*np.exp(-tt*6)+90);sq=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-tt*13);put(np.round(sq*7)/7,t,.24*p)
        x=np.repeat(nz(.3)[::12],12)[:int(.3*SR)]*np.exp(-T(.3)[:int(.3*SR)]*14);put(x,t,.17*p)
for h in E['hits']:
    t=h['v'];p=h['pow'];kick=h['limb'][1]=='f'
    w=.3 if kick else .22;put(whoosh(w,420 if kick else 640),t-w*.93,.85*p,-.25)
    put(hit(p,k,h['block']),t,.95 if not h['block'] else .6,0,None);put(boom(75,36,.7,6),t,.9*p,0,sub);material(t,p,h['block'],h)
for t in E['miss']:put(whoosh(.32,520,1.6),t-.2,.8,.3)
step={'bara':(lambda:np.tanh(boom(120,50,.2,22)*1.4)+np.pad(ring([410,690,1130],.14,30)*.3,(0,int(.06*SR)))[:int(.2*SR)],.42),'porselen':(lambda:ring([1500,2300],.09,60)+boom(170,80,.09,40)*.8,.3),'badai':(lambda:bp(nz(.17),300,3000)*np.exp(-T(.17)*24),.55),'gerhana':(lambda:bp(nz(.24),500,5200)*np.exp(-T(.24)*17)+boom(190,85,.24,24)*.6,.42),'arkade':(lambda:bp(nz(.12),900,6000)*np.exp(-T(.12)*32)+boom(160,70,.12,32)*.7,.4)}[k]
for s in E['steps']:put(step[0](),s['v'],step[1]*rs.uniform(.8,1.1),(-1)**s['k']*.12)
for t in E['falls']+([E['crash']] if E['crash'] else []):
    put(np.tanh(boom(100,34,.8,5.5)*2),t,.85);put(bp(nz(.4),100,1500)*np.exp(-T(.4)*11),t,.7)
    if k=='gerhana':put(bp(nz(1.3),400,7000)*np.exp(-T(1.3)*3.6),t,.5)
    if k=='porselen':put(grains(1.9,300,1700,6500,2),t,.2);put(crack(.3,1800,11000,14),t,.55)
    if k=='bara':put(ring([110,174,262,415,700],2.6,1.9),t,.42);put(grains(1.4,160,3000,8000),t,.07)
# alas ruang dan denyut musik
t=np.arange(N)/SR;amb=nz(N/SR+.01)[:N]
sw=lambda f,p=0:.6+.4*np.sin(2*np.pi*f*t+p)
if k=='bara':bed=bp(amb,40,170)*.5*sw(.4)+bp(amb,1500,3800)*.015
if k=='porselen':bed=bp(amb,250,900)*.05*sw(.2)
if k=='badai':bed=bp(amb,200,900)*.3*sw(.35)+bp(amb,1200,2600)*.07*sw(.6,2)
if k=='gerhana':bed=bp(amb,150,600)*.07*sw(.2)+bp(amb,1500,5000)*.012
if k=='arkade':bed=bp(amb,1800,9000)*.055+bp(amb,60,160)*.12
for c in(0,1):mx[:,c]+=bed*(1 if c else .95)
bpm={'bara':100,'porselen':120,'badai':90,'gerhana':132,'arkade':150}[k];b=60/bpm;H=[h['v'] for h in E['hits']];slow=E['slow'];n=0;tt=0
def tom(f):return boom(f*1.7,f,.42,9)+np.pad(crack(.02,500,3000,120)*.3,(0,int(.4*SR)))
while tt<E['dur']-.3:
    s=n%8;mute=any(a-.05<=tt<=c+.35 for a,c in slow)
    if not mute:
        if k=='arkade':
            if s%4==0:put(boom(160,48,.22,16),tt,.42)
            if s%4==2:put(crack(.12,1200,9000,30),tt,.22)
            f=[55,55,82.4,55,65.4,65.4,98,73.4][s];d=b/2*.9;x=np.sign(np.sin(2*np.pi*f*2*T(d)))*np.exp(-T(d)*7);put(bp(x,60,2600),tt,.13)
            f2=[440,0,523,659,0,587,523,392][(n//1)%8]
            if f2:put(np.sign(np.sin(2*np.pi*f2*T(.1)))*np.exp(-T(.1)*18),tt,.04,.4)
        else:
            pat={'bara':'x..xx.x.','porselen':'x.xx.xx.','badai':'x...x.xx','gerhana':'xxx.xxxx'}[k]
            if pat[s]=='x':put(tom({'bara':58,'porselen':96,'badai':66,'gerhana':82}[k]*(1.25 if s%3==2 else 1)),tt,.34 if s%4 else .5,(-.3 if s%2 else .3))
    n+=1;tt+=b/2
L=int(1.5*SR);ir=rs.standard_normal((L,2))*np.exp(-np.arange(L)/SR*{'bara':3.4,'porselen':4,'badai':6,'gerhana':4,'arkade':7}[k])[:,None]
for c in(0,1):
    w=fftconvolve(mx[:,c],bp(ir[:,c],180,6000))[:N];w/=np.abs(w).max()+1e-9;mx[:,c]+=w*.17*np.abs(mx[:,c]).max()+sub*.8
# sunyi sekejap sebelum pukulan terbesar, biar hantamannya terasa
big=max(E['hits'],key=lambda h:h['pow'])['v'];g=np.ones(N);a,c=int((big-.13)*SR),int((big-.004)*SR);g[a:c]=np.linspace(1,.12,c-a);mx*=g[:,None]
i=int(E['dur']*SR);mx=mx[:i];f=int(.35*SR);mx[-f:]*=np.linspace(1,0,f)[:,None]
mx=np.tanh(mx/np.percentile(np.abs(mx),99.7)*.85)*.89;wavfile.write(f'out/{k}.wav',SR,(mx*32767).astype(np.int16));print(k,round(E['dur'],2),'detik')
