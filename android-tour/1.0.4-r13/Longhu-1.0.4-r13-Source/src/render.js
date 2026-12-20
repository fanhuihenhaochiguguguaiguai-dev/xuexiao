import {reflectionPass} from './reflections'
import {isSport,inWater} from './site'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clamp,mix,random,sin,cos,PI,tau,floor,min,max,abs} from './space.js'
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const C=a=>new T.Color(a)
export function canvas(w,h,draw){
 const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h
 draw(cvs.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace
 return tex
}
export function byteFile(s){
 const raw=atob(s),a=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i)
 return a.buffer
}
export async function load(progress){
 const pack=window.PACK,t={},loader=new T.TextureLoader
 let n=0;const names=Object.keys(pack).filter(s=>/\.(?:jpg|png)$/.test(s))
 const font=new FontFace('Shu',byteFile(pack['brush.ttf']));document.fonts.add(await font.load())
 await Promise.all(names.map(async name=>{
  const img=await loader.loadAsync('data:image/'+(name.endsWith('png')?'png':'jpeg')+';base64,'+pack[name])
  img.colorSpace=T.SRGBColorSpace;img.anisotropy=4
  t[name.split('.')[0]]=img;progress(.05+.47*(++n/names.length))
 }))
 t.actor=await new GLTFLoader().parseAsync(byteFile(pack.character),'');progress(.61)
 const data=byteFile(pack['forest.bin']);let off=0
 t.trees=Array.from({length:3},()=>Array.from({length:2},()=>{
  const [v,n]=new Uint32Array(data,off,2);off+=8
  const g=new T.BufferGeometry,buf=new T.InterleavedBuffer(new Float32Array(data,off,v/4),8);off+=v
  g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));g.setAttribute('normal',new T.InterleavedBufferAttribute(buf,3,3))
  g.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,6))
  g.setIndex(new T.BufferAttribute(new Uint16Array(data,off,n/2),1));off+=n+(4-n%4)%4
  return g
 }))
 window.PACK=null
 return t
}
// The facade atlas keeps per-floor curtain and light variation while batching every pane.
function frontage(style){
 const rnd=random(410+style),N=8,M=4,W=176,H=160
 const material=['#dfd8c9','#bc6646','#d8cbb8','#93a4a5','#ece7d9','#cab6a5','#bc8061'][style]
 return canvas(N*W,M*H,(ctx,w,h)=>{
  const fill=(c,x,y,a,b)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
  const grad=(x,y,u,v,cols)=>{let g=ctx.createLinearGradient(x,y,u,v);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));return g}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
   ctx.save();ctx.translate(i*W,j*H)
   fill(material,0,0,W,H)
   let tile=style===1||style===6?9:24
   for(let k=0;k<=H;k+=tile){for(let m=-1;m*tile*2<W;m++){
    fill('rgba(64,42,29,'+(rnd()*.09)+')',m*tile*2+(k%(tile*2)?tile:0),k,tile*2-.8,tile-.85)
   }}
   fill(grad(0,0,0,31,['#31272360','#2e261a09','#ffffff00']),0,0,W,31)
   const strip=style===2||style===3, dorm=style===5||style===6
   const count=strip?1:dorm?2:style===1?1:2
   for(let k=0;k<count;k++){
    let width=strip?W:style===1?83:dorm?52:style===4?72:61
    let x=(k+.5)*W/count-width/2,y=style===3?1:style===1?28:33,hh=style===3?H:style===4?91:83
    let n=strip?4:style===1?3:2
    fill('#f9f2dbaa',x-4,y-4,width+8,hh+9)
    fill('#564d43',x-4,y-3,width+8,hh+6);fill('#26343a',x-2,y,width+4,hh)
    const col=rnd()
    const windowColor=col<.08?['#62594a','#e2be84','#857761']:col<.66?['#18283a','#5a7588','#274052']:['#354759','#8495a0','#455e6c']
    fill(grad(0,y,0,y+hh,windowColor),x,y,width,hh)
    for(let u=0;u<n;u++){
      const px=x+u*width/n
      if(rnd()<.34)fill(rnd()<.32?'#171c22b3':'#ced3cd5e',px,y,width/n,hh*(.38+.55*rnd()))
      fill('#293338',px,y,2.2,hh);fill('#b5aa95',px+2,y,1,hh)
      fill('#ffffff12',px+4,y+4,1.5,hh-7)
    }
    for(let q=0;q<21;q++){
     const rr=rnd()**2*hh*.36
     fill('#192a3448',x+rnd()*(width-9),y+hh-rr,3+rnd()*6,rr)
    }
    for(let yb of [y+hh*.33,...(dorm||style===3?[y+hh*.75]:[])]){
     fill('#26343b',x,yb-1,width,3);fill('#d1c8ac',x,yb,width,1)
    }
    fill(grad(x,y,x+9,y+17,['#05090bd1','#0d141983','#151b1f00']),x,y,width,hh)
    fill('#1f2020a8',x-2,y+hh+3,width+8,4);fill('#f1ebd6',x-5,y+hh+1,width+9,3)
    if(dorm&&rnd()<.73){
      fill('#492c2066',x+19,y+hh+10,35,24)
      fill('#dad6cc',x+15,y+hh+9,35,21)
      ctx.beginPath();ctx.arc(x+26,y+hh+19,8,0,tau);ctx.fillStyle='#696e70';ctx.fill()
      for(let l=-2;l<=2;l++)fill('#dedcdc88',x+18,y+hh+19+l*3,15,1)
    }
   }
   if(style===3){fill('#0b1a2c',0,H-6,W,6);fill('#bac6c8',0,H-6,W,1)}
   ctx.restore()
  }
  const pix=ctx.getImageData(0,0,w,h)
  for(let i=0;i<pix.data.length;i+=4){
   let v=rnd()*13-6
   for(let c=0;c<3;c++)pix.data[i+c]+=v
  }
  ctx.putImageData(pix,0,0)
 })
}
export function stage(canvasEl,mobile){
 const renderer=new T.WebGLRenderer({canvas:canvasEl,antialias:true,powerPreference:'high-performance',alpha:false,stencil:true})
 const scene=new T.Scene,camera=new T.PerspectiveCamera(60,1,.09,1100)
 scene.background=C(0xd2e1e8)
 scene.fog=new T.FogExp2(0xc7dce8,.00241)
 const fill=new T.HemisphereLight(0xc7dfff,0xe8d6bc,1.63)
 const sun=new T.DirectionalLight(0xffe8c5,3.45)
 sun.position.set(-420,295,290);sun.castShadow=true
 const back=new T.DirectionalLight(0xc1d7ff,.29);back.position.set(260,160,-245)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 const rad=184
 Object.assign(sun.shadow.camera,{near:15,far:1100,left:-rad,right:rad,bottom:-rad,top:rad})
 sun.shadow.bias=-.000021;sun.shadow.normalBias=.033
 sun.shadow.mapSize.set(mobile?2048:3072,mobile?2048:3072)
 scene.add(fill,sun,sun.target,back)
 const center=V(10000,0,0)
 function shade(x,z,force=false){
  if(!force&&Math.hypot(center.x-x,center.z-z)<72)return
  center.set(x,0,z);sun.target.position.copy(center)
  sun.position.set(-420,sun.color.g<.4?104:295,290).add(center);sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
 }
 let mode=1
 function resize(q=mode){
  mode=q;const maxPixels=(mobile?[490000,895000,1540000]:[860000,1830000,3240000])[mode]
  renderer.setPixelRatio(min(devicePixelRatio||1.25,Math.sqrt(maxPixels/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 resize()
 return {renderer,scene,camera,sun,shade,resize,mobile,get quality(){return mode}}
}
function glowSprite(r=1){
 return canvas(128,128,(ctx)=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [t,v] of [[0,1],[.06,.8],[.22,.28],[.52,.095],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+v*r+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
}
export class Visual{
 constructor(engine,tex,world){
  Object.assign(this,engine);this.engine=engine;this.tex=tex;this.world=world
  this.table={};this.parts=new Map;this.blocks=[];this.trees=[];this.lights=[];this.dynamic=[];this.flags=[]
  this.rng=random(34931)
  const sky=new T.Mesh(new T.SphereGeometry(800,54,30),new T.MeshBasicMaterial({map:tex.sky,side:T.BackSide,fog:false,depthWrite:false}))
  sky.scale.x=-1;sky.rotation.y=2.61;sky.renderOrder=-200
  sky.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 directionSky;\\n'.replace('\\n','\n')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n directionSky=normalize(position);')
   s.fragmentShader='varying vec3 directionSky;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float h=smoothstep(-.023,.52,normalize(directionSky).y);
    vec3 day=mix(vec3(.66,.789,.87),vec3(.064,.276,.623),sqrt(h));
    float cloud=smoothstep(.27,.88,diffuseColor.g);
    vec3 skies=mix(day,vec3(1.,.98,.94),cloud*.73);
    diffuseColor.rgb=mix(skies,diffuseColor.rgb,.29);
   `)
  }
  this.sky=sky;this.scene.add(sky)
  this.flare=glowSprite()
  this.material('plain');this.material('glow',null,1,true)
  for(let [name,size] of Object.entries({road:6,paver:4,grass:5,walk:4,brick:4,concrete:7,bark:2})){
   this.material(name,tex[name],size)
  }
  for(let i=0;i<7;i++)this.material('f'+i,frontage(i),1)
  this.material('banner',canvas(160,400,c=>{
   const g=c.createLinearGradient(0,0,162,0)
   g.addColorStop(0,'#69211f');g.addColorStop(.3,'#b94228');g.addColorStop(.76,'#a33e2a');g.addColorStop(1,'#842325')
   c.fillStyle=g;c.fillRect(0,0,160,400);c.strokeStyle='#edb970';c.lineWidth=4;c.strokeRect(9,11,142,378)
   c.fillStyle='#f2d3a9';c.textAlign='center';c.font='69px Shu'
   for(const [j,t] of [...'河南经贸'].entries())c.fillText(t,80,98+j*82)
  }))
  this.material('grid',canvas(512,512,(c,w,h)=>{
   c.fillStyle='#dfdad2';c.fillRect(0,0,w,h)
   for(let j=0;j<h;j+=64)for(let i=0;i<w;i+=128){
    c.fillStyle='rgba(74,67,56,'+(.03+.12*this.rng())+')';c.fillRect(i,j,127,63)
    c.fillStyle='#514f4d7a';c.fillRect(i,j,128,1);c.fillRect(i,j,1,64)
   }
   for(let i=0;i<39000;i++){c.fillStyle=this.rng()<.6?'#271f1c17':'#ffffff2f';c.fillRect(this.rng()*512,this.rng()*512,1.3,1.3)}
  }),3)
  // Fine ceramic joints on the sunlit teaching blocks. Keep the park RNG untouched.
  this.material('ochre',canvas(256,256,c=>{
   const gen=random(187)
   c.fillStyle='#fffbf4';c.fillRect(0,0,256,256)
   for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    c.fillStyle='rgba(126,75,42,'+(.033+gen()*.071)+')';c.fillRect(j*32,i*16,31,15)
    c.fillStyle='#753f2029';c.fillRect(j*32,i*16,32,.8);c.fillRect(j*32,i*16,.76,16)
   }
  }),2.4)
  this.material('bluePane')
  this.table.bluePane.mat.onBeforeCompile=sh=>{
   sh.uniforms.panoSky={value:this.tex.sky}
   sh.vertexShader='varying vec3 dir18, n18;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndir18=position-cameraPosition;n18=normal;')
   sh.fragmentShader='uniform sampler2D panoSky;varying vec3 dir18,n18;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ray18=reflect(normalize(dir18),normalize(n18));
    vec3 sky18=texture2D(panoSky,vec2(fract(atan(ray18.z,ray18.x)*.159+.416),.5+asin(clamp(ray18.y,-.99,.99))*.318)).rgb;
    outgoingLight=mix(outgoingLight,sky18*vec3(.33,.59,.85),.47*smoothstep(-.13,.24,ray18.y));
    #include <opaque_fragment>`)
  }
  this.material('shade',canvas(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#1b1c16b4');g.addColorStop(.46,'#2421177a');g.addColorStop(1,'#24251700')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  }),1,true)
  Object.assign(this.table.shade.mat,{transparent:true,depthWrite:false})
  this.material('water',null,1,false)
  this.table.water.mat=new T.MeshPhongMaterial({color:0x819175,specular:0xaacacd,shininess:42,vertexColors:true})
  this.table.water.mat.onBeforeCompile=s=>{
   this.waterClock=s.uniforms.clock={value:0};s.uniforms.lakeSky={value:tex.sky}
   s.vertexShader='varying vec2 ripple;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ripple=position.xz;')
   s.fragmentShader='varying vec2 ripple;uniform sampler2D lakeSky;uniform float clock;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    vec2 p=ripple;
    float wave=sin(2.7*p.x+p.y*4.0+clock*1.7)+cos(6.0*p.y+sin(p.x*3.)+clock*1.6)+cos(14.*p.y+sin(p.x*4.+clock)+cos(p.y*5.)+clock*.9);
    normal=normalize(normal+mat3(viewMatrix)*vec3(wave*.016,.0,sin(p.x*3.+wave*1.3+clock)*.055));
    vec3 incident=-normalize(vViewPosition);
    vec3 reflected=inverseTransformDirection(reflect(incident,normal),viewMatrix);
    vec3 env=texture2D(lakeSky,vec2(fract(atan(reflected.z,reflected.x)*.159155+.416),.5+asin(clamp(reflected.y,-.999,.999))*.31831)).rgb;
    float fresnel=pow(clamp(1.+dot(incident,normal),0.,1.),3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,env*.64+.008*wave,.11+.39*fresnel);
    diffuseColor.rgb+=vec3(.006,.018,.016)*(.97+wave*.17);
   `)
  }
 }
 material(key,map,size=1,basic=false){
  if(map){map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4}
  const mat=new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:map||null,vertexColors:true})
  if(/^f[0-6]$/.test(key)){
   // Segment dark glazing from the baked window atlas and reflect the same sky as the scene.
   mat.onBeforeCompile=s=>{
    s.uniforms.skydome={value:this.tex.sky}
    s.vertexShader='varying vec3 posFacade; varying vec3 nFacade;\\n'.replace('\\n','\n')+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     posFacade=position;nFacade=normal;
    `)
    s.fragmentShader='varying vec3 posFacade; varying vec3 nFacade; uniform sampler2D skydome;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 pos=posFacade;
     vec3 eye=normalize(pos-cameraPosition);
     vec3 R=reflect(eye,nFacade);
     float pane=smoothstep(.004,.057,diffuseColor.b-diffuseColor.r);
     float mu=clamp(abs(dot(nFacade,eye)),0.,1.);
     vec2 uvEnv=vec2(fract(atan(R.z,R.x)*.159155+.416),.5+asin(clamp(R.y,-.99,.99))*.31831);
     vec3 env=texture2D(skydome,uvEnv).rgb;
     float skyline=.104+.071*sin(39.*R.x+43.*R.z)+.009*sin(dot(R.xz,vec2(731.,533.)));
     vec3 groundColor=vec3(.023,.042,.047)+.026*sin(pos.x*.3+pos.z*.41+2.*R.x);
     vec3 tint=mix(groundColor,env*vec3(.37,.48,.57),smoothstep(skyline-.014,skyline+.018,R.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,tint+diffuseColor.rgb*.46,pane*(.39+.42*pow(1.-mu,3.)));
     float ao=smoothstep(.0,4.8,pos.y);
     diffuseColor.rgb*=mix(.72,1.,ao);
    `)
   }
   mat.customProgramCacheKey=()=>'campus-glass'
  }
  if(key==='road'||key==='paver'||key==='grass'||key==='grid'||key==='walk'){
   const gain=key==='grass'?'vec3(.88,1.15,.92)':key==='road'?'vec3(.79,.89,.98)':key==='paver'?'vec3(1.14,1.16,1.19)':'vec3(1.03,1.06,1.11)'
   mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     ${key==='road'?`
     vec2 warp=vMapUv+vec2(.15*sin(vMapUv.y*1.77+.26),.17*cos(vMapUv.x*1.37));
     vec3 second=texture2D(map,mat2(.87,-.49,.49,.87)*warp*.86).rgb*vColor.rgb;
     float blend=.41+.25*sin(.61*vMapUv.y+2.2*vMapUv.x)+.13*cos(warp.y*2.27);
     diffuseColor.rgb=mix(diffuseColor.rgb,second,blend);
     `:''}
     vec2 ruv=mat2(.586,.81,-.81,.586)*vMapUv*.246;
     vec3 detail=texture2D(map,ruv).rgb;
     float diff=detail.g/(diffuseColor.g+.045);
     diffuseColor.rgb*=${gain}*(.86+.16*clamp(diff,.33,1.79));
    `)
   }
   mat.customProgramCacheKey=()=>key
  }
  this.table[key]={mat,size}
 }
 bin(name,x,z,detail){
  const id=(this.apronTree?'oldSouth_':'')+name+'_'+floor((x+41)/(detail?62:168))+'_'+floor((z+41)/(detail?62:168))+'_'+detail
  let b=this.parts.get(id)
  if(!b){b={name,detail,oldSouth:this.apronTree,p:[],n:[],c:[],uv:[],idx:[]};this.parts.set(id,b)}
  return b
 }
 // Quads are merged by material and district. Avoid a separate transform or draw call per window.
 face(name,col,o,u,v,du,dv,detail=0,u0=0,v0=0,ao=1){
  if(typeof __CHECK__!=="undefined"&&__CHECK__&&!Number.isFinite(o[0]+o[1]+o[2]+u[0]+u[1]+u[2]+v[0]+v[1]+v[2]))throw Error("bad geometry "+name+" "+[...o,...u,...v]+" "+new Error().stack)
  const b=this.bin(name,o[0]+(u[0]+v[0])/2,o[2]+(u[2]+v[2])/2,detail),idx=b.p.length/3
  const c=typeof col==='number'?C(col):col
  const size=this.table[name].size,n=V(...u).cross(V(...v)).normalize()
  du=du??Math.hypot(...u)/size;dv=dv??Math.hypot(...v)/size
  for(let j=0;j<4;j++){
   let a=j===1||j===2?1:0,d=j>1?1:0,l=d?1:ao
   b.p.push(o[0]+u[0]*a+v[0]*d,o[1]+u[1]*a+v[1]*d,o[2]+u[2]*a+v[2]*d)
   b.n.push(n.x,n.y,n.z);b.c.push(c.r*l,c.g*l,c.b*l);b.uv.push(u0+du*a,v0+dv*d)
  }
  b.idx.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
 }
 tri(col,P,Q,R){
  let n=V(...Q).sub(V(...P)).cross(V(...R).sub(V(...P))).normalize()
  if(n.y<0){n.negate();const temp=Q;Q=R;R=temp}
  const c=C(col),b=this.bin('plain',P[0],P[2],0),idx=b.p.length/3
  for(const o of [P,Q,R]){
   b.p.push(...o);b.n.push(n.x,n.y,n.z);b.c.push(c.r,c.g,c.b);b.uv.push(0,0)
  }
  b.idx.push(idx,idx+1,idx+2)
 }
 ground(name,col,x,z,w,d,y=.02,a=0,detail=0){
  const c=cos(a),s=sin(a),t=name==='shade'
  this.face(name,col,[x-w*c/2+d*s/2,y,z+w*s/2+d*c/2],[w*c,0,-w*s],[-d*s,0,-d*c],t?1:null,t?1:null,detail)
 }
 wall(name,col,x,y,z,w,h,a=0,u,v,detail=0,u0=0,v0=0,ao=.79){
  const c=cos(a),s=sin(a)
  this.face(name,col,[x-w*c/2,y,z+w*s/2],[w*c,0,-w*s],[0,h,0],u,v,detail,u0,v0,ao)
 }
 box(col,x,y,z,w,h,d,a=0,mat='plain',detail=0){
  const c=cos(a),s=sin(a),base=y-h/2
  this.wall(mat,col,x+d*s/2,base,z+d*c/2,w,h,a,null,null,detail)
  this.wall(mat,col,x-d*s/2,base,z-d*c/2,w,h,a+PI,null,null,detail)
  this.wall(mat,col,x+w*c/2,base,z-w*s/2,d,h,a+PI/2,null,null,detail)
  this.wall(mat,col,x-w*c/2,base,z+w*s/2,d,h,a-PI/2,null,null,detail)
  this.ground(mat,col,x,z,w,d,base+h,a,detail)
  if(base>.35)this.face(mat,col,[x-w*c*.5-d*s*.5,base,z+w*s*.5-d*c*.5],[w*c,0,-w*s],[d*s,0,d*c],null,null,detail)
 }
 pole(col,x,y,z,r,h,r2=r,detail=1,sides=7){
  const b=this.bin('plain',x,z,detail),c=C(col)
  for(let i=0;i<=sides;i++){
   let t=i*tau/sides,j=b.p.length/3
   for(let k=0;k<2;k++){
    let rad=k?r2:r
    b.p.push(x+cos(t)*rad,y+k*h,z+sin(t)*rad);b.n.push(cos(t),0,sin(t));b.c.push(c.r,c.g,c.b);b.uv.push(0,0)
   }
   if(i)b.idx.push(j-2,j-1,j,j,j-1,j+1)
  }
 }
 decal(text,x,y,z,w,h,a=0,color='#fff5d0',bg='',font='Shu',lit=false){
  const id='label'+[text,color,bg,font,lit,(w/h).toFixed(1)].join('/')
  if(this.table[id]){this.wall(id,0xffffff,x,y-h/2,z,w,h,a,1,1,0,0,0,1);return}
  const H=h<.92?96:192,W=clamp(Math.round(H*w/h),128,2048)
  const map=canvas(W,H,c=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
    c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.font=(font==='Shu'?'':'bold ')+H*.84+'px '+font+',sans-serif'
    c.shadowColor='#261707b5';c.shadowOffsetX=2;c.shadowOffsetY=4;c.shadowBlur=2
    const chars=[...text],dx=W/chars.length
    for(let i=0;i<chars.length;i++)c.fillText(chars[i],dx*(i+.5),H*.51,dx*.96)
  })
  this.material(id,map,1,lit)
  this.table[id].mat.alphaTest=.38
  this.wall(id,0xffffff,x,y-h/2,z,w,h,a,1,1,0,0,0,1)
 }
 occlude(x,z,w,d,a=0,y=.054){this.ground('shade',0xffffff,x,z,w,d,y,a,1)}
 tree(x,z,h=8,type=0,tint=0xffffff,solid=true,base=0){
  if(this.world.noTrees?.(x,z)||isSport(x,z)||inWater(x,z)||z>102&&z<162&&x>-33&&x<24||z>230&&z<250&&Math.abs(x)<6)return
  if(this.world.clearance?.(x,z,h)){this.rng();return}
  this.trees.push({x,z,h,base,type,tint:C(tint).multiplyScalar(type===3?1.47:1.31),a:this.rng()*tau})
  if(solid&&type!==3)this.world.rect(x,z,.052*h,.052*h,h*.43,0,'tree')
  this.apronTree=z>332&&z<451&&Math.abs(x)<91
  if(h>5&&base<.1&&type!==3)this.pole(0xdddeda,x,.02,z,h*.0251,1.17,h*.022,1,6)
  if(h>2.6)this.occlude(x,z,h*.71,h*.71)
  this.apronTree=false
 }
 finish(){
  for(const b of this.parts.values()){
   let g=new T.BufferGeometry()
   for(const [name,arr,len] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,len))
   g.setIndex(b.idx);g.computeBoundingSphere()
   const m=new T.Mesh(g,this.table[b.name].mat)
   m.castShadow=/^f[0-6]$/.test(b.name)||b.name==='plain'||b.name==='grid'||b.name==='brick'||b.name==='ochre'||b.name==='concrete'
   m.receiveShadow=b.name!=='shade'&&b.name!=='glow';m.matrixAutoUpdate=false
   m.userData.oldSouth=b.oldSouth;m.userData.lod=b.detail;this.blocks.push(m);this.scene.add(m)
  }
  this.parts.clear()
  this.forest=[]
  for(let i=0;i<4;i++){
    const all=this.trees.filter(t=>t.type===i)
    const mats=[new T.MeshLambertMaterial({map:this.tex.bark,color:0xe9d5b8}),new T.MeshLambertMaterial({map:this.tex['leaf'+i]||this.tex.leaf1,side:T.DoubleSide,alphaTest:.42,color:0xf1eca1}),new T.MeshBasicMaterial({map:this.tex['lod'+i],alphaTest:.32,side:T.DoubleSide})]
    const models=[...(this.tex.trees[i]||[new T.BufferGeometry(),new T.BufferGeometry()]),new T.PlaneGeometry().translate(0,.5,0)]
    const probes=models.map((g,j)=>{
      const o=new T.InstancedMesh(g,mats[j],Math.max(1,all.length+24));o.count=0;o.frustumCulled=false
      o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=true;o.receiveShadow=j<2
      this.scene.add(o);return o
    })
    this.forest.push({all,probes})
  }
  this.reflect=reflectionPass(this)
  this.tmp=new T.Object3D
 }
 update(pos,angle,t){
  const q=this.engine.quality,extent=[118,179,262][q]
  this.sky.position.copy(pos)
  this.engine.shade(pos.x,pos.z)
  const rebuild=this.renderer.shadowMap.needsUpdate
  const sight=V()
  this.camera.getWorldDirection(sight)
  if(this.waterClock)this.waterClock.value=t
  for(const m of this.blocks){
   const a=m.geometry.boundingSphere,r=(m.userData.lod===1?extent*.58:m.userData.lod===2?extent*.33:extent*2.24)+a.radius
   m.visible=!(m.userData.oldSouth&&this.week)&&a.center.distanceToSquared(pos)<r*r
  }
  const tmp=this.tmp
  for(let {all,probes} of this.forest){
   for(const obj of probes)obj.count=0
   let near=0
   for(const {x,z,h,base,type,tint,a,day} of all){
    if(day&&!this.week)continue
    if(!day&&this.week&&z>332&&z<451&&Math.abs(x)<91)continue
    const dx=pos.x-x,dz=pos.z-z,d2=dx*dx+dz*dz
    if(d2>extent*extent*2.7||(!rebuild&&dx*sight.x+dz*sight.z>h*1.24+3))continue
    const fine=type!==3&&d2<(q===0?11:q===1?22:33)**2&&near<[5,14,24][q]
    tmp.position.set(x,base-.024,z)
    tmp.scale.set(h,h,h);tmp.rotation.y=fine?a:Math.atan2(dx,dz)
    tmp.updateMatrix()
    if(fine)near++
    for(let k=fine?0:2;k<(fine?2:3);k++){let m=probes[k]
     m.setMatrixAt(m.count,tmp.matrix);m.setColorAt(m.count++,tint)
    }
   }
   for(let m of probes)if(m.count){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  }
  for(const fn of this.dynamic)fn(t)
  this.reflect(pos,t,sight,q)
 }
}

