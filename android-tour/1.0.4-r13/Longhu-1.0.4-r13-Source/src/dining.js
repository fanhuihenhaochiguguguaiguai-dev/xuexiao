import {frame,prototype} from './campusKit'
import {sin,cos,abs,PI} from './space'
import {edgeOf} from './survey'
const grey=0x384247,ivory=0xf4eedb,orange=0xe47431,steel=0x939b97,black=0x2a3c42
const angle=i=>(i/12-1)*1.49
export const arc=(i,r)=>[9+r*cos(angle(i)),-19+r*sin(angle(i))]
export function inDining(x,z){
 const dx=x-9,dz=z+19,r=Math.hypot(dx,dz)
 if(r<32||r>60||dz>0||dx<0)return false
 const t=(Math.atan2(dz,dx)/1.49+1)*12
 return t>=0&&t<=12
}
export function dining(v){
 const w=v.world,b=v.box.bind(v),tables=[]
 const desk=prototype(v,p=>{
  const {box:f,pole}=frame(p,0,0)
  p.ground('shade',0xffffff,0,0,2.151,2.839,.051)
  f(0xe9c18c,0,.749,0,1.34,.064,.781,'oak13')
  f(0xb7aba1,0,.69,0,1.301,.058,.698)
  f(0xa7bfc1,.055,.788,0,.322,.005,.224)
  for(let m of [-1,1]){
   f(grey,m*.423,.404,0,.087,.628,.081)
   f(steel,m*.423,.082,0,.118,.085,1.67)
   for(let s of [-1,1]){
    pole(grey,m*.423,.122,s*.71,.047,.313)
    f(0xb4774f,m*.423,.437,s*.71,.828,.058,.376,'oak13')
    f(0xb6bab5,m*.423,.042,s*.741,.172,.053,.228)
   }
  }
 })
 const booth=prototype(v,p=>{
  const {box:f}=frame(p,0,0)
  f(orange,0,.471,0,3.819,.942,.827)
  for(let j=-4;j<=4;j++)f(0xf79342,j*.403,.479,.414,.028,.842,.023)
  f(steel,0,.981,0,3.865,.108,1.036)
  f(0xb6c9c4,0,1.676,-.297,3.848,1.343,.114)
  f(0x515a58,0,1.563,.249,3.785,.051,.421)
  for(const j of [-1,0,1]){
   f(steel,j*1.827,1.691,.348,.049,1.444,.063)
   f(0x606e71,j*1.123,1.122,.105,.722,.114,.428)
   f(0xead19f,j*1.123,1.187,.112,.616,.037,.361)
  }
  f(0xba4128,0,2.748,.072,3.852,.815,.875)
  for(let k=0;k<4;k++){
   const u=1.363-k*.91
   f(ivory,u,2.745,.526,.817,.638,.042)
   f(0xb54722,u,2.945,.55,.649,.057,.012)
   for(let i=0;i<3;i++)f(0x909288,u,2.806-i*.104,.55,.579,.025,.016)
  }
 })
 const upstairs=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(0xd6a872,0,.761,0,1.428,.069,.774,'oak13')
  b(0x363d43,0,.378,0,.181,.724,.189)
  b(0x3b494f,0,.048,0,.68,.087,.516)
  for(let k of [-1,1]){
   b(0x795139,0,.214,.744*k,1.391,.403,.425)
   b(0x895440,0,.709,.922*k,1.391,.535,.112)
   b(0xb3764f,0,.444,.696*k,1.389,.076,.408)
  }
 })
 const stalls=[]
 const canopy=prototype(v,q=>{
  const {box:f}=frame(q,0,0)
  f(0xf1eadb,0,.012,0,7.469,.044,27.92,'tiles13')
  f(0xf6f5ee,0,8.876,0,7.481,.231,27.963,'ceiling13')
  for(const group of q.parts.values()){
   for(let j=0;j<group.p.length;j+=3)group.p[j]=Math.sign(group.p[j])*(46-.089-1.004*group.p[j+2])*Math.tan(1.49/24)
  }
  for(let i=0;i<6;i++)for(let s of [-1,1]){
   const z=-11.8+i*4.502
   f(0xfff1d1,s*1.465,8.679,z,1.31,.088,.159,'glow')
   f(0xfefdfa,s*1.465,4.06,z,.596,.047,1.144,'glow')
   for(let d of [-1,1])f(steel,s*1.465+d*.111,4.028,z,.028,.014,1.126)
  }
 })
 const overhead=[]
 w.canteens=[];w.meals=tables
 for(const side of [0,8]){
  for(let j=side;j<side+4;j++){
   const [x,z]=arc(j+.5,46),a=-angle(j+.5)-PI/2
   overhead.push([x,z,a])
   const vol=w.rect(x,z,7.436,27.978,15.43,a,'overhead');vol.bottom=8.75
   if(j!==3&&j!==8){
    const f=frame(v,x,z,a)
    // Taper each radial bay instead of extending a rectangular slab through the stairwell.
    for(let k=0;k<14;k++){
     const len=(59-k*2)*2*Math.tan(1.49/24)+.26
     f.box(0xe5ddd0,0,4.422,k*2-13,len,.546,2.012,'ceiling13')
     f.box(0xe2d8c7,0,4.743,k*2-13,len,.114,2.01,'tiles13')
     f.hit(0,k*2-13,len,2.01,4.788,4.147)
    }
   }
   w.building.push({x,z,w:3.003,d:14,a})
   for(let rad of [32,60]){
    const {x,z,width,a}=edgeOf(arc(j,rad),arc(j+1,rad))
    w.rect(x,z,width+.159,.286,15,a)
    const glass=frame(v,x,z,a)
    glass.box(0xafa389,0,.382,0,width+.08,.742,.28)
    glass.box(ivory,0,3.987,0,width+.08,.387,.33)
    for(let k=-1;k<2;k++)glass.box(0x344e58,k*width/3,2.032,0,.049,3.968,.262)
    glass.box(0x3e5055,0,2.894,0,width,.056,.274)
   }
   for(const r of [38,53]){
    const [X,T]=arc(j+.5,r)
    b(0xf7f3eb,X,2.185,T,.733,4.342,.732,a,'grid',1)
    b(0xdcded9,X,3.78,T,1.104,.317,1.098,a,'plain',1)
    b(0x82796c,X,.218,T,.76,.421,.757,a,'plain',1)
    w.rect(X,T,.748,.748,8.882,a)
    b(0xfff2dc,X,6.828,T,.733,4.577,.732,a,'grid',1)
    b(0x8d6047,X,5.124,T,.771,.654,.771,a,'oak13',1)
   }
   const [X,T]=arc(j+.5,57.73)
   const yaw=-angle(j+.5)-PI/2
   for(let d of [-1,1]){
    const px=X+d*1.833*cos(yaw),pz=T-d*1.833*sin(yaw)
    stalls.push([px,pz,yaw])
    w.rect(px,pz,3.902,1.011,3.201,yaw)
   }
  }
  for(let i=0;i<6;i++){
   const k=side+.334+i*.585
   for(let r of [34.84,40.46,43.39,47.87,50.72,55.053]){
    if(!side&&i===0&&(r===43.39||r===47.87)||i===5&&side===0||i===0&&side===8||side===8&&i===1&&r===34.84)continue
    const [x,z]=arc(k,r),a=-angle(k)-PI/2
    tables.push([x,z,a])
    w.rect(x,z,1.422,1.853,.805,a)
   }
  }
  // Open both sides of the transverse passage, with service desk beside the glass return.
  const i=side?8:4,sign=side?1:-1,[x,z]=arc(i,46),a=-angle(i)
  const f=frame(v,x,z,a)
  for(const s of [-1,1]){
   f.box(0xbfb8ac,8.06*s,2.226,0,12.044,4.422,.237,'grid',0)
   f.hit(s*8.06,0,12.043,.275,4.541)
   f.box(black,2.057*s,1.543,0,.112,3.136,.305)
   f.box(0x65808c,1.99*s,1.47,sign*.751,.079,2.922,1.482)
   f.hit(s*1.992,sign*.744,.073,1.485,2.966)
   for(let k=0;k<4;k++){
    const u=(3.513+k*2.931)*s
    f.box(0x33474a,u,2.141,0,2.807,2.546,.251)
    f.wall('f3',0xc8d5ce,u,.937,-sign*.155,2.62,2.411,sign>0?PI:0,.159,.224)
   }
  }
  f.box(0x683f2b,0,3.719,0,4.231,1.418,.354)
  f.tag('味邦美食城',0,3.757,-sign*.188,3.728,.756,sign>0?PI:0,'#ffead7')
  f.box(0xefede3,5.388,.563,sign*1.477,2.692,1.071,.898)
  f.box(0x99593a,5.388,1.12,sign*1.477,2.787,.068,1.059)
  f.tag('服务台',5.388,.667,sign*1.939,1.806,.443,sign>0?0:PI,'#b3442c')
  f.hit(5.388,sign*1.477,2.754,1.011,1.186)
  f.box(0xe0ded5,0,6.926,0,28,4.25,.19,'grid')
  f.hit(0,0,28,.18,8.91,4.75)
  for(const k of [-1,1]){
   f.box(0x9b6944,k*6.1,6.77,sign*.14,8.71,2.452,.195,'oak13')
   for(let j=-4;j<=4;j++)f.box(0xddbc84,k*6.1+j*.92,6.78,sign*.251,.049,2.47,.057)
  }
  // Open flight beside the entrance. Position is fitted to the photographed bays, not surveyed.
  function strip(x,d,wid,end){
   if(end<=d)return
   const z=sign*(end+d)*.5
   f.box(0xf2ebe1,x,4.419,z,wid,.536,end-d,'ceiling13')
   f.box(0xe2d8c7,x,4.74,z,wid,.12,end-d,'tiles13')
   f.hit(x,z,wid,end-d,4.789,4.15)
  }
  for(let j=0;j<56;j++){
   const u=-13.75+j*.5,span=(46+u)*Math.tan(1.49/12)+.18
   if(u> -10.5&&u< -3){
    strip(u,0,.501,2.62)
    strip(u,4.06,.501,span)
   }else strip(u,0,.501,span)
  }
  for(let j=0;j<28;j++){
   const u=-3-7.5*(j+.5)/28,y=(1+j)*4.8/28
   f.box(0xd5c8b7,u,y*.5,sign*3.34,.269,y,1.44)
   f.box(0xb29877,u+.108,y+.009,sign*3.34,.047,.018,1.44)
   for(let k of [-1,1]){
    const z=sign*(3.34+k*.76)
    f.box(0x574539,u,y+.95,z,.29,.079,.08)
    if(j%2===0)f.box(0x5e6664,u,y+.461,z,.06,.994,.061)
   }
  }
  for(let k of [-1,1]){
   const t=sign*(3.34+k*.79)
   f.hit(-6.75,t,7.52,.076,5.88)
   f.box(0x788783,-6.75,5.322,t,7.52,.948,.044,'atriumGlass')
   f.box(0x563d32,-6.75,5.832,t,7.59,.064,.091)
   for(let u=-10.37;u< -2.97;u+=1.22)f.box(steel,u,5.32,t,.036,1.041,.061)
  }
  f.box(0x604c3b,-3.016,5.33,sign*3.34,.059,1.06,1.513)
  f.hit(-3.016,sign*3.34,.09,1.513,5.89,4.706)
  f.tag('二楼用餐区',-10.91,6.798,sign*3.34,2.114,.421,PI/2,'#fff8e2','#763825')
  w.canteens.push({pt:f.pt,local:f.local,sign})
 }
 w.diningHeight=(x,z,h)=>{
  if(x<8||x>70||z> -18||z< -81)return 0
  for(const c of w.canteens){
   const [u,t]=c.local(x,z)
   if(Math.abs(t*c.sign-3.34)<.785&&u< -3&&u> -10.5)return 4.8*(-3-u)/7.5
  }
  return h>4.42&&inDining(x,z)?4.8:0
 }
 v.dynamic.push(()=>{
  const pos=v.camera.position
  if(pos.y>10||pos.x< -8||pos.x>80||pos.z< -101||pos.z>1)return
  for(let [x,z,a] of overhead)canopy(x,.055,z,a)
  for(let [x,z,a] of tables)if((pos.x-x)**2+(pos.z-z)**2<37**2){
   if(pos.y<6.21)desk(x,.093,z,a)
   if(pos.y>3.19)upstairs(x,4.8,z,a)
  }
  for(let [x,z,a] of stalls)if((pos.x-x)**2+(pos.z-z)**2<42**2){
   if(pos.y<6.21)booth(x,.093,z,a)
   if(pos.y>3.19)booth(x,4.8,z,a)
  }
 })
 // VR 43 and B239. Glazed cylinder at the east return, brick cylinder at the head of the retail arcade.
 for(let k=0;k<22;k++){
  const a=k*2*PI/22,X=54.85+5.612*sin(a),Z=-18.854+5.612*cos(a)
  const f=frame(v,X,Z,a)
  f.wall('f3',0xb5c6cc,0,.193,0,1.643,15.27,0,.074,.776,0)
  for(let y of [.24,4.891,9.839,14.714,15.389])f.box(0xccc8ba,0,y,0,1.754,.246,.402,'plain',0)
  f.box(0x3c5969,.824,7.874,0,.067,15.436,.117,'plain',0)
  f.hit(0,0,1.694,.275,15.452)
 }
 for(let j=0;j<22;j++){
  const pt=i=>[54.85+5.741*sin(i*2*PI/22),15.522,-18.854+5.741*cos(i*2*PI/22)]
  v.tri(0xbebcb2,pt(j),pt(j+1),[54.85,15.719,-18.854])
 }
}


// Ground floor enclosure. Glazing, threshold and operable leaf use one opening.
export function vestibule(v){
 const w=v.world
 w.foodGates=[]
 const facade=(A,B,face,side=false)=>{
  const {x,z,a,width:L}=edgeOf(A,B),f=frame(v,x,z,a)
  const D=side?2.88:2.47,W=(L-D)/2
  w.foodGates.push({x,z,a,width:D,side:side?'侧':face>0?'正':'背',pt:f.pt})
  for(const s of [-1,1]){
   const u=s*(D+W)/2
   f.box(0x375666,u,2.17,0,W+.03,4.34,.216,'plain',0)
   f.box(0xcabda8,u,.321,0,W+.058,.642,.345,'grid',0)
   f.wall('f3',0xbecfce,u,.67,face*.12,W,3.42,face<0?PI:0,W/21,.23,0)
   f.hit(u,0,W+.035,.335,4.34)
   for(let j=0;j<=Math.ceil(W/1.26);j++)f.box(0x28404a,s*(D/2+j*W/Math.ceil(W/1.26)),2.157,0,.064,4.31,.32)
   f.box(ivory,s*(D/2+.083),2.212,0,.162,4.424,.427,'plain',0)
  }
  f.box(0x334b56,0,3.713,0,D,1.31,.232,'plain',0)
  f.hit(0,0,D,.24,4.36,3.05)
  f.box(0xd4cfbf,0,3.11,0,L,.133,.385,'plain',0)
  f.box(0x504b43,0,3.359,.57*face,D+.73,.14,1.53,'plain',0)
  f.box(0xffe6b5,0,3.278,.84*face,D,.039,.061,'glow')
  if(!side)f.tag('味邦美食城',0,3.88,.136*face,D-.12,.391,face<0?PI:0,'#ffecc1')
 }
 for(const [r,n] of [[32,3],[60,2]])for(let i=0;i<n;i++)facade(arc(4+4*i/n,r),arc(4+4*(i+1)/n,r),r===32?1:-1)
 facade(arc(0,60),arc(0,32),1,true)
 for(let j=4;j<8;j++){
  const [x,z]=arc(j+.5,46),f=frame(v,x,z,-angle(j+.5)-PI/2)
  for(let i=0;i<14;i++)f.box(0xebe6da,0,.014,i*2-13,(59-i*2)*2*Math.tan(1.49/24)+.27,.047,2.009,'tiles13')
 }
 const f=frame(v,...arc(6,49),-angle(6)-PI/2)
 f.hit(0,0,14,.5,4.4)
 f.box(0xa77551,0,2.22,0,14,4.44,.44,'oak13',0)
 for(const s of [-1,1]){
  f.box(0x34414a,0,.16,.22*s,14,.31,.081)
  for(let j=-2;j<=2;j++){
   f.box(0xd6c3a6,2.353*j,2.1,.245*s,2.17,2.77,.08)
   f.box(0x673729,2.353*j,2.1,.29*s,2.058,2.64,.04)
   f.tag('味邦美食城'[j+2],2.353*j*s,2.1,.32*s,1.35,1.35,s<0?PI:0,'#ffefc5')
  }
 }
}
