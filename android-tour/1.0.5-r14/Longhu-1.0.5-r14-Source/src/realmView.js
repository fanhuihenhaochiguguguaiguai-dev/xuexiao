import * as T from 'three'
import {makeForm} from './forms'
import {spells} from './mirage'
import {random,clamp} from './space'
const {sin,cos,max,min,PI}=Math
function effects(root){
 const obj=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),d=new T.Vector3()
 function batch(geometry,capacity,opacity=1,glow=false){
  const mat=new T.MeshBasicMaterial({color:0xffffff,transparent:opacity<1,depthWrite:opacity===1,opacity,blending:glow?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide})
  const m=new T.InstancedMesh(geometry,mat,capacity)
  m.frustumCulled=false;m.count=0;root.add(m)
  return m
 }
 const ray=batch(new T.CylinderGeometry(.81,.018,1,7),42,.76,true)
 const orb=batch(new T.IcosahedronGeometry(1,1),42)
 const parts=batch(new T.BoxGeometry(),504)
 const ring=batch(new T.RingGeometry(.966,1,36),14,.83,true)
 const shells=batch(new T.IcosahedronGeometry(1,2),14,.22,true)
 const mist=batch(new T.SphereGeometry(1,10,7),24,.46)
 const halo=batch(new T.TorusGeometry(1,.016,5,54),4,.83,true)
 const arc=batch(new T.CylinderGeometry(.76,1,1,6),188,.86,true)
 const trail=batch(new T.IcosahedronGeometry(1,0),280,.34)
 const flare=batch(new T.CylinderGeometry(.02,.16,.72,8),42)
 const stone=batch(new T.DodecahedronGeometry(1),790)
 const smoke=batch(new T.IcosahedronGeometry(1,1),170,.27)
 const panels=batch(new T.BoxGeometry(),185)
 const all=[stone,smoke,panels,trail,flare,ray,orb,parts,ring,shells,mist,halo,arc]
 function put(m,c,x,y,z){
  if(m.count>=m.instanceMatrix.count)return
  obj.position.set(x,y,z);obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,color.set(c))
 }
 const rng=random(823)
 const chips=Array.from({length:32},()=>({x:rng()*2-1,y:rng()*2-1,z:rng()*2-1,s:rng(),a:rng()*9}))
 return s=>{
  const {shots,marks}=s.realm
  for(const m of all)m.count=0
  const storm=s.realm.storm
  if(storm){
   const {x,y,z,born,strikes}=storm,t=s.clock-born
   const u=clamp(min(t*4.8,(2.67-t)*1.9),.002,1)
   const height=y+min(12,5.4+.183*Math.hypot(x-s.hero.x,z-s.hero.z))
   for(let j=0;j<21;j++){
    const a=j*2.4+t*.73,r=(.69+j%5*1.462)*u
    obj.rotation.set(0,a,0);obj.scale.set(2.39*u,(1+.43*sin(a))*u,2.19*u)
    put(mist,j%2?0x2a6b79:0x356680,x+r*cos(a),height+.59*cos(2*a),z+r*sin(a))
   }
   for(let j=0;j<4;j++){
    obj.rotation.set(-PI/2+.16*sin(t*5+j),.09*cos(t*6+j),0)
    obj.scale.setScalar(u*(6.64+.46*j))
    put(halo,j%2?0x6beee8:0xf2cd6b,x,height-.826-.23*j,z)
   }
   for(let j=0;j<69;j++){
    const a=j*2.4,r=7.86*((j*.537)%1)**.5*u,h=height-1.14-((t*1.3+j*.716)%1)*(height-y+2.1)
    obj.rotation.set(.18,0,.14)
    obj.scale.set(.024*u,.718*u,.024*u)
    put(arc,0x94e7fc,x+r*cos(a),h,z+r*sin(a))
   }
   for(const q of strikes){
    const a=s.clock-q.time
    if(a>.484)continue
    let X=q.x,Y=q.y,Z=q.z
    for(let i=1;i<=18;i++){
     const k=i/18,w=Math.max(.028,.208*(1-a/.484))
     const A=q.x+sin(43*i+q.x)*1.12*k**.44,B=q.y+k*(height+.24-q.y),C=q.z+sin(q.z+24*i)*k**.44
     d.set(A-X,B-Y,C-Z)
     obj.scale.set(w,d.length()+.1,w)
     obj.quaternion.setFromUnitVectors(up,d.normalize())
     put(arc,i%3?0x80fff8:0xffedc1,(X+A)/2,(Y+B)/2,(Z+C)/2)
     X=A;Y=B;Z=C
    }
   }
  }
  for(const q of shots){
   const g=spells[q.type],len=min(q.d,g.size*21)
   d.set(q.dx,q.dy,q.dz)
   obj.quaternion.setFromUnitVectors(up,d)
   if(s.realm.cloud||s.realm.ruins){
    if(q.type===1){
     obj.scale.setScalar(1);put(flare,0xff6a41,q.x,q.y,q.z)
     for(let k=0;k<min(16,q.d*2.7);k++){
      const r=.086+k*.019
      obj.scale.setScalar(r)
      put(trail,k<3?0xffde71:0xf4e6ce,q.x-q.dx*k*.37,q.y-q.dy*k*.37+.09*sin(k),q.z-q.dz*k*.37)
     }
    }else if(q.type===0){
     for(let k=0;k<7;k++){
      const a=k*.9+s.clock*12,r=.09+.009*q.d
      obj.scale.setScalar(r)
      put(trail,k%2?0x70fff2:0xb6ffee,q.x+cos(a)*r*1.7,q.y+sin(a)*r*1.7,q.z+k*.14)
     }
    }
   }
   obj.scale.set(g.size,g.size*1.61,g.size)
   put(orb,g.color,q.x,q.y,q.z)
   obj.scale.set(g.size*1.23,len,g.size*1.23)
   put(ray,g.color,q.x-q.dx*len*.5,q.y-q.dy*len*.5,q.z-q.dz*len*.5)
  }
  for(const h of marks){
   const t=s.clock-h.time
   if(t>1.32)continue
   const c=spells[h.type].color,r=h.r
   if(t<.48){
    const size=r*(1-(1-t/.48)**3)
    obj.scale.setScalar(size);put(shells,c,h.x,h.y,h.z)
    obj.quaternion.setFromUnitVectors(d.set(0,0,1),new T.Vector3(h.dx,h.dy,h.dz))
    obj.scale.setScalar(size*1.451)
    put(ring,c,h.x-h.dx*.44,h.y-h.dy*.44,h.z-h.dz*.44)
   }
   for(const a of chips){
    const speed=(1.4+a.s)*r*t,sz=r*(.022+a.s*.046)*(1-t/1.32)
    obj.rotation.set(a.a+9*t,a.a*t*4,a.x*14*t)
    obj.scale.set(sz,sz*.737,sz*1.53)
    put(parts,a.s>.51?c:a.s>.28?0x284257:0xfff2c4,h.x+(a.x-h.dx*.75)*speed,h.y+(.82+a.y-h.dy*.71)*speed-5*t*t,h.z+(a.z-h.dz*.75)*speed)
   }
  }
  const ruins=s.realm.ruins
  if(ruins){
   for(const a of ruins.puffs){
    const t=s.clock-a.t
    if(t>2.85)continue
    for(let j=0;j<6;j++){
     const p=chips[j+14],start=.075*j,u=(t-start)/2.4
     if(u<0||u>1)continue
     const size=a.r*(.21+p.s*.34+u*.53)*(1-u**3)
     obj.scale.set(size*1.25,size,size);obj.rotation.set(p.a,u*2,p.a-u)
     put(smoke,u<.09?0xff9945:u>.43?0xa4998c:0x504948,a.x+p.x*size*1.47,a.y+p.y*size*.72+u*3,a.z+p.z*size*1.4)
    }
    for(let j=0;j<13;j++){
     const p=chips[j],speed=a.r*(.5+p.s),w=(.21+p.s*.62)*Math.min(1,(2.85-t)*2)
     const height=.11*w,fall=a.y+(p.y+.31)*speed*t-8.7*t*t,age=fall>0?t:Math.max(0,((p.y+.31)*speed+Math.sqrt(((p.y+.31)*speed)**2+34.8*a.y))/17.4)
     obj.rotation.set(fall>0?age*5+p.a:.05,p.a+age*4,fall>0?age*3:.07)
     obj.scale.set(1.43*w,height*2,w*(.55+p.s))
     put(j%3?panels:stone,j%5===1?0x416277:j%2?0x867c6c:0xdbd1be,a.x+p.x*speed*age,Math.max(.13+height,fall),a.z+p.z*speed*age)
    }
   }
   for(const {x,z,k} of ruins.wreck){
    obj.rotation.set(.1,k%18,.19)
    obj.scale.set(.5+k%8*.076,.13+k%5*.046,.5+k%4*.14)
    put(stone,k%3?0x827b71:0x424959,x,.13,z)
   }
  }
  for(const m of all)if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 }
}
export function realmView(v){
 const models=[]
 let root,fx
 return (s,range)=>{
  const b=s.realm
  if(!b||s.menu){if(root)root.visible=false;return}
  if(!root){
   root=new T.Group();v.scene.add(root)
   fx=effects(root)
  }
  root.visible=true
  const p=s.hero,i=b.id
  if(i!==1&&!models[i]){
   models[i]=makeForm(i);root.add(models[i].root)
  }
  for(const [j,m] of models.entries())if(m)m.root.visible=i===j&&range>(i===2?2.55:3.3)
  const m=models[i]
  if(m){
   m.root.position.set(p.x,p.y,p.z);m.root.rotation.order='YXZ'
   m.root.rotation.set(0,-p.yaw,0)
   m.act(s.clock,p,b,s)
  }
  fx(s)
 }
}
