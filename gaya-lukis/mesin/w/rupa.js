// Rupa: satu rumus cahaya dan satu pustaka bahan untuk semua benda, orang, tanah, dan air.
import * as T from 'three';
const C=h=>h&&h.isColor?h:new T.Color(h),V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);export const NL=12;
// semua bahan membaca wadah yang sama, jadi waktu, cuaca, dan lampu cukup diubah di sini
export const L={uSun:{value:V3(-.4,.5,-.6).normalize()},uSunC:{value:C('#ffd9a8')},uSky:{value:C('#8aa0d0')},uHor:{value:C('#c08a70')},uBnc:{value:C('#7a5a48')},uRimC:{value:C('#ff9a52')},uT:{value:0},uWet:{value:0},uMati:{value:0},uBL:{value:0},uWind:{value:V3(1,0,.4)},uNL:{value:0},uLp:{value:[...Array(NL)].map(()=>new T.Vector4(0,-99,0,1))},uLc:{value:[...Array(NL)].map(()=>C('#000'))},uLangitA:{value:C('#1d2140')},uLangitB:{value:C('#7a4152')},uLangitC:{value:C('#e0803c')}};
// ---- cahaya: dua pita matahari bertepi lembut, bayangan berwarna, pantulan tanah, tembus daun, lampu setempat
export const GLSL_CAHAYA=`uniform vec3 uSun,uSunC,uSky,uHor,uBnc,uRimC,uWind,uLangitA,uLangitB,uLangitC;uniform float uT,uWet;uniform int uNL;uniform vec4 uLp[${NL}];uniform vec3 uLc[${NL}];
vec3 langitArah(vec3 r){float y=r.y;vec3 k=mix(uLangitC,uLangitB,smoothstep(-.02,.24,y));k=mix(k,uLangitA,smoothstep(.18,.70,y));float m=max(dot(r,uSun),0.);return k+uSunC*.22*pow(m,6.);}
vec3 terangi(vec3 a,vec3 N,vec3 P,vec3 E,float gl,float tr,float sh,float kulit){float nl=dot(N,uSun),nb=max(nl,0.);
 float b=(.56*smoothstep(-.03,.10,nl)+.44*smoothstep(.28,.62,nl))*sh;
 float h=N.y*.5+.5;vec3 am=mix(uBnc,uSky,smoothstep(.05,.95,h));vec2 sx=normalize(uSun.xz+1e-4);am+=uHor*(1.-N.y*N.y)*(.42+.38*dot(sx,N.xz));am*=.88+.16*max(dot(N,E),0.);
 vec3 o=a*(am+uSunC*b);
 o+=kulit*a*uSunC*vec3(.55,.10,.02)*(smoothstep(-.22,.02,nl)-smoothstep(.02,.30,nl))*(.35+.65*sh);
 o+=tr*a*uSunC*smoothstep(-.05,.75,-nl)*(.25+.75*sh);
 for(int z1=0;z1<1&&gl>.02;z1++){vec3 H=normalize(uSun+E);float s=pow(max(dot(N,H),0.),mix(10.,220.,gl));o+=uSunC*smoothstep(.30,.62,s)*gl*sh*.62*nb;float f=pow(1.-max(dot(N,E),0.),4.);o=mix(o,langitArah(reflect(-E,N)),clamp((.06+.75*f)*gl*gl,0.,.8));}
 float fz=pow(1.-max(dot(N,E),0.),3.2);o+=uRimC*(a*.62+.08)*fz*clamp(dot(N,normalize(vec3(uSun.x,uSun.y*.5+.25,uSun.z)))+.42,0.,1.)*(.30+.70*sh);
 vec3 lo=vec3(0.),Rf=reflect(-E,N);for(int i=0;i<${NL};i++){if(i>=uNL)break;vec3 d=uLp[i].xyz-P;float r=uLp[i].w,d2=dot(d,d);for(int z2=0;z2<1&&d2<r*r;z2++){float dl=sqrt(d2),q=1.-dl/r;q=q*q*(1.+1.6*q);float n=dot(N,d/max(dl,.001));lo+=uLc[i]*q*(.22+.78*smoothstep(-.15,.55,n));for(int z3=0;z3<1&&gl>.35;z3++){float g2=pow(max(dot(Rf,d/max(dl,.001)),0.),70.);o+=uLc[i]*g2*q*gl*2.2;}}}
 lo/=1.+.62*max(lo.r,max(lo.g,lo.b));o+=a*lo;float mo=max(o.r,max(o.g,o.b));if(mo>.95)o*=(.95+(mo-.95)*.42)/mo;return o;}`;
// ---- pustaka pola. p: meter di permukaan, e: jarak ke tepi bidang, sd: benih, au: usang 0..1, pr: angka khusus
export const POLA={polos:0,papan:1,balok:2,plester:3,bata:4,genteng:5,seng:6,batu:7,tanah:8,aspal:9,rumput:10,kain:11,logam:12,anyam:13,ubin:14,daun:15,kulitkayu:16,kaca:17,nyala:18,jerami:20,karung:21,beton:22,kertas:23};
export const GLSL_POLA=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.30+n2(p*4.3+9.1)*.15;}
vec2 sel(vec2 p,out vec2 id){vec2 i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=g+vec2(h2(i+g),h2(i+g+17.3))*.8+.1-f;float d=dot(o,o);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b));}
void pola(int j,vec2 p,vec2 e,float sd,float au,float pr,vec3 c1,vec3 c2,out vec3 c,out float H,out float gl,out float nyl){
 sd=floor(sd*4096.+.5)/4096.;H=0.;gl=0.;nyl=0.;vec2 w=fwidth(p);float fw=max(w.x,w.y);vec2 q=p+sd*vec2(7.3,3.1);float ed=min(e.x,e.y);
 float bs=f2(q*1.7);c=c1*(.90+.20*bs);c=mix(c,c*vec3(1.05,.98,.90),n2(q*.7+5.)*.6);
 #define TR(P) (1.-smoothstep(.16,.42,fw/(P)))
 if(j==1||j==2){float lb=j==1?max(pr,.09):9.;float r=floor(p.y/lb+.5*float(j==2)),f=fract(p.y/lb+.5*float(j==2)),tn=h2(vec2(r,sd*9.1)),gs=j==1?floor(p.x/2.1+tn*7.):0.;tn=h2(vec2(r+gs*3.7,sd*9.1+gs));float k=TR(.05);
  float s=n2(vec2(p.x*2.6+tn*31.,p.y*46.+3.*n2(vec2(p.x*1.6,p.y*7.+tn*9.))));c*=.80+.34*tn*float(j==1)+.17*float(j==2);c*=1.-k*.20*smoothstep(.42,.75,s);c=mix(c,c*vec3(1.10,.93,.78),tn*.5);
  vec2 kn=vec2(p.x*.9+tn*5.,r+tn);vec2 ki=vec2(floor(kn.x),r);float kd=length(vec2((fract(kn.x)-.5)/.9,(f-.5)*lb)/vec2(.030,.018));if(h2(ki+sd)>.62)c*=1.-.45*k*smoothstep(1.4,.6,kd);
  if(j==1){float gp=smoothstep(0.,.008/lb+w.y/lb,f)*smoothstep(1.,1.-.008/lb-w.y/lb,f);c*=mix(1.,.42+.58*gp,TR(lb));H=.007*gp*TR(lb);float gx=abs(fract(p.x/2.1+h2(vec2(r,sd*9.1))*7.)-.5)*2.1;c*=1.-.5*TR(.05)*smoothstep(1.046,1.050,1.05-gx+1.044);}H+=.0016*k*s;gl=.10*pr*float(j==2);}
 else if(j==3||j==22){float g=n2(q*34.);H=.0010*TR(.05)*g+.004*bs;c*=.97+.06*g*TR(.05);float rt=abs(n2(q*1.1+20.)-.5);float cr=(1.-smoothstep(.0,.010,rt))*smoothstep(.55,.75,n2(q*.4+2.))*au;c*=1.-.30*cr*TR(.05);

  for(int z5=0;z5<1&&j==3&&au>.45&&e.y<50.;z5++){float m=smoothstep(.60,.64,f2(q*.9+11.)+.18*(au-.6)-.10*smoothstep(0.,1.2,e.y));for(int z6=0;z6<1&&m>.01;z6++){vec2 b=p/vec2(.21,.075);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float mt=smoothstep(.47,.44,f.x)*smoothstep(.44,.38,f.y);vec3 bt=mix(vec3(.50,.43,.36),vec3(.42,.15,.085)*(.8+.5*h2(floor(b))),mt);c=mix(c,bt,m);H-=.012*m;}}}
 else if(j==4){vec2 b=p/vec2(.22,.078);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float t=h2(floor(b)+sd);float k=TR(.10),mt=smoothstep(.485,.455,f.x)*smoothstep(.46,.39,f.y);vec3 x=c*(.74+.50*t);x=mix(x,x*vec3(.85,.80,.95),step(.84,t));c=mix(c*.94,mix(c2,x,mt),k);H=.006*mt*k;}
 else if(j==5){vec2 b=p/vec2(.25,.30);float r=floor(b.y);b.x+=.5*mod(r,2.);vec2 f=fract(b);float t=h2(vec2(floor(b.x),r)+sd),k=TR(.24);float lk=f.y-.16*(1.-pow(abs(f.x-.5)*2.,2.));float br=smoothstep(.0,.10,lk);c*=mix(1.,(.72+.44*t)*mix(.45,1.,br)*(1.06-.22*f.y),k);c=mix(c,c*vec3(.75,.90,.70),.55*au*smoothstep(.55,.8,n2(q*2.2)));H=k*(.020*(1.-lk)+.012*(1.-pow(abs(f.x-.5)*2.,2.)));gl=.12;}
 else if(j==6){float P=max(pr,.075),k=TR(P),s=.5+.5*cos(p.x/P*6.2832);c*=mix(1.,.78+.30*s,k);H=.018*s*k;float sm=abs(fract(p.x/.84+.5)-.5)*.84;c*=1.-.35*TR(.04)*smoothstep(.012,.004,sm);float ry=abs(fract(p.y/1.9+sd)-.5)*1.9;c*=1.-.30*TR(.04)*smoothstep(.016,.006,ry);
  float ru=smoothstep(.62-.32*au,.86-.32*au,f2(vec2(q.x*2.4,q.y*.55))*.7+.3*n2(q*11.));ru=max(ru,au*smoothstep(.14,.0,min(sm*3.,ry*1.4))*n2(q*5.)*1.3);ru=min(ru,1.);c=mix(c,vec3(.34,.135,.055)*(.7+.6*n2(q*19.)),ru*.85);gl=.42*(1.-ru);}
 else if(j==7){vec2 id;float s=max(pr,.22);vec2 d=sel(p/s+sd*3.,id);float mt=smoothstep(.02,.12,d.y-d.x),t=h2(id+3.),k=TR(s*.6);c=mix(c*.95,mix(c2,c*(.74+.46*t),mt),k);c*=1.-.10*k*n2(q*17.);H=k*.022*smoothstep(0.,.35,d.y-d.x);gl=.08;}
 else if(j==8||j==9||j==10){float k=TR(.12);vec2 id;vec2 d=sel(p*(j==9?15.:7.),id);float t=h2(id);if(j==8){float rb=.16+.20*h2(id+5.);float bt=step(.93,t)*smoothstep(rb,rb-.10,d.x)*step(.50,n2(q*.6));c=mix(c,mix(c,c2,.34)*(.86+.2*h2(id+9.)),bt*k);H=.02*bs;c*=.86+.18*n2(q*9.)+.10*n2(q*31.)*k;}else if(j==9){c*=1.+k*(.22*step(.7,t)-.10);float cr=1.-smoothstep(0.,.012,abs(n2(q*.8)-.5));c*=1.-.35*cr*au;H=.003*t*k;}else{float r=n2(vec2(p.x*34.+4.*n2(p*3.),p.y*9.));c*=.80+.38*r*k+.19*(1.-k);c=mix(c,c*vec3(.86,.90,.80),smoothstep(.4,.7,n2(q*.31+3.)));H=.02*r*k;}}
 else if(j==11){float P=pr;if(P>.001){float s=smoothstep(-.5,.5,(abs(fract(p.x/P)-.5)-.25)*P/max(w.x,1e-4));c=mix(c,c2*(.92+.16*bs),s);}float k=TR(.02);c*=1.-.08*k*(step(.5,fract(p.x/.012))+step(.5,fract(p.y/.012)));H=.012*n2(vec2(p.x*5.,p.y*1.2)+sd);if(e.x<50.)c*=1.-.22*TR(.05)*smoothstep(.030,.024,ed)*step(.018,ed);}
 else if(j==12){gl=.34;float k=TR(.05);float ch=au*smoothstep(.045,.0,ed+.035*n2(q*21.))+au*.8*smoothstep(.74,.80,f2(q*3.1));ch=min(ch,1.);vec3 ka=mix(vec3(.30,.13,.06),vec3(.42,.38,.35),step(.5,n2(q*30.)));c=mix(c,ka,ch*k);gl*=1.-ch;H=-.003*ch;}
 else if(j==13){float P=.11;vec2 b=p/P;float m=mod(floor(b.x+.0)+floor(b.y),2.);vec2 f=fract(b);float k=TR(P*.8),a=m>.5?f.x:f.y,z=m>.5?f.y:f.x;float st=n2(vec2(z*9.+floor(b.x)*3.,a*1.5+floor(b.y)*5.));c*=mix(1.,(m>.5?1.06:.80)*(.86+.24*st)*(.60+.40*smoothstep(0.,.14,min(z,1.-z)))*(.72+.28*sin(a*3.1416)),k);H=k*.009*sin(a*3.1416);}
 else if(j==14){float P=max(pr,.2);vec2 b=p/P,f=abs(fract(b)-.5)*P;float mt=smoothstep(P*.5-.004,P*.5-.010-fw,max(f.x,f.y)),t=h2(floor(b)+sd);vec3 x=mix(c,c2*(.92+.16*bs),mod(floor(b.x)+floor(b.y),2.)*step(.001,au*0.+1.)*float(c2.x>0.));c=mix(x*.94,mix(x*.48,x*(.93+.12*t),mt),TR(P*.3));H=.004*mt*TR(.1);gl=.34;}
 else if(j==15){c*=.84+.32*h2(vec2(sd*31.,sd*7.));c*=mix(.66,1.08,smoothstep(.0,.30,p.y));float v=1.-smoothstep(.0,.012,abs(p.x));c*=1.+.16*v*TR(.05);gl=.10;}
 else if(j==16){float r=n2(vec2(p.x*16.+2.*n2(p*vec2(5.,2.)),p.y*3.2)+sd);c*=.66+.52*r;c=mix(c,c*vec3(.72,.95,.62),.5*smoothstep(.55,.75,n2(q*1.7)));H=.020*r*TR(.10);}
 else if(j==17){gl=.92;vec2 uv=p/max(e+abs(p),.01);if(pr>.01){float on=pr;float sx=sin(uT*.35+sd*40.)*.55;float bd=1.-smoothstep(.0,.05,length((uv-vec2(sx,-.12))*vec2(1.,.72))-.20);bd=max(bd,(1.-smoothstep(0.,.06,abs(uv.x-sx)-.34))*(1.-smoothstep(-.52,-.46,uv.y)));bd*=step(.62,h2(vec2(sd*17.,2.)));float gd=.70+.30*smoothstep(-1.,1.,uv.y);float tk=smoothstep(.0,.04,abs(abs(uv.x)-.0)-(.62+.12*h2(vec2(sd,4.))));vec3 li=c2*gd*(1.-.62*bd);li=mix(li,li*vec3(.75,.42,.30)*(.8+.3*sin(uv.x*40.)),tk*.8);c=li*.28;nyl=on;c=li;gl=.12;}else{float g=smoothstep(.02,.0,abs(uv.x*.8+uv.y*.6-.25)-.10)+.6*smoothstep(.02,0.,abs(uv.x*.8+uv.y*.6+.12)-.03);c=c1*(.75+.25*uv.y)+vec3(.10,.12,.14)*g;}}
 else if(j==18){nyl=max(pr,.01);c=c1;}
 else if(j==20){float r=n2(vec2(p.x*60.,p.y*4.5)+sd*9.),ly=fract(p.y/.34+.12*n2(vec2(p.x*7.,floor(p.y/.34))));c*=(.66+.50*r)*mix(1.,.62+.42*ly,TR(.2));H=.016*r*TR(.05)+.02*(1.-ly)*TR(.2);}
 else if(j==21){vec2 b=p/.022;float k=TR(.022);c*=1.-.18*k*(step(.5,fract(b.x+.5*mod(floor(b.y),2.))));c*=.88+.2*n2(q*6.);H=.010*n2(q*5.);}
 else if(j==23){c*=.97+.05*n2(q*40.);}
 // usang bersama: lembap dari bawah, lelehan dari atas, tepi yang sering tersentuh
 for(int z4=0;z4<1&&au>.01&&e.y<50.&&j!=17&&j!=18&&j!=15&&j!=11;z4++){float dBawah=p.y>0.?e.y+2.*p.y:e.y;float dAtas=p.y>0.?e.y:e.y-2.*p.y;
  float lb=smoothstep(.55,.0,dBawah+.40*n2(vec2(q.x*3.,q.y*2.)));c=mix(c,c*vec3(.56,.54,.47),lb*min(au*1.3,1.)*.85);
  float ll=smoothstep(.50,.80,n2(vec2(q.x*7.,2.+sd)))*exp(-dAtas*1.5)*au;c=mix(c,c*vec3(.60,.57,.52),ll*.75);
  if(j==1||j==2||j==22||j==3){float t=smoothstep(.024,.0,ed-.012*n2(q*13.));c=mix(c,c*1.35+.03,t*.55*TR(.04));}}
}`;
// hanya cabang bahan yang dibutuhkan yang ikut dirakit. Kartu gambar tanpa GPU merakit jauh lebih cepat kalau rumusnya pendek
// penggambar tanpa GPU menghitung semua cabang if, juga yang salah. Karena itu bahan dibagi enam kelompok, masing-masing dengan rumus pendek
export function rakitPola(ids,nama='pola'){const S=GLSL_POLA,i0=S.indexOf('void pola('),i1=S.indexOf(' #define TR'),i2=S.indexOf(' // usang bersama'),kp=S.slice(i0,i1).replace('void pola(','void '+nama+'('),isi=S.slice(i1,i2),df=isi.slice(0,isi.indexOf('\n')+1),cb=isi.slice(df.length).split(/\n(?= else if\(j==)/).filter(c=>{const n=[...c.slice(0,c.indexOf('{')).matchAll(/j==(\d+)/g)].map(m=>+m[1]);return n.some(k=>ids.includes(k))}).map(c=>c.replace(/^ else if/,' if'));return kp+(nama==='pola'?df:'')+cb.join('\n')+'\n'+S.slice(i2)}
export const GLSL_BANTU=GLSL_POLA.slice(0,GLSL_POLA.indexOf('void pola('));
const SEMUA_=Object.values(POLA);
const DEK=`varying vec3 vW;varying vec4 vB,vU;varying vec3 vC2;`;
const NRM=`vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz+1e-5),Ew=normalize(cameraPosition-vW);`;
// bahan dunia. o: {pola,w2,aus,p,garis,hadap2} untuk benda lepas; o.cetak untuk geometri gabungan yang membawa datanya sendiri
export function bahan(w,o={}){const ct=!!o.cetak,m=new T.MeshToonMaterial({color:ct?'#fff':w,vertexColors:ct,side:o.hadap2||ct===2?T.DoubleSide:T.FrontSide,transparent:!!o.bening,map:o.map||null,emissive:o.emissive||'#000',emissiveIntensity:o.emissiveIntensity===undefined?1:o.emissiveIntensity});const id=typeof o.pola==='string'?POLA[o.pola]:o.pola||0,gr={value:o.garis===undefined?1:o.garis},U={uB:{value:new T.Vector4(id,o.benih||0,o.aus===undefined?.25:o.aus,o.p||0)},uW2:{value:C(o.w2||'#fff')},uG:gr};m.userData.U=U;m.userData.ids=o.ids;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,L,U);
  s.vertexShader=(ct?'attribute vec4 aB,aU;attribute vec3 aW;':'uniform vec4 uB;uniform vec3 uW2;')+DEK+'uniform float uT;uniform vec3 uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  ${ct?`vB=aB;vU=aU;vC2=aW;{float jj=floor(aB.x+.5);if(jj==15.&&aB.z>0.){float ph=dot(position.xz,vec2(.55,.4))+aB.y*6.;float g=sin(uT*1.5+dot(position.xz,uWind.xz)*-.22)*.5+.5;transformed+=uWind*aB.z*(.35+.65*g)*(.5+.5*sin(uT*2.6+ph))+vec3(0.,aB.z*.35*sin(uT*4.1+ph*2.),0.);}if(jj==11.&&aB.z>0.){float ph=position.x*1.7+position.z*1.3+aB.y*4.;float tp=clamp((aU.w>50.?1.:aU.w)-aU.y,0.,2.);transformed+=(uWind*(.35+.35*sin(uT*2.1+ph))+vec3(0.,.12*sin(uT*3.7+ph*1.7),0.))*aB.z*tp;}}`
  :`{vec3 sk=vec3(1.);vec3 ps=position;float sdi=uB.y;
  #ifdef USE_INSTANCING
  sk=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));sdi+=fract(sin(dot(vec2(float(gl_InstanceID),3.1),vec2(12.98,78.2)))*437.5);
  #else
  sk=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
  #endif
  ps*=sk;vec3 an=abs(normal);vB=vec4(uB.x,sdi,uB.z,uB.w);vC2=uW2;vec2 hh=vec2(99.);if(an.y>.6){vU=vec4(ps.xz,hh);}else if(an.x>an.z){vU=vec4(ps.zy,hh);}else{vU=vec4(ps.xy,hh);}
  ${o.kotak?'if(an.y>.6)vU.zw=sk.xz*.5;else if(an.x>an.z)vU.zw=sk.zy*.5;else vU.zw=sk.xy*.5;':''}}`}`)
   .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
  {vec4 q=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vW=(modelMatrix*q).xyz;}`);
  s.fragmentShader='layout(location=1) out highp vec4 pcN;uniform float uG,uMati;\n'+DEK+'\n'+s.fragmentShader.replace('void main() {',`#include <shadowmask_pars_fragment>\n${GLSL_CAHAYA}\n${GLSL_BANTU}${rakitPola(o.ids||(ct===true&&o.cetak===2?[11,13,15]:ct?SEMUA_:[id]))}\nvoid main() {float H_=0.,kilap_=0.,ny_=0.;`)
   .replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 cc;int jj=int(floor(vB.x+.5));for(int z7=0;z7<1&&jj==0;z7++){float bs=f2(vU.xy*1.7+vB.y*7.);cc=diffuseColor.rgb*(.90+.20*bs);}for(int z8=0;z8<1&&jj!=0;z8++)pola(jj,vU.xy,vU.zw-abs(vU.xy)*step(vU.zw,vec2(50.)),vB.y,vB.z,vB.w,diffuseColor.rgb,vC2,cc,H_,kilap_,ny_);diffuseColor.rgb=cc;}`)
   .replace(/#include <lights_toon_fragment>[\s\S]*?vec3 outgoingLight = [^;]+;/,`
  if(H_!=0.){vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 nn=normalize((vec4(normal,0.)*viewMatrix).xyz+1e-5);vec3 Nn0_=nn;float hx=dFdx(H_),hy=dFdy(H_);vec3 r1=cross(dy,nn),r2=cross(nn,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2);float lg=length(g)/max(abs(dt),1e-9);g*=min(1.,.75/max(lg,1e-4));nn=normalize(abs(dt)*nn-g+1e-9);if(!(dot(nn,nn)>.5))nn=Nn0_;normal=normalize((viewMatrix*vec4(nn,0.)).xyz);}
  ${NRM}
  float bs_=max(kilap_,uWet*(.25+.55*smoothstep(.6,1.,Nw.y)));vec3 al_=diffuseColor.rgb*(1.-.34*uWet*step(ny_,.001));float jd_=floor(vB.x+.5);
  vec3 outgoingLight=terangi(al_,Nw,vW,Ew,bs_,jd_==15.?.70:jd_==11.?.13:0.,getShadowMask(),0.)+totalEmissiveRadiance;if(ny_>0.)outgoingLight=diffuseColor.rgb*ny_*(1.-.94*uMati);`)
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\npcN=vec4(normalize(vNormal)*(gl_FrontFacing?1.:-1.)*.5+.5,uG);')};
 m.customProgramCacheKey=()=>'rupa'+(ct?1:0)+(o.kotak?1:0)+(o.map?1:0)+(ct?(o.cetak===2?'t':'p'+(o.ids||[]).join('_')):id);return m}
// benda bercahaya sendiri
export function nyala(w,k=1,o={}){const m=new T.MeshBasicMaterial({color:C(w).clone().multiplyScalar(k),...o});return dua(m)}
// menambahkan keluaran kedua (arah muka dan kekuatan garis) ke bahan bawaan
export function dua(m,g=0){const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f&&f(s,r);s.fragmentShader='layout(location=1) out highp vec4 pcN;\n'+s.fragmentShader.replace(/}\s*$/,`pcN=vec4(.5,.5,1.,${g.toFixed(1)});}`)};m.customProgramCacheKey=()=>'dua'+g+m.type;return m}
export const DUA_AWAL='layout(location=1) out highp vec4 pcN;\n';
