import {officeActions} from './office'
import {studios,stations} from './training'
import {serviceActions,waterFX,stepService} from './wash'
import {schedules} from './students'
import {frame,prototype,roomCode} from './campusKit'
import {address,portal} from './addresses'
import {style} from './academy'
const {sin,cos,abs,PI,round,hypot}=Math
const point=(x,z,a,u,t)=>[x+cos(a)*u+sin(a)*t,z-sin(a)*u+cos(a)*t]
const local=(o,p)=>point(0,0,-o.a,p.x-o.x,p.z-o.z)
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const floorY=(h,n)=>.48+n*h.height
const bit=(o,k,set)=>{o.mask=set?o.mask|(1<<k):o.mask&~(1<<k)}
function setEntry(d,closed){
 d.gate.disabled=!closed
 for(const b of d.leaves)b.disabled=d.sliding||closed
}
export function facilities(v){
 const w=v.world,doors=w.doors=[],lifts=w.lifts=[]
 const door=(h,x,z,a,width,number,hinge=-1,mask=63)=>{
  const f=frame(v,x,z,a,0,h,mask)
  const shut=f.hit(0,0,width,.075,2.24),leaf=f.hit(hinge*(width/2+.025),width*.51,.066,width,2.24)
  const base=number===37?mask:0
  shut.mask=base;leaf.mask=mask^base
  doors.push({mask,x,z,a,h,width,number,shut,leaf,base,hinge,id:doors.length})
 }
 function lift(h,x,z,a,id){
  const f=frame(v,x,z,a,0,h),key=h.no+'-'+id
  const gate=f.hit(0,0,1.46,.12,2.42)
  for(const side of [-1,1])f.hit(side*.96,1.26,.112,2.6,3)
  f.hit(0,2.56,1.99,.12,3)
  for(const side of [-1,1])f.hit(side*.847,0,.33,.15,3)
  lifts.push({x,z,a,h,key,gate,at:0,target:0,open:0,delay:0,called:false})
 }
 for(const h of w.houses){

  for(const r of h.rooms)for(const s of [-1,1]){
   const n=address(r.j,s),a=(s===1?0:PI)
   if(n)door(h,r.x,r.z+1.29*s,a,h.pitch*.448,n,-1,portal(r.j,s)?62:63)
   else if(r.j===0||r.j===20||r.j===39)lift(h,r.x,r.z-4.37,PI,r.j===0?'西':r.j===20?'中':'东')
  }
 }
 for(const h of w.academy)for(const r of h.rooms)for(const s of [-1,1]){
  const [x,z]=point(r.x,r.z,r.a,s*5.69,0)
  door(h,x,z,r.a,1.235,r.id,s)
 }
 for(const e of w.teachingLifts||[])lift(e.h,e.x,e.z,e.a,e.key)
 const outer=w.entries=[]
 function entry(x,z,a,width,y,height,closed=false){
  const gate=w.rect(x,z,width,.097,y+height,a,'entry')
  const leaves=[-1,1].map(k=>w.rect(...point(x,z,a,k*width*.49,-width*.25),.074,width*.5,y+height,a,'leaf'))
  const d={x,z,a,width,y,height,gate,leaves,id:outer.length,closed}
  setEntry(d,closed);outer.push(d)
  return d
 }
 for(const h of w.houses)for(const g of h.gates)entry(g.x,g.z,g.a+PI,2.05,.48,2.32)
 for(const h of w.academy)entry(...h.pt(0,h.face*h.depth),h.entryAngle,3.41,.48,2.84)
 entry(56,-203.37,0,4.53,.52,3.48)
 for(const c of w.canteens){
  const [x,z]=c.pt(0,0),[u,t]=c.pt(0,-c.sign)
  entry(x,z,Math.atan2(u-x,t-z),3.92,0,3.056)
 }
 for(const g of w.foodGates)g.door=entry(g.x,g.z,g.a,g.width,0,3.05,true)
 for(const g of w.classEntries)entry(g.x,g.z,g.a,g.width,.48,2.88)
 for(const g of w.porchEntries){
  g.door=entry(g.x,g.z,g.a,g.width,.48,2.82)
  // Sliding panels stay against the return instead of obstructing its narrow landing.
  g.door.sliding=true
  for(const o of g.door.leaves)o.disabled=true
 }
 for(const side of [-1,1])entry(side*43,249.43,0,3.19,.64,2.973,true)
 schedules(w)
 waterFX(v)
 if(!v.table)return
 const exterior=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0x5b737a,0,.5,0,1,1,.043,'atriumGlass')
  for(const k of [-1,1]){
   b(0x363f45,k*.473,.5,0,.054,1,.089)
   b(0x363f45,0,.5+.478*k,0,.899,.044,.089)
   b(0xc3b69b,.329,.443,k*.078,.039,.222,.036)
  }
  b(0x39434a,0,.359,0,.941,.028,.075)
 },false)
 const leaf=[0x366674,0x975736].map((color,j)=>prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(color,0,1.094,0,1,2.17,.067,j?'oak13':'plain')
  for(const s of [-1,1]){
   b(0x273940,.365,1.032,.051*s,.096,.31,.052)
   b(0xbfc8c4,.314,1.09,.088*s,.166,.039,.051)
   if(j)b(0x334c57,0,1.71,.038*s,.61,.512,.027)
  }
 }))
 const cab=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0xb7b3aa,0,.018,1.255,1.9,.036,2.51,'tiles13')
  b(0x414b4c,0,2.46,1.286,1.955,.112,2.55)
  b(0xfff4da,0,2.394,1.26,1.625,.045,1.96,'glow')
  b(0x99a3a6,0,1.235,2.532,1.99,2.47,.083,'alloy13')
  for(let i of [-1,1]){
   b(0xabb2b3,.946*i,1.235,1.26,.085,2.47,2.55,'alloy13')
   b(0x485561,.862*i,1.016,1.39,.076,.069,1.99)
  }
  b(0x34434c,.892,1.54,.495,.04,.684,.356)
  for(let i=0;i<6;i++)b(0xe0e8ed,.854,1.32+.098*i,.495,.02,.046,.069)
 })
 const panel=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  for(const side of [1,-1])b(0x7e8586,side*.923,1.205,0,.417,2.41,.27,'alloy13')
  b(0xbbbbb1,0,2.72,0,2.26,.684,.267)
  b(0x1a282c,0,2.564,-.153,.39,.238,.058)
  b(0x1e3037,.924,1.42,-.169,.181,.436,.069)
  b(0xffdc99,.924,1.44,-.209,.092,.092,.016,'glow')
 })
 const liftDoor=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0x929fa3,0,1.2,0,.72,2.389,.082,'alloy13')
  b(0x596163,.351,1.2,0,.014,2.388,.087)
 })
 const displays=Array.from({length:6},(_,i)=>prototype(v,q=>q.wall('digits13',0xffd794,0,2.478,-.19,.13,.17,PI,.098,1,0,(i+1)*.1+.001,0,1)))
 const drawer=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0x563a25,0,.97,0,.04,1.374,.654)
  for(let k=0;k<3;k++){
   b(0xd3ad7e,-.08,.46+k*.44,0,.24,.046,.64)
   b(k?0x3d5a70:0xa79f7f,-.094,.54+k*.44,0,.188,.105,.429)
  }
 })
 const screen=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0x2691c8,0,1.104,0,.017,.32,.614,'glow')
  b(0xb9ebfb,.012,1.104,0,.01,.18,.358,'glow')
  for(let j=0;j<3;j++)b(0x3b708d,.021,1.064+j*.04,0,.009,.014,.264)
 })
 const parcel=prototype(v,q=>frame(q,0,0).box(0xd6a16a,0,1.206,0,.357,.311,.562),false)
 const service=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0x997250,0,.494,0,.77,.952,1.33)
  b(0xe4d3b8,0,1.004,0,.91,.092,1.442)
 },false)
 v.dynamic.push(()=>{
  const p=v.camera.position,S=w.session
  if(!S)return
  if(abs(p.x+206)<45&&abs(p.z+74)<40){
   service(-206.86,.02,-74.5)
   if(!S.parcel)parcel(-206.86,0,-74.5)
  }
  for(const door of outer){
   if(distance(door,p)>64)continue
   const {x,y,z,a,width,height,gate}=door
   for(const k of [-1,1]){
    if(door.sliding){
     const [X,Z]=point(x,z,a,k*width*(gate.disabled?.76:.25),-.089)
     exterior(X,y,Z,a,-k*width*.5,height,1)
     continue
    }
    const [X,Z]=point(x,z,a,k*width*(gate.disabled?.49:.25),gate.disabled?-width*.25:0)
    exterior(X,y,Z,a+(gate.disabled?-k*PI/2:0),-k*width*.5,height,1)
   }
  }
  for(const e of lifts){
   if(distance(e,p)>27)continue
   const {x,z,a,h}=e,level=h.level(p.y-1.55),Y=floorY(h,level)
   panel(x,Y,z,a)
   displays[round(e.at)](x,Y,z,a)
   cab(x,floorY(h,e.at),z,a)
   const ang=e.at===level?e.open:0
   for(const k of [1,-1]){
    const [u,t]=point(x,z,a,k*(.36+ang*.698),0)
    liftDoor(u,S.ride===e?floorY(h,e.at):Y,t,a)
   }
  }
  for(const d of doors){
   if(abs(p.x-d.x)>23||abs(p.z-d.z)>15)continue
   const {x,z,h,a,width,hinge}=d,n=h.level(p.y-1.53),Y=floorY(h,n)
   if(!(d.mask&1<<n))continue
   const shut=d.shut.mask&1<<n
   const theta=hinge*(shut?0:PI/2)
   const [u,t]=point(x,z,a,hinge*width*(1-cos(theta))*.5,width*.5*abs(sin(theta)))
   leaf[h.levels?1:0](u,Y,t,a+theta,-hinge*width,h.levels?1.067:1,1)
  }
  for(const h of w.houses){
   if(abs(h.z-p.z)>31||p.x<h.x-3||p.x>h.end+5)continue
   const n=h.level(p.y-1.53),Y=floorY(h,n)
   for(const r of h.rooms)if(abs(r.x-p.x)<8){

    for(let sign of [1,-1])if(S.storage[houseKey(h,n,r,sign)]){
     const dx=sign*h.pitch*.269
     drawer(r.x+dx,Y,r.z+sign*3.758+r.slope*dx,sign>0?0:PI)
    }
   }
  }
  for(const h of w.academy)if(abs(p.z-h.z)<17&&abs(p.x-h.x)<43){
   const n=h.level(p.y-1.53)
   for(const r of h.rooms)if(S.pc[classKey(h,n,r)]){
    const type=style(h.no,n,r.id)
    if(studios[type]){
     for(const {x,z,a} of stations(type)){
      const [X,Z]=point(r.x,r.z,r.a,x-.014*cos(a),(z+.014*sin(a))*h.scale)
      screen(X,floorY(h,n),Z,r.a+a)
     }
     continue
    }
    for(let i=0;i<6;i++)for(const t of [1.02,1.89,3.37,4.24,5.85,6.72]){
     const [X,Z]=point(r.x,r.z,r.a,-3.946+i*1.428,t*h.scale)
     screen(X,floorY(h,n),Z,r.a)
    }
   }
  }
 })
}
export const houseKey=(h,n,r,s)=>'D'+h.no+'/'+n+'/'+r.j+'/'+s
export const classKey=(h,n,r)=>'A'+h.no+'/'+n+'/'+r.id
export function roomAt(w,p){
 const h=w.dorm?.(p.x,p.z)
 if(!h||!h.inside(p.x,p.z))return
 const n=h.level(p.y-1.45*(p.eyeOffset||0))
 if(h.levels){
  const [u,t]=h.local(p.x,p.z)
  const r=h.rooms.find(r=>abs(u-r.u)<7.25&&t*r.s>1.54)
  if(r){
   const [X,Z]=local(r,p)
   return {h,n,r,key:classKey(h,n,r),type:style(h.no,n,r.id),X,Z}
  }
 }else if(p.x>=h.x+h.start&&p.x<h.end){
  const j=Math.floor((p.x-h.x-h.start)/h.pitch),r=h.rooms[j]
  if(!r)return
  const X=p.x-r.x,t=p.z-r.z-r.slope*X,s=Math.sign(t)
  if(abs(t)>1.29&&address(j,s,n))return {h,n,r,key:houseKey(h,n,r,s),X,Z:abs(t),s}
 }
 return {key:(h.levels?'A':'D')+h.no+'/'+n+'/hall',h,n}
}
export const books=['乡土中国','平凡的世界','论语','红楼梦','经济学原理','三体','人间词话','中国历代政治得失']
export function initSession(w,save={}){
 const S={time:0,season:1,weather:0,snow:0,skin:0,books:[],parcel:false,lights:{},pc:{},storage:{},closed:{},entry:{},washers:{},...save,tap:null,ride:null,seat:null}
 if(S.layout!==19){
  if(![15,16,17,18].includes(S.layout)){S.closed={};S.storage={};S.entry={}}
  else{
   // New west lobby: translate the old door indices, including both office doors.
   const prev=[...Array.from({length:42},(_,i)=>i),42,43,null,44,45,46,47,48,50,51,53,54,55,56,57,49,52,58,59]
   S.entry=Object.fromEntries(prev.flatMap((old,i)=>old!=null&&typeof S.entry?.[old]==='boolean'?[[i,S.entry[old]]]:[]))
  }
  S.layout=19;delete S.students;delete S.pedestrians
 }
 w.session=S
 for(const d of w.entries||[])setEntry(d,S.entry[d.id]??d.closed)
 for(const d of w.doors||[]){
  d.shut.mask=(S.closed[d.id]??d.base)&d.mask
  d.leaf.mask=d.mask^d.shut.mask
 }
 for(const e of w.lifts||[])Object.assign(e,{at:0,target:0,delay:0,open:0,called:false,gate:Object.assign(e.gate,{mask:63})})
 return S
}
export function nearbyLift(w,p){
 if(p.x<110&&p.x> -68)return
 for(const e of w.lifts){
  if(distance(e,p)>3.5)continue
  const [u,t]=local(e,p)
  if(abs(u)<1.43&&t>=-2&&t<2.65)return {e,u,t,inside:t>.42}
 }
}
function halt(p){p.vx=p.vz=p.speed=p.alt=p.vy=0}
export function stepCampus(s,dt){
 const S=s.campus,p=s.hero
 s.world.walker=p
 stepService(s,dt)
 if(S.weather===1)S.snow=Math.min(1,S.snow+dt*.07)
 for(const e of s.world.lifts||[]){
  if(!e.called)continue
  if(e.delay>0)e.delay-=dt
  else if(e.at!==e.target){
   e.at+=Math.sign(e.target-e.at)*Math.min(abs(e.target-e.at),dt*.72)
   if(abs(e.at-e.target)<.0001)e.at=e.target
  }else e.open=Math.min(1,e.open+dt*1.98)
  if(e.open>=1){e.called=false;e.gate.mask=63^(1<<e.target)}
  if(S.ride===e){
   halt(p);p.y=floorY(e.h,e.at)
   s.zone=e.h.no+'号楼 · '+(round(e.at)+1)+'层电梯'
   if(!e.called){S.ride=null;s.toast('已到达 '+(e.target+1)+' 层');s.persist()}
  }
 }
 return S.ride||S.seat
}
function travel(s,e,target,board){
 if(e.called||target<0||target>5)return
 if(board)s.campus.ride=e
 e.target=target;e.delay=e.open*.45;e.open=0;e.called=true;e.gate.mask=63
 s.toast(board?'电梯运行中':'正在呼梯')
}
export function actions(s){
 const {hero:p,world:w,campus:S}=s,out=[]
 const add=(name,run)=>out.push({name,run})
 if(S.seat){add('起身',()=>{Object.assign(p,S.seat);S.seat=null;halt(p)});return out}
 if(S.ride||p.flying||s.car||p.alt>.1)return out
 for(const d of w.entries||[]){
  if(distance(p,d)>2.8||p.y>2)continue
  const [x,z]=local(d,p)
  if(abs(x)>d.width*.5+.22)continue
  add(d.gate.disabled?'关闭大门':'打开大门',()=>{
   if(abs(z)<(d.sliding?.382:.5)||!d.sliding&&z<0&&abs(x)>d.width*.36&&abs(z)<d.width*.5+.33)return s.toast('请离门扇远一点')
   S.entry[d.id]=d.gate.disabled
   setEntry(d,S.entry[d.id])
  })
  break
 }
 const lift=nearbyLift(w,p)
 if(lift){
  const {e,t,inside}=lift,n=e.h.level(p.y)
  if(!e.called){
   if(inside){
    for(let j=0;j<6;j++)if(j!==n)add('去 '+(j+1)+' 层',()=>travel(s,e,j,true))
   }else if(t<-.36&&(e.at!==n||!e.open))add('呼叫电梯',()=>travel(s,e,n,false))
   if(e.open&&e.at===n&&abs(t)>.48)add('关梯门',()=>{e.open=0;e.gate.mask=63})
   if(inside&&!e.open)add('开梯门',()=>travel(s,e,n,false))
  }
 }
 if(lift?.inside)return out
 const h=w.dorm?.(p.x,p.z)
 if(h){
  const n=h.level(p.y)
  let d,near=1.83
  for(const t of w.doors)if(t.h===h&&(t.mask&1<<n)){
   const r=distance(p,t)
   if(r<near){d=t;near=r}
  }
  if(d){
   const shut=d.shut.mask&(1<<n)
   const num=roomCode(h.no,n,d.number)
   add((shut?'开门 ':'关门 ')+num,()=>{
    const [x,z]=local(d,p)
    if(abs(z)<.48||z>0&&hypot(x-d.hinge*d.width/2,z)<d.width+.37)return s.toast('请离开门扇范围')
    bit(d.shut,n,!shut);bit(d.leaf,n,!!shut);S.closed[d.id]=d.shut.mask
   })
  }
 }
 function sit(x,z,yaw){
  if(s.peace&&S.students?.some(a=>a.sitting&&hypot(a.x-x,a.z-z)<.52&&abs(p.y-w.elevation(x,z))<1.9))return
  add('坐下',()=>{
   S.seat={x:p.x,z:p.z,y:p.y}
   halt(p);p.x=x;p.z=z;s.yaw=p.yaw=yaw;s.pitch=.16
  })
 }
 serviceActions(s,h,add);officeActions(s,add)
 const R=roomAt(w,p)
 if(R?.r){
  const {key,r,n,X,Z}=R
  if(!h.levels){
   const side=R.s
   if(Z>1.74&&Z<6.43){
    const dir=X>0?1:-1
    const dx=.295*h.pitch*dir
    sit(r.x+dx,r.z+side*(Z<4.14?2.78:5.514)+r.slope*dx,dir*PI/2)
    add(S.storage[key]?'关柜门':'打开柜子',()=>{S.storage[key]=!S.storage[key];s.toast(S.storage[key]?'柜内有折叠衣物':'柜门已关')})
   }
  }else{
   const closest=(list,v)=>list.reduce((a,b)=>abs(a-v)<abs(b-v)?a:b)
   const k=R.type
   if(studios[k]){
    const chairs=stations(k).map(({x,z,a})=>({x:x+.435*cos(a),z:(z-.435*sin(a))*h.scale,a}))
    const dist=c=>hypot(c.x-X,c.z-Z)
    const c=chairs.reduce((a,b)=>dist(a)<dist(b)?a:b)
    if(dist(c)<1.83)sit(...point(r.x,r.z,r.a,c.x,c.z),-PI/2-r.a-c.a)
   }else{
   const u=closest(Array.from({length:k===2?9:(k===1||k===5)?6:8},(_,i)=>-3.86+i*(k===2?.996:(k===1||k===5)?1.428:1.079)),X)
   const z=closest((k===1||k===5)?[1.02,1.89,3.37,4.24,5.85,6.72]:k===2?[1.07,1.66,2.25,2.84,4.06,4.65,5.24,6.43,7.02]:[1.05,1.71,3.45,4.11,5.99,6.65],Z/h.scale)*h.scale
   if(hypot(u-X,z-Z)<2.21)sit(...point(r.x,r.z,r.a,u+(k===2?0:.357),z),-PI/2-r.a)
   }
   if(k===1||k===5||studios[k])add(S.pc[key]?'关闭机房电脑':'启动机房电脑',()=>{S.pc[key]=!S.pc[key];s.toast(S.pc[key]?'机房终端已启动':'机房终端已关闭')})
  }
 }
 if(R)add(S.lights[R.key]?'开灯':'关灯',()=>{S.lights[R.key]=!S.lights[R.key]})
 if(hypot(p.x+206.7,p.z+74.5)<2.61&&!S.parcel)add('领取快递',()=>{S.parcel=true;s.toast('快递已签收')})
 if(p.y<5&&((p.z>69.3&&hypot(p.x+5,p.z-70)<4.51)||(p.z>70.1&&hypot(p.x-9.95,p.z-70.21)<2.71)))add('检索与借阅',()=>{})
 for(const x of [-18,24])for(let i=0;i<4;i++){
  const z=60.3+4.38*i
  if(abs(p.x-x)<4.1&&abs(p.z-z)<2.57)sit(x+Math.max(-2,Math.min(2,round((p.x-x)/1.28)))*1.28,z+Math.sign(p.z-z)*1.14,p.z>z?0:PI)
 }
 for(const b of w.benches||[])if(distance(p,b)<1.74){
  sit(b.x,b.z,PI-b.a);break
 }
 let best=1.78,table
 if(p.z<0&&p.x>0)for(const t of w.meals||[]){
  const d=hypot(p.x-t[0],p.z-t[1])
  if(d<best){best=d;table=t}
 }
 if(table){
  const [x,z,a]=table,[u,t]=point(0,0,-a,p.x-x,p.z-z)
  sit(...point(x,z,a,Math.sign(u||1)*.423,Math.sign(t||1)*.71),t>0?-a:PI-a)
 }
 return out
}
