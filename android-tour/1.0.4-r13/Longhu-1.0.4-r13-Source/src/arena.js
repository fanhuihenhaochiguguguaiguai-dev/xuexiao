import {canvas} from './render'
import {random,PI,sin,cos} from './space'

// Tiled maple strips, longer than wide. The lines and inlays are separate from the floorboards.
export function courtMaterials(v){
 if(!v.table)return
 const rand=random(801)
 v.material('courtWood',canvas(512,512,c=>{
  c.fillStyle='#b18d65';c.fillRect(0,0,512,512)
  for(let r=0;r<32;r++){
   const dy=rand()*256
   for(let t=-1;t<2;t++){
    const y=dy+t*256
    c.fillStyle='hsl('+(32+rand()*6)+',55%,'+(69+rand()*12)+'%)'
    c.fillRect(r*16+.5,y,15.9,255)
    for(let l=0;l<38;l++){
     c.fillStyle=l%2?'#fff7cb45':'#8f57211e'
     c.fillRect(r*16+rand()*15,y+rand()*138,rand()*1.2,rand()*110)
    }
   }
  }
 }),3.75)
 v.material('courtBadge',canvas(256,256,c=>{
  c.translate(128,128);c.fillStyle='#28549b';c.fillRect(-128,-128,256,256)
  const circle=(r,w)=>{c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()}
  c.strokeStyle='#f9f8ee';circle(116,3);circle(78,2)
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
  const name='河南经贸职业学院'
  for(let j=0;j<name.length;j++){
   c.save();c.rotate((j-3.5)*.39);c.font='bold 24px sans-serif';c.fillText(name[j],0,-96);c.restore()
  }
  c.font='bold 85px sans-serif';c.fillText('经',0,3)
  c.font='bold 19px sans-serif';c.fillText('龙 子 湖 校 区',0,94)
  c.globalCompositeOperation='destination-in'
  c.beginPath();c.arc(0,0,126,0,2*PI);c.fill()
 }),3.42)
 v.table.courtBadge.mat.alphaTest=.5
}
export function arenaDetail(q,kit){
 const {box:b,pole}=kit
 const white=0xf5f4eb,steel=0xa9b2b9
 // Rails and diagonal roof ties have continuous faces, including their undersides.
 function beam(x,y,z,X,Y,Z,w,col){
  const vec=[X-x,Y-y,Z-z],t=Math.hypot(...vec),horizontal=Math.abs(X-x)>Math.abs(Z-z)
  const u=horizontal?[-w*vec[1]/t,w*vec[0]/t,0]:[0,-w*vec[2]/t,w*vec[1]/t],v=horizontal?[0,0,w]:[w,0,0]
  for(const f of [1,-1]){
   const base=[x,y,z].map((p,i)=>p-f*(u[i]+v[i])*.5)
   q.face('plain',col,base,vec,u.map(m=>f*m))
   q.face('plain',col,base,v.map(m=>f*m),vec)
  }
 }
 for(let n=-4;n<=4;n++){
  const z=n*5.6
  for(let j=-11;j<11;j++){
   const x=j*2.402
   beam(x,16.92,z,x+1.201,18.26,z,.092,white)
   beam(x+1.201,18.26,z,x+2.402,16.92,z,.092,white)
   if(j%2===0)beam(x,16.92,z,x,18.26,z,.065,steel)
  }
  for(const k of [-16,-8,8,16]){
   b(0x33383b,k,16.51,z,.846,.224,.573)
   b(0xfff9e1,k,16.383,z,.79,.048,.545,'glow')
   pole(steel,k,16.55,z,.048,.43)
  }
 }
 for(let n=-8;n<=8;n++){
  const x=n*3.08
  for(let j=-4;j<4;j++){
   const z=j*5.6
   beam(x,16.925,z,x,18.26,z+2.8,.081,steel)
   beam(x,18.26,z+2.8,x,16.925,z+5.6,.081,steel)
  }
 }
 for(const s of [-1,1]){
  // Stage, track lighting, roll-out backboard and padded counterweight.
  b(0x2b3338,0,.362,s*14.92,1.166,.713,1.563)
  b(0x202932,0,1.073,s*14.35,.861,2.1,.56)
  for(const d of [-1,1]){
   beam(.255*d,.32,s*15.52,.255*d,2.91,s*14.11,.123,0x343e43)
   beam(.244*d,2.26,s*14.14,.244*d,3.586,s*12.909,.088,0xe8e7e2)
   b(white,.881*d,3.456,s*12.8,.06,1.165,.143)
   b(white,0,3.456+.551*d,s*12.8,1.816,.065,.147)
  }
  b(0xac3124,0,3.059,s*12.695,.17,.063,.191)
  b(0x355e54,10.95*s,.008,0,6.75,.009,30.62)
  for(const u of [8.1,13.81])b(white,u*s,.016,0,.044,.006,26.54)
  for(let i=-2;i<=2;i++)b(white,10.95*s,.016,6.63*i,5.743,.006,.051)
  for(let i=-1;i<=1;i++)b(white,10.95*s,.016,8.18*i,.044,.006,2.958)
  // The lateral stands have dark timber skirts and pale risers.
  b(0x254c45,s*15.328,.237,1.36,.193,.47,39.43)
  for(let i=-9;i<=9;i++)b(0x3e302a,s*15.407,2.408,i*2.045+1.366,.066,3.92,.068)
  for(let i=-1;i<=1;i++){
   const z=1.36+i*12.82
   b(0x514640,s*15.407,2.199,z,.104,4.319,12.746,'oak13')
   b(0x27272a,s*15.32,1.392,z,.069,2.759,2.36)
   for(const k of [-1,1])b(0x413e3c,s*15.248,1.346,z+k*.532,.072,2.611,1.032)
   b(0x407252,s*15.24,2.914,z,.062,.176,.568,'glow')
  }
  b(0xf4f0e3,s*15.298,4.591,1.36,.523,.29,39.53)
  for(const h of [5.109,5.612])b(steel,s*15.25,h,1.36,.063,.072,39.53)
  for(let i=-12;i<=12;i++)pole(steel,s*15.25,4.6,1.36+i*1.607,.034,1.062)
  for(let k=-1;k<=1;k++){
   const z0=1.36+12.97*k
   for(let r=0;r<7;r++){
    const y=4.723+r*.568,x=15.99+r*.969
    const color=[0xc74528,0x268353,0xc8402a][k+1]
    for(let j=-9;j<=9;j++){
     const z=z0+j*.599
     const front=(depth,H,h,w,c)=>q.wall('plain',c,s*depth,H,z,w,h,-s*PI/2,1,1,1)
     front(x+.142,y+.429,.453,.539,color)
     front(x-.269,y+.354,.115,.539,color)
     q.ground('plain',color,s*(x-.06),z,.463,.532,y+.468)
     q.ground('plain',color,s*(x+.207),z,.136,.539,y+.884)
    }
    if(k<1){
     const z=z0+6.48
     for(const d of [-1,1])b(0xdadad1,s*(x+d*.242),y+.114+d*.142,z,.484,.281,1.51)
    }
   }
   if(k<1)for(const d of [-1,1]){
    const z=z0+6.48+d*.65
    beam(s*15.65,5.65,z,s*22.2,9.49,z,.069,steel)
    for(let j=0;j<4;j++)pole(steel,(15.65+j*2.13)*s,4.74+j*1.25,z,.034,.942)
   }
  }
  // Real folds replacing the rectangular stage valance.
  for(let i=0;i<29;i++)pole(i%2?0x89162c:0x601329,s*(.19+i*.444),1.23,-24.83,.274,8.973,9)
  for(let i=0;i<17;i++)pole(i%2?0xac2335:0x951325,s*(.33+i*.842),9.92,-18.036,.43,1.72+.2*sin(i*.72),9)
  b(0x473735,0,.6,-16.98,31,1.195,.14,'oak13')
 }
}
