import {stadium} from './stadium'
import {monuments} from './monuments'
import {amenities} from './furniture'
import {libraryStream} from './riverside'
import {westSide} from './west'
import {waterfront,sport} from './site'
import * as T from 'three'
import {planting} from './planting'
import {sites,depots,sin,cos,abs,PI,tau,random,clamp,min,max,floor,mix} from './space.js'
import {C} from './render.js'
const ink=0x343a3f,curb=0xb4b3ac,white=0xe0dcc8,steel=0x505962,ochre=0xcb9545
export function grounds(v){
 const w=v.world,rnd=random(4855),g=v.ground.bind(v),b=v.box.bind(v),p=v.pole.bind(v),tree=v.tree.bind(v)
 const light=C(0xfffaf6).multiplyScalar(1.36),tile=C(0xfff5ed).multiplyScalar(1.48),ash=C(0xdde4f3).multiplyScalar(1.19)
 const lawn=C(0xc0fc84).multiplyScalar(1.29)
 // Separate land parcels keep the approach, courts and both banks independent.
 g('grass',lawn,12,5,1120,1090,-.035)
 function plaza(x,z,width,depth,col=tile,a=0){
   g('paver',col,x,z,width,depth,.003,a)
   w.markings.push({x,z,w:width,d:depth,a})
 }
 plaza(2,302,177,103);plaza(-2,229,151,87)
 plaza(14,150,133,142);plaza(4,0,121,41)
 for(let i=0;i<5;i++)plaza(-127,[1,47,96,147,197][i],117,41,i%2?light:tile)
 for(let i=0;i<7;i++)plaza(194,[-77,-31,12,54,98,141,186][i],142,38,C(i%2?0xffdfbc:0xf7dfcd).multiplyScalar(1.3))
 plaza(33,-61,69,106);plaza(179,245,128,75)
 plaza(-130,-26,119,24);plaza(-135,-135,111,177)
 plaza(173,-154,158,62);plaza(168,-231,178,65)
 // Campus roads and narrower sandstone walks. z increases toward the south gate.
 function route(x1,z1,x2,z2,width=10,mark=0,side=true,layer=0){
   const len=Math.hypot(x2-x1,z2-z1),a=Math.atan2(x2-x1,z2-z1),x=(x1+x2)*.5,z=(z1+z2)*.5
   const l=(u,t)=>[x+cos(a)*u+sin(a)*t,z-sin(a)*u+cos(a)*t]
   const paint=(u,t,W,L,y,col,name='plain',detail=0)=>{const pt=l(u,t);g(name,col,...pt,W,L,y,a,detail)}
   const y=.019+layer*.006
   if(side)paint(0,0,width+4.8,len,.009+layer*.002,light,'paver')
   paint(0,0,width,len,y,mark===-1?tile:ash,mark===-1?'paver':'road')
   w.roads.push({x,z,w:width,d:len,a})
   for(const s of [-1,1]){
    if(mark>=0){
     paint(s*(width/2-.12),0,.24,len,y+.0015,0x686865)
     if(side)paint(s*(width/2+.16),0,.37,len,.032+layer*.002,curb)
    }
    if(mark>=1)paint(s*(width/2-.61),0,.11,len-1,.039,white)
    if(mark>1)paint(s*.166,0,.128,len-.9,.042,0xe0a753)
   }
   if(mark===1)for(let i=3;i<len-3;i+=7.24)paint(0,i-len/2,.11,3.7,.041,0xdabb6c)
   if(mark!==-1)for(let k=11;k<len-6;k+=41+7*rnd()){
    const [xx,zz]=l(width*.29,k-len/2)
    g('plain',0x404440,xx,zz,.669,.669,.043,a,1)
    g('plain',0x646359,xx,zz,.52,.52,.045,a,1)
    for(let k=-2;k<=2;k++)g('plain',0x42433d,xx+k*.077,zz,.032,.39,.047,0,1)
   }
 }
 route(-290,321,341,321,19,2,true,1)
 for(let side of [-1,1]){
  for(let j=0;j<7;j++){
   g('plain',0xd4a544,side*18.86,294.25+j*1.76,9.25,.101,.046)
   g('plain',0xd4a544,side*18.86+3.91-1.3*j,299.5,.088,10.55,.046)
  }
 }
 route(-18.95,307,-18.95,226,9.7,0);route(18.95,307,18.95,226,9.7,0)
 route(-19,306,-19,312,10,0,false);route(19,306,19,312,10,0,false)
 route(-194,222,266,222,11.7,1,true,1)
 route(-193,222,-193,-39,10.1)
 route(-192,-42,-58,-42,9.5,0,true,1)
 westSide(v);libraryStream(v)
 route(-59,221,-59,-112,10.3)
 g('paver',0xe5d9c5,-58.31,69.6,12.69,140.5,.054)
 route(102,-251,275,-251,10,1,true,1)
 route(275,-251,269,-13,8.9);route(269,-13,264,222,8.6)
 route(76,-175,76,-113,11,1)
 route(10,-275,10,-113,11.2,2)
 route(9,-113,9,-9,12,-1,false)
 route(-82,-113,264,-113,10.8,0,true,1)
 route(-59,-7,75,-7,9,0,true,1)
 for(let z of [-54,-10,33,76,120,165,210])route(124,z,266,z,5.1,-1,false,1)
 for(let z of [33,120])route(77,z,125,z,7.7,0,false,1)
 for(let z of [24,73,124,173])route(z<100?-150:-189,z,-60,z,5.24,-1,false,1)
 route(-44,-107,-44,4,7,-1,false)
 route(-43,-38,-38,-38,5,-1,false)
 for(let [x,z,a,n] of [[-19,321,0,15],[19,321,0,15],[0,222,0,10],[-59,96,PI/2,9],[76,92,PI/2,9],[-60,-100,PI/2,8],[124,222,0,9]]){
  for(let j=-n/2;j<=n/2;j++){
   g('plain',0xe4e0d0,x+sin(a)*j*1.08,z+cos(a)*j*1.08,5.46,.5,.051,a)
  }
 }
 // Continuous paving between the banks. No vehicular crossing in front of the stairs.
 for(let z=105;z<196;z+=6.2)for(let x=-37.2;x<=49.8;x+=6.2){
   if(z>173&&Math.abs(x)>11)continue
   g('plain',0xb0a697,x,z,.038,6.21,.016,0,1)
   g('plain',0xb5a994,x,z+3.1,6.21,.044,.016,0,1)
 }
 waterfront(v)
 monuments(v)
 function grove(x,z,h=8,k=0,solid=true){
  const type=k===0?(rnd()<.07?2:rnd()<.32?1:0):k
  const tint=type===2?0xffdd9b:[0xf5ffda,0xe1efb1,0xd8eebd,0xffec9e,0xe1f9d6][floor(rnd()*5)]
  tree(x,z,h*(.85+rnd()*.29),type,tint,solid)
 }
 function hedge(x,z,width,depth,height=1.2){
  b(0x50563b,x,height*.32,z,width,.61*height,depth,0,'grass',1)
  const n=min(88,Math.ceil(max(width,depth)/(.69*height)))
  for(let j=0;j<n;j++){
   const f=(j+.5)/n-.5
   tree(x+(width>depth?width*f:0)+rnd()*.25-.12,z+(depth>=width?depth*f:0)+rnd()*.24-.12,height*(1.18+.33*rnd()),3,rnd()<.54?0xc5d78b:0xe3df82,false)
  }
 }
 function bed(x,z,width,depth,round=false){
   b(0x99958c,x,.135,z,width,.28,depth,0,'grid')
   g('grass',lawn,x,z,width-.43,depth-.43,.279)
   const side=width>depth?1:0
   const n=Math.max(1,Math.floor(max(width,depth)/6))
   for(let j=0;j<n;j++)grove(x+(side?width:0)*((j+.5)/n-.5),z+(side?0:depth)*((j+.5)/n-.5),round?6.1:8.37)
   w.rect(x,z,width,depth,.48,0,'bed')
   v.occlude(x,z,width+4,depth+4)
 }
 // South gate plantings are asymmetric, leaving room for shuttles to turn.
 for(let s of [-1,1]){
  bed(s*46,287,25,6);bed(s*39,264,17,4,true)
  bed(s*56,277,5.3,9)
  bed(s*53,304.8,34,3.27)
  hedge(s*46,289.4,25,1.12,.96);hedge(s*53,306.06,33,.84,1.2)
  hedge(s*10,283,1.26,19,.94)
  for(let j=0;j<3;j++)grove(s*9.6,275+j*8.3,5.1)
  for(let j=0;j<6;j++)grove(s*(70+j*6),297-rnd()*5,9+rnd()*3,1)
  for(let j=0;j<7;j++)grove(s*(97+j*7),zb(j),10+rnd()*3)
 }
 function zb(j){return 284+sin(j*3)*7}
 for(let j=0;j<42;j++){
  let x=-213+j*11.9
  if(abs(x)>28)grove(x,307+rnd()*1.1,7.1+2*rnd())
  grove(x,334+rnd()*2.4,8.8+rnd()*2)
 }
 // Trees at irregular intervals along the avenues. Skip drive crossings and square entries.
 const verge=(x,z,dx,dz,skip,h,type)=>{
  const len=Math.hypot(dx,dz)
  for(let t=2;t<len;t+=6.82+rnd()*3.31){
   const xx=x+dx*t/len+rnd()*.94-.47,zz=z+dz*t/len+rnd()*.88-.44
   if(!(xx> -56&&xx< -31&&zz>0&&zz<147)&&!(xx<67&&xx> -40&&zz> -106&&zz< -10)&&!skip(xx,zz)&&!w.test(xx,zz,1.85))grove(xx,zz,h+rnd()*2.4,type)
  }
 }
 for(const x of [-69,-50,256,272,-201]){
  verge(x,-247,0,468,(_,z)=>[-223,-203,-113,-42,-7,24,33,72,110,123,172,210,222].some(k=>abs(z-k)<6.1),x<0?8.8:7.9,x===85?2:0)
 }
 for(let z of [-121,-104,-17,4,232]){
  verge(-189,z,450,0,x=>[-192,-60,-43,-19,0,10,19,76,122,264].some(k=>abs(x-k)<9),7.3,z===-104?2:0)
 }
 for(let x of [-39,-48,-7,1])verge(x,-101,0,82,(x,z)=>abs(z+38)<6.3||abs(z+80)<5,10,x===-38?1:0)
 for(let x of [130,176,220,252])verge(x,-108,0,305,(x,z)=>[-54,-10,33,76,120,165].some(k=>abs(z-k)<4.4),8.4,0)
 for(const z of [20,67,115,166,212]){
  for(let j=0;j<6;j++){
   const x=-177+j*17+rnd()*3
   if(!w.test(x,z,1.1))grove(x,z,5.98+rnd()*3)
  }
 }
 for(const z of [39,82,128,171])for(let j=0;j<3;j++)hedge(148+47*j,z,16,1.1,.82+rnd()*.29)
 for(let i=0;i<510;i++){
  const a=i*.19,x=sin(a)*(.7+rnd()*.42)*370+17,z=cos(a)*(.81+rnd()*.41)*405
  if((x<-210||x>284||z<-263||z>345)&&abs(z-321)>12)grove(x,z,10+rnd()*6,0,false)
 }
 // Independent street-level footways cross under the new gallery roof.
 for(const z of [33,120])g('walk',light,108,z,62,9,.039)
 stadium(v);sport(v)
 for(let X of [-39,48])lamp(X,103)
 // Low-level furnishings follow the walks and corners, not a global scatter grid.
 function lamp(x,z,a=0,tall=false){
  const h=tall?8.75:5.38
  v.lights?.push([x,h,z])
  p(0x696d6a,x,.028,z,.154,.7,.14);p(0x868d8a,x,.71,z,.082,h-.71,.052)
  if(tall){
   for(let s of [-1,1]){
    b(steel,x+.71*s,h-.08,z,1.49,.075,.076)
    b(0xb9b7a6,x+1.44*s,h,z,.81,.129,.34)
    b(0xf7f0df,x+1.51*s,h-.079,z,.64,.046,.27,0,'glow',1)
   }
  }else{
   p(ink,x,h-.38,z,.16,.14,.256);p(0xffebc7,x,h-.245,z,.206,.36,.215)
   p(ink,x,h+.1,z,.326,.17,.054)
   if(a){
    for(const s of [-1,1]){
     v.wall('banner',0xffffff,x+.41,h-2.77,z+s*.032,.74,1.84,s>0?0:PI,1,1,1)
     b(steel,x+.41,h-1.85+s*.911,z,.93,.037,.077,0,'plain',1)
    }
   }
  }
  v.occlude(x,z,1.23,1.08)
 }
 for(let j=-9;j<=11;j++){
  if(abs(j)>1)lamp(j*23,311.8,0,true)
  if(abs(j)>1)lamp(j*21,215.4)
 }
 for(let z=-205;z<209;z+=23.55)for(let x of [-65.5,257]){
  if(!w.test(x,z,1.7)&&!(x===83&&z>94)&&!(x<0&&z< -111))lamp(x,z)
 }
 for(let s of [-1,1])for(let z of [260,274,292,301])lamp(s*(z===301?29.8:12.5),z,z!==301)
 // North and perimeter edges.
 for(let s of [-1,1]){b(stoneColor(),10+s*11.2,3,-271,2.51,6,4.57,0,'grid');w.rect(10+s*11.2,-271,2.6,4.6,6)}
 b(0x8b8985,10,5.57,-271,28,.63,4.37)
 v.decal('河南经贸职业学院',10,5.6,-268.68,12,.79,0,'#993123','#eee5d6')
 function stoneColor(){return 0xd2c7b5}
 planting(v)
 amenities(v)
 // Parking apron markings, windblown plane-tree leaves and verge shoots.
 for(let j=0;j<=15;j++)g('plain',white,113+j*3.25,276,.09,5.44,.033)
 g('plain',white,137.25,278.66,48.6,.084,.033)
 for(let j=0;j<3400;j++){
  const x=(rnd()<.53?-1:1)*(rnd()<.5?13+rnd()*3:20+rnd()*6),z=234+82*rnd()
  g('plain',[0xb89148,0x966e39,0xb18e51,0x998247][j%4],x,z,.027+.073*rnd(),.032+.043*rnd(),.057,rnd()*3,2)
 }
}

