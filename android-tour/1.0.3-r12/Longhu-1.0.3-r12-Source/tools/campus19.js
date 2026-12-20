import {Life} from '../src/life'
import {enterRealm} from '../src/mirage'
import {depots} from '../src/space'
import assert from 'node:assert/strict'
export function verify19(w){
 const s=new Life(w,depots.map((_,id)=>({id})))
 const run=(n,o={})=>{while(n--)s.step(1/60,{f:0,r:0,...o})}
 s.reset()
 const old=s.snapshot()
 Object.assign(old.campus,{layout:18,entry:{43:true,47:true,52:true,58:true,59:false},books:['三体']})
 const d=w.originalClassrooms[3]
 Object.assign(old,{x:d.x,z:d.z,deck:7.94,peace:true})
 assert(s.restore(old))
 assert(Math.hypot(w.academy[3].x-s.hero.x,w.academy[3].z-s.hero.z)<.03)
 assert(Math.abs(s.hero.y-7.94)<.01)
 assert.deepEqual(s.campus.entry,{43:true,48:true,58:true,59:true,60:false})
 assert.deepEqual(s.campus.books,['三体'])
 const saved=s.snapshot()
 assert(s.restore(saved)&&s.campus.layout===19)
 console.log('PASS r10 local classroom position and door states migrate once')
 const view=()=>s.realm
 for(const i of [0,1,2,3]){
  enterRealm(s);run(3)
  if(i)s.act('form:'+i)
  const b=view(),p=s.hero
  assert.equal(b.id,i)
  assert.equal(b.weapon,i)
  assert(!('points' in b)&&!('crystals' in b))
  s.act('shoot');assert.equal(b.shots.length,i===3?3:1)
  run(180,{attack:true})
  assert(b.marks.length>0&&b.marks[0].time>s.clock-1.1)
  const first=b.marks[0]
  run(660,{attack:true})
  assert(b.marks[0].time>first.time+9&&b.marks.length<=14&&b.shots.length<=42)
  run(70);assert.equal(b.shots.length,0)
  const x=p.x,z=p.z
  run(28,{f:1,r:.11,up:true})
  assert(Math.hypot(p.x-x,p.z-z)>.3)
  if(i===0||i===3)assert(p.y>17)
  if(i===1){s.act('jump');run(9);assert(p.alt>0)}
  assert.equal(s.nearbyActions.length,0)
 }
 console.log('PASS all four forms sustain casts, bounded particles and release stop')
 enterRealm(s);run(8)
 const b=view()
 s.act('rain');run(56)
 assert(b.storm.strikes.length>=2)
 const startled=s.campus.pedestrians.filter(c=>c.startled>s.clock)
 assert(startled.length,'expected transient light reaction')
 const last=startled.map(a=>[a.x,a.z])
 run(69)
 assert(startled.some((a,i)=>Math.hypot(a.x-last[i][0],a.z-last[i][1])>1))
 run(434);assert(!b.storm&&startled.every(a=>s.clock>a.recover))
 run(320,{rain:true});assert(b.storm&&b.storm.born>s.clock-2.67)
 assert(s.restore(saved)&&s.realm===null&&s.campus.books[0]==='三体')
 console.log('PASS storm, transient pedestrian reaction and ordinary recovery',startled.length)
}
