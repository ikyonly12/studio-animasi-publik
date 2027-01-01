import test from 'node:test'
import assert from 'node:assert/strict'
import {audit,ringkas,sampling} from '../../tools/_misi.mjs'
const shots=['a','b','c','d'].map((id,i)=>({id,set:id,in:i*360,out:i*360+360}))
const T={shots,fps:24,totalFrames:1440},keys={a:1,b:2,c:3,d:4}
const M={hero:'a',route:shots.slice(0,3).map(({id})=>({shot:id,challenge:'pintu menutup',decision:'lompat tinggi',result:'lolos ke pasar'})),gaze:[{shot:'a',actor:'a',target:'b',mutual:true}],calm:['a','d']}
const actor=(target,aksi)=>({aksi,laju:aksi==='sprint'?3:0,layar:1,kedip:1,tampak:1,look:{target,error:3}})
const q=Object.fromEntries(shots.map(({id},i)=>[id,ringkas(Array(10).fill({muka:i===3?{}:{a:actor('b',['sprint','loncat','rem'][i]),b:actor('a','diam')}}),keys[id])]))
test('valid action route and stale rejection',()=>{assert.deepEqual(audit(T,keys,M,q),[]);assert.ok(audit(T,{...keys,a:0},M,q).length)})
test('one set and missing mutual look rejected',()=>{assert.ok(audit({...T,shots:shots.map(s=>({...s,set:'x'}))},keys,M,q).length);assert.ok(audit(T,keys,{...M,gaze:[{...M.gaze[0],target:'z'}]},q).length)})
test('only calm holds, stale stays full',()=>{let f=sampling(T,M,q,keys);assert.equal(f(shots[0],15),15);assert.equal(f(shots[3],15),12);assert.equal(sampling(T,M,q,{})(shots[3],15),15)})
