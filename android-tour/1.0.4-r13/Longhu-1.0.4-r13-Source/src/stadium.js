import {canvas} from './render'
import {frame} from './campusKit'
const {PI,sin,cos,acos}=Math
// Metre-space continuous outlines. All levels use the same atlas with mipmaps.
export function stadium(v){
 const w=v.world,f=frame(v,-135,-135),white=0xfffaec
 if(v.table){
  const paint=canvas(1280,2240,c=>{
   c.scale(1280/102,2240/179);c.translate(51,89.5)
   c.fillStyle='#af5443';c.fillRect(-51,-90,102,180)
   const line=(x,z,X,Z)=>{c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke()}
   const ring=(x,z,r,a=0,b=2*PI)=>{c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
   c.strokeStyle='#fff8e4';c.lineWidth=.092
   for(let i=0;i<=8;i++){
    const r=36.5+i*1.22
    c.beginPath();c.roundRect(-r,-42.195-r,2*r,84.39+2*r,r);c.stroke()
    if(!i)continue
    c.font='bold 0.91px sans-serif';c.textAlign='center';c.fillStyle='#fff7ec'
    c.fillText(String(i),r-.61,41.5)
    const t=2*PI*(i-1)*1.22/(r-.61)
    line((r-1.22)*cos(t),-42.195-(r-1.22)*sin(t),r*cos(t),-42.195-r*sin(t))
   }
   line(36.5,42.195,46.26,42.195)
   for(const d of [-1,1]){
    c.fillStyle='#618246';c.beginPath();c.moveTo(d*2,54);c.lineTo(d*31,54);c.lineTo(d*11,75);c.fill()
   }
   for(let i=0;i<14;i++){
    c.fillStyle=i%2?'#649648':'#58863c';c.fillRect(-34.6,-53.1+i*7.59,69.2,7.62)
   }
   c.strokeStyle='#fffde9';c.lineWidth=.124
   c.strokeRect(-34,-52.5,68,105);line(-34,0,34,0);ring(0,0,9.15);ring(0,0,.126)
   for(const d of [-1,1]){
    c.save();c.scale(1,d)
    c.strokeRect(-20.16,36,40.32,16.5);c.strokeRect(-9.16,47,18.32,5.5)
    const arc=acos(5.5/9.15)
    ring(0,41.5,9.15,-PI/2-arc,-PI/2+arc);ring(0,41.5,.126)
    ring(34,52.5,1,PI,PI*1.5);ring(-34,52.5,1,-PI/2,0);c.restore()
   }
  })
  v.material('track15',paint)
  const mesh=canvas(128,128,c=>{
   c.strokeStyle='#28594e';c.lineWidth=1.66;c.beginPath()
   for(let j=-128;j<=128;j+=16){c.moveTo(j,0);c.lineTo(j+128,128);c.moveTo(j,128);c.lineTo(j+128,0)}
   c.stroke()
  })
  v.material('net15',mesh)
  Object.assign(v.table.net15.mat,{alphaTest:.32,side:2})
 }
 v.face('track15',0xffffff,[-186,.083,-45.5],[102,0,0],[0,0,-179],1,1,0)
 for(const d of [-1,1]){
  for(const s of [-1,1]){
   f.pole(white,s*3.66,0,d*52.5,.071,2.54)
   f.hit(s*3.66,d*52.5,.134,.14,2.54)
  }
  f.box(white,0,2.54,d*52.5,7.458,.126,.126,'plain',0)
 }
 f.box(0x397296,-9,.36,-64,6,.59,3.52,'plain',0);f.hit(-9,-64,6,3.52,.69)
 function fence(X,Z,yaw,a,b,gaps,iron=false){
  const q=frame(v,X,Z,yaw),h=iron?2.36:3.82
  for(const [end,start] of [...gaps,[b,b]]){
   const u=(a+end)/2,L=end-a
   q.hit(u,0,L,.24,h)
   q.box(0xcac5b5,u,iron?.413:.19,0,L,iron?.826:.373,.31,'grid',0)
   q.box(0x31564f,u,h,0,L,.069,.11,'plain',0)
   if(!iron)q.wall('net15',white,u,.36,0,L,h-.36,0,L/1.52,(h-.36)/1.52,1)
   else for(let j=a;j<end;j+=.219)q.box(0x25312e,j,1.54,0,.045,1.73,.044)
   const n=Math.ceil(L/3)
   for(let j=0;j<=n;j++)q.box(0x335446,a+j*L/n,h/2,0,.096,h+.17,.108,'plain',0)
   a=start
  }
 }
 fence(-83,-135,-PI/2,-90,89,[[-48,-42],[18,26],[79,85]],true)
 fence(-187,-135,-PI/2,-90,89,[[-78,-73],[-62,70],[77,82]],true)
 fence(-135,-225,0,-52,52,[[-1.74,1.74]])
 fence(-135,-46,0,-52,52,[[-5,5],[39,47]],true)
 f.box(0xe4d8c5,33,1.5,86.5,6.1,3,4.3,'grid',0);f.hit(33,86.5,6.1,4.3,3.11)
 f.box(0x346455,33,3.17,86.5,6.78,.38,4.91,'plain',0)
 f.box(0x365058,33,1.54,88.68,4.22,1.3,.055)
 f.box(0xa9382c,22,1.31,89.09,14,.83,.06)
 // Panorama 24. Doubles court lines, 23.77 × 10.97 m, separate run-offs and a single south gate.
 fence(-135,-262,0,-52,52,[])
 for(const d of [-1,1]){
  fence(-135+d*52,-243.5,-PI/2,-18.5,18.5,[])
  const leaf=frame(v,-135+1.74*d,-225.82,PI/2)
  leaf.wall('net15',white,0,.105,0,1.64,2.43,0,1,1.55)
  for(const y of [.1,2.54])leaf.box(0x245243,0,y,0,1.64,.07,.07)
  for(const u of [-.805,.805])leaf.box(0x245243,u,1.32,0,.07,2.49,.07)
  leaf.hit(0,0,1.65,.1,2.59)
 }
 v.ground('plain',0xb15844,-135,-243.5,104,37,.084)
 for(const x of [-173,-153,-117,-97]){
  const z=-243.5,q=frame(v,x,z)
  v.ground('plain',0x498079,x,z,18.4,34.61,.098)
  v.ground('plain',0x427c81,x,z,10.97,23.77,.105)
  v.ground('plain',white,x,z,.056,12.86,.119)
  for(const d of [-1,1]){
   for(const offset of [4.115,5.485])v.ground('plain',white,x+d*offset,z,.061,23.77,.119)
   v.ground('plain',white,x,z+d*11.885,11.03,.075,.119)
   v.ground('plain',white,x,z+d*6.4,8.25,.06,.119)
   v.ground('plain',white,x,z+d*11.81,.055,.15,.119)
   q.pole(0x2e4844,d*6.399,.08,0,.059,1.12)
  }
  q.wall('net15',white,0,.13,0,12.8,.96,0,11,1)
  q.box(0xfff9ea,0,1.107,0,12.89,.059,.043,'plain',0)
  q.hit(0,0,12.95,.103,1.15)
 }
 for(const x of [-186,-163,-143,-127,-107,-84])for(const z of [-255,-232]){
  const q=frame(v,x,z)
  q.pole(0xbac3c4,0,0,0,.141,8.81,10,.094);q.hit(0,0,.28,.28,8.81)
  q.box(0x798187,0,8.72,0,1.446,.107,.103)
  for(const d of [-1,1]){
   q.box(0x657071,d*.48,8.95,0,.61,.43,.27)
   q.box(0xeae8dc,d*.48,8.918,z< -240?.146:-.146,.523,.302,.032)
  }
 }
}
