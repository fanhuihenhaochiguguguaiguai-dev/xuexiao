import {frame,prototype} from './campusKit'
const {abs,hypot,round,min,max}=Math
// Inverse of the bedroom placement shear, including the reduced depth of the first-floor laundry.
function fixture(h,n,room,u,z,y){
 const r=h.rooms[room],dx=-h.pitch*u/4
 return {x:r.x+dx,z:r.z+r.slope*dx-z*(room===18&&!n?.765:1),y:.48+n*h.height+y*h.scale}
}
export function serviceActions(s,h,add){
 if(!h||h.levels)return
 const S=s.campus,p=s.hero,n=h.level(p.y)
 const j=Math.floor((p.x-h.x-h.start)/h.pitch),r=h.rooms[j]
 if(!r||j<17||j>19)return
 const u=(r.x-p.x)*4/h.pitch,z=r.z+(p.x-r.x)*r.slope-p.z
 if(z<1.35)return
 const id=h.no+'-'+n+'-'+j+'-'
 function water(shower,u,z,y){
  const key=id+u,on=S.tap?.key===key
  add((on?'关闭':'打开')+(shower?'淋浴':'水龙头'),()=>{
   S.tap=on?null:{...fixture(h,n,j,u,z,y),shower,key,until:s.clock+20}
   s.toast(on?'已关水':shower?'淋浴已开启':'正在放水')
  })
 }
 if(j===17&&z>5.05&&u<.14)water(true,-.96,7.717,2.051)
 else if(!n&&j===17&&z>2.21&&z<4.94)water(false,1.557,z<3.62?3.05:4.17,1.04)
 else if(n&&j===18&&z>5.93)water(false,max(-1,min(1,round(u/.91)))*.91,7.855,.967)
 else if((n&&j===19||!n&&j===18)&&z>(n?5.68:4.11)){
  const slot=max(-1,min(1,round(u/1.152))),key=id+slot,cycle=S.washers[key]
  if(!cycle)add('开始洗衣',()=>{
   S.washers[key]={...fixture(h,n,j,slot*1.152,7.181,.768),end:s.clock+30}
   if(s.week?.story.laundry===1&&!s.week.story.washer){
    s.week.story.washer=key;s.persist()
    s.toast('球社队服洗涤中 · 30 秒后回来取衣');return
   }
   s.toast('洗衣已启动，30 秒后取衣')
  })
  else if(cycle.end>s.clock)add('查看洗衣进度',()=>s.toast('剩余 '+Math.ceil(max(0,cycle.end-s.clock))+' 秒'))
  else add('取出衣物',()=>{delete S.washers[key]
   if(s.week?.story.washer===key){
    s.week.story.laundry=2;s.week.story.washer=null;s.persist()
    s.toast('队服洗好了 · 交给羽毛球场的陈雨')
   }else s.toast('已取出洗好的衣物')})
 }
}
export function stepService(s){
 const S=s.campus,a=S.tap,p=s.hero
 if(a&&(a.until<=s.clock||hypot(p.x-a.x,p.z-a.z)>3.23||abs(p.y-a.y)>2.54))S.tap=null
 S.serviceTime=s.clock
}
export function waterFX(v){
 if(!v.table)return
 const drops=prototype(v,q=>{
  const f=frame(q,0,0)
  f.box(0x92d9f6,0,0,0,.012,1,.014)
 })
 const dot=prototype(v,q=>frame(q,0,0).box(0xffba4e,0,0,0,.147,.074,.042,'glow'))
 const done=prototype(v,q=>frame(q,0,0).box(0x72ffb2,0,0,0,.151,.076,.044,'glow'))
 v.dynamic.push(()=>{
  const S=v.world.session,c=v.camera.position
  if(!S||c.x<120)return
  const a=S.tap
  if(a){
   const count=a.shower?29:6
   for(let i=0;i<count;i++){
    const t=(i*.617+S.serviceTime*(a.shower?1.8:3.56))%1,D=a.shower?.17:.012
    const h=a.shower?1.922:.118
    drops(a.x+Math.cos(i*3.32)*D*(t+.4),a.y-(.1+t*.9)*h,a.z+Math.sin(i*3.32)*D*(t+.4),0,1,h*.113,1)
   }
  }
  for(const o of Object.values(S.washers)){
   if(hypot(o.x-c.x,o.z-c.z)>12)continue
   if(o.end<=S.serviceTime)done(o.x,o.y,o.z)
   else if(S.serviceTime%1<.69)dot(o.x,o.y,o.z)
  }
 })
}
