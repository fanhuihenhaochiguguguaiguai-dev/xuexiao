import {terrace,roofStop} from './roof'
import {officeFloor,officeAt} from './office'
import {spanY} from './riverside'
import {inDining} from './dining'
import {occupied,houses} from './housing'
import {libraryFloor,onDeck} from './site'
// A metre-based, simplified campus plane. Local north follows the academic axis.
export const {sin,cos,atan2,hypot,PI,sqrt,abs,min,max,floor}=Math
export const tau=2*PI,clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k
export const ease=(rate,dt)=>1-Math.exp(-rate*dt)
export function angle(a,b,t){return a+atan2(sin(b-a),cos(b-a))*t}
export function random(seed=3271){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bounds=[-226.25,291.86,-275.76,337]
export const places=[
 ['南门',0,302],['西门',-203,-42],['行政楼',0,244],['图书馆',3,54],['致能楼',-130,146],['砺志楼',-128,35],
 ['田径场',-135,-135],['樟桂大道',-45,-72],['味邦美食城',45,-66],...houses.map(h=>[h.no+'号楼',h.x+40,h.z]),['惟志湖',-31,193],
 ['惟勤湖',53,183],['杏坛路',0,206],['篮球场',-42,-186],['北门',10,-266],['教学楼',-128,87],['产教融合创新中心',177,249],['体育馆',55,-224],['商业街',106,86],['生活服务区',212,-182],['小南门',186,300]
]
export const sites=[
 {x:-7,z:108,name:'图书馆南广场',note:'图书馆的信标已重新上线。林荫路通往西侧教学区。'},
 {x:-101,z:68,name:'砺志楼连廊',note:'教学区信号已恢复。东侧连廊通往生活区。'},
 {x:160,z:29,name:'乐群楼庭院',note:'宿舍区的信号已恢复。前往北面的樟桂大道。'},
 {x:-42,z:-99,name:'樟桂大道',note:'大道的信号已恢复。终点在田径场中央。'},
 {x:-134,z:-135,name:'田径场中央',note:'龙子湖的信号已恢复。'}
]
export const depots=[[-19,284,0],[49,115,PI/2],[-58,61,0],[151,74,PI/2],[10,-165,PI],[64,-115,PI/2],[-178,228,-PI/2]]
export function area(x,z){
 if(z>290&&z<313&&x>179&&x<194)return '小南门'
 if(abs(x-37)<5&&abs(z-96)<6)return '图书馆 · 孔子像'
 if(abs(x+11)<9&&abs(z+76)<9)return '范蠡像'
 if(x< -201&&z< -29&&z> -97)return z< -51?'西门 · 快递服务区':'校园西门'
 if(z>274)return '经贸南门'
 if(officeAt(x,z))return '行政楼 · '+(x>0?'A':'B')+' 座'+(abs(abs(x)-43)<5.35?'大厅':'走廊')
 if(z>230&&x<100&&x>-99)return '行政楼 · 杏坛路'
 if(x< -78&&z< -45)return '西区田径场'
 if(x>79&&x<125&&z<212&&z>-110)return '生活区 · 弧形连廊'
 if(x>106)return z< -122?'北区生活中心':z>214?'产教融合创新中心':'乐群楼 · 生活区'
 if(z< -250)return '北门'
 if(z< -175&&x>21)return '体育馆'
 if(z< -119&&x<0)return '篮球场'
 if(z< -10&&z> -107&&x>9)return inDining(x,z)?'味邦餐厅 · 一层':'味邦美食城'
 if(x<-63)return z>123?'致能楼':'砺志楼'
 if(x<-33&&z<100)return '樟桂大道'
 if(x>-24&&x<30&&z>25&&z<79)return z<60?'图书馆 · 中庭':'图书馆 · 服务大厅'
 if(z<8)return '图书馆北广场'
 if(z<147)return '图书馆南广场'
 if(x< -11)return '惟志湖'
 if(x>14)return '惟勤湖'
 return '杏坛路'
}
const cell=(x,z)=>floor(x/14)+128*floor(z/14)
export class Campus {
 constructor(){this.ramps=[];this.plans=[];this.cells=new Map;this.objects=[];this.roads=[];this.vegetation=[];this.water=[];this.building=[];this.markings=[]}
 rect(x,z,w,d,h=2,a=0,kind='wall'){
  const c=cos(a),s=sin(a),o={x,z,w:w/2,d:d/2,h,a,c,s,kind}
  if(kind==='building')this.building.push(o)
  if(kind==='water')this.water.push(o)
  this.objects.push(o)
  const rw=abs(c)*w/2+abs(s)*d/2+3,rd=abs(s)*w/2+abs(c)*d/2+3
  for(let j=floor((z-rd)/14);j<=floor((z+rd)/14);j++)for(let i=floor((x-rw)/14);i<=floor((x+rw)/14);i++){
   const k=i+128*j;let a=this.cells.get(k)
   if(!a)this.cells.set(k,a=[]);a.push(o)
  }
  return o
 }
 galleryFloor(x,z,Y){
  if(!this.galleryStair||z< -110||z>211||x<79||x>134)return 0
  const {x:X,z:Z,c,s}=this.galleryStair
  const u=(x-X)*c-(z-Z)*s,d=(x-X)*s+(z-Z)*c
  if(u>=-6&&u<6&&d>=8.064&&d<=9.74)return .4*(u+6)
  if(u>=6&&u<=8.62&&d>=6.2&&d<=9.74)return 4.8
  if(Y>=4.33)for(const f of this.galleries){
   const dx=x-f.x,dz=z-f.z
   if(abs(dz)>f.half+5||abs(dx*f.c-dz*f.s)>f.half+1.03)continue
   const a=dx*f.s+dz*f.c
   if(a>=4.068&&a<=6.633)return 4.8
  }
  return 0
 }
 elevation(x,z,Y=0){
  if(this.street&&z>=346)return terrace(x,z,Y)
  if(z>234&&z<254&&abs(x)>23&&abs(x)<69)return officeFloor(x,z)
  if(x< -37&&x> -54&&z>0&&z<144)return spanY(x,z)
  if(x<=-184&&this.terrace)return this.terrace(x,z)
  if(abs(x-56)<27.3&&z>=-258.65&&z< -198.91){
   if(z< -203.22)return .52
   if(abs(x-56)<5.5)return .52*clamp((-z-198.91)/1.94,0,1)
  }
  if(x>8&&x<70&&z< -18&&z> -81)return this.diningHeight?.(x,z,Y)||0
  const deck=x< -66&&this.bridgeHeight?.(x,z,Y)
  if(deck)return deck
  const home=this.dorm?.(x,z)
  if(home)return home.floor(x,z,Y)
  if(x< -71&&x> -173)return this.apronHeight?.(x,z)||0
  if(x<45)return libraryFloor(x,z)
  if(x<66&&onDeck(x,z))return .16
  if(x<79||x>134||z< -110||z>211)return 0
  const h=this.galleryFloor(x,z,Y)
  if(h)return h
  for(const ramp of this.ramps){
   const dz=z-ramp.z,dx=x-ramp.x
   if(abs(dz)>14||abs(dx)>14||abs(dx*ramp.c-dz*ramp.s)>ramp.u)continue
   const d=dx*ramp.s+dz*ramp.c
   if(d>3.5&&d<ramp.depth)return ramp.h*clamp((ramp.depth-d)/(ramp.depth-6.24),0,1)
  }
  return 0
 }
 // Occupied vertical interval. Fly above roofs or under bridges, never through a slab.
 airBlocked(x,z,y,h=1.84,r=.37){
  if(x<bounds[0]+r||x>bounds[1]-r||z<bounds[2]+r||z>(this.street?446:bounds[3])-r||y+.02<this.elevation(x,z,y))return true
  const objects=this.cells.get(cell(x,z))
  if(!objects)return false
  for(const o of objects){
   if(o.disabled||y>o.h+.02||y+h<(o.bottom??0)||o.kind==='water'&&y>.23)continue
   if(o.home&&!occupied(o,y,y+h))continue
   const u=x-o.x,v=z-o.z-(o.slant||0)*u
   if(o.radius){if(u*u+v*v<(o.radius+r)**2)return true;continue}
   if(abs(o.c*u-o.s*v)<o.w+r&&abs(o.s*u+o.c*v)<o.d+r)return true
  }
  return false
 }
 safePosition(item,r=.51){
  const cam=item.walkY==null?-1:item.walkY+.68
  if(!this.test(item.x,item.z,r,null,cam))return
  for(let k=1;k<=112;k++)for(let j=0;j<28;j++){
   let x=item.x+.5*k*cos(j*tau/28),z=item.z+.5*k*sin(j*tau/28)
   if(!this.test(x,z,r,null,cam)){item.x=x;item.z=z;return}
  }
 }
 // Point vs radius-expanded oriented rectangles in local space, resolving the smallest translation.
 test(x,z,r=0.4,entity=null,camY=-1,ignore=null){
  if(camY<0&&(x<bounds[0]+r||x>bounds[1]-r||z<bounds[2]+r||z>(this.street?446:bounds[3])-r)){
   if(!entity)return true
   x=entity.x=clamp(x,bounds[0]+r,bounds[1]-r);z=entity.z=clamp(z,bounds[2]+r,(this.street?446:bounds[3])-r)
  }
  const a=this.cells.get(cell(x,z));if(!a)return false
  let hit=false
  for(let j=0;j<a.length;j++){
   const b=a[j]
   if(b.disabled)continue
   if(this.street&&b.z>=345){
    if(b.vehicleOnly&&(camY>=0||entity?.alt!=null))continue
    if(camY<0){
     const feet=entity?.y||0
     if(feet>=b.h+.01||feet+1.79<(b.bottom||0))continue
    }
   }
   if(b.home){
    const lo=camY<0?entity?.y??.48:camY
    if(!occupied(b,lo+(camY<0?.231:0),lo+(camY<0?1.76:.024)))continue
   }
   if(entity&&entity.y>=4.74&&b.h<4.6&&b.h>4.3&&this.galleryFloor(x,z,entity.y-entity.alt)>4.72)continue
   if(entity?.alt>.14&&b.kind!=='water'&&b.h<entity.y-.07)continue
   if(camY<0&&entity&&entity.y>=3.5&&x< -68&&x> -185){
    if(entity.y>=b.h||entity.y+1.78<=(b.bottom??0))continue
   }else if(camY>b.h||((!this.street||camY>=0||b.z<345)&&camY<(b.bottom??-2))||b===ignore||(camY>=0&&b.kind==='water'))continue
   const dx=x-b.x,dz=z-b.z,u=b.c*dx-b.s*dz,v=b.s*dx+b.c*dz-(b.slant||0)*dx
   if(b.radius){
    const d=hypot(dx,dz)
    if(d>=b.radius+r)continue
    if(!entity)return true
    x=entity.x=b.x+(d?dx/d:1)*(b.radius+r)
    z=entity.z=b.z+(d?dz/d:0)*(b.radius+r)
    hit=true
    continue
   }
   const ox=b.w+r-abs(u),oz=b.d+r-abs(v)
   if(ox<=0||oz<=0)continue
   if(!entity)return true
   const push=ox<oz?(u>=0?ox:-ox):0,side=ox<oz?0:(v>=0?oz:-oz)
   x=entity.x+=b.c*push+b.s*side;z=entity.z+=b.c*side-b.s*push+(b.slant||0)*push;hit=true
  }
  return hit
 }
 move(p,vx,vz,r){
  const count=max(1,Math.ceil(hypot(vx,vz)/.32))
  let hit=false
  for(let j=0;j<count;j++){
   const X=p.x,Z=p.z
   p.x+=vx/count;p.z+=vz/count
   if(this.test(p.x,p.z,r,p)){hit=true;this.test(p.x,p.z,r,p)}
   if(this.street&&roofStop(p.x,p.z,X,Z,(p.y||0)-(p.alt||0))){
    p.x=X;p.z=Z;hit=true
   }
   if(p.x>8&&p.x<70&&p.z< -18&&p.z> -81&&!p.flying){
    const y=(p.y||0)-(p.alt||0)
    if(abs(this.diningHeight(p.x,p.z,y)-this.diningHeight(X,Z,y))>.28){
     p.x=X;p.z=Z;hit=true
    }
   }
   if(p.y>=3.6&&p.x< -68&&p.x> -185&&this.bridgeHeight?.(X,Z,p.y-p.alt)&&
     abs(this.elevation(p.x,p.z,p.y-p.alt)-this.bridgeHeight(X,Z,p.y-p.alt))>.25){
    p.x=X;p.z=Z;hit=true
   }
   if(p.x>=78&&p.x<=135&&p.z>-111&&p.z<212&&this.galleryStair){
    const Y=(p.y||0)-(p.alt||0)
    const isSafe=(x,z)=>abs(this.galleryFloor(x,z,Y)-this.galleryFloor(X,Z,Y))<.26
    if(!isSafe(p.x,p.z)){
     hit=true
     if(isSafe(X,p.z))p.x=X
     else if(isSafe(p.x,Z))p.z=Z
     else {p.x=X;p.z=Z}
    }
   }
  }
  return hit
 }
 clear(a,b,r=.24,y=.89){
  const steps=Math.ceil(dist(a,b)/.48)
  const lo=this.elevation(a.x,a.z,a.y),hi=this.elevation(b.x,b.z,b.y)
  if(abs(lo-hi)>2.3&&(this.dorm?.(a.x,a.z)||this.dorm?.(b.x,b.z)))return false
  for(let j=1;j<steps;j++)if(this.test(mix(a.x,b.x,j/steps),mix(a.z,b.z,j/steps),r,null,y+mix(lo,hi,j/steps)))return false
  return true
 }
 // Shared reverse breadth-first field for the pack. Rebuilt only when the target cell changes.
 field(p){
  const key=this.gridKey(p);if(this.center===key)return
  const n=320,size=n*n
  if(!this.block){
    this.block=new Uint8Array(size);this.cost=new Uint16Array(size);this.queue=new Int32Array(size)
    for(let i=0;i<size;i++)this.block[i]=this.test(i%n*2-300,floor(i/n)*2-280,.51)?1:0
  }
  const {block,cost,queue}=this;cost.fill(65535);let l=0,h=0
  let k=key
  if(block[k])for(let j=1;j<7;j++){let found=false
   for(let a=-j;a<=j;a++)for(let b=-j;b<=j;b++)if(!found&&!block[k+a+b*n]){k+=a+b*n;found=true}
   if(found)break
  }
  queue[h++]=k;cost[k]=0;this.center=key
  const dirs=[1,-1,n,-n]
  while(l<h){
   const idx=queue[l++],d=cost[idx]+1
   if(d>=34)continue
   for(let j=0;j<4;j++){const next=idx+dirs[j]
    if(!block[next]&&cost[next]>d){cost[next]=d;queue[h++]=next}
   }
  }
 }
 gridKey(p){return Math.round((p.x+300)/2)+320*Math.round((p.z+280)/2)}
 guide(p,goal){
  this.field(goal)
  const k=this.gridKey(p),cost=this.cost
  let v=cost[k],target=goal
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const q=k+i+j*320
   if(cost[q]<v&&(!i||!j||!this.block[k+i]&&!this.block[k+j*320])){
    v=cost[q];target={x:q%320*2-300,z:floor(q/320)*2-280}
   }
  }
  return target
 }
}

