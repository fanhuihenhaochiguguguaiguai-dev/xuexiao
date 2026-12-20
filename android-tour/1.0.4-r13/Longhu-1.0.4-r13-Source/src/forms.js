import * as T from 'three'
import {kit} from './transport'
const {PI,sin,cos,abs,min,max}=Math
const gold=0xffbd4b,bronze=0xa05c20,ivory=0xffedb5,jade=0x108c89,sea=0x06515c,teal=0x5fe8bf,
 ink=0x152734,rim=0x3e5059,steel=0xa5b9bc,cream=0xf6edcd,red=0xd63226,cyan=0x81f2ed
const point=a=>new T.Vector3(...a)
function forge(){
 const k=kit()
 const ell=(c,x,y,z,a,b,d,rx=0,ry=0,rz=0,n=12)=>k.add(c,new T.SphereGeometry(1,n,Math.ceil(n*.7)).scale(a,b,d),x,y,z,rx,ry,rz)
 const rod=(c,A,B,r,R=r,n=9)=>{
  const a=point(A),b=point(B),dir=b.clone().sub(a),g=new T.CylinderGeometry(R,r,dir.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  k.add(c,g,...a.lerp(b,.5).toArray())
 }
 const plume=(c,pts,w=.1,n=9)=>{
  const path=new T.CatmullRomCurve3(pts.map(point)),g=new T.TubeGeometry(path,n,w,6,false)
  const pos=g.attributes.position,q=new T.Vector3()
  for(let j=0;j<=n;j++){
   const C=path.getPointAt(j/n)
   for(let i=0;i<=6;i++){
    const l=j*7+i;q.fromBufferAttribute(pos,l).sub(C).multiplyScalar(1-.975*(j/n)**1.26).add(C)
    pos.setXYZ(l,q.x,q.y,q.z)
   }
  }
  g.computeVertexNormals();k.add(c,g,0,0,0)
 }
 const bake=()=>{const t=k.body();t.castShadow=true;t.material.shininess=28;t.material.specular.setHex(0x444746);return t}
 return {...k,ell,rod,plume,bake}
}
function dragonHead(){
 const {ell:e,rod,plume:h,bake}=forge()
 e(sea,0,.05,.22,.645,.598,.793)
 e(jade,0,.147,-.19,.609,.532,.664)
 e(0x67271a,0,-.232,-.801,.391,.157,.571)
 e(ivory,0,-.341,-.79,.397,.115,.591,-.13)
 e(jade,0,.048,-.732,.397,.269,.584)
 e(teal,0,.035,-1.158,.417,.207,.269)
 e(gold,0,.394,-.668,.092,.123,.326,.64)
 for(let s of [-1,1]){
  const p=(x,y,z)=>[x*s,y,z]
  e(0x1b3030,...p(.202,.144,-1.318),.076,.055,.116,-.38)
  e(ivory,...p(.344,-.115,-1.056),.042,.136,.058,-.34)
  e(0x082631,...p(.406,.157,-.652),.155,.171,.208)
  e(gold,...p(.457,.172,-.706),.114,.107,.158)
  e(ink,...p(.498,.184,-.799),.068,.082,.052)
  e(0xffffff,...p(.514,.217,-.841),.021,.023,.02)
  h(gold,[p(.111,.265,-.893),p(.444,.347,-.621),p(.651,.54,-.17),p(.819,.466,.139)],.119)
  h(teal,[p(.223,.11,-1.33),p(.602,-.247,-1.445),p(1.17,-.182,-1.12),p(1.623,.295,-.424),p(1.78,.204,.247)],.043,22)
  h(0xfde798,[p(.309,-.049,-1.219),p(.685,-.366,-.739),p(1.18,-.25,.168),p(1.57,-.475,.599)],.027,16)
  h(0xefa638,[p(.324,.502,-.012),p(.469,.788,.109),p(.646,1.154,.587),p(.984,1.453,1.197)],.121)
  h(ivory,[p(.549,.938,.331),p(.62,1.325,.326),p(.771,1.575,.424)],.071)
  h(ivory,[p(.744,1.237,.768),p(.909,1.554,.787),p(.952,1.752,.887)],.056)
  rod(bronze,p(.301,.49,-.026),p(.375,.667,.055),.16,.129)
  e(0x277a70,...p(.62,.227,.301),.162,.263,.481,-.65,s*.43)
  for(let i=0;i<7;i++){
   const a=i*.467-.94
   h([jade,teal,0x2eb495,gold][i%4],[p(.42,.05+a*.25,-.241),p(.705+.128*cos(a),a*.437,.184),p(.93-.3*abs(a),a*.536,.614),p(.872+.165*sin(a*5),a*.491+.151,1.13+.374*cos(a*4))],.144)
  }
 }
 for(let i=-3;i<=3;i++)h(i%2?0xf29c28:gold,[[i*.086,.473,-.491],[i*.104,.698,-.094],[i*.093,.941,.571],[i*.214,.756,.992]],.117)
 for(let i=-2;i<=2;i++)h(ivory,[[i*.103,-.393,-1.13],[i*.119,-.569,-.879],[i*.158,-.712,-.454],[i*.097,-.66,.124]],.065)
 return bake()
}
function dragon(group){
 const head=dragonHead()
 group.add(head)
 const f=forge()
 f.ell(jade,0,0,0,.533,.498,.531)
 f.ell(ivory,0,-.264,-.012,.427,.262,.462)
 for(let k=-4;k<=4;k++){
  const a=k*.422
  f.ell(k%2?0x14797c:0x26ad99,.445*sin(a),.432*cos(a),.026,.155,.079,.303,.18,0,-a,7)
  f.ell(k%2?0xa8c66a:teal,.443*sin(a),.422*cos(a),.142,.125,.067,.192,.18,0,-a,6)
 }
 f.plume(gold,[[0,.417,-.118],[0,.684,.062],[0,.794,.372]],.103,4)
 const piece=f.bake(),band=new T.InstancedMesh(piece.geometry,piece.material,29)
 band.castShadow=true;band.frustumCulled=false;group.add(band)
 const tail=forge()
 for(let j=0;j<12;j++){
  const a=j*PI/6,x=cos(a),y=sin(a)
  tail.plume([teal,ivory,gold][j%3],[[0,0,0],[x*.22,y*.22,.401],[x*.3,y*.41,.818],[x*.29+.21,.38+y*.603,1.63+.438*cos(4*a)]],.127)
 }
 const fan=tail.bake();group.add(fan)
 const legs=[]
 for(let j=0;j<4;j++){
  const m=forge(),s=j%2?-1:1
  m.ell(jade,.396*s,-.218,0,.168,.189,.27)
  m.rod(jade,[.39*s,-.23,0],[.806*s,-.48,.241],.152,.119)
  m.rod(teal,[.806*s,-.48,.241],[.932*s,-.81,-.163],.119,.079)
  m.ell(gold,.932*s,-.811,-.16,.145,.069,.117)
  for(let k=-1;k<=1;k++)m.plume(ivory,[[.919*s+k*.071,-.818,-.22],[.929*s+k*.127,-.843,-.345],[.94*s+k*.182,-.945,-.391]],.047,5)
  const obj=m.bake();group.add(obj);legs.push(obj)
 }
 const o=new T.Object3D()
 return (t,p,b)=>{
  const phase=t*2.32+b.travel*.084
  const curve=(j,v)=>v.set(sin(j*.331-phase)*min(1,j*.152)*(.66+j*.024),1.02+.224*sin(.368*j-phase*.76)+j*.009,j*.322-1.25)
  head.position.set(0,1.074+.162*sin(-phase*.76),-1.39)
  head.rotation.set(.061*sin(phase),.157*cos(phase),b.bank*.27)
  for(let i=0;i<29;i++){
   const size=1.03-.839*(i/29)**2.5
   curve(i,o.position)
   o.rotation.set(-.209*cos(.368*i-phase*.76),.598*cos(.331*i-phase),.132*sin(.5*i-phase))
   o.scale.set(size,size,max(.59,size));o.updateMatrix();band.setMatrixAt(i,o.matrix)
   if(i===4||i===17)for(let j=0;j<2;j++){
    const leg=legs[(i===4?0:2)+j]
    leg.position.copy(o.position);leg.rotation.copy(o.rotation);leg.rotation.x+=.391*sin(phase+i+j*PI)
   }
  }
  band.instanceMatrix.needsUpdate=true;fan.position.copy(o.position);fan.rotation.copy(o.rotation)
 }
}
function tank(group){
 const {box,rod,add,bake}=forge(),olive=0x778374,pale=0x9d9f7a,dark=0x374742
 box(dark,0,.809,0,2.319,.869,4.81,.131)
 box(olive,0,1.185,.141,3.051,.448,4.22,.096)
 box(olive,0,1.064,-2.109,3.084,.382,.993,.062,-.362)
 box(pale,0,1.211,2.144,2.55,.316,.584,.036,.202)
 for(let i=0;i<8;i++)box(ink,0,1.419,1.49+i*.11,1.293,.056,.081)
 for(let s of [-1,1]){
  box(ink,s*1.206,.471,.035,.571,.852,4.808,.195)
  for(let j=0;j<7;j++){
   const z=-2.019+j*.676
   for(const [color,x,r] of [[ink,1.47,.338],[olive,1.502,.277],[dark,1.531,.201],[pale,1.551,.091]])
    rod(color,[s*x,.411,z],[s*(x+.041),.411,z],r,r,14)
  }
  for(let i=0;i<24;i++)box(rim,s*1.21,.043,-2.218+i*.19,.736,.073,.146,.009)
  for(let j=0;j<7;j++){
   box(j%2?pale:olive,s*1.52,.952,-1.975+j*.646,.212,.485,.629,.036)
   box(dark,s*1.643,1.047,-1.975+j*.646,.049,.053,.33)
  }
  box(ivory,s*1.219,1.117,-2.614,.334,.13,.073,.017)
  box(red,s*1.117,1.207,2.471,.224,.144,.081)
 }
 add(dark,new T.CylinderGeometry(1.03,1.15,.207,16),0,1.464,.091)
 group.add(bake())
 const f=forge()
 f.box(olive,0,.179,.089,2.102,.641,2.117,.19)
 f.box(dark,0,.086,1.246,1.901,.411,.49,.053)
 for(const s of [-1,1]){
  f.box(pale,s*.843,.13,-.716,.559,.582,.863,.085,0,-.343*s)
  f.box(dark,s*1.051,.166,.332,.322,.468,1.214,.051)
  for(const z of [-.219,.127,.48,.826])f.box(olive,s*1.185,.161,z,.149,.322,.26,.038)
  f.rod(ink,[s*.757,.393,.885],[s*.811,1.507,.99],.018,.009)
  f.box(cyan,s*.583,.328,-1.121,.201,.083,.064)
 }
 f.rod(dark,[0,.412,.426],[0,.613,.426],.467,.437,16)
 f.rod(pale,[0,.599,.426],[0,.651,.426],.429,.429,16)
 f.box(ink,0,.721,.206,.391,.105,.139)
 f.box(0x76ccd4,0,.721,.131,.335,.071,.03)
 const turret=f.bake();turret.position.set(0,1.506,.095);group.add(turret)
 const g=forge()
 g.box(dark,0,0,-.281,.69,.411,.792,.083)
 for(const [a,b,c,r] of [[0,.84,olive,.21],[.84,2.574,rim,.136],[1.6,1.81,pale,.179],[2.432,2.573,gold,.154],[2.579,2.936,dark,.235],[2.938,2.956,ink,.175]])g.rod(c,[0,0,-a],[0,0,-b],r,r,12)
 const barrel=g.bake();turret.add(barrel)
 return (t,p,b,s)=>{
  turret.rotation.y=p.yaw-s.yaw
  barrel.rotation.x=-Math.min(.257,s.pitch)
  barrel.position.set(0,.173,-.797+b.recoil*.368)
 }
}
function jet(group){
 const {ell,rod,box,add,bake}=forge()
 const shell=0xaabecb,blue=0x315173
 const wing=(c,path,y,d)=>{
  const shape=new T.Shape(path.map(a=>new T.Vector2(a[0],a[1])))
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:1,bevelSize:.035,bevelThickness:.044})
  add(c,g,0,y,0,PI/2)
 }
 ell(blue,0,1.06,.284,.628,.429,2.954)
 ell(shell,0,1.242,-.496,.667,.457,2.704)
 rod(shell,[0,1.178,-2.169],[0,1.109,-3.83],.452,.032,16)
 ell(ink,0,1.578,-1.154,.437,.374,1.073,-.048)
 ell(0x297498,0,1.66,-1.306,.422,.321,.915,-.093)
 box(blue,0,1.707,-.73,.852,.084,.105,.02)
 const flames=[]
 for(let s of [-1,1]){
  const mirror=list=>list.map(([x,z])=>[s*x,z])
  wing(shell,mirror([[.304,-1.677],[3.59,1.336],[3.55,1.889],[.512,1.459]]),1.231,.116)
  wing(blue,mirror([[1.197,-.729],[3.43,1.322],[3.446,1.657],[1.92,.752]]),1.303,.04)
  wing(0xffad4b,mirror([[2.984,.921],[3.19,1.108],[3.21,1.773],[2.94,1.717]]),1.325,.04)
  wing(blue,mirror([[.578,1.293],[1.213,1.392],[2.223,2.698],[2.073,2.961],[.625,2.595]]),1.255,.097)
  box(blue,s*.821,1.102,.073,.686,.617,3.342,.146)
  box(ink,s*.82,1.124,-1.622,.52,.345,.072,.046)
  box(blue,s*1.073,1.799,1.894,.109,1.652,1.058,.063,.458,0,-s*.316)
  box(gold,s*1.257,2.314,2.158,.129,.204,1.076,.046,.458,0,-s*.316)
  for(let j=0;j<6;j++)box(ink,s*.824,1.443,.19+.14*j,.468,.08,.085)
  for(const [a,b,c,r,R] of [[.97,1.938,rim,.439,.417],[1.938,2.098,steel,.429,.422],[2.1,2.38,ink,.424,.36],[2.38,2.406,cyan,.305,.311]]){
   rod(c,[s*.758,1.144,a],[s*.758,1.144,b],r,R,16)
  }
  for(let i=0;i<2;i++){
   const flame=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:i?0xa4ffff:0x258bff,transparent:true,opacity:i?.84:.44,blending:T.AdditiveBlending,depthWrite:false}))
   flame.position.set(s*.758,1.144,2.413);group.add(flame);flames.push(flame)
  }
 }
 group.add(bake())
 return (t,p,b)=>{
  group.rotation.z=b.bank;group.rotation.x=-b.lift
  for(const [i,o] of flames.entries()){
   const len=(.289+p.speed*.031)*(.89+.13*sin(t*43))*(i%2?.622:1)
   o.scale.set(.286,.286,len);o.position.z=2.35+len*.8
  }
 }
}
export function makeForm(index){
 const root=new T.Group(),act=[dragon,null,tank,jet][index](root)
 return {root,act}
}
