// E007, E034, E050 and E055. Parcel counter near the west gate.
// The side street's absolute coordinates are a fit to the west end of the campus road.
import {PI,sin,cos,random} from './space'
export const entranceZ=-42
export function westSide(v){
 const w=v.world,b=v.box.bind(v),post=v.pole.bind(v),g=v.ground.bind(v)
 const grout=0xc7beb5,maroon=0x79433a,iron=0x384654
 const x=-215,z=entranceZ
 g('grass',0x98b96a,-208,z+8.74,25.3,5.6,.074)
 for(let j=0;j<5;j++){
  const X=-212+4.31*j
  v.tree(X,z+8.39+.41*sin(j),7.71+.56*sin(j*1.7),j%3===0?2:0,0xe5e6cc)
 }
 for(let j=0;j<44;j++)v.tree(-213.48+j*.463,z+6.675,.91+.132*cos(j*1.3),3,0xccdfac,false)
 for(let j=0;j<6;j++)v.tree(-214.348+.46*sin(j),-58.264-6.034*j,10.685+1.139*cos(j),0,0xeff6ba,false)
 g('road',0xb9bdba,-207,z,35,9.5,.035)
 g('paver',0xdad7cf,-207,z-6.24,33,3,.031)
 g('paver',0xdbd4c8,-207,z+5.34,33,2.18,.035)
 b(grout,x,5.2,z,.98,.47,13.49)
 b(maroon,x,5.49,z,1.41,.181,13.57)
 w.rect(x,z,1.47,13.25,5.6,0,'overhead').bottom=4.96
 for(const i of [-1,1]){
  post(0xf6f6f0,x,.03,z+4.85*i,.45,5.05,.45,0,14)
  w.rect(x,z+i*4.85,.91,.96,5.16)
 }
 // Arched end pier with a narrow opening above the cap.
 b(0xe8e4dc,x,2.738,z+6.36,2.33,5.54,2.64,0,'grid')
 w.rect(x,z+6.36,2.38,2.69,8.5)
 for(const s of [-1,1])b(maroon,x,5.93,z+6.36+1.18*s,2.41,1.81,.294)
 for(let k=0;k<19;k++){
   let a=(k+.5)*PI/19
   b(maroon,x,6.749+sin(a)*1.181,z+6.36+cos(a)*1.181,2.44,.31,.214)
  b(0xc2b2aa,x,6.716+sin(a)*1.056,z+6.36+cos(a)*1.056,2.298,.109,.211)
 }
 b(0x9fa6a2,x-1.19,1.32,z+6.36,.066,2.5,1.009)
 for(let i=0;i<3;i++){
   const X=-211.39+i*4.42
   b(0xe3e6e2,X,.222,z,4.39,.062,.07)
   b(0xe3e6e2,X,.849,z,4.39,.074,.07)
   for(let j=0;j<17;j++)post(0xe3e5e5,X+j*.258-2.1,.168,z,.021,.696,.021,1,6)
   b(0x666a68,X-2.12,.116,z,.134,.158,.465)
 }
 w.rect(-206.98,z,13.43,.19,.92)
 // Low guard booth, glass return and blue trim. The long rack hall runs up the western boundary.
 b(0xb76f54,-214,2.289,-50.4,5.1,4.51,5.6,0,'brick')
 b(0x593b38,-214,4.642,-50.4,5.73,.27,6.28)
 w.rect(-214,-50.4,5.33,5.71,4.83,0,'building')
 for(const s of [-1,1])v.wall('f3',0x89b4ca,-214+s*2.572,1.325,-50.4,5.52,3.14,s*PI/2,.213,.25)
 v.wall('f3',0x9bc0cf,-214,.1,-47.578,4.977,4.316,0,.24,.294)
 for(let k=0;k<=4;k++)b(iron,-216.48+k*1.237,2.24,-47.54,.072,4.49,.097)
 const cx=-212,cz=-74.5,d=39.6
 g('paver',0xdad4c9,-205.57,cz+3.02,16.33,d+9.4,.023)
 b(0xbdb9b0,cx,2.26,cz,7.729,4.5,d,0,'grid')
 w.rect(cx,cz,7.79,d,4.77,0,'building')
 b(0x397093,cx,4.58,cz,8.69,.255,d+.55)
 const rng=random(203)
 for(let k=0;k<16;k++){
  const Z=cz+((k+.5)/16-.5)*d
  b(0x344758,-208.093,2.323,Z,.153,4.268,2.482)
  b(0x8296a6,-207.976,3.696,Z,.112,1.406,2.336)
  b(0xaebcc1,-207.776,2.22,Z-1.18,.25,4.396,.076)
  for(let q=0;q<6;q++){
   b(0x8fa7b6,-207.884,.344+.421*q,Z,.334,.058,2.369)
   if(q<5)for(let i=0;i<4;i++)if(rng()>.33)
    b(rng()<.73?0x9d8062:0xb6b1a4,-207.926,.506+.421*q,Z+.54*i-.813,.167,.237,.46,0,'plain',1)
  }
 }
 v.decal('河南经贸职业学院',-207.73,5.293,cz,14.35,1.218,PI/2,'#efede5','','sans-serif')
 v.decal('快递取件',-207.666,2.672,-74.5,3.55,.72,PI/2,'#fff','#245675','sans-serif')
 w.rect(-206.86,-74.5,.78,1.31,1.08)
 // Low safety rail along the covered parcel frontage.
 for(let j=0;j<=12;j++)post(iron,-207.32,.012,cz+j*3.246-19.51,.045,1.323,.045,1,6)
 for(let k=0;k<4;k++)b(0x9aafbb,-207.32,.224+k*.337,cz,.059,.068,d)
 w.rect(-207.46,cz,.426,d,1.4)
}
