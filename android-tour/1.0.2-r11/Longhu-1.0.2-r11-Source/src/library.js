import {marble,readingHall} from './interior'
import {PI,sin,cos,random} from './space'
import {stairHeight} from './site'

// The atrium shares the exterior world and uses actual openings on both sides.
export function library(view){
 if(view.table){
  view.material('atriumGlass')
  Object.assign(view.table.atriumGlass.mat,{transparent:true,opacity:.38,depthWrite:false})
 }
 marble(view)
 const H=stairHeight
 const v={
  world:view.world,
  box:(c,x,y,...a)=>view.box(c,x,y+H,...a),
  wall:(m,c,x,y,...a)=>view.wall(m,c,x,y+H,...a),
  ground:(m,c,x,z,l,d,y,...a)=>view.ground(m,c,x,z,l,d,y+H,...a),
  decal:(t,x,y,...a)=>view.decal(t,x,y+H,...a),
  pole:(c,x,y,...a)=>view.pole(c,x,y+H,...a),
  tree:(x,z,h,t,c,s)=>view.tree(x,z,h,t,c,s,H),
  occlude:(x,z,l,d,a,y)=>view.occlude(x,z,l,d,a,y+H)
 }
 const rnd=random(12124),b=v.box.bind(v),g=v.ground.bind(v),tag=v.decal.bind(v),w=v.world
 const dark=0x392e29,ivory=0xeee8d9,metal=0x888779,glass=0x496169,wood=0x875536,cream=0xfef3d5
 const wall=(x,z,W,D,h=3.9,c=ivory,y=0,type='plain')=>{
  b(c,x,y+h/2,z,W,h,D,0,type)
  if(y===0)w.rect(x,z,W,D,h+H,0,'room')
 }
 // The slab is above the walkable volume and only obstructs elevated cameras.
 w.rect(3,52,57,53,39.57,0,'overhead').bottom=H+23.17
 // The skylight well is continuous. Retain the measured footprint and keep the
 // occupied upper galleries solid for free flight along the atrium.
 for(const side of [-1,1]){
  w.rect(3+19.68*side,52,16.21,53,39,0,'overhead').bottom=H+4.08
  w.rect(3,52+20.84*side,23.48,12.65,39,0,'overhead').bottom=H+4.08
 }
 const entrance=(z,side)=>{
  for(let dx of [-1,1]){
   const x=3+dx*16.24
   wall(x,z,22.4,.29,12.4,0x405960)
   v.wall('f3',0xdde9f1,x,.2,z+side*.151,22.39,11.9,side===1?0:PI,.516,.75)
   for(let i=-7;i<=7;i++)b(0x889496,x+1.46*i,5.94,z,.098,11.86,.388)
   for(let k=0;k<5;k++)b(metal,x,1.91+k*2.13,z,22.45,.13,.41)
   wall(x,z,22.4,.6,.43,0xb8b3a6)
   wall(3+5.38*dx,z,.62,1.01,12.4,ivory,0,'grid')
   wall(3+9.04*dx,z+side*2.35,.63,.63,6,ivory,0,'grid')
   wall(3+4.19*dx,z-1.58*side,.25,2.98,3.99,glass)
   const X=3+dx*3.23
   // Parked leaves of the open double doors. Their clear span remains wide enough to walk through.
   wall(X,z-1.06*side,.09,2.08,2.95,0x344349)
   for(let j=0;j<2;j++){
    b(0xaaa392,X,1.51,z-2*j*side,.18,3.02,.091)
    b(0xb39064,X,1.31+j*.19,z-1.08*side,.134,.061,2.1)
   }
   b(0xe3dac8,X-.095*dx,1.39,z-2*side,.082,1.09,.079)
   b(0x605750,3+4.19*dx,2.45,z-1.58*side,.29,.098,3.02)
  }
  b(0x405866,3,8.58,z,10.35,7.33,.37)
  b(0xbeb7a5,3,5.34,z+side*1.68,21.3,.51,6.3)
  b(dark,3,5.02,z+side*1.68,21.17,.14,6.23)
  for(let i=-4;i<=4;i++)b(0xffedc4,3+i*2.1,4.92,z+.54*side,.082,.08,4.36,0,'glow',1)
  for(let i=-3;i<=3;i++)b(metal,3+1.38*i,8.54,z,.138,7.36,.47)
  b(0xcfc9ba,3,12.14,z,53.9,.59,1.34)


 }
 entrance(79,1);entrance(25.32,-1)
 for(let side of [-1,1]){
  wall(3+27.46*side,52,.38,54,12.44,ivory,0,'grid')
  wall(3+27.18*side,52,.32,54,.46,dark)
 }
 // The centre of the lobby is a black and ivory diamond mosaic.
 g('limestone',0xfffef8,3,52,54.58,53.3,.019)
 const d=1.78*Math.SQRT2
 for(let x=-4;x<=4;x++)for(let z=-5;z<=5;z++){
  g('onyx',0xffffff,3+x*d,52+z*d,1.78,1.78,.034,PI/4,1)
 }
 readingHall(v,b,tag,w,H)
 for(let i of [-1,1]){
   for(let j=0;j<3;j++){
    g('plain',j===1?0x997c50:0x413a32,3+i*(11.23+j*.19),52,.16,52,.039)
    g('plain',j===1?0x997c50:0x413a32,3,52+i*(15.01+j*.19),21.88,.158,.039)
   }
   for(let k=0;k<5;k++){
    const h=4.35+4.04*k
    b(0xd4d8da,3+i*19.51,h,52,15.8,.43,53.32)
    b(0xe0e2e3,3,h,52+i*20.8,24.04,.43,12.41)
    b(0xf0f2f1,3+i*11.61,h+.021,52,.32,.631,30.56)
    b(0xb1cccd,3,h+.79,52+i*14.54,23.7,1.148,.116,0,'atriumGlass')
    for(let n=0;n<2;n++){
     b(n?metal:dark,3+i*11.62,h+.342+n*1.036,52,.15,.095,29.22)
     b(n?metal:dark,3,h+.342+n*1.036,52+i*14.56,23.5,.096,.18)
    }
    for(let j=-7;j<=7;j++)b(metal,3+i*11.57,h+1.11,52+j*1.96,.076,.61,.078,0,'plain',1)
   }
   for(let j=-3;j<=3;j++){
    const x=i*14.32+3,z=52+j*7.44
    wall(x,z,1.04,1.04,23.57,ivory)
    wall(x,z,1.14,1.14,.84,0x4e4240)
    b(0xb99251,x,.89,z,1.15,.058,1.15)
    for(let n=0;n<6;n++)b(0xffedce,x+3*i,4.07+4*n,z,.44,.07,4.81,0,'glow',1)
   }
 }
 // Upper return screens and transoms, visible through the central void.
 for(const s of [-1,1]){
  b(0x35434e,3+s*27.18,17.83,52,.54,12.11,53)
  b(0x536475,3,17.83,52+s*25.31,54.33,12.11,.47)
  for(let j=-6;j<=6;j++){
   b(0xbbc8cc,3+s*26.89,17.83,52+3.97*j,.22,11.91,.14)
   b(0xbbc8cc,3+3.97*j,17.83,52+s*25.06,.13,11.91,.23)
  }
  for(let k=1;k<6;k++){
   const y=.31+k*4.04
   b(0xf2f4f3,3,y-.22,52+s*14.46,23.32,.78,.22,0,'grid')
   b(0x27323b,3,y+1.29,52+s*14.46,23.4,.08,.11)
   for(let j=-6;j<=6;j++)b(0x7e8b92,3+j*1.87,y+.68,52+s*14.41,.051,1.22,.05,0,'plain',1)
  }
 }
 b(0xe4d7c2,3,23.706,52,56,.213,55)
 b(0xc6dbea,3,23.541,52,22.4,.114,28.4,0,'glow')
 for(let i=0;i<4;i++)for(let side of [-1,1]){
   const x=3+side*(12.11+i*3.42)
   b(0xc1ad8c,x,23.52,52,.229,.28,52)
   b(0xffefce,x,23.36,52,.086,.058,38,0,'glow')
 }
 for(let i=0;i<3;i++){
  const x=20.7+i*.96,z=26.55+i*.76
  for(let d of [-1,1]){
   b(i===1?0xfff7dc:0xb39b76,3+x*d*.5,23.29+i*.07,52,.18,.21,z,0,i===1?'glow':'plain')
   b(i===1?0xfff7dc:0xb39b76,3,23.29+i*.07,52+z*d*.5,x,.21,.18,0,i===1?'glow':'plain')
  }
 }
 // Diffuse contact shadows on the polished floor, sign and reading desks.
 for(const s of [-1,1]){
  for(let j=-3;j<=3;j++)v.occlude(3+s*14.32,52+j*7.44,5,5,0,.051)
  v.occlude(3+s*21,66.72,12,23,0,.047)
  v.occlude(3+s*21,39.53,14,26,0,.047)
  for(let k=0;k<5;k++)for(let i=0;i<8;i++){
    const height=4.35+4.04*k,z=38.76+i*3.81
    b(0x94b0b4,3+s*11.59,height+.633,z,.079,1.16,3.81,0,'atriumGlass',1)
    b(0x384443,3+s*11.53,height+1.248,z,.085,.077,3.81)
    b(0x62676b,3+s*11.53,height+.66,z,.045,1.19,.057)
    b(0xf5f5f0,3+s*11.49,height-.199,z,.206,.68,3.805,0,'grid')
  }
 }
 for(let i=-4;i<=4;i++)b(metal,3+i*2.29,23.36,52,.14,.21,25.5)
 for(let i=-5;i<=5;i++)b(metal,3,23.358,52+2.35*i,19.71,.2,.15)
 // Reference desk, sign, reading rooms, books, red runners and admission pylons.
 wall(-5,70,5.56,.93,1.15,0xe8e1d7)
 b(0x733e30,-5,1.178,70,5.7,.095,1.02)
 b(0x51362c,-5,1.62,70,1.52,.805,.134)
 b(0xa12e21,3,5.21,37.391,12.96,.747,.087)
 tag('欢迎来到图书馆',3,5.21,37.46,7,.498,0,'#ffe9b3','','sans-serif',true)

 for(const side of [-1,1]){
   const x=3+side*21
   for(let i=0;i<4;i++){
    const z=60.3+4.38*i
    for(const j of [-1,0,1])b(0x4e4841,x+j*2.84,.421,z,.098,.765,1.43)
    b(0x6d4936,x,.735,z,6.83,.117,1.616,0,'oak13',1)
    b(0x956443,x,.812,z,6.86,.073,1.7,0,'oak13',1)
    for(let k=-2;k<=2;k++)for(let s of [-1,1]){
     const xx=x+1.28*k,zz=z+1.14*s
     for(const j of [-1,1])b(0x353735,xx+.207*j,.261,zz,.041,.416,.437,0,'plain',1)
     b(0x31413d,xx,.485,zz,.552,.082,.511,0,'plain',1)
     b(0x33443d,xx,.734,zz+.23*s,.511,.479,.064,0,'plain',1)
     for(const a of [-1,1])b(0x282e30,xx+a*.257,.733,zz+.241*s,.032,.497,.07,0,'plain',1)
     if(rnd()<.32)b(0xe4dfce,xx,.891,z+.36*s,.33,.126,.454,0,'plain',1)
    }
    w.rect(x,z,6.9,2.82,H+1.11)
   }
   for(let j=0;j<4;j++){
    const zz=31+5.68*j
    wall(x,zz,7.58,.47,2.38,0x59341f)
    for(let m=-4;m<=4;m++)b(0x724d35,x+m*.956,1.217,zz,.053,2.373,.931,0,'oak13',1)
    for(let k=0;k<5;k++){
     const y=k*.428+.29
     b(wood,x,y-.15,zz,7.67,.08,.87,0,'plain',1)
     for(let n=0;n<52;n++){
      const a=[0x5e3932,0x71828c,0xac8461,0xd5bc8c,0x854339,0x3e534f,0x3d5969][Math.floor(rnd()*7)]
      b(a,x-3.68+n*.144,y+.048,zz,.131,.243+rnd()*.138,.812+rnd()*.077,0,'plain',2)
     }
    }
   }
   for(let i=0;i<4;i++){
    const z=66+3.19*i,xx=3+side*3.62
    v.pole(0xc3bbae,xx,0,z,.082,1.04)
    v.pole(0xb59163,xx,1.04,z,.13,.1)
    if(i<3)b(0xbb2e24,xx,.834,z+1.58,.053,.123,3.19)
   }
   for(let j=0;j<2;j++){
    const zz=69+j*5.61
    v.pole(0x965d35,3+10.7*side,0,zz,.38,.6,.47)
    for(let k=0;k<12;k++){
     const a=k*PI/6
     b(0x416137,3+10.7*side+.23*cos(a),.83,zz+.23*sin(a),.54,.26,.116,-a,'plain',1)
     b(0x647e39,3+10.7*side+.11*cos(a),1.071,zz+.11*sin(a),.282,.338,.093,-a,'plain',1)
    }
   }
  }
 g('plain',0x99331d,3,71.4,7.32,13.91,.045)
 // A safe indoor recharge point, plus a light-probe approximation in the reading zone.
 for(const X of [-6.92,-3.19]){
  b(0x293338,X,1.61,70,.974,.545,.131)
  b(0x537f96,X,1.61,70.075,.914,.491,.024)
  b(metal,X,1.29,70,.121,.25,.107)
  b(0x333c44,X,1.261,70.28,.644,.054,.221)
 }
 tag('图书检索',-6.92,1.647,70.096,.796,.181,0,'#ffffff','','sans-serif')
 tag('自助借还',-3.19,1.647,70.096,.796,.181,0,'#ffffff','','sans-serif')
 tag('服务台',-5,.598,70.553,2.67,.46,0,'#fbe5b8','','sans-serif',true)
}

