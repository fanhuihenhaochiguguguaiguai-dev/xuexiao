import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {C,canvas} from './render'
import {PI,depots,sin,cos,random} from './space'
const ink=0x182329,rubber=0x151b21,white=0xfffdf6,chrome=0xb4bdc0,seat=0x344751
// Convert components into a shared, single-draw vehicle body. Wheels stay articulated.
export function kit(){
 const parts=[]
 const add=(c,g,x,y,z,rx=0,ry=0,rz=0)=>{
   if(g.index)g=g.toNonIndexed()
   g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
   const rgb=new Float32Array(g.attributes.position.count*3),col=C(c)
   for(let j=0;j<rgb.length;j+=3)col.toArray(rgb,j)
   g.setAttribute('color',new T.BufferAttribute(rgb,3));g.deleteAttribute('uv')
   parts.push(g)
 }
 const box=(c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0)=>add(c,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
 const body=()=>{
   const geom=mergeGeometries(parts,false)
   const obj=new T.Mesh(geom,new T.MeshPhongMaterial({vertexColors:true,specular:0x636566,shininess:39}))
   obj.receiveShadow=true
   return obj
 }
 return {add,box,body}
}
export function wheels(){
 const {add,box,body}=kit()
 add(rubber,new T.TorusGeometry(.216,.084,9,24),0,0,0,0,PI/2)
 add(ink,new T.CylinderGeometry(.19,.19,.142,20),0,0,0,0,0,PI/2)
 for(let side of [-1,1]){
  add(chrome,new T.TorusGeometry(.152,.012,6,18),side*.077,0,0,0,PI/2)
  add(0x96a6aa,new T.CylinderGeometry(.061,.061,.038,13),side*.086,0,0,0,0,PI/2)
  for(let i=0;i<6;i++){
   const a=i*PI/3;box(0x88999b,side*.073,.093*cos(a),.093*sin(a),.03,.125,.045,0,a)
  }
 }
 return body()
}
function shuttle(v){
 const chassis=new T.Group(),{add,box,body}=kit()
 const aqua=0x15716e,strip=0xc89032
 box(ink,0,.287,0,1.48,.172,3.94,.053)
 box(white,0,.38,0,1.58,.191,3.89,.069)
 box(ink,0,.504,0,1.48,.084,3.68,.023)
 box(white,0,.67,-1.59,1.57,.704,.97,.2,-.083)
 box(aqua,0,.61,-1.96,1.58,.347,.264,.106)
 box(ink,0,.409,-2.059,1.465,.16,.096,.039)
 box(0x233238,0,.746,-2.052,1.37,.206,.102,.061)
 for(let j=0;j<4;j++)box(0x687376,0,.704+j*.032,-2.109,.61,.013,.02)
 box(ink,0,1.006,-1.33,1.48,.119,.465,.067)
 box(white,0,.69,1.645,1.58,.75,.68,.15)
 box(ink,0,.365,1.977,1.53,.113,.163,.037)
 box(aqua,0,.85,1.962,1.54,.239,.094,.047)
 box(0xefeee5,0,2.18,-.01,1.87,.14,4.15,.072)
 box(ink,0,2.095,-.01,1.769,.04,4.038)
 for(let j=-2;j<=2;j++)box(0xb3bbba,j*.28,2.25,0,.04,.018,3.86)
 for(let s of [-1,1]){
   box(0xfbf3d0,s*.507,.76,-2.105,.275,.135,.06,.031)
   box(0xec9128,s*.687,.748,-2.075,.072,.133,.052,.024)
   box(0xbd261b,s*.61,.84,2.014,.244,.199,.044,.021)
   box(0xffd798,s*.61,.866,2.039,.174,.041,.011)
   box(aqua,s*.775,.604,-1.52,.052,.372,.813,.024)
   box(aqua,s*.762,.58,1.667,.057,.301,.54)
   box(strip,s*.788,.735,1.71,.02,.042,.43)
   box(ink,s*.839,.239,.017,.19,.063,2.129,.028)
   box(chrome,s*.809,1.526,-1.48,.053,1.29,.053,0,.34)
   box(chrome,s*.793,1.363,1.748,.072,1.5,.071)
   box(chrome,s*.778,1.386,.136,.058,1.414,.06)
   box(chrome,s*.816,1.938,.14,.041,.042,3.17)
   box(ink,s*.891,1.382,-1.564,.24,.038,.038)
   box(ink,s*1.024,1.415,-1.58,.143,.25,.12,.044)
   box(0x93acb5,s*1.024,1.416,-1.516,.124,.193,.025)
   for(let z of [-1.34,1.33]){
    box(ink,s*.791,.61,z,.132,.164,.835,.058)
    for(let i of [-1,1])box(ink,s*.81,.479,z+.338*i,.103,.341,.127,.026,.43*i)
   }
 }
 for(let z of [-.57,.74]){
   box(0x263038,0,.593,z,1.43,.34,.437,.066)
   for(let side of [-1,1]){
    box(seat,.359*side,.802,z,.71,.139,.533,.064)
    box(seat,.359*side,1.084,z+.226,.692,.566,.139,.067,.143)
    box(0xada391,.359*side,1.29,z+.34,.463,.057,.049,.023)
   }
   box(chrome,0,1.43,z+.297,1.32,.043,.049)
   for(let s of [-1,1])box(chrome,.608*s,1.174,z+.313,.043,.527,.038)
 }
 box(ink,-.371,.961,-.96,.054,.528,.048,0,.61)
 add(ink,new T.TorusGeometry(.163,.018,7,23),-.371,1.163,-.873,-1.04)
 box(ink,-.371,1.153,-.87,.319,.041,.035)
 const shell=body();chassis.add(shell)
 const glass=new T.Mesh(new T.PlaneGeometry(1.597,1.139),new T.MeshPhongMaterial({color:0x7099aa,side:T.DoubleSide,specular:0xffffff,transparent:true,opacity:.23,depthWrite:false}))
 glass.rotation.x=.34;glass.position.set(0,1.55,-1.46);chassis.add(glass)
 const label=canvas(512,128,(c,w,h)=>{
  c.fillStyle='#175f63';c.fillRect(0,0,w,h);c.fillStyle='#fffce6';c.font='bold 78px sans-serif'
  c.textAlign='center';c.fillText('校园接驳',256,94)
 })
 const plate=new T.Mesh(new T.PlaneGeometry(.759,.183),new T.MeshLambertMaterial({map:label}));plate.position.set(0,.822,2.028);chassis.add(plate)
 const front=plate.clone();front.position.set(0,1.973,-1.357);front.rotation.y=PI;chassis.add(front)
 return chassis
}
export function transport(v){
 const model=shuttle(v),wheel=wheels()
 const pool=depots.map(([x,z,yaw],idx)=>{
  const node=model.clone(),wheels=[]
  const hitbox=new T.Mesh(new T.PlaneGeometry(3.11,5.92),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,depthWrite:false}))
  hitbox.rotation.x=-PI/2;hitbox.position.y=.069;node.add(hitbox)
  const light=new T.Mesh(new T.BoxGeometry(.47,.04,.032),new T.MeshBasicMaterial({color:0xf45223}))
  light.position.set(0,2.128,2.074);node.add(light)
  for(const side of [-1,1])for(const q of [-1,1]){
    const spin=wheel.clone()
    spin.position.set(.776*side,.307,q*1.33)
    node.add(spin);wheels.push(spin)
  }
  node.position.set(x,0,z);node.rotation.y=-yaw;v.scene.add(node)
  return {id:idx,x,z,yaw,speed:0,steer:0,travel:0,node,wheels,light,stop:false}
 })
 return pool
}
export function park(v){
 const rnd=random(5917),box=v.box.bind(v)
 const colors=[0xaab6c0,0x384451,0xd9dcda,0x5d2425,0x25333d,0xe4ded0,0x8f8379]
 const parked=[]
 function sedan(x,z,a,kind,shade=colors[floorRand(colors.length)]){
   parked.push({x,z,a,kind:+!!kind,shade})
   v.occlude(x,z,3.6,6.67,a)
   v.world.rect(x,z,1.947,4.55,kind?1.79:1.484,a)
 }
 function fleet(type){
  const {box:b,add,body}=kit(),height=type?.758:.509
  b(ink,0,.39,0,1.874,.229,4.385,.089)
  b(white,0,.686,0,1.929,.602,4.519,.159)
  b(0x304452,0,.911+height*.46,.206,1.792,height,type?3.361:2.868,.211)
  b(white,0,.941+height,.262,1.633,.118,type?3.014:2.257,.06)
  b(0x293336,0,.647,-2.253,.858,.291,.058)
  for(let i=-2;i<=2;i++)b(chrome,0,.645+.048*i,-2.29,.851,.009,.03)
  for(const side of [-1,1]){
   for(const t of [-1.43,1.44]){
    add(rubber,new T.CylinderGeometry(.347,.347,.182,16),side*.931,.354,t,0,0,PI/2)
    add(chrome,new T.CylinderGeometry(.206,.206,.03,12),side*1.024,.354,t,0,0,PI/2)
    add(ink,new T.CylinderGeometry(.077,.077,.039,8),side*1.033,.354,t,0,0,PI/2)
   }
   b(white,.89*side,1.134,.191,.062,height,.097)
   b(white,.956*side,1.076,-.896,.254,.114,.197,.048)
   b(0xd73d29,side*.649,.801,2.254,.488,.186,.082,.031)
   b(0xffedca,side*.649,.782,-2.251,.474,.159,.099,.046)
   for(const t of [-.15,1.051])b(chrome,.969*side,.851,t,.039,.049,.187)
  }
  const proto=body()
  const mesh=new T.InstancedMesh(proto.geometry,proto.material,parked.length)
  const o=new T.Object3D
  mesh.count=0;mesh.frustumCulled=false;v.scene.add(mesh)
  v.dynamic.push(()=>{
   const p=v.camera.position
   mesh.count=0
   for(const {x,z,a,kind,shade} of parked){
    if(kind!==type||(p.x-x)**2+(p.z-z)**2>145**2)continue
    o.position.set(x,0,z);o.rotation.y=a;o.updateMatrix()
    mesh.setMatrixAt(mesh.count,o.matrix)
    mesh.setColorAt(mesh.count++,C(shade).lerp(C(white),.25))
   }
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  })
 }
 const floorRand=n=>Math.floor(rnd()*n)
 for(let j=0;j<15;j++)if(rnd()<.79)sedan(114.6+3.25*j,276+rnd()*.4,rnd()<.44?0:PI,j%3===0)
 for(let j=0;j<8;j++)sedan(-47-j*3.36,272+rnd()*.72,.23,1)
 for(let j=0;j<7;j++)sedan(165+j*3.63,-120-rnd(),.16,j%3)
 for(const [x,z,a] of [[30.41,290,0],[-193.2,2,0],[-193.2,-7,0],[-193.2,-15,0],[-193.2,-27,0]]){
  if([-1.63,0,1.63].every(d=>!v.world.test(x,z+d,1.21)))sedan(x,z,a,1,0xf0f2f6)
 }
 for(const l of v.world.links.filter(q=>q.parking))for(const d of [-1,1])for(let j=0;j<2;j++){
  const [x,z]=l.pt(-l.W*.5-7.83,d*(6.2+3.08*j))
  if(!v.world.test(x,z,1.56))sedan(x,z,Math.atan2(l.B[0]-l.A[0],l.B[1]-l.A[1])+PI/2,j)
 }
 if(v.table){fleet(0);fleet(1)}
 // Bicycle racks, thin tubular rims are instanced together.
 const rings=new T.InstancedMesh(new T.TorusGeometry(.352,.033,5,15),new T.MeshLambertMaterial({color:0x212323}),260)
 const dummy=new T.Object3D
 let n=0
 for(let [x,z,k] of [[-36,280,6],[37,284,5],[-109,179,13],[-118,29,14],[206,80,8],[166,-59,11],[179,113,11],[18,-123,10]]){
  for(let i=0;i<k;i++){
   const xx=x+i*.88,zz=z+.44*rnd(),c=[0xe49737,0x36878a,0x414844,0xbf7549,0x526981][floorRand(5)]
   box(c,xx,.565,zz,.054,.12,.89,0,'plain',1)
   box(ink,xx,.779,zz-.47,.052,.765,.047,0,'plain',1)
   box(ink,xx,1.121,zz-.47,.512,.064,.077,0,'plain',1)
   box(c,xx,.652,zz+.33,.06,.521,.06,0,'plain',1)
   box(ink,xx,.947,zz+.34,.186,.084,.221,0,'plain',1)
   box(0x354247,xx,.913,zz-.756,.376,.209,.29,0,'plain',1)
   for(let s of [-1,1]){
    dummy.position.set(xx,.375,zz+.544*s);dummy.rotation.y=PI/2
    dummy.updateMatrix();rings.setMatrixAt(n++,dummy.matrix)
   }
  }
  v.world.rect(x+k*.44-.38,z,k*.88,1.71,1.01)
  v.occlude(x+k*.44,z,k*1.56,3.28)
 }
 rings.count=n;rings.receiveShadow=true;v.scene.add(rings)
}

