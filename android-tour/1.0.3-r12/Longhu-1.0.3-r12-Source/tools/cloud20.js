import assert from 'node:assert/strict'
import {CloudGame} from '../src/cloudGame'
import {stepRealm,enterRealm,realmAction} from '../src/mirage'
const noop=()=>{}
function setup(){
 const s={hero:{alt:0,vx:0,vy:0,vz:0},clock:0,zoom:1,toast:noop,on:noop,reset:noop}
 enterRealm(s,1,true)
 return s
}
const run=(s,n,i={})=>{for(let t=0;t<n;t++){s.clock+=1/60;stepRealm(s,1/60,i)}}
const s=setup(),b=s.realm,d=b.cloud
assert(d instanceof CloudGame&&d.test(0,0,.25,null,1))
realmAction(s,'shoot');run(s,42)
assert(!d.test(0,0,.25,null,1))
assert(d.test(0,0,.25,null,4))
assert(d.chips.length&&b.marks.length)
const floor=d.tiles.filter(t=>t.z===0&&t.y===1.5&&Math.abs(t.x)===3)
for(const t of floor)d.impactAt({x:t.x,y:1,z:2.51,type:1,dx:0,dy:0,dz:-1},s.clock,b,noop)
assert(d.fall.length>=5)
run(s,200)
assert(!d.test(0,0,.25,null,4)&&!d.fall.length)
assert(d.test(13,0,.25,null,1))
console.log('PASS local opening, loss of supports, secondary collapse & clearance')
const bot=d.bots[0],{x,y,z}=bot
d.impactAt({x,y,z,type:3},s.clock,b,noop)
assert(bot.live&&bot.stun>0)
d.impactAt({x,y,z,type:2},s.clock,b,noop)
assert(!bot.live&&!d.test(x,z,.24,null,1))
const edge=d.trace({x:13.5,y:8,z:20,dx:0,dy:0,dz:-1},50)
assert.equal(edge.hit.type,'bay')
assert.equal(edge.dist,17.5)
console.log('PASS robot stagger, disassembly, swept contact')
for(const id of [1,2,0,3]){
 const a=setup()
 realmAction(a,'form:'+id)
 assert.equal(a.realm.id,id)
 realmAction(a,'shoot')
 assert.equal(a.realm.shots.length,id===3?5:1)
 run(a,900,{attack:true})
 assert(a.realm.shots.length<42&&a.realm.marks.length<=14)
 assert(a.realm.cloud.chips.length<=320&&a.realm.cloud.smoke.length<=48)
 run(a,240)
 assert.equal(a.realm.shots.length,0)
 assert.equal(a.realm.cloud.fall.length,0)
}
console.log('PASS 4 tools hold/release, finite particle pools and no campus dependency')
