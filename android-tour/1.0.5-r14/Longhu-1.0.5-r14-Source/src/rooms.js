import * as T from 'three'
import {canvas} from './render'
const {PI,abs,max,min,sin,cos}=Math
const paper=0xf5f3eb,white=0xf7f7f5,ink=0x26363c,steel=0x879598,trim=0xc4c3ba,wood=0xd2a273,
 linen=0xf0ddba,oak=0xdbc29a,blue=0x235568,silver=0xc4ced2,glass=0x9cb7c1
// A shared 4x4 atlas. All signs and surface patterns are drawn locally.
function paints(floors){
 return canvas(1024,2048,c=>{
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const circle=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
  const letters=(str,x,y,sz)=>{c.font='bold '+sz+'px sans-serif';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,238)}
  for(let k=0;k<16+floors.length;k++){
   c.save();c.translate(k%4*256,(k>>2)*256);c.beginPath();c.rect(0,0,256,256);c.clip()
   rect('#fff',0,0,256,256)
   if(k>=16){
    const {x,z,w,d,model}=floors[k-16]
    const px=u=>128+(u-x)*256/w,pz=q=>128+(q-z)*256/d
    const g=c.createLinearGradient(0,0,0,256)
    for(const [a,b] of [[0,'#dfdeda'],[.26,'#f4f3f1'],[.55,'#eaeae8'],[1,'#dfdeda']])g.addColorStop(a,b)
    rect(g,0,0,256,256)
    const nx=Math.round(w/.64),nz=Math.round(d/.64)
    for(let i=0;i<=nx;i++)rect('#756f663e',256*i/nx,0,.009*256/w,256)
    for(let j=0;j<=nz;j++)rect('#70675c44',0,256*j/nz,256,.009*256/d)
    const shade=(x,z,w,d,falloff)=>{
     const X=px(x-w*.5),Z=pz(z-d*.5),W=px(x+w*.5)-X,D=pz(z+d*.5)-Z
     for(let j=1;j<=9;j++){
      const a=j*j*.004
      rect('rgba(36,29,26,'+falloff+')',X-a*256/floors[k-16].w,Z-a*256/floors[k-16].d,W+a*512/floors[k-16].w,D+a*512/floors[k-16].d)
     }
    }
    for(const [u,q,width,depth,y0] of model.boxes)if(y0<.2)shade(u,q,width,depth,.056)
    if(model.name==='common'&&d>4)for(let n=0;n<4;n++)shade(5.75,(n-1.5)*1.345,1.299,.247,.067)
    if(model.name==='bay')shade(0,1.324,4,.05,.036)
    for(const [u,q] of model.lights){
     c.save();c.translate(px(u),pz(q));c.scale(256/w,256/d)
     const l=c.createRadialGradient(0,0,.014,0,0,2.3)
     l.addColorStop(0,'#ffffffae');l.addColorStop(.13,'#fffffb68');l.addColorStop(1,'#fffff900')
     rect(l,-3,-3,6,6);c.restore()
    }
   }else if(k===1||k===2){
    const g=c.createRadialGradient(117,120,9,130,128,169)
    g.addColorStop(0,'#ffffff');g.addColorStop(.76,'#eaeae7');g.addColorStop(1,'#babbbc')
    rect(g,0,0,256,256)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     rect('#74747266',i*64,j*64,64,1.2);rect('#79777777',i*64,j*64,1.2,64)
    }
   }else if(k===3||k===4){
    for(let j=0;j<256;j++){
     const d=.04+.023*sin(j*1.2)+.023*sin(j*.59)
     rect('rgba(100,70,42,'+d+')',0,j,256,1)
    }
    if(k===4)for(let i=0;i<8;i++)for(let j=0;j<22;j++)circle('#a69a84',16+i*32,7+11.5*j,3.4)
   }else if(k===5){
    rect('#dddeda',0,0,256,256);rect('#393f40',15,12,225,31)
    rect('#7fcecf',169,17,52,16);circle('#b7b8ba',72,28,14)
    for(const [d,r] of [['#e8e8e8',96],['#474c50',90],['#1a222a',78],['#46545d',59],['#253642',54]])circle(d,128,148,r)
    c.strokeStyle='#bed2d499';c.lineWidth=9;c.beginPath();c.arc(128,148,66,PI,1.76*PI);c.stroke()
   }else if(k===6){
    rect('#20393d',0,0,256,256)
    for(let j=0;j<6;j++){
     for(let i=0;i<6;i++){
      const x=8+40*i,y=j*41
      rect('#ccd3cb',x+7,y+6,23,29);rect('#eef6fd',x+10,y+1,15,9)
      rect(['#de683c','#49a97a','#f7be50','#4978a9'][i*3+j%2&3],x+6,y+14,25,17)
      rect('#ffffff77',x+9,y+6,4,27)
     }
     rect('#a4b8b9',0,j*41+36,256,5)
    }
   }else if(k===7){
    rect('#0b7291',0,0,256,46);letters('公寓管理',128,24,30)
    for(let i=0;i<12;i++)rect(i===0||i===7?'#c86143':'#879395',22,60+15*i,208-i%4*15,6)
   }else if(k===8||k===9){
    rect(k===8?'#238375':'#1a586f',0,0,256,256)
    letters(k===8?'公共卫生间':'洗衣房',128,128,54)
   }else if(k===10){
    rect('#cc2728',0,0,256,256);letters('消火栓',128,83,52);rect('#f7c165',40,134,176,8)
    letters('119',128,177,42)
   }else if(k===11){
    rect('#276656',0,0,256,256);letters('安全出口',128,130,56)
   }else if(k===12){
    const g=c.createLinearGradient(0,0,210,256)
    for(const [t,col] of [[0,'#738e98'],[.3,'#b1c4c9'],[.34,'#dbe7e8'],[.41,'#9fb4bb'],[1,'#d8e6e2']])g.addColorStop(t,col)
    rect(g,0,0,256,256)
   }else if(k===13){
    const g=c.createLinearGradient(0,0,0,256)
    g.addColorStop(0,'#dce2e6');g.addColorStop(.6,'#fff');g.addColorStop(1,'#e7e5df')
    rect(g,0,0,256,256)
    for(let j=0;j<4;j++)rect('#77777755',0,j*64,256,1.2)
    rect('#77777744',1,0,1.5,256)
   }else if(k===14){
    const g=c.createLinearGradient(0,0,256,0)
    for(const [t,col] of [[0,'#b6b2ad'],[.26,'#fbf6f2'],[.67,'#fff'],[1,'#b6b2ad']])g.addColorStop(t,col)
    rect(g,0,0,256,256)
   }else if(k===15){
    rect('#0f3643',0,0,256,256);rect('#b9dcd9',28,16,200,126)
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)rect('#acd5cd',43+i*62,153+j*24,45,16)
   }
   c.restore()
  }
 })
}
// Render and collision use the same local coordinates. Bake local occlusion once,
// then instance the same geometry with shear along the surveyed bends.
export function fittings(v,S){
 const floors=[],models={},draw=!!v.table,H=S.rise,C=H-.18,A=S.half
 let m,proxy,cell=0
 const temp=draw?{size:1}:null
 function begin(name){
  m=models[name]={name,lights:[],placements:[],boxes:[]}
  if(!draw)return
  proxy=Object.create(v);proxy.parts=new Map;proxy.table={plain:temp}
  proxy.bin=()=>m.buf
  m.buf={p:[],n:[],uv:[],idx:[],c:[]}
  proxy.face=function(...args){
   const g=m.buf,j=g.p.length/3
   args[5]=args[6]=1
   v.face.apply(this,args)
   for(let i=j;i<j+4;i++){
    const n=i*3,k=i*2,x=g.p[n],z=g.p[n+2],y=g.p[n+1],up=g.n[n+1]
    let ao=.807+.116*up-.078*g.n[n]-.055*g.n[n+2]
    if(m.name==='sleep'){
     if(abs(x)>.926&&y<1.698&&z<6.24)ao*=.47+.39*max(0,(1.9-abs(x)))
     ao*=.95+.27*min(1,max(0,(z-4.83)/1.8))
    }
    if(m.name==='bay'&&abs(z)>.91)ao*=.917
    if(cell!==0||args[1]!==0xffffff){
     if(up<.5)ao*=.83+.17*min(1,max(0,y/.67))
     if(up<-.5)ao*=.87
     if(y>C-.2)ao*=.91
     if(y<.05)ao*=.94
     ao*=1+.035*sin(x*2.3+z*1.3)
    }else ao=1.22
    for(let q=n;q<n+3;q++)g.c[q]*=ao
    g.uv[k]=(cell%4+.012+.976*g.uv[k])/4
    g.uv[k+1]=(7-(cell>>2)+.012+.976*g.uv[k+1])/8
   }
  }
 }
 const hit=(x,z,w,d,low=0,high=C)=>m.boxes.push([x,z,w,d,low,high])
 function b(col,x,y,z,w,h,d,t=0,solid=false){
  if(solid)hit(x,z,w,d,y,y+h)
  cell=t
  if(draw)proxy.box(col,x,y+h/2,z,w,h,d)
 }
 function label(t,x,y,z,w,h,a=0,c=0xffffff){
  cell=t
  if(draw)proxy.wall('plain',c,x,y,z,w,h,a,1,1,0,0,0,.96)
 }
 function post(col,x,y,z,r,h){
  if(draw){
   const uv=m.buf.uv,j=uv.length
   proxy.pole(col,x,y,z,r,h,r,1,9)
   for(let n=j;n<uv.length;n+=2){uv[n]=.1;uv[n+1]=.935}
  }
 }
 function light(x,z,len=1.2,along=false){
  m.lights.push([x,z])
  b(trim,x,C-.067,z,along?len:.16,.067,along?.16:len)
  b(0xffffff,x,C-.079,z,along?len-.05:.124,.016,along?.124:len-.05)
 }
 const slab=(x,z,w,d,t=1)=>{
  floors.push({x,z,w,d,model:m})
  b(t===2?0xe6e7e2:0xd8d5cf,x,-.132,z,w,.132,d,15+floors.length)
  b(white,x,C,z,w,.055,d,14)
  hit(x,z,w,d,C,H-.025)
 }
 const wall=(x,z,w,d,tone=0xd4a277)=>{
  b(paper,x,0,z,w,C,d,0,true)
  b(tone,x,.09,z,w+.016,1.25,d+.016,3)
  b(0xc38f59,x,1.34,z,w+.021,.026,d+.021)
  b(0x685647,x,0,z,w+.026,.094,d+.026)
 }
 const frame=(x,z,w,clr=blue)=>{
  for(const i of [-1,1])b(clr,x+i*(w/2+.043),.001,z,.086,2.245,.202)
  b(clr,x,2.19,z,w+.18,.08,.204)
  b(paper,x,2.27,z,w+.18,C-2.27,.135,0,true)
  b(steel,x,.004,z,w,.014,.14)
 }
 const casement=(x,z,w,y=.85,high=C-.22)=>{
  b(paper,x,0,z,w,y,.116,13,true)
  b(white,x,y,z,w,.064,.23)
  b(paper,x,high,z,w,C-high,.11)
  for(let i=-2;i<=2;i++)b(white,x+(w-.04)*i/4,y,z,.049,high-y,.105)
  for(const h of [y+.04,high-.46,high])b(white,x,h,z,w,.044,.09)
  hit(x,z,w,.11,0,C)
 }
 const radiator=(x,z)=>{
  b(steel,x,.12,z,.77,.57,.089)
  for(let j=-5;j<=5;j++)b(0xa99885,x+.073*j,.078,z,.047,.66,.146)
  for(const s of [-1,1])b(steel,x+s*.42,.17,z,.058,.48,.041)
 }
 const tap=(x,z,sign=1)=>{
  post(steel,x,.83,z,.023,.205)
  b(silver,x,1.012,z-sign*.068,.052,.039,.183)
  b(steel,x,.964,z-sign*.15,.044,.063,.044)
  b(silver,x,1.06,z,.12,.033,.034)
 }
 function sinks(z,n=2,sign=1,x=0){
  b(0x95989a,x,.66,z,n*.91,.135,.57,0,true)
  b(white,x,.788,z,n*.91,.054,.61)
  b(silver,x,1.08,z+sign*.29,n*.91,.86,.052)
  for(let j=0;j<n;j++){
   const u=x+(j-(n-1)/2)*.91
   b(0xd4d6d6,u,.842,z,.54,.014,.372)
   b(0xafb9bc,u,.855,z,.424,.014,.29)
   b(0x838e93,u,.869,z,.08,.004,.065)
   tap(u,z+sign*.211,sign)
   label(12,u,1.09,z+sign*.256,.897,.83,sign>0?PI:0)
  }
 }

 // D030–062 / F132–166. Two modular banks, two desks and wardrobes per side.
 begin('bay')
 slab(0,A*.5,4,A)
 for(const s of [-1,1])wall(1.45*s,A,1.11,.127)
 frame(0,A,1.79)
 b(0xaeb1af,0,C-.12,.19,4,.12,.34)
 b(0xb33e32,0,C-.112,.57,4,.071,.07)
 b(white,0,C-.112,.877,4,.055,.06)
 b(silver,0,C-.16,.65,.033,.052,.74)
 b(0xaaa6a0,1.69,C-.19,.645,.04,.172,.032)
 light(-1,1.02,.94,true)
 b(0x204864,-1.33,1.55,A-.092,.41,.13,.037)
 b(0xf5f4eb,-1.33,1.59,A-.113,.24,.03,.012)
 b(white,.97,1.05,A-.103,.13,.158,.048)
 begin('passage')
 slab(0,4.198,4,8.396)
 for(const s of [-1,1])b(paper,1.94*s,0,4.819,.087,C,7.24,13,true)
 b(paper,0,0,8.317,4,C,.13,13,true)
 light(0,3.27,1.29)
 begin('sleep')
 slab(0,3.86,4,5.14)

 for(const s of [-1,1]){
  b(0xf6f4eb,s*1.962,0,3.86,.074,C,5.14,0,true)
  b(0x8c8982,s*1.913,0,3.86,.024,.124,5.14)
 }
 // Dark base gasket at the foot of the jamb and wall-mounted fittings.
 b(steel,1.33,1.07,1.409,.182,.054,.03)
 b(trim,-1.584,2.29,1.407,.43,.087,.064)
 for(let j=-1;j<=1;j++)b(steel,-1.58+.138*j,2.21,1.456,.027,.102,.042)
 b(white,.85,1.15,1.393,.125,.176,.05)
 light(0,3.95,1.31)
 for(const s of [-1,1]){
  const X=1.43*s
  hit(s*1.509,4.149,.9,4.23,0,2.23)
  for(let j=0;j<2;j++){
   const z=3.108+j*2.078,dir=j===0?1:-1
   b(0xa09584,X,1.703,z,.992,.08,2.055)
   b(linen,X,1.78,z,.967,.068,2.04,3)
   // Project the bedding slightly beyond the desk, without narrowing floor access.
   b(0xd2dce1,s*1.433,1.851,z,.975,.095,2.032)
   b(j?0xa3bcc9:0xa8b3ac,s*1.433,1.942,z-dir*.297,.937,.057,1.376)
   b(white,s*1.349,1.942,z+dir*.719,.949,.133,.428)
   b(white,s*.931,1.66,z,.068,.15,2.055)
   b(0xbfb7a3,X,1.666,z,.86,.052,2.05)
   for(const k of [-1,1]){
    b(white,s*.965,0,z+k*1.017,.061,2.15,.05)
    b(white,s*1.88,0,z+k*1.017,.053,2.15,.05)
    b(white,X,2.11,z+k*1.017,1,.05,.05)
   }
   const desk=z-dir*.386,locker=z+dir*.65
   b(0x8c8578,s*1.883,.03,desk,.053,1.66,1.25)
   b(oak,s*1.568,.751,desk,.694,.058,1.248,3)
   b(0xb49768,s*1.24,.721,desk,.082,.049,1.24)
   b(linen,s*1.763,1.32,desk,.313,.04,1.25,3)
   b(white,s*1.71,.04,desk-dir*.586,.368,1.62,.052)
   b(oak,s*1.568,.05,desk-dir*.452,.68,.676,.32,3)
   for(let i=0;i<3;i++){
    b(linen,s*1.216,.08+i*.211,desk-dir*.456,.036,.193,.29)
    b(steel,s*1.19,.219+i*.211,desk-dir*.456,.025,.026,.12)
   }
   b(oak,s*1.529,.032,locker,.76,1.633,.714,3)
   b(linen,s*1.139,.078,locker,.031,1.523,.676,3)
   b(steel,s*1.116,.91,locker-dir*.198,.039,.15,.029)
   b(0x806949,s*1.122,.617,locker,.023,.014,.67)
   for(let q=0;q<3;q++)b(0xa69270,s*1.117,1.47-q*.042,locker,.028,.015,.22)
   // Yellow backed study chair, under-desk steel sled and shelf.
   for(let i=0;i<6;i++){
    const h=.19+((i+2*j)%4)*.043
    b([0x406366,0x9c4d3b,0xe3dbbf,0x3d526d,0xb98848,0xddd3bd][i],s*1.74,1.34,desk+dir*(i*.064-.424),.249,h,.057)
   }
   const chair=desk+dir*.058
   for(const t of [-1,1]){
    b(steel,s*1.179,.013,chair+t*.181,.448,.025,.025)
    b(steel,s*1.117,.03,chair+t*.181,.025,.812,.025)
    b(steel,s*1.371,.03,chair+t*.181,.025,.393,.025)
   }
   b(0xe1b144,s*1.18,.422,chair,.604,.042,.404)
   b(0xdeb557,s*1.11,.633,chair,.048,.192,.397)
   // Ventilated guard, tubular guard extension and six anti-slip ladder treads.
   const L=z-dir*.674
   b(0x8f8878,s*.94,1.675,z,.022,.048,1.93)
   b(white,s*.936,2.122,z+dir*.244,.051,.051,1.559)
   b(linen,s*.936,1.826,z+dir*.245,.039,.274,1.506,4)
   b(blue,s*.901,1.898,z+dir*.251,.028,.112,.132)
   for(const k of [-1,1])b(white,s*.98,0,L+.245*k,.052,2.159,.047)
   for(let i=0;i<6;i++){
    b(0xe4e4e0,s*1.014,.234+.276*i,L,.171,.052,.482)
    b(0x82a4a6,s*.981,.286+.276*i,L,.07,.006,.41)
   }
  }
 }
 begin('shortEnd')
 wall(0,6.376,4,.125,0xece7de)
 begin('annex')
 // Scene 38. Shared washroom replaces the cubicle previously placed in every room.
 slab(0,7.929,4,3.012,1)
 for(const s of [-1,1]){
  b(paper,s*1.952,0,7.94,.092,C,3.06,0,true)
  b(0x8c8982,s*1.899,0,7.94,.024,.121,3.06)
  b(ink,s*1.13,0,8.064,.087,C,.096)
  b(paper,s*1.55,0,8.064,.75,.885,.119,13,true)
  b(steel,s*1.55,.883,8.064,.773,.043,.159)
  hit(s*1.551,8.064,.766,.127,0,C)
 }
 b(white,-.58,2.435,7.831,1.04,.334,.269)
 b(0x787d7b,-.58,2.452,7.689,.947,.048,.028)
 b(ink,0,2.365,8.064,3.94,.083,.087)
 radiator(-1.535,7.798)
 casement(0,9.365,3.906)
 light(0,7.031,1.36)
 begin('portal')
 slab(0,3.22,4,6.44)
 for(const side of [-1,1]){
  b(paper,1.944*side,0,3.841,.104,C,5.034,13,true)
  b(0xd7ae84,1.877*side,.065,3.841,.045,1.015,5.034,3)
  b(ink,1.848*side,1.078,3.841,.036,.04,5.034)
 }
 for(const z of [.68,3.26,5.89])light(0,z,1.29,true)
 begin('liftBack')
 slab(0,3.479,4,6.958)
 for(const s of [-1,1])b(paper,s*1.93,0,4.115,.11,C,5.658,13,true)
 wall(0,6.994,4,.127)
 light(0,3.57,1.17)
 begin('serviceHall')
 slab(0,4.193,4,8.387)
 for(const s of [-1,1])b(paper,1.941*s,0,4.797,.104,C,7.042,13,true)
 casement(0,8.315,3.906);light(0,3.91,1.272)
 radiator(-1.193,8.107)
 for(const type of ['bath','utility','laundry','bathGround','laundryGround']){
  begin(type)
  const divided=type.endsWith('Ground'),central=type==='utility'
  slab(0,4.182,4,8.364,2)
  if(!divided&&!central)wall(0,A,4,.127)
  else for(const side of [-1,1])wall(side*1.515,A,.971,.127)
  const bath=type.startsWith('bath')
  if(bath||divided)b(paper,1.93,0,4.798,.12,C,6.981,13,true)
  if(type.startsWith('laundry')||divided)b(paper,-1.93,0,4.798,.12,C,6.981,13,true)
  b(paper,0,0,8.271,4,C,.122,13,true)
  light(0,3.31,1.77);light(0,6.777,1.437,true)
  if(!central&&divided||central){
   frame(0,A,2.002)
   label(bath||central?8:9,0,2.424,A-.095,1.171,.325,PI)
  }
  b(0x77908c,0,.01,8.19,3.84,.114,.043)
  for(let i=0;i<3;i++)b(0x9fb5b1,0,.468+i*.503,8.19,3.85,.019,.031)
  if(bath){
   // Keep the front of both cubicles clear. In the ground-floor unit the basin runs along the side wall.
   for(const side of [-1,1]){
    const X=side*.96
    b(steel,side*1.836,.03,6.024,.084,2.089,.087,0,true)
    b(0x86abae,side*1.619,.174,6.024,.402,1.773,.063,0,true)
    b(0x405956,side*1.376,.048,6.024,.058,2.03,.098)
    b(steel,X,2.048,6.024,1.935,.073,.077)
    for(const d of [-1,1])b(silver,side*1.618,.951+d*.084,5.975,.156,.048,.061)
    b(0x456d73,X,2.132,6.024,.592,.337,.041)
    if(side===-1){
     post(steel,X,.781,8.115,.034,1.431)
     b(silver,X,2.154,7.92,.074,.057,.442)
     b(silver,X,2.087,7.717,.291,.062,.233)
     b(0x728d90,X,2.07,7.717,.261,.024,.215)
     b(steel,X,.916,8.056,.512,.081,.092)
     for(const k of [-1,1])b(k===1?0xab4834:0x3b739b,X+k*.19,.95,7.985,.079,.042,.066)
     b(0x44545a,X,.01,7.754,.287,.017,.241)
     for(let j=-2;j<=2;j++)b(steel,X+j*.057,.032,7.75,.023,.012,.218)
     b(steel,-1.825,1.506,6.931,.093,.042,.682)
     b(0x96c5cf,-1.824,1.549,6.986,.099,.198,.119)
    }else{
     b(white,X,.04,7.453,.599,.119,.756)
     b(0x668183,X,.16,7.453,.36,.017,.62)
     b(white,X,.776,8.079,.826,.537,.211,0,true)
     post(steel,X,.179,8.054,.038,.609)
    }
   }
   b(0x94b9bc,0,.01,7.117,.085,2.06,2.214,0,true)
   b(steel,0,.042,6.024,.102,2.089,.093)
   if(divided){
    b(white,1.548,.74,3.614,.677,.114,2.516,13,true)
    for(const z of [3.05,4.17]){
     b(0x91a6a4,1.557,.855,z,.412,.02,.79)
     b(0x536771,1.557,.876,z,.091,.017,.127)
     post(silver,1.804,.856,z,.031,.24)
     b(silver,1.682,1.064,z,.283,.052,.057)
     label(12,1.845,1.178,z,1.07,.87,-PI/2)
    }
   }
  }else if(central){
   sinks(7.794,3)
   b(0x64817f,0,.673,8.037,3.76,.049,.217)
   for(const x of [-.91,0,.91]){
    b(0x828e8d,x,.072,7.865,.083,.612,.105)
    b(white,x,.827,7.541,.888,.069,.085)
    for(const d of [-1,1])b(white,x+d*.348,.839,7.791,.068,.047,.478)
   }
   for(const x of [-1.38,1.38])b(0xe0e6e2,x,1.433,8.066,.221,.353,.174)
   b(0xeaf5fd,0,2.139,8.012,2.888,.066,.102)
  }else for(const x of [-1.152,0,1.152]){
    b(white,x,.045,7.667,1.017,1.067,.788,0,true)
    label(5,x,.1,7.259,.989,.962,PI)
    b(steel,x,1.107,7.71,.894,.016,.592)
    b(blue,x,.919,7.244,.769,.108,.044)
    b(0x5bc7ce,x+.206,.945,7.212,.185,.064,.016)
    post(silver,x,1.115,8.089,.036,.378)
    b(steel,x,1.473,8.045,.087,.057,.155)
  }
 }
 begin('stair')
 for(let j=0;j<2;j++)for(let i=0;i<S.steps;i++){
  const t=j?S.steps-1-i:i
  const z=S.stairStart+(t+.5)*S.run/S.steps,x=j?13:11,y=(i+1+j*S.steps)*H*.5/S.steps
  b(0xc3b8ae,x,y-.287,z,1.94,.287,.302)
  b(0xe6d9cc,x,y-.025,z,1.944,.024,.311)
  b(0x827d79,x,y+.001,z+(j?.104:-.104),1.846,.005,.035)
  const X=j?12.073:11.927
  post(steel,X,y,z,.018,.925)
  b(steel,X,y+.915,z,.064,.049,.325)
  b(steel,X,y+.856,z+(j?1:-1)*.078,.051,.138,.054)
  for(let k=0;k<5;k++)b(0x667678,X,y+.826+k*.0323,z+(j?-1:1)*(k-2)*.061,.078,.077,.074)
 }
 b(0xcdc4bd,12,H*.5-.226,5.404,3.91,.226,1.892,1)
 begin('eastStop')
 wall(3,1.407,1.82,.125)
 begin('top')
 wall(10.995,A,1.947,.124)
 b(paper,12,C,3.841,3.95,.098,5.17)
 begin('east')
 slab(2,0,4,2.59)
 wall(2,-1.29,4,.15)
 for(const x of [.05,3.95])wall(x,3.844,.102,5.135)
 wall(2,6.36,4,.14)
 hit(2,2.961,.122,3.18,0,H)
 begin('end')
 b(paper,0,0,0,.154,C,2.636,13,true)
 radiator(-.118,0)
 label(11,-.079,2.343,0,.792,.327,-PI/2)
 if(!draw)return models

 models.finish=()=>{
  const material=v.roomMaterial=new T.MeshBasicMaterial({map:paints(floors),vertexColors:true})
  material.map.anisotropy=4
  const batches=[]
  for(const [name,model] of Object.entries(models)){
   if(!model.buf)continue
   const g=new T.BufferGeometry(),d=model.buf
   for(const [attr,arr,size] of [['position',d.p,3],['normal',d.n,3],['color',d.c,3],['uv',d.uv,2]])g.setAttribute(attr,new T.Float32BufferAttribute(arr,size))
   g.setIndex(d.idx);g.computeBoundingSphere()
   const o=new T.InstancedMesh(g,material,name==='bay'?190:name==='sleep'||name==='annex'?38:24)
   o.count=0;o.frustumCulled=false;o.visible=false
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   v.scene.add(o)
   batches.push({name,o,list:model.placements})
   model.buf=null
  }
  const matrix=new T.Matrix4()
  v.dynamic.push(()=>{
   const {x,y,z}=v.camera.position
   for(const {name,o,list} of batches){
    o.count=0;o.visible=false
    if(x<95||x>273||y>26||z< -109||z>227)continue
    for(const {home,mask,X,Z,sx,sz,slope} of list){
     const dx=x-X,dz=z-Z
     if(/^(bath|utility|laundry)/.test(name)&&(abs(dx)>15||abs(dz)>15))continue
     if(abs(dz)>28||abs(dx)>135||(name==='sleep'||name==='annex')&&abs(dx)>15||name==='closed'&&abs(dx)>40)continue
     const inside=home.inside(x,z,1.8)
     if(!inside&&(abs(dx)>19||abs(dz)>29||y>5.2))continue
     const side=sz*(dz-slope*dx)
     if((name==='sleep'||name==='annex')&&side< -2.1)continue
     if(!inside&&name==='bay'&&abs(dx)>42)continue
     const level=home.level(y-1.45)
     for(let n=0;n<6;n++){
      if(!(mask&1<<n)||o.count>=o.instanceMatrix.count)continue
      if(n!==level&&(name==='sleep'||name==='annex'||name==='closed'||name==='bay'||abs(n-level)>1||dx>21))continue
      matrix.set(sx,0,0,X, 0,home.scale,0,S.sill+home.height*n, slope*sx,0,sz,Z, 0,0,0,1)
      o.setMatrixAt(o.count++,matrix)
     }
    }
    if(o.count){o.visible=true;o.instanceMatrix.needsUpdate=true}
   }
  })
 }
 return models
}

