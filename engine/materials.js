import * as THREE from 'three';
const NOISE = `
varying vec3 vP;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
uniform vec3 uBare,uCA,uCB; uniform float uBump,uWear;`;
// Tiap permukaan mengisi: h (tinggi, meter), col (warna), rgh (kekasaran)
const SURF = {
  kayu: `float g=vn(q*vec3(34.,3.,34.)+fbm(q*5.)*3.); float fi=vn(q*vec3(210.,9.,210.)); float ch=vn(q*vec3(17.,12.,17.));
    h=(.0011*g+.0003*fi+.0045*ch); float w=smoothstep(.6,.66,fbm(q*vec3(26.,8.,26.)+3.))*uWear;
    col=mix(col,uBare*(.75+.5*g),w*.85); col*=.8+.26*g+.12*fi; rgh=mix(rgh,.8,w)+.12*(g-.5);`,
  lempung: `float a=fbm(q*9.); vec3 c=floor(q*13.)+.5; vec3 r=vec3(h31(c),h31(c+9.),h31(c+17.))-.5; float d=length(q*13.-c-r*.5);
    float pr=sin(d*42.+a*5.)*smoothstep(.55,.15,d)*step(.5,h31(c+3.)); float m=vn(q*70.);
    h=.006*a+.00022*pr+.0004*m; col*=.88+.22*a+.03*m; rgh+=.15*(a-.5);`,
  felt: `float a=vn(q*330.),b=vn(q*vec3(150.,150.,150.)+7.); float c=fbm(q*22.); float fb=vn(vec3(q.x*90.+c*9.,q.y*420.,q.z*90.));
    h=.0005*a+.0006*b+.0004*fb+.0018*c; col*=.72+.2*a+.2*b+.18*fb; rgh=1.;`,
  polos: `h=0.;`,
};
const PATTERN = {
  // lurik: garis vertikal, sengaja bukan batik seperti benchmark
  lurik: `float an=atan(vP.x,vP.z)*3.18; float s=fract(an); float s2=fract(an*2.+.2); col=mix(col,uCA,smoothstep(.03,.0,abs(s-.5)-.09)); col=mix(col,uCB,smoothstep(.02,.0,abs(s-.18)-.03)); col=mix(col,uCB,smoothstep(.02,.0,abs(s-.82)-.03));`,
  lurikLengan: `float s=fract(vP.y*2.6); col=mix(col,uCA,smoothstep(.03,.0,abs(s-.5)-.09)); col=mix(col,uCB,smoothstep(.02,.0,abs(s-.18)-.03)); col=mix(col,uCB,smoothstep(.02,.0,abs(s-.82)-.03));`,
  ikat: `float an=atan(vP.x,vP.z); vec2 c=vec2(an*4.2,(vP.y)*17.); float z=abs(fract(c.y+abs(fract(c.x)-.5)*1.3)-.5); col=mix(col,uCA,smoothstep(.13,.09,z)); vec2 k=abs(fract(c*vec2(1.,.5))-.5); col=mix(col,uCB,smoothstep(.13,.1,k.x+k.y));`,
};
export function surface(kind, color, o = {}) {
  const M = kind === 'felt' ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new M({ color, roughness: o.rough ?? { kayu: 0.52, lempung: 0.62, felt: 1, polos: 0.35 }[kind], metalness: o.metal ?? 0, side: o.side ?? THREE.FrontSide, envMapIntensity: o.env ?? (kind === 'felt' ? 0.25 : 0.7) });
  if (kind === 'felt') { m.sheen = 0.7; m.sheenRoughness = 0.7; m.sheenColor = new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.35); }
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.glow ?? 1; }
  const U = { uBare: { value: new THREE.Color(o.bare ?? '#d9a066') }, uCA: { value: new THREE.Color(o.a ?? '#fff') }, uCB: { value: new THREE.Color(o.b ?? '#000') }, uBump: { value: o.bump ?? 1 }, uWear: { value: o.wear ?? 0.5 } };
  const f = o.freq ?? 1;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vP=position; ${o.fixed ? `
      #ifdef USE_INSTANCING
        vP=mat3(instanceMatrix)*vP+instanceMatrix[3].xyz*3.7;
      #else
        vP+=modelMatrix[3].xyz*3.7;
      #endif` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + '\nfloat gH; float gR;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=${o.axis === 'x' ? 'vP.yxz' : o.axis === 'z' ? 'vP.xzy' : 'vP'}*${f.toFixed(3)}; float h=0.; float rgh=roughness; vec3 col=diffuseColor.rgb; ${o.pattern ? '{' + PATTERN[o.pattern] + '}' : ''} ${SURF[kind]} diffuseColor.rgb=col; gH=h*uBump/${f.toFixed(3)}; gR=rgh; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.05,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1)*faceDirection;
        vec3 gr=sign(det)*(dFdx(gH)*R1+dFdy(gH)*R2); normal=normalize(abs(det)*normal-gr); }`);
  };
  m.customProgramCacheKey = () => [kind, o.pattern, o.fixed, o.axis, f].join('|');
  return m;
}

// Satu material untuk ribuan potongan yang digabung (engine/world/gabung.js): warna, serat, aus, kasar, dan logam dibawa verteks, jadi satu draw call.
// aP = titik serat (sudah diputar sesuai arah serat), aW = (aus; <0 berarti tanpa serat, kasar, logam; <0 berarti menyala sekuat |nilai| x glow).
export function surfaceGabung({ bare = '#c99258', side = THREE.FrontSide, env = 0.7, glow = { value: 1 } } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: 1, metalness: 1, side, envMapIntensity: env }), U = { uBare: { value: new THREE.Color(bare) }, uCA: { value: new THREE.Color() }, uCB: { value: new THREE.Color() }, uBump: { value: 1 }, uWear: { value: 1 }, uNyala: glow };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aP,aW; varying vec3 vP,vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=aP; vA=aW;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + '\nvarying vec3 vA; uniform float uNyala; float gH; float gR;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=vP; float h=0.,rgh=vA.y; vec3 col=diffuseColor.rgb; if(vA.x>=0.&&vA.z>=0.){ float jl=smoothstep(7.5,13.,vViewPosition.z); vec3 cj=col*(.86+.26*vn(q*vec3(17.,3.,17.))); if(jl<1.){ ${SURF.kayu.replaceAll('uWear', 'vA.x')} } h*=1.-jl; rgh=mix(rgh,vA.y,jl); col=mix(col,cj,jl); } diffuseColor.rgb=col; gH=h; gR=rgh; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=max(vA.z,0.);')
      .replace('#include <emissivemap_fragment>', 'if(vA.z<0.){ totalEmissiveRadiance+=diffuseColor.rgb*(-vA.z)*uNyala; diffuseColor.rgb*=.35; }')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1)*faceDirection;
        vec3 gr=sign(det)*(dFdx(gH)*R1+dFdy(gH)*R2); normal=normalize(abs(det)*normal-gr); }`);
  };
  m.customProgramCacheKey = () => 'gabung';
  return m;
}
