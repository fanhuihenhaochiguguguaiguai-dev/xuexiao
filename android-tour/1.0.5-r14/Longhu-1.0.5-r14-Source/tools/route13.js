import assert from 'node:assert/strict'
import {Life} from '../src/life'
import {depots} from '../src/space'
import {roomCode} from '../src/campusKit'
export function verify13(w){
 function walk(start){
  const init=()=>{const s=new Life(w,depots.map((_,id)=>({id})));s.reset();s.demo=true;s.peace=true;return s}
  let s=init(),p=s.hero
  Object.assign(p,{x:start[0],z:start[1]})
  function advance(f){
   const y=p.y
   s.step(1/60,{f,r:0})
   assert(Math.abs(p.y-y)<.241,'step '+[p.x,p.z,p.y,y,s.zone])
  }
  const to=([X,Z],Y,save)=>{
   for(let j=0;j<880;j++){
    const d=Math.hypot(p.x-X,p.z-Z)
    if(d<.055)break
    s.yaw=Math.atan2(X-p.x,p.z-Z)
    advance(Math.min(1,d*2.4))
   }
   for(let j=0;j<14;j++)advance(0)
   if(Math.hypot(X-p.x,Z-p.z)>.131)console.log("OBSTACLE",w.objects.filter(b=>Math.abs((p.x-b.x)*b.c-(p.z-b.z)*b.s)<b.w+.38&&Math.abs((p.x-b.x)*b.s+(p.z-b.z)*b.c)<b.d+.38).map(b=>[b.kind,b.x,b.z,b.w,b.d,b.h,b.lo,b.hi]))
   assert(Math.hypot(X-p.x,Z-p.z)<.131,'blocked '+[p.x,p.z,p.y]+' target '+[X,Z,Y,s.zone])
   if(Y!=null)assert(Math.abs(Y-p.y)<.07,'height '+[Y,p.y,X,Z])
   if(save){
    const r=init();assert(r.restore(s.snapshot()));r.demo=true;s=r;p=r.hero;advance(0)
    assert(Math.abs(Y-p.y)<.07,'restore upper floor '+s.zone)
   }
   return s.zone
  }
  return to
 }
 for(const h of w.academy){
  const {pt,height:H}=h,entry=(x,t)=>pt(x*h.face,t*h.face),to=walk(entry(0,13))
  to(entry(0,6),.48);to(pt(0,0),.48)
  for(let n=0;n<h.levels;n++){
   const Y=.48+n*H
   for(const r of h.rooms){
    const u=r.u-5.69*r.s
    to(pt(u,0),Y)
    const zone=to(pt(u,4.7*r.s),Y,h.no===5&&n===5&&r.id===1)
    assert(zone.includes(roomCode(h.no,n,r.id)),[zone,r.u,r.id,u,n,r.s,h.zone(...pt(u,4.7*r.s),Y)].join())
    to(pt(u,0),Y)
   }
   if(n===h.levels-1)break
   to(entry(-1.75,0));to(entry(-1.75,-6.28),Y+.5*H)
   to(entry(1.75,-6.28),Y+.5*H);to(entry(1.75,0),Y+H)
  }
  for(let n=h.levels-1;n>0;n--){
   to(entry(1.75,0));to(entry(1.75,-6.28));to(entry(-1.75,-6.28));to(entry(-1.75,0),.48+(n-1)*H)
  }
  to(pt(0,0));to(entry(0,13),0)
  console.log('PASS teaching',h.no,h.levels*8,'classroom visits, walk up and down')
 }
 for(const {pt,sign} of w.canteens){
  const to=walk(pt(0,-sign*1.99))
  to(pt(0,sign*4.65),0);to(pt(-.48,sign*7.11),0);to(pt(0,-sign*1.99),0)
 }
 console.log('PASS dining doors')
 {
  const {pt}=w.galleryStair,to=walk(pt(-8,8.92))
  to(pt(-2,8.92),1.6)
  to(pt(7.32,8.92),4.8)
  to(pt(7.32,5.32),4.8,true)
  to(pt(-12,5.32),4.8)
  for(const list of [w.galleries.slice(0,8).reverse(),w.galleries,w.galleries.slice(7).reverse()]){
   const s=list[0]===w.galleries[0]?1:-1
   for(const sec of list){
    if(sec===w.galleries.at(-1)){
     // The gallery terminates at the round hall. Stop at the tangent, check both sides.
     const along=Math.sqrt((6.87+.372)**2-5.32**2)
     const point=gap=>sec.pt(sec.half-along-gap,5.32)
     assert(w.test(...point(-.1),.372,null,5.6))
     assert(!w.test(...point(.1),.372,null,5.6))
     to(point(.49),4.8)
     continue
    }
    to(sec.pt(0,5.32),4.8)
    to(sec.pt(s*(sec.half-1),5.32),4.8)
   }
  }
  to(pt(7.32,5.32),4.8)
  to(pt(7.32,8.92),4.8)
  to(pt(-7.32,8.92),0)
  console.log('PASS shopping arcade, save, return')
 }
 walk([-40,-38])([-16,-38],0)
 walk([186,311])([186,284],0)
 assert(w.test(37,96,.35)&&w.test(-11,-76,.35))
 console.log('PASS statues, footbridge and south side gate')
 for(const h of w.houses){
  const racks=w.objects.filter(b=>b.kind==='amenity'&&b.h===1.925&&Math.abs(b.z-h.z)<28&&b.x>h.x&&b.x<h.end)
  for(const side of [-1,1])assert(racks.some(b=>{
   const room=h.rooms.reduce((a,r)=>Math.abs(r.x-b.x)<Math.abs(a.x-b.x)?r:a)
   const d=(b.z-room.z)*side
   return d>9&&d<14
  }),'missing racks '+[h.no,side])
 }
 console.log('PASS drying racks on both sides')
 for(const [house,n,k,expected] of [[7,0,1,'7101'],[7,1,2,'7202'],[6,0,1,'6101'],[6,1,2,'6202']]){
  const h=w.houses.find(t=>t.no===house),r=h.rooms[k-1]
  const msg=h.zone(r.x,r.z+4,.48+n*h.height)
  assert(msg.includes(expected),msg)
 }
}
