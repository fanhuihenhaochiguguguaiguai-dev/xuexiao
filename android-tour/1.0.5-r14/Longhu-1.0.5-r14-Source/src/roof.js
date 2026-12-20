// Walkable terraces in the fictional district. The step mesh, walk height and rails
// share one section. Local z=0 is the rear wall, x positive to the east.
const {abs,min,max,floor}=Math
export const roofs=[0,53],top=10.905
const count=32,run=9.6,step=top/(2*count),tread=run/count
export function terrace(x,z,Y=0){
 if(z<346||z>362.37)return 0
 const u=x>26?x-53:x
 if(abs(u)>7.5)return 0
 if(z<=358)return Y>top-1?top:0
 if(abs(u)>7.18)return 0
 const n=min(count,max(0,floor((u+4.8)/tread+.5)))
 return step*(z>360.52?n:2*count-n)
}
export function roofPlan(center,world,build){
 const b=build?.put,metal=0x293e47,stone=0xb1aea3,trim=0xeab968
 const wall=(x,z,w,d,h,bottom=0)=>{
  if(world)world.rect(center+x,z,w,d,h,0,'terrace').bottom=bottom
 }
 // Solid backing of the upper storeys, two roof structures and parapets.
 wall(0,352,15,12,top-.09,3.87)
 if(center===0)wall(0,346.14,12,.41,11.9,top-.05)
 else for(const side of [-1,1])wall(side*6,346.39,2.62,2,11.92,top-.05)
 wall(0,360.48,14.36,4.94,top,0) // vehicles only
 if(world)world.objects.at(-1).vehicleOnly=true
 const rail=(x,z,dx,dz,y,end=y)=>{
  const len=Math.hypot(dx,dz),slope=Math.atan2(end-y,len)
  const num=Math.ceil(len/1.26)
  if(end===y)wall(x+dx/2,z+dz/2,abs(dx)+.09,abs(dz)+.09,y+1.33,y-.2)
  for(let i=0;i<=num;i++){
   const t=i/num,h=y+(end-y)*t
   if(b)b(metal,x+dx*t,h+.63,z+dz*t,.075,1.26,.075)
  }
  if(b)for(const h of [.13,.52,.87,1.24]){
   const l=Math.hypot(len,end-y),r=h>1?.088:.046
   b(h>1?trim:metal,x+dx/2,(y+end)/2+h,z+dz/2,dx?l:r,r,dz?l:r,slope)
  }
 }
 for(const side of [-1,1])rail(side*7.38,346.12,0,11.88,top)
 rail(-7.38,346.12,14.76,0,top)
 rail(-4.8,358,12.18,0,top)
 rail(-7.38,358,.27,0,top)
 rail(-7.11,358,0,2.52,top)
 rail(-7.11,360.52,2.31,0,top)
 rail(7.11,358,0,4.37,top/2)
 rail(4.8,362.37,2.31,0,top/2)
 rail(-4.8,362.37,9.6,0,0,top/2)
 rail(-4.8,360.52,9.6,0,top,top/2)
 rail(-4.8,358.35,9.6,0,top,top/2)
 // Unbroken dividers prevent crossing between the flights, even during a jump.
 wall(0,360.52,9.64,.1,top+2)
 wall(0,362.37,9.68,.1,top/2+2)
 wall(0,358.28,9.64,.14,top+2)
 if(!b)return
 const slab=(x,z,y,w,d)=>{
  b(stone,x,y/2,z,w,y,d)
  b(0xe0d6bf,x,y-.021,z,w,.042,d)
 }
 for(let j=1;j<=count;j++)for(const upper of [false,true]){
  const x=(upper?-1:1)*(-4.8+j*tread),y=step*(j+(upper?count:0)),z=upper?359.26:361.45
  slab(x,z,y,tread,upper?2.52:1.87)
  b(trim,x+(upper?1:-1)*.119,y+.004,z,.052,.009,upper?2.02:1.79)
 }
 slab(6.03,360.18,top/2,2.16,4.38)
 slab(-6.03,359.26,top,2.16,2.52)
 build.txt('观景台  →',-6.05,1.65,360.57,1.94,.48,metal,false)
 build.txt('下楼  →',-6.04,top+.72,360.45,1.86,.39,metal)
 for(let i=-6;i<=6;i++){
  b(stone,i,top+.008,352,.018,.016,11.9)
  if(abs(i)<6)b(stone,0,top+.008,352+i,14.72,.016,.018)
 }
}
// A height discontinuity is a wall even when a jumping avatar clears a thin rail.
export function roofStop(x,z,X,Z,Y){
 if(z<345&&Z<345||z>364&&Z>364)return false
 return abs(terrace(x,z,Y)-terrace(X,Z,Y))>.39
}
