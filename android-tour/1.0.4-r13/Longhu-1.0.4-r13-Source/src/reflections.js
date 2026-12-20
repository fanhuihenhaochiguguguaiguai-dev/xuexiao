import * as T from 'three'
// One planar capture shared by all water. The last view-projection is retained
// between captures, so ripples and parallax don't slide with the screen.
export function reflectionPass(v){
 const {scene,renderer,sky,sun,camera}=v, target=new T.WebGLRenderTarget(384,216)
 const cam=new T.PerspectiveCamera(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4()
 const vp=new T.Matrix4(),normal=new T.Vector3(0,1,0),eye=new T.Vector3()
 const layer=4
 for(const obj of [sky,...v.forest.flatMap(x=>x.probes),...scene.children.filter(o=>o.isLight)])obj.layers.enable(layer)
 for(const m of v.blocks)if(m.castShadow&&!m.userData.lod)m.layers.enable(layer)
 cam.layers.set(layer)
 let last=-10,angle=-10,oldLight=-10
 const uniforms={mirrorVP:{value:vp},bankMap:{value:target.texture},wet:{value:0}}
 const polish={value:0}
 for(const name of ['onyx','limestone']){
  const tile=v.table[name].mat
  tile.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{mirrorVP:uniforms.mirrorVP,bankMap:uniforms.bankMap,polish})
   s.vertexShader='varying vec3 floorPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPoint=position;')
   s.fragmentShader='uniform mat4 mirrorVP;uniform sampler2D bankMap;uniform float polish;varying vec3 floorPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec4 h=mirrorVP*vec4(floorPoint,1.);
    vec2 uv=h.xy/max(.01,h.w)*.5+.5;
    vec2 cut=min(uv,1.-uv);
    float f=1.-normalize(cameraPosition-floorPoint).y;
    vec3 reflection=texture2D(bankMap,uv).rgb;
    float mask=polish*smoothstep(.02,.14,min(cut.x,cut.y));
    outgoingLight=mix(outgoingLight,reflection,mask*(.045+.275*f*f*f));
    #include <opaque_fragment>`)
  }
  tile.customProgramCacheKey=()=>'atrium-tile'
 }
 const mat=v.table.water.mat,base=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  base(s)
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform mat4 mirrorVP; uniform sampler2D bankMap; uniform float wet;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec4 proj=mirrorVP*vec4(ripple.x,.058,ripple.y,1.);
   vec2 st=proj.xy/max(.01,proj.w)*.5+.5;
   vec2 ed=min(st,1.-st);
   float weight=wet*smoothstep(.01,.095,min(ed.x,ed.y));
   vec2 wobble=vec2(sin(p.y*6.+wave+clock)*.0025,wave*.0018);
   vec3 shore=texture2D(bankMap,st+wobble).rgb;
   vec3 baseWater=outgoingLight*vec3(.68,1.,.85);
   outgoingLight=mix(baseWater,shore*vec3(.78,.89,.73),weight*(.39+.47*fresnel));
   #include <opaque_fragment>`)
 }
 return (pos,t,sight,quality)=>{
  const near=pos.x> -74&&pos.x<109&&pos.z> -110&&pos.z<232&&pos.y<31&&pos.y>.15
  const inside=pos.y>3.37&&pos.x>-24.5&&pos.x<30.5&&pos.z>25&&pos.z<79
  const level=inside?3.265:.058,activePass=inside?polish:uniforms.wet
  if(inside)uniforms.wet.value=0;else polish.value=0
  if(!near||!quality||sight.y>.39){activePass.value=0;return}
  // Swap the single capture between the indoor stone floor and the lake.
  const active=inside||v.world.water.some(o=>{
   const dx=o.x-pos.x,dz=o.z-pos.z
   return Math.abs(dz)<42&&Math.abs(dx)<o.w+41&&dx*sight.x+dz*sight.z> -o.w
  })
  if(!active){uniforms.wet.value=0;return}
  if(activePass.value&&sun.color.g===oldLight&&t>=last&&t-last<.12&&eye.distanceToSquared(pos)<2&&Math.abs(angle-camera.quaternion.y)<.08)return
  if(activePass.value&&sun.color.g===oldLight&&eye.distanceToSquared(pos)<.0001&&Math.abs(angle-camera.quaternion.y)<.0001&&Math.abs(sight.y-cam.userData.pitch)<.001)return
  angle=camera.quaternion.y;cam.userData.pitch=sight.y;eye.copy(pos);oldLight=sun.color.g;last=t
  cam.position.copy(pos);cam.position.y=level*2-pos.y
  cam.up.set(0,-1,0)
  cam.lookAt(pos.x+sight.x,cam.position.y-sight.y,pos.z+sight.z)
  cam.updateMatrixWorld()
  cam.projectionMatrix.copy(camera.projectionMatrix)
  const e=cam.projectionMatrix.elements
  plane.set(normal,-level-.017).applyMatrix4(cam.matrixWorldInverse)
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  clip.multiplyScalar(2/clip.dot(q))
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const restore=renderer.getRenderTarget(),dirty=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false
  try{renderer.setRenderTarget(target);renderer.render(scene,cam);activePass.value=1}
  finally{renderer.setRenderTarget(restore);renderer.shadowMap.needsUpdate=dirty}
 }
}
