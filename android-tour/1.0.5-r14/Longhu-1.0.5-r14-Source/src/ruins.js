// One RGBA texel per 2 m square, one bit per vertical slice.
// Only the transient dream gets this overlay. Campus geometry and saves stay intact.
import {bounds} from './space'
const {abs,sin,cos,hypot,min,max,floor,ceil}=Math
export const grid=320
const index=(x,z)=>floor(x/2+128)+grid*floor(z/2+144)
const within=(x,z)=>x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]
function zone({x,z,w,d,a=0,h}){
 return {x,z,w:w+1.8,d:d+1.8,c:cos(a),s:sin(a),top:min(32,ceil(((h||32)+5)/2)),hits:0}
}
function contains(a,x,z,pad=0){
 const dx=x-a.x,dz=z-a.z
 return abs(a.c*dx-a.s*dz)<a.w+pad&&abs(a.s*dx+a.c*dz)<a.d+pad
}
const cellKey=(x,z)=>floor(x/14)+128*floor(z/14)
const valid=o=>!o.disabled&&o.kind!=='water'&&o.kind!=='tree'&&o.kind!=='marker'&&o.kind!=='bed'&&o.kind!=='amenity'&&o.h>2.1
export class Ruins{
 constructor(world){
  this.world=world
  this.bits=new Uint8Array(grid*grid*4)
  this.revision=this.flash=this.shake=this.fallen=0
  this.falling=[];this.wreck=[];this.puffs=[]
  this.zones=world.building.map(zone)
  for(const o of world.objects)if(o.kind==='overhead'&&o.h>8&&o.w>6&&o.d>4)this.zones.push(zone(o))
  this.map=Object.create(world)
  const clear=(x,z,y,h,r)=>{
   if(!this.revision||!this.open(x,z,y,h))return false
   return r<=.2||this.open(x-r,z,y,h)&&this.open(x+r,z,y,h)&&this.open(x,z-r,y,h)&&this.open(x,z+r,y,h)
  }
  this.map.airBlocked=(x,z,y,h=1.84,r=.37)=>!clear(x,z,y,h,r)&&world.airBlocked(x,z,y,h,r)
  this.map.test=(x,z,r=.4,e=null,y=-1,skip)=>!clear(x,z,max(0,y),y<0?1.78:0,r)&&world.test(x,z,r,e,y,skip)
  this.map.elevation=(x,z,y=0)=>this.revision&&this.open(x,z,0,max(2,y))?0:world.elevation(x,z,y)
 }
 open(x,z,y,h=0){
  if(y>=64||!within(x,z))return false
  const k=index(x,z)*4
  for(let j=max(0,floor(y*.5));j<=min(31,floor((y+h)*.5));j++)
   if(!(this.bits[k+(j>>3)]&1<<(j&7)))return false
  return true
 }
 erase(k,j){
  const i=k*4+(j>>3),m=1<<(j&7)
  if(this.bits[i]&m)return false
  this.bits[i]|=m
  return true
 }
 trace(q,limit,pad=.06){
  for(let dist=0;dist<limit;dist+=.12){
   const x=q.x+q.dx*dist,z=q.z+q.dz*dist,y=q.y+q.dy*dist
   if(!within(x,z)||y<.1||this.map.test(x,z,pad,null,y))return {dist,hit:true}
  }
  return {dist:limit}
 }
 puff(x,y,z,r,t){
  this.puffs.unshift({x,y,z,r,t})
  if(this.puffs.length>30)this.puffs.pop()
 }
 strike(q,t){
  const {x,y,z,type}=q
  if(!within(x,z)||y<.1||y>=64)return false
  const wall=this.world.cells.get(cellKey(x,z))?.find(o=>valid(o)&&o.h+.3>=y&&(o.bottom||0)<y+.3&&contains(o,x,z,.39))
  if(!wall)return false
  const r=[2.5,4.9,6.8,2.92][type]
  let changed=0
  for(let i=floor((x-r)/2);i<=(x+r)/2;i++)for(let k=floor((z-r)/2);k<=(z+r)/2;k++){
   const u=i*2+1,v=k*2+1
   if(!within(u,v))continue
   for(let j=max(0,floor((y-r)/2));j<=min(31,(y+r)/2);j++){
    if(hypot(u-x,v-z,2*j+1-y)<r+.35*sin(i*27+k*32+j*13)&&this.erase(index(u,v),j))changed++
   }
  }
  if(!changed)return false
  this.revision++;this.shake=max(this.shake,r*.016);this.flash=.21
  this.puff(x,y,z,r,t)
  let a=this.zones.find(o=>contains(o,x,z))
  // Include trim and curved overhangs in their parent section.
  if(!a)a=this.zones.find(o=>!o.started&&contains(o,x,z,3.6))
  if(a&&!a.started&&wall.kind==='overhead'){
   a.w=max(a.w,abs((x-a.x)*a.c-(z-a.z)*a.s)+1.75)
   a.d=max(a.d,abs((x-a.x)*a.s+(z-a.z)*a.c)+1.75)
  }
  if(!a){
   a=zone({...wall,w:min(12,wall.w+3),d:min(12,wall.d+3),x,z})
   this.zones.push(a)
  }
  a.hits+=[.5,1.7,3,.42][type]
  if(!a.started&&a.hits>=min(10,1.6+Math.sqrt(a.w*a.d)*.29)){
   a.started=true;a.level=32;a.born=t;a.cells=[]
   // Complete overhanging bays to avoid leaving disconnected ribbons of roof.
   for(const o of this.zones){
    if(o===a||o.started||o.w*o.d>a.w*a.d||!contains(a,o.x,o.z))continue
    if(abs(a.c*o.s-a.s*o.c)>.12)continue
    const halfW=abs((o.x-a.x)*a.c-(o.z-a.z)*a.s)+o.w
    const halfD=abs((o.x-a.x)*a.s+(o.z-a.z)*a.c)+o.d
    if(halfW<a.w+4&&halfD<a.d+4){a.w=max(a.w,halfW);a.d=max(a.d,halfD)}
   }
   const reach=hypot(a.w,a.d)
   for(let i=floor((a.x-reach)/2);i<=(a.x+reach)/2;i++)for(let k=floor((a.z-reach)/2);k<=(a.z+reach)/2;k++){
    const u=i*2+1,v=k*2+1
    if(within(u,v)&&contains(a,u,v,.64))a.cells.push(index(u,v))
   }
   this.falling.push(a)
  }
  return true
 }
 update(t,dt,sound){
  this.flash=max(0,this.flash-dt);this.shake=max(0,this.shake-.36*dt)
  for(let i=this.falling.length-1;i>=0;i--){
   const a=this.falling[i],age=t-a.born,level=max(0,floor(a.top*(1-(age/1.46)**2)))
   if(level===a.level)continue
   if(a.level===32)sound('wave',a)
   for(const k of a.cells){
    const lag=k%7<3?1:k%3-1
    for(let j=level?max(0,level+lag):0;j<min(32,a.level+2);j++)this.erase(k,j)
   }
   this.revision++;a.level=level
   for(let n=0;n<3&&a.cells.length;n++){
    const k=a.cells[(n*37+level*7)%a.cells.length],x=2*(k%grid)-255,z=2*floor(k/grid)-287
    this.puff(x,2*level+1,z,4.5,t)
   }
   if(level===0){
    this.fallen++;this.shake=.15;this.falling.splice(i,1)
    for(let n=0;n<min(96,a.cells.length);n++){
     const k=a.cells[floor(n*a.cells.length/min(96,a.cells.length))]
     this.wreck.push({x:2*(k%grid)-255,z:2*floor(k/grid)-287,k})
    }
    if(this.wreck.length>420)this.wreck.splice(0,this.wreck.length-420)
    delete a.cells
   }
  }
 }
}
