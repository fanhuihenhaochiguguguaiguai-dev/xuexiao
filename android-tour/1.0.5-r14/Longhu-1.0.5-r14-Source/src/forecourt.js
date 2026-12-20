import {PI,sin,cos,abs} from './space'
import {libraryFloor} from './site'
import {edgeOf} from './survey'

// B146, B189, P21. Two flights with a genuine landing. Both axes remain open.
export function forecourt(v){
 const b=v.box.bind(v),w=v.world,p=v.pole.bind(v),stone=0xddd5c8
 b(0xa69e91,3,1.599,52,55,3.198,54,0,'grid')
 for(const s of [-1,1]){
  const front=s===1,edge=52+s*46.2
  const zs=t=>edge-s*t
  const steps=(start,end,n)=>{
   for(let j=0;j<n;j++){
    const d=(end-start)/n,t=start+(j+.5)*d,z=zs(t),h=libraryFloor(3,z)+.024
    const span=44.2-t*.78
    b(0xbab3a9,3,h*.5,z,span,h,d+.007,0,'grid')
    b(0xdfdacf,3,h,z,span+.01,.046,d+.018)
    b(0x867f74,3,h-.046,z+s*d*.5,span,.028,.043,0,'plain',1)
    for(const k of [-1,1]){
     const x=3+k*(span*.5+.04)
     b(0xccc5b9,x,(h+.46)/2,z,.55,h+.46,d+.02)
     b(0xe8ddce,x,h+.47,z,.64,.088,d+.06)
    }
   }
  }
  steps(0,4.65,8);steps(4.65,6.75,4);steps(6.75,14.35,13);steps(14.35,19.2,9)
  for(let k of [-1,1]){
   w.rect(3+18.45*k,zs(9.6),.55,20.7,3.83,.372*s*k)
   b(stone,3+k*21.49,1.62,zs(16.8),12.25,3.24,4.96,0,'grid')
   w.rect(3+k*21.49,zs(16.8),12.25,5,3.24)
   for(let j=0;j<3;j++){
    const x=3+k*(15.8+j*4.2)
    p(0xe7dccc,x,0,zs(16.1),.49,15.34,.44,0,12);w.rect(x,zs(16.1),.97,.97,15.4)
   }
   if(front){
    const x=3+23.26*k
    for(let j=0;j<18;j++){
     let a=j*PI/9
     b(stone,x+cos(a)*3.48,.38,94+sin(a)*3.48,1.26,.75,.38,PI/2-a)
    }
    w.rect(x,94,6.6,6.5,.72)
    for(let j=0;j<12;j++)v.tree(x+2.1*cos(j*.524),94+2.1*sin(j*.524),1.34,3,0xcdde80,false)
    v.tree(x,94,4.8,0,0xdce9aa,false)
   }
  }
  const point=x=>[3+x,52+s*(28+.0118*x*x)]
  for(let j=-7;j<7;j++){
   const {x,z,width:L,a:base}=edgeOf(point(j*4),point(j*4+4)),a=base+(front?0:PI)
   const slab=(col,u,y,out,W,H,D,lod=0,tex='plain')=>b(col,x+cos(a)*u+sin(a)*out,y,z-sin(a)*u+cos(a)*out,W,H,D,a,tex,lod)
   const plane=(y,h,t,du,dv)=>v.wall('f3',0xe2e5de,x+sin(a)*t,y,z+cos(a)*t,L,h,a,du,dv,0,(j+8)%8/8,0,.95)
   slab(0x314148,0,22,-1,L+.39,25.65,1.92)
   plane(10,23.73,.008,.123,1.5)
   if(j===-1||j===0)for(let k=0;k<6;k++){
    const Y=11.239+k*3.92
    slab(0x1f303c,0,Y+1.079,.133,L+.052,2.44,.244)
    v.wall('f3',0xa9b9cd,x+sin(a)*.272,Y,z+cos(a)*.272,L,2.23,a,.091,.214,0,.38,.018)
    for(let n=1;n<4;n++)slab(0x73828b,(n/4-.5)*L,Y+1.09,.304,.049,2.21,.055)
   }
   const middle=j>=-2&&j<2
   for(let i=0;i<6;i++){
    const y=10.02+i*3.92
    slab(stone,0,y,.22,L+.15,1.11,.59)
    slab(0xebe4d8,0,y+.57,.255,L+.2,.15,.73,1)
    slab(0x817367,0,y-.59,.24,L+.13,.07,.61,1)
    slab(0x979492,0,y+2.08,.06,L,.085,.22,1)
   }
   if(j!==0)slab(stone,-L/2,21.58,.25,middle&&j!==-2?.21:.77,24.3,.71,0,'grid')
   if(!middle)slab(stone,0,21.55,.1,.19,23.74,.29,1)
   slab(stone,0,33.46,.12,L+.27,1.02,.72)
   slab(0x263c49,0,36.07,-.39,L+.17,4.34,.79)
   plane(34.1,3.91,.024,.112,.25)
   if(front&&[-4,-2,1,3].includes(j)){
    const u=[-4,-2,1,3].indexOf(j)
    v.decal('河南经贸'[u],x+sin(a)*.63,35.89,z+cos(a)*.63,2.06,2.31,a,'#972f21')
   }
   slab(0x40505a,0,36.21,.06,.15,4.1,.18,1)
   slab(0x948679,0,38.28,.34,L+.46,.36,5.4)
   slab(0xdcd7ca,0,38.69,.37,L+.51,.52,5.59)
   slab(0xb6afa5,0,38.48,-4.4,L+.43,.39,8)
   w.rect(x,z,L+.08,1.8,39,a,'overhead').bottom=9.43
  }
  b(0x48545c,3,9.28,zs(17.32),29.7,.19,5.48)
  b(stone,3,9.51,zs(17.32),30,.36,5.61)
  for(let u=-1;u<=1;u++)v.decal('图书馆'[u+1],3+s*4.632*u,11.87,zs(16.67),2.158,2.332,front?0:PI,'#e4a636')
 }
 b(0xaaa7a4,3,38.66,52,56.3,.48,56.55)
 b(0xe2e4e4,3,39.12,52,14,.46,30)
 for(let i=-7;i<=7;i++)b(0x839eaa,3,39.42,52+i*1.96,13.9,.19,1.83)
 // P13 / P30 stone spheres with whitewashed trees along the two side streets.
 for(const x of [-51,51]){
  for(let j=0;j<21;j++){
   if(x<0&&j>=1&&j<19)continue
   const z=9+j*4.55
   if(j%4===0){
    b(0x8b847a,x,.08,z,1.76,.18,1.76)
    v.tree(x,z,9.4+.8*sin(j),0,0xe4e0aa)
   }else{
    for(let i=0;i<6;i++){
     const u=PI*i/6
     p(0xa7a397,x,.04+.31*(1-cos(u)),z,.31*sin(u),.31*(cos(u)-cos(u+PI/6)),.31*sin(u+PI/6),1,10)
    }
    w.rect(x,z,.52,.52,.66)
   }
  }
 }
}
