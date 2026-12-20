// Local court coordinates: the player defends +z. All game clocks are simulation seconds.
import {stride} from "./stride"
import {sin,cos,abs,hypot,clamp,max,min,PI,random,angle,ease} from './space'
export const games=[
 {name:'篮球',x:-43,z:380,w:7.5,l:14,net:0,color:0x397581,ball:0xd66b26,r:.123,tip:'推进到三分线内，按住投篮，在金色区松手。防守时贴近对方点抢断。'},
 {name:'足球',x:43,z:380,w:11,l:15,net:0,color:0x478a6b,ball:0xfffbeb,r:.18,tip:'摇杆带球，左右挑选射门角度，蓄力后松开。靠近对手点抢断，球门前可封堵。'},
 {name:'羽毛球',x:-43,z:417,w:3.05,l:6.7,net:1.53,color:0x158779,ball:0xffffff,r:.068,tip:'点击发球。跟随落点，在球落地前点挥拍。左右控制方向，前推吊网前，后拉打高远。'},
 {name:'网球',x:43,z:417,w:5.48,l:11.89,net:.92,color:0x498473,ball:0xd7fc46,r:.09,tip:'点击发球。迎球截击或等第一次弹起再回击，二次落地失分。左右调方向，前短后深。'}
]
const at=(x,z,y=0)=>({x,z,y})
const unit=(z,yaw)=>({...at(0,z),yaw,speed:0,swing:0,phase:0,alt:0})
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function move(a,x,z,speed,dt){
 const d=hypot(x-a.x,z-a.z),v=min(speed,d/dt)
 a.speed=v;stride(a,dt,v*dt,a.yaw)
 if(d>.001){a.x+=(x-a.x)/d*v*dt;a.z+=(z-a.z)/d*v*dt}
}
export class Match{
 constructor(id,emit=()=>{},seed=402,pairs=false){
  this.pairs=pairs;this.limit=[7,3,5,4][id];this.passes=0;this.feedback="";this.flash=0;this.returns=[0,0,0,0]
  this.remaining=id===1?90:Infinity;this.id=id;this.c=games[id];this.emit=emit;this.rand=random(seed+id)
  this.score=[0,0];this.time=0;this.steer=0;this.push=0;this.wait=0;this.over=false;this.caption=''
  this.next(0)
 }
 next(server){
  const {l}=this.c,rally=this.id>=2
  this.players=[unit(l*(rally?.74:.52),0),unit(-l*(rally?.74:.52),PI)]
  if(this.pairs){
   this.players.push(unit(l*.49,0),unit(-l*.49,PI))
   for(const [j,a] of this.players.entries())a.x=this.c.w*(j<2?-.48:.48)
  }
  this.passing=null;this.basketValue=2;this.clock=16;this.owner=server;this.b=at(0,0,1);this.delay=.9;this.charging=false;this.power=0
  this.last=server;this.rally=0;this.buffer=0;this.lock=0;this.holdTime=0;this.pin=null
  if(!this.pairs)this.players[1].x=rally?0:1.3
  this.attach()
 }
 point(side,why){
  if(this.wait||this.over)return
  const points=this.id===0?this.basketValue:1
  this.score[side]+=points;this.caption=why+' · '+(side?'对方得分':'我方得分')
  this.emit(side?'bump':'signal',this.c)
  this.wait=1.36;this.server=1-side;this.charging=false
  if(this.score[side]>=this.limit){this.over=true;this.caption=side?'惜败 · 再练一局？':'获胜 · 好球！'}
 }
 get action(){
  if(this.over)return '结算'
  if(this.wait)return '换球'
  if(this.id>1)return this.owner===0?'发球':'挥拍'
  if(this.passing)return '接应'
  if(this.owner===2)return '要球'
  if(this.owner%2===1)return '抢断'
  if(this.owner<0)return this.id?'封堵':'篮板'
  return this.id?'射门':'投篮'
 }
 attach(){
  const a=this.players[this.owner],s=this.owner%2?1:-1
  Object.assign(this.b,{x:a.x+(this.id===0?.36:this.id===1?0:.26),z:a.z+s*.47,y:this.id===0?.16+abs(sin(this.time*8))*.94:this.id===1?.19:1.18})
 }
 press(){
  if(this.over||this.wait||this.lock>0)return
  if(this.id>=2){
   if(this.owner===0)this.returnShot(0)
   else if(this.last===1&&this.owner<0){this.aimX=this.steer;this.aimZ=this.push;this.buffer=.42;this.players[0].swing=.36}
   return
  }
  if(this.owner===0){this.charging=true;this.power=0;return}
  if(this.owner===2){this.pass();return}
  const a=this.players[0],n=this.players[this.owner]
  this.lock=.38;a.swing=.33
  if(this.owner%2===1&&distance(a,n)<2.08){this.take(0);this.emit('take',this.c)}
  else if(this.owner<0&&this.b.age>.34&&distance(a,this.b)<1.97&&this.b.y<2.32)this.take(0)
 }
 release(){
  if(this.charging&&this.owner===0&&!this.wait)this.shoot(0)
  this.charging=false
 }
 take(i){
  if(this.id===0&&i%2!==this.last%2)this.clock=16
  this.passing=null
  this.owner=i;this.charging=false;this.holdTime=0;this.delay=1.04;this.pin=null
  this.attach()
 }
 launch(i,x,z,y,duration,gravity){
  const b=this.b
  b.vx=(x-b.x)/duration;b.vz=(z-b.z)/duration
  b.vy=(y-b.y)/duration+gravity*duration/2
  b.g=gravity;b.bounces=0;b.age=0
  this.pin={x,z};this.owner=-1;this.last=i
  this.players[i].swing=.43;this.emit(this.id===0?'jump':'take',this.c)
 }
 notice(text){this.feedback=text;this.flash=.82}
 pass(){
  if(!this.pairs||this.id>1||this.wait||this.over||this.owner<0||this.owner%2)return
  this.send(this.owner,this.owner===2?0:2)
 }
 send(i,j){
  const a=this.players[i],t=this.players[j],basket=!this.id
  const duration=clamp(distance(a,t)/(basket?15:18),.19,.9)
  this.b.y=basket?1.32:.21
  this.charging=false;this.passes++
  this.launch(i,t.x,t.z,this.b.y,duration,basket?7:1.1)
  this.passing={j,duration}
  this.notice(basket?'胸前传球':'地面传球')
 }
 team(dt){
  const {w,l}=this.c,P=this.players,owner=this.owner,soccer=this.id===1
  for(let i=1;i<4;i++){
   const a=P[i],side=i%2,dir=side?1:-1,t=P[owner]||this.b
   const lane=i===1?-1:1
   let x=a.x,z=a.z,v=soccer?5.89:5.1
   if(owner===i){
    x=lane*min(3,w*.4)+sin(this.time*2);z=dir*(l-1.8)
    if(this.holdTime>.55&&l-dir*a.z<(soccer?8.4:6.45)){this.shoot(i);return}
    if(i===2&&this.holdTime>1.8){this.send(i,0);return}
    if(side&&this.holdTime>.88&&this.delay<=0&&distance(a,P[0])<2.4&&distance(a,P[i===1?3:1])<13){
     this.send(i,i===1?3:1);return
    }
   }else if(owner<0){
    if(soccer&&i===3&&!this.passing&&this.last%2===0&&t.vz<0){
     // A keeper reads the shot after the kick and shuffles across the goal line.
     x=t.age<.205?a.x:clamp(t.x+t.vx*.09,-2.74,2.74);z=-l+1.28;v=3.75
    }else if(this.passing?.j===i){x=this.pin.x;z=this.pin.z}
    else{x=t.x+.16*t.vx;z=t.z+.16*t.vz}
   }else if(owner%2===side){
    x=(t.x>0?-1:1)*w*.56;z=t.z+dir*4.1
   }else{
    const guard=soccer&&i===3
    x=guard?clamp(t.x*.28,-2.44,2.44):t.x*(i===3?.39:.95)
    z=guard?-l+1.28:i===3?(t.z-l)*.5:t.z-dir*1.05
    if(this.delay<=0&&distance(a,t)<(guard?1.25:.94)){
     this.take(i);this.notice('断球');return
    }
   }
   move(a,clamp(x,-w+.3,w-.3),clamp(z,-l+.48,l-.48),v,dt)
   a.yaw=angle(a.yaw,Math.atan2((owner===i?0:t.x)-a.x,a.z-(owner===i?dir*l:t.z)),ease(12,dt))
  }
 }
 shoot(i){
  const a=this.players[i],basket=!this.id,s=i%2?1:-1,b=this.b
  const goal=s*(this.c.l-(basket?1.25:0))
  const strength=i?.62+(this.rand()-.5)*.48:this.power
  const diff=abs(strength-.63),d=hypot(a.x,goal-a.z)
  const contest=this.players.some((p,j)=>i%2!==j%2&&distance(a,p)<1.52)?.044:0
  this.basketValue=d>=6.75?3:2
  this.notice(basket?(d<2.3?'上篮':this.basketValue===3?'远投':'跳投'):(strength>.72?'劲射':'推射'))
  b.x=a.x;b.z=a.z;b.y=basket?2.09:.21
  if(basket){
   const err=max(0,diff+contest-max(.04,.19-d*.007))*(3.2+d*.16)
   this.launch(i,err*(this.rand()<.5?-1:1),goal-s*err*.48,3.05,.87+d*.043,11)
  }else{
   const x=i?(this.rand()-.5)*5.3:this.steer*2.82
   this.launch(i,x,goal,.22+strength*1.58,max(.22,d/(10+strength*15)),5)
  }
 }
 returnShot(i){
  const slot=i;i%=2;this.returns[slot]++
  const {w,l}=this.c,s=i?1:-1,b=this.b,bird=this.id===2
  const lateral=i?this.rand()*1.8-.9:this.steer
  const depth=i?this.rand()*.36+.46:.6-this.push*.24
  const serve=this.owner>=0
  const x=serve?(b.x>0?-1:1)*w*.47:lateral*w*.86,z=s*l*(serve?(bird?.63:.49):depth)
  const smash=bird&&!serve&&b.y>1.67&&(i?this.rand()<.25:this.push>.33)
  this.notice(serve?'发球':bird?smash?'扣杀':depth>.68?'高远球':'吊球':b.bounces?'底线回击':'截击')
  const near=abs(b.z)<l*.43
  b.y=max(.68,b.y)
  const span=abs(b.z)+abs(z),f=clamp(abs(b.z)/span,.07,.93)
  const g=bird?15:10
  const clear=this.c.net+.21-(1-f)*b.y-f*this.c.r
  const time=max(bird?smash?.52:.83:1.01,span/(bird?smash?17:10.6:16),Math.sqrt(max(0,2*clear/(g*f*(1-f)))))+(near?.04:0)
  this.launch(slot,x,z,this.c.r,time,g);this.last=i
  this.rally++;this.delay=i?0:.18+min(.55,this.rally*.043);this.buffer=0
 }
 reach(r){
  // After repeated exchanges, a late reach near the sideline costs more than a central ball.
  return this.pairs?r*clamp(1-max(0,this.rally-5)*.072*(.8+.6*abs(this.b.x)/this.c.w),.27,1):r
 }
 advance(dt){
  const b=this.b,old={...b},c=this.c
  b.age+=dt;b.x+=dt*b.vx;b.z+=dt*b.vz;b.y+=dt*(b.vy-.5*b.g*dt);b.vy-=dt*b.g
  if(this.id>=2){
   if(old.z*b.z<=0&&b.y<c.net){this.point(1-this.last,'触网');return}
   const i=1-this.last,a=this.players[i],range=i?this.reach(1.53):2.04
   if((i?b.z<-.35:b.z>.35)&&b.y<2.52&&b.y>.09&&b.vy<2&&distance(a,b)<range){
    if(i||this.buffer>0){if(!i){this.steer=this.aimX;this.push=this.aimZ}this.returnShot(i);return}
   }
   if(this.pairs&&b.y<2.42&&b.vy<1.9&&b.y>.08&&(i?b.z<-.35:b.z>.35)){
    const friend=this.players[i+2]
    if(distance(friend,b)<(i?this.reach(1.32):1.56)&&(i||distance(a,b)>1.64)){
     if(!i){this.steer=this.rand()>.5?.89:-.89;this.push=this.rand()-.63}
     this.returnShot(i+2);return
    }
   }
   if(b.y<=c.r){
    if(b.bounces===0&&(abs(b.x)>c.w||abs(b.z)>c.l)){this.point(i,'出界');return}
    if(this.id===2||b.bounces){this.point(this.last,this.id===2?'落地':'二跳');return}
    b.y=c.r;b.vy=abs(b.vy)*.71;b.vz*=.65;b.vx*=.65;b.bounces++;this.emit('tap',c)
    this.pin={x:b.x+b.vx*.31,z:b.z+b.vz*.31}
   }
   return
  }
  if(this.passing){
   const {duration,j}=this.passing
   for(const [k,p] of this.players.entries())if(k%2!==j%2&&distance(p,b)<.78&&b.y<1.91){
    this.take(k);this.notice('拦截');return
   }
   if(b.age>=duration){
    this.passing=null
    if(distance(this.players[j],b)<1.68){this.take(j);this.notice('接球')}
   }
   return
  }
  const sign=this.last%2?1:-1
  if(!this.id&&old.y>=3.05&&b.y<3.05){
   if(hypot(b.x,b.z-sign*(c.l-1.25))<.42){this.point(this.last%2,this.basketValue+' 分入网');return}
   this.emit('bump',c);b.vz=-sign*4.5;b.vx=clamp(b.vx,-3,3);b.vy=1
  }
  if(this.id===1&&abs(b.z)>=c.l){
   if(abs(b.x)<3&&b.y<2.28){this.point(b.z<0?0:1,'进球');return}
   b.z=Math.sign(b.z)*(c.l-.1);b.vz*=-.6
  }
  if(b.y<c.r){b.y=c.r;b.vy=abs(b.vy)*.55;b.vx*=.88;b.vz*=.88}
  if(abs(b.x)>c.w){b.x=Math.sign(b.x)*(c.w-.1);b.vx*=-.75}
  if(abs(b.z)>c.l){b.z=Math.sign(b.z)*(c.l-.1);b.vz*=-.7}
  for(let i=0;i<this.players.length;i++)if(b.age>(i===this.last?.47:.09)&&b.y<1.87&&distance(this.players[i],b)<(this.id?(this.pairs&&i===3?1.03:.69):1.31)){this.take(i);break}
 }
 step(dt,input){
  if(this.over)return
  if(this.id===1){
   this.remaining=max(0,this.remaining-dt)
   if(!this.remaining){
    const diff=this.score[0]-this.score[1]
    this.over=true;this.charging=false;this.caption='终场 · '+(diff===0?'平局':diff>0?'我方获胜':'对方获胜')
    this.emit(diff<0?'bump':'signal',this.c)
    return
   }
  }
  this.time+=dt;this.flash-=dt;this.lock-=dt;this.delay-=dt;this.buffer-=dt
  if(this.wait>0){
   this.wait=max(0,this.wait-dt)
   if(!this.wait)this.next(this.server)
   return
  }
  const {w,l}=this.c,[a,n]=this.players,b=this.b,rally=this.id>=2
  this.steer=input.r||0;this.push=input.f||0
  for(const p of this.players)p.swing=max(0,p.swing-dt)
  const speed=rally?6.7:7.65
  const ax=a.x+this.steer*speed*dt,az=a.z-this.push*speed*dt
  move(a,clamp(ax,-w,w),clamp(az,rally?.46:-l+.85,l-.85),speed,dt)
  if(this.id===0&&this.owner>=0&&(this.clock-=dt)<0){
   this.next(1-this.owner%2);this.notice('进攻超时 · 交换球权');return
  }
  if(this.charging)this.power=min(1,this.power+dt*1.06)
  if(this.owner>=0){this.attach();this.holdTime+=dt}
  if(rally){
   if(this.owner===1&&this.delay<=0)this.returnShot(1)
   const q=this.last===0&&this.owner<0&&this.delay<0?this.pin:null
   if(this.pairs){
    const [,,mate,partner]=this.players
    const target=this.last===1&&this.owner<0?this.pin:null
    const right=a.x<=0?1:-1
    const cover=target&&target.x*right>0&&distance(a,target)>1.78?target:null
    const pace=max(2.5,(this.id===2?4.15:6)-this.rally*.21)
    const defend=(u,t,side,end,speed)=>{
     move(u,clamp(t?.x??side*w*.51,-w,w),clamp((t?.z??end*l*.54)*end,.59,l-.32)*end,speed,dt)
    }
    defend(mate,cover,right,1,pace)
    defend(n,q&&q.x<=0?q:null,-1,-1,pace)
    defend(partner,q&&q.x>0?q:null,1,-1,pace)
    for(const [leader,other] of [[a,mate],[n,partner]]){
     if(distance(leader,other)<.76)other.x=clamp(leader.x+(leader.x>0?-.78:.78),-w,w)
    }
   }else move(n,clamp(q?.x||0,-w,w),clamp(q?.z??-l*.68,-l+.3,-.47),max(2.5,(this.id===2?4.1:6)-this.rally*.14),dt)
   if(this.owner===0&&this.holdTime<.17)this.lock=0
  }else if(this.pairs)this.team(dt)
  else if(this.owner===1){
   const d=l-n.z
   move(n,sin(this.time*1.7)*min(3,d*.29),l-2.85,4.45,dt)
   if(d<7.7&&this.delay<=0)this.shoot(1)
  }else if(this.owner===0){
   move(n,a.x*.87,max(-l+.92,a.z-1.67),4.72,dt)
   if(this.delay<0&&distance(n,a)<1.1)this.take(1)
  }else move(n,clamp(b.x,-w,w),clamp(b.z,-l+.56,l-.56),4.5,dt)
  if(this.owner<0)this.advance(dt)
  a.yaw=angle(a.yaw,rally?0:Math.atan2(-a.x,a.z+l),ease(12,dt))
  if(!this.pairs||rally)n.yaw=angle(n.yaw,rally?PI:Math.atan2(a.x-n.x,n.z-a.z),ease(12,dt))
 }
}
