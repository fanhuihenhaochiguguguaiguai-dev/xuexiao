import assert from 'node:assert/strict'
import {Life} from '../src/life'
import {depots} from '../src/space'
export function residenceRoute(world){
 const sim=()=>{const s=new Life(world,depots.map((_,id)=>({id})));s.reset();s.demo=true;s.peace=true;return s}
 let total=0,visited=0
 for(const home of world.houses){
  const {x,z,height,rooms}=home
  let s=sim(),p=s.hero
  const g=home.front;Object.assign(p,{x:g.x,z:g.z+2.53})
  let lastY=0
  const step=f=>{
   s.step(1/60,{f,r:0})
   if(Math.abs(p.y-lastY)>.21)throw Error('jump '+[lastY,p.y,p.x-x,p.z-z,home.no])
   lastY=p.y;total++
  }
  const at=(u,v,Y)=>{
   let j=0
   while(j++<1050){
    const a=x+u-p.x,b=z+v-p.z,d=Math.hypot(a,b)
    if(d<.07)break
    s.yaw=Math.atan2(a,-b);step(Math.min(1,d*2.2))
   }
   for(let k=0;k<11;k++)step(0)
   if(j>=1050)throw Error('blocked at '+[p.x-x,p.z-z,p.y]+' to '+[u,v]+' in '+home.no+' '+s.zone)
   if(Y!=null)assert(Math.abs(Y-p.y)<.082,'height '+[Y,p.y,home.no,u,v])
  }
  const lane=i=>at(rooms[i].x-x,rooms[i].z-z,.48)
  at(g.x-x,g.r.z-z,.48)
  for(let j=20;j>=0;j--)lane(j)
  const west=home.west-z,left=home.start-3,right=home.start-1
  for(let i=1;i<=5;i++){
   at(left,west);at(left,west+5.298,.48+(i-.5)*height)
   at(right,west+5.298);at(right,west,.48+i*height)
   const k=[0,1,12,23,32,38][i]
   for(let n=0;n<=k;n++)at(rooms[n].x-x,rooms[n].z-z)
   const r=rooms[k],u=r.x-x,v=r.z-z,Y=.48+i*height
   for(let side of [-1,1]){
    at(u,v+side*4.384,Y)
    if(i===2&&side===1){
     const load=sim()
     assert(load.restore(s.snapshot()));load.demo=true;s=load;p=s.hero
     assert(Math.abs(p.y-Y)<.01);step(0)
    }
    at(u,v+side*7.521,Y);visited++;at(u,v,Y)
   }
   for(let n=k-1;n>=0;n--)at(rooms[n].x-x,rooms[n].z-z)
  }
  for(let i=5;i>=1;i--){
   at(right,west);at(right,west+5.298,.48+(i-.5)*height)
   at(left,west+5.298);at(left,west,.48+(i-1)*height)
  }
  for(let j=0;j<=21;j++)lane(j)
  at(g.x-x,g.z-z+2.55,0)
  console.log('PASS',home.no,'号楼 · 正门、楼梯、六层往返及续玩',x.toFixed(1),z.toFixed(1))
 }
 assert.equal(visited,70);console.log('PASS',total,'simulation ticks,',visited,'sample room walks')
}

// Static clearance checks complement the uninterrupted physics walks above.
export function clearance(world){
 let count=0,failures=[]
 const pass=(x,z,y,name,r=.373)=>{
  if(world.test(x,z,r,null,y+.59)||world.test(x,z,r,null,y+1.66)){
    if(!failures.some(f=>f[0]===name))failures.push([name,+x.toFixed(2),+z.toFixed(2)])
    return false
  }
  return true
 }
 for(const h of world.houses){
  // The setback changes with the curve of the shops. Require a body-width route,
  // not an invented constant-distance forecourt that would go through a shop.
  const q=[[h.gates[0].x,h.gates[0].z+2.5]],seen=new Set()
  let exit=false
  for(let j=0;j<q.length&&!exit;j++){
   const [X,Z]=q[j]
   if(X<101&&[33,120].some(k=>Math.abs(k-Z)<3)){exit=true;break}
   for(const [du,dz] of [[0,-.5],[0,.5],[-.5,0],[.5,0]]){
    const u=X+du,z=Z+dz,key=Math.round(u*2)+1024*Math.round(z*2)
    if(seen.has(key)||u>166||u<99||z< -96||z>212)continue
    seen.add(key)
    if(!world.test(u,z,.43))q.push([u,z])
   }
  }
  assert(exit,'no clear route to street from '+h.no)
  for(const g of h.gates)for(let d=-2.5;d<Math.abs(g.z-g.r.z);d+=.18)pass(g.x,g.z-d*g.side,.48,"entry"+h.no+"-"+g.r.j)
  for(const r of h.rooms)for(let n=1;n<=5;n++)for(let s of [-1,1]){
   if(s<0&&[0,2,16,17,18,19,20,39].includes(r.j)||s>0&&r.j===20)continue
   for(let j=0;j<=37;j++)if(!pass(r.x,r.z+j*.2*s,.48+n*h.height,h.no+'-'+n))break
   count++
  }
 }
 assert.equal(world.foodGates.length,6)
 for(const g of world.foodGates)assert(world.test(g.x,g.z,.37),'closed entrance '+g.x)
 for(let x=-224;x<-188;x+=.18)pass(x,-40.41,0,'west')
 for(let z=-43.55;z>-85;z-=.29)pass(-204,z,0,'parcel')
 for(let z=4;z<=143;z+=.24){pass(-53.65,z,0,'canal west');pass(-41.56,z,0,'canal east')}
 assert.deepEqual(failures,[])
 console.log('PASS clearance in',count,'generated room axes, west entrance, parcel lane, food court and canal')
}
