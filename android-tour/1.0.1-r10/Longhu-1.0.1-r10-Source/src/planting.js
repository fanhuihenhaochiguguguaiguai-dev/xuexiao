import {random,PI,tau,sin,cos} from './space'
// The small planting beds, ceramic pots, flower heads and verge tufts share the district batches.
export function planting(v){
 const w=v.world,r=random(345),b=v.box.bind(v),p=v.pole.bind(v)
 function flowerrow(x,z,width,tone,y=.89){
   for(let i=0;i<Math.ceil(width*10);i++){
    const xx=x+width*(r()-.5),zz=z+(r()-.5)*.49,level=y+.21*r()
    const h=.038+r()*.072,c=tone[Math.floor(r()*tone.length)]
    v.ground('plain',c,xx,zz,h,h,level,r()*PI,2)
    v.wall('plain',c,xx,level-h,zz,h,h,(r()-.5)*2.8,1,1,2)
   }
 }
 function shrub(x,z,width,height=.95){
   v.occlude(x,z,width+2,3.16)
   for(let j=0;j<Math.ceil(width*2.15);j++){
    const xx=x-width/2+j*.46,zz=z+(r()-.5)*.44
    v.tree(xx,zz,height*(.96+.32*r()),3,r()<.6?0xf9f6a2:0xd5e3b4,false)
   }
 }
 function planter(x,z,L,n){
   b(0x776956,x,.191,z,L,.38,2.57,0,'grid')
   b(0xd6c7af,x,.398,z,L+.14,.13,2.63)
   v.ground('grass',0xbfc28a,x,z,L-.37,2.11,.471)
   w.rect(x,z,L,2.64,.5,0,'bed')
   for(let j=0;j<n;j++){
    let xx=x+((j+.5)/n-.5)*L
    v.tree(xx,z,5.51+r()*2.43,r()<.85?0:2,0xffedcc)
   }
   shrub(x,z+1,L-.23,1.09)
   flowerrow(x,z+1.18,L-.47,[0xffbd74,0xd6745c,0xf2c590,0xd3543d],.916)
 }
 function pot(x,z){
   p(0x754937,x,0,z,.24,.57,.388,1,12)
   p(0xd5b18b,x,.53,z,.407,.081,.424,1,12)
   p(0x70442b,x,.604,z,.421,.036,.42,1,12)
   w.rect(x,z,.79,.79,.64)
   v.occlude(x,z,2.87,2.03)
   v.tree(x,z,1.88,3,0xdfe3a2,false)
   for(let i=0;i<24;i++){
    const a=r()*tau,l=.39+r()*.32,h=.93+r()*.34
    const X=x+l*cos(a),Z=z+l*sin(a)
    v.tri(i%3?0x536330:0x8e9549,[x,.69,z],[X,h,Z],[X+sin(a)*.105,h+.038,Z-cos(a)*.105])
   }
   flowerrow(x,z,.77,[0xffc083,0xee8559,0xf1cec7,0xdb5151],1.125)
 }
 for(const s of [-1,1]){
    planter(s*32.27,258,5.46,1)
    pot(s*11.91,279.61)
    shrub(s*10.06,286.9,3.5)
 }
 // Recessed square display faces the forecourt. The bridge axis stays clear.
 const sx=-35.6,sz=122.65
 for(const d of [-1,1]){
  p(0xaaa698,sx,0,sz+d*3.11,.341,4.27,.32,0,10)
  w.rect(sx,sz+d*3.11,.69,.69,4.271)
  b(0x908c86,sx,.153,sz+3.11*d,1.08,.306,1.08)
 }
 b(0xc8c5b8,sx,5.82,sz,.41,6.14,10.42)
 b(0x1a1c23,sx+.227,5.82,sz,.067,5.772,10.063)
 w.rect(sx,sz,.46,10.47,8.92).bottom=2.74
 for(const z of [116.2,120.8,125.4]){
  const x=12
  b(0x452f25,x,.377,z,.727,.589,1.87)
  for(let i=0;i<3;i++)b(0x694230,x,.508+i*.081,z,.821,.058,2)
  for(const d of [-1,1])b(0x342922,x,.069,z+.74*d,.573,.124,.115)
  w.rect(x,z,.82,2,.97)
  for(let j=0;j<31;j++){
   const X=x+.51*(r()-.5),Z=z+1.71*(r()-.5),y=.816+r()*.132
   b(0x516230,X,.728,Z,.164,.215,.157,0,'plain',1)
   b(j%3?0xffbc29:0xe76013,X,y+.063,Z,.112,.093,.117,0,'plain',1)
  }
 }
 flowerrow(0,302.22,27.72,[0xe1a043,0xecd391,0xe98357,0xce4832],.75)
}
