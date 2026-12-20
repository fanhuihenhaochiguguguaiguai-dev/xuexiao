import {courtyard} from './cores'
import {frame,prototype} from './campusKit'
import {flight} from './academy'
const {PI,abs,round,hypot,atan2,min,max}=Math
const H=3.73,base=.48,top=base+6*H,stone=0xe7dfd0,trim=0x45515a
export function links(v){
 const w=v.world,stair=prototype(v,flight)
 w.porchEntries=[];w.cores=[];w.links=[];w.classEntries=[];w.teachingLifts=[]
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const a=w.academy[j],b=w.academy[j+1]
  if(side<0&&b.no===2)continue
  const A=a.pt(41*side,0),B=b.pt(41*side,0),dx=B[0]-A[0],dz=B[1]-A[1]
  const len=hypot(dx,dz),yaw=atan2(dx,dz),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2
  const f=frame(v,x,z,yaw),L=len-22.1,full=j<2&&side<0,W=full?15.84:6.74,first=full?0:2,end=full?6:5
  w.links.push({side,from:a.no,to:b.no,A,B,x,z,pt:f.pt,local:f.local,L,W,first,end})
  if(!full)v.ground('walk',0xeae6dd,x,z,6.6,L,.063,yaw)
  else {w.building.push({x,z,w:W/2,d:L/2,a:yaw});courtyard(v,w.links.at(-1),a,yaw,stair)}
  for(let k=first;k<=end;k++){
   const y=base+k*H
   f.box(k===end?0xc9c6bf:0xe6e1d8,0,y-.116,0,W+.15,.232,L,k===end?'grid':'tiles13',0)
   if(k>first||first)f.hit(0,0,W,L,y-.01,y-.237)
   if(k>first||first)f.box(full?0xf7f5f1:0x5d6060,0,y-.294,0,W-.18,.124,L,full?'ceiling13':'baffle')
   for(const d of [-1,1]){
    const u=d*W/2
    if(!full||d<0)f.box(stone,u,y-.25,0,.42,.63,L,'plain',0)
    if(k===end)continue
    if(!full){
     f.box(0x7fa7aa,u,y+.562,0,.069,1.07,L,'atriumGlass',0)
     f.box(trim,u,y+1.105,0,.096,.078,L,'plain',0)
     f.hit(u,0,.154,L,y+1.14,y)
     const bays=Math.ceil(L/1.67)
     for(let i=0;i<bays;i++)f.box(trim,u,y+.56,(i/bays-.5)*L,.069,1.122,.057)
    }
   }
  }
  if(!full)for(const d of [-1,1])for(let i=-1;i<=1;i++){
   const u=d*(W/2-.33),t=i*L/3
   f.box(stone,u,(base+end*H)/2,t,.748,base+end*H,.877,'grid',0)
   f.hit(u,t,.748,.877,base+end*H)
  }
 }
 for(const h of w.academy){
  h.endFloor=(u,t,y)=>{
   if(abs(t)>11.5)return y>2?base+H*h.level(y):base*max(0,1-(abs(t)-11.5)/1.50)
   const dx=u-Math.sign(u)*36.15
   if(t< -1.55&&t>=-9.06&&abs(dx)<2.24){
    const r=.5*min(1,(-t-1.55)/3.52),m=dx<0?r:1-r
    return base+H*(max(0,min(4,round((y-base)/H-m)))+m)
   }
   return base+H*h.level(y)
  }
  for(const s of [-1,1]){
   const [x,z]=h.pt(41*s,0),f=frame(v,x,z,h.a,0,h),[X,Z]=h.pt(45*s,0)
   w.teachingLifts.push({h,x:X,z:Z,a:h.a+s*PI/2,key:s>0?'教学东':'教学西'})
   w.building.push({x,z,w:8,d:11.5,a:h.a})
   const dx=-4.85*s
   f.box(stone,8*s,top/2,0,.41,top,23.32,'grid',0)
   f.hit(8*s,0,.42,23.35,H)
   if(s>0&&h.no>=3){
    // Riverside elevation. Narrow side lights in a terracotta return, dark stair glazing.
    const brick=0xff994b,beam=0xb45932
    f.box(brick,8.74,top*.5+.19,0,.97,top+.39,22.94,'ochre',0)
    f.hit(8.77,0,1.06,22.86,H)
    for(const d of [-1,1]){
     // Project the outer glazed stair bays beyond the shallow, punched centre wall.
     f.box(beam,9.33,top/2,d*5.987,.32,top,.892,'ochre',0)
     f.box(0xff9848,9.805,top/2+.26,d*8.917,1.632,top+.51,5.416,'ochre',0)
     f.hit(9.896,d*8.917,1.664,5.45,H)
     for(let i=0;i<2;i++){
      const t=d*(10.22-2.563*i)
      f.box(0x763d29,10.642,top/2,t,.085,top-1.162,1.442,'plain',0)
      f.box(0x3888c3,10.693,top/2,t,.034,top-1.311,1.157,'bluePane',0)
      for(let j=0;j<13;j++)f.box(0x2b3d47,10.728,.713+j*1.776,t,.044,.064,1.216)
     }
     f.box(0xc76735,9.997,top+.505,d*8.92,1.351,.092,5.466,'ochre',0)
     for(let j=0;j<14;j++)f.box(trim,10.47,top+1.014,d*(6.28+j*.402),.036,.97,.036)
     f.box(trim,10.47,top+1.496,d*8.92,.062,.063,5.41)
     f.box(trim,9.6,top+1.496,d*6.28,1.74,.063,.054)
    }
    for(let j=-2;j<=2;j++)for(let n=0;n<6;n++){
     const t=j*2.296,y=2.24+n*H
     f.box(0xa04e29,9.256,y,t,.128,1.448,1.27,'plain',0)
     f.box(0x42362e,9.332,y,t,.051,1.316,1.077,'plain',0)
     f.box(0x43779a,9.365,y,t,.035,1.183,.945,'bluePane',0)
     f.box(0xe99355,9.377,y-.715,t,.238,.086,1.243,'ochre')
    }
    f.tag('砺志楼'+['③','④','⑤'][h.no-3],9.297,15.36,0,5.26,1.03,PI/2,'#fff5d9','','sans-serif')
    f.box(0x403c3b,8.737,top+1.47,0,.076,.071,22.91,'plain',0)
    for(let j=-31;j<=31;j++)f.box(0x433e3a,8.737,top+.897,j*.367,.034,1.103,.033)
   }
   if(h.no>=4){
    for(const d of [-1,1]){
     f.box(0xae5e42,8.392*s,(top+3.85)/2,d*10.77,.48,top-3.85,1.831,'brick',0)
     f.box(0xe5ddce,8.397*s,top/2,d*3.247,.462,top,.298,'grid',0)
     for(let j=1;j<=6;j++){
      f.box(0xbd6643,8.402*s,base+j*H-.128,d*6.675,.309,.505,6.468,'brick',0)
      f.box(0x43535b,8.369*s,base+j*H-1.95,d*1.528,.134,.065,3.016)
     }
    }
    f.box(0x3f4849,8.345*s,top+.431,0,1.511,.235,23.83,'plain',0)
   }
   f.box(0x294558,8.244*s,top/2,0,.11,top,6.37,'plain',0)
   for(let i=-3;i<=3;i++)f.box(trim,8.326*s,top/2,i,.07,top,.047)
   for(let k=0;k<=6;k++){
    const y=base+k*H
    f.box(stone,8.19*s,y-.176,0,.385,.312,23.4,'plain',0)
    if(k)for(const d of [-1,1])f.wall('f0',0xf6f1e8,8.24*s,y-H,7.24*d,7.96,H,s*PI/2,.318,.25,0)
    if(!k||k===6)f.box(stone,0,y-.092,0,16.14,.184,23.13,k?'grid':'tiles13',0)
    else for(const [l,r,t,b] of [[-8,8,-1.55,11.5],[-8,dx-2.24,-9.06,-1.55],[dx+2.24,8,-9.06,-1.55],[-8,8,-11.5,-9.06]]){
     f.box(0xe8e4db,(l+r)/2,y-.096,(t+b)/2,r-l,.192,b-t,'tiles13')
    }
    if(k<6)for(const d of [-1,1]){
     f.box(0xfff4d9,d*2,y+3.395,3,2.44,.05,.171,'glow')
     f.box(0xdee2df,dx+d*2.257,y+H/2,-5.336,.122,H,7.6)
    }
   }
   w.rect(x,z,16,23,top,h.a).bottom=top-.19
   for(const d of [-1,1])f.hit(dx+d*2.257,-5.336,.131,7.6,H)
   f.hit(dx,-9.06,4.55,.152,H);f.hit(dx,-3.32,.137,3.53,H)
   f.hit(dx+1.126,-1.564,2.25,.091,H).mask=1
   f.hit(dx-1.126,-1.564,2.25,.091,H).mask=32
   for(const [u,k] of [[dx+1.126,0],[dx-1.126,5]])f.box(stone,u,base+H*k+.56,-1.56,2.277,1.12,.15)
   f.box(stone,dx,top/2,-9.06,4.56,top,.162)
   const [U,T]=f.pt(dx,0)
   v.dynamic.push(()=>{
    const p=v.camera.position
    if(abs(p.x-U)>22||abs(p.z-T)>21)return
    const n=h.level(p.y-1.5)
    for(let k=max(0,n-1);k<=min(4,n+1);k++)stair(U,base+H*k,T,h.a,.577,1,1)
   })
   for(const d of [-1,1]){
    const l=w.links.find(g=>g.side===s&&(d>0?g.from:g.to)===h.no),entry=l?.first>0
    const t=d*11.5
    for(let k=0;k<6;k++){
     const y=base+k*H,open=l&&k>=l.first&&k<l.end
     if(open&&!l.first){
      // Allow for the skew of the neighbouring facade at the junction.
      // The inner pier sits in the new return passage. Support the seam above the clear opening.
      f.box(stone,-7.65,y+1.67,t,.635,H,2.08,'grid',0)
      f.box(stone,7.65,y+H-.207,t,.635,.414,2.08,'grid',0)
      if(!k)f.hit(-7.65,t,.635,2.08,H)
      continue
     }
     const gap=open?3.21:entry&&!k?1.79:0
     for(const b of [-1,1]){
      const u=b*(8+gap)/2
      f.box(stone,u,y+1.67,t,8-gap,H,.317,'grid',0)
      f.hit(u,t,8-gap,.342,H).mask=1<<k
      if(!open)f.wall('f0',0xfaf3e7,u,y,t+d*.17,8-gap,H,d>0?0:PI,.234,.25,0)
     }
    }
    if(entry){
     const [x,z]=f.pt(0,t)
     w.classEntries.push({x,z,a:h.a+(d>0?0:PI),width:3.56})
     for(let i=0;i<3;i++)f.box(0xd4cbbc,0,.08*(3-i),t+d*(.25+i*.5),5.71,.16*(3-i),.519)
     f.box(trim,0,3.712,t,4.2,.91,.488,'plain',0)
     f.box(0xbdb7ae,0,4.19,t+d*.94,6.67,.26,2.59,'plain',0)
     f.tag(h.no+' 号教学楼',0,3.727,t+d*.255,3.41,.613,d>0?0:PI,'#fff6de')
     for(const b of [-1,1])f.box(trim,b*1.87,1.847,t,.139,3.59,.386)
    }
   }
  }
 }
 w.junction=(X,Z)=>{
  if(X< -187||X> -66||Z< -19||Z>215)return
  if(X< -139&&Z>4&&Z<98)for(const h of w.cores)if(h.inside(X,Z,.02))return h
  for(const h of w.academy)if(abs(Z-h.z)<18&&h.inside(X,Z,1.65))return h
 }
 w.bridgeHeight=(X,Z,y=0)=>{
  if(X< -188||X> -67||Z<0||Z>200)return 0
  for(const l of w.links){
   if(abs(X-l.x)>(l.first?12:20)||abs(Z-l.z)>l.L/2+4)continue
   const [u,t]=l.local(X,Z)
   if(!l.first&&u>l.W/2&&(abs(t)<l.centerHalf+.015||abs(t)>l.returnStart-.04&&abs(t)<16.45)){
    const d=u-l.W/2
    if(d<=8.58)return base+H*max(0,min(5,round((y-base)/H)))
    if(d<10.22&&y<1.5&&l.porch.some(g=>abs(g.approach-t)<.42+abs(g.approach-g.t)))return base*(10.22-d)/1.64
   }
   if(!l.first&&u< -l.W/2&&u> -l.W/2-1.62&&abs(t)<2.8&&y<1.5)return base*max(0,1+(u+l.W/2)/1.56)
   if(abs(u)>l.W*.5||abs(t)>l.L*.5)continue
   const k=round((y-base)/H)
   if(k>=l.first&&k<l.end)return base+H*k
  }
  return 0
 }
}
