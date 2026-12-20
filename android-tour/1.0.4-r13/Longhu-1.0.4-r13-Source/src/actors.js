import {makeMascot} from './mascot'
import {PedestrianView} from './pedestrianView'
import * as T from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {V} from './render'
import {PI,cos,sin,clamp,min,ease} from './space'
const geoBox=new T.BoxGeometry()
// The sun is fixed. Project the deformed skin onto the ground in a single stencil layer,
// keeping character shadows independent from the cached district shadow map.
const shadowMaterial=new T.MeshBasicMaterial({color:0x162437,transparent:true,opacity:.47,depthWrite:false,
 side:T.DoubleSide,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp})
shadowMaterial.forceSinglePass=true
shadowMaterial.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
  vec4 worldShadow = modelMatrix*vec4(transformed,1.);
  worldShadow.xyz -= vec3(-1.424,1.,.983)*(worldShadow.y-.071);
  vec4 mvPosition=viewMatrix*worldShadow;
  gl_Position=projectionMatrix*mvPosition;
 `)
}
const yDir=V(0,1,0),quat=new T.Quaternion(),inv=new T.Quaternion(),dir=V()
function pointBone(bone,x,y,z,k){
 if(!bone)return
 bone.parent.getWorldQuaternion(inv).invert()
 dir.set(x,y,z).normalize().applyQuaternion(inv)
 bone.quaternion.slerp(quat.setFromUnitVectors(yDir,dir),k)
}
function rigPiece(bone,g,mat,x,y,z,a,b,c){
 const part=new T.Mesh(g,mat)
 part.scale.set(a,b,c);part.position.set(x,y,z)
 bone.add(part);return part
}
// Collapse rigid details following the same joint. The skeleton and materials stay shared.
function batchJoint(bone){
 const groups=new Map()
 for(const item of bone.children){
   if(!item.isMesh||item.isSkinnedMesh)continue
   const key=item.geometry.uuid+'_'+item.material.uuid
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(item)
 }
 for(const children of groups.values()){
   if(children.length<2)continue
   const {geometry,material}=children[0],mesh=new T.InstancedMesh(geometry,material,children.length)
   for(let j=0;j<children.length;j++){
    const item=children[j]
    item.updateMatrix();mesh.setMatrixAt(j,item.matrix);bone.remove(item)
   }
   bone.add(mesh)
 }
}
export class Body{
 constructor(v,kind=-1){
  this.w=v.world;
  const {scene,animations}=v.tex.actor,model=this.model=clone(scene)
  const root=this.node=new T.Group;v.scene.add(root);root.add(model)
  this.mix=new T.AnimationMixer(model)
  this.actions=['Idle','Walk','Run'].map(name=>{
   const clip=animations.find(c=>c.name===name)
   return this.mix.clipAction(clip).setEffectiveWeight(name==='Idle'?1:0).play()
  })
  this.bones={};this.skins=[]
  model.traverse(o=>{
   if(o.isBone)this.bones[o.name.replace(/^mixamorig:?/,'')]=o
   if(!o.isSkinnedMesh)return
   o.frustumCulled=false;o.receiveShadow=true
   o.material=o.material.clone()
   const m=o.material
   m.color.set(0xf6fcff);m.roughness=.61
   this.skins.push([m,m.emissive.clone()])
  })
  const torso=model.getObjectByName('vanguard_Mesh')
  if(torso){
    const shade=new T.SkinnedMesh(torso.geometry,shadowMaterial)
    shade.bind(torso.skeleton,torso.bindMatrix);shade.matrix.copy(torso.matrix)
    shade.frustumCulled=false;shade.renderOrder=3
    torso.parent.add(shade);this.silhouette=shade
  }
  const bones=this.bones
   if(kind===-2){
    this.parcel=new T.Mesh(new T.BoxGeometry(.39,.26,.31),new T.MeshStandardMaterial({color:0xb7824d}))
    this.parcel.position.set(.29,.86,-.22);root.add(this.parcel)
   }else{
   // A rescue pack and reflective strips follow the animated upper torso.
   const bag=new T.MeshStandardMaterial({color:0x314643,roughness:.91}),bright=new T.MeshStandardMaterial({color:0xe87826,roughness:.79}),tape=new T.MeshStandardMaterial({color:0xffdeb0,emissive:0x483c21})
   this.pack=bright
   rigPiece(bones.Spine2,geoBox,bag,0,-3,-15,27,32,11)
   rigPiece(bones.Spine2,geoBox,bright,0,-6,-20,23,17,6)
   rigPiece(bones.Spine2,geoBox,bag,0,-3,-23,22,10,2)
   for(let s of [-1,1]){
    rigPiece(bones.Spine2,geoBox,tape,s*9.11,4,-21,2.38,6,2)
    rigPiece(bones.Spine2,geoBox,bag,s*14,-8,-15,4.5,14,10)
    rigPiece(bones.Spine2,geoBox,bright,s*14,-3,-15,4.7,3,10.21)
   }
   rigPiece(bones.Spine2,geoBox,tape,0,-3,-24.4,6.28,1.75,.72)
   rigPiece(bones.Spine2,geoBox,tape,0,-3,-24.4,1.75,6.28,.8)
   rigPiece(bones.Spine2,geoBox,tape,0,-11,-23.21,20,1.34,.72)
  }
  batchJoint(bones.Spine2);batchJoint(bones.Head)
  this.shadow=new T.Mesh(new T.PlaneGeometry(1.33,1.62),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,opacity:.87,depthWrite:false}))
  this.shadow.rotation.x=-PI/2;this.shadow.position.y=.078;root.add(this.shadow)
  this.cast=new T.Mesh(new T.PlaneGeometry(1.02,2.58),this.shadow.material.clone())
  this.cast.rotation.order='YXZ';this.cast.rotation.x=-PI/2;this.cast.material.opacity=.68;root.add(this.cast)
  this.age=0
 }
 outfit(k){
  if(this.colorId===k)return
  this.colorId=k
  for(const [m] of this.skins)m.color.setHex([0xf6fcff,0x729feb,0x97b968,0xe87a63][k])
  this.pack?.color.setHex([0xe87826,0x20437a,0x717339,0x842e24][k])
 }
 pose(a,dt,seated=false){
  if(this.parcel)this.parcel.visible=!!a.holding
  const bones=this.bones,model=this.model
  const flight=!!a.flying,inAir=flight||a.alt>.015,ground=a.game?.07:this.w.elevation(a.x,a.z)
  const speed=inAir?0:a.speed||0
  this.age+=dt
  this.node.position.set(a.x,.046+(a.y??ground),a.z)
  this.node.rotation.y=-a.yaw
  const action=this.actions
  let running=clamp((speed-1.75)/1.58,0,1),idle=1-clamp(speed/.85,0,1)
  running=running*running*(3-2*running)
  if(seated){running=0;idle=1}
  const weights=[idle,(1-idle)*(1-running),running]
  for(let i=0;i<3;i++){
   const old=action[i].getEffectiveWeight()
   action[i].setEffectiveWeight(old+(weights[i]-old)*ease(18,dt))
  }
  // Phase-match footsteps during the walk/run blend.
  if(running>0&&running<1){
   action[2].time=action[1].time*action[2].getClip().duration/action[1].getClip().duration
  }
  action[1].timeScale=clamp(speed/1.7,.64,1.5)
  action[2].timeScale=clamp(speed/4.3,.74,1.65)
  // Remove previous additive offsets before sampling the common locomotion clips.
  if(this.original)for(let i=0;i<this.offset.length;i++)this.offset[i].quaternion.copy(this.original[i])
  this.mix.update(dt)
  if(!this.original){
   this.offset=['Spine','Spine2','Head','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'].map(n=>bones[n])
   this.original=this.offset.map(b=>b.quaternion.clone())
  }else this.offset.forEach((b,i)=>this.original[i].copy(b.quaternion))
  const s=sin(a.yaw),c=cos(a.yaw)
  const poseJoint=(b,y,f,l,k)=>pointBone(b,f*s+l*c,y,-f*c+l*s,k)
  this.node.updateMatrixWorld(true)
  model.position.set(0,0,0);model.rotation.x=0
  this.shadow.visible=!seated&&(!flight||a.y-ground<4);this.shadow.position.y=.076+ground-this.node.position.y
  if(this.silhouette)this.silhouette.visible=!seated&&ground<.09&&!flight&&!(a.x>-26&&a.x<32&&a.z>25&&a.z<79)
  this.cast.visible=(!this.silhouette||ground>.09)&&!seated&&!inAir
  this.cast.position.set(.566*(c-s),.071,-.566*(c+s));this.cast.rotation.y=a.yaw-.83
  if(seated){
   model.position.y=-.212
   for(let side of ['Left','Right']){
    const lr=side==='Left'?-1:1
    poseJoint(bones[side+'UpLeg'],-.27,.89,.15*lr,1)
    poseJoint(bones[side+'Leg'],-.91,.32,0,1)
    poseJoint(bones[side+'Arm'],-.72,.4,.16*lr,1)
    poseJoint(bones[side+'ForeArm'],.27,.96,-.14*lr,1)
   }
  }else{
   if(inAir){
    const lift=flight?.37:clamp(a.alt*2.1,0,1)
    bones.Spine.rotateX(flight?min(.47,.16+a.speed*.015):.11)
    for(const side of ['Left','Right']){
     const lr=side==='Left'?-1:1
     poseJoint(bones[side+'UpLeg'],-.65,flight?-.28:.33+.47*lr,lr*.13,lift)
     poseJoint(bones[side+'Leg'],-.63,-.93,.05,lift)
     poseJoint(bones[side+'Arm'],-.26,-.29,.93*lr,flight?.72:.41*lift)
    }
   }
   const turn=sin(a.yaw-(this.prevHeading??a.yaw))/Math.max(.016,dt)
   this.prevHeading=a.yaw
   this.lean=((this.lean||0)+ease(8,dt)*(clamp(turn*.039,-.19,.19)*running-(this.lean||0)))
   if(a.game){
    const hit=sin(Math.PI*a.stroke/.43)
    if(a.game===1){
     model.position.y=.245*hit
     for(const side of ['Left','Right']){
      poseJoint(bones[side+'Arm'],-.7+1.55*hit,.64,.11,hit)
      poseJoint(bones[side+'ForeArm'],.84,.49,0,hit)
     }
     if(a.dribble)poseJoint(bones.RightForeArm,-.56+.4*sin(this.age*16),.78,.14,.9)
    }else if(a.game===2){
     poseJoint(bones.RightUpLeg,-.42,.9,.12,hit)
     poseJoint(bones.RightLeg,-.24,.87,0,hit)
    }else{
     poseJoint(bones.RightArm,-.5+.84*hit,.62,.76-hit,.91)
     poseJoint(bones.RightForeArm,.25,.67,.69-1.6*hit,.9)
    }
   }
   bones.Spine.rotateZ(this.lean)
   bones.Spine.rotateX(.13*clamp((speed-3)/4,0,1))
  }
 }
}
export class Cast{
 constructor(v){
  this.player=new Body(v);this.peopleScene=v;this.people=new PedestrianView(v);this.clock=0
 }
 show(sim,dt,eye){
  this.clock+=dt
  const h=sim.hero,car=sim.car
  const mascot=sim.realm?sim.realm.id===1:sim.peace&&sim.campus.skin===4
  if(mascot&&!this.guest)this.guest=makeMascot(this.peopleScene)
  this.player.node.visible=false
  if(this.guest)this.guest.node.visible=false
  if(!mascot)this.player.outfit(clamp(sim.campus.skin|0,0,3))
  const avatar=mascot?this.guest:this.player
  this.active=avatar
  this.people.show(sim,this.clock,eye)
  const gear=sim.week?.gearPose
  if(this.racket)this.racket.visible=false
  avatar.node.visible=(!sim.week||!!gear)&&!sim.menu&&(!sim.realm||mascot)
  if(gear&&avatar.node.visible){
   avatar.pose(gear,dt,gear.seat>.55)
   if(gear.game>=3){
    if(!this.racket){
     const racket=this.racket=new T.Group()
     const rim=new T.Mesh(new T.TorusGeometry(.155,.012,5,24),new T.MeshPhongMaterial({color:0xff8c35}))
     rim.position.y=.56;rim.scale.y=1.17
     const grip=new T.Mesh(new T.CylinderGeometry(.013,.022,.47,9),new T.MeshPhongMaterial({color:0x183b56}))
     grip.position.y=.17;racket.add(grip,rim)
     for(let j=-2;j<=2;j++){const wire=grip.clone();wire.scale.set(.13,.64,.13);wire.position.set(j*.046,.56,0);racket.add(wire)}
     avatar.node.add(racket)
    }
    this.racket.visible=true
    avatar.node.worldToLocal(avatar.bones.RightHand.getWorldPosition(this.racket.position))
    this.racket.rotation.z=-.67+sin(Math.PI*gear.stroke/.43)*1.47
   }
   return
  }
  if(avatar.node.visible){
   if(car){
    const a=car.yaw
    avatar.pose({x:car.x-.37*cos(a)+.55*sin(a),z:car.z-.37*sin(a)-.55*cos(a),yaw:a},dt,true)
   }else avatar.pose(h,dt,!!sim.campus.seat)
  }
 }
}

