import {athletics} from './athletics'
import {dining,arc,vestibule} from './dining'
import {PI,cos,sin} from './space'
import {edgeOf} from './survey'
export function districts(v,wing){
 const b=v.box.bind(v),p=v.pole.bind(v),w=v.world,ivory=0xe0dace
 // B239 and B349. An arc facing the north court, glazed returns along the gallery road.
 const n=12
 dining(v);vestibule(v)
 for(let j=0;j<n;j++){
   const A=arc(j,60),B=arc(j+1,60),C=arc(j,32),D=arc(j+1,32)
   const foot=(a,y)=>[a[0],y,a[1]]
   v.tri(0xbdbcb9,foot(A,14.8),foot(B,14.8),foot(C,14.8))
   v.tri(0xbdbcb9,foot(D,14.8),foot(B,14.8),foot(C,14.8))
   const {x,z,a,width}=edgeOf(arc(j,46),arc(j+1,46))
   const lobby=j>=4&&j<=7
   if(lobby){
    // 1000075668, spandrels above enclosed foyer.
    w.rect(x,z,width+1.82,28.43,15,a,'overhead').bottom=4.33
    b(0xc9c4b8,x,4.477,z,width+2.63,.221,28.41,a)
    for(let i=0;i<3;i++)b(0xf2f0db,x+sin(a)*(i-1)*8,4.337,z+cos(a)*(i-1)*8,1.11,.051,.217,a)
    for(let target of [39,54]){
     const [X,Z]=arc(j,target)
     p(ivory,X,.018,Z,.325,4.534,.315,0,12)
     b(0x7b7872,X,.15,Z,.677,.261,.672)
     w.rect(X,Z,.665,.665,4.583,a)
    }
   }
   for(const [q,t,k] of [[B,A,0],[C,D,1]]){
    const {x,z,a,width:L}=edgeOf(q,t)
    const base=lobby?4.65:.09
    v.wall('f3',0xa4b9bc,x,base,z,L+.07,14.79-base,a,L/36,lobby?.5:.75)
    const stone=k&&[2,5,8,9].includes(j)
    if(stone){b(0xba9f88,x+sin(a)*.254,9.774,z+cos(a)*.254,L*.916,9.515,.321,a,'grid');b(0xeeece3,x+sin(a)*.407,8.3,z+cos(a)*.407,L*.961,.27,.275,a)}
    else for(let q=-1;q<2;q++)b(0x65747e,x+cos(a)*L*q/3,9.87,z-sin(a)*L*q/3,.059,9.94,.168,a)
    if(k&&!stone){
     for(let f=0;f<3;f++){
      if(lobby&&f===0)continue
      const Z=f*4.86
      for(let q=-1;q<=1;q++)b(0x8398a4,x+sin(a)*.136+cos(a)*q*L/3,Z+2.431,z+cos(a)*.136-sin(a)*q*L/3,L/3-.08,4.623,.09,a)
      v.wall('f3',0xd3e8ff,x+sin(a)*.199,Z+.289,z+cos(a)*.199,L-.128,4.351,a,L/19.8,.227)
      b(0x3a5267,x+sin(a)*.243,3.707+Z,z+cos(a)*.243,L,.076,.056,a)
     }
    }
    b(0x675f58,x,14.468,z,L+.15,.59,.506,a)
    b(ivory,x,14.92,z,L+.31,.51,1.48,a)
    for(let t=1;t<3;t++)b(k?0xcabeb1:0x536368,x,4.84*t,z,L+.2,.54,.51,a)
    const lift=lobby||j===8?4.41:0
    b(ivory,q[0],7.39+lift/2,q[1],.41,14.79-lift,.61,a)
   }
   if(j===0||j===n-1){
    const {x,z,a,width:L}=j===0?edgeOf(A,C):edgeOf(D,B)
    const lo=j===0?4.33:0
    b(ivory,x,7.44+lo/2,z,L,14.86-lo,1,a,'grid')
    const d=a
    v.wall('f0',0xf7f3eb,x+sin(d)*.54,lo+.36,z+cos(d)*.54,L,13.77-lo,d,.72,.75)
    for(let m=-3;m<=3;m++){
     const X=x+cos(a)*3.92*m+sin(a)*.684,Z=z-sin(a)*3.92*m+cos(a)*.684
     b(0xece4d6,X,7.498+lo/2,Z,.296,14.76-lo,.416,a,'grid',0)
    }
    for(let y of [4.84,9.68,14.51])b(0xdbd3c5,x+sin(a)*.673,y,z+cos(a)*.673,L,.428,.531,a,'plain',0)
    w.rect(x,z,L,1.64,15,a).bottom=lo
   }
 }
 for(let i of [1.4,4.1,8.2,10.6]){
  const [X,Z]=arc(i,21.76)
  p(0x7b7f81,X,.01,Z,.084,4.1,.069,1,9);w.rect(X,Z,.22,.22,4.5)
  for(let n=0;n<5;n++){
   const u=X+(n?.578:0)*cos(n*PI/2),q=Z+(n?.578:0)*sin(n*PI/2),y=n?3.567:4.188
   b(0x818284,(u+X)*.5,3.21,(q+Z)*.5,.625,.049,.049,-n*PI/2)
   p(0x6d7274,u,3.19,q,.036,y-3.165,.048,1)
   for(let m=0;m<6;m++)p(0xf7f5e4,u,y-.244*cos(m*PI/6),q,.244*sin(m*PI/6),.244*(cos(m*PI/6)-cos((m+1)*PI/6)),.244*sin((m+1)*PI/6),1,9)
  }
 }
 athletics(v)
 // B161, B169. Recessed, glazed podium with a red reveal and a taller eastern wing.
 wing({x:182,z:248,w:126,d:29,n:2,h:5.45,style:3,span:5.7,trim:ivory,pillar:1,pent:false,rim:1.1})
 wing({x:227,z:252,w:38,d:34,n:8,h:3.84,style:2,span:6,trim:ivory,pillar:1,rim:1.3})
 for(const t of [-1,1]){
  const z=248+t*14.9
  b(ivory,160,10.42,z,92,3.87,1.3,0,'grid')
  b(0xa55236,160,7.8,z+t*.63,73,.99,1.21,0,'brick')
  for(const k of [-1,1]){
   b(0xa34c32,160+k*36.06,3.67,z+t*.62,.94,7.62,1.2,0,'brick')
   for(let i=0;i<3;i++)b(ivory,160+k*(38.57+i*3.34),4.5,z,1.15,9,1.55,0,'grid')
  }
  v.decal('产教融合创新中心',160,10.38,z+t*.676,23.84,2.83,t>0?0:PI,'#133975','','sans-serif')
  b(0x9e4b30,239,14.4,252+t*17.33,9.83,28.83,.91,0,'brick')
  for(let k=0;k<3;k++)b(0x334957,236+k*2.71,14.2,252+t*17.83,1.45,23,.11)
  w.rect(160,z,92,2.3,12)
 }
 // 21, 22, 53. Stepped seating facing the pitch. Keep a clear aisle at each section.
 w.terrace=(x,z)=>Math.abs(z+131)<66&&x<=-184&&x>=-200?Math.min(32,Math.ceil((-184-x)/.433))*.17:0
 for(let j=0;j<32;j++){
  const x=-184-(j+.5)*.433,h=(j+1)*.17
  b(ivory,x,h*.5,-131,.434,h,132)
  if(j%2)for(let i=-4;i<=4;i++){
   const col=Math.abs(i)<2?(j%7===0?0xe2a79b:0xbd3b39):Math.abs(i)>3?0x327aab:0x359ca3
   b(col,x,h+.072,-131+i*14.6,.377,.144,12.83)
   b(col,x-.159,h+.231,-131+i*14.6,.083,.268,12.83)
   w.rect(x-.159,-131+i*14.6,.084,12.83,h+.374)
  }
 }
 b(0xb5afa1,-198.928,2.72,-131,2.151,5.44,132,0,'grid')
 for(const z of [-197,-65]){
  w.rect(-192,z,16.22,.31,6.7)
  for(let j=0;j<17;j++){
   const x=-184-j,h=w.terrace(x,-131)
   b(0xf8f2dc,x,h+.55,z,.072,1.1,.071)
   b(0xf3ecdb,x,h+1.08,z,1.04,.075,.056)
  }
 }
 w.rect(-200,-131,.48,132.3,7)
 b(0xd4c6b0,-200,2.81,-131,.46,5.67,132.4,0,'grid')
 for(let i=0;i<=660;i++)b(0x33443e,-200,6.283,-197+i*.2,.059,1.349,.052)
 for(const y of [5.74,6.94])b(0x323c3a,-200,y,-131,.083,.085,132.21)
 for(let i=0;i<9;i++){
  const x=-201+2.35*i,y=12.67-.032*(i-4)**2
  b(0xe4e4df,x,y,-131,2.36,.23,49.31)
  for(let j=-3;j<=3;j++)b(0xffffff,x,y-.36,-131+8*j,2.374,.54,.246)
 }
 for(let j=-3;j<=3;j++){
  p(0xf6f3ea,-199,0,-131+j*8,.33,12.57,.21,0)
  w.rect(-199,-131+j*8,.64,.64,12.57)
 }
}
