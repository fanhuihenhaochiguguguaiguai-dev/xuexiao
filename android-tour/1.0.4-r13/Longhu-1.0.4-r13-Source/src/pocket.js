import {nearbyLift,books} from './facilities'

export function pocket(s,controls,hud){
 const dock=document.createElement('div'),badge=document.createElement('div'),menu=document.createElement('div')
 dock.id='nearby14';badge.id='level14';menu.id='pocket14';menu.hidden=true
 document.getElementById('playHUD').append(dock,badge,menu)
 let key='',view='',dirty=true
 function button(text,fn,parent,accent=false){
  const b=document.createElement('button')
  b.textContent=text
  if(accent)b.className='chosen'
  b.onclick=e=>{e.stopPropagation();fn();dirty=true}
  parent.append(b)
  return b
 }
 const close=()=>{view='';menu.hidden=true;dirty=true;controls.reset();s.persist()}
 const render=type=>{
  menu.hidden=false;menu.replaceChildren();view=type
  controls.reset();controls.release()
  const S=s.campus
  const row=()=>{const r=document.createElement('div');menu.append(r);return r}
  const head=row()
  head.textContent=type==='env'?'校园环境':'图书检索 · 模拟馆藏'
  button('完成',close,head,true)
  if(type==='env'){
   const choose=(name,k,values)=>{
    const line=row();line.textContent=name
    values.forEach((v,i)=>button(v,()=>{S[k]=i;render(type)},line,S[k]===i))
   }
   choose('季节','season',['春','夏','秋','冬'])
   choose('时间','time',['白天','落日','夜晚'])
   choose('天气','weather',['晴朗','降雪','阴天','下雨'])
   choose('地面','snow',['无雪','积雪'])
   if(s.peace&&!s.week)choose('外观','skin',['原色','靛蓝','橄榄','赭红','黄豆仔'])
   if(s.week){
    const outfits=row(),story=s.week.story
    outfits.textContent='外观'
    button('球衣',()=>{story.armor=false;render(type)},outfits,!story.armor)
    ;['原色甲','靛蓝甲','橄榄甲','赭红甲'].forEach((label,k)=>button(label,()=>{
     S.skin=k;story.armor=true;render(type)
    },outfits,story.armor&&S.skin===k))
   }
   const foot=row();foot.textContent=S.parcel?'快递已签收':'西门可取件'
   const guide=(title,x,z)=>button(title,()=>{s.waypoint={x,z,name:title};close()},foot)
   const dorm=s.world.houses.find(h=>h.no===4)
   guide('4 号宿舍',dorm.front.x,dorm.front.z+2.45)
   guide('3 号教学楼',...s.world.academy.find(h=>h.no===3).pt(41,11.5))
   if(!S.parcel)guide('快递点',-205,-74.5)
  }else{
   const input=document.createElement('input')
   input.type='search';input.placeholder='输入书名或关键字';input.maxLength=30
   menu.append(input)
   const list=row();list.className='shelf'
   const filter=()=>{
    list.replaceChildren()
    for(const title of books.filter(x=>x.includes(input.value.trim()))){
     const held=S.books.includes(title)
     button((held?'归还  ':'借阅  ')+title,()=>{
      if(held)S.books=S.books.filter(x=>x!==title)
      else S.books.push(title)
      filter();s.persist()
     },list,held)
    }
    if(!list.childElementCount)list.textContent='没有匹配的图书'
   }
   input.oninput=filter;filter()
  }
 }
 const env=button('环境',()=>view?close():render('env'),document.querySelector('.hud-ops'))
 env.id='env14'
 const old=hud.action.bind(hud)
 hud.action=(k,...args)=>{if(view){close();if(k==='back')return}return old(k,...args)}
 let tick=0
 return dt=>{
  if(!s.running||hud.photo){if(view)close();return}
  if(s.realm||s.week&&(s.week.match||s.week.talk)){badge.hidden=dock.hidden=true;dirty=true;return}
  tick-=dt
  if(!dirty&&tick>0&&badge.hidden&&!s.campus.ride)return
  tick=.096
  const p=s.hero,lift=nearbyLift(s.world,p),e=lift?.e
  const items=s.nearbyActions
  if(view==='book'&&!items.some(t=>t.name==='检索与借阅'))close()
  badge.hidden=!e
  if(e)badge.textContent=(e.target>e.at?'↑ ':e.target<e.at?'↓ ':'')+(Math.round(e.at)+1)+' 层 · '+(e.open===1?'已开门':e.called?e.at===e.target?'开门中':'运行中':'已关门')
  const k=items.map(t=>t.name).join('|')
  if(k===key&&!dirty)return
  key=k;dirty=false;dock.replaceChildren();dock.hidden=!!view||!items.length
  dock.classList.toggle('inLift',!!lift?.inside)
  for(const item of items)button(item.name,()=>{
   const next=s.nearbyActions.find(a=>a.name===item.name)
   if(!next)return
   if(next.name==='检索与借阅')render('book')
   else {next.run();s.persist()}
  },dock)
 }
}
