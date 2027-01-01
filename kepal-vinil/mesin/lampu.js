// Penggambar baru: nada dari cahaya asli + bayangan, celah gelap, cahaya tepi, garis dari bentuk, lalu olah warna.
import * as THREE from './three/three.module.js';
const N3=`float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}`;
const kosong=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);kosong.needsUpdate=true;
let nid=1;
export const U={sunD:{value:new THREE.Vector3(-.5,.7,.6).normalize()},sun:{value:new THREE.Color(1.15,1.05,.95)},amb:{value:new THREE.Color(.5,.5,.7)},rimD:{value:new THREE.Vector3(.8,.3,-.6).normalize()},rim:{value:new THREE.Color(1,.8,.6)},SM:{value:null},LM:{value:new THREE.Matrix4()},kab:{value:new THREE.Vector4(.6,.6,.8,0)},kab0:{value:12},cp:{value:new THREE.Vector3()},gaya:{value:0},lamp:{value:[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]},lampC:{value:[new THREE.Color(),new THREE.Color()]}};
// o: c warna, s warna sisi gelap (pengali), jenis: 0 kain 1 kulit 2 rambut 3 mengkilap 4 latar, em, map muka, pola
export function bahan(o={}){const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:o.sisi??THREE.FrontSide,vertexColors:false,defines:{VC:o.vc?1:0},uniforms:{...U,col:{value:new THREE.Color(o.c||'#888')},gel:{value:new THREE.Color(o.s||'#6a5f9a')},jenis:{value:o.jenis||0},em:{value:o.em||0},id:{value:o.id??(nid=nid%4000+1)},map:{value:o.map||kosong},muka:{value:o.map?1:0},MK:{value:new THREE.Vector4(...(o.mk||[.32,.64,.1,.05]))},garis:{value:o.garis??1},pola:{value:o.pola||0},c2:{value:new THREE.Color(o.c2||'#000')},sk:{value:o.sk||1}},
 vertexShader:`in vec3 p0;in float ao;in vec3 vc;out vec3 P,N,Q,C;out float A;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;Q=p0;A=ao;C=vc;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;layout(location=0)out vec4 g0;layout(location=1)out vec4 g1;in vec3 P,N,Q,C;in float A;uniform vec3 col,gel,sunD,sun,amb,rimD,rim,cp,c2;uniform vec4 kab,MK;uniform float kab0,em,id,garis,sk;uniform int jenis,gaya,muka,pola;uniform sampler2D SM,map;uniform mat4 LM;uniform vec4 lamp[2];uniform vec3 lampC[2];${N3}
float byg(vec3 p,vec3 n){vec4 q=LM*vec4(p+n*.035,1.);vec3 u=q.xyz*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 1.;float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=step(u.z-.0012,texture(SM,u.xy+vec2(x,y)/float(textureSize(SM,0).x)).r);return s/9.;}
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 V=normalize(cp-P),c=VC==1?C:col;float ao=clamp(A,0.,1.);
 if(pola==1){vec2 b=P.xy*vec2(1.6,3.2)*sk;if(abs(n.x)>.6)b=P.zy*vec2(1.6,3.2)*sk;if(abs(n.y)>.6)b=P.xz*sk;b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);c=mix(c*(.86+.24*h1(vec3(floor(b),1.))),c2,step(.455,max(f.x,f.y*.98)));}
 if(pola==2){vec2 b=P.xz*sk;vec2 f=abs(fract(b)-.5);c=mix(c*(.94+.10*h1(vec3(floor(b),2.))),c2,step(.488,max(f.x,f.y)));}
 if(pola==3){c=mix(c,c2,smoothstep(.52,.56,fb(P*sk)));}
 if(pola==4){c=mix(c,c2,step(.5,fract((P.x+P.y)*sk)));}
 if(pola==5){
   float x=abs(Q.x), y=Q.y;
   vec3 trim=sk<1.5?vec3(.99,.80,.50):vec3(1.,.51,.036);
   if(Q.z>.14){
     float edge=x-(.235+.032*sin(y*4.));
     c=mix(c,c2,1.-smoothstep(-.006,.006,edge));
     if(abs(edge)<.019)c=col*.25;
     if(abs(edge-.031)<.010)c=trim;
     if(edge<-.025 && abs(y-.48-.8*x*x)<.028)c=col*.5;
     vec2 a=vec2(Q.x-.37,y-.24);
     if(abs(a.x)<.069 && abs(a.y)<.088){
       c=col*.25;
       if(abs(abs(a.y-.52*abs(a.x)+.012)-.033)<.017)c=trim;
     }
   }else if(Q.z<-.17){
     float mark=Q.y-.44*abs(Q.x);
     if(x<.26 && abs(abs(mark-.14)-.076)<.042)c=trim;
   }
   if(y<-.245 && abs(Q.z)>.1)c*=.65;
   if(abs(y+.267)<.013)c=trim;
   if(Q.z>.12){
    float diag=Q.x+.63*y;
    if(sk==2.){if(y>.12+.47*x)c=col*.69;if(abs(y-.12-.47*x)<.026)c=trim;}
    if(sk==3.){c=col*.32;if(abs(diag)<.16)c=col;if(abs(diag-.16)<.015)c=vec3(.61,1.,.9);}
    if(sk==4.){c=col*(.71+.26*smoothstep(.01,.04,abs(mod(y+.05,.18)-.09)));if(x<.022)c=vec3(.11,.04,.02);if(abs(x-.28)<.12&&abs(y+.11)<.076)c=col*.4;}
    if(sk==5.){c=col*.4;if(y>.11+.54*x)c=col;if(abs(y-.11-.54*x)<.027)c=trim;if(abs(x-.20)<.035)c=col*.15;}
    if(sk==6.){c=col;if(abs(Q.x-.06)<.015)c=trim;if(abs(Q.x+.045)<.032&&abs(mod(y+.1,.18)-.09)<.031)c=trim;}
    if(sk==7.){c=col;if(y<.09 && y>-.19 && x<.27+.32*(.09-y))c*=.68;if(abs(diag-.06)<.057)c=vec3(.02,.038,.10);}
    if(sk==8.){if(abs(diag-.06)<.056)c=vec3(.02,.038,.10);if(abs(y-.23)<.04&&abs(Q.x-.34)<.092)c=vec3(.9,.045,.015);}
    if(sk==9.){c=col;if(abs(x-.19)<.14&&abs(abs(y-.48*x-.06)-.09)<.041)c=c2;}
    if(sk==10.){if(abs(x-.35)<.065&&abs(y-.17)<.07)c=trim;if(abs(y-.14-.4*x)<.021)c=trim;}
   }
 }
 if(muka==1&&Q.z>MK.w){vec2 u=vec2(0.5+atan(Q.x/MK.x,Q.z/(MK.x*.9))*.268,(Q.y-MK.z)/MK.y);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=texture(map,u);c=mix(c,t.rgb,t.a);}}
 float nl=dot(n,sunD),s=byg(P,n),l;vec3 o;vec3 g=gel;
 float br=gaya==1?(fb(P*vec3(5.,2.2,5.))-.5)*.34:0.;
 float w=jenis==1?.035:.02;
 if(gaya==2||gaya==3){ // mainan dan balok: terang lembut
  l=smoothstep(-.18,.75,nl)*mix(.0,1.,s);o=c*(mix(g*.62,vec3(1.),l)*mix(vec3(1.),sun,l))*mix(.42,1.,ao)+c*amb*.28*(n.y*.5+.5)*ao;
  vec3 h=normalize(V+sunD);float sp=pow(max(dot(n,h),0.),gaya==2?90.:38.);if(jenis!=4)o+=sun*(gaya==2?(jenis==1?.093*pow(sp,.4):jenis==2?.31*sp:.15*sp):sp*.22)*s;
  if(gaya==2&&jenis!=4){vec3 R=reflect(-V,n);float kotak=smoothstep(.02,.06,.34-abs(R.x+.35))*smoothstep(.02,.06,.26-abs(R.y-.55))*step(0.,R.z);o+=vec3(1.,.98,.95)*kotak*(jenis==1?.026:jenis==2?.085:.021);o+=c*pow(1.-max(dot(n,V),0.),3.)*.35;}
 }else{
  l=smoothstep(.10-w,.10+w,nl*mix(.70,1.,ao)+br)*smoothstep(.35,.65,s+br*.6);float l2=smoothstep(.62-w,.62+w,nl+br);
  vec3 dk=c*g*mix(.62,1.,smoothstep(.25,.62,ao+br*.5));o=mix(dk,c*sun*mix(.93,1.05,l2),l);o+=c*amb*.16*(n.y*.5+.5);
  if(jenis==1){float t=smoothstep(.0,.10,nl)*(1.-smoothstep(.10,.26,nl))*s;o+=vec3(.20,.03,.0)*t*.8;}
  if(jenis==2){float a=dot(n,normalize(sunD+V*.8+vec3(0.,.4,0.)));float tr=max(c.r,max(c.g,c.b));o+=c*mix(3.2,.55,smoothstep(.03,.4,tr))*smoothstep(.90,.93,a+(n3(Q*vec3(22.,3.,22.))-.5)*.10)*s*.55+vec3(.05,.05,.09)*smoothstep(.90,.93,a)*s;}
  if(jenis==3){vec3 h=normalize(V+sunD);o+=sun*smoothstep(.93,.95,dot(n,h))*.5*s;}
 }
 for(int i=0;i<2;i++)if(lamp[i].w>0.){vec3 d=lamp[i].xyz-P;float q=length(d);float a=max(dot(n,d/q),0.);a=gaya<2?smoothstep(.12,.2,a+br*.6)*.8:a;o+=c*lampC[i]*a*lamp[i].w/(1.+q*q*.12);}
 if(jenis!=4){float fr=1.-max(dot(n,V),0.);float r=smoothstep(.02,.2,dot(n,rimD))*(gaya<2?smoothstep(.55,.62,fr+br*.4):pow(fr,2.2));o+=rim*(c*.75+.18)*r*mix(.4,1.,ao)*(muka==1?.55:1.);}
 o+=c*em;float D=distance(cp,P);o=mix(o,kab.rgb,kab.w*(1.-exp(-max(0.,D-kab0)*.055)));
 g0=vec4(o,garis);g1=vec4(n,id+min(D,199.)/200.);}`});return m}
export function gambar(R,S,cam,W,H,L){const ss=L.ss||2,w=W*ss,h=H*ss,HF={type:THREE.HalfFloatType};
 const sm=new THREE.WebGLRenderTarget(L.shadow||3072,L.shadow||3072,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});const lc=new THREE.OrthographicCamera(-1,1,1,-1,.1,80),lu=L.luas||9,ct=new THREE.Vector3(...(L.pusat||[0,3,0]));Object.assign(lc,{left:-lu,right:lu,top:lu,bottom:-lu});lc.position.copy(ct).addScaledVector(U.sunD.value,40);lc.lookAt(ct);lc.updateProjectionMatrix();lc.updateMatrixWorld();
 S.overrideMaterial=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:2,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(gl_FragCoord.z);}'});
 const sem=[];S.traverse(e=>{if(e.userData.tanpaBayang&&e.visible){e.visible=false;sem.push(e)}});R.setClearColor(0xffffff,1);R.setRenderTarget(sm);R.clear();R.render(S,lc);S.overrideMaterial.dispose();S.overrideMaterial=null;sem.forEach(e=>e.visible=true);
 U.SM.value=sm.texture;U.LM.value.multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);U.cp.value.copy(cam.position);
 const gb=new THREE.WebGLRenderTarget(w,h,{count:2,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});R.setClearColor(0x000000,0);R.setRenderTarget(gb);R.clear();R.render(S,cam);
 const cv=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qd.frustumCulled=false;cv.add(qd);
 const pas=(f,u,t)=>{qd.material.dispose();qd.material=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,uniforms:u,vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;in vec2 v;out vec4 o;'+N3+f});R.setRenderTarget(t);R.render(cv,oc)};
 const T=(a,b,o={})=>new THREE.WebGLRenderTarget(a,b,{...HF,...o}),a1=T(w,h),b1=T(W/2|0,H/2|0),b2=T(W/2|0,H/2|0);
 pas(`uniform sampler2D G,M;uniform vec2 rs;uniform float lb,asp;uniform vec3 tn;${L.langit}
 void main(){vec4 c=texture(G,v),m=texture(M,v);float i0=floor(m.w),d0=fract(m.w)*200.;vec3 col=i0<.5?langit(vec2((v.x-.5)*asp+.5,v.y)):c.rgb;float e=0.,gz=0.;if(i0<.5)d0=300.;if(lb==0.){o=vec4(col,1.);return;}float L=lb*clamp(16./max(d0,5.),.5,1.7);
  for(int k=0;k<12;k++){float a=float(k)*.5236;vec2 u=v+vec2(cos(a),sin(a))*L/rs;vec4 q=texture(M,u);float i1=floor(q.w),d1=i1<.5?300.:fract(q.w)*200.;float g1=texture(G,u).a;
   if(i1!=i0){if(d1>d0-.02||i0<.5){e+=1.;}gz=max(gz,g1);}else if(i0>.5){if(d1-d0>.10+d0*.004)e+=1.;else if(dot(q.xyz,m.xyz)<.35)e+=.6;}}
  gz=max(gz,i0<.5?0.:c.a);e=smoothstep(2.2,4.2,e)*gz;vec3 tk=mix(tn,col*tn*1.2,.35);o=vec4(mix(col,tk,e),1.);}`,{G:{value:gb.textures[0]},M:{value:gb.textures[1]},rs:{value:new THREE.Vector2(w,h)},lb:{value:(L.garis??1.6)*ss*H/1600},asp:{value:W/H},tn:{value:new THREE.Color(L.tinta||'#1a1020')}},a1);
 pas(`uniform sampler2D A;void main(){vec3 c=vec3(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++)c+=texture(A,v+vec2(x,y)*.0008).rgb;c/=25.;o=vec4(max(c-${(L.ambang??.95).toFixed(2)},0.),1.);}`,{A:{value:a1.texture}},b1);
 for(let i=0;i<3;i++){const r=(2+i*3);for(const[d,s,t]of[[[1,0],b1,b2],[[0,1],b2,b1]])pas(`uniform sampler2D A;uniform vec2 d;void main(){vec3 c=vec3(0.);float k=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);c+=texture(A,v+d*float(i)).rgb*g;k+=g;}o=vec4(c/k,1.);}`,{A:{value:s.texture},d:{value:new THREE.Vector2(d[0]*r/(W/2),d[1]*r/(H/2))}},t)}
 R.setSize(w,h,false);
 pas(`uniform sampler2D A,B;uniform float asp;uniform vec2 rs;${L.akhir||'vec3 akhir(vec3 c,vec2 u,vec2 p){return c;}'}
 vec3 tone(vec3 x){return clamp((x*(2.2*x+.10))/(x*(1.95*x+.55)+.12),0.,1.);}
 void main(){vec3 c=texture(A,v).rgb+texture(B,v).rgb*${(L.mekar??.5).toFixed(2)};c=akhir(c,v,gl_FragCoord.xy);${L.tone===0?'':'c=mix(c,tone(c),.55);'}float vg=length((v-.5)*vec2(.9,.8));c*=1.-${(L.vinyet??.35).toFixed(2)}*smoothstep(.35,.85,vg);c+=(h1(vec3(gl_FragCoord.xy,1.))-.5)*${(L.butir??.02).toFixed(3)};c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c,1.);}`,{A:{value:a1.texture},B:{value:b1.texture},asp:{value:W/H},rs:{value:new THREE.Vector2(w,h)}},null);
 const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(R.domElement,0,0,W,H);[sm,gb,a1,b1,b2].forEach(t=>t.dispose());qd.material.dispose();qd.geometry.dispose();return k}
