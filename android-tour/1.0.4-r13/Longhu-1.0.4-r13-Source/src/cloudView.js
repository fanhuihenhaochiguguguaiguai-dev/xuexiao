import * as T from 'three'
import {makeMascot} from './mascot'
import {realmView} from './realmView'
const {sin,cos,PI,min,max,abs}=Math
const ink=0x213453,milk=0xfff2ce,saffron=0xffba35,glass=0x27758e
export function cloudView(v,camera){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xffecd0,2.35)
 scene.background=new T.Color(0xf4e7cf)
 scene.fog=new T.FogExp2(0xfde9d6,.012)
 sun.position.set(-31,52,29);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-55,right:55,top:54,bottom:-54,near:.3,far:160})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00042;sun.shadow.normalBias=.028
 scene.add(sun,new T.HemisphereLight(0xfff9ff,0xacc4ee,1.71))
 const sky=new T.Mesh(new T.SphereGeometry(290,32,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;
  void main(){
   vec3 d=normalize(dir);
   float glow=pow(max(0.,dot(d,normalize(vec3(-.55,.36,-.78)))),18.);
   vec3 grad=mix(vec3(1.,.78,.58),vec3(.095,.39,.86),smoothstep(-.1,.5,d.y));
   grad=mix(grad,vec3(.026,.094,.34),smoothstep(.34,1.,d.y));
   gl_FragColor=vec4(grad+glow*vec3(.84,.63,.31),1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 const obj=new T.Object3D(),color=new T.Color()
 const batch=(geo,n,mat,shadow=false)=>{
  const m=new T.InstancedMesh(geo,mat,n)
  m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=shadow
  scene.add(m)
  return m
 }
 const lit=new T.MeshStandardMaterial({roughness:.64,metalness:.19})
 const box=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1)
 const deck=batch(box,1100,lit,true),walls=batch(box,4400,lit,true)
 const mob=batch(box,440,lit,true),bits=batch(box,400,lit)
 const lamps=batch(box,640,new T.MeshBasicMaterial())
 const fog=batch(ball,52,new T.MeshBasicMaterial({color:0xfff2e6,transparent:true,opacity:.37,depthWrite:false}))
 const clouds=batch(ball,310,new T.MeshLambertMaterial())
 function put(m,c,x,y,z,w,h,d,a=0,r=0,pitch=0){
  if(m.count>=m.instanceMatrix.count){
   if(__CHECK__)throw Error('船坞实例容量不足 '+m.count)
   return
  }
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(pitch,a,r,'YXZ')
  obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,color.set(c))
 }
 function flush(m){if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
 put(deck,ink,0,-1.83,0,81,3.4,81)
 for(let i=0;i<20;i++)for(let j=0;j<20;j++){
  const lane=i===6||i===13||j===13||j===6
  put(deck,lane?0x526680:(i+j)%3?0x8397aa:0x8292a5,i*4-38,-.16,j*4-38,3.964,.32,3.964)
 }
 for(const side of [-1,1]){
  for(let i=-19;i<=19;i++){
   put(deck,milk,side*12,.011,i*2,.1,.02,1.31)
   put(deck,i%2?ink:saffron,side*39.57,.07,i*2,.7,.16,2)
   put(deck,i%2?ink:saffron,i*2,.07,side*39.57,2,.16,.7)
  }
  for(let i=-4;i<5;i++){
   put(deck,0xe4a45a,i*8,.014,side*5.9,6,.014,.16)
   put(deck,milk,side*9.1,.014,i*8,.13,.014,7.95)
  }
 }
 for(let i=0;i<44;i++){
  const a=i*2.4,r=79+19*cos(i*54),x=r*cos(a),z=r*sin(a),y=3+12*sin(a*8)
  for(let k=0;k<6;k++)put(clouds,k%2?0xfff8f1:0xc8deff,x+6*sin(k*7),y-7+5*sin(k*4),z+k*3,13,6+4*cos(k*2),12)
  if(i%3===0){
   put(deck,0x4e648d,x,y+5,z,5,20,5)
   put(deck,0xf0783e,x,y+16,z,7,3,7)
   put(deck,ink,x,y+20,z,.42,7,.42)
  }
 }
 flush(deck);flush(clouds)
 const realm=realmView({scene,camera}),frog=makeMascot({scene,world:{elevation:()=>0},table:v.table},true)
 function tile(t){
  const {x,y,z,w,h,d,type,angle=0}=t
  const lit=t.blink>0,cracked=t.hp<t.base*.7,c=lit?0xffe9ae:t.burn>0?0xff5626:t.color
  function part(col,u,v,k,W,H,D,bright=false){
   put(bright?lamps:walls,col,x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z+k,W,H,D,0,angle)
  }
  if(type==='bay'){
   part(c,0,0,0,2.94,2.92,4.93)
   part(ink,0,-1.38,0,3,.23,5.11)
   part(milk,0,1.26,0,3,.18,5.14)
   for(const s of [-1,1]){
    part(ink,0,.07,2.47*s,2.56,1.93,.12)
    for(let i=-1;i<=1;i++)part(cracked&&i!==1?0x152239:i?glass:0x52b1bc,.8*i,.07,2.54*s,.734,1.66,.038)
    part(lit?milk:saffron,-.77,-1.077,2.491*s,.67,.116,.078,true)
    part(ink,1.41*s,0,0,.22,2.6,5.13)
    part(milk,1.452*s,.03,0,.15,2.19,.38)
    part(c,0,.02,2.61*s,2.69,.073,.14)
   }
   if(cracked)for(let i=0;i<4;i++)part(ink,-.54+.24*i,.73-.38*i,2.61,.37,.45,.13)
  }else{
   if(type==='cap'&&abs(x)>8){
    const high=abs(x)===13.5||abs(x)===22||abs(x)===27
    if(high){
     part(ink,0,.86,0,2.32,1.11,3.45)
     part(t.color,0,1.36,0,2.46,.21,3.5)
     part(ink,.56,2.65,.25,.11,2.54,.11)
     part(0xff382b,.56,3.96,.25,.2,.25,.2,true)
     for(let i=-1;i<=1;i++)part(0xffca65,0,.86+i*.23,1.76,1.57,.085,.13,true)
    }else{
     for(const s of [-1,1]){
      part(ink,s*.93,.91,2.52,.064,1.21,.064)
      part(saffron,0,1.48,s*2.52,3,.077,.077)
      part(milk,s*.93,.92,-2.52,.064,1.2,.064)
     }
    }
   }
   if(type==='bridge'){
    for(let i=-2;i<=2;i++)part(saffron,i*.57,0,1.46,.36,.69,.15)
   }
   part(c,0,0,0,w*.993,h*.964,d*.99)
   part(ink,0,-h*.4,0,w,.16,d)
   for(const k of [-1,1]){
    part(type==='cargo'?ink:milk,k*w*.37,0,0,.178,h+.055,d+.06)
    part(0x96fdff,0,.03,d*.5*k,.72,.091,.065,true)
   }
  }
 }
 function robot(t,clock){
  const a=t.yaw,g=sin(t.step),lean=(t.kick||0)*.29
  const plate=t.blink?milk:t.hp<60?0xb34532:t.color
  function unit(c,u,v,k,w,h,d,r=0,glow=false){
   k+=lean*v
   put(glow?lamps:mob,c,t.x+u*cos(a)+k*sin(a),v+.054*abs(g),t.z-u*sin(a)+k*cos(a),w,h,d,a,0,r+lean)
  }
  unit(ink,0,1.2,0,.74,.6,.6)
  unit(plate,0,1.56,0,1.01,.56,.71)
  unit(ink,0,1.6,-.36,.68,.33,.08)
  unit(milk,0,2.21,0,1.02,.68,.82)
  unit(ink,0,2.22,-.39,.91,.43,.15)
  for(const s of [-1,1]){
   const k=s*g
   unit(0x46ffe7,s*.19,2.22,-.476,.12,.18,.031,0,true)
   unit(ink,.247*s,.61,.14*k,.307,.84,.37,k*.36)
   unit(plate,.247*s,.177+max(0,k)*.145,.23*k-.1,.39,.29,.63)
   unit(plate,.69*s,1.59,0,.32,.45,.64)
   unit(ink,.692*s,1.15,-k*.14,.27,.57,.41,-k*.49-.37)
   unit(milk,.69*s,.87,-k*.22-.14,.35,.39,.45)
  }
  unit(t.stun?0xff523a:0x6af7f4,0,1.62,-.414,.43,.082+.024*sin(clock*6),.048,0,true)
 }
 let last
 return (s,range,dt,renderer)=>{
  const b=s.realm,d=b.cloud,p=s.hero
  walls.count=lamps.count=mob.count=bits.count=fog.count=0
  for(const a of d.tiles)if(a.live&&a.type!=='bot')tile(a)
  for(const a of d.fall)tile(a)
  for(const a of d.bots)if(a.live)robot(a,s.clock)
  for(const a of d.chips){
   const u=a.u*min(1,a.life*3)
   put(bits,a.color,a.x,a.y,a.z,u,u*.71,u*1.32,a.life*5,a.life*6)
  }
  for(const a of d.smoke){
   const r=1.86*sin(PI*a.age/1.37)**.55
   put(fog,0xffead4,a.x,a.y+a.age*2.4,a.z,r,r*.96,r*1.1)
  }
  for(const m of [walls,lamps,mob,bits,fog])flush(m)
  frog.node.visible=b.id===1&&range>.82
  if(frog.node.visible)frog.pose(p,dt,false,b)
  realm(s,range)
  renderer.shadowMap.needsUpdate=d!==last||d.updated||!!d.fall.length||s.clock-(d.shadow||0)>.098
  if(renderer.shadowMap.needsUpdate){d.updated=false;last=d;d.shadow=s.clock}
  sky.position.copy(camera.position)
  renderer.render(scene,camera)
 }
}
