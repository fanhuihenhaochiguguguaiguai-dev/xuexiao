// A rescue projector designed for the fictional pulse interaction.
// Merge rigid colour panels once, move the light core and compression rings at runtime.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {PI} from './space'
export function projector(root){
 const unit=new T.Group,head=new T.Group
 root.add(unit);unit.add(head)
 const colors=[0x223138,0x505d5e,0xe09243,0xe6dccc,0x1c2228]
 const rigid=[],ring=[]
 const add=(geo,id,x,y,z,rot=0,parts=rigid)=>{
  const mat=new T.Color(colors[id])
  const g=geo.index?geo.toNonIndexed():geo
  const arr=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<arr.length;i+=3)mat.toArray(arr,i)
  g.setAttribute('color',new T.BufferAttribute(arr,3))
  g.rotateX(rot);g.translate(x,y,z);parts.push(g)
 }
 const box=(id,x,y,z,X,Y,Z)=>add(new T.BoxGeometry(X,Y,Z),id,x,y,z)
 box(0,0,0,.01,.127,.13,.51)
 box(4,0,-.088,.119,.081,.147,.094)
 box(1,0,.052,.024,.115,.063,.423)
 box(1,0,-.071,-.134,.122,.043,.196)
 box(2,0,.023,.21,.137,.121,.084)
 for(const s of [-1,1]){
  box(3,.066*s,.011,.074,.019,.081,.193)
  box(2,.07*s,.001,-.135,.031,.118,.149)
  box(0,.071*s,.033,.13,.018,.036,.048)
  for(let i=0;i<5;i++)box(4,.087*s,.012,-.085-i*.022,.009,.058,.012)
  box(1,.055*s,.108,.094,.024,.064,.075)
 }
 box(1,0,.148,.094,.126,.02,.075)
 for(const s of [-1,1]){
  box(0,.076*s,.044,.058,.006,.008,.156)
  box(4,.077*s,-.017,.042,.008,.023,.097)
  box(3,.081*s,.064,-.135,.012,.009,.082)
  for(let i=0;i<4;i++)box(2,.082*s,-.014,.012+i*.019,.003,.011,.008)
 }
 add(new T.CylinderGeometry(.087,.087,.23,12),4,0,0,-.276,PI/2,ring)
 for(let i=0;i<3;i++)add(new T.TorusGeometry(.092,.016,6,16),i===1?2:1,0,0,-.248-i*.068,0,ring)
 const alloy=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.48})
 for(const [node,group] of [[unit,rigid],[head,ring]])node.add(new T.Mesh(mergeGeometries(group),alloy))
 const light=new T.MeshBasicMaterial({color:0x94ecfb})
 const loop=new T.Mesh(new T.TorusGeometry(.058,.011,6,20),light)
 loop.position.z=-.401;head.add(loop)
 const led=new T.Mesh(new T.BoxGeometry(.15,.018,.095),light)
 led.position.set(0,-.019,.047);unit.add(led)
 const flare=new T.Mesh(new T.IcosahedronGeometry(.118,1),new T.MeshBasicMaterial({color:0xa8faff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 flare.position.z=-.434;head.add(flare)
 return {unit,pose(j,k,shot,pitch){
  unit.position.set(.179+.028*j,1.165+j*.202,-.339+k*1.92)
  unit.rotation.set(-.49*(1-j)-pitch*j+3.47*k,0,-.145*(1-j),'YXZ')
  head.position.z=k*1.52
  flare.visible=shot>.146
  if(flare.visible)flare.scale.setScalar(.33+(shot-.15)*9.5)
  light.color.set(shot>.136?0xf2faff:0x5acad8)
 }}
}
