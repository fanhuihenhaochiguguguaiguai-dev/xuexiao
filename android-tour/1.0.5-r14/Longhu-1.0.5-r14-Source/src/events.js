import {V} from './render'
import * as T from 'three'
import {sites,dist,PI,tau,cos,sin,clamp,max,min} from './space'
export class AudioScene{
 constructor(){this.muted=false;this.ready=false}
 start(){
  try{
   if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
   const c=this.ctx=new AudioContext()
   this.bus=c.createGain();this.bus.gain.value=this.muted?0:.52;this.bus.connect(c.destination)
   const buf=this.wind=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buf.getChannelData(0)
   for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
   const air=c.createBufferSource();air.buffer=buf;air.loop=true
   const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=410
   const g=c.createGain();g.gain.value=.082;air.connect(f);f.connect(g);g.connect(this.bus);air.start()
   const engine=this.engine=c.createOscillator(),speed=this.speed=c.createGain()
   engine.type='triangle';engine.frequency.value=42;speed.gain.value=.0001
   engine.connect(speed);speed.connect(this.bus);engine.start()
   this.ready=true;this.stepTime=0;this.birdTime=2.5
  }catch{this.ready=false}
 }
 silence(toggle){this.muted=toggle;this.update(false)}
 update(enabled){
  if(this.bus)this.bus.gain.setTargetAtTime(this.muted||!enabled?.00001:.47,this.ctx.currentTime,.06)
 }
 tone(start,end,duration,vol=.2,delay=0,type='sine'){
  if(!this.ready||this.muted)return
  const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain()
  o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.011);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g);g.connect(this.bus);o.start(t);o.stop(t+duration+.012)
 }
 noise(cut,vol,duration){
  if(!this.ready||this.muted)return
  const c=this.ctx,t=c.currentTime,o=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter()
  o.buffer=this.wind;f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(85,t+duration)
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(f);f.connect(g);g.connect(this.bus);o.start(t,Math.random());o.stop(t+duration)
 }
 play(name){
  if(name==='thunder'){this.tone(195,740,.62,.22);this.noise(1720,1.7,.28);this.tone(366,864,.51,.14,.13)}
  if(name==='comet'){this.noise(560,.25,.28);this.tone(380,95,.37,.25);this.tone(210,740,.27,.08,.074)}
  if(name==='hiss'){this.noise(1470,.165,.13);this.tone(120,76,.16,.074)}
  if(name==='spark'){this.tone(784,143,.17,.162);this.noise(3300,.093,.111)}
  if(name==='rumble'){this.tone(145,36,.49,.55);this.noise(890,.37,.56)}
  if(name==='shatter'){this.tone(988,526,.13,.12);this.noise(1704,.16,.21)}
  if(name==='pulse'){this.tone(1080,123,.18,.23);this.tone(224,46,.19,.54);this.noise(4600,.16,.38);this.tone(412,88,.13,.116,.045)}
  if(name==='impact'){this.tone(1668,1104,.071,.13,.032);this.noise(1820,.12,.18)}
  if(name==='lunge'){this.tone(94,225,.26,.23);this.noise(616,.29,.32)}
  if(name==='wave'){this.tone(198,30,.64,.63);this.noise(2010,.7,1);this.tone(660,1320,.28,.11,.062)}
  if(name==='jump')this.noise(2245,.20,.15)
  if(name==='land'){this.noise(872,.24,.36);this.tone(101,52,.153,.26)}
  if(name==='dash')this.noise(3300,.34,.42)
  if(name==='bump'||name==='hurt'){this.noise(890,.61,.41);this.tone(105,31,.41,.73)}
  if(['take','signal','start'].includes(name)){
   for(const [j,n] of (name==='signal'?[440,554,659,880,1108]:[466,698]).entries())this.tone(n,n,.32,.21,j*.109)
  }
  if(name==='tap')this.tone(435,548,.081,.13)
 }
 tick(s,dt){
  if(!this.ready)return
  this.update(s.running)
  const c=this.ctx,k=Math.abs(s.car?.speed||0)
  this.speed.gain.setTargetAtTime(k?.08+.19*k/20:.0001,c.currentTime,.1)
  this.engine.frequency.setTargetAtTime(61+5.1*k,c.currentTime,.09)
  if(s.car||!s.running)return
  if((!s.realm||s.realm.id===1)&&s.hero.speed>.71&&!s.hero.flying&&s.hero.alt===0){
   this.stepTime-=dt
   if(this.stepTime<0){this.noise(715,.345,.198);this.tone(89,44,.115,.23);this.stepTime=.42-min(1,s.hero.speed/6.2)*.187}
  }
  this.birdTime-=dt
  if(this.birdTime<0){
   this.birdTime=6+Math.random()*7
   this.tone(2131,3122,.169,.026);this.tone(3025,2170,.173,.023,.139);this.tone(2332,2706,.18,.023,.36)
  }
 }
}
const basic=(color,opt={})=>new T.MeshBasicMaterial({color,...opt})
const metal=(color,opt={})=>new T.MeshStandardMaterial({color,metalness:.23,roughness:.62,...opt})
const box=new T.BoxGeometry
function part(root,geom,mat,x,y,z,sx=1,sy=1,sz=1){
 const mesh=new T.Mesh(geom,mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);root.add(mesh);return mesh
}
function circle(root,x,y,z,r,color){
 const ring=part(root,new T.RingGeometry(r*.97,r,72),basic(color,{side:T.DoubleSide,transparent:true,opacity:.85}),x,y,z)
 ring.rotation.x=-PI/2;return ring
}
export class Effects{
 constructor(v,sound){
  this.v=v;this.sound=sound;this.scene=v.scene;this.events=[];this.screen=0
  this.signals=[]
  const body=metal(0x253739),edge=metal(0xb0b3a8),dark=metal(0x172c32)
  for(let j=0;j<sites.length;j++){
   const {x,z}=sites[j],root=new T.Group
   v.scene.add(root);root.position.set(x,v.world.elevation(x,z),z)
   const ring=circle(root,0,.083,0,1.5,0xffb441),casing=metal(0xd1d4bf)
   part(root,box,dark,0,.25,0,.984,.47,.862)
   part(root,box,body,0,.89,0,.6,1.19,.56)
   for(let k of [-1,1])part(root,box,casing,k*.329,.921,0,.092,1.42,.675)
   part(root,box,edge,0,1.56,0,.81,.11,.61)
   const led=part(root,box,ring.material,0,1.115,0,.491,.452,.583)
   part(root,box,dark,0,1.24,0,.461,.132,.597)
   for(let k of [-1,1]){
    part(root,box,edge,.305*k,2,0,.041,1.58,.047)
    part(root,box,ring.material,.305*k,2.727,0,.068,.126,.067)
   }
   const flag=part(root,new T.OctahedronGeometry(.236),basic(0xeed3a2,{wireframe:true}),0,2,0)
   this.signals.push({root,led,flag,ring})
   v.world.rect(x,z,.84,.82,1.61,0,'marker')
  }
  // Birds are rendered as a single dynamic flock.
  const points=new Float32Array(22*6*3),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(points,3))
  this.flock=new T.Mesh(g,basic(0x3c4653,{side:T.DoubleSide}));this.flock.frustumCulled=false
  v.scene.add(this.flock)
 }
 spawn(m,t,update){
  this.scene.add(m);this.events.push({m,t,age:0,update})
 }
 emit(key,p,arg){
  const up=V(0,1,0)
  this.sound.play(key)
  const y=p.y??this.v.world.elevation(p.x,p.z)
  if(key==='pulse'){
   const a=V(p.x+.225*cos(p.yaw)+.75*sin(p.yaw),y+1.37-.4*sin(p.look||0),p.z+.225*sin(p.yaw)-.75*cos(p.yaw)),b=V(arg.x,arg.y,arg.z),len=a.distanceTo(b)
   this.screen=p.aim?.009:.027

   for(let j=0;j<2;j++){
    const bolt=new T.Mesh(new T.CylinderGeometry(j?.12:.026,j?.043:.019,len,9),basic(j?0x3be3ff:0xfffdf1,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    bolt.position.lerpVectors(a,b,.5);bolt.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
    this.spawn(bolt,.133,(o,f)=>{o.material.opacity=(1-f)**2*(j?.49:1)})
   }

  }
  if(key==='signal'||key==='wave'||key==='clear'||key==='impact'||key==='heal'){
   const rad=key==='wave'?9.6:key==='impact'?.62:2.55,color=key==='wave'?0x62eeff:0xf9c56b
   const ring=circle(this.scene,p.x,y+.13,p.z,rad,color)
   this.spawn(ring,.57,(m,f)=>{m.scale.setScalar(1-(1-f)**3);m.material.opacity=(1-f)*.96})
  }
  if(key==='bump'||key==='hurt')this.screen=.117
 }
 tick(sim,dt,time,eye){
  this.screen*=Math.exp(-dt*19)
  for(let i=this.events.length-1;i>=0;i--){
   const a=this.events[i];a.age+=dt
   if(a.age>=a.t){this.scene.remove(a.m);a.m.geometry.dispose();a.m.material.dispose();this.events.splice(i,1)}else a.update(a.m,a.age/a.t)
  }
  this.signals.forEach(({root,flag,ring},j)=>{
   root.visible=!sim.horde&&!sim.menu&&!sim.peace&&dist(eye,root.position)<140
   if(root.visible){
    const ok=sim.active&(1<<j)
    ring.material.color.set(ok?0x55edbd:j===4&&sim.count<4?0x8e9aa4:0xffbd4f)
    flag.rotation.y=time;flag.position.y=2.15+.093*sin(2*time)
    flag.material.color.copy(ring.material.color);ring.material.opacity=ok?.58:.8+.18*cos(time*2)
   }
  })
  let data=this.flock.geometry.attributes.position
  for(let k=0;k<22;k++){
   const u=k*.0037+time*.025,dx=13*sin(k*85),dz=9*cos(k*73)
   const x=83+132*cos(1.3+u)+dx,y=40+7*cos(1.4*u+k*185),z=120+106*sin(1.3+u)+dz
   for(let i=0;i<2;i++){
    data.setXYZ(k*6+i*3,x,y,z+.13);data.setXYZ(k*6+i*3+1,x+.48*(i?1:-1),y+.19*sin(9*time+k),z+.32);data.setXYZ(k*6+i*3+2,x,y,z-.18)
   }
  }
  data.needsUpdate=true
 }
}

