import {Life} from '../src/life'
import {depots} from '../src/space'
import {outbreak} from '../src/outbreak'
import {startWeekend} from '../src/weekend'
import assert from 'node:assert/strict'
export function run22(world){
 const mem=new Map()
 globalThis.localStorage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)}
 const s=new Life(world,depots.map((_,id)=>({id})))
 for(const x of [0,53]){
  startWeekend(s,true)
  const h=s.hero
  Object.assign(h,{x:x-7.8,z:361.45});s.yaw=0
  const tick=(r=0,f=0)=>{let y=h.y;s.step(1/60,{r,f});assert(Math.abs(h.y-y)<.4&&!h.flying);assert(h.y>=0)}
  function walk(u,z){
   let n=0
   for(;n<430;n++){
    const r=x+u-h.x,f=h.z-z
    if(Math.hypot(r,f)<.046)break
    const scale=Math.max(1.25,Math.hypot(r,f))
    tick(r/scale,f/scale)
   }
   assert(n<430,JSON.stringify({u,z,h}))
  }
  const stair=[[6,361.45],[6,359.31],[-6,359.31],[-6,352]]
  for(const a of stair)walk(...a)
  walk(0,351)
  for(let n=0;n<124;n++)tick(0,1)
  assert(h.y>10.8&&h.z>=346.45)
  for(let n=0;n<30;n++)tick()
  walk(4,353)
  for(const a of stair.reverse())walk(...a)
  walk(-7,361.45);assert(h.y===0)
  console.log('PASS ground, flights, roof, rail, return',x)
  for(const a of stair.reverse())walk(...a)
  s.persist();startWeekend(s)
  assert(s.hero.y>10.8&&Math.abs(s.hero.x-x+6)<.25)
 }
 outbreak(s,true)
 assert.equal(s.horde.zombies.length,4)
 const step=attack=>s.step(1/60,{r:0,f:0,attack})
 for(let i=0;i<2000&&s.running;i++)step(false)
 assert(s.horde.over&&s.paused==='lost')
 outbreak(s)
 for(let i=0;i<5400&&s.running;i++){
  const t=s.horde.nearest
  if(t)s.yaw=Math.atan2(t.x-s.hero.x,s.hero.z-t.z)
  step(true)
 }
 assert(s.horde.won&&s.horde.kills===15,JSON.stringify([s.horde.kills,s.paused]))
 assert(!s.campus.students&&!s.campus.pedestrians)
 assert(!mem.has('lh-afterlight-1')&&!mem.has('lh-afterlight-1-free'))
 console.log('PASS isolated campus challenge, no civilians, loss/retry/15 clears')
 delete globalThis.localStorage
}
