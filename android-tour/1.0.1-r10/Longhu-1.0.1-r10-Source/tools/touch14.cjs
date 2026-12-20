const run=require('./shots.cjs')
run(async({p,draw,capture,assert})=>{
 p.setDefaultTimeout(80000)
 const act=async text=>{await p.getByRole('button',{name:text,exact:true}).tap();await p.waitForTimeout(110)}
 const place=async (key)=>{
  await p.evaluate(key=>{
   const g=testGame,s=g.sim,w=g.world,h=w.houses.find(h=>h.no===4),r=h.rooms[20],a=w.academy[0].rooms[3]
   const [x,z,y]=({library:[-5,71.2,3.24],room:[r.x,r.z+3.4,10.17],level:[r.x,r.z-3.23,.48],pc:[a.x+5.69*Math.cos(a.a)+3*Math.sin(a.a),a.z-5.69*Math.sin(a.a)+3*Math.cos(a.a),.48],parcel:[-205.6,-74.5,0]})[key]
   Object.assign(s.hero,{x,z,y,vx:0,vz:0});s.yaw=key==='parcel'?-Math.PI/2:0
   s.step(.016,{f:0,r:0});g.draw(.28,true)
   console.log(key,document.getElementById('nearby14').textContent)
  },key)
 }
 await p.tap('#free');await draw(10,true)
 if(!process.env.LIFT_ONLY){
 await p.tap('#env14')
 await act('冬');await act('夜晚');await act('降雪');await act('靛蓝')
 await capture('env');await act('完成');await draw(900,true)
 await p.tap('#env14');await act('晴朗');await act('完成');await draw(6,true)
 assert.deepEqual(await p.evaluate(()=>{const {season,time,weather,snow,skin}=testGame.sim.campus;return [season,time,weather,snow,skin]}),[3,2,0,1,1])
 await capture('retained')
 console.log('PASS touch environment, skin and retained snow')
 await place('library');await act('检索与借阅')
 await p.fill('#pocket14 input','三体')
 await act('借阅 三体');assert.deepEqual(await p.evaluate(()=>testGame.sim.campus.books),['三体'])
 await act('归还 三体');await act('完成')
 await place('parcel');await act('领取快递');assert(await p.evaluate(()=>testGame.sim.campus.parcel))
 await place('pc');await act('启动机房电脑');await draw(10)
 assert(await p.evaluate(()=>Object.values(testGame.sim.campus.pc).includes(true)))
 await place('room');await act('坐下');await draw(8)
 assert(await p.evaluate(()=>!!testGame.sim.campus.seat));await act('起身')
 }
 await place('level');await act('呼叫电梯');await draw(45)
 assert(await p.evaluate(()=>testGame.world.lifts.some(l=>l.open===1)))
 await p.evaluate(()=>{
  const {sim:s,draw}=testGame
  s.yaw=0
  for(let i=0;i<31;i++)s.step(1/60,{f:1,r:0})
  for(let i=0;i<22;i++)s.step(1/60,{f:0,r:0})
  draw(.3,true)
 })
 await capture('elevator')
 await act('去 4 层');await draw(110);await capture('riding');await draw(230)
 assert(await p.evaluate(()=>Math.abs(testGame.sim.hero.y-10.17)<.02))
 await act('关梯门');await draw(10);await act('开梯门');await draw(38)
 console.log('PASS touch lift, door controls and arrival on floor 4')
 if(!process.env.LIFT_ONLY){
  console.log('PASS touch catalogue, loan and return, parcel, PC, sit/stand, call')
  const tap=key=>p.locator('[data-action="'+key+'"]:visible').first().tap()
  const read=async key=>p.evaluate(key=>localStorage.getItem('lh-afterlight-1'+key),key)
  await tap('pause');await act('重新开始');await act('重开自由漫游');await draw(5,true)
  assert(await p.evaluate(()=>testGame.sim.peace&&!testGame.sim.campus.parcel&&testGame.sim.campus.pedestrians.length===994))
  await tap('pause');await act('返回首页')
  const free=await read('-free')
  assert.equal(await p.getByText('制作信息').count(),0)
  await capture('home')
  await p.tap('#play');await draw(4,true)
  await p.evaluate(()=>{testGame.sim.active=3})
  await tap('pause');await act('重新开始');await act('重开校园探索');await draw(5,true)
  assert(await p.evaluate(()=>!testGame.sim.peace&&!testGame.sim.active))
  assert.equal(await read('-free'),free)
  const explore=await read('')
  await tap('pause');await act('返回首页');await p.tap('#fresh')
  assert(await p.getByText('重开校园探索').isVisible())
  const before=await read('')
  await act('重开自由漫游');await draw(3,true)
  assert.equal(await read(''),before);assert(explore)
  console.log('PASS free and explore restarts, home and pause, other save unchanged')
 }
}).catch(e=>{console.error(e.message?.slice(0,560));process.exitCode=1})
