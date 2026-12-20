import {canvas} from './render'
import {random,PI,cos,sin} from './space'

// Repeat one precisely aligned pair of dark and light diamonds across the hall.
export function marble(v){
 if(!v.table)return
 const rand=random(522)
 for(const dark of [false,true]){
  const stone=canvas(512,512,c=>{
   c.fillStyle=dark?'#392f29':'#f4efe4';c.fillRect(0,0,512,512)
   for(let i=0;i<6800;i++){
    c.fillStyle=i%3?'#ede7d838':'#160f0e20'
    c.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2)
   }
   for(let i=0;i<165;i++){
    const x=rand()*512,y=rand()*512
    c.lineWidth=rand()*2
    c.strokeStyle=dark?'#ecd3b648':'#998a7809'
    c.beginPath();c.moveTo(x,y);let t=rand()*PI*2
    for(let j=0;j<21;j++){t+=rand()-.5;c.lineTo(x+cos(t)*j*2,y+sin(t)*j*2)}
    c.stroke()
   }
   c.strokeStyle='#82786c88';c.lineWidth=2
   const n=dark?2:4
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)c.strokeRect(i*512/n,j*512/n,512/n,512/n)
  })
  v.material(dark?'onyx':'limestone',stone,3.56)
 }
}

export function readingHall(v,b,tag,w,H){
 // White panel returns, inset reading tables and a lit cornice under the glazing.
 for(let n=0;n<5;n++){
  const y=4.35+4.04*n
  for(const s of [-1,1]){
   for(let i=-8;i<=8;i++){
    b(0x949b9c,3+s*11.367,y-.218,52+i*1.76,.025,.692,.024)
    b(0x969b9c,3+i*1.32,y-.21,52+s*14.341,.024,.734,.021)
   }
   for(let j=-2;j<=2;j++){
    const z=52+5.6*j,x=3+20*s
    b(0xf0efe8,x,y-.278,z,11.47,.096,5.55,0,'ceiling13',1)
    b(0xfff7e5,3+13.485*s,y-.264,z,.21,.094,3.2,0,'glow',1)
    b(0x4a4136,x,y+1.65,z,7.5,2.74,.52,0,'oak13',1)
    for(let k=0;k<5;k++)b(0xab8562,x,y+.48+k*.49,z,7.63,.092,.74,0,'oak13',1)
   }
   for(let i=-2;i<=2;i++){
    const x=3+i*3.94,z=52+s*17.35
    b(0x805e48,x,y+.969,z,3.13,.096,1.34,0,'oak13',1)
    for(const k of [-1,1]){
     b(0x535956,x+k*1.21,y+.6,z,.105,.766,1,0,'plain',1)
     for(const j of [-1,1])b(0x424843,x+k*.76,y+.922,z+.99*j,.536,.76,.14,0,'plain',1)
    }
    b(0xfffbe7,x,y-.302,z,1.02,.046,.23,0,'glow',1)
   }
   if(n<4){
    b(0xe0e1de,3+15.51*s,y+1.978,52,.57,3.91,29.83,0,'grid',1)
    for(let j=-2;j<=2;j++){
     b(0x4a4141,3+15.19*s,y+1.55,52+6*j,.127,2.68,3.45,0,'plain',1)
     for(const k of [-1,1])b(0x60727a,3+15.109*s,y+1.64,52+6*j+k*.785,.072,2.16,1.44,0,'atriumGlass',1)
    }
   }
  }
 }
 // Enclosed admission desk, light cove and a pair of freestanding catalogue units.
 for(let j=-21;j<=21;j++)b(0x984f2b,-5+j*.202,3.955,70.9,.094,.203,8.86,0,'oak13',1)
 b(0x643a27,-5,3.93,75.33,8.9,.28,.127)
 b(0xfff8e0,-5,3.765,74.85,7.98,.036,.134,0,'glow')
 b(0xd8d1bd,-5,2.11,67.78,6.15,3.9,.17,0,'grid')
 w.rect(-5,67.78,6.15,.17,H+3.94,0,'room')
 b(0x6e4530,-5,1.529,67.887,5.94,1.34,.089,0,'oak13')
 tag('河南经贸职业学院',-5,2.756,67.9,4.9,.465,0,'#895531')
 b(0xf5f2ec,-5,.651,70.497,5.675,1.048,.094,0,'grid')
 b(0x642c25,-5,.919,70.56,5.65,.127,.06)
 for(let k=0;k<2;k++){
  const x=9.19+k*1.51,z=70.21
  b(0x363e46,x,.056,z,1.04,.08,.81)
  b(0xe3e3dc,x,.882,z,.789,1.64,.492)
  b(0x234d70,x,1.318,z+.26,.71,.685,.064)
  b(0x3b7e9b,x,1.308,z+.299,.634,.56,.024,0,'glow')
  b(0x222b30,x,.826,z+.28,.59,.156,.13)
  b(0x859199,x,.701,z+.337,.757,.052,.3)
  b(0x7ef3dd,x,.94,z+.291,.19,.045,.04,0,'glow')
  tag(k?'自助借还':'图书检索',x,1.39,z+.32,.53,.112,0,'#ffffff')
  w.rect(x,z,.99,.83,H+1.73,0,'room')
 }
 // Library security gates, with a clear central route.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const x=3+s*(1.15+j*1.099)
  b(0xbfc6c6,x,.606,35.46,.163,1.154,.834)
  b(0x313638,x,1.223,35.46,.187,.102,.856)
  b(0x56e8d8,x,1.266,35.794,.13,.051,.16,0,'glow')
  b(0xa9cdd1,x,1.61,35.46,.077,.68,.46,0,'atriumGlass')
  w.rect(x,35.46,.194,.862,H+1.93,0,'room')
 }
 for(const s of [-1,1]){
  // White ceiling panels, diffuse light from the windows and rows of short blinds.
  for(let j=-3;j<=3;j++){
   const z=52+7.31*j,x=3+26.933*s
   b(0xd7e1de,x,2.35,z,.11,3.22,6.815,0,'glow',1)
   for(let k=-2;k<=2;k++)b(0xb2b6b1,x-s*.093,2.32,z+1.347*k,.14,3.43,.054)
   b(0x777f82,x-s*.125,2.65,z,.154,.065,6.93)
   b(0x787973,x-s*.125,.714,z,.14,.16,6.95)
  }
  for(let j=0;j<4;j++){
   const z=60.3+4.38*j
   v.occlude(3+s*21,z,8.1,3.34,0,.072)
  }
 }
}
