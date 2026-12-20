import {dreamView} from './dreamView'
import {dayCamera,dayView} from './dayView'
import {inShop} from './weekend'
import {weekendHud} from './dayUI'
import {cloudView} from './cloudView'
import {forms} from './mirage'
import {realmView} from './realmView'
import {officeAt} from './office'
import {climate} from './climate'
import {pocket} from './pocket'
import {inDining} from './dining'
import * as T from 'three'
import {stage,load,Visual,V} from './render'
import {construct} from './landmarks'
import {Campus,PI,cos,sin,abs,mix,clamp,min,max,ease,dist} from './space'
import {grounds} from './grounds'
import {transport,park} from './transport'
import {Effects,AudioScene} from './events'
import {Life} from './life'
import {Cast} from './actors'
import {$,icons,Hud} from './gui'
import {Controls} from './input'
function progress(t,text){document.querySelector('#loadline i').style.width=t*100+'%';if(text)$('loading').textContent=text}
function error(e){
 if(__CHECK__)console.error(e.stack||e)
 $('loading').textContent='无法启动三维画面，请检查系统浏览器或显卡驱动。'+(e.message?.includes('WebGL')?'需要 WebGL 2。':'')
 $('boot').hidden=false
}
const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
async function init(){
 icons();progress(.04,'正在准备三维场景')
 const mobile=matchMedia('(pointer:coarse)').matches||/Android|iP(hone|ad)/i.test(navigator.userAgent)
 const engine=stage($('gl'),mobile),{renderer,camera,scene}=engine
 const tex=await load(progress),world=new Campus(),visual=new Visual(engine,tex,world)
 progress(.64,'铺设道路与湖岸');await settle()
 construct(visual);grounds(visual);park(visual)
 const cars=transport(visual),audio=new AudioScene(),events=new Effects(visual,audio)
 visual.finish()
 const mask=dreamView(visual)
 progress(.8,'正在进入龙子湖校区');await settle()
 const sim=new Life(world,cars,(...a)=>events.emit(...a)),cast=new Cast(visual),input=new Controls(sim,$('gl')),hud=new Hud(sim,engine,audio,input)
 input.hud=hud
 climate(visual,sim)
 const touch=pocket(sim,input,hud),showRealm=realmView(visual)
 const weekend=dayView(visual),weekHud=weekendHud(hud)
 const at=V(),from=V(),forward=V(),right=V(),camPoint=V()
 let dock
 let worldTime=0,last=0,range=4,wasMenu=true,wasCar=false,wasPhoto=false,cycle=0
 function position(dt){
   const s=sim,actor=s.focus,car=!!s.car,world=s.realm?.cloud||s.world
   if(s.week&&dayCamera(s,camera)){wasMenu=true;return}
   if(s.menu){
    const slide=sin(worldTime*.112)
    camera.position.set(-16.6+2.64*slide,3.14+.56*sin(worldTime*.17),329.8-1.2*slide)
    camera.lookAt(-9.07+2.06*slide,5.03,283.5)
    camera.fov=clamp(2*Math.atan(.835/camera.aspect)*180/PI,38,69)
    camera.updateProjectionMatrix()
    wasMenu=true;return
   }
   const change=s.week?.transition
   const speed=abs(actor.speed),sprint=!car&&speed>5
   const p=s.hero,flight=p.flying,role=s.realm&&forms[s.realm.id],focus=role&&p.aim&&!hud.photo
   p.look=s.pitch
   const home=world.dorm?.(p.x,p.z)
   const indoors=!s.realm?.cloud&&!car&&(s.week&&inShop(p)||p.y<4.4&&officeAt(p.x,p.z)||!flight&&world.bridgeHeight(p.x,p.z,p.y)||home&&home.inside(p.x,p.z,.15)&&p.y<home.height*(home.levels||6)+.5||p.y<9&&inDining(p.x,p.z))
   const fov=s.horde&&p.aim?41:role?(focus?44:61+min(9,speed*.18)):indoors?69:car?58+min(8,speed*.45):flight?62+min(7,speed*.175):57+(sprint?4:0)+(p.dash&&speed>5?3:0)
   let f=sin(s.yaw),z=-cos(s.yaw)
   const side=s.realm?.id===1?(focus?.71:1.04):role||indoors||hud.photo||car||flight?0:.497
   const viewY=role?p.y+role.eye+(p.flying?1.46:s.realm.id===1?.325:.62):sim.campus.seat?p.y+1.19:indoors?p.y+1.607:car?1.45:p.y+1.26-p.jolt*.47
   const bob=!role&&speed>.72&&!car&&!hud.photo&&!flight&&p.alt===0?sin(s.clock*16)*.021:0
   const targetRange=s.horde&&p.aim?1.94:role?role.range*s.zoom*(focus?.79:1):sim.campus.seat?.13:indoors?.18:(car?6.68:flight?5.79:3.51)*s.zoom
   at.set(actor.x-side*z,viewY+bob,actor.z+side*f)
   if(change){
    const t=change.enter?change.u:1-change.u,k=t*t*(3-2*t)
    at.x=mix(change.x-.497*z,change.car.x,k)
    at.z=mix(change.z+.497*f,change.car.z,k)
    at.y=mix(1.26,1.45,k)
   }
   if(world.test(at.x,at.z,.23,null,viewY)){at.x=actor.x;at.z=actor.z}
   if(s.realm){
    if(side)for(let j=.12;j<=side;j+=.12){
     if(world.test(actor.x-j*z,actor.z+j*f,.15,null,viewY)){at.x=actor.x;at.z=actor.z;break}
    }
    s.realm.offset=(at.x-actor.x)*(-z)+(at.z-actor.z)*f
   }
   const pitch=s.pitch
   forward.set(f*cos(pitch),-sin(pitch),z*cos(pitch))
   right.set(-z,0,f)
   let r=targetRange
   for(let j=.19;j<=targetRange;j+=.143){
     camPoint.copy(at).addScaledVector(forward,-j)
     if(s.week&&!car&&!change&&camPoint.y<1.85&&s.cars.some(v=>Math.abs(v.x-camPoint.x)<1.17&&Math.abs(v.z-camPoint.z)<2.29)){
      r=max(.19,j-.206);break
     }
     if(camPoint.y<world.elevation(camPoint.x,camPoint.z,p.y-p.alt)+.24||world.test(camPoint.x,camPoint.z,.217,null,camPoint.y)){
      r=max(.16,j-.186);break
     }
   }
   let snap=wasMenu||!change&&wasCar!==car||hud.photo!==wasPhoto
   range=snap||r<range?r:mix(range,r,ease(10,dt))
   camera.fov=snap?fov:mix(camera.fov,fov,ease(10,dt))
   from.copy(at).addScaledVector(forward,-range)
   from.y=max(world.elevation(from.x,from.z,p.y-p.alt)+.249,from.y)
   camera.position.copy(from)
   if(s.realm)camera.position.addScaledVector(right,sin(134*worldTime)*(s.realm.cloud||s.realm.ruins).shake)
   else if(events.screen>0&&!hud.photo)camera.position.addScaledVector(right,sin(179*worldTime)*events.screen)
   if(from.y>.25)camera.lookAt(at)
   else camera.lookAt(at.x,1.13,at.z)
   camera.updateProjectionMatrix()
   wasMenu=false;wasCar=car;wasPhoto=hud.photo
 }
 function draw(dt,forced){
   cycle++
   if(!hud.photo&&(!sim.paused&&!sim.map||sim.menu))worldTime+=dt
   position(dt)
   mask(sim)
   weekend(sim,sim.running?dt:0,camera.position,range)
   if(sim.realm?.cloud&&!sim.menu){
    dock??=cloudView(visual,camera)
    camera.updateMatrixWorld();hud.tick(dt,camera);touch(dt);weekHud()
    dock(sim,range,sim.running?dt:0,renderer)
    return
   }
   for(let m of cars){
    const node=m.node
    node.visible=!(sim.week&&m.id<3)&&!sim.realm&&dist(m,camera.position)<113
    if(node.visible){
     node.position.set(m.x,0,m.z);node.rotation.y=-m.yaw
     for(const wheel of m.wheels){
      wheel.rotation.order='YXZ';wheel.rotation.x=-m.travel;wheel.rotation.y=wheel.position.z<0?-m.steer*.339:0
     }
     m.light.visible=m.stop
    }
   }

   showRealm(sim,range)
   cast.show(sim,sim.running?dt:0,camera.position)
   if(!sim.menu&&range<(sim.car?1.18:.91)){cast.active.node.visible=false;if(sim.car)sim.car.node.visible=false}
   events.tick(sim,sim.running?dt:0,worldTime,camera.position)
   visual.update(camera.position,sim.yaw,worldTime)
   camera.updateMatrixWorld()
   hud.tick(dt,camera);touch(dt);weekHud()
   if(forced)renderer.shadowMap.needsUpdate=true
   renderer.render(scene,camera)
 }
 const fixed=1/60
 let stepBag=0,skip=false,pausedDraw=false
 function loop(now){
  if(skip)return
  const dt=last?min(.105,max(0,(now-last)*.001)):.016
  if(last&&(sim.menu&&dt<1/32||sim.running&&engine.mobile&&engine.quality!==2&&dt<1/49)){requestAnimationFrame(loop);return}
  last=now
  if(!sim.running&&!hud.photo&&(!sim.menu||hud.screen)){
    if(!pausedDraw)draw(0,false)
    pausedDraw=true;audio.update(false)
  }else{
   const controls=input.state()
   if(sim.running){
    stepBag+=dt
    while(stepBag>=fixed){sim.step(fixed,controls);stepBag-=fixed}
   }
   draw(dt,false);audio.tick(sim,dt);pausedDraw=false
  }
  requestAnimationFrame(loop)
 }
 addEventListener('resize',()=>{engine.resize();pausedDraw=false})
 window.onGameBack=()=>{if(!sim.menu||hud.screen){hud.action('back');return true}return false}
 $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();sim.persist();progress(1,'画面暂停，等待恢复');$('boot').hidden=false})
 $('gl').addEventListener('webglcontextrestored',()=>location.reload())
 progress(.95,'正在准备光照');await settle()
 draw(0,true);await settle();$('boot').hidden=true
 if(__CHECK__){
  window.testGame={sim,world,events,camera,hud,visual,cast,engine,input,draw,tex,cars,frame(dt=1/60){sim.step(dt,input.state())},info:()=>[renderer.info.render,renderer.info.memory],start(){skip=false;last=0;requestAnimationFrame(loop)}}
  window.ready=true
  skip=!!window.manual
 }
 if(!skip)requestAnimationFrame(loop)
}
init().catch(error)
