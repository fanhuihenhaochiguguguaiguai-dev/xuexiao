// Precompute geometry and sunlit LODs from EZ Tree. This is not a runtime dependency.
const fs=require('fs'),es=require('esbuild'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader']})
 try {
 const page=await browser.newPage()
 page.on('pageerror',console.error);page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-380))})
 const src=es.buildSync({stdin:{contents:"import * as T from 'three';import { Tree } from '@dgreenheck/ez-tree';window.lib={T,Tree}",resolveDir:process.cwd()},bundle:true,write:false})
 await page.addScriptTag({content:src.outputFiles[0].text})
 await page.waitForFunction(()=>window.lib&&[...document.images].every(i=>i.complete))
 const images=await page.evaluate(async()=>{
  const {T,Tree}=lib,renderer=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true})
  renderer.setSize(768,768)
  const sun=new T.DirectionalLight(0xffedc9,3.85), fill=new T.HemisphereLight(0xc3dcff,0xf0c997,1.76)
  const scene=new T.Scene();scene.add(sun,fill);sun.position.set(5,5,2)
  const cam=new T.OrthographicCamera();renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const pics=[]
  function bytes(a){let out='',b=new Uint8Array(a.buffer);for(let i=0;i<b.length;i+=15360)out+=String.fromCharCode(...b.subarray(i,i+15360));return btoa(out)}
  for(let [i,type] of ['Oak Medium','Ash Medium','Aspen Medium','Bush 1'].entries()){
    let tree=new Tree();tree.loadPreset(type)
    const opt=tree.options
    opt.branch.children[0]=Math.min(9,opt.branch.children[0])
    opt.branch.children[1]=Math.min(5,opt.branch.children[1])
    opt.branch.children[2]=Math.min(3,opt.branch.children[2])
    opt.leaves.size*=i===0?1.58:i===3?1.25:1.47;opt.leaves.count=Math.min(14,opt.leaves.count)
    tree.generate();scene.add(tree)
    let leaf=tree.leavesMesh.material.map,bark=tree.branchesMesh.material.map
    await Promise.all([leaf.image.decode(),bark.image.decode()])
    let b=new T.Box3().setFromObject(tree)
    const dim=Math.max(Math.abs(b.min.x)*2,b.max.x*2,b.max.y)*1.02
    let parts=[]
    for(let [j,m] of [tree.branchesMesh,tree.leavesMesh].entries()){
     const g=m.geometry;g.scale(1/dim,1/dim,1/dim)
     let pos=g.attributes.position,norm=g.attributes.normal,uv=g.attributes.uv
     const data=new Float32Array(pos.count*8)
     for(let v=0;v<pos.count;v++){
      const p=new T.Vector3().fromBufferAttribute(pos,v)
      if(j){
       let n=new T.Vector3(p.x,p.y-.46,p.z).normalize().addScaledVector(new T.Vector3().fromBufferAttribute(norm,v),.48).normalize()
       norm.setXYZ(v,n.x,n.y,n.z)
      }
      data.set([p.x,p.y,p.z,norm.getX(v),norm.getY(v),norm.getZ(v),uv.getX(v),uv.getY(v)],8*v)
     }
     parts.push({v:bytes(data),i:bytes(new Uint16Array(g.index.array)),n:g.index.count/3})
     m.castShadow=m.receiveShadow=true
     m.material=new T.MeshLambertMaterial({map:j?leaf:bark,side:j?T.DoubleSide:T.FrontSide,alphaTest:j?.38:0,color:j?0xd8e7a0:0xcbb098})
    }
    sun.castShadow=true;sun.target.position.set(0,.55,0);scene.add(sun.target);sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera,{near:.1,far:13,top:.85,right:.85,left:-.85,bottom:-.85});sun.shadow.bias=-.00013;sun.shadow.normalBias=.002
    Object.assign(cam,{near:.1,far:5,top:.5,right:.5,left:-.5,bottom:-.5});cam.position.set(0,.5,2);cam.updateProjectionMatrix()
    renderer.render(scene,cam)
    pics.push({img:renderer.domElement.toDataURL('image/png').split(',')[1],parts,leaf:opt.leaves.type,bark:opt.bark.type})
    scene.remove(tree)
  }
  return pics
 })
 const folder='node_modules/@dgreenheck/ez-tree/src/lib/assets'
 const chunks=[]
 for(const [i,p] of images.entries()){
   console.log(i,p.leaf,p.bark,p.parts.map(m=>m.n))
   fs.writeFileSync('assets/lod'+i+'.png',Buffer.from(p.img,'base64'))
   fs.copyFileSync(folder+'/leaves/'+p.leaf+'_color.png','assets/leaf'+i+'.png')
   for(const m of p.parts){
    const v=Buffer.from(m.v,'base64'),idx=Buffer.from(m.i,'base64')
    chunks.push(Buffer.from(new Uint32Array([v.length,idx.length]).buffer),v,idx,Buffer.alloc((4-idx.length%4)%4))
   }
 }
 fs.copyFileSync(folder+'/bark/oak_color_1k.jpg','assets/bark.jpg')
 fs.writeFileSync('assets/forest.bin',Buffer.concat(chunks))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

