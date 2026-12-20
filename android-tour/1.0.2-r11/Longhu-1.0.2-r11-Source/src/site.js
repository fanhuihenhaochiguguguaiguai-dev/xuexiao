import {channel} from './riverside'
// B271 / B349 register the big spaces. Coordinates in metres, +Z south.
// Each knot is [z, left bank, right bank]. The central walk opens into the forecourt.
import {abs,min,max,sin,cos,PI,tau,clamp,mix,random} from './space'
import {edgeOf} from './survey'
export const basins=[
 [[144,-50.6,-42.32],[148,-52,-42.03],[158,-52,-41],[168,-52,-34],[181,-51,-24],[191,-50,-15],[199,-49,-11],[208,-46,-11],[213,-39,-14],[214,-30,-22]],
 [[117,64,65],[121,60,70],[126,57.3,79],[127,57,81],[136,54,91.5],[147,51,95],[159,46,94],[170,39,91],[178,30,86],[185,21,81],[193,15,75],[200,13,68],[207,14,61],[212,19,52],[214,29,37]],
 [[-101,-29,-26],[-98,-35,-19],[-93,-37,-13],[-89,-38,-9],[-86,-38,-8],[-83,-38,-12],[-80,-38,-17],[-78,-37,-19],[-76,-36,-19.7],[-74,-35,-19],[-72,-34,-17],[-69,-33,-14],[-65,-30,-11],[-61,-28,-12],[-54,-26,-16],[-50,-27,-18],[-46,-30,-19],[-42,-32,-20],[-40,-33,-21],[-36,-34,-22],[-32,-35,-22],[-26,-35,-19],[-22,-34,-18],[-18,-31,-23],[-17,-28,-27]]
]
export const courts=[]
for(let r=0;r<4;r++)for(let i=0;i<3;i++)courts.push([-61+i*19,-137.5-r*31])
export const stairHeight=3.24
export function libraryFloor(x,z){
 if(abs(x-3)>27.5||z<5.8||z>98.2)return 0
 if(z>=25&&z<=79)return stairHeight
 const t=19.2-max(z-79,25-z)
 if(abs(x-3)>22.1-t*.39)return 0
 return stairHeight*(clamp(t/4.65,0,1)*.39+clamp((t-6.75)/7.6,0,1)*.61)
}
export const isSport=(x,z)=>z< -48&&z> -231&&x> -204&&x< -80||x> -77&&x< -2&&z< -123&&z> -249
export function inWater(x,z){
 if(channel(x,z))return true
 for(const points of basins){
  if(z<points[0][0]||z>points[points.length-1][0])continue
  for(let k=1;k<points.length;k++){
   const [b,l,r]=points[k], [a,u,v]=points[k-1]
   if(z<=b){const t=(z-a)/(b-a);return x>=mix(u,l,t)&&x<=mix(v,r,t)}
  }
 }
 return false
}
export const onDeck=(x,z)=>x>=45.3&&x<61.6&&z>=146&&z<=149.4||x>=58&&x<=65.8&&z>=133.2&&z<=149.4||x>=53.2&&x<=61&&z>=132.4&&z<=136.6
export function waterfront(v){
 const b=v.box.bind(v),w=v.world,p=v.pole.bind(v),r=random(6021)
 function rail(A,B,wood=false){
  const {x,z,width:L,a}=edgeOf(A,B),low=wood?0x642e1a:0xab9c88,cap=wood?0xb35b32:0xd5c9b4
  b(low,x,.146,z,L+.14,.36,wood?.16:.47,a,'plain')
  b(cap,x,.37,z,L+.14,.10,wood?.19:.51,a)
  if(!wood)return
  const n=Math.ceil(L/1.93)
  for(let j=0;j<n;j++){
   let t=j/n
   p(low,mix(A[0],B[0],t),0,mix(A[1],B[1],t),.089,1.32,.089,0,6)
   for(let k=1;k<5;k++){
    const u=t+k/(n*5)
    p(low,mix(A[0],B[0],u),.37,mix(A[1],B[1],u),.028,.76,.028,1,5)
   }
  }
  b(0xa74d29,x,1.13,z,L+.11,.12,.15,a)
  w.rect(x,z,L+.1,.18,1.22,a)
 }
 for(const [i,points] of basins.entries()){
  for(let k=1;k<points.length;k++){
   const [z,l,h]=points[k-1],[z1,u,t]=points[k]
   for(const [a,c] of [[l,u],[h,t]]){
    if(i===1&&a===l&&[126,127,136,147].includes(z))continue
    if(i===2&&(z===-40||a===h&&z>=-83&&z< -69))continue
    rail([a,z],[c,z1])
   }
   for(let zz=z;zz<z1;zz+=.5){
    const d=(zz+.25-z)/(z1-z),x0=mix(l,u,d),x1=mix(h,t,d)
    v.ground('water',0xb6ccab,(x0+x1)*.5,zz+.25,x1-x0+.07,.512,.048)
    if(i===2&&zz>=-40&&zz< -36)continue
    let end=x1,init=x0
    if(i===1){
     if(zz>=132.5&&zz<136.5||zz>=146&&zz<149.5)init=65.76
     else if(zz>=136.5&&zz<146){
      w.rect((x0+58)/2,zz+.25,58-x0,.504,.47,0,'water');init=65.76
     }
    }
    w.rect((init+end)/2,zz+.25,end-init,.506,.47,0,'water')
   }
  }
  for(let [z,l,h] of [points[0],points[points.length-1]])if(i||z!==144)rail([l,z],[h,z])
 }
 // H065: narrow bridge at the bend, one terrain and collision opening.
 b(0xc2b6ab,-27,.048,-38,16.6,.122,4)
 for(const Z of [-39.91,-36.09]){
  b(0xe5dbcc,-27,.29,Z,15.9,.37,.22)
  w.rect(-27,Z,15.87,.23,.63)
 }
 // B066 + P08 return walk, open sided pavilion, timber balustrade and hip roof.
 for(const [x,z,W,D] of [[52.4,147.7,14.8,3.4],[61.9,141.28,7.8,16.24],[56.3,134.5,7.4,4.2]]){
  b(0x874729,x,.08,z,W,.16,D)
  for(let j=0;j<D;j+=.24)b(0xc07c53,x,.167,z-D/2+j,W,.014,.021,0,'plain',1)
 }
 for(const chain of [[[51,149.4],[65.8,149.4],[65.8,133.2],[60,133.2],[57,132.5]],[[51,146],[58,146],[58,136.6],[55,136.6]]]){
  for(let j=1;j<chain.length;j++)rail(chain[j-1],chain[j],true)
 }
 const x=61.8,z=141.7
 for(let i=0;i<6;i++){
  const pt=(k,t,h)=>[x+cos(k*PI/3)*t,h,z+sin(k*PI/3)*t]
  const [X,,Z]=pt(i,3,.13)
  p(0x6a301e,X,.11,Z,.174,3.3,.154,0,10);p(0xa78e72,X,0,Z,.251,.51,.23,0)
  w.rect(X,Z,.45,.45,3.7)
  for(let j=0;j<3;j++){
   const f=[4.2,3.42,2.1,.1],y=[3.64,3.58,4.02,5.42]
   const q=(s,k)=>pt(s,f[k],y[k])
   v.tri(0x553731,q(i,j),q(i+1,j),q(i,j+1))
   v.tri(0x603b31,q(i+1,j),q(i+1,j+1),q(i,j+1))
  }
  const a=(i+.5)*PI/3
  b(0x803d23,x+2.62*cos(a),3.31,z+2.62*sin(a),3.3,.34,.32,PI/2-a)
 }
 p(0x5b3b2c,x,5.31,z,.23,.58,.047,0)
 w.rect(x,z,7.7,7.1,5.6,0,'overhead').bottom=3.15
 // Avenues are open at the ends and along the observation platform.
 for(const [side,path] of basins.entries()){
  for(let j=1;j<path.length-1;j++){
   let [z,l,h]=path[j],X=side===1?l-2.32:h+2
   if(side===1&&z<159||side===2&&(j%2||z>=-86&&z< -64||z>=-44&&z< -32))continue
   if(!w.test(X,z,1.6)){
    v.tree(X,z,5.9+r()*2.1,side===2?1:0,0xe2f2b1)
    for(let t=0;t<5;t++)v.tree(X+r()-.45,z+1.2*t-2,1.2+r(),3,0xe1ec97,false)
   }
  }
 }
 // B049: crescent of trees between the paved court and the east water.
 for(const [i,path] of basins.entries()){
  if(i===2)continue
  for(let j=1;j<path.length;j++){
   const [z,a,b]=path[j-1],[Z,A,B]=path[j],start=i?a:b,end=i?A:B
   const N=Math.ceil(Math.hypot(Z-z,end-start)/1.22)
   for(let k=0;k<N;k++){
    const t=k/N,zz=mix(z,Z,t),x=mix(start,end,t)+(i?-1:1)*3.43
    if(i&&zz<152||!i&&zz<156||zz>197)continue
    v.ground('grass',0xe1e4a1,x,zz,4.61,1.8,.037)
    v.tree(x-.6+r(),zz,1.43+r()*.67,3,0xcddb7a,false)
    if(k===1&&!w.test(x,zz,1.2))v.tree(x,zz,7.12+r()*1.5,0,0xe0eca1)
   }
  }
 }
 for(let j=0;j<12;j++){
  const x=-29+13.9*cos(j*PI/6),z=-56+40*sin(j*PI/6)
  if(Math.abs(z+38)>3&&Math.hypot(x+11,z+76)>9&&!inWater(x,z)&&!w.test(x,z,2))v.tree(x,z,8+2*r(),j%2,0xcee192)
 }
 // Square centre insert visible on the axial approach.
 v.ground('plain',0xb0a998,0,198,9.4,5.9,.018)
 v.ground('plain',0x557b79,0,198,8.9,5.4,.021)
 for(let j=-4;j<=4;j++)v.ground('plain',0x90a4a0,j,198,.034,5.4,.024,0,1)
}
export function sport(v){
 const g=v.ground.bind(v),b=v.box.bind(v),p=v.pole.bind(v),w=v.world
 const white=0xe5dec8
 g('plain',0x568579,-42,-182,68.5,125,.031)
 for(const [x,z] of courts){
  g('plain',0x67948a,x,z,17.9,30.2,.034)
  for(const s of [-1,1]){
   const z1=z+s*14
   g('plain',0xcd6c63,x,z1-s*2.1,4.81,4.23,.038)
   g('plain',white,x,z1,14.52,.092,.04)
   g('plain',white,x+7.25*s,z,.086,28,.04)
   p(0x286356,x,0,z1,.099,3.3,.088,1,6)
   w.rect(x,z1,.24,.24,3.45)
   b(white,x,3.43,z1-s*.9,1.8,1.07,.105)
   b(0x316651,x,3.09,z1-s*.49,.12,.13,1.24,0,'plain',1)
   for(let j=0;j<9;j++){
    const a=j*tau/9
    b(0xc44425,x+.246*cos(a),3.053,z1-s*1.2+.246*sin(a),.186,.043,.045,PI/2-a,'plain',2)
   }
  }
  g('plain',white,x,z,14.6,.103,.04)
 }
 for(const x of [-78,-6]){
  for(let i=0;i<26;i++){
   const z=-238+i*4.44
   if(i===8||i===19)continue
   p(0x235d53,x,0,z,.073,3.76,.067,0)
   for(let h of [.29,3.71])b(0x396c5a,x,h,z+2.22,.067,.079,4.5,0,'plain',1)
   w.rect(x,z+2.22,.13,4.39,3.7)
  }
 }
}
