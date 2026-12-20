const run=require('./shots.cjs')
run(async({p,draw,capture,assert})=>{
 const tap=async(sel,n=1)=>{await p.tap(sel,{timeout:24000});await draw(n,true)}
 const home=async()=>{await p.tap('[data-action=pause]');await p.tap('#panel [data-action=home]');await draw(1,true)}
 const empty=()=>p.evaluate(()=>{const {sim:s,cast:c}=testGame
  return !s.campus.students&&!s.campus.pedestrians&&!c.people.models.some(m=>m.count)
 })
 const saves=()=>p.evaluate(()=>['lh-afterlight-1','lh-afterlight-1-free','lh-afterlight-weekend-1'].map(k=>localStorage.getItem(k)))
 await tap('#free',3);await home()
 await tap('#weekend',4)
 await p.evaluate(()=>{const s=testGame.sim,a=s.week.people[9];Object.assign(s.hero,{x:a.x,z:a.z+1.56,yaw:0});s.yaw=0})
 await draw(3,true)
 await tap('#use',6);await tap('[data-action="day:pal"]')
 const id=await p.evaluate(()=>testGame.sim.week.story.pick.id)
 await tap('[data-action="day:close"]')
 await p.evaluate(()=>{const s=testGame.sim;Object.assign(s.hero,{x:-33.68,z:380});s.yaw=Math.PI})
 await draw(2,true)
 await tap('#use');await tap('[data-action="day:pairs"]',4)
 assert.equal(await p.evaluate(()=>testGame.sim.week.roster[2]),id)
 await tap('#pass22',2)
 assert(await p.evaluate(()=>testGame.sim.week.match.passes>0))
 await capture('partner');await tap('#exit21',2)
 console.log('PASS walking NPC, team, basketball pass')
 await p.evaluate(()=>{const s=testGame.sim,h=s.hero;Object.assign(h,{x:-7.8,z:361.45,yaw:0,vx:0,vz:0});s.yaw=0
  window.walkGround=(x,z)=>{
   for(let n=0;n<460;n++){
    const r=x-h.x,f=h.z-z,a=Math.hypot(r,f),d=Math.max(1.25,a)
    if(a<.046)return
    const y=h.y;s.step(1/60,{r:r/d,f:f/d})
    if(h.flying||Math.abs(h.y-y)>.4)throw new Error('not on stairs')
   }
   throw new Error('blocked '+[h.x,h.z,h.y])
  }
  for(const a of [[6,361.45],[6,359.31],[-6,359.31],[-6,352],[0,351]])walkGround(...a)
 })
 await draw(24,true)
 assert(await p.evaluate(()=>testGame.sim.hero.y>10.8))
 await capture('terrace')
 await p.evaluate(()=>{for(const a of [[-6,352],[-6,359.31],[6,359.31],[6,361.45],[-7,361.45]])walkGround(...a)})
 assert.equal(await p.evaluate(()=>testGame.sim.hero.y),0)
 await home()
 console.log('PASS walked up and back')
 const before=await saves()
 await tap('#outbreak',25)
 await tap('#fire',3);await tap('#rain',3);assert(await empty())
 assert(await p.evaluate(()=>testGame.sim.hero.blast>0&&testGame.sim.hero.cd>0))
 await capture('outbreak');await home()
 assert.deepEqual(await saves(),before)
 await tap('#realm',5)
 assert(await empty())
 assert(await p.evaluate(()=>!testGame.cast.packActors.some(a=>a?.node.visible)&&testGame.cast.dreamGuest.node.visible))
 await capture('dream')
 await tap('#fire',78)
 assert(await p.evaluate(()=>testGame.sim.realm.ruins.revision>0))
 await capture('opening')
 await p.evaluate(()=>{
  const s=testGame.sim
  for(let i=0;i<45&&!s.realm.ruins.falling.length;i++){
   s.yaw=(i%5-2)*.054;s.pitch=-.13-(i%3)*.094
   s.act('shoot');for(let j=0;j<33;j++)testGame.frame()
  }
  s.yaw=0;s.pitch=-.19
 })
 await draw(43,true);await capture('fall')
 await draw(198,true);await capture('after')
 assert(await p.evaluate(()=>testGame.sim.realm.ruins.fallen>0))
 assert(await empty())
 await home()
 assert.deepEqual(await saves(),before)
 await tap('#free',9)
 assert(await p.evaluate(()=>testGame.sim.world===testGame.world&&testGame.sim.campus.pedestrians.length&&!testGame.visual.blocks.some(m=>m.material.customProgramCacheKey().includes('-dream14'))))
 console.log('PASS challenge, mirror impact, collapse, empty scene, restored campus & all slots')
}).catch(e=>{console.error(e.stack?.slice(0,680));process.exitCode=1})
