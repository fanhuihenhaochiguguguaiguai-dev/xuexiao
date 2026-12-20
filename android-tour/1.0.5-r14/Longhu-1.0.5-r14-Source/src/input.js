import {min,max,clamp,hypot} from './space'
import {$} from './gui'
export class Controls{
 constructor(s,canvas){
  this.s=s;this.el=canvas;this.reset()
  const keyCmd={KeyM:'map',KeyP:'pause',Escape:'back',KeyC:'photo'}
  const playCmd={KeyE:'use',Space:'dash'}
  window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
   this.keys.add(e.code)
   if(e.repeat)return
   if(keyCmd[e.code]){this.hud.action(keyCmd[e.code]);return}
   if(e.code==='Enter'&&s.menu&&!this.hud.screen){this.hud.action('start');return}
   if(e.code==='KeyI'&&this.hud.photo){this.hud.action('hide');return}
   if(playCmd[e.code]&&!(e.code==='Space'&&s.car))s.act(playCmd[e.code])
  })
  window.addEventListener('keyup',e=>this.keys.delete(e.code))
  window.addEventListener('blur',()=>this.reset())
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    this.reset();s.persist()
    if(s.running)this.hud.action('pause')
   }
  })
  addEventListener('pagehide',()=>s.persist())
  const begin=(e,role,el)=>{
    if(e.pointerType==='touch'&&!this.hud.touch)this.hud.setTouch(true)
    el.setPointerCapture?.(e.pointerId)
    this.points.set(e.pointerId,{role,x:e.clientX,y:e.clientY,oldX:e.clientX,oldY:e.clientY,el,drag:0})
    e.preventDefault()
  }
  $('joystick').onpointerdown=e=>{
    if(!s.running)return
    begin(e,'pad',$('joystick'));this.stick(e)
  }
  for(let el of document.querySelectorAll('#buttons button,#use')){
   const k=el.dataset.action
   el.onpointerdown=e=>{
    if(!s.running)return
    begin(e,k,el);el.classList.add('held')
    s.act(k)
   }
  }
  canvas.onpointerdown=e=>{
    if(s.week&&(s.week.talk||s.week.match||s.week.transition))return
   if(!s.running&&!this.hud.photo)return
    if(this.hud.mask){this.hud.action('hide');return}
    if(document.pointerLockElement===canvas){
     return
    }
    begin(e,'look',canvas)
  }
  canvas.addEventListener('dblclick',e=>{
    if(!this.hud.touch&&s.running&&e.button===0)canvas.requestPointerLock?.()?.catch?.(()=>{})
  })
  const move=e=>{
    if(document.pointerLockElement===canvas){this.turn(e.movementX,e.movementY);return}
    let rec=this.points.get(e.pointerId)
    if(!rec)return
    let dx=e.clientX-rec.oldX,dy=e.clientY-rec.oldY
    rec.drag+=Math.abs(dx)+Math.abs(dy)
    if(rec.role==='pad')this.stick(e)
    if(rec.role==='look'){
     let other=[...this.points.values()].find(q=>q!==rec&&q.role==='look')
     if(other){
      const d=hypot(rec.oldX-other.oldX,rec.oldY-other.oldY),dd=hypot(e.clientX-other.oldX,e.clientY-other.oldY)
      this.zoom(Math.log((d+1)/(dd+1)))
     }else this.turn(dx,dy)
    }
    rec.oldX=e.clientX;rec.oldY=e.clientY
  }
  window.addEventListener('pointermove',move)
  const end=e=>{
    const rec=this.points.get(e.pointerId)
    if(!rec)return
    this.points.delete(e.pointerId)
    if(rec.role==='pad'){this.f=this.r=0;$('knob').style.transform=''}
    rec.el.classList.remove('held')
  }
  for(let k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,end)
  canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY*.0017)},{passive:false})
 }
 reset(){
  this.keys=new Set;this.points=new Map;this.f=0;this.r=0
  if($('knob'))$('knob').style.transform=''
  document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))
 }
 release(){if(document.pointerLockElement)document.exitPointerLock?.()}
 stick(e){
  const b=$('joystick').getBoundingClientRect()
  const x=e.clientX-(b.x+b.width*.5),y=e.clientY-(b.y+b.height*.5)
  let l=hypot(x,y),r=b.width*.37,down=max(r,l)
  this.r=x/down;this.f=-y/down
  if(l<.092*r)this.r=this.f=0
  $('knob').style.transform='translate('+this.r*r+'px,'+(-this.f*r)+'px)'
 }
 turn(dx,dy){
   const s=this.s
   if(s.week&&(s.week.talk||s.week.match||s.week.transition))return
   if(!s.running&&!this.hud.photo)return
   const factor=(this.hud.touch?2.72:1.94)/max(400,innerHeight)*[.62,1,1.57][this.hud.settings.look]
   const speed=factor*((s.realm||s.horde)&&s.hero.aim?.56:1)
   s.yaw+=dx*speed;s.pitch=clamp(s.pitch+dy*speed,s.hero.flying?-1.13:-.43,s.hero.flying?1.48:this.hud.photo?1.39:1.01)
   s.driveTimer=1.64
 }
 zoom(amount){
  const s=this.s
  if(!s.running&&!this.hud.photo)return
  s.zoom=clamp(s.zoom*Math.exp(amount),.61,this.hud.photo?5.6:1.71)
 }
 state(){
  const down=(...a)=>a.some(n=>this.keys.has(n))?1:0
  const held=k=>[...this.points.values()].some(p=>p.role===k)
  let f=this.f+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),r=this.r+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
  const len=max(1,hypot(f,r))
  if(!this.s.car){f/=len;r/=len}
  return {f:clamp(f,-1,1),r:clamp(r,-1,1),attack:!!(this.s.realm||this.s.horde)&&held('shoot'),rain:!!this.s.realm&&held('rain'),up:held('up'),down:held('down'),brake:!!(down('Space')||held('brake')),fast:!!(held('boost')||down('ShiftLeft','ShiftRight')||(!this.s.car&&hypot(this.f,this.r)>.87))}
 }
}
