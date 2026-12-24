import * as THREE from 'three';
import { DERAU, KABUT } from './atmosfer.js';
// Langit: gradasi, awan berlapis, bintang, dan cakram bulan/matahari yang menjadi alasan arah cahaya tepi.
export function langit(L, U, { malam }) {
  const c = (x) => ({ value: new THREE.Color(x) }), b = L.bulan ?? {}, dir = new THREE.Vector3(...(b.arah ?? L.glowDir)).normalize();
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: U.uT, uKb: U.uKb, uKbW: U.uKbW, uKbN: U.uKbN, uLpW: U.uLpW, uLp: U.uLp, z: c(L.zenith), h: c(L.horizon), s: c(L.glow), sd: { value: new THREE.Vector3(...L.glowDir).normalize() }, bd: { value: dir }, bw: c(b.warna ?? '#fff'), br: { value: b.besar ?? 0 }, st: { value: L.bintang ?? (malam ? 0.5 : 0) }, aw: { value: L.awan ?? 0.55 }, env: { value: 0 } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;uniform vec3 z,h,s,sd,bd,bw;uniform float st,br,aw,uT,env;${DERAU}${KABUT}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(h,z,pow(smoothstep(0.,.36,y),.75));float g=max(dot(d,sd),0.);c+=s*(pow(g,6.)*.4+pow(g,40.)*.5);
    float k=0.;if(d.y>.005){vec2 p=d.xz/(d.y+.16)*vec2(.8,1.7)+uT*vec2(.012,.004);float f=aN(p)*.5+aN(p*2.1+3.)*.27+aN(p*4.4+7.)*.15+aN(p*9.)*.08;k=smoothstep(.47,.74,f)*smoothstep(0.,.1,d.y)*aw;float tp=smoothstep(.47,.74,aN((p+bd.xz*.12))*.5+aN((p+bd.xz*.12)*2.1+3.)*.27+.12);c=mix(c,mix(mix(h,z,.35)*.85,mix(h,s,.6)*1.25,1.-tp*.8),k);}
    if(st>0.){vec3 p=d*150.;vec3 i=floor(p);float r=aH(i.xy+i.z*7.3);c+=st*(1.-k)*step(.9955,r)*smoothstep(.42,.1,length(fract(p)-.5))*(.7+.3*sin(uT*3.+r*900.))*vec3(1.,.95,.85)*smoothstep(.02,.2,d.y);}
    if(br>0.){float a=acos(clamp(dot(d,bd),-1.,1.));vec2 q=d.xy*60.;c+=bw*(smoothstep(br,br*.93,a)*(2.1-.7*aN(q))*(1.-.6*k)+.35*exp(-a*a/(br*br*14.))+.12*exp(-a/(br*7.)));}
    gl_FragColor=vec4(env>0.?c:kabut(c,cameraPosition+d*70.),1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(110, 48, 32), m); o.name = 'langit'; o.frustumCulled = false; return o;
}
