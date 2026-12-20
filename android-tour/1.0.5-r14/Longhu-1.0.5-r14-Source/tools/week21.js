import assert from 'node:assert/strict'
import {serviceActions} from '../src/wash'
import {Life} from '../src/life'
import {depots} from '../src/space'
import {startWeekend,shops,gates,invite,leaveGame,weekendKey} from '../src/weekend'
import {Match} from '../src/games'
export function verifyWeekend(world){
 const mem=new Map([['lh-afterlight-1-free','ordinary'],['lh-afterlight-1','expedition']])
 globalThis.localStorage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)}
 const s=new Life(world,depots.map((_,id)=>({id})))
 startWeekend(s,true)
 const run=(n,f=0,r=0,brake=false)=>{while(n--)s.step(1/60,{f,r,brake})}
 const w=s.world,p=s.hero
 assert.equal(s.context.key,'drive')
 s.act('use');run(50)
 assert(s.car)
 let last=0
 for(let i=0;i<450&&s.car.z<337;i++){run(1,1);if(last>s.car.z-.00001)break;last=s.car.z}
 assert(s.car.z>336,'stalled '+s.car.z)
 run(85,0,0,true);s.act('use');run(56)
 assert(!s.car&&p.z>336)
 console.log('PASS 南门上车、连续开出校门、制动下车',p.x,p.z)
 for(const h of shops){
  Object.assign(p,{x:h.x,z:342,vx:0,vz:0,y:0})
  s.yaw=Math.PI
  run(158,1);run(18)
  assert(p.z>351&&p.z<355,'blocked before '+h.name+' '+p.z)
  assert.equal(s.context?.value.name,h.owner)
  s.act('use');assert.equal(s.week.talk.kind,'shop');s.week.talk=null
  run(156,-1);assert(p.z<346)
 }
 console.log('PASS 4 storefronts, approach, counter, dialogue, exit')
 for(const [i,g] of gates.entries()){
  Object.assign(p,{x:g.x,z:g.z,vx:0,vz:0})
  assert(!w.test(g.x,g.z,.38)&&s.context?.value.idx===i)
  invite(s,i);const m=s.week.match
  run(2);m.press();run(36);m.release();run(18)
  assert(m.owner<0||m.rally>0)
  leaveGame(s);assert.equal(s.hero.x,g.x)
 }
 assert(!w.test(0,351)&&world.test(0,351))
 s.week.story.poster=true;s.persist()
 startWeekend(s)
 assert(s.week.story.poster&&s.hero.z>400&&s.world.street)
 assert.equal(mem.get('lh-afterlight-1-free'),'ordinary')
 assert.equal(mem.get('lh-afterlight-1'),'expedition')
 assert(mem.has(weekendKey))
 const speeds=[]
 for(const id of [0,1,2]){
  const car=s.cars[id]
  Object.assign(car,{x:19,z:365,yaw:Math.PI,speed:0})
  s.car=car;run(71,1);speeds.push(car.speed)
  run(60,0,0,true);assert.equal(car.speed,0);s.car=null
  Object.assign(car,{x:depots[id][0],z:depots[id][1]})
 }
 assert(speeds[1]<speeds[0]&&speeds[0]<speeds[2])
 console.log('PASS distinct vehicle acceleration and braking',speeds)
 const home=s.world.houses.find(h=>h.no===4),r=home.rooms[18]
 s.week.story.laundry=1
 const wash=()=>{
  const actions=[]
  Object.assign(s.hero,{x:r.x,z:r.z-4.79,y:.48})
  serviceActions(s,home,(label,fn)=>actions.push({label,fn}))
  return actions[0]
 }
 assert.equal(wash().label,'开始洗衣');wash().fn()
 assert.equal(wash().label,'查看洗衣进度')
 s.persist();startWeekend(s)
 assert(s.week.story.washer)
 s.clock+=30.2;assert.equal(wash().label,'取出衣物');wash().fn()
 assert.equal(s.week.story.laundry,2)
 console.log('PASS team laundry, mid-cycle save & pickup')
 s.reset();assert(!s.week&&s.world===world&&s.world.test(0,351))
 delete globalThis.localStorage
 console.log('PASS separate saves & court access')
}
export function gamesTest(){
 const tie=new Match(1)
 tie.remaining=.01;tie.step(1/60,{r:0,f:0})
 assert(tie.over&&tie.caption.includes('平局'))

 for(const [id,pairs] of [[0],[1],[2],[3],[0,true],[1,true],[2,true],[3,true]]){
  const m=new Match(id,()=>{},402,pairs)
  let hits=0,second=false
  for(let i=0;i<60*160&&!m.over;i++){
   const p=m.players[0],n=m.players[1],b=m.b
   let t=m.owner===1?n:m.owner===0?{x:0,z:-9}:b
   if(id>=2)t=m.last===1&&m.pin?m.pin:{x:0,z:m.c.l*.63}
   if(pairs&&id>=2&&t.x>0)t={x:-1.75,z:m.c.l*.62}
   let r=Math.max(-1,Math.min(1,t.x-p.x)),f=Math.max(-1,Math.min(1,p.z-t.z))
   if(!m.wait){
    if(id<2){
     if(pairs&&m.passes===0&&m.owner===0){m.pass();assert(m.passing)}
     if(m.owner===2&&m.holdTime>.7)m.press()
     if(m.owner===0){
      if(!m.charging)m.press()
      if(m.charging&&m.power>.6){r=id?(pairs?(m.players[3].x>0?-.98:.98):.74):0;m.steer=r;m.release();hits++}
     }else if(Math.hypot(t.x-p.x,t.z-p.z)<1.48)m.press()
    }else if(m.owner===0||(m.last===1&&m.owner<0&&b.z>.25&&b.y<3.25)){
     m.steer=m.rally%4?-.97:.95;m.push=-.7;m.press();hits++
    }
   }
   m.step(1/60,{r,f});if(m.rally>=3)second=true
   assert(Number.isFinite(m.b.y))
  }
  console.log('game',m.c.name,m.score,hits,second,m.time)
  assert(m.over&&hits>0&&m.score[0]>0)
  if(id>=2)assert(second)
  if(pairs&&id>=2){console.log('双打回球',m.returns);assert(m.returns.every(Boolean))}
 }
}
