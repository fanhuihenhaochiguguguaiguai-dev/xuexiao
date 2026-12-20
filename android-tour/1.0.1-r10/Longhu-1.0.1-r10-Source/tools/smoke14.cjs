const {chromium}=require('playwright'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
;(async()=>{
 const game=require('node:zlib').gunzipSync(execFileSync('unzip',['-p','Longhu-1.0.1-r10-Android.apk','assets/campus.dat'],{maxBuffer:24*1024*1024}))
 const url='https://longzihu.local/index.html'
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:852,height:393},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Android WebView; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/133.0.0.0 Mobile Safari/537.36',offline:true,serviceWorkers:'block'})
  const other=[],errors=[]
  p.on('pageerror',err=>errors.push(String(err).slice(0,120)))
  await p.route('**/*',r=>{if(r.request().url()===url)return r.fulfill({contentType:'text/html; charset=utf-8',body:game});other.push(r.request().resourceType());return r.abort()})
  p.setDefaultTimeout(95000)
  if(process.env.SAVE_FIXTURE){
   const fixture=JSON.parse(require('fs').readFileSync(process.env.SAVE_FIXTURE,'utf8'))
   fixture.peace=false
   await p.addInitScript(d=>localStorage.setItem('lh-afterlight-1',JSON.stringify(d)),fixture)
  }
  await p.goto(url,{waitUntil:'domcontentloaded'})
  p.on('pageerror',e=>console.log('error',e.message.slice(0,128)));await p.waitForSelector('#boot',{state:'hidden'});await p.waitForSelector('#play',{state:'visible'})
  console.log('PASS offline entry from release APK,',await p.title())
  await p.tap('#play');console.log('touch start sent')
  await p.waitForSelector('#playHUD')
  await p.waitForSelector('#joystick')
  await p.waitForFunction(()=>document.querySelector('#location').textContent.length>0,null,{polling:260,timeout:65000})
  const data=await p.evaluate(()=>[document.querySelector('#location').textContent,!!document.querySelector('#gl').getContext('webgl2'),innerWidth,innerHeight])
  assert.ok(data[1]);assert.equal(other.length,0);assert.equal(errors.length,0)
  console.log('PASS touch start and WebGL2',...data,'no external requests or page errors. Chromium simulation only.')
  const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('lh-afterlight-1')))
  assert.ok(data[2]>data[3])
  if(process.env.SAVE_FIXTURE){
   assert.equal(before.campus.season,2);assert.equal(before.campus.skin,1);assert.equal(before.active,3)
   assert.ok(before.campus.parcel&&before.clock>=123)
   console.log('PASS release resumed legacy campus progress using saved profile')
  }
  const cdp=await p.context().newCDPSession(p)
  const rect=await p.locator('#joystick').boundingBox()
  const drag=async (type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)+dy,id:1}]})
  await drag('touchStart',0);await drag('touchMove',-46)
  await p.evaluate(()=>new Promise(resolve=>{let frames=0;function tick(){if(++frames>=5)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)}))
  await drag('touchEnd',null)
  await p.tap('button[data-action="pause"]')
  await p.waitForSelector('#panel')
  const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('lh-afterlight-1')))
  console.log('Touch delta',before.z-after.z,'metres, world time',after.clock)
  assert.ok(after.clock>before.clock && before.z>after.z)
  console.log('PASS unmodified game controls on release build: movement, advancing clock, pause and save')
  assert.equal(errors.length,0);assert.equal(other.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,325));process.exitCode=1})
