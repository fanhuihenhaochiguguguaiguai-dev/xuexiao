const run=require('./shots.cjs')
run(async({p,draw,capture,assert})=>{
 await p.tap('#free');await draw(10,true)
 const act=async name=>{
  const b=p.getByRole('button',{name,exact:true})
  assert(await b.isVisible(),name+' missing. available: '+await p.locator('#nearby14').textContent())
  await b.tap();await draw(8,true)
 }
 const place=async key=>p.evaluate(key=>{
  const g=testGame,s=g.sim,w=g.world,h=w.houses.find(h=>h.no===4)
  const a=w.academy.find(h=>h.no===3),b=w.benches.find(b=>b.lake)
  const at=(j,u,t)=>{
   const r=h.rooms[j],x=r.x-u*h.pitch/4
   return [x,r.z+r.slope*(x-r.x)-t,.48+3*h.height,0]
  }
  const [x,z,y,yaw]=({sink:at(18,0,6.76),shower:at(17,-.762,7.2),wash:at(19,0,6.46),
   lab:[...a.pt(a.rooms[1].u+4.93,-5.24),.48+a.height,-1.57],
   lake:[b.x+Math.sin(b.a),b.z+Math.cos(b.a),0,-b.a]})[key]
  Object.assign(s.hero,{x,z,y,vx:0,vz:0});s.yaw=yaw;s.pitch=.2
  s.step(.016,{f:0,r:0});g.draw(.3,true)
  console.log(key,document.getElementById('nearby14').textContent)
 },key)
 await place('sink');await act('打开水龙头');await capture('sink');await act('关闭水龙头')
 await place('shower');await act('打开淋浴');assert(await p.evaluate(()=>testGame.sim.campus.tap?.shower))
 await capture('shower');await act('关闭淋浴')
 await place('wash');await act('开始洗衣');await act('查看洗衣进度')
 // Manual test mode draws just once per batch. Cross the HUD refresh interval as well.
 await p.evaluate(()=>{const g=testGame; g.sim.clock+=31;g.draw(.16,true)})
 await act('取出衣物')
 assert(await p.evaluate(()=>!Object.keys(testGame.sim.campus.washers).length))
 console.log('PASS touch water, shower and laundry')
 await place('lab');await act('启动机房电脑');await act('坐下');await capture('lab')
 await act('起身');await act('关闭机房电脑')
 await place('lake');await act('坐下');assert(await p.evaluate(()=>!!testGame.sim.campus.seat))
 await capture('lake');await act('起身');assert(await p.evaluate(()=>!testGame.sim.campus.seat))
 console.log('PASS touch training room and lakeside seat')
}).catch(e=>{console.error(e);process.exitCode=1})
