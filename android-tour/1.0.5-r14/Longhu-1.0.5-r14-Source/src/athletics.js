import {gymHall} from './hall'
import {frame} from './campusKit'
import {PI} from './space'

// H016, H026. One continuous sports volume, setbacks on the lobby and roof.
// The two side stacks are open service screens, not four residential floors.
export function athletics(v){
 const g=v.ground.bind(v)
 const stone=0xeeeae3,trim=0xd2d1cc,shade=0x696967,glass=0x445867
 const {box:b,hit}=frame(v,56,-231)
 gymHall(v)
 v.occlude(56,-231,66,66)
 for(let i=0;i<4;i++){
  const {box:B,wall}=frame(v,56,-231,i*PI/2)
  const face=i%2===0,D=face?27.63:27.23,span=face?55:56
  if(i===0){
   for(const side of [-1,1]){
    const width=span/2-2.34,u=side*(2.34+width/2)
    B(stone,u,10,D,width,20,.5,'grid',0);hit(u,D,width,.68,20)
    B(0x465763,side*3.601,2.327,D+.33,2.41,3.778,.161)
    B(0x506675,side*2.381,2.239,D-.79,.116,3.536,1.74)
    hit(side*2.381,D-.79,.116,1.74,4.05)
   }
   B(stone,0,12.21,D,4.73,15.58,.5,'grid',0)
   hit(0,D,4.74,.61,20,4.42)
  }else{
   B(0xe6e2dc,0,10,D,span,20,.5,'grid',0)
   B(0x9a9b96,0,.61,D+.26,span,1.22,.05,'plain',0)
   frame(v,56,-231,i*PI/2).hit(0,D,span,.687,20)
  }
  // Panel returns, inset metalwork and dark glass. 
  function window(u,y,W,H,count,col=glass){
   B(0x797974,u,y,D+.29,W+.26,H+.19,.081,'plain',0)
   B(col,u,y,D+.34,W,H,.07,'plain',0)
   B(0xc3c3bc,u,y-H/2-.075,D+.42,W+.25,.13,.32)
   for(let k=1;k<count;k++)B(0x9dacae,u+(k/count-.5)*W,y,D+.4,.058,H,.074)
  }
  for(const s of [-1,1]){
   const U=face?16.44:19.52
   B(shade,s*U,10,D+.29,2.34,19.95,.11,'plain',0)
   for(const t of [-1,1])B(stone,s*U+t*1.21,10,D+.48,.19,19.91,.62,'grid',0)
   for(let k=0;k<11;k++){
    B(trim,s*U,k*1.8+.44,D+.38,2.42,.81,.61)
    for(let k1=-1;k1<=1;k1++)B(0xadb2b4,s*U+k1*.74,k*1.8+1.34,D+.45,.65,.68,.21)
   }
   for(const X of (face?[12.1,21.3]:[15.24,24.3]))
    for(let j=0;j<4;j++)B(0xb0aaa2,s*X,4.2+j*4.1,D+.258,face?7.04:5.67,.042,.02)
   if(face){
    for(let y of [5.78,8.87,13.76,16.04])for(const x of [20.2,24.1])window(s*x,y,2.54,.7,3)
    for(const x of [6.48,7.85,9.22,10.59,11.96,13.33]){
     window(s*x,9.25,.55,4.03,1)
     window(s*x,2.61,.54,3.88,1)
    }
    B(stone,s*14.64,10,D+.42,.6,20,.4,'grid',0)
   }else{
    for(const u of [4.6,12.95,24.12])for(const y of [5.91,10.35,14.95,17.88])window(s*u,y,u>21?4.11:5.76,.71,5)
    for(const u of [0,8.68,17.22])B(trim,s*u,10,D+.45,.54,20,.38,'grid',0)
   }
  }
  if(!face)continue
  B(trim,0,15.44,D+.52,21.6,4.38,.47,'grid',0)
  B(0x7c969d,0,15.36,D+1.15,20.86,2.46,1.08,'plain',0)
  wall('f3',0xc9f3f8,0,14.18,D+1.704,20.82,2.34,0,.52,.21,0,.0,.01)
  for(let k=-12;k<=12;k++)B(0xa2b8c1,k*.867,15.36,D+1.748,.064,2.51,.086)
  for(let j=0;j<8;j++)B(stone,0,13.12+j*.131,D+1.81-j*.141,21.23,.152,.24,'plain',0)
  window(0,9.58,8.15,3.95,9,0x32444a)
  if(i)window(0,2.73,9.67,4.48,8,0x48626a)
  for(const x of [-4.79,-2.42,2.42,4.79])B(trim,x,2.61,D+.57,.125,4.2,.18)
  B(trim,0,4.33,D+.59,9.66,.135,.17)
  B(shade,0,5.41,D+1.73,16.26,.65,3.57,'plain',0)
  B(stone,0,5.85,D+1.82,16.6,.58,3.81,'grid',0)
  if(!i)for(let k=0;k<4;k++)B(0xc3bfb7,0,.065+k*.129,D+2.34-k*.283,11,.134+k*.129,4.19-k*.566)
 }
 b(0x807e78,0,20.18,0,60.6,.47,60.9,'plain',0)
 b(stone,0,20.56,0,60.98,.36,61.33,'grid',0)
 b(0x9fa8a9,0,20.79,0,51,.12,49.3,'plain',0)
 for(let k=-5;k<=5;k++)b(0x86999c,k*4.34,20.96,0,2.46,.25,45.7,'plain',0)
 for(const s of [-1,1]){
  b(trim,s*25.57,21.21,0,.43,1.19,49.98,'plain',0)
  b(trim,0,21.21,s*24.8,51.6,1.19,.43,'plain',0)
 }
 hit(0,0,60.98,61.33,21.85,20)
 g('paver',0xfffefa,51,-192,63,22,.055)
 for(let j=0;j<8;j++){
  const x=25.2+j*8.56
  if(x>47&&x<64)continue
  g('grass',0xcde68e,x,-187,8.05,6.6,.064)
  v.tree(x,-187+.61*Math.sin(j*3.8),7.77+.47*j,j%2,0xc8e4a7)
  for(let k=-3;k<=3;k++)v.tree(x+k,-185.67,1.612+.129*Math.cos(j*k),3,0xc9dd96,false)
 }
 // Keep the central forecourt and vehicle access unoccupied.
 g('road',0xb7c1c1,44,-179,63.9,7.82,.036)
 g('paver',0xd7d0bc,42,-148,43,49,.032)
 for(const X of [25,59]){
  g('grass',0xbcc691,X,-148,6.2,46,.045)
  for(let k=0;k<6;k++)v.tree(X,-167+k*7.36,7.8+.33*(k%3),k%2,0xe0efa5)
 }
 // H026 green and red playing surfaces. No trees inside the court.
 for(const X of [34.5,49.5]){
  g('plain',0x558071,X,-148,15,36,.041)
  g('plain',0xb96052,X,-148,10.98,23.78,.045)
 }
}
