import {outbreak} from './outbreak'
import {startWeekend,shops,gates} from './weekend'
import {journal} from './dayUI'
import {tools} from './cloudGame'
import {enterRealm,forms,spells} from './mirage'
import {courts} from './site'
import {boundary,outline} from './survey'
import {saveKey} from './life'
import {V} from './render'
import {places,bounds,sites,area,dist,sin,cos,tau,PI,max,min,clamp,atan2,abs} from './space'
const glyph={
 aim:'M12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4M12 1V7M12 17V23M1 12H7M17 12H23M11 12H13',
 pulse:'M2 12H7L10 4 14 20 17 12H22M4.6 7.2Q7 2 12 2 17 2 19.4 7.2 M4.6 16.8Q7 22 12 22 17 22 19.4 16.8',
 wave:'M12 3L15 11 12 17 9 11ZM6 9Q2 13 7 16M18 9Q22 13 17 16M7 5Q-1 10 3 16Q12 24 21 16Q25 10 17 5',
 jump:'M4 21H20M12 17V3M6 9L12 3L18 9M5 17L12 11L19 17',
 fly:'M2 14L22 3L14 22L11 14L2 14M11 14L22 3',
 up:'M5 11L12 4L19 11M5 19L12 12L19 19',
 down:'M5 13L12 20L19 13M5 5L12 12L19 5',
 crest:'M2 19V8L12 2 22 8V19L12 23ZM2 9L12 14 22 9M12 14V23M5 18V12M8.5 19.5V14M15.5 19.5V14M19 18V12M7 8L12 5 17 8 12 11Z',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
 setting:'M3 6H7M11 6H21M3 12H13M17 12H21M3 18H7M11 18H21M7 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M13 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M7 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 arrow:'M2 12H22M15 5L22 12 15 19',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20 17 17 22 19V5Q17 3 12 6V20',
 walk:'M13 3a1.58 1.58 0 1 0 3.16 0a1.58 1.58 0 1 0-3.16 0 M6 12L7.6 8.6 13 6.8 11 14 16 17 17 22M11 14L9 19 5 22M13 7L16 12 20 13',
 expand:'M9 5H5V9M15 5H19V9M9 19H5V15M15 19H19V15M9 14L14 9',
 photo:'M3 7H8L10 4H15L17 7H21V20H3ZM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 pause:'M8 5V19M16 5V19',close:'M5 5L19 19M19 5L5 19',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 marker:'M12 1L22 11 12 22 2 11ZM10 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 sprint:'M14 4a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0M7 11L10 7 14 8 10 14 16 16 14 22M10 14L7 18 2 17M14 8L17 12 22 11 M2 7H6M1 11H4',
 brake:'M5 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M4 5Q-2 12 4 19M20 5Q26 12 20 19 M12 8V13M12 16v.2',
 boost:'M4 12L12 4 20 12 M4 20L12 12 20 20',
 palm:'M6 13V7C6 5 9 5 9 7V11 4C9 2 12 2 12 4V11 5C12 3 15 3 15 5V12 8C15 6 18 6 18 8V17L15 21H8L2 14C1 12 3 11 4 12L6 14',
 rotate:'M3 7V3H7M3 3L8 8M21 17V21H17M21 21L16 16M15 2L22 9 9 22 2 15Z'
}
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[key]+'"/></svg>'
export const $=id=>document.getElementById(id)
export function icons(){for(let el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))}
export const prefsKey='lh-options-1'
export function saved(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function set(el,v){if(el.textContent!==v)el.textContent=v}
const show=(id,v)=>{$(id).hidden=!v}
const plate=(text,a='')=>'<button class="primary" data-action="'+a+'">'+text+'</button>'
const opt=(str,k,select=false)=>'<button data-action="'+k+'" class="'+(select?'active':'')+'">'+str+'</button>'
const row=(name,items,key,value)=>'<div class="row"><span>'+name+'</span>'+items.map((s,i)=>opt(s,key+i,i===value)).join('')+'</div>'
const content={
 guide:['操作指引','<p><strong>校园探索</strong>　依次或自由前往各区，步行靠近四座信标进行重启，最后在田径场中央发出信号。</p><p><strong>自由漫游</strong>　点纸飞机升空，用上下箭头升降，松手悬停，再点纸飞机自动降落。可驾驶校车与取景。两种玩法分别存档。</p><p><strong>校园漫步</strong>　走进 5 号教学楼可上六层看 5601。4 号宿舍楼从朝向 3 号楼的中门进入，沿走廊到中梯，呼梯后走进轿厢，选四层，出梯正对 4437。去教学区可穿过商业街，沿图书馆南广场向西走到 3 号教学楼。味邦美食城从弧形正面三扇门进入。</p><p><strong>附近操作</strong>　走近门、座位、柜子、机房或图书馆服务台后，点屏幕下方的操作。右上角「环境」能调节季节、时间和天气，雪停后可手动清除积雪。自由漫游还可在「环境」中选择黄豆仔等外观。</p>'],

}
 
export class MapView{
 constructor(w){
  this.world=w;this.layer=document.createElement('canvas')
  this.layer.width=1160;this.layer.height=1360
  const c=this.layer.getContext('2d')
  c.fillStyle='#10272a';c.fillRect(0,0,1160,1360);c.scale(2,2);c.translate(249,299)
  c.fillStyle='#27443e';c.beginPath()
  for(const [x,z] of boundary)c.lineTo(x,z)
  c.fill()
  c.fillStyle='#1f3734';c.fillRect(-187,-225,104,179)
  for(let x=-240;x<350;x+=25){c.fillStyle='#d2f9f306';c.fillRect(x,-310,.42,700);c.fillRect(-260,x,610,.42)}
  const rect=(o,width,depth,col)=>{
   c.save();c.translate(o.x,o.z);c.rotate(-o.a);c.fillStyle=col;c.fillRect(-width/2,-depth/2,width,depth);c.restore()
  }
  for(let b of w.markings)rect(b,b.w,b.d,'#354949')
  for(let b of w.roads)rect(b,b.w,b.d,'#73827b')
  for(let b of w.water)rect(b,b.w*2,b.d*2,'#337885')
  for(let b of w.building){rect(b,b.w*2+1.6,b.d*2+1.6,'#233236');rect(b,b.w*2,b.d*2,'#9f9a86')}
  for(const p of [...w.plans,outline[31]]){
   c.fillStyle='#ab987d';c.strokeStyle='#22363a';c.lineWidth=.93;c.beginPath()
   for(const [x,z] of p)c.lineTo(x,z)
   c.fill();c.stroke()
  }
  for(const h of w.academy){
   for(const side of [-1,1]){
    const [x,z]=h.pt(side*41,0)
    rect({x,z,a:h.a},16,23.2,'#a9997a')
   }
  }
  for(const {A,B,W:width} of w.links){
   c.beginPath();c.moveTo(...A);c.lineTo(...B);c.strokeStyle='#dfbd81';c.lineWidth=width;c.stroke()
  }
  for(const e of w.entries){
   c.beginPath();c.arc(e.x,e.z,1.8,0,tau);c.fillStyle='#fff0a4';c.fill()
  }
  for(const h of w.houses||[]){
   for(const g of h.gates){c.fillStyle='#f6e0a6';c.beginPath();c.moveTo(g.x,g.z);c.lineTo(g.x-2,g.z+g.side*4);c.lineTo(g.x+2,g.z+g.side*4);c.fill()}
  }
  for(let [x,z] of courts){c.fillStyle='#55928c';c.fillRect(x-9,z-15,18,30);c.strokeStyle='#9bc1b7';c.lineWidth=.48;c.strokeRect(x-7.5,z-14,15,28)}
  c.lineWidth=9.76;c.strokeStyle='#9e6252';c.beginPath();c.roundRect(-176.38,-218.575,82.76,167.15,41.38);c.stroke()
  c.strokeStyle='#b9c9ac';c.lineWidth=1;c.strokeRect(-169,-187.5,68,105)
 }
 xy(o){return [(o.x+237)*880/540,(o.z+286)*1032/633.27]}
 paint(sim,big=false){
  const c=$(big?'chart':'mini').getContext('2d'),f=sim.focus
  const sc=big?(sim.week?1032/748:880/540):2.78
  const X=big?(sim.week?sc*287:sc*237):160-f.x*sc,Y=big?sc*286:160-f.z*sc
  const at=(a,b)=>[a*sc+X,b*sc+Y]
  c.save();c.clearRect(0,0,c.canvas.width,c.canvas.height)
  if(!big){c.translate(160,160);c.rotate(-sim.yaw);c.translate(-160,-160)}
  c.fillStyle='#122628';c.fillRect(-180,-180,1300,1500)
  c.drawImage(this.layer,...at(-249,-299),580*sc,680*sc)
  if(sim.week){
   const rect=(x,z,w,d,col)=>{c.fillStyle=col;c.fillRect(...at(x-w/2,z-d/2),w*sc,d*sc)}
   rect(0,389,180,111,'#334b47')
   for(const sign of [-1,1])rect(sign*19,377,11,112,'#798482')
   for(const z of [339,397,435])rect(0,z,150,6,'#798482')
   for(const a of shops)rect(a.x,a.z,15,12,'#f7c18f')
   for(const g of gates)rect(g.x+(g.x>0?10:-10),g.z,18,25,'#469e92')
   if(big){
    c.fillStyle='#ffde98';c.font='bold 17px sans-serif';c.textAlign='center'
    for(const [name,x,z] of [['南岸里',0,343],['篮 球',-43,380],['足 球',43,380],['羽毛球',-43,417],['网 球',43,417]])c.fillText(name,...at(x,z))
   }
  }
  function mark(q,r,color,type=0){
   const [x,y]=at(q.x,q.z)
   c.save();c.translate(x,y);c.fillStyle=color;c.lineWidth=2.25;c.strokeStyle='#102627'
   c.beginPath()
   if(type===0)c.arc(0,0,r,0,tau)
   else{if(type===1)c.rotate(PI/4);c.rect(-r,-r,r*2,r*2)}
   c.fill();c.stroke();c.restore()
  }
  if(big){
   c.font='bold 19px sans-serif';c.lineJoin='round';c.lineWidth=6;c.textAlign='center'
   for(let [label,x,z] of [...places.filter(([name])=>!['砺志楼','致能楼','教学楼'].includes(name)),...this.world.academy.map(h=>[h.no+' 号教学楼',h.x,h.z]),['快递点',-204,-75]]){
    const [xx,yy]=at(x,z)
    c.strokeStyle='#142729f2';c.fillStyle='#f9f4db'
    c.strokeText(label,xx,yy+8);c.fillText(label,xx,yy+8)
   }
  }
  const target=sim.target
  if(target){
    c.strokeStyle='#ffe09bce';c.lineWidth=big?3.1:2.35;c.setLineDash([8,7])
    c.beginPath();c.moveTo(...at(f.x,f.z));c.lineTo(...at(target.x,target.z));c.stroke();c.setLineDash([])
  }
  if(!sim.peace){
   for(const b of sim.beacons)mark(b,big?8:8,sim.active&(1<<b.id)?'#6cb398':b.id===4&&sim.count<4?'#8b989a':'#ffd66f',1)
  }
  for(let m of sim.cars)if(m!==sim.car)mark(m,big?7:8,'#89dfd6',2)
  if(sim.week){for(const n of sim.week.people)if(!n.path)mark(n,big?3:5,"#f6c39f");if(target)mark(target,8,"#ffdc7c",1)}
  if(sim.waypoint)mark(sim.waypoint,9.2,'#ffdc7c',1)
  c.save();c.translate(...at(f.x,f.z));c.rotate(f.yaw)
  c.fillStyle='#fffbe5';c.strokeStyle='#13232a';c.lineWidth=2.8;c.beginPath()
  c.moveTo(0,-17);c.lineTo(12,14);c.lineTo(0,8);c.lineTo(-12,14);c.closePath();c.stroke();c.fill();c.restore()
  c.restore()
  if(!big){
   c.fillStyle='#fffbe0';c.font='bold 25px sans-serif';c.textAlign='center';c.strokeStyle='#1a272b';c.lineWidth=5
   c.strokeText('北',160-133*sin(sim.yaw),169-133*cos(sim.yaw));c.fillText('北',160-133*sin(sim.yaw),169-133*cos(sim.yaw))
  }else{
   $('mapTarget').textContent=target?target.name+'　'+Math.round(dist(target,f))+' 米':'自由探索'
  }
 }
}
const playText={
 desktop:'<p>WASD 移动或行车，拖动视角，空格冲刺或制动，E 互动，M 查看地图。</p>',
 touch:'<p>左下摇杆移动，推满奔跑。右侧滑动转向，双指调镜距。上箭头跳跃，跑步图标切换持续疾跑。驾驶时前推加速、后拉倒车，左右转向。</p>'
}
export class Hud{
 constructor(s,engine,audio,controls){
  this.s=s;this.engine=engine;this.audio=audio;this.controls=controls;this.map=new MapView(s.world)
  this.photo=false;this.mask=false;this.last=0;this.radar=0;this.guideBack='';this.screen='';this.stat=''
  this.settings=Object.assign({quality:1,look:1,audio:true},saved(prefsKey)||{})
  engine.resize(this.settings.quality);audio.silence(!this.settings.audio)
  this.touch=engine.mobile
  this.setTouch(this.touch);this.syncSound()
  $('legend').innerHTML=[['#ffdc7c','信标 / 标记'],['#89dfd6','接驳车']].map(a=>'<li><i style="--c:'+a[0]+'"></i>'+a[1]+'</li>').join('')
  $('chart').addEventListener('pointerdown',e=>{
   const b=$('chart').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*(s.week?748*880/1032:540)-(s.week?287:237),z=(e.clientY-b.top)/b.height*(s.week?748:633.27)-286
   let goal={x:clamp(x,bounds[0]+1,bounds[1]-1),z:clamp(z,bounds[2]+1,(s.week?446:bounds[3])-1),name:'地图标记'}
   if(s.world.test(goal.x,goal.z,.48)){
    let near=null
    for(let r=1;r<=55&&!near;r++)for(let a=0;a<32;a++){
     const X=goal.x+r*cos(a*tau/32),Z=goal.z+r*sin(a*tau/32)
     if(!s.world.test(X,Z,.63)){near={x:X,z:Z,name:'附近通行处'};break}
    }
    if(near)goal=near
   }
   for(const b of s.beacons)if(!s.peace&&dist(goal,b)<14)goal={...b}
   s.waypoint=goal;this.map.paint(s,true);this.audio.play('tap')
  })
  document.addEventListener('click',e=>{
   const button=e.target.closest('[data-action]')
   if(!button)return
   const k=button.dataset.action
   if(!button.closest('#buttons')&&k!=='use')this.action(k)
  })
  document.addEventListener('contextmenu',e=>e.preventDefault())
  this.home()
 }
 syncSound(){
  document.querySelector('[data-action="audio"]').innerHTML=icon(this.settings.audio?'sound':'mute')
 }
 setTouch(val){document.body.classList.toggle('touch',val);this.touch=val}
 home(){
  if(this.s.realm||this.s.week||this.s.horde)this.s.reset()
  this.s.menu=true;this.s.map=false;this.s.paused=false;this.screen=''
  this.photo=false;this.mask=false
  this.controls.reset();this.controls.release()
  set($('enter'),saved(saveKey)?'继续探索':'校园探索')
  show('fresh',!!saved(saveKey)||!!saved(saveKey+'-free'))
  show('home',true);show('playHUD',false);show('panel',false);show('bigmap',false);show('photoHUD',false)
  this.audio.update(false)
 }
 weekend(fresh=false,night=false){
  if(night)outbreak(this.s,fresh);else startWeekend(this.s,fresh)
  this.controls.reset();this.screen='';this.mask=false;this.photo=false
  this.audio.start()
  if(this.touch)this.full()
  show('home',false);show('playHUD',true);show('panel',false);show('photoHUD',false)
  this.stat='';this.syncPlay()
 }
 dream(cloud=false){
  enterRealm(this.s,1,cloud)
  this.controls.reset();this.screen='';this.mask=false;this.photo=false
  this.audio.start()
  if(this.touch)this.full()
  show('home',false);show('playHUD',true);show('panel',false);show('photoHUD',false)
  this.stat='';this.syncPlay()
 }
 begin(peace,fresh){
  const sim=this.s
  const requestedFree=peace
  let d=!fresh&&saved(peace?saveKey+'-free':saveKey)
  // Older sessions outside the two campus profiles must never restore their pose.
  const fallback=!!d&&!sim.acceptsProfile(d)
  if(fallback){
   if(!peace){
    const ordinary=saved(saveKey+'-free')
    d=sim.acceptsProfile(ordinary)?ordinary:null
   }else d=null
   peace=true
  }
  if(!d||!sim.restore(d))sim.reset()
  sim.peace=peace;sim.menu=false;sim.autostop=false
  this.controls.reset();this.screen='';this.mask=false;this.photo=false
  this.audio.start()
  if(this.touch)this.full()
  show('home',false);show('playHUD',true);show('panel',false)
  if(fallback)sim.toast('已安全返回自由漫游',3)
  else if(peace)sim.toast('点纸飞机切换飞行，上下箭头升降',3)
  else if(!d)sim.toast('沿杏坛路向北，寻找图书馆前的信标',4)
  this.stat='';sim.persist()
  if(fallback&&!requestedFree&&!sim.noStorage){
   try{localStorage.removeItem(saveKey)}catch{/* No change to the old slot if storage is unavailable. */}
  }
  this.syncPlay()
 }
 full(){
  try{
   const d=document.documentElement
   if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})
  }catch{/* Native Android container owns orientation. */}
 }
 modal(id){
  this.screen=id;const s=this.s,opts=this.settings
  if(!s.menu)s.paused=id
  this.controls.reset();this.controls.release()
  show('panel',true);show('playHUD',false);show('home',false);show('photoHUD',false)
  document.querySelector('[data-action="back"]').hidden=false
  let [title,detail]=content[id]||['','']
  if(id==='guide')detail+=playText[this.touch?'touch':'desktop']
  if(id==='pause'){
   title='暂停探索'
   detail='<p>'+(s.zone||area(s.focus.x,s.focus.z))+'　·　'+(s.peace?'自由漫游':s.complete?'探索完成':'已连接 '+s.count+' / 4 座信标')+'</p>'+
    plate('继续探索','back')+'<div class="row">'+opt('操作指引','guide')+opt('重新开始','fresh')+opt('设置','options')+opt('返回首页','home')+'</div>'
  }
  if(s.week&&id==='journal'){title='同游手册';detail=journal(s)}
  if(s.week&&id==='renew'){title='重开周末同游？';detail='<p>仅替换同游进度，保留自由漫游和校园探索。</p>'+plate('确认重开','renewOK')}
  if(s.week&&id==='pause'){
   title='周末同游'
   detail=plate('继续游玩','back')+'<div class="row">'+opt('重新开始','renew')+opt('设置','options')+opt('返回首页','home')+'</div>'
  }
  if(s.realm&&id==='pause'){
   title=s.realm.cloud?'云港破坏场':'校园幻境'
   detail='<p>右侧滑动瞄准，按住连续发射。重新开始或退出后，场景自动复原。</p>'+
    plate('继续游玩','back')+'<div class="row">'+opt('重新开始',s.realm.cloud?'cloud':'realm')+opt('设置','options')+opt('返回首页','home')+'</div>'
  }
  if(s.realm&&id==='shapes'){
   title='切换形态'
   detail='<p>青龙与战机可升降。坦克用摇杆转向、右手转动炮塔。切换地面形态时请移到空地。</p><div class="row">'+
    forms.map((f,i)=>opt(s.realm.cloud&&i===1?"奶蛙":f.name,'form:'+i,i===s.realm.id)).join('')+'</div>'
  }
  if(id==='options'){
   title='设置'
   detail=row('画面',['流畅','均衡','精细'],'q',opts.quality)+row('视角灵敏度',['慢','标准','快'],'l',opts.look)+row('声音',['关闭','开启'],'s',Number(opts.audio))+
   '<div class="row">'+opt('切换全屏','full')+'</div>'
  }
  if(id==='fresh'){
   title='重新开始'
   detail='<p>确认后将重置所选模式的进度，另一模式的存档不受影响。</p>'+
    ((s.menu||!s.peace)?plate('重开校园探索','confirm'):'')+
    ((s.menu||s.peace)?plate('重开自由漫游','confirmFree'):'')
  }
  if(id==='won'){
   title='信号已发出'
   detail='<p>图书馆、教学区、生活区与樟桂大道的四座信标已连接。</p>'+plate('继续探索','continue')+
    '<div class="row">'+opt('回到首页','home')+'</div>'
   document.querySelector('[data-action="back"]').hidden=true
  }
  if(s.horde&&['lost','cleared','pause'].includes(id)){
   const z=s.horde
   title=id==='pause'?'丧尸挑战':id==='cleared'?'三波挑战完成':'护盾耗尽'
   detail='<p>第 '+z.round+' 波　·　已净化 '+z.kills+'　·　最佳 '+z.best+'</p><p>本模式无人类路人。按住脉冲清除丧尸，闪电键可震开附近的丧尸。退出后从本波开头继续。</p>'+
    (id==='pause'?plate('继续挑战','back'):id==='lost'?plate('重试本波','outbreak'):'')+'<div class="row">'+opt('重新挑战','newNight')+opt('返回首页','home')+'</div>'
   document.querySelector('[data-action="back"]').hidden=id!=='pause'
  }
  $('panelTitle').textContent=title;$('panelContent').innerHTML=detail;$('sheet').scrollTop=0
 }
 unpause(){this.s.paused=false;this.screen='';this.controls.reset();show('panel',false);show('playHUD',true);this.syncPlay()}
 action(k){
  let s=this.s
  if(k==='full')return this.full()
  if(k==='menu'&&s.menu)return
  if(k==='pause'&&this.screen)k='back'
  if(k==='pause'&&s.map)k='map'
  if((k==='back'||k==='pause')&&this.photo)k='photo'
  this.audio.start();this.audio.play('tap')
  if(s.realm&&k.startsWith('form:')){this.unpause();s.act(k);this.syncPlay();return}
  if(s.realm&&this.screen==='shapes'&&k==='back')return this.unpause()
  switch(k){
   case 'outbreak':case 'newNight':return this.weekend(k==='newNight',true)
   case 'weekend':return this.weekend()
   case 'renew':return this.modal('renew')
   case 'renewOK':return this.weekend(true)
   case 'cloud':return this.dream(true)
   case 'realm':return this.dream()
   case 'spell':if(s.realm){s.act(k);this.syncPlay()}return
   case 'shapes':if(s.realm)return this.modal('shapes');return
   case 'start':return this.begin(false,false)
   case 'confirmFree':return this.begin(true,true)
   case 'confirm':return this.begin(false,true)
   case 'free':return this.begin(true,false)
   case 'home':s.persist();return this.home()
   case 'continue':s.persist();return this.unpause()
   case 'back':
    if(s.map)return this.action('map')
    if(['won','lost','cleared'].includes(this.screen))return
    if(s.menu)return this.home()
    if(this.screen&&this.screen!=='pause')return this.modal('pause')
    if(this.screen)return this.unpause()
    return this.modal('pause')
   case 'options':case 'guide':case 'fresh':this.guideBack=this.screen;return this.modal(k)
   case 'pause':if(!s.menu){s.persist();return this.modal('pause')}return
   case 'map':if(s.realm?.cloud)return
    if(s.menu||s.paused)return
    s.map=!s.map;this.controls.reset();this.controls.release()
    show('bigmap',s.map);show('playHUD',!s.map);if(s.map)this.map.paint(s,true)
    return
   case 'resetmark':s.waypoint=null;this.map.paint(s,true);return
   case 'photo':
    if(s.menu||s.map||this.screen)return
    this.photo=!this.photo;this.mask=false
    s.paused=this.photo?'photo':false
    this.controls.reset();this.controls.release()
    show('photoHUD',this.photo);show('playHUD',!this.photo)
    if(this.photo)this.before={yaw:s.yaw,pitch:s.pitch,zoom:s.zoom}
    else if(this.before)Object.assign(s,this.before)
    return
   case 'hide':this.mask=!this.mask;show('photoHUD',!this.mask);return
   case 'audio':k='s'+Number(!this.settings.audio);break
  }
  if(/^[qls][012]$/.test(k)){
   const n=Number(k[1])
   if(k[0]==='q'){this.settings.quality=n;this.engine.resize(n);this.engine.renderer.shadowMap.needsUpdate=true}
   if(k[0]==='l')this.settings.look=n
   if(k[0]==='s'){this.settings.audio=!!n;this.audio.silence(!n);this.syncSound()}
   if(this.screen==='options')this.modal('options')
   try{localStorage.setItem(prefsKey,JSON.stringify(this.settings))}catch{}
  }
 }
 syncPlay(){
  const s=this.s,car=!!s.car,peace=s.peace
  const h=s.hero
  const b=s.realm
  let key=[!!s.horde,!!b?.cloud,b?.id,b?.weapon,b?.surge,h.aim,car,peace,h.flying,h.landing,h.dash,this.touch].join()
  if(key===this.stat)return;this.stat=key
  for(const k of ['brake','boost','speed'])show(k,car)
  show('jump',!car&&!h.flying);show('fly',peace&&!car&&!s.week)
  show('up',h.flying);show('down',h.flying)
  for(const [k,on] of [['dash',h.dash],['fly',h.flying]]){
    $(k).classList.toggle('active',!!on);$(k).setAttribute('aria-pressed',!!on)
  }
  $('fly').setAttribute('aria-label',h.landing?'悬停':h.flying?'降落':'起飞')
  show('dash',!car)
  for(const k of ['fire','aim','realmBar'])show(k,!!b)
  show('rain',b?.id===0&&!b.cloud);show('reticle',!!b);show('radar',!b?.cloud);show('env14',!b)
  $('playHUD').classList.toggle('mirage',!!b)
  $('dash').setAttribute('aria-label',b?'加速':'持续疾跑')
  if(b){
   show('jump',b.id===1);show('fly',false)
   $('aim').classList.toggle('active',!!h.aim)
   $('dash').classList.toggle('active',b.surge);$('dash').setAttribute('aria-pressed',!!b.surge)
   set($('shape'),(b.cloud&&b.id===1?'奶蛙':forms[b.id].name)+'  ▴');set($('spell'),(b.cloud?tools:spells)[b.weapon].name+'  ↻')
  }

  show('heal22',!!s.horde)
  if(s.horde){
   for(const k of ['fire','rain','aim','reticle'])show(k,true)
   show('env14',false);$('aim').classList.toggle('active',!!h.aim)
  }
  $('playHUD').classList.toggle('night22',!!s.horde)
  const hints=car?[['WASD','驾驶'],['空格','制动'],['E','下车']]:[['WASD','移动'],['Shift','奔跑'],['空格','冲刺']]
  $('desktop').innerHTML=hints.concat([['M','地图']]).map(([icon,name])=>'<b><kbd>'+icon+'</kbd>'+name+'</b>').join('')
 }
 tick(dt,camera){
  const s=this.s,p=s.hero,f=s.focus
  if(s.horde&&!this.screen&&['lost','cleared'].includes(s.paused))return this.modal(s.paused)
  if(s.paused&&!this.screen&&!this.photo&&s.paused==='won')this.modal(s.paused)
  if(!s.running)return
  this.syncPlay()
  const goal=s.target,co=s.context
  set($('location'),s.zone||area(f.x,f.z))
  set($('count'),s.peace?'自由漫游':s.complete?'信号已发出':s.count===4?'田径场 · 发送信号':'恢复信标　'+s.count+' / 4')
  set($('info'),p.flying?(p.landing?'降落中':'飞行')+'　'+Math.round(p.y)+' m　'+Math.round(p.speed)+' m/s':'龙子湖校区')
  if(s.car){
   set($('speedval'),Math.round(abs(s.car.speed)*3.6).toString().padStart(2,'0'))
   set($('gear'),s.car.speed<-.1?'倒车':s.car.stop?'制动':s.car.speed<.1?'静止':'前进')
  }
  if(s.realm){
   const b=s.realm
   $('rain').classList.toggle('active',!!b.storm)
   $('fire').classList.toggle('ready',p.cd>0)
   set($('count'),b.cloud?'云港破坏场':'校园幻境')
   $('reticle').classList.toggle('hit',(b.cloud||b.ruins).flash>0)
   set($('info'),b.ruins?.falling.length?'楼体坍落':b.ruins?.fallen?'已拆除 '+b.ruins.fallen+' 个区段':b.storm?'行云布雨':p.flying?'飞行　'+Math.round(p.y)+' m':Math.round(p.speed)+' m/s')
  }
  if(s.horde){
   set($('count'),'第 '+s.horde.round+' / 3 波　净化 '+s.horde.kills)
   set($('info'),'盾 '+p.health+'　能量 '+Math.floor(p.energy))
   set($('heal22'),'急救 '+p.kits)
   $('rain').disabled=p.blast>0||p.energy<35
   $('reticle').classList.toggle('hit',p.hitMark>0)
   $('fire').classList.toggle('ready',p.cd>0)
  }
  show('message',s.timeLeft>0);if(s.timeLeft>0)set($('message'),s.message)
  show('use',!!co&&(!s.car||this.touch))
  if(co)set($('useText'),co.label)
  this.radar-=dt
  if(!s.realm?.cloud&&this.radar<=0){this.radar=.104;this.map.paint(s)}
  const width=innerWidth,height=innerHeight
  show('goal',!!goal)
  if(goal){
   const el=$('goal'),m=dist(goal,f),q=V(goal.x,3.56,goal.z).project(camera)
   let x=q.z>1?(sin(atan2(goal.x-f.x,f.z-goal.z)-s.yaw)>0?.91:.09):.5+q.x*.5
   const y=m>45?.215:q.z>1?.45:clamp(.5-q.y*.5,.24,.59)
   el.style.left=clamp(x,.104,.896)*width+'px';el.style.top=(x<.26?max(.39,y):y)*height+'px'
   set($('distance'),(s.waypoint?'标记':goal.name)+'　'+Math.round(m)+' m')
   if(m<4.41&&!s.car)el.hidden=true
  }
 }
}

