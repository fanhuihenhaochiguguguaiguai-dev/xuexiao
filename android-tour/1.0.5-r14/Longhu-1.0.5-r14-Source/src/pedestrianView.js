import {population} from './footpaths'
import * as T from 'three'
const {sin,cos,PI}=Math
// Civilian profiles in metres. Body, limbs and clothing share one mesh per silhouette.
// Motion and clothing tint are per instance. No skeleton or animation mixer per passer-by.
function profile(longHair,far){
 const pos=[],rgb=[],attr=[],ix=[]
 const skin=0xddad8d,hair=0x271d1b
 function cut(x,z,rows,color,limb=0,tint=0,n=far?5:11){
  const col=new T.Color(color),first=pos.length/3
  for(let r=0;r<rows.length;r++){
   const [y,w,d,off=0,bias=0]=rows[r]
   for(let j=0;j<n;j++){
    const a=j*PI*2/n,k=first+r*n+j,l=first+r*n+(j+1)%n
    pos.push(x+bias+w*sin(a),y,z+off+d*cos(a))
    rgb.push(col.r,col.g,col.b);attr.push(limb,tint)
    if(r)ix.push(k-n,l-n,k,l-n,l,k)
   }
  }
 }
 const shirt=0xf4f4f2
 cut(0,0,[[.77,.15,.097],[.81,.183,.131],[.91,.192,.136],[1.078,.156,.115],[1.25,.188,.136,-.015],[1.36,.211,.113],[1.425,.138,.081],[1.438,0,0]],shirt,0,1)
 cut(0,0,[[1.387,.061,.067],[1.535,.057,.069,-.016]],skin)
 cut(0,-.02,[[1.476,.027,.031,-.071],[1.503,.067,.078,-.034],[1.567,.088,.108,-.009],[1.643,.091,.112],[1.711,.067,.08],[1.743,.01,.017]],skin)
 cut(0,0,[[longHair?1.29:1.55,.091,.056,.069],[1.607,.101,.092,.019],[1.644,.105,.129,-.013],[1.684,.105,.136,-.016],[1.734,.077,.096,-.01],[1.756,.018,.035]],hair)
 if(!far){
  cut(0,-.136,[[1.553,.016,.008],[1.565,.014,.017],[1.602,.004,.001]],skin,0,0,6)
  cut(0,-.13,[[1.529,.019,.002],[1.534,.023,.003],[1.537,.009,.002]],0x95554a)
  cut(0,.135,[[.929,.043,.05],[.966,.146,.097],[1.212,.141,.105],[1.31,.126,.081],[1.36,0,0]],0x383b43)
  cut(0,.234,[[.985,.112,.025],[1.102,.109,.03],[1.134,.086,.013]],0x545a67)
  cut(0,.26,[[1.061,.036,.006],[1.076,.036,.006]],0xdcd4cd)
  cut(0,0,[[1.37,.081,.094],[1.445,.076,.09],[1.46,.06,.072]],0xc9c4bf,0,1)
 }
 for(const s of [-1,1]){
  if(!far){
   for(const [y,w,c] of [[1.591,.015,0x362729],[1.605,.022,hair]])cut(s*.037,-.131,[[y-.003,w*.87,.002],[y+.002,w,.003]],c)
   cut(s*.089,0,[[1.54,.008,.012],[1.574,.014,.021],[1.6,.005,.007]],skin)
   cut(s*.118,0,[[1.01,.018,.133],[1.25,.024,.139,-.011],[1.383,.026,.118],[1.439,.015,.051]],0x333843)
   cut(s*.218,0,[[1.049,.062,.06],[1.081,.064,.065],[1.09,.065,.067]],0xaba99e,2*s,1)
  }
  cut(s*.215,0,[[.855,.04,.037,-.051,s*.019],[1.075,.057,.062,0,s*.014],[1.232,.071,.081],[1.331,.07,.082],[1.387,.047,.056,0,-s*.015],[1.397,0,0,0,-s*.031]],shirt,s*2,1)
  cut(s*.234,-.051,[[.725,.019,.025,-.017],[.786,.032,.049],[.897,.031,.032]],skin,s*2)
  cut(s*.093,0,[[.098,.058,.061],[.152,.067,.068],[.324,.073,.077,.014],[.477,.08,.083],[.664,.093,.108],[.815,.1,.12],[.867,.087,.104]],longHair?0x303541:0x354563,s)
  cut(s*.093,-.044,[[.015,.07,.133],[.043,.071,.135],[.084,.066,.113],[.143,.057,.07,.052]],0xe7e4db,s)
  if(!far)cut(s*.093,-.041,[[.042,.072,.134],[.069,.072,.129]],0x3a3b41,s)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('role',new T.Float32BufferAttribute(attr,2))
 g.setAttribute('gait',new T.InstancedBufferAttribute(new Float32Array(population*4),4))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
const colors=[0x8da6bd,0xeeeae3,0xc8654e,0x464957,0x73998d,0xefe1c0,0x9990a2,0xbfa28a,0x32415b,0x59635d,0x782f35,0xc69845].map(c=>new T.Color(c))
export class PedestrianView{
 constructor(v){
  this.dummy=new T.Object3D()
  this.package=new T.Mesh(new T.BoxGeometry(.32,.239,.28),new T.MeshLambertMaterial({color:0xbc9461}))
  v.scene.add(this.package)
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 role; attribute vec4 gait;\n'+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    vColor.xyz*=mix(vec3(1.),gait.xyz,role.y);
   `).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float side=sign(role.x);
    float swing=side*clamp(gait.w,-1.,1.);
    bool startled=gait.w>7.,running=gait.w>2.5&&!startled;
    bool seat=gait.w>1.5&&gait.w<2.5;
    if(running)swing=side*(gait.w-4.);
    if(startled)swing=0.;
    if(abs(role.x)>.5){
      bool arm=abs(role.x)>1.5;
      float anchor=arm?1.31:.85;
      float bend=arm?-.41*swing:.48*swing;
      if(running)bend=arm?.37-.93*swing:.81*swing;
      if(startled)bend=arm?2.22:.18*side;
      if(seat)bend=arm?.48:1.54;
      if(!arm && transformed.y<.46){
        float k=seat?-1.54:-.51*max(.0,-swing);
        transformed.yz=mat2(cos(k),sin(k),-sin(k),cos(k))*(transformed.yz-vec2(.46,0.))+vec2(.46,0.);
      }
      transformed.yz=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*(transformed.yz-vec2(anchor,0.))+vec2(anchor,0.);
    }
    if(startled||running)transformed.z-=max(0.,transformed.y-.78)*(startled?.26:.18);
    transformed.y+=seat?-.395:.024*abs(swing);
   `)
  }
  this.models=[0,1,2].map(i=>{
   const m=new T.InstancedMesh(profile(i===1,i===2),mat,population)
   m.count=0;m.frustumCulled=false;m.receiveShadow=true
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   v.scene.add(m);return m
  })
  const shadow=this.shadow=new T.InstancedMesh(new T.PlaneGeometry(.96,1.13),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,opacity:.85,depthWrite:false}),population)
  shadow.frustumCulled=false;shadow.count=0;v.scene.add(shadow)
 }
 show(s,time,eye){
  const o=this.dummy,shadow=this.shadow
  for(const m of this.models)m.count=0
  shadow.count=0;this.package.visible=false
  if(!s.peace||s.menu||s.realm)return
  for(const group of [s.campus.students,s.campus.pedestrians])for(const a of group||[]){
   if(s.week?.detailed?.has(a))continue
   if(s.week?.talk&&(s.week.talk.from===a||(a.x-eye.x)**2+(a.z-eye.z)**2<5))continue
   const d2=(a.x-eye.x)**2+(a.z-eye.z)**2+eye.y**2
   if(d2>155**2)continue
   const k=a.id,h=.939+(k*7%15)*.009,u=.911+(k*13%17)*.012
   const m=this.models[d2>39**2?2:k%2],g=m.geometry.attributes.gait
   const color=colors[(k+Math.floor(k/7)*3)%colors.length]
   const motion=a.sitting?2:s.week&&a.gait?sin(a.phase)*a.gait.walk:sin(a.phase??(time*7.2+k))*Math.min(1,a.speed*.59)
   const mood=s.realm&&a.recover>s.clock?(a.startled>s.clock?8:4+motion):motion
   g.setXYZW(m.count,color.r,color.g,color.b,mood)
   const y=(a.id<6?s.world.elevation(a.x,a.z):.07)+.024
   o.position.set(a.x,y,a.z);o.scale.set(u,h,u);o.rotation.set(0,-a.yaw,0);o.updateMatrix()
   m.setMatrixAt(m.count++,o.matrix)
   if(a.holding){
    this.package.position.set(a.x,y+.69,a.z)
    this.package.rotation.set(0,-a.yaw,0)
    this.package.translateX(.295);this.package.translateZ(-.115);this.package.visible=true
   }
   if(d2<63**2){
    o.position.y=y+.035;o.rotation.set(-PI/2,0,0);o.updateMatrix()
    shadow.setMatrixAt(shadow.count++,o.matrix)
   }
  }
  shadow.instanceMatrix.needsUpdate=true
  for(const m of this.models)if(m.count){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.gait.needsUpdate=true}
 }
}
