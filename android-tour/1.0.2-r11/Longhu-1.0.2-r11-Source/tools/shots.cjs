const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const mobile=!!process.env.MOBILE
const run=async job=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--disable-background-timer-throttling']})
 const p=await b.newPage({viewport:{width:+process.env.W||(mobile?852:1180),height:+process.env.H||(mobile?393:628)},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:+process.env.DPR||1})
 p.setDefaultTimeout(80000)
 let errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack.slice(0,400))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(!['warning','debug'].includes(m.type()))console.log(m.type(),m.text().slice(0,522))})
 const local=require('http').createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(process.env.GAME||'dist/index.html'))})
 await new Promise(r=>local.listen(0,'127.0.0.1',r))
 try{
  await p.addInitScript(manual=>{window.manual=manual},!process.env.LIVE)
  await p.goto('http://127.0.0.1:'+local.address().port,{timeout:70000})
  await p.waitForFunction(()=>window.ready||document.getElementById('boot').hidden||document.getElementById('loading').textContent.includes('无法启动'),null,{timeout:140000})
  const capture=async name=>{
   await p.screenshot({path:'checks/'+(process.env.PREFIX||'')+name+'.jpg',quality:95,timeout:60000})
   console.log('CAPTURE',name,await p.evaluate(()=>window.testGame?.info()))
  }
  const act=async k=>await p.evaluate(k=>testGame.hud.action(k),k)
  const draw=async(n=1,force=false)=>await p.evaluate(([n,force])=>{
    for(let j=0;j<n;j++)testGame.frame()
    testGame.draw(1/30,force)
  },[n,force])
  await job({p,capture,act,draw,errors,b,mobile,assert})
  assert.equal(errors.length,0,errors[0]?.slice(0,420))
 }finally{await b.close();local.close()}
}
const shots={quad:[-65,73,-.912,-.146],pond:[-3,186,-.187,.02],lobby:[3,70,.30,-.108],hallwide:[-4,125,.117,-.135],apts:[138,35,.564,-.149],east:[157,36,-.26,-.174],arc:[90,33,1.521,-.06],school:[-110,73,-.49,-.169],library:[3,73,0,.023],vault:[3,62,0,-.24],west:[-56,-46,0,.09],garden:[-21,202,-.05,.03],play:[-18.2,309.1,.016,.14],rear:[-17.9,275,0,.13],lake:[0,174,0,.155],class:[-63,73,-.74,.051],dorm:[152,32,1.42,.13],track:[-110,-165,-1.97,.12],hall:[-1,116,0,.016],gate:[2,320,-.23,.029]}
module.exports=run
if(require.main===module)run(async({p,capture,act,draw})=>{
 const names=process.argv.slice(2)
 if(names.includes('home'))await capture('home')
 console.log(await p.evaluate(()=>{const g=testGame;return [g.world.objects.length,g.visual.trees.length,g.sim.beacons.map(v=>g.world.test(v.x,v.z,1.5,null,1.65)),g.sim.cars.map(v=>g.world.test(v.x,v.z,1.81))]}))
 await act('confirm')
 for(const name of names){
  if(name==='home')continue
  if(name==='map'){await act('map');await capture('map');await act('map');continue}
  if(name==='guide'){await act('guide');await capture('guide');await act('back');await act('back');continue}
  await p.evaluate(([name,q])=>{
   const {sim:s,draw,visual,engine,cast}=testGame
   s.paused=false;s.car=null;s.timeLeft=0;s.driveTimer=0
   if(name==='ride'){s.car=s.cars[0];s.yaw=0;s.pitch=.253;s.hero.x=s.car.x;s.hero.z=s.car.z}
   else{
    const [x,z,yaw,pitch]=q
    Object.assign(s.hero,{x,z,yaw});s.yaw=yaw;s.pitch=pitch
   }
   s.peace=['quad','pond','lobby','hallwide','apts','east','arc','school','lake','dorm','class','track','gate','hall'].includes(name)
   s.step(1/60,{f:0,r:0});draw(.08,true)
   if(name==='play')console.log('bones',Object.keys(cast.player.bones).length)
  },[name,shots[name]])
  await capture(name)
 }
}).catch(e=>{console.error(e.message?.slice(0,550));process.exitCode=1})
