import {response,stride} from './stride'
import {weekStep,goal,nearFriend,talk,weekendKey} from './weekend'
import {stepRealm,realmAction} from './mirage'
import {updateStudents} from './students'
import {stepCampus,initSession,actions} from './facilities'
import {PI,clamp,sin,cos,atan2,hypot,dist,max,min,abs,mix,angle,ease,sites,depots,area} from './space'
export const saveKey='lh-afterlight-1'
// Only import campus records. Extra state from retired sessions is not interpreted.
const profileFields=new Set('v campus deck air x z yaw active peace complete clock car cars health kits energy last kills dead loot'.split(' '))
const campusFields=new Set('time season weather snow skin books parcel lights pc storage closed entry washers tap ride seat layout students pedestrians serviceTime tick'.split(' '))
const heroStart=()=>({x:-18.2,z:309.1,yaw:0,alt:0,y:0,vy:0,flying:false,landing:false,jolt:0,speed:0,dash:0,vx:0,vz:0})
function worldAt(world,p){
 const h=world.dorm?.(p.x,p.z)
 return h&&h.inside(p.x,p.z)&&p.y<.48+(h.levels||6)*h.height?h:null
}
export class Life{
 constructor(world,vehicles,on){
  this.original=this.world=world;this.cars=vehicles;this.on=on||(()=>{})
  this.reset()
  this.menu=true
 }
 get nearbyActions(){return this.horde||this.realm||this.week&&(this.week.match||this.week.talk||this.week.transition)?[]:actions(this)}
 reset(street=false){
  this.horde=null;this.week=null;this.world=street?this.district:this.original
  this.realm=null
  this.campus=initSession(this.world)
  this.car=null;this.autostop=false;this.hero=heroStart();this.yaw=.016;this.pitch=.145;this.zoom=1
  this.clock=0;this.night=0;this.active=0;this.waypoint=null
  this.complete=false;this.peace=false;this.map=false;this.menu=false;this.paused=false
  this.driveTimer=0;this.zone='';this.zoneT=0
  this.message='';this.timeLeft=0;this.stamp=0;this.lastInput=0
  this.beacons=sites.map((s,id)=>({...s,id}))
  this.cars.forEach((v,i)=>{
    const [x,z,yaw]=depots[i]
    Object.assign(v,{x,z,yaw,speed:0,steer:0,travel:0,stop:false})
  })
  this.toast('沿杏坛路向北，寻找图书馆前的信标',4)
 }
 get focus(){return this.car||this.hero}
 get running(){return !this.menu&&!this.paused&&!this.map}
 get target(){
  if(this.horde)return this.horde.nearest?{x:this.horde.nearest.x,z:this.horde.nearest.z,name:"丧尸"}:null
  if(this.week?.match||this.week?.talk)return null
  if(this.waypoint)return this.waypoint
  if(this.week)return goal(this.week)
  if(this.complete||this.peace)return null
  const remaining=this.beacons.filter((_,i)=>i<4&&!(this.active&(1<<i)))
  return remaining.length?remaining.sort((a,b)=>dist(this.focus,a)-dist(this.focus,b))[0]:this.beacons[4]
 }
 get count(){return (this.active&1)+((this.active>>1)&1)+((this.active>>2)&1)+((this.active>>3)&1)}
 near(arr,range,allow=()=>true){
  let out=null
  for(let a of arr){const d=dist(this.focus,a)
    if(d<range&&allow(a)){out=a;range=d}
  }
  return out
 }
 get context(){
  if(this.horde)return null
  if(this.realm||this.week&&(this.week.talk||this.week.match||this.week.transition))return null
  const npc=nearFriend(this)
  if(npc)return npc
  if(this.car)return {key:'exit',label:abs(this.car.speed)>1.5?'减速下车':'下车'}
  if(this.hero.flying||this.hero.alt>.13)return null
  if(!this.peace){
   const b=this.near(this.beacons,4.4,v=>!(this.active&(1<<v.id))&&this.world.clear(this.hero,v,.1,1.70))
   if(b)return b.id===4&&this.count<4?{key:'locked',label:'查看信号'}:{key:'beacon',value:b,label:b.id===4?'发送信号':'重启信标'}
  }
  let c=this.near(this.cars,4.35,v=>this.world.clear(this.hero,v,.18,.92))
  if(c)return {key:'drive',label:this.week&&c.id<3?['驾驶小车','驾驶旅行车','驾驶轿跑'][c.id]:'驾驶校车',value:c}
  return null
 }
 toast(message,t=2.3){this.message=message;this.timeLeft=t}
 blink(zone){this.zone=zone;this.zoneT=3.9}
 use(){
  const a=this.context
  if(!a)return this.toast('靠近车辆或信标即可互动')
  const p=this.hero
  if(a.key==='friend'){talk(this,a.value);return}
  if(a.key==='drive'){
   if(this.week)this.week.transition={u:0,enter:true,car:a.value,x:p.x,z:p.z,yaw:p.yaw}
   this.car=a.value;this.yaw=this.car.yaw;this.pitch=.205;this.driveTimer=0
   Object.assign(p,{x:this.car.x,z:this.car.z,vx:0,vz:0,speed:0,dash:0,alt:0,vy:0,y:0})
   this.on('start',p);this.toast('前推加速，左右转向，后拉倒车')
  }else if(a.key==='exit'){
   const c=this.car
   if(abs(c.speed)>1.5){this.autostop=true;return this.toast('正在停车，停稳后自动下车')}
   for(let i of [-PI/2,PI/2,PI,0,-.79,.79,2.36,-2.36]){
    const d=abs(cos(i))>.56?3.15:1.94
    const x=c.x+d*sin(i+c.yaw),z=c.z-d*cos(i+c.yaw)
    if(this.world.test(x,z,.45)||!this.world.clear(c,{x,z},.3,.18)||this.cars.some(k=>k!==c&&hypot(x-k.x,z-k.z)<2.15))continue
    if(this.week)this.week.transition={u:0,enter:false,car:c,x,z,yaw:c.yaw}
    p.x=x;p.z=z;p.yaw=c.yaw;c.speed=0;c.steer=0;this.car=null;this.pitch=.15;this.autostop=false
    this.on('take',p);this.persist();return
   }
   this.autostop=false;this.toast('车门外空间不足，请挪到开阔处')
  }else if(a.key==='locked'){
    this.toast('尚有 '+(4-this.count)+' 座信标离线')
  }else if(a.key==='beacon'){
    const b=a.value
    this.active|=1<<b.id;this.waypoint=null
    this.on('signal',b)
    if(b.id===4){this.complete=true;this.paused='won'}
    else this.toast(this.count===4?'四座信标已连接，前往田径场中央发送信号':b.name+'已连接',3.6)
  }
  this.persist()
 }
 act(type){
  if(this.week&&(this.week.talk||this.week.match||this.week.transition))return
  if(this.campus.seat||this.campus.ride)return
  if(!this.running)return
  const p=this.hero
  if(this.horde&&type!=='jump'&&type!=='dash')return this.horde.act(type)
  if(this.realm)return realmAction(this,type)
  if(type==='use')return this.use()
  if(this.car)return
  if(type==='dash'){
   p.dash=p.dash?0:1
   if(p.dash){this.on('dash',p)}
   return
  }
  if(type==='jump'&&!p.flying&&p.alt<=0){
   p.vy=6.75;p.alt=.003;this.on('jump',p);return
  }
  if(type==='fly'&&this.peace){
   if(!p.flying){
    p.flying=true;p.landing=false;p.vy=0;p.alt=0
    p.y=max(p.y,this.world.elevation(p.x,p.z,p.y-p.alt)+.08)
    this.toast('飞行中，按住升降，松开悬停',1.7)
   }else{
    p.landing=!p.landing
    if(p.landing)this.toast('正在降落，再点一次悬停',1.2)
   }
   return
  }
 }
 air(dt,input){
  const p=this.hero,w=this.world
  const vertical=(input.up?1:0)-(input.down?1:0)
  if(vertical)p.landing=false
  const speed=p.dash||input.fast?32:14
  const dy=vertical*speed*dt,dx=p.vx*dt,dz=p.vz*dt
  const n=Math.ceil(max(abs(dx),abs(dz),abs(dy),dt*31)/.24)
  for(let i=0;i<n;i++){
   const ground=w.elevation(p.x,p.z,p.y-p.alt)
   const rebound=!p.landing&&!vertical&&p.vy>0
   const y=clamp(p.y+(p.landing?-dt*26:rebound?dt*9:dy)/n,ground,190)
   if(rebound)p.vy=max(0,p.vy-dt*9/n)
   else p.vy=0
   const blocked=(x,z,Y)=>w.airBlocked(x,z,Y)||Y<2&&this.cars.some(c=>hypot(x-c.x,z-c.z)<2.4)
   if(!blocked(p.x,p.z,y))p.y=y
   else if(p.landing){
    p.landing=false;p.vy=2.8;this.toast('下方有障碍，请移至空地再降落',2.2)
   }
   if(!blocked(p.x+dx/n,p.z,p.y))p.x+=dx/n
   if(!blocked(p.x,p.z+dz/n,p.y))p.z+=dz/n
   if(p.landing&&p.y<=ground+.025&&!w.test(p.x,p.z,.38,null,ground+.68)){
    Object.assign(p,{landing:false,flying:false,alt:0,vy:0,vx:0,vz:0,y:ground})
    this.pitch=clamp(this.pitch,-.43,1.01);p.jolt=.13;this.on('land',p);return
   }
  }
 }
 move(p,dx,dz,r){
  const bump=this.world.move(p,dx,dz,r)
  for(const c of this.cars)if(p!==c&&dist(p,c)<4.5){
   const x=p.x-c.x,z=p.z-c.z,s=sin(c.yaw),k=cos(c.yaw)
   const u=x*k+z*s,v=z*k-x*s,ox=.838+r-abs(u),oz=2.03+r-abs(v)
   if(ox>0&&oz>0){
    const l=ox<oz?ox*Math.sign(u||1):0,m=oz<=ox?oz*Math.sign(v||1):0
    p.x+=l*k-m*s;p.z+=l*s+m*k
    this.world.test(p.x,p.z,r,p)
    return true
   }
  }
  return bump
 }
 ride(dt,input){
  const c=this.car
  const accel=input.f,braking=input.brake||this.autostop
  const trim=this.week&&c.id<3?c.id:-1
  const maxSpeed=(input.fast?23.1:16.7)*(trim===2?1.27:trim===1?.93:1)
  const thrust=trim===2?9.36:trim===1?6.32:7.42
  const old=c.speed
  if(braking)c.speed=Math.sign(old)*max(0,abs(old)-19*dt)
  else if(abs(accel)>.02){
   c.speed+=clamp((accel>0?maxSpeed:8.1)*accel-c.speed,-dt*10.5,dt*thrust)
  }else c.speed=Math.sign(old)*max(0,abs(old)-dt*(1.8+abs(old)*.094))
  c.steer=mix(c.steer,input.r,ease(7.8,dt))
  const yaw=c.yaw
  c.yaw+=(trim===1?1.49:trim===2?1.82:1.68)*c.steer*clamp(c.speed/3.5,-1,1)*dt*(1-abs(c.speed)*.014)
  c.stop=braking||old>c.speed+.06
  const nx=sin(c.yaw),nz=-cos(c.yaw)
  const oldX=c.x,oldZ=c.z
  const n=max(1,Math.ceil(abs(c.speed)*dt/.38))
  let bump=false
  for(let i=0;i<n;i++){
   let dx=nx*c.speed*dt/n,dz=nz*c.speed*dt/n
   if(this.world.elevation(c.x+dx,c.z+dz)>.08||this.move(c,dx,dz,.92))bump=true
   for(let k of [-1,1]){
    const test={x:c.x+nx*1.15*k,z:c.z+nz*1.15*k}
    if(this.world.test(test.x,test.z,.93,test)){
     c.x=test.x-nx*1.15*k;c.z=test.z-nz*1.15*k;bump=true
    }
   }
   if(bump)break
  }
  if(this.week&&!bump){
   for(const n of this.week.people){
    const dx=n.x-c.x,dz=n.z-c.z
    if(abs(dx*nx+dz*nz)<2.46&&abs(dx*nz-dz*nx)<1.21&&dist(c,n)<hypot(oldX-n.x,oldZ-n.z)){bump=true;break}
   }
  }
  if(bump){
    if(old>4)this.on('bump',c)
    c.x=oldX;c.z=oldZ;c.yaw=yaw;c.speed=0
  }
  c.travel+=c.speed*dt/.306
  this.driveTimer-=dt
  if(this.driveTimer<=0&&abs(c.speed)>.29)this.yaw=angle(this.yaw,c.yaw,ease(4.8,dt))
  Object.assign(this.hero,{x:c.x,z:c.z,yaw:c.yaw,speed:0})
  if(this.autostop&&abs(c.speed)<.15)this.use()
 }
 step(dt,input){
  if(!this.running)return
  this.clock+=dt;this.timeLeft-=dt;this.zoneT-=dt;this.stamp+=dt
  const p=this.hero
  p.jolt=max(0,p.jolt-dt)
  if(this.week&&weekStep(this,dt,input))return
  if(this.peace&&!this.realm)updateStudents(this,dt)
  if(this.realm)return stepRealm(this,dt,input)
  if(stepCampus(this,dt))return
  if(this.car)this.ride(dt,input)
  else{
   const f=input.f,r=input.r,m=min(1,hypot(f,r)),dir=this.yaw+atan2(r,f),dash=p.dash>0
   const sprint=dash||input.fast
   const speed=(p.flying?(sprint?44:12):dash?9.56:sprint?7.65:4.22)*m
   const respond=(old,to)=>p.flying?mix(old,to,ease(12,dt)):response(old,to,dt,m>0)
   p.vx=respond(p.vx,speed*sin(dir))
   p.vz=respond(p.vz,-speed*cos(dir))
   const ox=p.x,oz=p.z
   if(p.flying)this.air(dt,input)
   else{
    this.move(p,p.vx*dt,p.vz*dt,.372)
    const ground=this.world.elevation(p.x,p.z,p.y-p.alt)
    if(p.alt>0){
     p.vy-=16.9*dt
     const h=max(0,p.alt+dt*p.vy)
     if(p.vy>0&&this.world.test(p.x,p.z,.35,null,ground+h+1.85))p.vy=0
     else p.alt=h
     if(!p.alt){
      p.jolt=.19;p.vy=0;this.on('land',p)
      this.world.test(p.x,p.z,.374,p)
     }
    }
    p.y=ground+p.alt
   }
   p.speed=hypot(p.x-ox,p.z-oz)/max(.001,dt)
   if(p.flying)p.yaw=angle(p.yaw,this.yaw,ease(23,dt))
   else if(this.week){
    const g=stride(p,dt,p.speed*dt,m>.05?dir:p.yaw)
    p.yaw=g.yaw
   }else if(m>.05)p.yaw=angle(p.yaw,dir,ease(16,dt))
  }
  const house=worldAt(this.world,p)
  const newArea=this.week&&p.z>330&&p.y-p.alt>10.8?'南岸里 · 屋顶观景台':this.week&&p.z>330?(p.z<360?"南岸里 · 沿街商铺":"南岸里 · 运动公园"):p.y-p.alt>4.51&&this.world.diningHeight?.(p.x,p.z,p.y-p.alt)&&!p.flying?"味邦餐厅 · 二层":this.world.bridgeHeight?.(p.x,p.z,p.y-p.alt)&&!p.flying?'教学区 · '+(1+Math.round((p.y-p.alt-.48)/3.73))+'层连廊':p.y-p.alt>4.74&&this.world.galleryFloor(p.x,p.z,p.y-p.alt)?'商业街 · 二层连廊':house?house.zone(p.x,p.z,p.y-p.alt):area(p.x,p.z)
  if(newArea!==this.zone)this.blink(newArea)
  if(this.waypoint&&dist(p,this.waypoint)<4.1){this.waypoint=null;this.toast('已抵达标记位置')}
  if(this.horde)this.horde.tick(dt,input)
  if(this.stamp>6){this.stamp=0;this.persist()}
 }
 snapshot(){
  const {yaw}=this.hero
  const {ride,seat,...campus}=this.campus
  const {x,z}=seat||this.hero
  return {v:1,campus,deck:this.week&&z>=346?this.hero.y-this.hero.alt:this.world.diningHeight?.(x,z,this.hero.y-this.hero.alt)||this.world.bridgeHeight?.(x,z,this.hero.y-this.hero.alt)||(worldAt(this.world,this.hero)?this.hero.y-this.hero.alt:this.world.galleryFloor(x,z,this.hero.y-this.hero.alt)),air:this.peace&&this.hero.flying?this.hero.y:null,x,z,yaw,active:this.active,peace:this.peace,complete:this.complete,clock:this.clock,
   car:this.car?.id??-1,cars:this.cars.map(({x,z,yaw})=>[x,z,yaw])}

 }
 persist(){
  if(this.horde)return this.horde.save()
  if(this.menu||this.demo||this.realm)return
  if(this.week){
   try{localStorage.setItem(weekendKey,JSON.stringify({version:1,story:this.week.story,profile:this.snapshot()}))}catch{this.noStorage=true}
   return
  }
  try{localStorage.setItem(this.peace?saveKey+'-free':saveKey,JSON.stringify(this.snapshot()))}catch{this.noStorage=true}
 }
 acceptsProfile(d){
  return !!d&&d.v===1&&typeof d.peace==='boolean'&&Object.keys(d).every(k=>profileFields.has(k))&&
   (!d.campus||Object.keys(d.campus).every(k=>campusFields.has(k)))
 }
 restore(d,street=false){
  if(d&&!this.acceptsProfile(d)){this.reset();this.peace=true;return true}
  if(!d||d.v!==1||![d.x,d.z,d.yaw,d.clock].every(Number.isFinite)||!Array.isArray(d.cars)||d.cars.length!==this.cars.length||
     !d.cars.every(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isFinite)))return false
  this.reset(street)
  if(d.campus?.layout===18&&Number.isFinite(d.deck)&&d.deck>0&&d.air==null&&d.car===-1){
   // Preserve local coordinates in the adjusted wings on a one-time r10 import.
   for(const [i,o] of (this.world.originalClassrooms||[]).entries()){
    const dx=d.x-o.x,dz=d.z-o.z,u=dx*cos(o.a)-dz*sin(o.a),t=dx*sin(o.a)+dz*cos(o.a)
    if(abs(u)>49||abs(t)>11.5)continue
    const [x,z]=this.world.academy[i].pt(u,t)
    d={...d,x,z};break
   }
  }
  this.campus=initSession(this.world,d.campus)
  for(let k of ['x','z','yaw'])this.hero[k]=d[k]
  for(let k of ['active','peace','complete','clock'])this[k]=d[k]
  d.cars.forEach(([x,z,yaw],i)=>Object.assign(this.cars[i],{x,z,yaw}))
  this.car=this.cars[d.car]||null
  for(const c of this.cars)this.world.safePosition(c,1.87)
  if(this.car)Object.assign(this.hero,{x:this.car.x,z:this.car.z})
  const airborne=this.peace&&!this.car&&Number.isFinite(d.air)&&!this.world.airBlocked(d.x,d.z,d.air)
  const saved=Number.isFinite(d.deck)?clamp(d.deck,0,20):0
  if(!airborne){
   if(saved>0&&(street&&d.z>=346||this.world.diningHeight?.(d.x,d.z,saved)||this.world.bridgeHeight?.(d.x,d.z,saved)||this.world.dorm?.(d.x,d.z)||this.world.galleryFloor(d.x,d.z,saved)))this.hero.walkY=saved
   this.world.safePosition(this.hero,.373)
   delete this.hero.walkY
  }
  this.hero.flying=!!airborne;this.hero.y=airborne?clamp(d.air,0,190):this.world.elevation(this.hero.x,this.hero.z,saved)
  if(!airborne){
   for(const e of this.world.lifts||[])if(Math.hypot(this.hero.x-e.x,this.hero.z-e.z)<2.64){
    e.at=e.target=e.h.level(this.hero.y);e.open=1;e.gate.mask=63^(1<<e.at)
   }
  }
  this.yaw=d.yaw
  this.toast('已恢复上次的校园进度')
  return true
 }
}

