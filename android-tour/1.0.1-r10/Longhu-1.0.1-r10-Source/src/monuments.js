import * as T from 'three'
import {frame} from './campusKit'
import {PI,tau,cos,sin,abs} from './space'

// Static stone and bronze sculptures. Profiles are hand fits, not surveyed geometry.
function sculpture(v,x,z,az,bronze){
 const {box,tag,hit}=frame(v,x,z,az)
 const stone=bronze?0x998a7b:0xd3d4d5,H=bronze?.85:1.51,W=bronze?2.65:2.3,D=bronze?1.94:1.83
 box(stone,0,H*.5,0,W,H,D,'plain',0)
 box(0xb4afa6,0,.09,0,W+.24,.18,D+.24)
 box(bronze?0x887b6e:0xf1f3f2,0,H+.044,0,W+.035,.094,D+.037)
 box(bronze?0x48423a:0xe2e2de,0,H+.15,0,W*.67,.166,D*.75)
 hit(0,0,W+.16,D+.16,H+3.3)
 tag(bronze?'范 蠡':'孔 子',0,H*.74,D/2+.007,.81,.254,0,bronze?'#fae7b7':'#af3b49')
 v.occlude(x,z,W*2.7,D*2.77,az,.128)
 if(!v.table)return
 const verts=[],cols=[],ix=[]
 function point(X,Y,Z,tone){
  verts.push(X,Y,Z);cols.push(tone,tone,tone)
 }
 function strip(start,n,j){
  const k=start+j,t=start+(j+1)%n
  ix.push(k,k+n,t,t,k+n,t+n)
 }
 // Vary sleeve depth and drapery along each ring of the garment.
 function drape(rings,folds,tone=1){
  const N=48
  for(const [i,[y,rx,rz,d,amp]] of rings.entries()){
   const start=verts.length/3
   for(let j=0;j<N;j++){
    const a=tau*j/N,f=sin(folds*a+y*1.34)+.38*cos(2*folds*a-y)
    point((rx+f*amp)*cos(a),y,d+(rz+f*amp)*sin(a),tone*(1+.105*f))
    if(i)strip(start-N,N,j)
   }
  }
 }
 const unit=new T.SphereGeometry(1,14,10),p=new T.Vector3
 function oval(X,Y,Z,A,B,C,tilt=0,pitch=0,tone=1){
  const start=verts.length/3
  for(let j=0;j<unit.attributes.position.count;j++){
   p.fromBufferAttribute(unit.attributes.position,j)
   const a=p.x*A,b=p.y*B,c=p.z*C,u=b*cos(pitch)-c*sin(pitch)
   point(X+a*cos(tilt)-u*sin(tilt),Y+u*cos(tilt)+a*sin(tilt),Z+c*cos(pitch)+b*sin(pitch),tone)
  }
  for(const k of unit.index.array)ix.push(start+k)
 }
 const Y=bronze?1.84:2.57
 drape(bronze?[[0,.66,.4,.19,.024],[.09,.73,.49,.22,.043],[.27,.67,.51,.22,.046],[.69,.572,.53,.2,.041],[.85,.55,.48,.17,.027],[.96,.41,.36,.037,.017],[1.34,.43,.32,0,.014],[1.59,.52,.265,0,.013],[1.7,.28,.18,.012,.013],[1.77,0,0,0,0]]:
 [[0,.57,.36,0,.02],[.085,.618,.414,0,.034],[.263,.539,.354,0,.035],[.91,.47,.29,0,.032],[1.36,.385,.28,0,.018],[1.52,.406,.304,0,.024],[1.91,.371,.255,0,.013],[2.23,.482,.275,0,.014],[2.343,.362,.224,0,.013],[2.46,0,0,0,0]],9)
 if(bronze){
  box(0x443d32,0,H+.63,-.26,1.43,.81,.83)
  oval(0,.85,.256,.67,.18,.475)
  oval(.39,.88,.49,.276,.665,.209,.21,1.28)
 }
 for(const s of [-1,1]){
  oval(s*.244,.084,.296,.134,.092,.28)
  oval(.407*s,Y-.626,.108,.217,.526,.238,-s*.125,.11)
  if(!bronze){
   for(let j=0;j<=5;j++){
    const t=j*.033
    oval((.336+t)*s,Y-.769+t*.74,.216+t,.058,.625-t,.165,-s*.337,.17,.81+.15*(j%2))
   }
  }else{
   oval(.398*s,.54,.535,.217,.488,.226,s*.11,-.214,.91)
   oval(.373*s,.073,.708,.148,.084,.236)
  }
  oval(.326*s,Y-.528,.315,.169,.355,.191,s*(bronze?.83:.791),-.442,.928)
  oval(.103*s,Y-.32,.462,.104,.181,.094,s*1.3,0,1.04)
  for(let j=0;j<4;j++)oval(.115*s,Y-.37+.031*j,.552,.111,.023,.018,.066*s)
  oval(.197*s,Y-.387,.237,.058,.353,.044,-s*.494)
 }
 // Hair knot, brow and moustache, in the same material as the robe.
 oval(0,Y-.125,0,.146,.27,.127)
 oval(0,Y+.047,.05,.188,.245,.194)
 oval(0,Y+.135,.004,.204,.219,.186,0,0,.933)
 oval(0,Y+.329,-.061,.114,.098,.086)
 oval(0,Y+.01,.243,.035,.081,.049,0,-.31)
 oval(0,Y-.204,.212,.13,.222,.068,0,-.234,.94)
 for(const s of [-1,1]){
  oval(.177*s,Y+.012,.073,.038,.081,.04)
  oval(.074*s,Y+.042,.215,.047,.014,.019,-.069*s,0,.62)
  oval(.074*s,Y+.076,.22,.077,.027,.024,.148*s)
  oval(.061*s,Y-.069,.251,.079,.024,.027,-s*.43)
  for(let k=0;k<3;k++)oval(s*(.014+.032*k),Y-.222,.251,.02,.21-k*.026,.027,.096*s,-.226)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 const obj=new T.Mesh(geo,new T.MeshPhongMaterial({color:bronze?0x584735:0xdfdfdf,specular:bronze?0x625136:0x292929,shininess:bronze?23:7,vertexColors:true}))
 obj.castShadow=true;obj.receiveShadow=true;obj.position.set(x,H+.23,z);obj.rotation.y=az
 if(bronze)obj.scale.setScalar(1.31)
 v.scene.add(obj)
 v.dynamic.push(()=>{obj.visible=obj.position.distanceToSquared(v.camera.position)<142*142})
}

export function monuments(v){
 const x=-11,z=-76,C=0xd9cfc0
 // H076: crescent landing and the five raised circular planting beds.
 for(let k=0;k<48;k++){
  const a=tau*k/48,b=a+tau/48
  const pt=(r,t,y)=>[x+cos(t)*r,y,z+sin(t)*r]
  v.tri(C,pt(6.78,a,.094),pt(6.78,b,.094),[x,.094,z])
  if(k>=16&&k<32)for(let j=0;j<4;j++){
   const r=6.68+j*.521,y=.255-.047*j
   v.tri(C,pt(r,a,y),pt(r,b,y),pt(r+.54,b,y))
   v.tri(C,pt(r,a,y),pt(r+.54,a,y),pt(r+.54,b,y))
   const t=(a+b)*.5
   v.box(0x958e80,x+(r+.535)*cos(t),y-.059,z+(r+.535)*sin(t),.046,.122,r*.145,-t)
  }
 }
 for(let i=-2;i<=2;i++){
  const X=x+5.71*cos(i*1.037),Z=z+5.71*sin(i*1.037)
  v.pole(0xd9d7cd,X,.08,Z,.75,.62,1,0,20)
  v.pole(0xf0e9dc,X,.69,Z,1.03,.143,1.03,0,20)
  v.pole(0x514731,X,.832,Z,.84,.018,0,0,20)
  v.tree(X,Z,4.92,0,0xc1e486,false,.75)
  v.world.rect(X,Z,1.77,1.77,2.41)
 }
 // H065/H076: low beds follow the meander. The west walk and the bridge share a landing.
 const path=[[-3.8,-103],[-4.2,-95],[-1,-88],[-1.43,-79],[-2.8,-68],[-4.29,-61],[-8.29,-53],[-11.2,-42],[-11.37,-37],[-7.7,-28],[-5.5,-18]]
 for(let i=1;i<path.length;i++){
  const [X,Z]=path[i-1],[U,V]=path[i],L=Math.hypot(U-X,V-Z),A=Math.atan2(U-X,V-Z)
  v.ground('plain',0xc39184,(X+U)/2,(Z+V)/2,3.32,L+.81,.048+i*.00009,A)
  for(let j=0;j<L;j+=1.12){
   const Q=Z+j*cos(A)
   if(abs(Q+38)<2.45||i===3||i===4)continue
   const P=X+j*sin(A)+2.2*cos(A)
   v.tree(P,Q,1.28+.16*cos(j),3,i%2?0xc74957:0xc1c95f,false)
  }
 }
 // Paved paths join the existing pedestrian bridge and the central avenue.
 v.ground('paver',0xefe0d1,-4.72,-76,6.68,3.27,.051)
 v.ground('paver',0xefe0d1,-15.74,-38,8.98,4,.056)
 // Narrow red and yellow mixed borders follow the bank, clear of the crossing.
 for(const sign of [-1,1]){
  for(let k=0;k<=67;k++){
   const Z=-103+k*1.222
   if(abs(Z+38)<3.4||sign===1&&abs(Z+76)<7.7)continue
   const X=sign<0?-39+1.3*sin(k*.128):Z< -55?-4.1+.91*cos(.67*k):-13.2+3.74*sin(.17*k)
   if(sign>0&&abs(X+10.32+.152*(Z+55))<2.16)continue
   v.tree(X,Z,1.41+.25*cos(k*1.2),3,k%9<5?0xb43c51:0xf4e886,false)
   if(k%6===3&&!v.world.test(X,Z,.78))v.tree(X,Z,5.43+1.2*sin(k),k%2,0xcbea96)
  }
 }
 for(let k=0;k<=13;k++){
  const a=k*.192+.31,X=-10.85+11.42*cos(a),Z=-74-13.27*sin(a)
  if(X<-12&&Z>-86)continue
  v.tree(X,Z,5.75+.86*cos(k*3),k%3,k%2?0xe26b67:0xeae584)
 }
 sculpture(v,x,z,-PI/2,true)
 // The return behind the standing monument is a solid panel, not a glazed window.
 v.box(0xe5e4e5,37.14,4.176,92.798,7.9,8.352,.391,0,'grid')
 v.world.rect(37.14,92.798,7.9,.391,8.352)
 sculpture(v,37,96,0,false)
 v.ground('grass',0xcad285,30.8,95,7.36,4.73,.056)
 v.tree(31.4,94.82,7.61,0,0xceefa6)
}
