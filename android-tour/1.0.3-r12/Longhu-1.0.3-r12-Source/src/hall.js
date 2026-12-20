import {arenaDetail,courtMaterials} from './arena'
import {frame,prototype} from './campusKit'
import {PI,sin,cos} from './space'
// The gym clip shows seating on both long sides, a retractable hoop and a curtain stage.
export function gymHall(v){
 const w=v.world
 courtMaterials(v)
 const f=frame(v,56,-231,0,.52)
 f.hit(0,-21.67,34,9.3,1.23)
 for(let d of [-1,1]){
  f.hit(18.8*d,1.33,8.56,39,8.58)
  f.hit(0,14*d,.861,.74,4.67)
  f.hit(0,14.94*d,1.169,1.57,.782)
 }
 const hall=prototype(v,q=>{
  const kit=frame(q,0,0)
  const {box:b,pole}=kit
  arenaDetail(q,kit)
  const wood=0xffffff,white=0xfff5dd,steel=0xc1c2c3
  b(wood,0,-.257,0,54.5,.514,55,'courtWood')
  q.ground('courtBadge',0xffffff,0,0,3.42,3.42,.023)

  b(white,0,.011,0,15,.012,.078)
  function arc(x,z,r,lo,hi,color,y=.023){
   for(let i=0;i<42;i++){
    const a=lo+(hi-lo)*(i+.5)/42
    b(color,x+r*cos(a),y,z+r*sin(a),.064,.014,r*(hi-lo)/41,'plain',1,-a)
   }
  }
  arc(0,0,1.81,0,PI*2,white)
  for(let s of [-1,1]){
   b(white,7.5*s,.01,0,.081,.011,28)
   b(white,0,.012,s*14,15,.012,.079)
   b(0xc59865,0,.009,11.1*s,4.91,.01,5.75,'courtWood')
   b(white,0,.021,8.22*s,4.91,.011,.058)
   for(let j of [-1,1])b(white,6.75*j,.021,13.2*s,.055,.01,1.62)
   for(let k of [1,-1])b(white,k*2.452,.023,s*11.1,.073,.014,5.79)
   arc(0,8.22*s,1.8,0,PI*2,white)
   arc(0,12.4*s,6.75,s>0?PI:0,s>0?2*PI:PI,white)
   const a=s*12.8
   b(0x28413b,0,1.538,14.054*s,.383,3.06,.46)
   b(0x528578,0,3.231,13.559*s,.167,.145,1.289)
   b(0xc9dadf,0,3.429,a,1.804,1.056,.097)
   for(let k of [-1,1]){
    b(white,.312*k,3.476,a-s*.056,.045,.451,.032)
    b(white,0,3.476+k*.221,a-s*.056,.66,.04,.036)
   }
   arc(0,a-s*.28,.228,0,2*PI,0xb63624,3.05)
   for(let j=0;j<12;j++)pole(white,.196*cos(j*PI/6),2.682,a-.28*s+.196*sin(j*PI/6),.009,.367,5)
   b(0xd7d2c4,s*20,2.36,1.37,8.99,4.72,39.3)
   b(0x54595b,s*15.48,2.251,1.37,.103,4.46,39.4)
   for(let i=0;i<7;i++){
    const y=4.7+i*.568,x=s*(15.96+i*.969)
    b(0xb9b8ad,x,y,1.34,1.041,.574,39.3)

   }
   for(let i=0;i<7;i++){
    const z=-18+i*6.35
    b(0xf5f0df,25.85*s,9.65,z,.78,19,.87)
    b(0xc1d5dd,26.48*s,13.9,z+3.1,.18,5.676,5.72,'glow')
    for(let k=0;k<5;k++)b(steel,26.33*s,13.9,z+1.12*k+1,.172,5.87,.115)
    b(white,18*s,17.26,z,6,.149,.488,'glow')
   }
   b(0x9e192a,s*12.8,5.48,-20,5.55,9.57,3.4)
   for(let k=0;k<11;k++)pole(k%2?0x991728:0x741421,s*(10.13+k*.525),1.21,-18.22,.301,9.41,7)
  }
  for(let j=-7;j<=7;j++){
   b(0xf1efeb,0,18.693,j*3.46,52.71,.163,3.414,'ceiling13')
   b(steel,0,18.498,j*3.46,52.71,.182,.184)
  }
  b(0xa77c52,0,.61,-21.67,34,1.22,9.3,'oak13')
  b(0x351e27,0,5.84,-25.26,28,9.41,.366)
  b(0x98232a,0,10.528,-18.16,30.93,1.31,.628)
  for(let j=-4;j<=4;j++){
   const z=j*5.59
   for(const y of [16.92,18.26])b(steel,0,y,z,53,.159,.143)
   for(const x of [-10,0,10])b(0xfff5e1,x,16.76,z,4.7,.117,.631,'glow')
  }
  for(let k=-9;k<=9;k++)b(0xb7bec1,k*2.81,18.27,0,.087,.213,54)
 })
 f.tag('河南经贸职业学院',0,10.635,-17.553,12.55,.857,0,'#fff5db')
 v.dynamic.push(()=>{
  const p=v.camera.position
  if(Math.abs(p.x-56)<44&&Math.abs(p.z+231)<48&&p.y<22)hall(56,.52,-231)
 })
 w.building.push({x:56,z:-231,w:27.4,d:27.6,a:0})
}
