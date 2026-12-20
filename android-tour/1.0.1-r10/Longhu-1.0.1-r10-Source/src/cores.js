import {frame} from './campusKit'
const {PI,abs,min,max,round}=Math
const stone=0xded4bf,dark=0x374952,H=3.73,base=.48,top=base+6*H
export function courtyard(v,l,a,yaw,stair){
 const w=v.world,U=l.W/2,B=l.L/2,face=frame(v,l.x,l.z,yaw)
 const T=5.44,half=4.21
 // Western link. The courtyard wall has two real openings into projecting vertical cores.
 for(const s of [-1,1]){
  const spans=s>0?[]:[[-B,-1.95],[1.95,B]]
  for(const [i,j] of spans){
   const u=s*U,t=(i+j)*.5,L=j-i
   face.hit(u,t,.318,L,top)
   face.box(stone,u,top/2,t,.29,top,L,'grid',0)
   face.wall('f0',0xfff8ed,u+s*.164,.156,t,L,top-.156,s*PI/2,L/22,1.5,0)
   for(let n=0;n<6;n++)face.box(0xc7b699,u+s*.191,.596+n*H,t,.27,.31,L,'grid')
  }
 }
 // Tie the two projections together with a through lobby, preserving all six levels.
 const bay=T-half,edge=U+8.55
 l.porch=[];l.centerHalf=bay;l.returnStart=T+half
 // Closed middle with glazing. Side strips run along both outer faces of the cores,
 // meeting the skewed classroom walls at different depths.
 face.hit(edge,0,.33,bay*2,top)
 face.box(0xf9984b,edge+.027,top/2,0,.254,top,bay*2+.024,'ochre',0)
 face.box(0xf1924b,edge-.069,top+.413,0,.514,.897,bay*2,'ochre',0)
 face.box(0x404647,edge-.059,top+.973,0,.579,.22,bay*2,'plain',0)
 const outer=T+half
 for(const sign of [-1,1]){
  const adjacent=w.academy.find(g=>g.no===(sign<0?l.from:l.to))
  const offset=u=>{
   const [x,z]=adjacent.local(...l.pt(u,sign*outer))
   const slope=adjacent.local(...l.pt(u,sign*(outer+1)))[1]-z
   return (abs(z)-(abs(x)>32.65?11.51:10.47))/abs(slope)
  }
  const wide=min(...[U+.29,U+1,U+2,edge,edge+1.53].map(offset))
  // Recess the entry in the return. The courtyard facade is solid.
  const width=1.76,mid=outer+wide*.5,t=sign*mid
  const inset=1.23,j=outer+inset,d=5.72
  const [x,z]=l.pt(U+d,sign*j)
  const leaf={x,z,a:yaw+(sign<0?PI:0),width,t:sign*j,d,
    approach:sign*(j+min(.73,max(.62,(wide-inset)*.47))),inside:sign*(outer+inset*.51),line:t}
  l.porch.push(leaf);w.porchEntries.push(leaf)
  const side=frame(v,x,z,leaf.a)
  const end=3.74
  const partition=(u1,u2)=>{
   face.box(0xde813d,U+(u1+u2)*.5,2,sign*j,u2-u1,4,.123,'ochre',0)
   face.hit(U+(u1+u2)*.5,sign*j,u2-u1,.126,3.99)
  }
  partition(end,d-width/2)
  partition(d+width/2,8.55)
  for(const k of [-1,1])side.box(dark,k*(width*.5+.041),1.902,0,.082,2.84,.185)
  side.box(dark,0,3.707,0,width+.396,.826,.206)
  side.hit(0,0,width,.191,4.14,3.31)
  side.tag('砺志楼  '+a.no+' · '+(a.no-1),0,3.68,.111,width+.061,.29,0,'#fff1ce')
  const span=offset(U+end)-inset+.42
  face.box(stone,U+end,2.08,sign*(j+span/2),.17,4.16,span,'grid',0)
  face.hit(U+end,sign*(j+span/2),.17,span,4.16)
  face.box(0xf29446,edge,2.07,sign*(outer+inset*.5),.286,4.14,inset+.135,'ochre',0)
  face.hit(edge,sign*(outer+inset*.5),.29,inset+.1,4.15)
  for(let k=0;k<3;k++)face.box(0xbab4a9,edge+.266+k*.526,.08*(3-k),leaf.approach,.537,.16*(3-k),wide-inset+.236,'grid',0)
  const jamb=.19
  face.box(stone,edge,(top+4.1)/2,sign*(outer+jamb*.5),.325,top-4.1,jamb,'grid',0)
  // Short overlapping strips avoid wedges of sky at the oblique abutment.
  for(let i=0;i<12;i++){
   const q=U+(i+.5)*8.55/12,span=offset(q)+.29
   for(let n=0;n<=6;n++)face.box(n===6?stone:0xe6dfce,q,base+n*H-.091,sign*(outer+span*.5-.103),.732,.182,span,n===6?'grid':'tiles13',0)
  }
  for(let n=1;n<=6;n++){
   const y=base+n*H
   face.hit(U+4.269,t,8.563,wide+.18,y,y-.185)
   if(n<6){
    face.hit(edge,t,.221,wide+.2,y+H,y)
    face.box(0x5185a5,edge,y+1.81,t,.24,H,wide+.217,'bluePane',0)
    face.box(stone,edge+.062,y+.531,t,.335,1.061,wide+.315,'grid',0)
    face.box(dark,edge+.141,y+2.086,t,.086,2.85,.075)
   }
   for(let j=0;j<3;j++)face.box(0xfff5d3,U+1.25+j*2.89,y-.252,t,1.52,.055,.116,'glow')
  }
  const join=offset(edge)+.25
  if(join>wide){
   const span=join-(wide-.07),u=sign*(outer+join-span/2)
   if(span>.05){face.box(stone,edge,(top+4.1)/2,u,.377,top-4.1,span,'grid',0);face.hit(edge,u,.347,span,top,4.1)}
  }
  face.box(0xd7cdbd,U+4.24,top+.231,t,8.68,.57,wide+.53,'grid',0)
 }
 for(let n=0;n<=6;n++){
  const y=base+n*H
  face.box(0xe2dfd4,U+4.26,y-.082,0,8.73,.17,bay*2,'tiles13',0)
  if(n)face.hit(U+4.27,0,8.55,bay*2,y,y-.178)
  if(n===6)break
  for(const d of [-1,1])face.box(0xfffce2,U+4.201,y+3.458,d*bay*.55,6.51,.06,.093,'glow')
 }
 const [gx,gz]=l.pt(-U,0)
 l.parking={x:gx,z:gz,a:yaw-PI/2,width:3.89}
 w.classEntries.push(l.parking)
 const door=frame(v,gx,gz,l.parking.a)
 door.box(stone,0,(top+3.47)/2,0,3.92,top-3.47,.342,'grid',0)
 door.wall('f3',0xe3edfe,0,4.08,.183,3.79,top-4.08,0,.166,1.25,0)
 door.hit(0,0,3.92,.339,top,3.46)
 door.box(0x4c5154,0,3.745,.236,4.17,.792,.348)
 door.tag('停车区',0,3.759,.422,1.925,.47,0,'#fff1d1')
 door.tag('出 口',0,3.713,-.215,1.1,.42,PI,'#f6fff4','#24654a')
 door.box(0x837462,0,4.27,1.141,6.57,.246,2.83,'plain',0)
 for(let j=0;j<3;j++)door.box(0xc1bbaa,0,(3-j)*.08,.291+j*.52,5.663,.16*(3-j),.542,'grid',0)
 for(const s of [-1,1])for(let k=0;k<3;k++){
  const t=s*(4.67+3.08*k)
  face.box(0xfff7d2,0,3.74,t,6,.06,.17,'glow')
  v.ground('plain',0xf7f0db,...l.pt(-U-7.86,t),5.78,.097,.087,yaw)
 }
 for(const side of [-1,1]){
  const [x,z]=l.pt(U,side*T),rot=yaw-PI/2
  const h={x,z,no:a.no,levels:6,height:H,rooms:[],level:a.level}
  const f=frame(v,x,z,rot,0,h),C=1.354
  Object.assign(h,{local:f.local,pt:f.pt,inside(X,Z,p=0){
   const [u,t]=f.local(X,Z);return abs(u)<half+p&&t<=p&&t>=-8.55-p
  },zone(X,Z,y){return '砺志楼 · '+(1+h.level(y))+'层梯厅'},floor(X,Z,Y){
   const [u,t]=f.local(X,Z)
   if(t< -1.55&&u>C-2.23&&u<C+2.23){
    const r=min(.5,(-t-1.55)/7.04),m=u<C?r:1-r
    return base+H*(max(0,min(4,round((Y-base)/H-m)))+m)
   }
   return base+H*h.level(Y)
  }})
  w.cores.push(h)
  const [X,Z]=h.pt(-2.51,-4.35)
  w.teachingLifts.push({h,x:X,z:Z,a:rot+PI,key:'连体'+a.no+'-'+side})
  const [bx,bz]=h.pt(0,-4.27)
  w.building.push({x:bx,z:bz,w:half,d:4.27,a:rot})
  w.rect(bx,bz,half*2,8.54,top+.98,rot).bottom=top-.17
  f.hit(0,-8.5,half*2,.31,H)
  f.box(0xff9644,0,top/2,-8.49,half*2,top,.295,'ochre',0)
  for(const k of [-1,1]){
   f.hit(k*half,-4.25,.287,8.56,H)
   f.box(0xe5d7bf,k*half,top/2,-4.25,.271,top,8.54,'grid',0)
   f.box(0xfc9449,k*(half+.135),top/2+1.95,-4.223,.164,top-3.87,8.5,'ochre',0)
   for(let m=1;m<=5;m++)for(let i=0;i<2;i++){
    f.box(0x614c42,k*(half+.247),base+m*H+1.79,-2.7-i*3.365,.159,1.683,1.83,'plain',0)
    f.box(0x3d5463,k*(half+.34),base+m*H+1.79,-2.7-i*3.365,.079,1.454,1.611,'plain',0)
   }
  }
  for(const d of [-1,1]){
   const u=2.16*d
   f.box(0xf89950,u,top/2+.18,-8.772,4.094,top+.36,.391,'ochre',0)
   f.box(0x763c21,u,top/2,-8.984,1.83,top-.96,.061,'plain',0)
   f.box(0x3882b7,u,top/2,-9.024,1.57,top-1.146,.041,'bluePane',0)
   for(let n=0;n<13;n++)f.box(dark,u,.58+n*1.81,-9.063,1.63,.069,.064)
   f.hit(u,-8.817,4.07,.478,H)
  }
  for(let j=0;j<6;j++){
   const y=base+j*H
   for(const [x0,x1,t0,t1] of [[-half,half,-1.55,.03],[-half,C-2.232,-8.42,-1.55],[C+2.232,half,-8.42,-1.55]]){
    f.box(0xe1dbd0,(x0+x1)/2,y-.084,(t0+t1)/2,x1-x0,.168,t1-t0,'tiles13')
   }
   f.box(0xfff5d8,0,y+3.441,-.79,5.127,.054,.151,'glow')
   f.box(0x8a7961,-2.518,y+2.916,-4.39,2.49,1.41,.22)
  }
  f.box(0x324958,-2.18,top/2,-8.723,2.318,top,.205,'plain',0)
  f.box(0xf1924b,0,top+.413,-4.395,8.953,.897,9.28,'ochre',0)
  f.box(0x404647,0,top+.973,-4.238,9.263,.22,9.49,'plain',0)
  for(const k of [-1,1]){
   f.hit(C+2.236*k,-4.991,.11,6.91,H)
   f.box(stone,C+2.236*k,top/2,-4.991,.116,top,6.91)
  }
  f.hit(C,-3.31,.129,3.57,H)
  f.hit(C+1.117,-1.55,2.229,.097,H).mask=1
  f.hit(C-1.117,-1.55,2.229,.097,H).mask=32
  for(const [x,y] of [[C+1.117,0],[C-1.117,5]])f.box(stone,x,base+y*H+.586,-1.55,2.229,1.172,.097)
  f.box(stone,C,base-.08,-5.04,4.41,.16,6.99,'tiles13')
  const [sx,sz]=h.pt(C,0)
  v.dynamic.push(()=>{
   const p=v.camera.position,n=h.level(p.y-1.58)
   if(abs(p.x-x)>24||abs(p.z-z)>26)return
   for(let i=max(0,n-1);i<=min(n+1,4);i++)stair(sx,base+i*H,sz,rot,.567,1,.947)
  })
 }
}
