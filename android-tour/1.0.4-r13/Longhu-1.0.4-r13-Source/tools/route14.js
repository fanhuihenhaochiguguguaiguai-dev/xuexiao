import assert from 'node:assert/strict'
import {updateStudents} from '../src/students'
import {Life} from '../src/life'
import {depots} from '../src/space'
import {roomAt} from '../src/facilities'
export function route14(w){
 const s=new Life(w,depots.map((_,id)=>({id})))
 s.reset();s.demo=true;s.peace=true
 let p=s.hero
 const h=w.houses.find(a=>a.no===4)
 const ticks=n=>{for(let j=0;j<n;j++)s.step(1/60,{f:0,r:0})}
 const act=name=>{
  const a=s.nearbyActions.find(a=>a.name.startsWith(name))
  assert(a,name+' missing '+s.nearbyActions.map(a=>a.name)+' '+[p.x,p.z,p.y]);a.run()
 }
 function go(x,z){
  let i=0
  for(;i<1600;i++){
   const d=Math.hypot(p.x-x,p.z-z)
   if(d<.055)break
   s.yaw=Math.atan2(x-p.x,p.z-z)
   const y=p.y
   s.step(1/60,{f:Math.min(1,d*2.4),r:0})
   assert(Math.abs(y-p.y)<.19,'jump '+[x,z,p.x,p.z,p.y,y])
  }
  ticks(11)
  if(i>=1600)throw Error('blocked '+[p.x,p.z,p.y]+' -> '+[x,z]+' '+s.zone)
 }
 assert.deepEqual(w.links.map(l=>l.from+'-'+l.to+':'+l.side).sort(),['2-1:-1','2-1:1','3-2:1','4-3:-1','4-3:1','5-4:-1','5-4:1'])
 assert.equal(w.links.length,7);assert(!w.links.some(k=>k.side===-1&&k.from===3))
 const east=w.links.find(k=>k.side===1&&k.from===3)
 assert.deepEqual(w.links.filter(l=>!l.first).map(l=>l.from+':'+l.side),['5:-1','4:-1','2:-1'])
 const g=h.front
 Object.assign(p,{x:g.x,z:g.z+3.6})
 go(g.x,g.z+1.33);act('关闭大门');assert(w.test(g.x,g.z,.31));act('打开大门');assert(!w.test(g.x,g.z,.31))
 const r=h.rooms[20]
 function lobby(reverse){
  const list=[[g.x,g.r.z],[r.x,r.z]]
  for(const t of reverse?list.reverse():list)go(...t)
 }
 lobby(false);go(r.x,r.z-3.23);act('呼叫');ticks(37);go(r.x,r.z-5.45);act('去 4')
 ticks(60);assert(p.y>.6&&p.y<10);ticks(280);assert(Math.abs(p.y-10.17)<.01)
 go(r.x,r.z)
 assert(w.test(r.x,r.z+1.29,.33,null,p.y+1))
 act('开门 4437');go(r.x,r.z+3.1);assert(s.zone.includes('4437'))
 act('坐下');assert(s.campus.seat);ticks(12);act('起身');assert(!s.campus.seat)
 act('打开柜子');act('关灯');assert(s.campus.lights[roomAt(w,p).key]);act('开灯')
 console.log('PASS 4号楼大门 → 呼梯 → 4层 → 4437 开门、坐下起身、柜子和照明')
 go(r.x,r.z);act('关门 4437')
 go(r.x,r.z-5.55);act('去 1');ticks(340)
 go(r.x,r.z);lobby(true);go(g.x,76);go(125,76);go(125,33);go(76,33);go(76,110);go(64,110);go(0,110);go(-58,110);go(-59,115)
 go(...east.pt(0,-7.45));go(...east.A)
 const t=w.academy[2];go(...t.pt(30,0));go(...t.pt(20.06,0));go(...t.pt(20.06,4.23))
 assert(s.zone.includes('3107'),s.zone)
 console.log('PASS 4437 → 下楼 → 商业街下穿 → 图书馆南广场 → 前连廊 → 3号楼教室')
 for(const l of w.links){
  const a=w.academy.find(h=>h.no===l.from),b=w.academy.find(h=>h.no===l.to)
  const [X,Z]=a.pt(28*l.side,0)
  const deck=.48+3.73*Math.max(l.first,1)
  Object.assign(p,{x:X,z:Z,y:deck,vx:0,vz:0})
  go(...l.A)
  go(l.x,l.z)
  assert.equal(s.snapshot().deck,deck)
  go(...l.B);go(...b.pt(28*l.side,0))
  assert(Math.abs(p.y-deck)<.02)
 }
 console.log('PASS 7 crossings including 3 continuous western blocks and 4 open galleries')
 for(const g of w.foodGates){
  const [x,z]=g.pt(0,1.92)
  Object.assign(p,{x,z,y:0,vx:0,vz:0});ticks(2)
  assert(w.test(g.x,g.z,.37));act('打开大门');assert(!w.test(g.x,g.z,.37))
  go(...g.pt(0,-1.95));go(x,z);act('关闭大门');assert(w.test(g.x,g.z,.37))
  assert(w.test(...g.pt(g.width/2+.53,0),.31))
 }
 assert(w.test(9+49*Math.cos(-.745),-19+49*Math.sin(-.745),.35))
 console.log('PASS dining 3 front + 2 back + 1 side, both ways, partition and jambs')
 for(const e of w.teachingLifts.filter(e=>!w.cores.includes(e.h))){
  const a=e.h,side=e.x>a.x?1:-1
  assert(w.test(...a.pt(side*49,0),.31),'side wall')
  const [x,z]=a.pt(side*43.8,0)
  Object.assign(p,{x,z,y:.48,vx:0,vz:0});ticks(5);act('呼叫');ticks(42)
  go(...a.pt(side*46.15,0));act('去 3');ticks(244);assert(Math.abs(p.y-7.94)<.02)
  go(...a.pt(side*41,0))
  const u=36.15*side
  go(...a.pt(u-1,0));go(...a.pt(u-1,-6.2));go(...a.pt(u+1,-6.2));go(...a.pt(u+1,0))
  assert(Math.abs(p.y-11.67)<.02)
 }
 console.log('PASS 10 academic lifts and adjacent stair flights')
 assert.equal(w.readers.length,112)
 // Walkable centre lines through the four sensors, including merging on both sides of the barrier.
 for(const a of w.readers){
  const g=a.g,dx=a.x-g.x,depth=Math.abs(a.z-dx*g.slope-g.z)
  for(const sign of [-1,1]){
   const clear=[.685,.72,.77,.81,.86,.91,.96].some(d=>{
    for(let i=0;i<=48;i++){
     const f=Math.min(1,i/24),x=g.x+dx*f
     const z=g.z+f*dx*g.slope-g.side*(depth+sign*d*Math.min(1,(48-i)/24))
     if(w.test(x,z,.374,null,1.3)||w.test(x,z,.374,null,2.12))return false
    }
    return true
   })
   assert(clear,'lane '+[a.x,a.z,sign])
  }
 }
 console.log('PASS 112 reader lanes')

 assert.equal(w.cores.length,6)
 for(const h of w.academy){
  const [u]=w.academy[2].local(h.x,h.z)
  assert(Math.abs(u)<1e-7&&h.a===w.academy[2].a)
 }
 for(const l of w.links)assert(Math.abs(l.local(...l.A)[0])<1e-7)
 assert(w.test(...w.academy[0].pt(0,10.45),.38))
 for(const a of w.cores){
  const [x,z]=a.pt(-2.51,.42)
  Object.assign(p,{x,z,y:.48,vx:0,vz:0});ticks(4)
  go(...a.pt(-2.51,-3.13));act('呼叫');ticks(50);go(...a.pt(-2.51,-5.47));act('去 3');ticks(246)
  assert(Math.abs(p.y-7.94)<.02)
  for(const pair of [[-2.51,-.9],[.35,-.9],[.35,-6.2],[2.35,-6.2],[2.35,-.9]])go(...a.pt(...pair))
  assert(Math.abs(p.y-11.67)<.02)
 }
 for(const l of w.links.filter(k=>k.parking)){
  const [x,z]=l.pt(-5,0)
  Object.assign(p,{x,z,y:.48,vx:0,vz:0})
  go(...l.pt(-12,0));assert(p.y<.1);go(x,z);assert(Math.abs(p.y-.48)<.01)
 }
 console.log('PASS six projecting cores + parking exits')
 for(const c of w.canteens){
  const [X,Z]=c.pt(0,-c.sign*3)
  Object.assign(p,{x:X,z:Z,y:0,vx:0,vz:0})
  go(...c.pt(0,c.sign*3.34))
  go(...c.pt(-2.47,c.sign*3.34))
  go(...c.pt(-11.34,c.sign*3.34))
  assert(Math.abs(p.y-4.8)<.01)
  go(...c.pt(-11.34,c.sign*1.69))
  go(...c.pt(-11.34,c.sign*3.34))
  go(...c.pt(-2.47,c.sign*3.34))
  go(...c.pt(0,c.sign*3.34))
  go(X,Z);assert(Math.abs(p.y)<.08)
 }
 console.log('PASS both dining entrances and two-floor return')
 Object.assign(p,{x:56,z:-194,y:0});go(56,-211);go(59,-211);go(59,-231);go(59,-211);go(56,-211);go(56,-194)
 console.log('PASS gym in and out')
 Object.assign(p,{x:-205.73,z:-74.5});act('领取快递');assert(s.campus.parcel)
 Object.assign(p,{x:0,z:113})
 for(let i=0;i<3000;i++)updateStudents(s,.06)
 assert(s.campus.students.every(a=>a.count>0))
 const people=s.campus.pedestrians
 assert.equal(people.length,994)
 assert.equal(new Set(people.map(a=>a.id)).size,994)
 assert(people.every(a=>a.steps>0&&!w.test(a.x,a.z,.254)))
 console.log('PASS 1000 active NPCs. In motion at sample:',people.filter(a=>a.speed>0).length)
 assert.equal(w.schedules[0].task,'上课')
 console.log('PASS classroom, meal, pickup, walking NPC schedules')
 s.campus.weather=1;ticks(870);assert.equal(s.campus.snow,1)
 s.campus.weather=0;ticks(600);assert.equal(s.campus.snow,1)
 const restored=JSON.parse(JSON.stringify(s.snapshot()))
 s.restore(restored);p=s.hero
 assert.equal(s.campus.snow,1);assert(s.campus.parcel)
 assert.equal(s.campus.pedestrians[89].x,restored.campus.pedestrians[89].x)
 console.log('PASS stopped snow, save roundtrip')
 for(const n of w.houses){
  assert.equal(n.gates.length,4)
  assert.equal(n.gates.filter(g=>g.side>0).length,3)
  assert(n.gates.find(g=>g.side<0))
  for(const r of n.rooms)for(let i=0;i<6;i++)for(const sign of [-1,1]){
   const d=w.doors.find(o=>o.h===n&&o.x===r.x&&(o.z-r.z)*sign>0&&o.mask&(1<<i))
   if(d)assert(n.zone(r.x,r.z+sign*3.7,.48+i*n.height).includes(''+n.no+(i+1)+String(d.number).padStart(2,'0')))
  }
 }
 for(const [x,z,a,b,gaps] of [
  [-83,0,-225,-46,[[-183,-177],[-117,-109],[-56,-50]]],
  [-187,0,-225,-46,[[-213,-208],[-197,-65],[-58,-53]]],
  [0,-46,-187,-83,[[-140,-130],[-96,-88]]],
  [0,-225,-187,-83,[[-136.5,-133.5]]]
 ]){
  for(let u=a;u<=b;u+=.5)assert.equal(w.test(x||u,z||u,.34),!gaps.some(([l,r])=>u>l&&u<r),'perimeter '+[x,z,u])
 }
 for(const z of [-262,-257,-239,-226])for(const x of [-187,-83])assert(w.test(x,z,.32))
 for(let x=-187;x<=-83;x++)assert(w.test(x,-262,.32))
 Object.assign(p,{x:-135,z:-221,y:0,vx:0,vz:0});go(-135,-257);go(-135,-221)
 Object.assign(p,{x:-183,z:-123.7,y:0,vx:0,vz:0});go(-198,-123.7);assert(p.y>5);go(-183,-123.7);assert(p.y<.02)
 console.log('PASS tennis & bleachers')
 console.log('PASS dorm addresses, 28 openings and athletics perimeter')
}
