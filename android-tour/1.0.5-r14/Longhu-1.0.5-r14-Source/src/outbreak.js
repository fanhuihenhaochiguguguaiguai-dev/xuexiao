import {sin,cos,atan2,hypot,dist,max,min,abs,angle,ease,PI} from './space'
const key='lh-afterlight-outbreak-1'
export function outbreak(s,again=false){
 s.reset();s.menu=false;s.peace=false
 const p=s.hero
 Object.assign(p,{x:3,z:112,yaw:0,health:100,kits:2,energy:100,inv:2,hitMark:0,hit:0,blast:0,cd:0,fx:0,kick:0,recoil:0,aim:false})
 s.yaw=0;s.pitch=.061;s.zone='图书馆南广场'
 s.horde=new Pack(s,again)
 s.horde.spawn()
}
class Pack{
 constructor(s,again){
  this.sim=s;this.world=s.world;this.hero=s.hero;this.on=s.on;this.move=s.move.bind(s)
  let last
  try{last=JSON.parse(localStorage.getItem(key))}catch{}
  this.best=last?.best|0
  this.round=again?1:min(3,max(1,last?.round|0))
  this.kills=again?0:min(9,max(0,last?.kills|0));this.streak=0
 }
 save(){
  try{localStorage.setItem(key,JSON.stringify({round:this.won?1:this.round,kills:this.won?0:this.checkpoint,best:this.best}))}catch{}
 }
 spawn(){
  this.zombies=[];this.checkpoint=this.kills
  const p=this.hero,s=this.sim
  for(let i=0;i<3+this.round;i++){
   for(let j=0;j<64;j++){
    const a=s.yaw+(i%2?1:-1)*Math.ceil(i/2)*.45+j*.27,d=14+(i*5+j)%9
    const x=p.x+sin(a)*d,z=p.z-cos(a)*d
    if(this.world.test(x,z,.55)||this.zombies.some(q=>hypot(q.x-x,q.z-z)<1.7)||s.cars.some(q=>hypot(q.x-x,q.z-z)<3))continue
    if(j<32&&!this.world.clear(p,{x,z},.35,1.1))continue
    const type=(i+this.round)%3
    this.zombies.push({x,z,homeX:x,homeZ:z,id:i,type,yaw:a+PI,seed:i*5.7,hp:[132,80,68][type],dead:false,down:0,fx:0,hit:0,cd:0,aggro:60,speed:0,think:0,freeze:0,sleep:0,vx:0,vz:0})
    break
   }
  }
  this.save();s.toast('第 '+this.round+' 波 · 按住发射脉冲，闪电键释放震荡',3)
 }
 act(type){
  const p=this.hero
  if(type==='aim')p.aim=!p.aim
  if(type==='heal'&&p.kits&&p.health<100){p.kits--;p.health=min(100,p.health+52);this.on('heal',p)}
  if(type==='rain')type='blast'
  if(type==='blast'&&p.blast<=0){
    if(p.energy<35)return this.sim.toast('震荡需要 35 点能量')
    p.blast=4.1;p.energy-=35;p.inv=.54;p.fx=.4
    this.on('wave',p,9.6)
    for(let z of this.zombies){
     const d=dist(z,p)
     if(!z.dead&&!z.down&&d<9.6&&this.world.clear(p,z))this.damage(z,117,(z.x-p.x)/(d+.01),(z.z-p.z)/(d+.01),15)
    }
  }else if(type==='shoot'&&p.cd<=0){
   p.cd=p.aim?.207:.224;p.fx=.24
   const target=this.trace()
   p.yaw=this.sim.yaw
   const sn=sin(this.sim.yaw),cs=cos(this.sim.yaw),reach=p.aim?39:29
   const end=target||{x:p.x+sn*reach,z:p.z-cs*reach}
   const length=max(.04,dist(p,end)),height=p.y+1.32
   const drop=target?(this.world.elevation(end.x,end.z)+1.13-height)/length:-Math.tan(this.sim.pitch)
   const nx=(end.x-p.x)/length,nz=(end.z-p.z)/length
   let range=0,y=height
   while(range<length){
    range=min(length,range+.2);y=height+drop*range
    const x=p.x+range*nx,z=p.z+range*nz
    if(y<=this.world.elevation(x,z)+.05||this.world.test(x,z,.065,null,y))break
   }
   const hit=target&&range>=length-.15
   this.on('pulse',p,{x:p.x+nx*range,y,z:p.z+nz*range,hit:!!hit,contact:range<length-.15})
   if(hit)this.damage(target,47,nx,nz,4.1)
   p.recoil+=p.aim?.37:.56
   for(const a of this.zombies)if(!a.down&&!a.dead&&dist(a,p)<21)a.aggro=max(a.aggro,3.65)
  }
 }
 trace(){
  const p=this.hero,s=sin(this.sim.yaw),c=cos(this.sim.yaw)
  let best=null,score=1
  for(const z of this.zombies){
   if(z.down||z.dead)continue
   const dx=z.x-p.x,dz=z.z-p.z,d=hypot(dx,dz)
   if(d>(p.aim?39:29))continue
   const front=s*dx-c*dz
   if(front<0&&d>2.7)continue
   const lateral=abs(c*dx+s*dz-(p.aim?.36:.5))
   const vertical=abs(p.y+1.26-front*Math.tan(this.sim.pitch)-this.world.elevation(z.x,z.z)-1.11)
   let weight=hypot(lateral/(.67+max(0,front)*(p.aim?.051:.22)),vertical/(1.34+max(0,front)*(p.aim?.041:.162)))
   if(d<3.4&&!p.aim)weight=min(weight,d*.089)
   weight+=d*.003
   if(weight<score&&this.world.clear(p,z,.1,1.2)){score=weight;best=z}
  }
  return best
 }
 damage(z,hp,nx,nz,power){
  if(z.down||z.dead||this.peace)return
  this.hero.hitMark=.207;this.hero.finish=hp>=z.hp;z.hp-=hp;z.strike=0;z.hit=.19;z.freeze=z.type===0?.23:.32;z.aggro=8;z.vx=nx*power;z.vz=nz*power
  this.on('impact',z)
  if(z.hp<=0){
   z.hp=0;z.down=.79;this.kills++;this.streak++
   this.hero.energy=min(100,this.hero.energy+9)
   this.on('clear',z);this.cool=2.6
  }
 }
 hurt(z){
  const p=this.hero
  if(p.inv>0||this.over)return
  p.health=max(0,p.health-(this.car?4:12));p.hit=.24;p.inv=this.car?1.36:.77
  this.on('hurt',z)
  if(p.health<=0){
   this.over=true;this.sim.paused='lost'
  }
 }
 infected(dt){
  const {hero:p,world,car}=this
  if(this.peace)return
  let crowd=[],dmin=1e3
  for(let z of this.zombies){
   const d=dist(z,p)
   if(z.down>0){
    z.down=max(0,z.down-dt)
    this.move(z,z.vx*dt,z.vz*dt,.32)
    z.vx*=Math.exp(-7.4*dt);z.vz*=Math.exp(-7.4*dt)
    if(z.down<=0){z.dead=true;z.sleep=85+(z.id%9)*5}
    continue
   }
   if(z.dead){
    z.sleep-=dt
    if(z.sleep<=0&&hypot(z.homeX-p.x,z.homeZ-p.z)>42){
     Object.assign(z,{x:z.homeX,z:z.homeZ,hp:76+(z.id%4===2?28:0),dead:false,cd:0,aggro:0,vx:0,vz:0,think:0})
    }
    continue
   }
   z.hit=max(0,z.hit-dt);z.fx=max(0,z.fx-dt)
   if(d>74){z.sleep+=dt;if(z.sleep<.71)continue}
   const step=d>74?z.sleep:dt+max(0,z.sleep);z.sleep=0
   z.freeze=max(0,z.freeze-step);z.cd=max(0,z.cd-step);z.aggro=max(0,z.aggro-step);z.think-=step
   if(d<(car?2.26:1.44)&&car&&abs(car.speed)>2.84){
    const a=sin(car.yaw),b=cos(car.yaw)
    if(abs((z.x-car.x)*b+(z.z-car.z)*a)<1.33){
     this.damage(z,138,Math.sign(car.speed)*a,-Math.sign(car.speed)*b,14);continue
    }
   }
   dmin=min(d,dmin)
   if(d<37)crowd.push(z)
   if(z.freeze>0){
    this.move(z,z.vx*step,z.vz*step,.355)
    z.vx*=Math.exp(-8*dt);z.vz*=Math.exp(-8*dt);z.speed=0;continue
   }
   if(z.think<=0){
    z.think=.19+(z.id%7)*.021
    if(d<(car?32:20)&&world.clear(z,p,.19,.87))z.aggro=6
    if(d>48)z.aggro=0
    if(z.aggro>0){
     z.dest=world.clear(z,p,.39,.1)?p:world.guide(z,p)
    }else{
     const f=this.clock*.115+z.seed
     z.dest={x:z.homeX+sin(f)*4.77,z:z.homeZ+cos(f*.78)*4.1}
    }
   }
   const aim=z.dest||p,ad=dist(z,aim)
   if(z.aggro&&d<(car?2.36:1.36)&&world.clear(z,p,.1,1)){
    z.speed=0
    z.yaw=angle(z.yaw,atan2(p.x-z.x,z.z-p.z),ease(13,dt))
    if(z.cd===0){z.cd=[1.81,1.43,1.18][z.type];z.fx=.51;z.strike=[.34,.27,.225][z.type];this.on('lunge',z)}
   }else{
    z.yaw=angle(z.yaw,atan2(aim.x-z.x,z.z-aim.z),ease(z.aggro?10:3.4,step))
    const chase=aim===p&&z.aggro&&d>2.28&&d<9.3
    if(chase&&z.type===1)z.yaw+=.44*step*sin(z.seed+this.clock*3.78)
    z.speed=ad<.35?0:z.aggro?[1.94,2.72,chase?4.32:3.13][z.type]:.5+.21*z.type
    this.move(z,sin(z.yaw)*z.speed*step,-cos(z.yaw)*z.speed*step,.37)
   }
   if(z.strike>0){
    z.strike-=dt
    if(z.strike<=0&&p.y<2.9&&p.alt<1.02&&d<(car?2.59:1.63)&&world.clear(z,p,.11,1.1))this.hurt(z)
   }
  }
  for(let i=0;i<crowd.length;i++)for(let j=0;j<i;j++){
   const a=crowd[i],b=crowd[j],d=dist(a,b)
   if(d<.83&&d>.00001){
    const k=(.83-d)*.5/d,dx=(a.x-b.x)*k,dz=(a.z-b.z)*k
    this.move(a,dx,dz,.36);this.move(b,-dx,-dz,.36)
   }
  }
  this.danger=dmin
 }

 tick(dt,input){
  const s=this.sim,p=this.hero
  this.clock=s.clock;
  for(const k of ['cd','fx','blast','hitMark','hit','inv'])p[k]=max(0,p[k]-dt)
  p.energy=min(100,p.energy+dt*7)
  p.kick=p.recoil*.086;p.recoil*=Math.exp(-dt*12)
  if(input.attack)this.act('shoot')
  if(p.aim||p.fx>0)p.yaw=angle(p.yaw,s.yaw,ease(21,dt))
  this.infected(dt)
  let nearest=null
  for(const z of this.zombies){
   if(z.dead||z.down)continue
   if(dist(z,p)>47||z.sleep>1){z.dead=true;continue}
   if(!nearest||dist(z,p)<dist(nearest,p))nearest=z
  }
  this.nearest=nearest
  if(!this.over&&this.zombies.every(z=>z.dead)){
   if(this.kills-this.checkpoint<3+this.round){
    const done=this.kills-this.checkpoint
    this.spawn()
    this.checkpoint-=done;this.zombies.splice(3+this.round-done);this.save()
   }else if(this.round<3){
    this.round++;p.health=min(100,p.health+28);this.spawn()
   }else{this.won=true;s.paused='cleared'}
  }
  if(this.over||this.won){this.best=max(this.best,this.kills);this.save()}
 }
}
