import {moved,stepNPC} from './stride'
import {roofs,roofPlan} from './roof'
import {Match,games} from './games'
import {clamp,dist,PI,sin,cos,angle,ease} from './space'
export const weekendKey='lh-afterlight-weekend-1'
export const shops=[
 {name:'拾光印社',x:0,z:352,color:0xa84831,owner:'许澄',goods:'取海报'},
 {name:'青柠茶铺',x:-43,z:352,color:0x217d68,owner:'周沐',goods:'调一杯'},
 {name:'落日球社',x:36,z:352,color:0x23517c,owner:'阿哲',goods:'换队服'},
 {name:'纸间书屋',x:53,z:352,color:0x8f5430,owner:'林秋',goods:'抽诗签'}
]
const names=['夏禾','姚远','林越','陈雨','顾川','方晓','冯一','安宁','韩露','阿铭','苏木','白杨','江月','庄言','洛晴','小唐','季风']
const spawn=(name,id,x,z,yaw,kind,idx)=>({name,id,x,z,yaw,kind,idx,speed:0,phase:id,alt:0})
export const gates=games.map((c,i)=>({x:c.x+(i%2?-1:1)*(c.w+1.82),z:c.z,name:c.name+'场'}))
export function inShop(p){
 return !(p.y>3.83)&&p.z>346&&p.z<358&&shops.some(a=>Math.abs(a.x-p.x)<7.6)
}
export function makeDistrict(base){
 const w=Object.create(base)
 w.cells=new Map();w.objects=[];w.street=true
 for(const [k,list] of base.cells)w.cells.set(k,list.filter(o=>!(o.z>332&&o.z<451&&Math.abs(o.x)<91)))
 for(const s of [-1,1]){
  w.rect(s*90,389,1,108,3);w.rect(s*159,337,138,1,3)
 }
 for(const a of shops){
  const block=(x,z,width,depth,h)=>w.rect(x+a.x,z+a.z,width,depth,h)
  block(0,6,15,.25,10.78)
  for(const s of [-1,1]){
   block(7.5*s,0,.24,12,10.78);block(s*4.33,-6,6.34,.18,10.78)
   block(s*4.79,5.03,2.74,.76,.91)
   block(s*6.68,0,1.05,8,2.2)
   block(s*3.79,-1.1,2.15,1.65,1.1)
  }
  block(0,2.83,6,1,1.1)
 }
 for(const x of roofs)roofPlan(x,w)
 for(const g of games){
  const X=g.w+1.14,Z=g.l+1.12
  for(const s of [-1,1]){
   w.rect(g.x,g.z+s*Z,X*2,.13,2.91)
   for(const t of [-1,1])w.rect(g.x+s*X,g.z+t*(Z/2+.54),.12,Z-1.08,2.91)
  }
 }
 for(const s of [-1,1])for(const z of [340,361,378,396,416,434]){
  w.rect(s*10,z,2.1,2.1,3);w.rect(s*61,z,2.1,2.1,3)
 }
 for(let i=-2;i<=2;i++)w.rect(13*i,443,12.9,1.2,1)
 return w
}
const fresh=()=>({invited:false,poster:false,finished:false,records:[0,0,0,0],wins:[0,0,0,0],shirt:0,tea:0,poem:0,delivery:0,armor:false,takeout:0,laundry:0,washer:null,friends:[]})
export function startWeekend(s,again=false){
 let data
 if(!again)try{data=JSON.parse(localStorage.getItem(weekendKey))}catch{}
 s.reset()
 s.district??=makeDistrict(s.original)
 s.world=s.district
 const valid=data?.version===1&&data.story?.records?.length===4&&data.story?.wins?.length===4&&data.profile?.peace&&s.acceptsProfile(data.profile)
 const resumed=valid&&s.restore(data.profile,true)
 if(!resumed){
  s.reset();s.world=s.district
  Object.assign(s.hero,{x:-20.95,z:287.36,yaw:PI})
  s.yaw=PI;s.pitch=.09
  s.cars[0].yaw=PI
 }
 s.peace=true;s.menu=false
 const story=resumed?{...fresh(),...data.story}:fresh()
 const people=[spawn(names[0],0,-16.46,290.6,-.48,'host',0)]
 for(const [i,g] of gates.entries())people.push(spawn(names[i+1],i+1,g.x,g.z,i%2?-PI/2:PI/2,'rival',i))
 for(const [i,a] of shops.entries())people.push(spawn(a.owner,i+5,a.x,a.z+3.88,0,'shop',i))
 for(let i=0;i<16;i++){
  const row=i<6?0:i<10?1:2,side=i%2?1:-1
  const path=row===0?[[-59,338],[59,338],[59,343],[-59,343]]:row===1?[[side*27,361],[side*27,433],[side*29,433],[side*29,361]]:[[side*7,290],[side*7,294],[side*13,294],[side*13,290]]
  const k=i%4,[x,z]=path[k]
  const n=spawn(names[5+i%12],i+9,x,z,0,'walker',i);n.path=path;n.next=(k+1)%4
  const [u,v]=path[n.next]
  n.name=[...names.slice(5),"沈言","小夏","阿诚","栀子"][i]
  n.x+=(u-x)*(.08+i*.137% .83);n.z+=(v-z)*(.08+i*.137% .83)
  people.push(n)
 }
 s.week={story,people,match:null,talk:null,transition:null,freeze:0}
 s.toast(resumed?'接着上次的周末继续':'南门集合 · 和夏禾聊聊，或点「同游」选择活动',3.4)
 s.persist()
}
export function goal(w){
 const a=w.story
 if(!a.invited)return {x:-16.46,z:290.6,name:'南门 · 夏禾'}
 if(!a.poster)return {...shops[0],z:345,name:'到印社取海报'}
 const k=a.records.findIndex(v=>!v)
 if(k>=0)return gates[k]
 if(!a.finished)return {x:-16.46,z:290.6,name:'回南门合影'}
 return null
}
export function nearFriend(s){
 const w=s.week,p=s.hero
 if(!w||s.car||p.flying||p.y>1.7||p.alt>.1||s.campus.seat||s.campus.ride||w.match||w.talk||w.transition)return null
 const n=s.near(w.people,3.62,a=>s.world.clear(p,a,.07,1.49)||a.kind==='shop'&&p.z>352&&p.z<355)
 if(!n){
  if(p.z>=302||p.y>1.6||s.near(s.cars,4.35))return null
  const a=w.bystander
  if(!a||dist(a,p)>2.48||!s.world.clear(p,a,.1,1.56))return null
  const value=spawn(names[a.id%names.length],100+a.id,a.x,a.z,a.yaw,'guest',a.id)
  value.from=a
  return {key:'friend',value,label:'打招呼 · '+value.name}
 }
 return {key:'friend',value:n,label:n.kind==='rival'?games[n.idx].name+' · 约球':'对话 · '+n.name}
}
export function talk(s,n){
 const w=s.week
 w.talk=n;w.offer=null;w.line='';w.elapsed=0
 s.hero.vx=s.hero.vz=s.hero.speed=0;n.speed=0
 n.yaw=Math.atan2(s.hero.x-n.x,n.z-s.hero.z)
 s.hero.yaw=n.yaw+PI
 w.story.friends=[...new Set([...w.story.friends,n.id])]
}
export function invite(s,i,pairs=false){
 const w=s.week,p=s.hero
 w.talk=null;w.match=new Match(i,s.on,41+Math.floor(s.clock*11),pairs)
 const friend=w.story.pick
 const partner=[2,1,1,2][i],other=[3,4,2,1][i]
 const ids=[-1,friend?.opponent?friend.id:i+1,friend&&!friend.opponent?friend.id:partner,other]
 w.roster=ids.slice(0,pairs?4:2)
 w.teamNames=w.roster.map(id=>id===-1?'我':friend?.id===id?friend.name:w.people[id].name)
 w.back={x:p.x,z:p.z,yaw:p.yaw,look:s.yaw,pitch:s.pitch}
 s.pitch=.29;s.yaw=0
 s.timeLeft=0;s.zone=games[i].name+' · 友谊赛'
}
export function leaveGame(s){
 const w=s.week,g=w.match
 if(!g)return
 Object.assign(s.hero,{x:w.back.x,z:w.back.z,yaw:w.back.yaw,speed:0,vx:0,vz:0,alt:0})
 s.pitch=w.back.pitch;s.yaw=w.back.look
 w.match=null;w.back=null
 s.toast(g.over?'比赛记录已保存':'已离场，本局未计入记录')
 s.persist()
}
export function weekStep(s,dt,input){
 const w=s.week,t=w.transition,p=s.hero
 if(w.talk){
  w.elapsed+=dt
  return true
 }
 if(!w.nextGuest||w.nextGuest<s.clock){
  w.nextGuest=s.clock+.18
  w.bystander=p.z<302&&!s.car?s.near(s.campus.pedestrians||[],2.42):null
 }
 for(const n of w.people)if(n.path){
  const [x,z]=n.path[n.next],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz)
  if(d<.12){n.next=(n.next+(n.direction||1)+4)%4;continue}

  const car=s.cars.find(c=>dist(c,n)<2.68&&dx*(c.x-n.x)+dz*(c.z-n.z)>0)
  if(car&&Math.abs(car.speed)<.18){
   n.direction=-(n.direction||1)
   n.next=(n.next+n.direction+4)%4;continue
  }
  const blocked=dist(p,n)<1.08||car||w.people.some(a=>n!==a&&a.id<n.id&&dist(n,a)<.86&&dx*(a.x-n.x)+dz*(a.z-n.z)>0)

  const pace=n.idx%5===0?3.7:1.1+n.idx%4*.18
  const k=stepNPC(n,dt,blocked?0:pace,blocked?0:d)/d
  n.x+=dx*k;n.z+=dz*k;moved(n,dt,dx*k,dz*k)
 }
 if(w.match){
  const m=w.match
  if(!m.over){
   m.step(dt,input)
   if(m.over){
    w.story.records[m.id]++
    if(m.score[0]>m.score[1])w.story.wins[m.id]++
    s.persist()
   }
  }
  return true
 }
 if(t){
  t.u=clamp(t.u+dt/.73,0,1)
  s.yaw=angle(s.yaw,t.car.yaw,ease(6,dt))
  if(t.u===1){w.transition=null;s.persist()}
  return true
 }

 return false
}
export function report(w){
 const a=w.story
 return !a.invited?'周末小队 · 去南门见夏禾':!a.poster?'帮小队取海报':a.records.every(Boolean)?a.finished?'周末联赛 · 已留影':'回南门找夏禾':'四项友谊赛　'+a.records.filter(Boolean).length+' / 4'
}
