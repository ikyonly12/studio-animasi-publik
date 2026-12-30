import * as T from './three/three.module.js'
import {rng} from './pahat.js'
import {bahan} from './lampu.js'
export const ATAP={
 langit:'vec3 langit(vec2 u){return vec3(1.,.51,.22)*(.62*exp(-10.*distance(u,vec2(.68,.72)))+1.4*(1.-smoothstep(.039,.042,distance(u,vec2(.68,.72)))))+mix(vec3(1.,.51,.19),mix(vec3(.31,.18,.43),vec3(.03,.09,.27),u.y),smoothstep(.27,.92,u.y));}',
 sun:['#ffdfbc',1.34],amb:'#849bff',rim:['#84f3ff',1.65],kab:['#ac799d',.72],tinta:'#151932'
}
export function atap(S,frame=0){
 const r=rng(758)
 function part(g,x,y,z,c,em=0,o={}){
  g.setAttribute('p0',g.attributes.position)
  g.setAttribute('ao',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1))
  const m=new T.Mesh(g,bahan({jenis:4,c,em,s:'#5e628f',...o}));m.position.set(x,y,z);S.add(m);return m
 }
 const B=(x,y,z,w,h,d,...a)=>part(new T.BoxGeometry(w,h,d),x,y,z,...a)
 const pipe=(x,y,z,w,h,c)=>part(new T.CylinderGeometry(w,w,h,32),x,y,z,c)
 const ink='#162441',metal='#3a5674',gold='#ffc680'
 B(0,-.25,-3,54,.5,60,'#586487',0,{pola:2,c2:'#414e6e',sk:.35})
 for(const side of [-1,1]){
  B(side*4,.006,0,.09,.012,18,'#edc484')
  for(let i=0;i<10;i++)B(side*3.65,.008,4-i*.95,.32,.014,.065,'#d7b188')
 }
 B(0,.25,-7,42,.5,.58,metal)
 for(let i=-10;i<=10;i++){
  B(i*2,.99,-7,.078,2.5,.09,ink)
  for(let j=1;j<5;j++) B(i*2+j*.4,1.29,-7,.028,1.61,.032,metal)
 }
 for(const y of [.51,2.13,2.26])B(0,y,-7,42,.066,.082,ink)
 for(let row=0;row<2;row++)for(let i=-6;i<=6;i++){
  const x=i*5.6+r()*1.7,z=-15-row*11-r()*6,h=2+r()*8+row*3
  B(x,h/2-3,z,5,h+6,4,[ink,metal,'#484268','#343552'][i*i%3])
  B(x,h+.1,z,5.15,.2,4.1,ink); B(x-.8,h+.42,z,1.6,.8,1.3,metal)
  if(i%2===0){B(x,h+1.4,z,.065,2.9,.065,ink);B(x,h+2.86,z,.13,.14,.13,'#ff6353',1.7)}
  for(let j=0;j<Math.floor(h/1.15);j++)for(let k=-2;k<=2;k++){
   const on=r()<.23
   B(x+k*.86,h-.69-j*1.15,z+2.02,.61,.53,.06,on?gold:'#223050',on?.46:0)
  }
 }
 for(const x of [-5.9,6.8]){
  const z=-5.6
  for(const s of [-1,1])B(x+s*.89,1.6,z,.18,3.2,.23,ink)
  B(x,3,z,2.9,.2,2.5,metal)
  pipe(x,4.25,z,1.23,2.42,'#924752')
  for(const y of [3.13,3.63,4.88,5.41])pipe(x,y,z,1.27,.085,ink)
  pipe(x,5.57,z,.62,.26,metal)
  for(let i=0;i<9;i++)B(x+.85,.3+i*.38,z+1.35,.64,.059,.06,metal)
  for(const s of [.53,1.17])B(x+s,1.84,z+1.35,.06,3.68,.06,ink)
 }
 for(let i=0;i<3;i++){
  const x=-3.4+i*.86
  B(x,4.35,-8,.82,.52,.045,['#ce4952','#eeaf54','#296da3'][i]).rotation.z=.1-i*.07+.1*Math.sin(frame*.34+i)
 }
 // Rooftop practice court and distant commuter line
 for(const x of [-3.6,3.6]){
  B(x,.27,-4.4,1.7,.54,.78,ink)
  B(x,.586,-4.4,1.84,.1,.82,'#994e3b')
  for(const dx of [-.46,.46])B(x+dx,.29,-3.99,.075,.48,.05,metal)
  B(x,.31,-3.973,.23,.11,.04,gold)
 }
 for(const x of [-2.7,2.7]){
  B(x,.009,0,.054,.015,8.6,'#fae3b7')
  B(x*.9,.01,-3.91,.61,.014,.065,'#fae3b7')
 }
 B(0,.92,-13,35,.35,1.3,ink)
 for(let k=-3;k<4;k++){
  const x=k*4.02-4+frame*.068
  B(x,1.65,-13,3.95,1.1,1.12,'#626b89')
  B(x,1.42,-12.422,3.94,.117,.05,'#c3513c')
  for(let i=-2;i<=2;i++)B(x+i*.71,1.8,-12.42,.53,.36,.05,'#ffd299',.46)
  B(k*6,.4,-13,.48,.8,.6,metal)
 }
 const mast=-3.35
 for(const side of [-1,1])B(mast+side*.65,5.85,-12,.095,5.2,.115,ink).rotation.z=-side*.155
 for(let j=0;j<5;j++)B(mast,4+j*.88,-12,1.89-j*.27,.072,.09,ink)
 B(mast,8.92,-12,.08,1.42,.08,ink)
 B(mast,9.68,-12,.17,.17,.17,'#ff5443',1.1+.76*Math.sin(frame*.17))
 B(0,4.66,-8,29,.039,.04,ink)
 for(const x of [-4.3,4.3]){
  B(x,2.54,-8,.096,5.1,.085,metal)
  B(x,5,-8,.24,.36,.24,gold,1.2)
 }
}
