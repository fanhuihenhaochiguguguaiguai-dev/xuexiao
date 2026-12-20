// Touch events open each game and make the first play. Simulated movement and
// decisions take it through to the real scoreboard, including the losing path.
require('./shots.cjs')(async({p,assert,draw,capture})=>{
 const tap=async(sel,n=1)=>{await p.tap(sel);await draw(n,true)}
 await tap('#weekend',4)
 const cdp=await p.context().newCDPSession(p)
 for(const [i,x,z] of [[0,-33.68,380],[1,30.18,380],[2,-38.13,417],[3,35.7,417]]){
  await p.evaluate(([x,z])=>{const s=testGame.sim;Object.assign(s.hero,{x,z,yaw:0,vx:0,vz:0});s.yaw=0},[x,z])
  await draw(2,true)
  await tap('#use')
  await tap(i%2?'[data-action="day:pairs"]':'[data-action="day:play"]',3)
  const r=await p.locator('#hitBall').boundingBox()
  const hold=(type,live)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:live?[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]:[]})
  await hold('touchStart',true);await draw(i<2?36:2);await hold('touchEnd',false);await draw(12,true)
  const info=await p.evaluate(()=>{
   const s=testGame.sim,m=s.week.match,before=s.week.story.records[m.id]
   if(m.owner===0)throw Error('touch did not start play')
   const {id,pairs}=m
   for(let i=0;i<60*160&&!m.over;i++){
    const p=m.players[0],n=m.players[1],b=m.b
    let t=m.owner===1?n:m.owner===0?{x:0,z:-9}:b
    if(id>=2)t=m.last===1&&m.pin?m.pin:{x:0,z:m.c.l*.63}
    if(pairs&&id>=2&&t.x>0)t={x:-1.75,z:m.c.l*.62}
    let r=Math.max(-1,Math.min(1,t.x-p.x)),f=Math.max(-1,Math.min(1,p.z-t.z))
    if(!m.wait){
     if(id<2){
      if(m.owner===2&&m.holdTime>.7)m.press()
      if(m.owner===0){
       if(!m.charging)m.press()
       if(m.charging&&m.power>.6){r=id?.78:0;m.steer=r;m.release()}
      }else if(Math.hypot(t.x-p.x,t.z-p.z)<1.48)m.press()
     }else if(m.owner===0||(m.last===1&&m.owner<0&&b.z>.25&&b.y<3.25)){
      m.steer=m.rally%4?-.97:.95;m.push=-.7;m.press()
     }
    }
    s.step(1/60,{r,f})
   }
   testGame.draw(.016,true)
   return [m.id,m.score,m.over,s.week.story.records[m.id]-before,m.caption]
  })
  console.log('final',info);assert(info[0]===i&&info[2]&&info[3]===1)
  assert(await p.isVisible('#replay21'));await tap('#exit21')
 }
 await p.tap('[data-action=pause]');await p.tap('#panel [data-action=home]')
 await tap('#realm',6)
 await capture('mirror')
 await tap('#fire',84)
 await p.evaluate(()=>{
  const s=testGame.sim
  for(let i=0;i<45&&!s.realm.ruins.falling.length;i++){
   s.yaw=(i%5-2)*.054;s.pitch=-.13-(i%3)*.094
   s.act('shoot');for(let j=0;j<33;j++)testGame.frame()
  }
  s.yaw=0;s.pitch=-.19
 })
 await draw(49,true);await capture('cascade')
 await draw(190,true);await capture('rest')
 assert(await p.evaluate(()=>testGame.sim.realm.ruins.fallen>0))
 console.log('PASS touch kickoff, simulated play to recorded settlement, exit, dream')
}).catch(e=>{console.error(e.stack?.slice(0,570));process.exitCode=1})
