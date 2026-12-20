import {frame} from './campusKit'
import {sin,cos,PI,abs,clamp} from './space'
const pale=0xfff5dc,steel=0x737971,wall=0xf8f0dd,bronze=0xb18943,dark=0x423933
export function officeAt(x,z){
 return z>=234.52&&z<=249.67&&abs(abs(x)-47)<21.42
}
export function officeFloor(x,z){
 if(officeAt(x,z))return .64
 if(abs(abs(x)-43)<5.58&&z>=249.46&&z<=253.67)return .64*clamp((253.67-z)/3.96,0,1)
 return 0
}
export function officeActions(s,add){
 const p=s.hero
 if(!officeAt(p.x,p.z)||p.y>1.3)return
 const a=p.x>0
 if(Math.hypot(abs(p.x)-43,p.z-237.44)<2.7){
  add(a?'查看展品':'查看展柜',()=>s.toast(a?'行政楼 A 座 · 大厅陈列的铜鼎与青花瓷瓶':'行政楼 B 座 · 玻璃展柜，请在围绳外参观',4))
 }
}
export function officeMaterials(v){
 if(!v.table)return
 v.material('hallGlass')
 Object.assign(v.table.hallGlass.mat,{transparent:true,depthWrite:false,opacity:.17})
 v.material('porcelain',v.table.tiles13.mat.map,3.56)
 // Project the two window grids on the polished tiles. No extra scene pass.
 const m=v.table.porcelain.mat
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 pTile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npTile=position;')
  s.fragmentShader='varying vec3 pTile;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeRay=normalize(pTile-cameraPosition);
   float dz=eyeRay.z>0.?249.5:234.5;
   float d=(dz-pTile.z)/(eyeRay.z+.0001);
   vec2 uv=vec2(abs(pTile.x+eyeRay.x*d)-43.,-eyeRay.y*d);
   float visible18=step(.01,d)*(1.-smoothstep(3.9,4.25,abs(uv.x)))*(1.-smoothstep(3.5,3.94,uv.y));
   float bars18=smoothstep(.01,.09,abs(fract(uv.x*.75+.5)-.5))*smoothstep(.005,.107,abs(uv.y-2.99));
   outgoingLight+=visible18*mix(vec3(.037,.026,.014),vec3(.359,.462,.436),bars18)*.53;
   #include <opaque_fragment>`)
 }
}
export function offices(v,sign){
 const A=sign>0,w=v.world,xc=43*sign
 const {box:b,pole:p,hit,tag,wall:plane}=frame(v,xc,242,0)
 const solid=(x,y,z,W,H,D,col=wall,mat='tiles13')=>{b(col,x,y,z,W,H,D,mat,0);hit(x,z,W,D,y+H/2)}
 const field=(x,t,width,turn=0)=>plane('f0',0xfff4e8,x,.64,t,width,3.85,turn,width/43,.25,0)
 w.building.push({x:47*sign,z:242,w:21.5,d:7.5,a:0})
 // Ground floor with a central glazed axis and branching circulation.
 b(0xaea594,4*sign,.304,0,43,.605,15,'grid',0)
 b(0xfff9e7,4*sign,.616,0,42.91,.05,14.91,'porcelain',0)
 b(0xfffaee,4*sign,4.44,0,42.94,.12,14.94,'plain',0)
 for(const k of [-1,1]){
  const end=4*sign+k*21.48,W=abs(end)-4.28,middle=(end+4.28*k)/2
  solid(end,2.38,0,.233,4.44,15.08)
  for(const j of [-1,1]){
   solid(middle,2.36,j*7.385,W,4.26,.224)
   field(middle,j*7.521,W,j===1?0:PI)
   solid(k*5.31,2.51,j*4.48,.27,3.84,5.97)
   solid(middle,2.52,j*1.585,W-1.39,3.82,.22)
   b(0x695b4c,middle,.725,j*1.448,W-1.3,.145,.074)
   for(let d=7.67;d<abs(end)-.56;d+=3.9){
    b(dark,d*k,1.733,j*1.427,1.186,2.18,.127)
    b(0x966044,d*k,1.702,j*1.35,1.019,2.111,.043,'oak13')
    b(0x557578,d*k,2.391,j*1.316,.665,.371,.039)
    b(steel,d*k+.326,1.62,j*1.301,.178,.042,.051)
    b(0x304d56,d*k-.858,2.477,j*1.431,.375,.17,.055)
   }
  }
  for(let d=6;d<abs(end);d+=2.97)b(0xfffff3,d*k,4.258,0,.677,.067,.667,'glow')
  b(0xf6eedd,middle,4.35,0,W,.119,3.04)
  b(steel,k*5.123,.717,4.46,.051,.148,5.881)
  for(let i=0;i<2;i++)for(const j of [-1,1]){
   const z=j*7.42
   b(steel,k*(1.612+1.331*i),2.531,z,.079,3.762,.121,'plain',0)
   b(0xadcbd1,k*(2.27+1.331*i),2.531,z,1.27,3.704,.047,'hallGlass')
  }
  solid(k*(4.278+1.606)/2,2.5,7.43,.046,3.77,.082,steel,'plain')
  hit(k*2.971,7.43,2.715,.085,4.484)
  b(steel,k*4.261,2.541,7.446,.162,3.83,.242,'plain',0)
  b(steel,k*4.261,2.541,-7.446,.162,3.83,.242,'plain',0)
  // Warm stone side returns frame the taller, recessed entrance.
  b(0xf8e4c9,k*4.58,4.253,7.731,.716,7.718,1.027,'grid',0)
  hit(k*4.58,7.731,.716,1.027,8.122)
  b(steel,k*4.12,3.835,8.936,.115,.145,3.052)
 }
 hit(0,-7.43,8.59,.137,4.5)
 hit(0,7.42,3.21,.124,4.5,3.623)
 for(const j of [-1,1]){
  b(steel,0,3.645,7.43*j,8.53,.103,.158,'plain',0)
  if(j<0)b(steel,0,.686,7.43*j,8.53,.128,.117)
  b(wall,0,4.197,6.62*j,10.55,.32,1.445)
  b(wall,j*4.779,4.193,0,1.088,.344,12.039)
  for(let d=-2;d<=2;d++){
   p(steel,j*3.72,4.341,d*2.234,.112,.055,12)
   p(0xfff8df,j*3.72,4.327,d*2.234,.083,.043,12)
   b(0xede9dd,j*4.718,4.193,2.03*d,.157,.051,.146,'glow')
  }
  for(let i=-1;i<=1;i++){
   b(steel,i*.819,j===-1?2.482:4.025,j*7.42,.067,j===-1?3.785:.731,.098)
  }
 }
 for(const y of [1.621,2.615])b(steel,0,y,-7.412,8.69,.066,.136)
 b(0xb4d6e3,0,2.511,-7.421,3.23,3.739,.046,'hallGlass')
 b(0x98b8c8,0,4.022,7.412,3.22,.637,.04,'hallGlass')
 // Slim glazing above the entrance, posts stay clear of the walking line.
 for(let i=0;i<8;i++){
  const t=7.62+i*.493,H=.639-i*.079
  b(0xd2c4b4,0,H*.5,t,10.32+i*.152,H,.504,'grid',0)
  b(0xfcf0da,0,H-.007,t+.234,10.32+i*.152,.024,.051)
 }
 b(0x91b9c5,0,3.891,8.905,8.719,.094,3.036,'hallGlass',0)
 for(let i=-3;i<=3;i++)b(0x394e53,1.404*i,3.923,8.928,.081,.097,3.031,'plain',0)
 for(const t of [7.612,8.852,10.401])b(0x344146,0,3.944,t,8.774,.111,.116,'plain',0)
 plane('f3',0xb8d2e3,0,4.5,7.672,8.403,3.329,0,.33,.25,0)
 b(0xb22326,0,.654,5.944,6.211,.022,1.693)
 for(const side of [-1,1]){
  b(0xeae4d8,side*3.04,4.291,3.603,.73,.19,.714)
  for(let i=-4;i<=4;i++)b(steel,side*3.04+i*.071,4.187,3.603,.042,.023,.624)
 }
 // The A lobby has ceramics and a bronze display. B has a roped glass case.
 if(A){
  for(const d of [-1,1]){
   const u=3.97*d
   const shape=[.294,.329,.216,.431,.492,.467,.245,.183,.207,.336]
   for(let j=1;j<shape.length;j++){
    p(j%3===0?0x7d9dbc:0xf6f5f2,u,.64+.291*(j-1),-6.686,shape[j-1],.291,24,shape[j])
    p(0x234979,u,.64+.291*j-.038,-6.686,shape[j],.039,24)
   }
   hit(u,-6.686,1,1,3.3)
  }
  solid(0,1.061,-4.567,1.212,.842,.951,0x7c3023,'oak13')
  b(0xe2b95b,0,1.115,-4.076,.771,.539,.025)
  tag('鼎',0,1.126,-4.051,.256,.318,0,'#3c2514')
  b(0x476053,0,1.976,-4.566,1.134,.593,.846)
  b(0x24443a,0,2.261,-4.566,1.237,.096,.911)
  for(const x of [-.398,.398]){
   for(const d of [-1,1]){
    p(0x485348,x,1.47,-4.566+d*.303,.063,.278,9,.096)
    b(0x364838,x+.116*d,2.427,-4.566,.054,.266,.073)
   }
   b(0x364838,x,2.562,-4.566,.276,.051,.078)
  }
 }else{
  solid(0,1.289,-5.328,3.36,1.267,.944,0x7e3927,'oak13')
  b(pale,0,1.977,-5.328,3.44,.132,1)
  b(0xa4c5d2,0,2.574,-5.328,3.383,1.14,.961,'hallGlass')
  b(0x9c2829,0,2.49,-5.716,3.306,.904,.086)
  for(let j=-5;j<=5;j++)b(0xf8e8d3,j*.24,2.563+.154*sin(j*.86),-5.372,.255,.135,.112,'plain',1,.31)
  for(let j=-2;j<=2;j++){
   const x=j*1.19
   p(bronze,x,.654,-3.686,.036,.952,10)
   p(bronze,x,.655,-3.686,.162,.036,14)
   p(bronze,x,1.54,-3.686,.075,.124,10)
   if(j<2)for(let i=0;i<10;i++)b(0xbe1a24,x+.063+i*.119,1.529-.164*sin(i*PI/9),-3.686,.126,.062,.06)
  }
  hit(0,-3.686,4.9,.111,1.62)
 }
 for(const d of [-1,1]){
  const x=d*4.22,t=A?-2.768:-6.157
  p(0x9b4e2b,x,.641,t,.217,.56,14,.378)
  p(0x793821,x,1.131,t,.402,.078,14)
  hit(x,t,.706,.71,1.313)
  for(let i=0;i<5;i++){
   const u=x+.242*cos(i*1.945),z=t+.271*sin(i*1.945)
   p(0x6d6736,u,1.176,z,.018,1.08-i*.13,6)
   for(let j=0;j<8;j++){
    const a=j*.785+i
    b(j%2?0x508236:0x33612c,u+cos(a)*.204,2.21-i*.123+sin(j)*.108,z+sin(a)*.209,.436,.06,.142,'plain',1,-a)
   }
  }
 }
}

