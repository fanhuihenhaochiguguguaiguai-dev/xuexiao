import * as T from 'three'
import {boardwalk} from './boardwalk'
import {neighbors} from './neighbors'
import {cityCar} from './cityCar'
import {games} from './games'
import {canvas} from './render'
import {PI,sin,cos,mix,dist} from './space'
const shirts=[0x246b94,0xbf4a37,0x248779,0xedb947]
export function dayCamera(s,camera){
 const w=s.week,m=w.match,n=w.talk
 if(m){
  const {x,z,l}=m.c,p=m.players[0],b=m.b
  const far=Math.max(0,p.z-b.z)
  const side=m.pairs&&m.id<2?p.x*.38+b.x*.34:p.x*.71+b.x*.22
  const depth=m.id>=2?l+6.5:Math.max(p.z+7.6,b.z+5)
  const height=m.id>=2?7:m.pairs?9.81:5.69+Math.min(far*.098,2)
  camera.position.set(x+side,height,z+depth)
  camera.lookAt(x+side*.82,1.12,z+(m.id>=2?.46:p.z*.6+b.z*.4-5.28))
  camera.fov=56
 }else if(n){
  const a=n.yaw,f=sin(a),c=-cos(a),pic=w.portrait
  const d=pic?3.6:1.32,y=.083+1.623*(n.id%3===0||n.id===4?.95:.98+n.id%4*.019)
  camera.position.set(n.x+f*d,y+.012,n.z+c*d)
  camera.lookAt(n.x+(pic?-.39:-.406)*(-c),pic?1.14:y-.079,n.z-(pic?.39:.406)*f)
  camera.fov=pic?39:34
 }else return false
 camera.updateProjectionMatrix();return true
}
function equipment(root,v){
 const items=games.map((g,i)=>{
  const map=canvas(256,128,(c,w,h)=>{
   c.fillStyle='#'+g.ball.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
   c.strokeStyle=i===0?'#231b15':'white';c.lineWidth=4
   if(i===1){
    for(let k=0;k<4;k++)for(let j=0;j<3;j++){
     c.fillStyle='#18384c';c.beginPath()
     for(let m=0;m<5;m++)c.lineTo(k*64+j%2*32+17*sin(m*PI*.4),18+j*47+14*cos(m*PI*.4))
     c.fill()
    }
   }else for(let k=0;k<2;k++){
    c.beginPath()
    for(let j=0;j<=256;j++)c.lineTo(j,64+(k?1:-1)*33*cos(j*PI/64))
    c.stroke()
    if(!i)c.strokeRect(128*k,0,128,128)
   }
  })
  const ball=new T.Mesh(new T.SphereGeometry(i===3?.119:g.r,22,16),new T.MeshPhongMaterial({map}))
  if(i===2){
   const skirt=new T.Mesh(new T.CylinderGeometry(.113,.04,.203,12,1,true),new T.MeshBasicMaterial({color:0xfff1b6,side:T.DoubleSide}))
   skirt.position.y=.132;ball.add(skirt)
  }
  root.add(ball);return ball
 })
 const ring=new T.Mesh(new T.RingGeometry(.51,.58,36),new T.MeshBasicMaterial({color:0xffd04f,side:T.DoubleSide}))
 ring.rotation.x=-PI/2
 const shade=new T.Mesh(new T.PlaneGeometry(.79,.79),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,opacity:.82,depthWrite:false}))
 shade.rotation.x=-PI/2;root.add(shade,ring)
 return m=>{
  for(const [i,o] of items.entries())o.visible=i===m?.id
  shade.visible=!!m;ring.visible=!!m?.pin
  if(!m)return
  const b=m.b,g=m.c,ball=items[m.id]
  ball.position.set(g.x+b.x,b.y+.077,g.z+b.z)
  if(m.id===2)ball.rotation.set(-Math.atan2(b.vz||0,-(b.vy||0)),0,0)
  else ball.rotation.x=m.time*5
  shade.position.set(g.x+b.x,.083,g.z+b.z)
  if(m.pin)ring.position.set(g.x+m.pin.x,.085,g.z+m.pin.z)
 }
}
export function dayView(v){
 let street,people,root,car,ball,active=false
 const pins=[]
 return (s,dt,eye,range)=>{
  const w=s.week,on=!!w&&!s.menu
  if(!on&&!active)return
  if(!root){
   root=new T.Group();v.scene.add(root)
   street=boardwalk(v);people=neighbors(root,v);car=[0,1,2].map(i=>cityCar(root,v,i));ball=equipment(root,v)
   const marker=new T.Mesh(new T.OctahedronGeometry(.136),new T.MeshBasicMaterial({color:0xffcf68}))
   for(let i=0;i<9;i++){const pin=marker.clone();pins.push(pin);root.add(pin)}
  }
  if(active!==on)v.renderer.shadowMap.needsUpdate=true
  v.week=active=root.visible=on
  street.visible=on&&eye.z>90
  if(!on)return
  const m=w.match,p=s.hero,t=w.transition,n=w.talk,time=s.clock
  w.gearPose=null
  const hero=(a,id,x,y,z,yaw,clock,eye,opts)=>{
   if(!w.story.armor)return people.person(a,id,x,y,z,yaw,clock,eye,opts)
   w.gearPose={gait:a.gait,x,y,z,yaw,alt:a.alt,speed:a.speed,flying:a.flying,stroke:a.swing||0,...opts}
  }
  car.forEach((update,i)=>update(s.cars[i],dt,t))
  ball(m);people.reset()
  w.detailed??=new Set();w.detailed.clear()
  if(!m&&!n)for(const group of [s.campus.students,s.campus.pedestrians])for(const a of group||[]){
   if(w.detailed.size>=12||a.sitting||a.holding||Math.abs(a.x-eye.x)>13||dist(a,eye)>12)continue
   w.detailed.add(a)
   people.person(a,100+a.id,a.x,a.id<6?s.world.elevation(a.x,a.z):0,a.z,a.yaw,time,eye)
  }
  for(const q of w.people){
   const isTalk=n===q
   const pin=pins[q.id]
   if(pin){
    pin.visible=!m&&!n&&dist(q,p)<36
    pin.position.set(q.x,2.37+.075*sin(time*2.8),q.z);pin.rotation.y=time
   }
   if(m&&w.roster.indexOf(q.id)>0||n&&!isTalk&&(w.portrait||dist(n,q)<4))continue
   people.person(q,q.id,q.x,0,q.z,q.yaw,time,eye,{chat:isTalk&&!w.portrait})
  }
  if(n?.from)people.person(n,n.id,n.x,0,n.z,n.yaw,time,eye,{chat:true})
  if(m){
   for(const [i,a] of m.players.entries()){
    ;(i?people.person:hero)(a,i?w.roster[i]:17,m.c.x+a.x,0,m.c.z+a.z,a.yaw,m.time,eye,
     {game:m.id+1,dribble:m.id===0&&m.owner===i,shirt:i%2?(w.story.shirt===1?0x324966:0xd75238):shirts[w.story.shirt]})
   }
  }else if(n){
   if(w.portrait)hero(p,17,n.x-.77*cos(n.yaw),0,n.z-.77*sin(n.yaw),n.yaw,time,eye,{shirt:shirts[w.story.shirt]})
  }else if(s.car||t){
   const c=s.car||t.car,k=t?(t.enter?t.u:1-t.u):1,u=k*k*(3-2*k)
   const x=c.x-.376*cos(c.yaw)+.42*sin(c.yaw),z=c.z-.376*sin(c.yaw)-.42*cos(c.yaw)
   hero({phase:k*9,speed:t?1.81:0},17,mix(t?.x??x,x,u),u*(c.id>=3?.21:c.id===2?-.046:.014),mix(t?.z??z,z,u),c.yaw,time,eye,{seat:u,shirt:shirts[w.story.shirt]})
  }else if(range>.9){
   hero(p,17,p.x,p.y,p.z,p.yaw,time,eye,{ground:p.y-p.alt,shirt:shirts[w.story.shirt],seat:s.campus.seat?1:0})
  }
  people.flush()
 }
}
