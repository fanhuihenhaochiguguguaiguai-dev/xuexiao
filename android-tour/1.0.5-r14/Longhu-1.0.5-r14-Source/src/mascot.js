import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {cos,sin,PI,min,max}=Math
const gold=0xffc338,cream=0xffdf9a,umber=0x624324
// Smooth horizontal rings shaped from the side profile. Front points down local -Z.
function surface(profile,paint,segments=32){
 const curves=[0,1,2,3,4].map(i=>new T.CatmullRomCurve3(profile.map((p,j)=>new T.Vector3(p[i]||0,j,0)),false,'catmullrom',.38))
 const pos=[],col=[],idx=[],rows=(profile.length-1)*4
 for(let i=0;i<=rows;i++){
  const [y,w,d,cz,cx]=curves.map(c=>c.getPoint(i/rows).x)
  for(let k=0;k<segments;k++){
   const a=2*PI*k/segments,x=cx+w*sin(a),z=cz-d*cos(a),j=i*segments+k,n=i*segments+(k+1)%segments
   pos.push(x,y,z);col.push(...paint(x,y,z,cos(a)).toArray())
   if(i<rows)idx.push(j,j+segments,n,n,j+segments,n+segments)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function makeMascot(v,armed=false){
 const mat=new T.MeshStandardMaterial({roughness:.84,vertexColors:true}),node=new T.Group(),body=new T.Group()
 const sun=new T.Color(gold),tan=new T.Color(cream),brown=new T.Color(umber),shade=new T.Color(0xe99b20)
 const leg=[],palm=[],parts=[]
 const egg=(x,y,z,w,h,d,color,rz=0,rx=0,ry=0)=>{
  const g=new T.SphereGeometry(1,16,12).scale(w,h,d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z)
  const colors=[],c=new T.Color(color)
  for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
 }
 const finish=parent=>{
  const geo=mergeGeometries(parts.splice(0).map(g=>g.deleteAttribute('uv')))
  const obj=new T.Mesh(geo,mat);obj.receiveShadow=true;obj.castShadow=true;parent.add(obj);return obj
 }
 parts.push(surface([
  [.401,.001,.001,.004],[.414,.112,.139,-.011],[.464,.226,.236,-.009],
  [.57,.309,.321,-.004],[.718,.349,.373,-.015],[.862,.341,.364,-.013],
  [1.03,.292,.31,.002],[1.19,.235,.228,.025],[1.32,.175,.173,.018],
  [1.416,.157,.16,-.022],[1.523,.172,.188,-.066],[1.61,.144,.147,-.081],
  [1.66,.088,.09,-.082],[1.678,.001,.001,-.081]
 ],(x,y,z,c)=>{
  const belly=(x/.271)**2+((y-.86)/.361)**2
  const base=shade.clone().lerp(sun,min(1,max(0,(y-.38)*1.36)))
  return c<0?base:base.lerp(tan,T.MathUtils.smoothstep(1.08-belly,0,.221))
 },96))
 for(const s of [-1,1]){
  egg(.112*s,1.566,-.191,.046,.044,.031,0xb8d67a,0,0,-s*.52)
  egg(.117*s,1.565,-.204,.039,.038,.027,0x71a650,0,0,-s*.52)
  egg(.118*s,1.565,-.222,.026,.029,.019,0x151915)
  egg(.119*s-.008,1.575,-.239,.006,.007,.004,0xfffdeb)
 }
 egg(0,1.489,-.253,.066,.0054,.009,0x69452a)
 if(armed){
  const blue=new T.Color(0x25599e),trim=new T.Color(0xf4f6dc)
  parts.push(surface([[.45,.207,.23],[.53,.311,.328],[.715,.375,.4,-.015],[.87,.358,.389,-.01],[1.085,.31,.325],[1.15,.288,.291],[1.185,.265,.27],[1.215,.234,.24]],(x,y)=>y>1.09?trim:blue,48))
  egg(-.015,1,.343,.13,.18,.062,0x173756)
  egg(-.015,1.044,.399,.079,.019,.009,0x8dffff)
 }
 finish(body)
 for(const s of [-1,1]){
  // Bent arms with a single swept elbow and soft dark-tipped fingers.
  const path=new T.CatmullRomCurve3([[.123,1.205,.012],[.273,1.119,-.012],[.308,.977,-.091],
    [.29,.908,-.199],[.224,.871,-.31],[.165,.856,-.364],[.117,.862,-.384]].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
  if(armed)path.points=(s>0?
   [[.15,1.22,.02],[.32,1.12,.06],[.41,.98,-.08],[.38,1.02,-.24],[.31,1.21,-.31]]:
   [[-.16,1.21,.02],[-.35,1.07,-.11],[-.26,.99,-.37],[.024,1.09,-.54],[.295,1.23,-.54]]
  ).map(pt=>new T.Vector3(...pt))
  const g=new T.TubeGeometry(path,28,.078,16,false),p=g.attributes.position,cs=[]
  for(let i=0;i<p.count;i++){
   const t=Math.floor(i/17)/28,pt=path.getPointAt(t),color=sun.clone().lerp(brown,T.MathUtils.smoothstep(t,.7,1))
   const scale=.98+.24*sin(t*PI)-.3*t
   p.setXYZ(i,pt.x+scale*(p.getX(i)-pt.x),pt.y+scale*(p.getY(i)-pt.y),pt.z+scale*(p.getZ(i)-pt.z))
   cs.push(...color.toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();parts.push(g)
  if(armed){
   const end=path.points[path.points.length-1]
   egg(end.x,end.y,end.z,.088,.077,.075,umber)
   for(let i=0;i<3;i++)egg(end.x+.04,end.y+i*.027-.02,end.z-.061,.068,.017,.024,0x8b5b22)
  }else{
  egg(s*.129,.866,-.374,.059,.068,.042,0x8b5b22)
  for(let i=0;i<3;i++)egg(s*(.092+i*.006),.873-i*.032,-.389,.055,.0175,.018,0x6d491f,s*(.12+i*.05))
  egg(s*.114,.909,-.373,.049,.021,.021,0x8b5b22,-s*.55)
  }
  palm.push(finish(body))
  const hip=new T.Group();hip.position.set(s*.144,.53,0);node.add(hip)
  parts.push(surface([[-.465,.026,.039],[-.416,.038,.047],[-.316,.073,.083,-.009],[-.189,.111,.119,-.036],[-.025,.125,.124,-.036],[.054,.06,.071]],(x,y)=>brown.clone().lerp(sun,T.MathUtils.smoothstep(y,-.46,-.16)),22))
  egg(0,-.468,-.069,.102,.055,.16,0x96671f)
  for(let i=-1;i<=1;i++)egg(i*.061,-.489,-.181+.018*i*i,.038,.038,.085,0x68481e)
  finish(hip);leg.push(hip)
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(1.39,1.15),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,opacity:.76,depthWrite:false}))
 shadow.rotation.x=-PI/2
 node.add(body,shadow);v.scene.add(node)
 const shoulder=new T.Group()
 if(armed){
  shoulder.position.set(.31,1.38,0);body.add(shoulder)
  const tube=(r1,r2,z,length,color,x=0,y=0)=>{
   const g=new T.CylinderGeometry(r1,r2,length,16).rotateX(-PI/2).translate(x,y,z)
   const c=new T.Color(color),colors=[]
   for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
  }
  tube(.127,.127,-.07,1.33,0x127881)
  tube(.154,.201,.61,.18,0x273855)
  tube(.184,.184,.684,.056,0xf5aa35)
  tube(.157,.157,.717,.023,0x112132)
  tube(.12,.12,.731,.017,0xef4d28)
  tube(.092,.092,.742,.011,0xffedb4)
  tube(.185,.145,-.78,.21,0x263450)
  tube(.187,.187,-.864,.053,0xffac31)
  tube(.153,.153,-.899,.058,0x13243d)
  tube(.009,.095,-.976,.17,0xf66d4f)
  for(const z of [-.61,-.42,-.31,.114,.25,.48])tube(.14,.14,z,.046,0xffcc68)
  tube(.043,.053,-.24,.32,0x293047,.013,.159)
  tube(.042,.042,-.078,.018,0x83fafc,.013,.159)
  egg(-.02,-.135,-.34,.084,.12,.099,0xdd9d34)
  finish(shoulder)
 }
 let phase=0,time=0,weight=0,lean=0
 return {node,pose(p,dt,seated,b){
  const ground=v.world.elevation(p.x,p.z,p.y),air=p.flying||p.alt>.015,speed=p.speed||0
  node.position.set(p.x,(p.y??ground)+.02,p.z);node.rotation.y=-p.yaw
  const k=1-Math.exp(-15*dt)
  weight+=((seated||air?0:min(1,speed/3))-weight)*k
  const stride=weight
  lean+=((b?.bank||0)*.25-lean)*k
  phase+=dt*min(16,speed*2.34);time+=dt
  body.position.y=(seated?-.047:0)+.024*stride*Math.abs(sin(phase))+.005*sin(time*2.9)
  body.rotation.z=.05*stride*cos(phase);body.rotation.x=air?-.119:0
  if(armed){
   const kick=b.recoil*b.recoil
   body.rotation.z+=lean
   body.rotation.x+=.09*kick-.069*stride
   body.position.z=kick*.046
   shoulder.position.z=.086*kick
   shoulder.rotation.x=-max(-.6,min(.97,p.look||0))+.09*kick
  }
  leg.forEach((l,i)=>{
   const q=i?1:-1
   l.rotation.x=seated?1.41:air?-.35+q*.079*sin(time*4):q*.664*stride*cos(phase)
   l.position.y=(seated?.48:.53)+.074*stride*max(0,q*sin(phase))
   if(!seated&&!air){
    l.position.z=-q*.09*stride*cos(phase)
    l.rotation.x+=stride*.15*sin(phase)
   }
   palm[i].position.y=(armed&&i?.15:0)+.008*sin(time*2.9)+q*.017*stride*cos(phase)
  })
  shadow.position.y=ground+.063-node.position.y;shadow.visible=!seated&&!air
 }}
}
