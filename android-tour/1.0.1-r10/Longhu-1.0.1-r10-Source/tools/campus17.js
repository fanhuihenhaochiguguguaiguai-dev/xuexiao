import {Life} from '../src/life'
import {depots} from '../src/space'
import {roomAt} from '../src/facilities'
import assert from 'node:assert/strict'
export function verify17(w){
 const s=new Life(w,depots.map((_,id)=>({id})));s.reset();s.peace=true;s.demo=true
 const p=s.hero
 const place=(x,z,y=0)=>{Object.assign(p,{x,z,y,vx:0,vz:0});s.step(.016,{f:0,r:0})}
 const act=text=>{
  const a=s.nearbyActions.find(a=>a.name.startsWith(text))
  assert(a,text+' missing '+[p.x,p.y,p.z,s.zone,s.nearbyActions.map(o=>o.name)])
  a.run()
 }
 const go=(x,z)=>{
  for(let i=0;i<950;i++){
   const d=Math.hypot(x-p.x,z-p.z)
   if(d<.048){
    for(let j=0;j<12;j++)s.step(1/60,{f:0,r:0})
    return
   }
   const y=p.y;s.yaw=Math.atan2(x-p.x,p.z-z)
   s.step(1/60,{f:Math.min(1,2.1*d),r:0})
   assert(Math.abs(y-p.y)<.19,'height '+[y,p.y,p.x,p.z])
  }
  throw Error('route blocked '+[p.x,p.z,p.y]+' to '+[x,z])
 }
 assert.equal(w.crossings.length,3)
 for(const k of w.crossings){
  place(-56,k.z);go(-47.6,k.z);assert(p.y>.26);go(-41.55,k.z);go(-56,k.z)
  for(const d of [-1,1])assert(w.test(-47.6,k.z+d*(k.d/2-.117),.32))
 }
 for(let z=4;z<145;z+=.23){
  if(!w.crossings.some(k=>Math.abs(z-k.z)<k.d/2+.21))assert(w.test(-47.56,z,.16),'channel '+z)
 }
 console.log('PASS one channel and all 3 bridges both ways')
 assert.equal(w.porchEntries.length,4)
 for(const l of w.links.filter(l=>l.porch))for(const sign of [-1,1]){
  const entry=l.porch.find(g=>g.t*sign>0)
  assert(entry&&Math.abs(entry.t)>l.returnStart&&entry.width>1.25)
  assert(w.test(...l.pt(l.W/2+8.55,0),.37))
  const pos=(d,t=entry.approach)=>l.pt(l.W/2+d,t)
  const door=pos(entry.d,entry.t),turn=pos(entry.d),inside=pos(entry.d,entry.inside)
  assert(w.test(...pos(8.55,entry.inside),.36),'solid at front')
  place(...pos(10.32));go(...turn)
  act('关闭大门');assert(w.test(...door,.37))
  act('打开大门');assert(!w.test(...door,.37))
  go(...inside);go(...pos(1,entry.inside));go(...pos(-1.4,entry.inside))
  go(...pos(-1.4,sign*6.49));go(...pos(-1.4,entry.inside));go(...inside);go(...turn);go(...pos(10.42))
 }
 console.log('PASS 345 shared lobbies, doors and return routes')
 const lake=w.benches.filter(a=>a.lake);assert(lake.length>=8)
 for(const {x,z,a} of lake){
  const X=x+Math.sin(a),Z=z+Math.cos(a)
  assert(!w.test(X,Z,.373),'seat '+[x,z])
  place(X,Z);act('坐下');assert(s.campus.seat);act('起身');assert(!s.campus.seat)
 }
 console.log('PASS',lake.length,'lakeside seats')
 for(const h of w.houses)for(let n=0;n<6;n++){
  const Y=.48+n*h.height
  const at=(j,u,t)=>{
   const r=h.rooms[j],x=r.x-u*h.pitch/4
   return [x,r.z+r.slope*(x-r.x)-t]
  }
  const entry=n?18:17
  place(...at(entry,0,0),Y)
  go(...at(entry,0,3.09))
  if(n)go(...at(18,0,6.76))
  act('打开水龙头');assert(s.campus.tap);act('关闭水龙头')
  if(n){go(...at(18,0,3.35));go(...at(17,0,3.35))}
  go(...at(17,-.762,5.31));go(...at(17,-.762,7.31))
  act('打开淋浴');assert(s.campus.tap.shower);act('关闭淋浴')
  go(...at(17,-.762,4.35));go(...at(17,0,3.5))
  if(!n){go(...at(17,0,0));go(...at(18,0,0));go(...at(18,0,3.23))}
  const j=n?19:18
  if(n){go(...at(18,0,3.42));go(...at(19,0,3.42))}
  go(...at(j,0,n?6.46:4.76))
  act('开始洗衣');act('查看洗衣进度');s.clock+=31;act('取出衣物')
  assert(!Object.keys(s.campus.washers).length)
 }
 console.log('PASS sinks, showers and laundry on 42 floors')
 for(const h of w.academy.filter(h=>h.no>=3))for(const n of [1,2]){
  const r=h.rooms[1]
  place(...h.pt(r.u+5.69,0),.48+n*h.height)
  go(...h.pt(r.u+5.69,-5.24));go(...h.pt(r.u+4.93,-5.24))
  const R=roomAt(w,p)
  assert.equal(R.type,n+5)
  act('启动机房电脑');assert(s.campus.pc[R.key]);act('坐下');act('起身');act('关闭机房电脑')
 }
 console.log('PASS six training rooms, terminals and seats')
}
