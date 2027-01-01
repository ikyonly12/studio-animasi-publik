export function validate(spec){
 if('arena' in spec||!spec.naskah?.trim()||!Array.isArray(spec.locations)||!spec.locations.length)throw Error('Set bawaan ditolak. Sertakan naskah, locations dan modul khusus.')
 if(!['premise','turn','ending'].every(k=>typeof spec.story?.[k]==='string'&&spec.story[k].trim().length>=12))throw Error('Story needs specific premise, turn and ending')
 if(!spec.beats?.length)throw Error('Missing beats')
 const ids=new Set()
 for(const x of spec.locations){
  if(!/^[a-z][a-z0-9_-]*$/.test(x.id)||ids.has(x.id)||!(x.quote?.trim().length>=8)||!spec.naskah.includes(x.quote)||!(x.reason?.trim().length>=12))throw Error('Lokasi harus menunjuk kutipan naskah dan alasan')
  ids.add(x.id)
  if(!Array.isArray(x.landmarks)||x.landmarks.length<2||new Set(x.landmarks).size!==x.landmarks.length||x.landmarks.some(v=>!v?.trim()))throw Error('Landmark unik diperlukan')
 }
 for(const b of spec.beats||[]){
  const x=spec.locations.find(v=>v.id===b.location)
  if(!x||!x.landmarks.includes(b.focus)||!(b.consequence?.trim().length>=10&&b.intent?.trim().length>=10))throw Error('Beat perlu location, focus, consequence')
 }
 if([...ids].some(id=>!spec.beats?.some(b=>b.location===id)))throw Error('Unused location')
}
export function inspect(group,location){
 let count=0
 group.traverse(x=>{if(x.isMesh&&x.visible)count++})
 if(!count)throw Error('Empty world '+location.id)
 for(const name of location.landmarks){
  const o=group.getObjectByName(name)
  let found=false
  o?.traverseVisible(m=>{if(m.isMesh&&m.geometry?.attributes.position?.count)found=true})
  if(!found)throw Error('Missing geometry '+name)
 }
}

export function measure({T,C,world,location,q,beat,g,s,f,point}){
 const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse))
 const visible=[],layers=new Set()
 let meshes=0
 world.traverseVisible(m=>{
  if(!m.isMesh||m.material?.visible===false||m.material?.opacity===0)return
  const b=new T.Box3().setFromObject(m)
  if(!fr.intersectsBox(b)||b.getSize(new T.Vector3()).length()<.06)return
  meshes++
  layers.add(Math.floor(b.getCenter(new T.Vector3()).applyMatrix4(C.matrixWorldInverse).z/1.5))
 })
 for(const name of location.landmarks){
  let seen=false
  world.getObjectByName(name)?.traverseVisible(m=>{
   if(m.isMesh&&m.material?.opacity!==0&&m.material?.visible!==false){
    const box=new T.Box3().setFromObject(m)
    if(fr.intersectsBox(box)&&box.getSize(new T.Vector3()).length()>.05)seen=true
   }
  })
  if(seen)visible.push(name)
 }
 g.updateMatrixWorld(true)
 const project=v=>v.clone().applyMatrix4(g.matrixWorld).project(C).toArray()
 const head=x=>project(point(x,x.j.O))
 const a=head(s.a),b=head(s.b)
 const gap=s.tip.distanceTo(s.guard)-s.radius
 return {f,meshes,layers:layers.size,root:[s.b.x,s.b.y,s.b.z??0],roll:s.b.roll,visible,focus:visible.includes(beat.focus),a,b,hidden:!!s.hidden,side:Math.sign((b[0]-a[0])*q.dir),tip:project(s.tip),gap,cam:[...C.position.toArray(),...C.quaternion.toArray(),C.fov]}
}
