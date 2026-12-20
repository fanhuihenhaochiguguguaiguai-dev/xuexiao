import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {AnimationMixer,Vector3} from 'three'
// Project the existing equipment rig once. Mid stance is frame zero in both clips.
// The packed channels are knee, ankle, elbow and wrist height/depth for each side.
export function bakeMotion({scene,animations}){
 const body=clone(scene),mixer=new AnimationMixer(body),bones={},p=new Vector3()
 body.traverse(b=>{if(b.isBone)bones[b.name.replace(/^mixamorig:?/,'')]=b})
 const count=48,fields=['Leg','Foot','ForeArm','Hand']
 const clips=['Walk','Run'].map(name=>{
  const clip=animations.find(c=>c.name===name)
  mixer.stopAllAction();mixer.clipAction(clip).play()
  const rows=new Float32Array(count*17)
  for(let j=0;j<count;j++){
   mixer.setTime(clip.duration*j/count);body.updateMatrixWorld(true)
   let k=j*17
   rows[k++]=p.setFromMatrixPosition(bones.Hips.matrixWorld).y
   for(const side of ['Left','Right'])for(const key of fields){
    p.setFromMatrixPosition(bones[side+key].matrixWorld)
    rows[k++]=p.y;rows[k++]=p.z
   }
  }
  return rows
 })
 mixer.stopAllAction();mixer.uncacheRoot(body)
 const pose=new Float32Array(17)
 return g=>{
  const f=g.phase*count,j=Math.floor(f),u=f-j
  const a=j*17,b=(j+1)%count*17
  for(let i=0;i<17;i++){
   const x=clips[0][a+i]*(1-u)+clips[0][b+i]*u
   const y=clips[1][a+i]*(1-u)+clips[1][b+i]*u
   pose[i]=x+(y-x)*g.run
  }
  return pose
 }
}
