import * as T from 'three'
import {grid} from './ruins'
// Clip existing batches and instanced interiors in both color and shadow passes.
export function dreamView(v){
 const objects=[],materials=new Map(),forest=new Set(v.forest.flatMap(f=>f.probes))
 v.scene.traverse(m=>{
  if(!m.isMesh||m===v.sky||forest.has(m)||!m.material?.isMaterial||m.material.isShaderMaterial)return
  objects.push([m,m.material,m.customDepthMaterial])
 })
 let active=null,version=-1
 const pixels=new T.DataTexture(null,grid,grid,T.RGBAFormat)
 pixels.magFilter=pixels.minFilter=T.NearestFilter
 function modified(original){
  let mat=materials.get(original)
  if(mat)return mat
  mat=original.clone()
  mat.customProgramCacheKey=()=>original.customProgramCacheKey()+'-dream14'
  mat.onBeforeCompile=(sh,r)=>{
   original.onBeforeCompile(sh,r)
   sh.uniforms.dreamBits={value:pixels}
   sh.vertexShader='varying vec3 dreamPoint;\n'+sh.vertexShader.replace('#include <project_vertex>',`
    vec4 dreamLocal=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     dreamLocal=instanceMatrix*dreamLocal;
    #endif
    dreamPoint=(modelMatrix*dreamLocal).xyz;
    #include <project_vertex>`)
   sh.fragmentShader='varying vec3 dreamPoint;\nuniform highp sampler2D dreamBits;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(dreamPoint.y>.12 && dreamPoint.y<64.){
     ivec2 cell14=ivec2(floor(dreamPoint.xz*.5+vec2(128.,144.)));
     int level14=int(floor(dreamPoint.y*.5));
     vec4 mask14=texelFetch(dreamBits,cell14,0);
     if((int(mask14[level14>>3]*255.+.5)&(1<<(level14&7)))!=0)discard;
    }`)
  }
  materials.set(original,mat)
  return mat
 }
 const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 return s=>{
  const map=!s.menu&&s.realm?.ruins
  if(!map||!map.revision){
   if(!active)return
   for(const [m,mat,depth] of objects){m.material=mat;m.customDepthMaterial=depth}
   active=null;pixels.image.data=null
   v.renderer.shadowMap.needsUpdate=true
   return
  }
  if(!active)for(const [m,orig,depth] of objects){
   m.material=modified(orig)
   if(m.castShadow)m.customDepthMaterial=modified(depth||shadow)
  }
  if(active!==map||version!==map.revision){
   active=map;version=map.revision
   pixels.image.data=map.bits;pixels.needsUpdate=true
   v.renderer.shadowMap.needsUpdate=true
  }
 }
}
