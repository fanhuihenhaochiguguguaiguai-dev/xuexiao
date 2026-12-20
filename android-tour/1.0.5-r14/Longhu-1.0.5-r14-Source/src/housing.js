import {south,address,portal,service,sectionName} from './addresses'
import {roomCode} from './campusKit'
import data from './footprints.json'
import {access} from './turnstiles'
import {fittings} from './rooms'
// Metres. OSM plan indices remain stable. A089/A091, F015 entrance, F113 stairs,
// F132–186, D030–074 upper rooms. See ref/add12/anchors.md for tolerances.
const {min,max,round,abs}=Math
const clamp=(a,b,c)=>max(b,min(c,a))
export const section=Object.freeze({sill:.48,rise:3.23,floors:6,half:1.29,start:5.8,
  entryWidth:2.18,run:3.0,stairStart:1.46,split:3.8,landing:6.35,steps:10})
const {sill,rise,half,run,stairStart,floors,landing}=section
const mid=(a,b)=>(a+b)*.5
function sample(p,ids,x){
 for(let j=1;j<ids.length;j++){
  const [X,Z]=p[ids[j-1]],[Y,W]=p[ids[j]]
  if(x<=Y)return Z+(W-Z)*clamp((x-X)/(Y-X),0,1)
 }
 return p[ids.at(-1)][1]
}
function house(id,no,height){
 const start=no>2?9.1:section.start,split=start-2,p=data[id],a=p[8],b=p[7],z=(p[5][1]+p[10][1])*.5
 const skew=(b[0]-a[0])/(b[1]-a[1]),x=a[0]+skew*(z-a[1])
 const offset=(z-mid(a[1],b[1]))*Math.hypot(1,skew),bend=(x)=>mid(sample(p,[8,9,10,11,12,0],x),sample(p,[7,6,5,4,3,2,1],x))
 const end=p[0][0]-5.45, count=south.length, pitch=(end-x-start)/count
 const rooms=[]
 for(let i=0;i<count;i++){
  const l=x+start+pitch*i,r=l+pitch
  const Z=bend(l),T=bend(r)
  const X=mid(l,r),midline=mid(Z,T)
  const depths=[midline-sample(p,[8,9,10,11,12,0],X),sample(p,[7,6,5,4,3,2,1],X)-midline]
  rooms.push({j:i,x:X,z:midline,slope:(T-Z)/pitch,depths})
 }
 const east=rooms.at(-1).z+rooms.at(-1).slope*pitch/2
 const west=rooms[0].z-rooms[0].slope*pitch/2
 const gates=[]
 for(const r of rooms)for(const side of [1,-1])if(portal(r.j,side)){
  const ids=side===1?[7,6,5,4,3,2,1]:[8,9,10,11,12,0]
  const Z=sample(p,ids,r.x)
  const t=ids.findIndex(i=>p[i][0]>=r.x),a=p[ids[t-1]],b=p[ids[t]]
  const slope=(b[1]-a[1])/(b[0]-a[0])
  gates.push({x:r.x,z:Z,side,a:(side===1?0:Math.PI)-Math.atan(slope),slope,
   r,section:Math.min(ids[t-1],ids[t])===0?12:Math.min(ids[t-1],ids[t])})
 }
 const front=gates.find(g=>g.side===1&&g.r.j===21)
 const nearGate=(X,Z)=>gates.find(g=>abs(X-g.x)<3.46&&(Z-g.r.z)*g.side>0)
 return {id,no,x,z,east,west,skew,offset,end,height,rooms,pitch,start,gates,front,scale:height/rise,
  level(Y){return clamp(round((Y-sill)/height),0,5)},
  inside(X,Z,margin=0){
   let u=X-x
   if(u<start)return X>=x+start-4-margin&&abs(Z-west)<6.48+margin
   if(X>end)return X<end+4.1+margin&&abs(Z-east)<6.48+margin
   const gate=nearGate(X,Z)
   if(gate)return (Z-gate.z-gate.slope*(X-gate.x))*gate.side<1.82+margin
   const r=rooms[clamp(Math.floor((u-start)/pitch),0,count-1)]
   const t=Z-r.z-r.slope*(X-r.x);return abs(t)<r.depths[+(t>0)]+margin
  },
  floor(X,Z,Y=0){
   const u=X-x,q=Z-west
   const gate=nearGate(X,Z)
   if(gate&&Y<2.18){
    const d=gate.side*(Z-gate.z-(X-gate.x)*gate.slope)
    return sill*clamp(1-d/1.62,0,1)
   }
   if(!this.inside(X,Z,.15))return 0
   if(X>=end&&X<end+4&&Z-east>stairStart&&Z-east<=landing+.1){
    const k=clamp((Z-east-stairStart)/run,0,1)*.5
    const part=X<end+2?k:1-k
    return sill+height*(clamp(round((Y-sill)/height-part),0,floors-2)+part)
   }
   if(u>start-4&&u<start&&q>stairStart&&q<=landing+.1){
    const k=clamp((q-stairStart)/run,0,1)*.5
    const part=u<split?k:1-k
    return sill+height*(clamp(round((Y-sill)/height-part),0,floors-2)+part)
   }
   return sill+this.level(Y)*height
  },
  zone(X,Z,Y){
   const u=X-x,n=this.level(Y)
   const label=no+'号楼 · '+(n+1)+'层'
   if(X>end||u<start)return label+(X>end?'东楼梯':'西楼梯')
   const room=rooms[clamp(Math.floor((u-start)/pitch),0,count-1)]
   const t=Z-room.z-room.slope*(X-room.x),side=Math.sign(t)
   if(abs(t)<=1.2)return label+'走廊'
   if(n===0&&(portal(room.j,side)||abs(t)>6.97&&nearGate(X,Z)))return label+(side>0?'正门':'后门')
   const id=address(room.j,side,n)
   return id?no+'号楼 · '+roomCode(no,n,id)+' 寝室':label+sectionName(room.j,n)
  }}
}
export const houses=[[23,7,3.23],[24,6,3.23],[25,5,3.23],[26,4,3.23],[27,3,3.23],[28,2,3.31],[29,1,3.31]].map(a=>house(...a))
export function nearby(x,z){
 if(x<120||x>269||z< -96||z>212)return
 for(const h of houses)if(abs(z-h.z)<32&&h.inside(x,z,2.8))return h
}
export function plantExclusion(x,z){
 if(x<120||x>269||z< -96||z>212)return false
 for(const h of houses)if(x>h.x-6&&x<h.end+7&&abs(z-h.z)<28&&
    (h.inside(x,z,4.2)||x<h.x+3&&abs(z-h.z)<4))return true
 return false
}
// The same placements feed instance matrices, deck masks and collision. One spatial
// grid entry covers all repeated storeys, including both possible stair flights.
export function installHousing(v){
 const models=fittings(v,section),w=v.world
 w.houses=houses
 w.dorm=(X,Z)=>{
  if(w.junction){const t=w.junction(X,Z);if(t)return t}
  if(X>110)return nearby(X,Z)
  if(X< -78&&X> -169)for(const h of w.academy||[])if(abs(Z-h.z)<15&&h.inside(X,Z,1.68))return h
 }
 for(const home of houses){
  const {x,z,pitch,height,end,rooms,start}=home
  const place=(name,mask,X=x,Z=z,sx=1,sz=1,slope=0)=>{
   const m=models[name]
   m.placements.push({home,mask,X,Z,sx,sz,slope})
   for(const [u,q,width,depth,y0,y1] of m.boxes){
    const dx=sx*u
    const b=w.rect(X+dx,Z+sz*q+slope*dx,abs(sx)*width,abs(sz)*depth,21,0,'room')
    b.home=home;b.mask=mask;b.slant=slope;b.lo=y0*home.scale;b.hi=y1*home.scale
   }
  }
  for(const [X,Z,side] of [[x+start-4,home.west,-1],[end,home.east,1]]){
   place('end',63,X+(side===1?4:0),Z,side)
   place('east',63,X,Z);place('eastStop',1,X,Z)
   place('stair',31,X-10,Z);place('top',32,X-10,Z)
  }
  for(const room of rooms)for(const side of [-1,1]){
   const j=room.j,pos=[room.x,room.z,side*pitch/4,side,room.slope]
   const through=portal(j,side),mask=through?62:63
   const beside=portal(j-1,side)||portal(j+1,side)
   if(through){
    const gate=home.gates.find(g=>g.r===room&&g.side===side)
    place('portal',1,...pos)
    access(v,home,gate)
   }
   if(address(j,side)){
    place('bay',mask,...pos);place('sleep',mask,...pos)
    const factor=clamp((room.depths[+(side>0)]-.18-6.43)/3,.63,1.24)
    place('annex',beside?62:mask,room.x,room.z+6.43*(1-factor)*side,side*pitch/4,side*factor,room.slope)
    if(beside)place('shortEnd',1,...pos)
   }else if(service(j)){
    place(j===17?'bath':j===18?'utility':'laundry',62,...pos)
    if(j===17)place('bathGround',1,...pos)
    if(j===18)place('laundryGround',1,room.x,room.z,side*pitch/4,side*.765,room.slope)
   }else {
    place(j===2?'serviceHall':'passage',beside?62:63,...pos)
    if(beside)place('liftBack',1,...pos)
   }
  }
 }
 models.finish?.()
}
export function occupied(b,y,t){
 const h=b.home.height
 const floor=clamp(Math.floor((y-sill+.09)/h),0,5)
 for(let k=max(0,floor-1);k<=min(5,floor+1);k++){
  if(!(b.mask&(1<<k)))continue
  const base=sill+k*h
  if(t>base+b.lo+.012&&y<base+b.hi-.008)return true
 }
 return false
}
