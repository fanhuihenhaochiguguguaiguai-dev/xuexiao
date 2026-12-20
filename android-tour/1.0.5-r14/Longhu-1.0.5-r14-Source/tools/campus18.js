import {Life} from '../src/life'
import {depots} from '../src/space'
import assert from 'node:assert/strict'
export function verify18(w,trees){
 const cars=depots.map((_,id)=>({id}))
 const s=new Life(w,cars);s.reset();s.demo=true;s.peace=true
 const p=s.hero
 const go=(x,z)=>{
  for(let j=0;j<660;j++){
   const d=Math.hypot(x-p.x,z-p.z)
   if(d<.049){for(let i=0;i<14;i++)s.step(1/60,{f:0,r:0});return}
   const y=p.y
   s.yaw=Math.atan2(x-p.x,p.z-z);s.step(1/60,{f:Math.min(1,2*d),r:0})
   assert(Math.abs(p.y-y)<.195,'step: '+[p.x,p.y,p.z,y])
  }
  throw Error('blocked '+[p.x,p.z,p.y]+' to '+[x,z])
 }
 const act=name=>{
  const a=s.nearbyActions.find(a=>a.name.startsWith(name))
  assert(a,name+' missing at '+[p.x,p.z,s.nearbyActions.map(e=>e.name)]);a.run()
 }
 for(const k of [-1,1]){
  const x=43*k
  Object.assign(p,{x,z:256,y:0,vx:0,vz:0})
  go(x,251)
  assert(w.test(x,249.43,.37));act('打开大门')
  go(x,242);go(x,239)
  assert(Math.abs(p.y-.64)<.05)
  act(k>0?'查看展品':'查看展柜')
  go(x,242);go(x+10,242);go(x-10,242);go(x,242)
  go(x,251);act('关闭大门');go(x,256);assert(p.y===0)
 }
 console.log('PASS A/B lobbies: door, steps, both corridors, exhibits and exit')
 assert(trees.length>1000)
 for(const t of trees){
  const r=t.h*.501
  for(const h of w.academy)assert(!h.inside(t.x,t.z,r),'tree '+[t.x,t.z,h.no])
  for(const l of w.links){
   const [u,v]=l.local(t.x,t.z)
   assert(Math.abs(v)>l.L*.5+r||u< -l.W*.5-r||u>l.W*.5+r+(l.first?0:8.55),'gallery crown '+[t.x,t.z])
  }
 }
 console.log('PASS classroom and gallery crown clearance for',trees.length,'plantings')
 for(const l of w.links.filter(k=>!k.first)){
  for(let n=0;n<6;n++){
   const y=.48+n*3.73
   const [x,z]=l.pt(-1,0);Object.assign(p,{x,z,y,vx:0,vz:0})
   for(const d of l.porch){
    const t=n?d.line:d.inside
    go(...l.pt(-1,t));go(...l.pt(l.W/2+5.72,t))
    assert(Math.abs(p.y-y)<.04)
    go(...l.pt(-1,t));go(x,z)
   }
  }
 }
 console.log('PASS 36 gallery side returns over 6 floors')
}
