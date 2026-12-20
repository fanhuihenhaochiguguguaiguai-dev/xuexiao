import {address} from './addresses'
import * as T from 'three'
import {canvas} from './render'
const {sin,cos,PI,abs}=Math
// Same affine transform for geometry, soft shadows, doors and hit volumes.
export function frame(v,x,z,a=0,Y=0,home=null,mask=63){
 const c=cos(a),s=sin(a)
 const pt=(u,t)=>[x+c*u+s*t,z+c*t-s*u]
 const local=(X,Z)=>[c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)]
 const hit=(u,t,w,d,h,lo=0,r=0)=>{
  const o=v.world.rect(...pt(u,t),w,d,home?23:Y+h,a+r,home?'room':'wall')
  if(home)Object.assign(o,{home,mask,lo,hi:h})
  else if(lo)o.bottom=Y+lo
  return o
 }
 const box=(col,u,y,t,w,h,d,mat='plain',detail=1,r=0)=>{
  const [X,Z]=pt(u,t);v.box(col,X,Y+y,Z,w,h,d,a+r,mat,detail)
 }
 const pole=(col,u,y,t,r,h,n=9,r2=r)=>{
  const [X,Z]=pt(u,t);v.pole(col,X,Y+y,Z,r,h,r2,1,n)
 }
 const wall=(mat,col,u,y,t,w,h,r=0,du=1,dv=1,detail=1)=>{
  const [X,Z]=pt(u,t);v.wall(mat,col,X,Y+y,Z,w,h,a+r,du,dv,detail)
 }
 const tag=(txt,u,y,t,w,h,r=0,fg='#ffffff',bg='',font='sans-serif')=>{
  const [X,Z]=pt(u,t);v.decal(txt,X,Y+y,Z,w,h,a+r,fg,bg,font)
 }
 return {pt,local,box,pole,hit,wall,tag}
}
export function materials(v){
 if(!v.table)return
 for(const [key,size] of [['tiles13',2.4],['baffle',1.32],['oak13',1.75],['ceiling13',1.2],['alloy13',1.4]]){
  const m=canvas(256,256,c=>{
   const g=c.createLinearGradient(0,0,50,256)
   g.addColorStop(0,'#e2e3e4');g.addColorStop(.53,'#fffffb');g.addColorStop(1,'#dfdfdb')
   c.fillStyle=g;c.fillRect(0,0,256,256)
   if(key==='oak13'){
    for(let j=0;j<256;j++){
     c.fillStyle='rgba(97,65,27,'+(.05+.04*sin(j*1.68)+.028*cos(.32*j))+')'
     c.fillRect(0,j,256,1)
    }
   }else if(key==='baffle'){
    for(let i=0;i<256;i+=16){
     c.fillStyle='#2b3235';c.fillRect(i,0,7,256);c.fillStyle='#8f989c';c.fillRect(i+7,0,2,256)
    }
   }else if(key==='alloy13'){
    for(let j=0;j<256;j+=4)for(let k=0;k<256;k+=4){
     c.fillStyle='#606265';c.fillRect(j,k,1.65,1.75)
    }
   }else for(let j=0;j<256;j+=key==='tiles13'?64:128){
    c.fillStyle=key==='tiles13'?'#a09a91':'#828281'
    c.fillRect(j,0,1,256);c.fillRect(0,j,256,1)
   }
  })
  v.material(key,m,size)
 }
 const map=canvas(1024,128,c=>{
  c.fillStyle='#172d40';c.fillRect(0,0,1024,128)
  c.fillStyle='#f3fafc';c.textAlign='center';c.textBaseline='middle';c.font='bold 92px sans-serif'
  for(let n=0;n<10;n++)c.fillText(n,51.2+102.4*n,67,95)
 })
 v.material('digits13',map,1,true)
 const board=canvas(320,480,c=>{
  c.fillStyle='#f0f7ff';c.fillRect(0,0,320,480)
  c.fillStyle='#145b92';c.fillRect(0,0,320,80)
  c.fillStyle='#ffffff';c.font='bold 35px sans-serif';c.fillText('智慧教室',23,53)
  c.fillStyle='#1e6079';c.font='bold 28px sans-serif';c.fillText('河南经贸职业学院',24,132)
  for(let j=0;j<4;j++){
   c.fillStyle=['#84b6d3','#69cabd','#e9ae5e','#9e92d0'][j]
   c.fillRect(26+j*67,178+(j%3)*42,62,35)
   c.fillStyle='#d3dce3';c.fillRect(18,173+j*42,284,3)
  }
  c.fillStyle='#244056';c.fillRect(24,350,272,102)
 })
 v.material('board13',board,1,true)
}
export function numberPlate(parent,node,u,y,t,number,a=0,width=.37,height=.139){
 if(!parent.table)return
 for(const [j,digit] of [...String(number)].entries()){
  const k=(j-1.5)*width/4
  node.wall('digits13',0xffffff,u+k*cos(a),y,t-k*sin(a),width/4+.0004,height,a,.099,1,0,Number(digit)*.1,0,1)
 }
}
// Build one local prototype per furnished room type. Only visible instances are submitted.
export function prototype(v,make,lit=true){
 if(!v.table)return ()=>{}
 const q=Object.create(v)
 q.parts=new Map
 q.bin=function(name){if(!this.parts.has(name))this.parts.set(name,{name,p:[],uv:[],c:[],n:[],idx:[]})
  return this.parts.get(name)}
 q.occlude=()=>{}
 make(q)
 const list=[],tmp=new T.Object3D
 for(const [name,d] of q.parts){
  const g=new T.BufferGeometry()
  for(let j=0;j<d.c.length;j+=3){
   const y=d.p[j+1],f=d.n[j+1],light=lit&&name!=='glow'&&name!=='board13'&&name!=='digits13'
     ?(.861+.127*f-.049*d.n[j]+.063*d.n[j+2])*(y<.115?.73:1)*(y>3.34?.91:1):1
   for(let k=0;k<3;k++)d.c[j+k]*=light
  }
  for(const [key,arr,n] of [['position',d.p,3],['normal',d.n,3],['color',d.c,3],['uv',d.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(d.idx);g.computeBoundingSphere()
  let mat=v.table[name].mat
  if(lit&&name!=='shade'){
   v.insideMats??=new Map
   if(!v.insideMats.has(name))v.insideMats.set(name,new T.MeshBasicMaterial({map:mat.map,vertexColors:true,alphaTest:mat.alphaTest}))
   mat=v.insideMats.get(name)
  }
  const mesh=new T.InstancedMesh(g,mat,96);mesh.visible=false;mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);list.push(mesh);v.scene.add(mesh)
 }
 v.dynamic.push(()=>{for(const o of list){o.count=0;o.visible=false}})
 return (x,y,z,a=0,sx=1,sy=1,sz=1)=>{
  tmp.position.set(x,y,z);tmp.rotation.set(0,a,0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix()
  for(const o of list){
   if(o.count>=96)continue
   o.setMatrixAt(o.count++,tmp.matrix)
   if(!o.visible){o.visible=true;o.instanceMatrix.needsUpdate=true}
  }
 }
}
export function homeNumbers(v,houses){
 if(!v.table)return
 const numbers=[]
 for(const h of houses)for(const [j,R] of h.rooms.entries())for(const s of [1,-1]){
  if(address(j,s))numbers.push({h,R,s,ordinal:address(j,s)})
 }
 const glyphs=Array.from({length:10},(_,i)=>prototype(v,q=>{
  q.wall('digits13',0xffffff,0,0,0,.082,.112,0,.098,1,0,i*.1+.001,0,1)
 }))
 v.dynamic.push(()=>{
  const {x,y,z}=v.camera.position
  if(x<120||y>22||z< -95||z>214)return
  for(const {h,R,s,ordinal} of numbers){
   if(abs(x-R.x)>18||abs(z-R.z)>11)continue
   const n=h.level(y-1.55),Y=.48+n*h.height+1.56*h.scale
   if(!address(R.j,s,n))continue
   const id=roomCode(h.no,n,ordinal)
   for(let j=0;j<4;j++){
    const dx=s*(-1.33*h.pitch/4-(j-1.5)*.063)
    glyphs[+id[j]](R.x+dx,Y,R.z+s*1.169+R.slope*dx,(s>0?PI:0)-Math.atan(R.slope))
   }
  }
 })
}
export const roomCode=(building,n,k)=>''+building+(n+1)+String(k).padStart(2,'0')

