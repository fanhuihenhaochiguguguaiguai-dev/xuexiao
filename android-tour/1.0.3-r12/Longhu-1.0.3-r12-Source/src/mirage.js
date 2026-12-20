import {CloudGame,tools} from './cloudGame'
// Session-only light effects with no entity targeting or persistent changes.
import {sin,cos,PI,abs,min,max,hypot,mix,ease,angle,clamp,bounds,area} from './space'
export const forms=[
 {name:'青龙',air:true,eye:2.41,range:14.6,speed:22,r:1.02,ht:2.43,weapon:0},
 {name:'黄豆仔',air:false,eye:1.51,range:3.65,speed:5.9,r:.39,ht:1.45,weapon:1},
 {name:'玄甲坦克',air:false,eye:2.78,range:8.85,speed:12,r:1.35,ht:2.23,weapon:2},
 {name:'凌云战机',air:true,eye:2.45,range:13.3,speed:31,r:1.11,ht:2.31,weapon:3}
]
export const spells=[
 {name:'龙息',color:0x53ffe4,rate:.18,speed:68,size:.19,radius:1.91},
 {name:'连珠焰火',color:0xff7686,rate:.12,speed:62,size:.113,radius:1.21},
 {name:'星辉重炮',color:0xffb342,rate:.92,speed:86,size:.26,radius:4.12},
 {name:'流星齐射',color:0x8cc2ff,rate:.59,speed:101,size:.164,radius:2.19}
]
const hit=(w,x,y,z,r)=>x<bounds[0]+r||z<bounds[2]+r||x>bounds[1]-r||z>bounds[3]-r||
 y<r+w.elevation(x,z,y)||w.test(x,z,r,null,y)
function blocked(w,role,x,y,z,a){
 const {r,ht}=forms[role]
 if(w.airBlocked(x,z,y+.17,ht-.17,r))return true
 const probe=(dx,dz,r,h=ht)=>w.airBlocked(x+dx*cos(a)-dz*sin(a),z+dx*sin(a)+dz*cos(a),y+.16,h-.16,r)
 if(role===2)return probe(0,-1.29,r)||probe(0,1.29,r)
 if(role===3)return probe(0,-2.34,.93)||probe(0,2.12,1)||probe(-2.08,.59,1.15)||probe(2.08,.59,1.15)
 if(role===0)return probe(0,-1.19,.89)||probe(0,1.48,.86)
 return false
}
export function enterRealm(s,role=0,cloud=false){
 s.reset();s.peace=true;s.menu=false;s.zone='镜像南广场'

 s.realm={id:role,weapon:forms[role].weapon,shots:[],marks:[],
  recoil:0,bank:0,travel:0,storm:null,lift:0,bump:0,surge:false,nextReaction:0}
 const p=s.hero
 Object.assign(p,{x:3,z:149,y:forms[role].air?17:0,cd:0,aim:false,yaw:-.35,flying:forms[role].air})
 s.yaw=-.35;s.pitch=forms[role].air?.202:.074
 if(cloud){
  s.zone='浮空船坞';s.realm.cloud=new CloudGame()
  Object.assign(p,{x:0,z:24,yaw:0,y:forms[role].air?5:0})
  s.yaw=0;s.pitch=.022
  s.toast('右手滑动瞄准，按住开火。点下方切换装备',3)
  return
 }
 s.toast('按住右侧连续施放，下方切换形态和技能',3.4)
}
function change(s,id){
 const b=s.realm,p=s.hero,w=b.cloud||s.world
 if(!forms[id]||id===b.id)return
 const m=forms[id],base=w.elevation(p.x,p.z,0)
 let y=m.air?max(p.y,base+3.3):base
 if(!m.air&&p.y>base+4){
  // Descend in place only when there is a continuous clear column.
  for(let h=base;h<p.y;h+=.39)if(blocked(w,id,p.x,h,p.z,s.yaw))return s.toast('下方有遮挡，请移到空地再切换')
 }
 if(blocked(w,id,p.x,y,p.z,s.yaw)||!m.air&&w.test(p.x,p.z,m.r,null,-1))
  return s.toast('空间不足，请移到开阔处')
 Object.assign(p,{speed:0,vx:0,vy:0,vz:0,y,yaw:s.yaw,flying:m.air,alt:0,cd:0,aim:false})
 Object.assign(b,{id,weapon:m.weapon,bank:0,surge:false,recoil:0,travel:0})
 s.pitch=m.air?.18:.083;s.zoom=1
 s.toast(id===2?'摇杆前后行驶、左右转向，右侧滑动转动炮塔':(b.cloud&&id===1?'奶蛙':m.name)+' · '+(b.cloud?tools:spells)[b.weapon].name,2)
}
// Sustain the effect while held. Batches bound memory, never the amount of use.
function fire(s){
 const b=s.realm,p=s.hero
 if(p.cd>0)return
 if(b.cloud)return b.cloud.cast(b,p,s.yaw,s.pitch,forms[b.id].eye,s.clock,s.on)
 const g=spells[b.weapon],a=s.yaw
 p.cd=g.rate;b.recoil=b.weapon===2?1:.41
 const rise=max(.19,min(.87,.26-s.pitch*.44))
 for(const k of b.weapon===3?[-1,0,1]:[0]){
  const yaw=a+k*.21,tilt=rise+(k?0:.062)
  b.shots.push({x:p.x,y:p.y+forms[b.id].eye,z:p.z,dx:sin(yaw)*cos(tilt),
   dy:sin(tilt),dz:-cos(yaw)*cos(tilt),d:0,type:b.weapon,length:14+(k?1.4:0)+3.4*sin(s.clock*4.04)})
 }
 s.on(b.weapon===2?'rumble':'spark',p)
}
function rain(s){
 const b=s.realm,p=s.hero
 if(b.cloud)return
 if(b.storm&&s.clock-b.storm.born<2.67)return
 b.storm={x:p.x+10*sin(s.yaw),y:p.y+2,z:p.z-10*cos(s.yaw),born:s.clock,cast:0,strikes:[]}
 s.on('thunder',p)
}
export function realmAction(s,k){
 const b=s.realm,p=s.hero
 if(k.startsWith('form:'))return change(s,Number(k.slice(5)))
 if(k==='shoot')fire(s)
 if(k==='rain'&&b.id===0)rain(s)
 if(k==='aim')p.aim=!p.aim
 if(k==='jump'&&b.id===1&&!p.alt){p.vy=6.26;p.alt=.008;s.on('jump',p)}
 if(k==='dash')b.surge=!b.surge
 if(k==='spell'){b.weapon=(b.weapon+1)%spells.length;s.toast((b.cloud?tools:spells)[b.weapon].name,1)}
}
function advance(s,dt){
 const b=s.realm
 for(let i=b.shots.length-1;i>=0;i--){
  const q=b.shots[i],d=spells[q.type].speed*dt
  const n=Math.ceil(d/.16)
  let blocked=false
  for(let j=0;j<n;j++){
   const x=q.x+q.dx*d/n,y=q.y+q.dy*d/n,z=q.z+q.dz*d/n
   if(hit(s.world,x,y,z,.15)){blocked=true;break}
   q.x=x;q.y=y;q.z=z;q.d+=d/n
  }
  if(!blocked&&q.d<q.length)continue
  b.shots.splice(i,1)
  if(!blocked)burst(s,q)
 }
}
export function stepRealm(s,dt,i){
 const p=s.hero,b=s.realm,w=b.cloud||s.world,m=forms[b.id]
 p.cd=max(0,p.cd-dt)
 const {f=0,r=0}=i,tank=b.id===2,fast=b.surge||i.fast
 const boost=fast?1.65:1
 b.bump=max(0,b.bump-dt);b.recoil=max(0,b.recoil-dt*3.98)
 let dir=s.yaw+Math.atan2(r,f),speed=min(1,hypot(f,r))*m.speed*boost
 const aiming=b.cloud&&b.id===1&&(i.attack||p.aim||p.cd>0)
 let heading=aiming?angle(p.yaw,s.yaw,ease(19,dt)):tank?p.yaw+r*dt*1.84:angle(p.yaw,m.air?(speed||i.attack||p.aim?s.yaw:p.yaw):speed>0?dir:p.yaw,ease(m.air?5:14,dt))
 if(!blocked(w,b.id,p.x,p.y,p.z,heading))p.yaw=heading
 if(tank){dir=p.yaw;speed=f*m.speed*boost}
 const alpha=ease(speed?(tank?5.1:m.air?4.6:13):10,dt)
 p.vx=mix(p.vx,speed*sin(dir),alpha);p.vz=mix(p.vz,-speed*cos(dir),alpha)
 if(i.brake){p.vx=p.vz=0}
 const oldX=p.x,oldZ=p.z,air=m.air
 b.bank=mix(b.bank,clamp(-r*.34-sin(s.yaw-p.yaw)*.65,-.59,.59),ease(5,dt))
 if(air)p.vy=mix(p.vy,((i.up?1:0)-(i.down?1:0))*11*boost,ease(9,dt))
 else if(p.alt>0)p.vy-=dt*16
 const n=Math.ceil(hypot(p.vx,p.vz,p.vy)*dt/.175)||1
 let knock=false
 for(let k=0;k<n;k++){
  const t=dt/n
  if(air||p.alt>0){
   const y=clamp(p.y+p.vy*t,air?.24:0,b.cloud?32:108)
   if(air){
    if(!blocked(w,b.id,p.x,y,p.z,p.yaw))p.y=y
    else{p.vy=0;knock=true}
   }else{
    const g=w.elevation(p.x,p.z,p.y-p.alt)
    if(p.vy>0&&blocked(w,b.id,p.x,y,p.z,p.yaw))p.vy=0
    else{p.alt=max(0,y-g);p.y=g+p.alt;if(!p.alt)p.vy=0}
   }
  }
  for(const axis of ['x','z']){
   const v=axis==='x'?'vx':'vz'
   if(abs(p[v])<.001)continue
   const x=p.x+(axis==='x'?p.vx*t:0),z=p.z+(axis==='z'?p.vz*t:0)
   const y=air?p.y:w.elevation(x,z,p.y-p.alt)+p.alt
   if(!air&&(abs(y-p.y)>.31)||blocked(w,b.id,x,y,z,p.yaw)){
    if(abs(p[v])>1.12)knock=true
    p[v]=0
   }else{p.x=x;p.z=z;p.y=y}
  }
 }
 if(knock&&!b.bump){
  b.bump=1.32;s.toast('碰到障碍，请转向或后退',1.09);s.on('bump',p)
 }
 p.speed=hypot(p.x-oldX,p.z-oldZ)/dt;b.travel+=dt*p.speed
 b.lift=mix(b.lift,clamp(-p.vy*.024,-.34,.34),ease(8,dt))
 if(i.attack)fire(s)
 if(b.cloud)return b.cloud.tick(b,p,dt,s.clock,s.on)
 advance(s,dt);weather(s)
 if(i.rain&&b.id===0)rain(s)
 if(s.zoneT<=0){s.zone=area(p.x,p.z);s.zoneT=.32}
 if(s.waypoint&&hypot(p.x-s.waypoint.x,p.z-s.waypoint.z)<4)s.waypoint=null
}

function burst(s,t){
 const b=s.realm
 b.marks.unshift({...t,r:spells[t.type].radius,time:s.clock})
 if(b.marks.length>14)b.marks.pop()
 if(b.nextReaction>s.clock)return
 b.nextReaction=s.clock+.44
 s.on('shatter',t)
  for(const a of s.campus.pedestrians||[]){
   if(hypot(a.x-t.x,a.z-t.z,t.y-1)>(b.storm?23:17)||a.recover>s.clock)continue
   a.startled=s.clock+.33+.035*(a.id%6);a.recover=a.startled+1.85+(a.id%7)*.18
   a.pause=0
   const target=s.world.walks?.nodes[a.target]
   if(target&&(target.x-a.x)*(a.x-t.x)+(target.z-a.z)*(a.z-t.z)<0){
    const id=a.previous;a.previous=a.target;a.target=id
   }
  }
}
function weather(s){
 const b=s.realm,a=b.storm
 if(!a)return
 const age=s.clock-a.born
 if(age>=2.67){b.storm=null;return}
 if(a.cast<5&&age>.56+.281*a.cast){
  const i=a.cast++,theta=i*PI*.5+.56
  const q={x:a.x+(i?4.87*cos(theta):0),y:a.y,z:a.z+(i?4.87*sin(theta):0),dx:0,dy:-1,dz:0,type:0,time:s.clock}
  if(hit(s.world,q.x,q.y,q.z,.23))return
  a.strikes.push(q)
  burst(s,q)
  s.on('rumble',q)
 }
}
