import {offices,officeMaterials} from './office'
import {facilities} from './facilities'
import {links} from './paths'
import {teaching} from './academy'
import {materials,homeNumbers} from './campusKit'
import {shopsOnArc} from './street'
import {forecourt} from './forecourt'
import {districts} from './districts'
import {residences,block,perimeter} from './survey'
import * as T from 'three'
import {canvas} from './render'
import {PI,sin,cos,tau,random,abs,max,min,mix,floor} from './space.js'
import {library} from './library.js'
const ink=0x30383f,stone=0xe1dcd0,edge=0xbbbab4,white=0xf4f2e9,blue=0x344f62,sill=0xa89e90
// A facade grammar, in metres. Each mass defines its own section, eave projection,
// column rhythm and corner returns. The curtain grids follow the local basis.
export function construct(v){
 const rnd=random(418),w=v.world
 // Fit one orthogonal grid, anchored at building 3. Keep the surveyed midpoint
 // of 1 and 2 and allow the twin recessed entrances to clear both side walls.
 const blocks=[33,34,35,36,37].map(block),center=blocks[2]
 const a=blocks.map(q=>q.a).sort((a,b)=>a-b)[2]
 const mid=(blocks[3].z+blocks[4].z)/2,spacing=Math.max(47.6*cos(a),blocks[4].z-blocks[3].z)
 const spans=blocks.map((q,i)=>{
   const z=i<3?q.z:mid+(i-3.5)*spacing
   return [center.x+(z-center.z)*Math.tan(a),z,6,[1,1,0,1,0][i],i,95,q.d,a]
 })
 w.originalClassrooms=blocks
 // Exclude foliage by full crown at both detail levels, including trees planted before the interiors.
 w.clearance=(x,z,h)=>{
  const r=.505*h+.31
  if(z>233-r&&z<254+r&&Math.abs(Math.abs(x)-47)<21.7+r)return true
  if(x< -202||x> -58||z< -31||z>221)return false
  for(const [X,Z,n,style,i,W,D,a] of spans){
   const dx=x-X,dz=z-Z,u=dx*cos(a)-dz*sin(a),t=dx*sin(a)+dz*cos(a)
   if(Math.abs(t)<11.83+r&&u> -49.4-r&&u<51.8+r)return true
  }
  if(w.links)for(const l of w.links){
   const [u,t]=l.local(x,z)
   if(Math.abs(t)<l.L/2+r+.68&&u> -l.W/2-r-.54&&u<l.W/2+r+(l.first?.54:10.62))return true
  }
  return false
 }
 materials(v);officeMaterials(v)
 const box=v.box.bind(v),wall=v.wall.bind(v),post=v.pole.bind(v),tag=v.decal.bind(v)
 const solid=(x,z,width,depth,h,a=0)=>w.rect(x,z,width,depth,h,a,'building')
 function wing({x,z,b=0,w:width,d,n,h=3.65,a=0,style=0,span=6,trim=stone,rim=1.18,lip=.45,pillar=0,balcony=false,pent=true,cap=.9,base=.64,block=true}){
  const H=n*h+base,y=b+H,rooftint=style===1?0xa79a8e:0xc7c5bf
  if(block)solid(x,z,width,d,y,a)
  else if(b>0)w.rect(x,z,width,d,y,a,'overhead').bottom=b
  const local=(xx,zz)=>[x+xx*cos(a)+zz*sin(a),z-xx*sin(a)+zz*cos(a)]
  const slab=(color,xx,yy,zz,ww,hh,dd,t='plain',detail=0)=>{
    const [px,pz]=local(xx,zz);box(color,px,yy,pz,ww,hh,dd,a,t,detail)
  }
  slab(0x948b7e,0,b+base*.5,0,width+.14,base,d+.14,'concrete')
  slab(ink,0,b+base+.28,0,width,.56,d)
  if(b>0)slab(0x92877c,0,b+.07,0,width+.15,.14,d+.15)
  for(let q=0;q<4;q++){
   const u=a+q*PI/2,len=q%2?d:width,r=q%2?width/2:d/2
   const px=x+sin(u)*r,pz=z+cos(u)*r
   const bays=max(1,Math.round(len/span))
   const pick=q%2&&[2,4].includes(style)?0:style
   wall('f'+pick,0xffffff,px,b+base,pz,len,h*n,u,bays/8,n/4,0,Math.floor(rnd()*7)/8,0,.69)
   if(q%2===0){
    const add=(col,lateral,yy,out,wide,tall,deep,mt='plain',detail=1)=>box(col,px+cos(u)*lateral+sin(u)*out,yy,pz-sin(u)*lateral+cos(u)*out,wide,tall,deep,u,mt,detail)
    if(!b&&pick!==3){
     const num=pick===2?1:2
     for(let j=0;j<bays;j++){
      for(let k=0;k<num;k++){
       const span=len/bays,center=span*(j+(k+.5)/num)-len/2
       const opening=span*(pick===1?.52:pick===2?1:pick===4?.431:.389)
       if(pick===1&&k)continue
       const u=pick===1?center+.25*span:center
       const y0=base+h*.268
       add(0xb5a894,u,y0,.115,opening+.22,.118,.343,'plain',2)
       if(pick!==2)for(let d of [-1,1])add(trim,u+d*opening*.5,y0+.26*h,.04,.065,.55*h,.159,'plain',2)
      }
     }
     add(0x776f61,0,base+.057,.131,len+.21,.137,.36,'plain',1)
    }
    for(let j=1;j<=n;j++){
     const top=b+base+h*j
     if(pick!==1&&pick!==6)add(trim,0,top-.08,.065,len+.1,.14,.21)
     if(balcony&&j>1){
      const side=(j%3-1)*.02
      for(let k=1;k<bays;k+=3){
       const lateral=(k+.5)*len/bays-len/2+side,ww=span*1.3
       add(edge,lateral,top-h,.4,ww,.17,1.12)
       add(0x494846,lateral,top-h+.65,.94,ww,.69,.11)
       add(sill,lateral,top-h+1.04,.94,ww,.08,.13)
      }
     }
    }
    if(pillar)for(let j=0;j<=bays;j+=pillar){
     let off=(j/bays-.5)*len
     add(trim,off,b+base+h*n/2,.075,.35,h*n,.39,'grid',0)
    }
   }
  }
  for(const s of [-1,1])for(const u of [-1,1])slab(trim,s*width*.5,b+H/2,u*d*.5,.34,H,.34,'grid')
  slab(ink,0,y+.034,0,width+lip,.16,d+lip)
  slab(rooftint,0,y+.22,0,width+rim,.32,d+rim)
  slab(trim,0,y+.38,0,width+rim+.18,.13,d+rim+.18)
  if(cap)slab(0xa29c8f,0,y+.4+cap/2,0,width-.65,cap,d-.56,'concrete')
  if(pent){
   const nx=max(1,Math.floor(width/31))
   for(let i=0;i<nx;i++){
    const dx=width*((i+.53)/nx-.5),dz=d*(rnd()-.5)*.54
    slab(trim,dx,y+1.24,dz,min(width-2,5.5+rnd()*3.2),1.77,min(5,d*.59),'grid')
    slab(ink,dx,y+2.17,dz,min(width-1,8.8),.22,min(5.4,d*.7))
    slab(0x686760,dx+2,y+2.83,dz,1.57,1.2,1.5,'plain',1)
   }
  }
  v.occlude(x,z,width+13,d+14,a)
  return y
 }
 function door(x,z,len,top=4.6,a=0){
  const at=(col,u,y,dep,sw,h,d)=>box(col,x+u*cos(a)+dep*sin(a),y,z-u*sin(a)+dep*cos(a),sw,h,d,a)
  at(0x253339,0,top/2,.13,len,top,.22)
  wall('f3',0xe2e8ef,x+.255*sin(a),.08,z+.255*cos(a),len,top-.09,a,Math.round(len/4)/8,.25)
  const panes=2*Math.round(len/2.59)
  for(let i=0;i<=panes;i++)at(0x9f9987,len*(i/panes-.5),top/2,.29,.075,top,.106)
  at(0xdbd1bb,0,2.76,.316,len,.105,.13)
  for(let s of [-1,1]){
   at(0xdbcdb1,s*.159,1.46,.399,.04,.76,.051)
   for(let y of [1.12,1.81])at(0x867661,s*.159,y,.34,.071,.045,.142)
  }
  at(0x443f3b,0,top-.45,.357,len+.32,.64,.16)
  at(0xe4c292,0,top-.733,.447,len,.034,.049)
  for(let i=0;i<2;i++)at(0xb8a689,0,1.5+i*.21,.321,len,.045,.05)
  at(0xc4c2bd,0,top+.1,1.8,len+3,.4,4.8);at(ink,0,top-.13,1.79,len+2.95,.12,4.72)
  for(let i=-1;i<=1;i+=2){
   const u=i*(len/2+.68)
   at(0xbeb8aa,u,top/2,3.6,.46,top,.46)
   w.rect(x+u*cos(a)+3.6*sin(a),z-u*sin(a)+3.6*cos(a),.47,.47,top,a)
  }
  for(let i=-1;i<=1;i++)at(0xf5e8c9,len*i*.37,top-.209,2,.085,.069,3.1)
  for(let j=0;j<4;j++)at(0xb3aaa0,0,.07*(4-j),.55+j*.64,len+2+j*.55,.14*(4-j),1.05)
  w.rect(x+1.42*sin(a),z+1.42*cos(a),len+2,2.9,.68,a)
 }
 // South entrance: the office wings rise behind the shallow gate parapet.
 // Leave two navigable passages and a clear opening beneath the bridge.
 for(let k of [-1,1]){
  wing({x:k*47,z:242,b:4.49,base:0,block:false,w:43,d:15,n:3,h:3.85,span:5.5,style:0,trim:0xf1e9dc,pillar:2,pent:false,rim:3.8})
  wing({x:k*77,z:248,w:22,d:14.8,n:4,h:3.87,span:5.5,a:-k*.39,style:4,rim:4.1,pent:false})
  wing({x:k*88,z:256,w:13,d:19,n:4,h:3.89,span:5.6,a:-k*.57,style:0,pent:false})
  // Thin roof overhang above the recessed dark clerestory.
  box(0x344958,k*47,16.89,242,43.2,1.16,15.14)
  box(0xddd3be,k*47,17.61,242,46.81,.38,19.12)
  for(let j=0;j<28;j++)box(ink,k*47-20.74+j*1.52,16.92,249.62,.074,1.11,.113,0,'plain',1)
  box(0xf0ece0,k*26,10.4,250,5.4,20.8,7,0,'grid')
  for(let s of [-1,1]){
   box(0x746f63,k*26+s*2.23,10.32,253.57,.089,20.66,.127)
   box(0xbfb2a0,k*26+s*2.41,10.38,253.6,.157,20.75,.169)
  }
  for(let f=1;f<6;f++)box(0x9b907f,k*26,f*3.45,250,5.51,.099,7.23)
  box(0x202f39,k*26,24.37,250,5.64,.19,7.31)
  wall('f3',0xe5edf2,k*26,21.31,253.507,5.39,2.96,0,.18,.25)
  box(ink,k*26,21.05,250,5.54,.58,7.1)
  box(0x395166,k*26,22.82,250,5.42,3,7)
  solid(k*26,250,5.6,7,24)
  for(let i=-2;i<=2;i++)box(ink,k*26+i*1.06,22.82,253.54,.104,3.11,.12)
  for(let i=0;i<6;i++)box(0x9e9283,k*26,1+i*3.68,253.54,5.41,.081,.1)
  box(0x425771,k*26,14.48,253.61,.98,10.79,.13)
  for(let j=0;j<4;j++)box(0xb0aa9e,k*26,1+j*.135,253.73,5.89,.09,.34)
  offices(v,k)
  tag(k===-1?'行政楼':'办公楼',43*k,6.22,249.74,5.8,1.17,0,'#77482e','','sans-serif')
 }
 box(0xe1d6c5,0,15.9,249.8,48.6,4.92,5.05,0,'grid')
 box(0xc7c6c0,0,13.31,249.8,48.51,.32,5.93)
 box(0xa8a397,0,18.48,249.8,49,.26,7.52)
 for(let s of [-1,1]){
  for(let j=-5;j<=5;j++)for(let d of [-1,1]){
   const px=j*4.19+d*.754
   box(0xb5ab9a,px,15.97,249.8+s*2.561,1.29,1.78,.18)
   wall('f3',0xc7d0d3,px,15.18,249.8+s*2.669,1.09,1.52,s===1?0:PI,.061,.25)
   box(edge,px,15.11,249.8+s*2.62,1.44,.128,.41)
  }
  box(0x695c4d,0,17.97,249.8+s*2.63,48.3,.12,.39)
  box(0xf1e4d4,0,13.95,249.8+s*2.65,48.3,.23,.44)
 }
 // Granite sign, planted bed, paired guardhouses, retractable steel gates.
 box(0xb3a696,0,.24,300,29,.46,1.66,0,'grid')
 box(0xeae2d6,0,1.35,300,28,2.22,1.15,0,'grid')
 box(0xb7b0a4,0,2.51,300,28.19,.14,1.24)
 solid(0,300,28.2,1.66,2.6)
 tag('河南经贸职业学院',0,1.48,300.607,24.6,1.92,0,'#d59838')
 box(0x999184,0,.166,301.77,28,.31,1.32)
 for(let k=-26;k<=26;k++)v.tree(k*.53,301.72,.93+rnd()*.35,3,0xe8ea9a,false)
 w.rect(0,301.73,28,1.38,.8)
 for(const s of [-1,1]){
  let x=s*26.6
  box(0xd4c5b6,x,.61,298,5.1,1.2,7.8,0,'grid')
  box(0x304651,x,1.93,298,4.96,1.6,7.6)
  wall('f3',0xffffff,x,1.19,301.806,4.96,1.52,0,.15,.25)
  for(const k of [-1,1]){
   wall('f3',0xd7dee6,x+k*2.49,1.19,298,7.62,1.52,k*PI/2,.24,.25)
   for(let j=-3;j<=3;j++)box(ink,x+k*2.525,1.96,298+j*1.22,.103,1.56,.086)
   box(0xa9aaaa,x+k*2.526,2.33,298,.11,.048,7.63)
   box(0xd1c6b4,x+k*2.64,1.52,301.72,.34,3.05,.34,0,'grid')
  }
  box(0xd3c7b2,x,1.13,298,5.31,.173,8.04)
  box(0x665f54,x,.14,298,5.21,.27,7.97)
  for(let i=-2;i<=2;i++)box(0xe0dbc9,x+i*1.13,3.01,298,.068,.08,10.45,0,'plain',1)
  for(let j=-2;j<=2;j++)box(ink,x+j*1.19,1.97,301.87,.1,1.57,.12)
  box(0x706e65,x,2.87,298,5.5,.45,8.1)
  box(0xd8d4c7,x,3.35,298,7.5,.52,10.9)
  box(0x6d6561,x,3.07,298,7.3,.13,10.6)
  solid(x,298,5.2,7.86,3.56)
  tag('访客登记',x,1.81,301.991,3.03,.54,0,'#f5f7f7','#224c73','sans-serif',true)
  for(let i=0;i<4;i++){
   const zz=303+i*1.973
   box(0xf4e9cf,s*22.13,.538,zz,.086,1.083,.083)
   box(0xf3af32,s*22.13,.939,zz,.094,.116,.098)
   if(i<3){
    for(const y of [.252,1.04])box(0xf8f7ef,s*22.13,y,zz+.982,.064,.064,1.975)
    for(let k=1;k<11;k++)box(0xe3e0d4,s*22.13,.62,zz+.179*k,.043,.781,.042)
   }
  }
  w.rect(s*22.13,305.956,.118,6.02,1.08)
  for(let j=0;j<10;j++){
   const xx=x-s*(2.9+j*.183)
   for(const k of [-1,1]){
    box(0xb2b3b3,xx,.87,299+k*.326,.054,1.39,.067,0,'plain',1)
    if(j%2===0)box(0x242625,xx,.139,299+k*.33,.148,.218,.12,0,'plain',1)
    if(j<9)v.face('plain',0x77756c,[xx-(s>0?.17:0),.34,299.37],[.058,0,0],[.14*s*k,.99,0],1,1,1)
   }
   box(0xdbd4c1,xx,1.58,299,.105,.09,.803,0,'plain',1)
  }
  box(0x8c9293,x-s*4.73,.816,299,.287,1.45,.75)
  box(0x253033,x-s*4.73,1.117,299.38,.247,.54,.065)
  for(let j=0;j<5;j++)box(0xe9a658,x-s*4.73,.934+j*.09,299.418,.17,.027,.031,0,'glow',1)
  w.rect(x-s*3.66,299,2,.93,1.62)
  for(let j=0;j<4;j++){
   let xx=s*(14.68+j*.58)
   w.rect(xx,296,.23,.23,1)
   post(ink,xx,0,296,.115,1,.111)
   post(0xefb346,xx,.76,296,.122,.093)
  }
  for(let k=0;k<(s>0?23:25);k++){
   const xx=s*(31.3+k*6.6)
   box(0xb7aba0,xx,.41,299,6.65,.8,.58,0,'grid')
   box(0xb0a292,xx,1.45,299,.55,2.9,.69,0,'grid')
   box(ink,xx+3.28*s,2.41,299,6.57,.087,.099)
   for(let j=1;j<19;j++)box(0x444548,xx+s*j*.35,1.61,299,.036,1.92,.058,0,'plain',1)
  }
  w.rect(s>0?103.9:-110.5,299,s>0?151.8:165,.69,2.6)
 }
 box(edge,0,.25,267,9,.5,4.3);box(0xdedacb,0,.6,267,7,.35,3.4)
 w.rect(0,267,8.9,4.3,1)
 post(edge,0,0,267,.13,21,.064,0,10)
 if(v.table){
  const flag=canvas(600,400,c=>{
   c.fillStyle='#de2910';c.fillRect(0,0,600,400);c.fillStyle='#ffde00'
   for(let [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    c.beginPath()
    const t=r===3?-PI/2:Math.atan2(5-y,5-x)
    for(let i=0;i<10;i++){
     const a=t+i*PI/5,l=i%2?r*.382:r
     c.lineTo(20*(x+l*cos(a)),20*(y+l*sin(a)))
    }
    c.closePath();c.fill()
   }
  })
  const geo=new T.PlaneGeometry(3.5,2.34,22,5),cloth=new T.Mesh(geo,new T.MeshLambertMaterial({map:flag,side:T.DoubleSide}))
  cloth.position.set(1.75,19.38,267);v.scene.add(cloth)
  const attr=geo.attributes.position
  v.dynamic.push(t=>{for(let i=0;i<attr.count;i++){let x=attr.getX(i)+1.75;attr.setZ(i,.14*x*sin(3*x-4*t+attr.getY(i)*.45))}attr.needsUpdate=true;geo.computeVertexNormals()})
 }
 library(v)
 forecourt(v)
 for(const k of [-1,1]){
  const x=3+34.55*k
  wing({x,z:52,w:14.24,d:80.1,n:9,h:3.94,span:5.7,style:0,trim:stone,pillar:1,rim:1.43,pent:false})
  wing({x:3+41.4*k,z:53,w:4,d:38,n:8,style:3,h:4.16,pent:false,span:7.2,rim:1.2})
  for(const t of [-1,1]){
   box(stone,x,18.19,52+t*40.25,14.52,36.34,.76,0,'grid')
   for(let lvl=0;lvl<9;lvl++){
    for(let q of [-1,1]){
     const u=x-k*1.1+q*1.27,y=2.32+lvl*3.92,z=52+t*40.67
     wall('f3',0xd7dee1,u,y-1.36,z,1.57,2.72,t>0?0:PI,.06,.25)
     box(0xe5e0d2,u,y-1.36,z,1.78,.13,.39,0,'plain',1)
    }
    box(0xb5a99d,x,.44+lvl*3.92,52+t*40.67,14.58,.1,.13)
   }
   box(stone,x,37.61,52+31*t,10.7,3.89,11.93,0,'grid')
  }
 }
 // Academic quadrangles: terracotta volumes, glazed stairwells and raised open bridges.
 teaching(v,spans)
 links(v)
 // The student residences curve in several offset segments. Different window
 // bays, balcony stacks, entrance placement and service cores for each block.
 residences(v,door)
 homeNumbers(v,w.houses)
 shopsOnArc(v)
 perimeter(v)
 // Northern residential bars and the service annexes behind them.
 for(const [j,id] of [21,19,22,20].entries()){
   const {x,z,w:W,d,a}=block(id)
   const n=[15,13,6,5][j]
   wing({x,z,w:W,d,n,h:3.21,style:j<2?5:6,a,span:5.68,balcony:j<2,trim:stone,pillar:2})
   for(const side of [-1,1]){
    const u=side*W*.33
    wing({x:x+u*cos(a)-sin(a)*d*.5,z:z-u*sin(a)-cos(a)*d*.5,w:6,d:4,n,h:3.31,a,style:3,pent:false,span:4})
   }
   door(x+sin(a)*d/2,z+cos(a)*d/2,6.1,3.9,a)
   if(j<2)wing({x:x-6,z:-196,w:W*.71,d:14,n:4+j,style:0,span:5.4,trim:edge})
 }
 districts(v,wing)
 facilities(v)
 // Off-campus city silhouette. Realistic scale without mapping individual properties.
 for(let i=0;i<60;i++){
   const a=i*tau/60,x=sin(a)*(438+120*rnd()),z=cos(a)*(463+165*rnd())
   if(z>361&&abs(x)<126)continue
   const n=floor(11+rnd()*19),h=n*3.3,d=18+rnd()*15,ww=26+rnd()*31,c=i%3?0x97989a:0xb1aba6
   box(c,x,h*.5,z,ww,h,d)
   for(const s of [-1,1])wall('f5',c,x,.2,z+s*(.1+d*.5),ww,h,s===1?0:PI,ww/46,n/4)
   box(0x8a9094,x,h+2,z,ww*.76,4,d*.74)
 }
}

