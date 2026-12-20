import {officeAt} from './office'
import * as T from 'three'
import {canvas} from './render'
import {roomAt} from './facilities'
import {inDining} from './dining'
import {random} from './space'

export function climate(v,s){
 const {scene,camera,sun}=v
 const fill=scene.children.find(o=>o.isHemisphereLight)
 const light=scene.children.find(o=>o.isDirectionalLight&&o!==sun)
 const season={value:1},winter={value:0},evening={value:0},dark={value:0},cloud={value:0}
 function shader(m,key,body,tag='#include <opaque_fragment>'){
  const apply=m.onBeforeCompile
  m.onBeforeCompile=sh=>{
   apply.call(m,sh)
   Object.assign(sh.uniforms,{winter,evening,dark,overcast:cloud,season})
   sh.fragmentShader='uniform float winter,evening,dark,overcast,season;\n'+sh.fragmentShader.replace(tag,body+'\n'+tag)
  }
  m.customProgramCacheKey=()=>key+'14'
 }
 shader(v.sky.material,'sunset',`
  vec3 ray=normalize(directionSky);
  float glow=pow(max(0.,dot(ray,normalize(vec3(-.44,.11,-.89)))),16.);
  vec3 dusk=mix(vec3(.97,.36,.109),vec3(.064,.089,.233),smoothstep(.0,.49,h));
  dusk+=glow*vec3(1.,.47,.21)+vec3(.22,.16,.17)*cloud;
  vec3 stars=mix(vec3(.054,.077,.14),vec3(.003,.009,.032),smoothstep(.0,.52,h));
  diffuseColor.rgb=mix(diffuseColor.rgb,dusk,evening);
  diffuseColor.rgb=mix(diffuseColor.rgb,stars,dark);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.379,.431,.47)*(1.-.9*dark),.61*weatherCloud);
 `.replace('weatherCloud','cover14'),'#include <color_fragment>')
 const sky=v.sky.material,modify=sky.onBeforeCompile
 sky.onBeforeCompile=sh=>{
  modify(sh)
  sh.fragmentShader='uniform float cover14;\n'+sh.fragmentShader
  sh.uniforms.cover14=cloud
 }
 for(const key of ['paver','road','walk','grass','grid','concrete','track15']){
  shader(v.table[key].mat,key,`
   float flatness=smoothstep(.78,.985,inverseTransformDirection(normalize(vNormal),viewMatrix).y);
   float fleck=texture2D(map,vMapUv*1.82).r;
   float snowWeight=flatness*winter*(.84+.15*fleck);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.786,.851,.924)*(.93+.13*fleck),snowWeight);
   diffuseColor.rgb*=1.-.18*overcast*(1.-winter);
  `,'#include <alphatest_fragment>')
 }
 for(let i=0;i<=6;i++)shader(v.table['f'+i].mat,'f'+i,`
   vec2 room=floor(vec2((pos.x+pos.z)*.316,pos.y*.275));
   float lit=step(.61,fract(sin(dot(room,vec2(23.6,99.25)))*13753.71));
   float mask=pane*lit*step(.08,fract(pos.y*.275))*step(fract(pos.y*.275),.92);
   outgoingLight+=vec3(.77,.498,.229)*mask*(dark+.21*evening);
 `)
 for(const {probes} of v.forest)for(const [i,mesh] of probes.entries())if(i)shader(mesh.material,'leaf'+i,`
   float lum=dot(diffuseColor.rgb,vec3(.23,.68,.09));
   vec3 autumn=vec3(1.71,.532,.088)*lum;
   vec3 cold=mix(vec3(.61,.667,.57)*lum,vec3(.43,.484,.518),winter*.86);
   if(season<.5)diffuseColor.rgb*=vec3(1.26,1.19,.865);
   if(season>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,season<2.5?autumn:cold,.75);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.75,.78),winter*smoothstep(.116,.45,lum));
   ${i===2?'diffuseColor.rgb*=1.-dark*.866-evening*.28;':''}
 `,'#include <alphatest_fragment>')
 const rand=random(20314)
 const flakes=new Float32Array(3*1340)
 for(let i=0;i<flakes.length;i++)flakes[i]=rand()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(flakes,3))
 const fall=new T.Points(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{clock:{value:0},rain:{value:0}},
  vertexShader:`uniform float clock,rain;
   void main(){
    vec3 off=position*vec3(26.,16.,26.);
    off.y=mod(off.y-clock*mix(1.72,10.,rain),16.);
    off.x=mod(off.x+.74*clock+.25*sin(clock+off.y),26.);
    vec4 p=viewMatrix*vec4(cameraPosition+off-vec3(13.,6.,13.),1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(mix(18.,54.,rain)/max(.5,-p.z),1.3,12.);
   }`,fragmentShader:`uniform float rain;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    uv.x*=1.+rain*5.;
    float alpha=1.-smoothstep(.16,.49,length(uv));
    gl_FragColor=vec4(.88,.93,.99,alpha*(.83-rain*.39));
   }`
 }))
 fall.frustumCulled=false;scene.add(fall)
 const disk=canvas(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#ffedc7');g.addColorStop(.28,'#ffca7b71');g.addColorStop(1,'#ffbb6700')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const lights=v.lights
 const pool=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:disk,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending}),lights.length*2)
 const node=new T.Object3D()
 pool.frustumCulled=false;scene.add(pool)
 let last=''
 v.dynamic.push(t=>{
  const S=s.campus,p=camera.position
  const code=[S.time,S.weather,S.season,S.snow].join()
  if(code!==last){
   last=code
   const night=S.time===2,dusk=S.time===1
   winter.value=S.snow;dark.value=+night;evening.value=+dusk;season.value=S.season;cloud.value=+(S.weather>0)
   scene.fog.color.setHex(night?0x22344d:dusk?0xedb08b:cloud.value?0xb5c2cd:0xc7dce8)
   scene.fog.density=S.weather===1?.0067:S.weather?.0043:.00241
   fill.color.setHex(night?0x93affc:dusk?0xcbaaf9:0xc7dfff)
   fill.intensity=night?.68:dusk?1.22:1.63
   light.intensity=night?.079:.29
   sun.color.setHex(night?0x8caffc:dusk?0xff9a52:0xffe8c5)
   sun.intensity=(night?.55:dusk?2.84:3.45)*(S.weather?.61:1)
   v.engine.shade(p.x,p.z,true)
  }
  const inside=roomAt(v.world,{x:p.x,y:p.y,z:p.z,eyeOffset:1})
  const roof=inside||officeAt(p.x,p.z)&&p.y<16||p.y<7.49&&v.world.bridgeHeight(p.x,p.z,p.y)||p.x>-25&&p.x<31&&p.z>25&&p.z<79&&p.y<27||inDining(p.x,p.z)&&p.y<15||Math.abs(p.x-56)<27&&Math.abs(p.z+231)<28&&p.y<20
  const off=inside&&S.lights[inside.key]
  const power=off?.214:1
  v.roomMaterial.color.setRGB(power,power,power)
  for(const mat of v.insideMats.values())mat.color.setRGB(power,power,power)
  fall.visible=!roof&&(S.weather===1||S.weather===3)
  fall.material.uniforms.clock.value=t;fall.material.uniforms.rain.value=+(S.weather===3)
  pool.visible=S.time!==0;pool.count=0
  if(pool.visible){
   for(const [x,y,z] of lights){
    if((p.x-x)**2+(p.z-z)**2>151**2)continue
    node.position.set(x,.112,z);node.scale.set(9,9,1);node.rotation.set(-Math.PI/2,0,0);node.updateMatrix()
    pool.setMatrixAt(pool.count++,node.matrix)
    node.position.y=y;node.scale.set(3.14,3.14,1);node.quaternion.copy(camera.quaternion);node.updateMatrix()
    pool.setMatrixAt(pool.count++,node.matrix)
   }
   pool.instanceMatrix.needsUpdate=true
  }
 })
}
