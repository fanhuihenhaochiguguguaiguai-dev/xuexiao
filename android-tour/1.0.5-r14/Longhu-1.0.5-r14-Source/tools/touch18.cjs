const run=require('./shots.cjs')
run(async({p,draw,capture,assert})=>{
 const tap=async sel=>{await p.tap(sel);await draw(1,true)}
 const legacy=process.env.SAVE_FIXTURE?JSON.parse(require('fs').readFileSync(process.env.SAVE_FIXTURE,'utf8')):null
 await p.evaluate(d=>{
  localStorage.setItem('lh-afterlight-1',JSON.stringify({v:1,peace:false,mode:'retired',x:400,z:350,air:100}))
  if(d)localStorage.setItem('lh-afterlight-1-free',JSON.stringify(d))
 },legacy)
 await tap('#play')
 const loaded=await p.evaluate(()=>{const s=testGame.sim;return [s.peace,s.hero.flying,s.hero.x,s.hero.z,s.campus.season,localStorage.getItem('lh-afterlight-1')]})
 assert(loaded[0]&&!loaded[1]&&loaded[5]===null)
 if(legacy)assert.deepEqual(loaded.slice(2,5),[legacy.x,legacy.z,legacy.campus.season])
 else assert.deepEqual(loaded.slice(2,4),[-18.2,309.1])
 console.log('PASS fallback into safe free roam',loaded)
 const place=async (x,z,y)=>p.evaluate(([x,z,y])=>{
  const g=testGame,s=g.sim;Object.assign(s.hero,{x,z,y,vx:0,vz:0})
  s.yaw=0;s.pitch=.07;s.step(.017,{f:0,r:0});g.draw(.16,true)
 },[x,z,y])
 const nearby=async name=>{
  const el=p.getByRole('button',{name,exact:true})
  assert(await el.isVisible(),name)
  await el.tap();await draw(9,true)
 }
 await tap('#env14');await nearby('黄豆仔');await nearby('完成')
 assert.equal(await p.evaluate(()=>testGame.sim.campus.skin),4)
 await place(9.19,71.79,3.24);await nearby('检索与借阅')
 await p.fill('#pocket14 input','三体')
 await nearby('借阅 三体');assert(await p.evaluate(()=>testGame.sim.campus.books.includes('三体')))
 await nearby('归还 三体');await nearby('完成')
 assert(!await p.evaluate(()=>testGame.sim.campus.books.includes('三体')))
 console.log('PASS mascot and self service library touch')
 await place(43,251,.49);await nearby('打开大门')
 await place(43,239,.64);await nearby('查看展品')
 await place(43,251,.49);await nearby('关闭大门')
 await place(-43,251,.49);await nearby('打开大门')
 await place(-43,239,.64);await nearby('查看展柜')
 await place(-43,251,.49);await nearby('关闭大门')
 console.log('PASS both office entrances, exhibits and door touch')

}).catch(e=>{console.error(e);process.exitCode=1})
