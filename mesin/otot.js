// Anatomi berprofil. Anggota badan bukan kapsul: tiap ketinggian punya jari-jari sendiri untuk sisi depan, belakang, luar, dan dalam.
// Satuan: 1 = tinggi kepala, orang sekitar 7,3. Angka dasar = laki-laki muda sehat; kelas badan mengalikan dan menggembungkan bagian otot saja, sendi tetap ramping.
import {V} from './pahat.js';
// baris: [u, depan, belakang, luar, dalam, seberapa ikut otot]
export const PROFIL={
 atas:[[0,.185,.185,.165,.17,.2],[.22,.212,.208,.195,.190,.7],[.45,.238,.222,.195,.188,1],[.62,.228,.218,.185,.18,.95],[.82,.185,.188,.172,.172,.4],[1,.158,.168,.172,.176,.1]],
 bawah:[[0,.160,.165,.176,.172,.1],[.12,.180,.170,.200,.184,.6],[.27,.188,.175,.208,.192,1],[.48,.166,.158,.180,.172,.7],[.72,.122,.124,.146,.142,.2],[.90,.100,.104,.132,.130,0],[1,.098,.102,.132,.132,0]],
 paha:[[0,.350,.360,.315,.285,.4],[.18,.385,.375,.348,.300,.8],[.42,.385,.345,.340,.280,1],[.66,.335,.298,.292,.252,.9],[.84,.282,.262,.262,.268,.7],[.95,.250,.236,.244,.248,.2],[1,.222,.208,.216,.220,0]],
 betis:[[0,.212,.200,.212,.214,0],[.05,.228,.224,.236,.236,.1],[.12,.218,.256,.242,.238,.4],[.26,.198,.312,.268,.256,1],[.38,.186,.308,.250,.268,1],[.58,.162,.228,.196,.200,.6],[.80,.138,.158,.152,.152,.1],[1,.140,.156,.152,.152,0]],
 // y dari pangkal leher ke bawah: setengah lebar luar = dalam
 rusuk:[[-.06,.17,.20,.24,.24,.3],[-.22,.25,.30,.46,.46,.5],[-.42,.36,.37,.60,.60,.6],[-.70,.440,.40,.665,.665,.7],[-1.0,.435,.39,.645,.645,.5],[-1.35,.375,.335,.565,.565,.15],[-1.60,.355,.327,.538,.538,0],[-1.70,.322,.295,.505,.505,0]],
 pinggul:[[.78,.322,.295,.505,.505,0],[.68,.352,.325,.532,.532,0],[.50,.365,.345,.548,.548,0],[.22,.378,.395,.595,.595,.1],[-.02,.370,.430,.650,.650,.2],[-.20,.330,.420,.640,.640,.2]]};
// batang(a,b,depan,luar,profil,{r,skala,otot,u0,u1}) -> satu bentuk SDF di sepanjang tulang a-b
export function batang(a,b,depan,luar,P,{r=0,skala=1,lebar=skala,otot=0,gembung=.17,u0=0,u1=1,tutup=.75,...o}={}){
 const d=b.clone().sub(a),l=d.length();d.divideScalar(l);const f=depan.clone().addScaledVector(d,-depan.dot(d)).normalize(),s=luar.clone().addScaledVector(d,-luar.dot(d)).addScaledVector(f,-luar.dot(f)).normalize();
 const n=40,T=new Float32Array((n+1)*4),B=P[0][0],E=P[P.length-1][0];let R=0;
 for(let i=0;i<=n;i++){const u=B+(E-B)*(u0+(u1-u0)*i/n),up=E>B;let k=0;while(k<P.length-2&&(up?u>P[k+1][0]:u<P[k+1][0]))k++;const p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)],w=(u-p1[0])/(p2[0]-p1[0]),h=j=>{const m1=(p2[j]-p0[j])/((p2[0]-p0[0])||1)*(p2[0]-p1[0]),m2=(p3[j]-p1[j])/((p3[0]-p1[0])||1)*(p2[0]-p1[0]),w2=w*w,w3=w2*w;return(2*w3-3*w2+1)*p1[j]+(w3-2*w2+w)*m1+(3*w2-2*w3)*p2[j]+(w3-w2)*m2},g=1+(otot<0?otot*.35:otot)*gembung*h(5);// orang kurus tetap berbentuk: yang menipis seluruh anggota badan, bukan perut ototnya saja
  for(let j=0;j<4;j++){const v=h(j+1)*g*(j<2?skala:lebar)+r;T[i*4+j]=v;R=Math.max(R,v)}}
 const A=a.clone().addScaledVector(d,l*u0),L=l*(u1-u0),C=A.clone().addScaledVector(d,L),X=A.x,Y=A.y,Z=A.z,[dx,dy,dz,fx,fy,fz,sx,sy,sz]=[d.x,d.y,d.z,f.x,f.y,f.z,s.x,s.y,s.z];
 return{k:.06,...o,lo:[0,1,2].map(i=>Math.min(A.getComponent(i),C.getComponent(i))-R),hi:[0,1,2].map(i=>Math.max(A.getComponent(i),C.getComponent(i))+R),d(x,y,z){x-=X;y-=Y;z-=Z;const h=x*dx+y*dy+z*dz,F=x*fx+y*fy+z*fz,S=x*sx+y*sy+z*sz,q=Math.min(1,Math.max(0,h/L))*n,i=Math.min(n-1,q|0),w=q-i,e=i*4,jf=F>0?0:1,js=S>0?2:3,rf=T[e+jf]+(T[e+4+jf]-T[e+jf])*w,rs=T[e+js]+(T[e+4+js]-T[e+js])*w,x0=h<0?h:h>L?h-L:0,rc=Math.min(rf,rs)*tutup;
  const p=F/rf,t=S/rs,c=x0/rc,k0=Math.sqrt(p*p+t*t+c*c);if(k0<1e-4)return-Math.min(rf,rs);const p2=p/rf,t2=t/rs,c2=c/rc;return k0*(k0-1)/Math.sqrt(p2*p2+t2*t2+c2*c2)*.96}}}
