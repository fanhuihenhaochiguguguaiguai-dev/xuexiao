import {bakeMotion} from './motionClips'
import * as T from 'three'
import {sin,cos,abs,PI,max,min,hypot,clamp} from './space'
const dark=0x242433,white=0xfff8ed
const shirts=[0x246b94,0xbf4a37,0x248779,0xedb947,0x7d6997,0x24374b,0xd18955,0x9d5149,0x476166]
const skin=[0xe6a478,0xf5bd94,0xcc8e63,0xf4bb93,0xf1ad7c]
const hair=[0x332126,0x231d27,0x5b372b,0x302633,0x432a20]
const V=(...a)=>new T.Vector3(...a)
export function neighbors(root,v){
 const sample=bakeMotion(v.tex.actor)
 const batches=[]
 const mat=new T.MeshPhongMaterial({specular:0x15121a,shininess:12})
 const batch=(geometry,n,m=mat)=>{
  const b=new T.InstancedMesh(geometry,m,n)
  b.count=0;b.frustumCulled=false;b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(b);batches.push(b);return b
 }
 const oval=batch(new T.SphereGeometry(1,16,12),2300)
 const far=batch(new T.SphereGeometry(1,7,6),1900)
 const tube=batch(new T.CylinderGeometry(.92,1,1,10),750)
 // Elliptic cross sections taper at the jaw, cheekbones, neck and shoulder seams.
 function contour(rows,n){
  const vertices=[],triangles=[]
  for(const [i,[y,rx,rz,z]] of rows.entries()){
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,index=i*n+j,next=i*n+(j+1)%n
    vertices.push(sin(a)*rx,y,cos(a)*rz+z)
    if(i)triangles.push(index-n,next-n,index,next-n,next,index)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(triangles);g.computeVertexNormals();return g
 }
 const faceShape=batch(contour([[-.16,.01,.016,-.047],[-.151,.055,.055,-.05],[-.126,.088,.087,-.035],[-.085,.113,.114,-.021],[-.039,.128,.137,-.007],[.01,.132,.136,0],[.065,.137,.137,.001],[.115,.115,.116,0],[.15,.067,.087,.006],[.164,.001,.004,0]],28),40)
 const jacket=batch(contour([[-.01,.165,.122,0],[.02,.188,.146,0],[.05,.186,.144,0],[.13,.177,.131,0],[.27,.194,.143,-.007],[.365,.222,.142,0],[.418,.228,.121,.002],[.45,.197,.09,0],[.485,.092,.078,0],[.51,.075,.073,0]],18),40)
 const edge=batch(new T.TorusGeometry(1,.064,5,26),110)
 const shadow=batch(new T.PlaneGeometry(1,1),40,new T.MeshBasicMaterial({map:v.table.shade.mat.map,depthWrite:false,transparent:true,opacity:.69}))
 const model=new T.Object3D(),color=new T.Color(),yAxis=V(0,1,0),origin=new T.Matrix4(),identity=new T.Matrix4()
 let face,head=new T.Matrix4(),body
 const set=(m,c,base)=>{
  model.updateMatrix();model.matrix.premultiply(base)
  const idx=m.count++
  m.setMatrixAt(idx,model.matrix);m.setColorAt(idx,color.setHex(c))
 }
 function egg(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,mesh=body,base=origin){
  model.position.set(x,y,z);model.scale.set(w,h,d)
  model.rotation.set(rx,ry,rz,'YXZ');set(mesh,c,base)
 }
 const delta=V()
 function limb(c,x,y,z,u,k,t,r){
  delta.set(u-x,k-y,t-z)
  model.position.set((x+u)/2,(y+k)/2,(z+t)/2)
  model.scale.set(r,delta.length(),r)
  model.quaternion.setFromUnitVectors(yAxis,delta.normalize());set(tube,c,origin)
 }
 const pivot=new T.Object3D()
 function person(a,id,x,y,z,yaw,clock,eye,opts={}){
  const dd=hypot(x-eye.x,z-eye.z)
  if(dd>69)return
  const close=dd<10,detail=dd<24
  const top=opts.shirt??shirts[(id+2)%shirts.length],tone=skin[id%skin.length],locks=hair[id%5]
  body=detail?oval:far
  const feminine=id%3===0||id===4,style=id%6
  const height=opts.game?1:feminine?.95:.98+(id%4)*.019
  const g=a.gait,pose=g?sample(g):null
  const phase=a.phase||0,speed=a.speed||0,walk=g?.walk??min(1,speed/1.72),run=g?.run??clamp((speed-2.6)/3.55,0,1)
  const breadth=(feminine?.91:1.02)+.041*(id%4-1)
  const apron=!opts.game&&(id===5||id===6||id===8)
  const swing=sin(phase)*walk,hop=pose?0:abs(cos(phase))*walk*(.021+run*.036)
  const hit=sin(PI*(a.swing||0)/.43),seated=opts.seat||0
  const dip=seated*.42,turn=opts.chat?.022*sin(clock*3):.029*swing
  const jump=opts.game===1?.26*hit:a.alt>0?.038:0
  const hip=.935-dip+(pose?(pose[0]-.988)*walk:0),shoulder=hip+.452+.004*sin(clock*2.8+id)
  pivot.position.set(x,y+.083+hop+jump,z);pivot.rotation.set(0,-yaw,turn)
  pivot.scale.set(height*breadth,height,height);pivot.updateMatrix();origin.copy(pivot.matrix)
  if(seated<.1)egg(white,x,(opts.ground??y)+.081,z,1.24,.87,1,0,-PI/2,0,shadow,identity)
  const lean=-.096*run-.117*seated-.041*walk
  const legColor=id%3?0x283447:0x3b4350
  egg(legColor,0,hip+.038,0,.178,.133,.137)
  egg(top,0,hip,0,1,1,1,0,lean*2.05,0,jacket)
  egg(id%2?white:dark,0,shoulder+.039,lean,.096,.02,.089)
  if(detail&&apron){
   const denim=id===5?0x334458:id===6?0x39635c:0xb47745
   for(const sign of [-1,1])limb(denim,.119*sign,shoulder+.012,lean-.09,.095*sign,hip+.333,lean-.165,.015)
   egg(denim,0,hip+.155,lean*.49-.081,.193,.23,.106,0,lean*2)
   limb(0xefc190,-.097,hip+.203,lean-.19,.097,hip+.203,lean-.19,.006)
  }
  limb(tone,0,shoulder,lean,0,shoulder+.152,lean,.071)
  if(detail){
   for(const s of [-1,1]){
    limb(white,s*.12,shoulder+.014,lean,s*.216,shoulder-.012,lean,.017)
    if(!opts.game&&!apron&&id%2===0)limb(0x624834,s*.13,hip+.42,lean-.09,-s*.125,hip+.084,-.111,.013)
   }
   egg(white,.089,shoulder-.089,lean-.135,.024,.014,.005)
   if(!opts.game&&!apron&&id%2===0&&!seated)egg(0xa26842,0,hip+.273,.148+lean*.4,.16,.215,.092)
  }
  for(const s of [-1,1]){
   const st=swing*s,up=max(0,s*cos(phase))*walk
   const kick=opts.game===2&&s===1?hit:0
   const idx=s>0?9:1
   const fit=(v,i,bias=0)=>pose?v+(pose[idx+i]+bias-v)*walk*(1-seated):v
   let kneeZ=-.047-st*.208-.35*seated-kick*.27
   let footZ=-st*(.292+.135*run)+up*(.109+run*.118)-.48*seated-kick*.73
   let fy=.092+up*(.155+.11*run)+kick*.396+seated*.17+abs(st)*.054
   let ky=(hip+fy)*.5+.177*seated+.065*up
   if(!kick&&pose){
    kneeZ=fit(-.047,1);footZ=fit(0,3)
    fy=max(.08,fit(.092,2,-.047));ky=fit(ky,0)
   }
   const tx=.109*s
   limb(legColor,tx,hip,0,tx,ky,kneeZ,.094)
   egg(legColor,tx,ky,kneeZ,.087,.095,.093)
   limb(legColor,tx,ky,kneeZ,tx,fy+.047,footZ,.066)
   egg(white,tx,fy-.019,footZ-.05,.074,.049,.146)
   egg(id%2?top:0x39434a,tx,fy+.011,footZ-.039,.073,.059,.128)
   const racket=opts.game>=3&&s===1,shoot=opts.game===1?hit:0
   const gesture=opts.chat&&s===1?.5+.5*sin(clock*3.7):0
   let elbow=shoulder-.295+.194*shoot+.086*run,ez=lean+st*(.18+.128*run)+.03-.143*seated-.22*shoot
   let wrist=elbow-.267+run*.338+.768*shoot+.211*seated+.198*gesture
   let wz=ez-.106-run*.19-.217*seated-.127*shoot-.12*gesture,wx=.237*s
   if(!shoot&&!opts.chat&&pose){
    elbow=fit(elbow,4);ez=fit(ez,5);wrist=fit(wrist,6);wz=fit(wz,7)
   }
   if(racket){elbow+=.157;ez=lean-.125;wrist=shoulder-.251+.446*hit;wz=-.29-.22*hit;wx=.48-.42*hit}
   if(opts.dribble&&s===1){wrist=.97+.22*abs(sin(clock*8));wz=-.324;wx=.314;ez=-.14}
   const ex=(.246+.01*run)*s
   egg(top,.197*s,shoulder-.067,lean,.084,.095,.088)
   limb(top,.2*s,shoulder-.06,lean,ex,elbow,ez,.079)
   egg(top,ex,elbow,ez,.067,.077,.071)
   limb(tone,ex,elbow,ez,wx,wrist,wz,.048)
   egg(tone,wx,wrist,wz,.044,.07,.05)
   if(close){
    egg(tone,wx-.022*s,wrist+.008,wz-.041,.021,.033,.022)
    limb(s===1&&id%2?dark:white,ex*.24+wx*.76,elbow*.24+wrist*.76,ez*.24+wz*.76,ex*.13+wx*.87,elbow*.13+wrist*.87,ez*.13+wz*.87,.052)
    egg(dark,tx,fy-.053,footZ-.053,.075,.021,.145)
   }
   if(racket){
    const ax=.57-.87*hit,ay=.825
    limb(inkBlue,wx,wrist,wz,wx+ax*.42,wrist+ay*.42,wz,.017)
    const u=wx+ax*.575,k=wrist+ay*.575
    egg(0xeb6836,u,k,wz,.137,.184,.142,-Math.atan2(ax,ay),0,0,edge)
    for(let j=-2;j<=2;j++)limb(white,u+j*.04-.094*ax,k-.094,wz,u+j*.04+.094*ax,k+.094,wz,.004)
   }
  }
  pivot.position.set(0,shoulder+.236,lean-.025)
  pivot.rotation.set(opts.chat?.037*sin(clock*4):.015,opts.chat?.064*cos(clock*2.2):.07*swing,opts.chat?.049*sin(clock*1.4):0)
  pivot.scale.set((.93+style*.017)/breadth,1,1);pivot.updateMatrix();head.multiplyMatrices(origin,pivot.matrix)
  face=(c,x,y,z,w,h,d,rz=0,rx=0,m=body)=>egg(c,x,y,z,w,h,d,rz,rx,0,m,head)
  if(detail)face(tone,0,0,0,1,.974+.024*(id%4),1,0,0,faceShape)
  else face(tone,0,.002,0,.136,.168,.137)
  face(locks,0,.065,.031,.151,.143,.145)
  if(!detail)return

  face(locks,0,.131,-.031,.148,.078,.116,.08)
  const side=style%2===0?1:-1
  if(style===1||id===2){
   const cap=id===2?0x275477:0x953328
   face(cap,0,.11,.003,.154,.109,.165)
   face(cap,0,.089,-.126,.144,.016,.122,0,-.086)
   face(white,0,.118,-.159,.025,.016,.006)
  }else if(style===5||style===0){
   for(let j=0;j<5;j++)face(locks,(j-2)*.039,.115+.008*j,-.098,.042,.087,.044,-.91*side)
  }else{
   for(let j=-3;j<=3;j++)face(locks,.039*j,.119+.009*j*side,-.109+.006*j*j,.044,.051+(j%2)*.012,.047,.59*side)
  }
  if(feminine&&style===3)for(const d of [-1,1])face(locks,.126*d,-.048,.049,.044,.164,.079,.05*d)
  if(feminine){
   face(locks,0,-.042,.087,.15,.19,.093)
   face(locks,0,.143,.143,.077,.079,.074)
  }
  for(const s of [-1,1]){
   face(tone,s*.131,-.017,0,.023,.043,.031)
   face(locks,s*.128,.026,-.009,.022,.078,.066)
   if(!close)continue
   const blink=.08+.92*clamp((1+cos(clock*1.89+id))/.017,0,1)
   const X=(.049+.002*(id%3))*s,Y=-.002
   const look=opts.chat?.003*sin(clock*2.8+id):0
   face(locks,X,Y+.004,-.128,.029,.013*blink,.01)
   face(0xfff4df,X,Y,-.128,.027,.012*blink,.011)
   face(0x4a3029,X+look,Y,-.139,.011,.011*blink,.005)
   face(0x19141b,X+look,Y,-.142,.007,.009*blink,.003)
   face(white,X+look-.004,Y+.005,-.145,.0027,.0027*blink,.002)
   face(locks,X,.029+.004*sin(clock*3+id),-.126,.031,.0049,.006,-s*(.09+.042*style))
   if(feminine)face(0xe89676,.077*s,-.044,-.108,.019,.006,.004)
   if(style===1||style===5)face(dark,X,.001,-.149,.045,.038,.041,0,0,edge)
   if(feminine)face(0xe8b96a,s*.137,-.049,-.011,.009,.014,.011)
  }
  if(!close)return
  if(style===1||style===5)face(dark,0,.005,-.151,.013,.003,.003)
  face(tone,0,-.027,-.136,.014,.031,.016)
  face(tone,0,-.043,-.146,.017,.014,.015)
  const lip=opts.chat?(.5+.5*sin(clock*18))*abs(sin(clock*3)):0
  face(0x843f37,0,-.083,-.139,.032,.004+.011*lip,.004)
  for(const s of [-1,1])face(0x863f35,s*.028,-.08,-.135,.011,.003,.005,s*.41)
  face(0xe88a76,0,-.09-.009*lip,-.134,.021,.004,.003)
 }
 const inkBlue=0x1b4863
 return {person,reset(){for(const m of batches)m.count=0},flush(){for(const m of batches)if(m.count){
  if(__CHECK__&&m.count>m.instanceMatrix.count)throw Error('人物实例容量不足')
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
 }}}
}
