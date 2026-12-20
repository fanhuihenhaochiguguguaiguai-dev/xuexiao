import {frame} from './campusKit'
import * as T from 'three'
// Four lanes in the existing vestibule. The clear central route follows the outer door.
export function access(v,h,g){
 const w=v.world,sign=g.side,cx=g.x,cz=g.z-sign*(g.r.j===2?1.69:g.r.j===19?1.41:1.51)
 const f=frame(v,cx,cz,-Math.atan(g.slope),0,h,1)
 const W=h.pitch*3
 f.box(0xe4dfd3,0,.404,0,W,.15,3.34,'tiles13')
 f.box(0xf1eddf,0,3.48,0,W,.12,3.32,'ceiling13')
 for(const u of [-1.42,1.42])f.box(0xfaffff,u,3.41,0,1.14,.028,.115,'glow')
 const posts=[-3.05,-1.83,-.61,.61,1.83]
 for(const u of posts){
  const q=frame(v,cx+u,cz+u*g.slope,0,0,h,1)
  q.box(0x667579,0,.989,0,.171,1.013,.475,'alloy13')
  q.box(0x202e37,0,1.518,0,.18,.061,.481)
  q.box(0x1d292a,0,.536,0,.196,.101,.512)
  for(const s of [-1,1]){
   q.box(0x253741,0,1.58,.142*s,.157,.09,.165)
   q.box(0x60dcef,0,1.63,.142*s,.098,.012,.113,'glow')
  }
  q.hit(0,0,.17,.48,1.16).slant=g.slope
 }
 for(const [a,b] of [[-W/2,-3.05],[1.83,W/2]]){
  const mid=(a+b)/2,f=frame(v,cx+mid,cz+mid*g.slope,0,0,h,1)
  f.box(0x739499,0,1.02,0,b-a,1.08,.079)
  f.box(0x404d51,0,1.59,0,b-a,.063,.105)
  f.hit(0,0,b-a,.11,1.14).slant=g.slope
 }
 for(let j=0;j<4;j++){
  const u=posts[j]+.61,x=cx+u,z=cz+u*g.slope
  ;(w.readers??=[]).push({x,z,g})
 }
 if(!v.table||w.readerMesh)return
 // Geometry is shared by all gates and submitted only near a building.
 const m=w.readerMesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.26,metalness:.28}),112*3)
 v.scene.add(m);m.frustumCulled=false
 const obj=new T.Object3D(),tone=new T.Color()
 v.dynamic.push(()=>{
  const p=w.walker,eye=v.camera.position
  let i=0
  function add(x,y,z,width,height,d,c){
   obj.position.set(x,y,z);obj.scale.set(width,height,d);obj.updateMatrix()
   m.setMatrixAt(i,obj.matrix);m.setColorAt(i++,tone.set(c))
  }
  for(const {x,z} of w.readers){
   if(Math.abs(eye.x-x)>35||Math.abs(eye.z-z)>34)continue
   const open=p&&p.y<2.7&&Math.abs(p.x-x)<.76?Math.min(1,Math.max(0,(2.05-Math.abs(p.z-z))*1.47)):0
   const L=.49*(1-open)
   if(L>.01)for(const s of [-1,1])add(x+s*(.515-L/2),1.08,z,L,.59,.035,0x8ebaca)
   add(x-.61,1.48,z,.185,.041,.49,open>.5?0x3bffa4:0xff8658)
  }
  m.count=i;m.visible=i>0
  if(i){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 })
}
