import {pedestrians} from './footpaths'
// Named destinations refer to the same seats, counters and entrance axes as the player.
export function schedules(w){
 const h=w.academy[2],e=w.links.find(l=>l.side===1&&l.from===3),c=w.canteens[0]
 const [x,z,a]=w.meals[27]
 const ca=Math.cos(a),sa=Math.sin(a)
 w.schedules=[
  {task:'上课',time:29,path:[[-58,110],[-59,115],e.pt(0,-7.45),e.A,h.pt(30,0),h.pt(20.06,0),h.pt(20.06,4.72),h.pt(21.09,4.72)],
   seat:[...h.pt(22.247,5.45),-Math.PI/2-h.a]},
  {task:'就餐',time:18,path:[c.pt(0,4),c.pt(0,-4.65),c.pt(-.48,-7.11)],
   seat:[x-.423*ca+sa*.71,z+.423*sa+ca*.71,-a]},
  {task:'取件',time:3,path:[[-204.8,-51],[-204.8,-72],[-205.86,-74.5]],yaw:-Math.PI/2},
  {task:'散步',time:4,path:[[.7,217],[.7,195],[.7,112],[.7,92]]},
  {task:'散步',time:6,path:[[53,110],[16,110],[-23,110],[-57,110]]},
  {task:'散步',time:5,path:[[125,33],[76,33],[76,104]]}
 ]
}
import {stepNPC,moved} from './stride'
export function updateStudents(s,dt){
 const {campus:S,world:w}=s
 if(!w.schedules)return
 pedestrians(s,dt)
 S.students??=w.schedules.map(({path},i)=>({
  x:path[0][0],z:path[0][1],yaw:0,speed:0,id:i,index:1,returning:false,rest:0,count:0
 }))
 for(const a of S.students){
  const r=w.schedules[a.id],path=r.path
  if(a.rest>0){
   if(s.week){a.cruise=0;moved(a,dt)}
   a.rest-=dt
   if(a.rest<=0&&a.busy){
    a.count++
    a.busy=false;a.holding=r.task==='取件'
    a.sitting=false;[a.x,a.z]=path.at(-1)
    a.returning=true;a.index=path.length-2
   }
   continue
  }
  const [x,z]=path[a.index],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)
  if(d<.012){
   a.speed=0
   if(a.index===0){a.returning=a.holding=false;a.index=1;a.rest=4+a.id}
   else if(a.index===path.length-1){
    a.busy=true;a.rest=r.time
    if(r.seat){[a.x,a.z,a.yaw]=r.seat;a.sitting=true}
    else if(r.yaw!=null)a.yaw=r.yaw
   }else a.index+=a.returning?-1:1
   continue
  }
  const speed=1.47+.094*a.id,f=s.week?stepNPC(a,dt,speed,d)/d:Math.min(1,speed*dt/d),X=a.x+dx*f,Z=a.z+dz*f
  if(w.test(X,Z,.248)||Math.hypot(X-s.hero.x,Z-s.hero.z)<.64&&Math.abs(s.hero.y-w.elevation(X,Z))<1.9){
   a.rest=.28;a.speed=0;continue
  }
  a.x=X;a.z=Z;if(s.week)moved(a,dt,dx*f,dz*f);else{a.yaw=Math.atan2(dx,-dz);a.speed=speed}
 }
}
