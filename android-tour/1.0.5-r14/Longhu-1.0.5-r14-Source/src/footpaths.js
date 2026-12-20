// Build walkable lanes once from the road axes and the live collision grid.
// Link neighbouring lanes only when a whole body can cross the intervening space.
import {random} from './space'
const {cos,sin,abs,hypot,PI,atan2,min}=Math
export const population=1000
const count=population-6
function network(w){
 const nodes=[],grid=new Map(),bin=(x,z)=>Math.floor(x/6)*2048+Math.floor(z/6)
 const can=(x,z)=>!w.test(x,z,.39)&&w.elevation(x,z)<.12
 function clear(a,b){
  const N=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.39)
  for(let j=1;j<N;j++)if(!can(a.x+(b.x-a.x)*j/N,a.z+(b.z-a.z)*j/N))return false
  return true
 }
 function link(a,b){
  if(!a||a===b||a.next.includes(b.id)||!clear(a,b))return
  a.next.push(b.id);b.next.push(a.id)
 }
 function point(x,z,last,lane){
  if(!can(x,z)||z>310||z< -254||x< -206||x>277)return
  const node={id:nodes.length,x,z,lane,next:[]}
  nodes.push(node)
  const h=bin(x,z)
  if(!grid.has(h))grid.set(h,[])
  grid.get(h).push(node);link(last,node)
  return node
 }
 let lane=0
 const line=(x,z,X,Z)=>{
  const N=Math.ceil(hypot(X-x,Z-z)/4)
  lane++
  let last
  for(let j=0;j<=N;j++)last=point(x+(X-x)*j/N,z+(Z-z)*j/N,last,lane)
 }
 for(const r of w.roads){
  if(r.d<12||r.z>=320)continue
  for(const d of [-1,1]){
   const u=d*(r.w*.5-(r.w<8?1.44:.94)),x=r.x+cos(r.a)*u,z=r.z-sin(r.a)*u
   const dx=sin(r.a)*(r.d/2-.75),dz=cos(r.a)*(r.d/2-.75)
   line(x-dx,z-dz,x+dx,z+dz)
  }
 }
 for(const z of [108,111.5])line(-59,z,77,z)
 for(const x of [-2,2])line(x,98,x,225)
 for(const x of [-24,-16,-12,12,16,24])line(x,229,x,301)
 for(const r of [37.31,40.91]){
  const first=point(-135-r,-177.195,null,++lane)
  let last=first
  for(const s of [-1,1]){
   for(let i=1;i<=32;i++){
    const a=PI*i/32
    last=point(-135+s*r*cos(a),-135+s*(42.195+sin(a)*r),last,lane)
   }
   for(let i=1;i<=22;i++)last=point(-135-s*r,-135+s*42.195*(1-2*i/22),last,lane)
  }
  if(first&&last)link(first,nodes[last.next[0]])
 }
 for(const a of nodes){
  const h=bin(a.x,a.z)
  for(let u=-1;u<=1;u++)for(let t=-1;t<=1;t++)for(const b of grid.get(h+2048*u+t)||[]){
   if(b.id>=a.id||a.lane===b.lane)continue
   const d=hypot(a.x-b.x,a.z-b.z)
   if(d>.67&&d<4.91)link(a,b)
  }
 }
 const spawns=[],seen=new Set()
 for(const root of nodes){
  if(seen.has(root.id))continue
  const q=[root];seen.add(root.id)
  for(const a of q)for(const n of a.next)if(!seen.has(n)){q.push(nodes[n]);seen.add(n)}
  if(q.length>9)spawns.push(...q)
 }
 return {nodes,spawns}
}
function populate(w){
 const {nodes,spawns}=w.walks??=network(w),rng=random(686)
 const choices=spawns.slice(),list=[]
 // Weight the main promenades and the gate. Spawn once at distinct clear road nodes.
 choices.sort((a,b)=>Number(b.z>227&&abs(b.x)<26)-Number(a.z>227&&abs(a.x)<26))
 for(let i=0;i<count;i++){
  const t=choices.splice(Math.floor(rng()*(i<23?43:choices.length)),1)[0],b=nodes[t.next[0]]
  const speed=1.08+.73*rng()+(i%19===0?1.37:0)
  list.push({id:i+6,x:t.x,z:t.z,previous:t.id,target:b.id,speed,pace:speed,
    yaw:atan2(b.x-t.x,t.z-b.z),pause:0,steps:0,phase:6*rng()})
 }
 return list
}
import {moved,stepNPC} from './stride'
export function pedestrians(s,dt){
 const w=s.world,S=s.campus
 if(!w.roads.length)return
 if(S.pedestrians?.length!==count)delete S.pedestrians
 const people=S.pedestrians??=populate(w)
 const {nodes}=w.walks??=network(w)
 S.tick=(S.tick||0)+1
 const tick=S.tick%8
 const h=s.hero
 // Only the nearby neighbourhood needs short-range avoidance.
 const bins=w.bins16??=new Map(),next=w.chain16??=new Int16Array(count)
 bins.clear()
 const bucket=(x,z)=>Math.floor(x)+Math.floor(z)*2048
 for(let i=0;i<count;i++){
  const a=people[i]
  if(abs(a.x-h.x)>48||abs(a.z-h.z)>48)continue
  const k=bucket(a.x,a.z)
  next[i]=bins.get(k)??-1;bins.set(k,i)
 }
 // Nearby pedestrians update every frame. Time outside the view is integrated in batches.
 for(const a of people){
  const near=abs(a.x-h.x)<46&&abs(a.z-h.z)<46
  a.elapsed=(a.elapsed||0)+dt
  if(!near&&a.id%8!==tick)continue
  const t=a.elapsed;a.elapsed=0
  const hurry=s.realm&&a.recover>s.clock
  if(hurry&&s.clock<a.startled){a.speed=0;continue}
  const pace=hurry?3.65+a.id%5*.22:a.pace
  if(a.pause>0){a.pause-=t;a.speed=0;if(s.week){a.cruise=0;moved(a,t)}continue}
  const B=nodes[a.target],A=nodes[a.previous]
  if(!A||!B){delete S.pedestrians;return}
  const dx=B.x-a.x,dz=B.z-a.z,d=hypot(dx,dz)
  if(d<.025){
   let best=-Infinity,id=A.id
   for(const n of B.next){
    if(n===A.id)continue
    const C=nodes[n],x=C.x-B.x,z=C.z-B.z
    const score=(x*sin(a.yaw)-z*cos(a.yaw))/hypot(x,z)+.63*sin(n*37.9+a.id*1.71+a.steps*.857)
    if(score>best){best=score;id=n}
   }
   a.target=id;a.previous=B.id;a.steps++
   if((a.steps+11*a.id)%23===0||id===A.id)a.pause=.55+((a.id+a.steps)%7)*.61
   continue
  }
  const k=s.week?stepNPC(a,t,pace,d)/d:min(1,t*pace/d),x=a.x+dx*k,z=a.z+dz*k
  if(near){
   let stop=abs(h.y)<1.85&&hypot(x-h.x,z-h.z)<.81
   if(!s.realm&&!stop)for(const car of s.cars)if(abs(car.x-x)<3.5&&abs(car.z-z)<3.5&&hypot(car.x-x,car.z-z)<2.81){stop=true;break}
   const key=bucket(x,z)
   for(let i=-1;i<=1&&!stop;i++)for(let j=-1;j<=1&&!stop;j++)
   for(let l=bins.get(key+i+j*2048)??-1;l!==-1;l=next[l]){
    const b=people[l]
    if(b===a||abs(b.x-x)>.7||abs(b.z-z)>.7||b.id>a.id)continue
    if((b.x-x)**2+(b.z-z)**2<.48**2){stop=true;break}
   }
   if(stop||w.test(x,z,.274)){
    a.pause=.31;a.speed=0
    if((a.wait=(a.wait||0)+1)>=3){a.wait=0;a.target=A.id;a.previous=B.id}
    continue
   }
  }
  a.x=x;a.z=z;a.speed=pace;a.wait=0
  if(s.week){moved(a,t,dx*k,dz*k);continue}
  const turn=atan2(dx,-dz)-a.yaw
  a.yaw+=atan2(sin(turn),cos(turn))*min(1,t*9)
  a.phase=(a.phase+pace*t*(hurry?3.6:4.77))%(2*PI)
 }
}
