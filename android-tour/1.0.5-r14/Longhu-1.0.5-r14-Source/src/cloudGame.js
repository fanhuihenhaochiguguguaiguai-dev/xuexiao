// Standalone sky dock. This simulation owns every collider and never imports campus data.
const {sin,cos,abs,min,max,hypot}=Math
export const tools=[
 {name:'龙息',rate:.086,speed:46,power:21,r:1.6,limit:24},
 {name:'焰火火箭',rate:.49,speed:35,power:136,r:4.1,limit:105},
 {name:'震荡重炮',rate:.92,speed:90,power:210,r:5.7,limit:125},
 {name:'散射脉冲',rate:.23,speed:74,power:34,r:.8,limit:88}
]
const steel=0x344868,coral=0xeb593c,cream=0xffeaca,blue=0x1b99ac
const overlap=(a,x,y,z,r,h)=>a.live&&abs(x-a.x)<a.w/2+r&&abs(z-a.z)<a.d/2+r&&y<a.y+a.h/2&&y+h>a.y-a.h/2
// Sweep a whole simulation step, including thin roof pieces.
function cross(q,b,limit,pad){
 let near=0,far=limit
 for(const [o,d,w] of [[q.x-b.x,q.dx,b.w],[q.y-b.y,q.dy,b.h],[q.z-b.z,q.dz,b.d]]){
  const r=w*.5+pad
  if(abs(d)<1e-7){if(abs(o)>r)return Infinity;continue}
  const a=(-r-o)/d,c=(r-o)/d
  near=max(near,min(a,c));far=min(far,max(a,c))
  if(near>far)return Infinity
 }
 return near
}
export class CloudGame{
 constructor(){
  this.tiles=[];this.bots=[];this.fall=[];this.chips=[];this.smoke=[]
  this.flash=0;this.shake=0;this.impact=0;this.updated=true
  const add=(x,y,z,w,h,d,color,type,links=[])=>{
   const hp=type==='cap'?54:type==='cargo'?62:105
   const obj={x,y,z,w,h,d,color,type,hp,base:hp,live:true,links,blink:0,burn:0}
   this.tiles.push(obj);return obj
  }
  const tower=(x,z,span,n,c)=>{
   let below=[]
   for(let i=0;i<n;i++){
    const row=[]
    for(let j=0;j<span;j++){
     const dx=(j-(span-1)/2)*3
     const links=below.length?[below[j]]:[]
     row.push(add(x+dx,1.5+3*i,z,3,3,5,c,'bay',links))
    }
    for(const t of row)t.row=row
    below=row
   }
   for(let j=0;j<span;j++)add(below[j].x,n*3+.39,z,3.18,.78,5.7,j%2?cream:c,'cap',[below[j]])
   return below
  }
  const west=tower(-13.5,0,3,4,blue),east=tower(13.5,0,3,4,coral)
  tower(0,0,5,3,0xf69b25)
  tower(-22,-20,3,5,coral);tower(22,-20,3,5,blue)
  tower(0,-26,5,7,blue)
  tower(-27,14,3,3,0xf69b25);tower(27,14,3,3,blue)
  for(const side of [-1,1]){
   let prev=side<0?west[2]:east[0]
   for(let i=0;i<3;i++)prev=add(side*(7.5-i*3),10.72,0,3,1.1,2.85,steel,'bridge',[prev])
   for(const [x,z] of [[20,8],[8,-14],[19,25],[12,33]]){
    const cargo=add(x*side,1,z,2,2,2,coral,'cargo')
    add(x*side,3,z,2,2,2,cream,'cargo',[cargo])
    add((x+2)*side,1,z,2,2,2,blue,'cargo')
   }
  }
  for(const [x,z] of [[-5,12],[6,9],[-14,18],[16,15],[-10,-9],[9,-10],[0,-16],[-7,30],[11,29],[-24,-6],[23,-5]]){
   this.bots.push(Object.assign(add(x,1.29,z,1.45,2.58,1.33,0xffb338,'bot'),{home:x,phase:x,stun:0,yaw:0,step:0}))
  }
 }
 elevation(){return 0}
 airBlocked(x,z,y,h,r){
  return max(abs(x),abs(z))+r>39||this.tiles.some(t=>overlap(t,x,y,z,r,h))
 }
 test(x,z,r,skip,y){return this.airBlocked(x,z,max(0,y-r),2*r,r)}
 trace(q,d,pad=0){
  let hit=null,dist=q.dy<0?min(d,-q.y/q.dy):d
  for(const b of this.tiles){
   if(!b.live||abs(q.x-b.x)>b.w*.5+dist+pad||abs(q.z-b.z)>b.d*.5+dist+pad)continue
   const t=cross(q,b,dist,pad)
   if(t<dist){dist=t;hit=b}
  }
  return {dist,hit}
 }
 cast(...args){launchFX(this,...args)}
 debris(t,count){
  for(let i=0;i<count;i++){
   if(this.chips.length>=320)this.chips.shift()
   const a=2.4*i+t.x,u=.16+(i%4)*.092
   this.chips.push({x:t.x,y:t.y,z:t.z,u,vx:cos(a)*(3+i%5),vy:2+i%8,vz:sin(a)*(4+i%3),life:1.85+i%6*.12,color:i%3?t.color:steel})
  }
  if(this.smoke.length>=48)this.smoke.shift()
  this.smoke.push({x:t.x,y:t.y,z:t.z,age:0})
 }
 break(t,falling){
  if(!t.live)return
  t.live=false;this.updated=true
  if(falling)this.fall.push({...t,vy:0,spin:.49*sin(t.y+t.x),angle:0,delay:.026*t.y})
  else this.debris(t,t.type==='bot'?19:12)
 }
 settle(){
  // Modules are ordered from foundation to roof. A floor may cantilever one bay
  // over a hole, but losing most of its direct supports breaks the whole floor.
  for(const b of this.tiles){
   if(!b.live||!b.links.length)continue
   if(b.row){
    const bearing=b.row.filter(t=>t.live&&t.links[0]?.live)
    if(bearing.length>b.row.length*.5&&bearing.some(t=>abs(t.x-b.x)<=3))continue
   }else if(b.links[0].live)continue
   this.break(b,true)
  }
 }
 impactAt(q,time,b,sound){
  const g=tools[q.type]
  let touched=false
  for(const t of this.tiles){
   if(!t.live)continue
   const r=hypot(max(0,abs(t.x-q.x)-t.w/2),max(0,abs(t.y-q.y)-t.h/2),max(0,abs(t.z-q.z)-t.d/2))
   if(r>=g.r)continue
   touched=true;t.blink=.094
   t.hp-=g.power*(1-r/g.r)
   if(q.type===0)t.burn=.52
   if(t.type==='bot'){t.stun=.34;t.phase+=.49;t.kick=1}
   if(t.hp<=0)this.break(t,false)
  }
  if(touched){this.flash=.16;this.settle()}
  this.shake=max(this.shake,g.r*.012)
  if(!this.impact){sound(q.type===2?'rumble':'shatter',q);this.impact=.12}
  b.marks.unshift({...q,time,r:g.r*.67});b.marks.length=min(14,b.marks.length)
 }
 tick(b,p,dt,time,sound){
  this.flash=max(0,this.flash-dt);this.impact=max(0,this.impact-dt);this.shake*=Math.exp(-13*dt)
  for(const t of this.bots){
   if(!t.live)continue
   t.stun=max(0,t.stun-dt);t.kick=max(0,(t.kick||0)-dt*5)
   t.yaw+=Math.atan2(sin(Math.atan2(t.x-p.x,t.z-p.z)-t.yaw),cos(Math.atan2(t.x-p.x,t.z-p.z)-t.yaw))*min(1,dt*8)
   if(t.stun)continue
   t.phase+=dt*.86
   const x=t.home+sin(t.phase)*2.35
   const next=t.x+max(-dt*2.2,min(dt*2.2,x-t.x))
   if(hypot(next-p.x,t.z-p.z)>3.55||p.y>3){t.step+=abs(t.x-next)*3.1;t.x=next}
  }
  let dirty=false
  for(const t of this.tiles)if(t.live){
   t.blink=max(0,t.blink-dt)
   if(t.burn>0){t.burn-=dt;t.hp-=36*dt;if(t.hp<=0){this.break(t,false);dirty=true}}
  }
  if(dirty)this.settle()
  for(let i=b.shots.length-1;i>=0;i--){
   const q=b.shots[i],g=tools[q.type],d=dt*g.speed
   const {dist,hit}=this.trace(q,d,.09)
   q.x+=q.dx*dist;q.y+=q.dy*dist;q.z+=q.dz*dist;q.d+=dist
   if(hit||dist<d||q.d>=g.limit){
    if(hit||dist<d)this.impactAt(q,time,b,sound)
    b.shots.splice(i,1)
   }
  }
  let crash=false
  for(let i=this.fall.length-1;i>=0;i--){
   const t=this.fall[i]
   if((t.delay-=dt)>0)continue
   const dy=(t.vy+=dt*22)*dt
   t.y-=dy;t.angle+=dt*t.spin
   if(t.y<t.h/2||this.tiles.some(a=>a.y<t.y&&overlap(a,t.x,t.y-t.h*.5,t.z,0,.02))){
    this.fall.splice(i,1);this.debris(t,7);crash=true
   }
  }
  if(crash&&!this.impact){sound('rumble',p);this.impact=.22;this.shake=.078}
  for(let i=this.chips.length-1;i>=0;i--){
   const a=this.chips[i]
   if((a.life-=dt)<=0){this.chips.splice(i,1);continue}
   a.x+=a.vx*dt;a.z+=a.vz*dt;a.y+=(a.vy-=dt*21)*dt
   if(a.y<a.u*.5){a.y=a.u*.5;a.vy*=-.28;a.vx*=.59;a.vz*=.59}
  }
  for(let i=this.smoke.length-1;i>=0;i--)if((this.smoke[i].age+=dt)>1.37)this.smoke.splice(i,1)
 }
}

export function launchFX(ctx,b,p,yaw,pitch,eye,clock,sound){
  const i=b.weapon,g=ctx.tools?.[i]||tools[i],f=sin(yaw),z=-cos(yaw)
  const offset=b.offset||0
  const ray={x:p.x-z*offset,y:p.y+eye+(p.flying?1.46:ctx.tools&&b.id===1?.325:.62),z:p.z+f*offset,dx:f*cos(pitch),dy:-sin(pitch),dz:z*cos(pitch)}
  const {dist}=ctx.trace(ray,g.limit)
  const lateral=b.id===1?.31:0,forward=[1.73,.86,2.83,2.54][b.id]
  const x=p.x-z*lateral,y=p.y+[2.3,1.37,1.79,1.45][b.id],baseZ=p.z+f*lateral
  const ax=ray.x+ray.dx*dist-x,ay=ray.y+ray.dy*dist-y,az=ray.z+ray.dz*dist-baseZ
  const tilt=Math.atan2(ay,hypot(ax,az)),angle=Math.atan2(ax,-az)
  for(const n of i===3?(ctx.tools?[-1,0,1]:[-2,-1,0,1,2]):[0]){
   const a=angle+n*.047,t=tilt+(i===0?.022*cos(clock*39):n%2*.016)
   const q={x,y,z:baseZ,dx:sin(a)*cos(t),dy:sin(t),dz:-cos(a)*cos(t),type:i,d:0}
   const start=max(0,min(forward,ctx.trace(q,forward,.12).dist-.03))
   q.x+=q.dx*start;q.y+=q.dy*start;q.z+=q.dz*start
   b.shots.push(q)
  }
  p.cd=g.rate;b.recoil=[.27,.8,1,.32][i]
  ctx.shake=max(ctx.shake,b.recoil*.035)
  sound(['hiss','comet','rumble','spark'][i],p)
 }
