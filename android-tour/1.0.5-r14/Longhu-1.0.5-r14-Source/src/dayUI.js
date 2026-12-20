import {games} from './games'
import {shops,gates,report,goal,invite,leaveGame} from './weekend'
const $=id=>document.getElementById(id)
const btn=(key,name)=>'<button data-action="day:'+key+'">'+name+'</button>'
const verses=['风从球网越过，落在还没拆封的夏天。','下课铃响起，路灯把影子拉成一条跑道。','书里夹着的车票，终于等到今天。','晚霞很慢，正好等一场加时。']
// Each task is advanced only by speaking to the appropriate person or using the actual washer.
const lost=[
 [6,'周沐 · 错拿的外卖','两袋三明治装反了。足球场的林越刚把其中一袋带走，能帮我送还吗？','接下外卖'],
 [2,'林越 · 足球场','这袋写的林秋，原来是书屋的！帮我把她那份带过去，这是她的袋子。','换回纸袋'],
 [8,'林秋 · 纸间书屋','谢谢，是我的午餐。茶铺垫付了费用，麻烦帮我把小票带给周沐。','收好小票'],
 [6,'周沐 · 还小票','小票和单子对上了，谢谢！这杯茉莉青柠请你，下次来给你留靠窗的位置。','交还小票']
]
const kit=[
 [7,'阿哲 · 备用队服','陈雨借的练习服还没洗。能借宿舍洗衣机洗好，捎去羽毛球场吗？','接过队服'],
 null,
 [3,'陈雨 · 羽毛球场','谢谢，赶上了！双打时你守一侧，搭档会替你补另一侧。','交付队服']
]
function lead(s,id){
 const a=s.week.story
 if(id==='laundry'&&a.laundry===1){
  const machine=s.campus.washers[a.washer]
  if(machine)return {x:machine.x,z:machine.z,name:'取回球衣 · '+a.washer.split('-')[0]+'号楼'+(+a.washer.split('-')[1]+1)+'层'}
  const door=s.world.houses.find(h=>h.no===4).front
  return {x:door.x,z:door.z+2.45,name:'4 号宿舍 · 一层洗衣间'}
 }
 const step=(id==='takeout'?lost:kit)[a[id]]
 if(!step)return null
 const q=s.week.people[step[0]]
 return {x:q.x,z:q.kind==='shop'?344:q.z,name:step[1]}
}
function dialogue(w){
 const a=w.story,n=w.talk,i=n.idx
 const done=a.records.every(Boolean)
 if(w.line)return [w.line,'']
 if(n.kind==='host'){
  if(!a.invited)return ['我们想办一场不看排名的周末联赛。印社的海报还没取，能帮个忙吗？',btn('join','我去取海报')]
  if(!a.poster)return ['从南门出去，过马路就能看见拾光印社。拿好海报，再去街后的球场找大家。',btn('nav0','标记印社')]
  if(!done)return ['海报真漂亮！四场友谊赛各打一局，输赢都算。打完来南门找我拍张照吧。',btn('route','下一场')]
  return [a.finished?'上回的合影真不错。要再拍一张吗？':'人齐了！往我这边靠靠，记住这个周末。',btn('pic','一起合影')]
 }
 if(n.kind==='rival'){
  const g=games[i]
  const cue=a.pick?a.pick.name+(a.pick.opponent?'应战。':'等你组队。'):''
  return [cue+g.name+(i===1?'限时 90 秒，先入 3 球提前获胜。':'先得'+[7,3,5,4][i]+'分胜。')+g.tip,btn('play','单挑')+btn('pairs',i<2?'二对二':'双打')]
 }
 if(n.kind==='shop'){
  const lines=[a.poster?'大家都看到了你送来的海报。':'样张在桌上。海报给你，别忘了去球场露一手。',a.delivery===1?'麻烦把这杯青柠送给夏禾。':'打完球来杯冰茶？也可以顺路给南门的夏禾带一杯。','今天有四款球衣，试试别的配色？','每一张诗签都写着这条街的一个瞬间。']
  return [lines[i],i===0&&a.poster?'':btn('goods',shops[i].goods)+(i===1&&!a.delivery?btn('courier','帮忙送茶'):'')]
 }
 const tips=['印社后面是运动公园，从店旁绕过去就行。','我常去纸间书屋，柜台可以抽诗签。','落日球社有新队服，换一身去球场吧。','网球能等一次弹地再回，羽毛球就得提前跑了。','想开车？南门里面停着一辆橙色小车。']
 return [tips[n.idx%tips.length],btn('tip','指路')+btn('pal','当队友')+btn('foe','当对手')]
}
function action(h,k){
 const s=h.s,w=s.week
 if(!w)return
 const a=w.story
 const nav=t=>{w.talk=null;s.waypoint=t;if(h.screen)h.unpause();s.toast(t?'已标记 · '+t.name:'周末联赛已完成')}
 const close=()=>{w.talk=null;h.controls.reset();s.persist()}
 if(k==='close')close()
 else if(k==='journal')h.modal('journal')
 else if(k==='takeout'||k==='laundry')nav(lead(s,k))
 else if(k==='route')nav(goal(w))
 else if(k.startsWith('nav')){
  const j=Number(k.slice(3)),t=j>=4?gates[j-4]:{...shops[j],z:344}
  nav(t)
 }else if(k==='roof'||k==='roofB')nav({x:k==='roof'?-6:47,z:361.46,name:'观景台 · 后街步梯'})
 else if(k==='gate')nav({x:-16.46,z:290.6,name:'南门 · 夏禾'})
 else if(k==='car'||k==='wagon'||k==='coupe'){
  const i=['car','wagon','coupe'].indexOf(k)
  nav({x:s.cars[i].x,z:s.cars[i].z,name:['南岸小车','松绿旅行车','湖蓝轿跑'][i]})
 }
 else if(k==='pass'&&w.match)w.match.pass()
 else if(k==='quit'){leaveGame(s);h.controls.reset();h.stat=''}
 else if(k==='again'){const {id,pairs}=w.match;leaveGame(s);invite(s,id,pairs);h.controls.reset()}
 else if(k==='photo'){w.portrait=false;w.talk=null;s.persist()}
 else if(w.talk){
  const n=w.talk
  if(k==='play'||k==='pairs'){h.controls.reset();invite(s,n.idx,k==='pairs')}
  for(const [id,steps] of [['takeout',lost],['laundry',kit]]){
   const part=steps[a[id]]
   if(!part||n.id!==part[0])continue
   if(k==='ask'+id)w.offer=id
   if(k==='accept'+id&&w.offer===id){
    a[id]++;w.offer=null
    if(a[id]===steps.length){
     if(id==='takeout')a.tea++
     w.line=id==='takeout'?'午餐都送对了，收下这杯茉莉青柠吧！':'队服收到了！留下来切磋一局吧。'
     s.waypoint=null
    }else nav(lead(s,id))
   }
  }
  if(k==='decline')w.offer=null
  if(k==='pal'||k==='foe'){
   a.pick={name:n.name,id:n.id,opponent:k==='foe'}
   w.line=(k==='pal'?'我来当队友，到场边选二对二或双打。':'好啊，我当对手！')+'打开同游手册选个球场，到了找门口球友开局。'
  }
  if(k==='join'){a.invited=true;nav({...shops[0],z:344})}
  if(k==='tip')nav([gates[0],{...shops[3],z:344},{...shops[2],z:344},gates[3],{...s.cars[0],name:'我的小车'}][n.idx%5])
  if(k==='goods'){
   if(n.idx===0){a.invited=a.poster=true;s.waypoint=null;w.line='四张海报都装进袋子了。球场在店后面，东西两侧都可以绕过去。'}
   if(n.idx===1){a.tea++;w.line='青柠茶做好了，给你加了薄荷。今天是第 '+a.tea+' 杯。'}
   if(n.idx===2){a.armor=false;a.shirt=(a.shirt+1)%4;w.line='换好了，'+['湖蓝','朱红','松绿','鹅黄'][a.shirt]+'色很适合你。'}
   if(n.idx===3){w.line=verses[a.poem%4];a.poem++}
  }
  if(k==='courier'){a.delivery=1;nav({x:-16.46,z:290.6,name:'给夏禾送茶'})}
  if(k==='deliver'){a.delivery=2;w.line='谢谢！这杯冰茶来得正好。送你一件松绿队服。';a.shirt=2;s.waypoint=null}
  if(k==='pic'){a.finished=true;w.portrait=true;w.elapsed=0;s.waypoint=null}
 }
 s.persist()
}
export function journal(s){
 const w=s.week,a=w.story
 const jobs=['takeout','laundry'].map((id,i)=>{
  const label=i?'备用队服':'错拿的外卖',next=lead(s,id)
  return next?btn(id,label+' · '+next.name):'<span>✓ '+label+'</span>'
 }).join('')
 return '<p>'+report(w)+'　·　已认识 '+a.friends.length+' 人'+(a.pick?'　'+(a.pick.opponent?'对手':'队友')+' · '+a.pick.name:'')+'</p><div class="row">'+btn('route','跟随任务')+btn('gate',a.delivery===1?'送茶':'找夏禾')+'</div><div class="row">'+btn('car','找小车')+btn('wagon','旅行车')+btn('coupe','轿跑')+'</div><p>南岸里　·　点名称导航，到店内找店员</p><div class="row">'+shops.map((h,i)=>btn('nav'+i,h.name)).join('')+'</div><p>运动公园　·　胜场 / 完赛</p><div class="row">'+games.map((g,i)=>btn('nav'+(i+4),g.name+' '+a.wins[i]+'/'+a.records[i])).join('')+'</div>'+'<div class="row">'+btn('roof','印社屋顶')+btn('roofB','书屋屋顶')+'</div><p>街坊委托</p><div class="row">'+jobs+'</div>'+(a.finished?'<p>已完成周末联赛 · 南门合影已解锁</p>':'')+(a.delivery===2?'<p>送茶委托已完成</p>':'')
}
export function weekendHud(h){
 const s=h.s,ui=$('playHUD'),bar=$('dayUI'),press=$('hitBall'),talk=$('chat21')
 const old=h.action.bind(h)
 h.action=(k,...args)=>{
  if(k.startsWith('day:')){action(h,k.slice(4));return}
  if(s.week?.talk&&k==='back'){action(h,'photo');return}
  if(k==='pause'&&s.week?.match?.charging)s.week.match.charging=false
  if(k==='back'&&h.screen==='journal')return h.unpause()
  if(k==='map'&&s.week&&(s.week.match||s.week.talk))return
  return old(k,...args)
 }
 let pointer,dialog=''
 press.onpointerdown=e=>{
  e.preventDefault();if(!s.running||!s.week?.match||pointer!=null)return
  pointer=e.pointerId;press.setPointerCapture(pointer)
  s.week.match.press()
 }
 press.onpointerup=e=>{if(e.pointerId===pointer){pointer=null;s.week?.match?.release()}}
 press.onlostpointercapture=press.onpointercancel=e=>{if(e.pointerId===pointer){pointer=null;if(s.week?.match)s.week.match.charging=false}}
 return ()=>{
  const w=s.week,m=w?.match,n=w?.talk
  bar.hidden=!w
  ui.classList.toggle('day21',!!w);ui.classList.toggle('driver21',!!s.car)
  ui.classList.toggle('sport21',!!m);ui.classList.toggle('social21',!!n)
  if(!w)return
  $('book21').hidden=!!(n||m);$('sportUI').hidden=!m;talk.hidden=!n
  if(n){
   let [text,buttons]=dialogue(w)
   for(const [id,steps] of [['takeout',lost],['laundry',kit]]){
    const part=steps[w.story[id]]
    if(!part||n.id!==part[0]||w.line)continue
    if(w.offer===id){
     text=part[2];buttons=btn('accept'+id,part[3])+btn('decline','再想想')
    }else buttons+=btn('ask'+id,id==='takeout'?'错拿的外卖':'备用队服')
   }
   const body=w.portrait?'<b>南门 · 周末小队</b>'+btn('photo','完成'):'<b>'+n.name+'　<small>'+(n.kind==='shop'?shops[n.idx].name:n.kind==='rival'?'球友':'同学')+'</small></b><p>'+text+'</p><section>'+buttons+(n.kind==='host'&&w.story.delivery===1?btn('deliver','送茶'):'')+btn('close','再见')+'</section>'
   if(body!==dialog){talk.innerHTML=dialog=body;h.controls.reset()}
   talk.classList.toggle('portrait',!!w.portrait)
  }else dialog=''
  if(m){
   $('score21').textContent=m.c.name+(m.id===1?' '+Math.ceil(m.remaining)+'秒':'')+(m.pairs?' · 我和'+w.teamNames[2]+' ':'　我方 ')+m.score[0]+' ∶ '+m.score[1]+' '+w.teamNames[1]+(m.pairs?'、'+w.teamNames[3]:'')
   $('hint21').textContent=m.over||m.wait?m.caption:m.flash>0?m.feedback:m.passing?'传球中':m.owner===2?'队友控球 · 点要球':m.id<2?m.owner===0?'按住蓄力 · 金色区松手':m.owner%2===1?'靠近对手抢断':'跑向球的落点':m.owner===0?'点按发球':m.rally+' 拍 · 迎球挥拍'
   $('pass22').hidden=!m.pairs||m.id>1||m.owner!==0||m.over||m.wait>0
   $('power21').hidden=!m.charging
   $('power21').firstElementChild.style.left=(m.power*100)+'%'
   press.textContent=m.action;press.hidden=m.over
   $('replay21').hidden=!m.over
   $('exit21').textContent=m.over?'结束比赛':'离场'
  }else{
   $('count').textContent=report(w)
   $('info').textContent=w.story.delivery===1?'委托 · 送茶到南门':''
  }
 }
}
