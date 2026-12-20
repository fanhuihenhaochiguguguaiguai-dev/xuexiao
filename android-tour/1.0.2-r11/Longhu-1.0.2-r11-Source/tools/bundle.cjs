const fs=require('fs'),es=require('esbuild'),path=require('path')
const read=name=>fs.readFileSync(name,'utf8')
fs.mkdirSync('dist',{recursive:true})
const pack={}
for(const f of fs.readdirSync('assets')){
 if(f==='leaf3.png'||f.endsWith('.txt'))continue
 let data=fs.readFileSync('assets/'+f)
 if(f==='forest.bin'){
   // Bushes always use the alpha-tested proxy. Skip both unused high-poly mesh streams.
   let offset=0
   for(let n=0;n<6;n++)offset+=8+data.readUInt32LE(offset)+((data.readUInt32LE(offset+4)+3)&~3)
   data=data.subarray(0,offset)
 }
 pack[f]=data.toString('base64')
}
// Reuse the embedded animation for offline rebuilds. No raw model is written.
const expected='dfb230fc1f942f259dd00281a1186953ad602fc5d69067ce63e24b2aa439736b'
const digest=enc=>require('node:crypto').createHash('sha256').update(Buffer.from(enc,'base64')).digest('hex')
if(!fs.existsSync('ref/actor.glb')&&fs.existsSync('dist/index.html')){
 const cached=read('dist/index.html').match(/"character":"([a-zA-Z0-9+/=]+)"/)
 if(cached&&digest(cached[1])===expected)pack.character=cached[1]
}
if(!pack.character && !fs.existsSync('ref/actor.glb')){
 const apk=process.env.LONGHU_APK || '../Longhu-1.0.2-r11-Android.apk'
 if(fs.existsSync(apk)){
  const raw=require('node:child_process').execFileSync('unzip',['-p',apk,'assets/campus.dat'],{maxBuffer:24*1024*1024})
  const cached=require('node:zlib').gunzipSync(raw).toString().match(/"character":"([a-zA-Z0-9+/=]+)"/)
  if(cached&&digest(cached[1])===expected)pack.character=cached[1]
 }
}
if(!pack.character){
 if(!fs.existsSync('ref/actor.glb'))require('node:child_process').execFileSync('python3',['tools/acquire.py','--actor-only'],{stdio:'inherit'})
 pack.character=fs.readFileSync('ref/actor.glb').toString('base64')
 if(digest(pack.character)!==expected)throw new Error('角色资源校验失败')
}
const output=es.buildSync({entryPoints:['src/index.js'],format:'iife',minify:true,bundle:true,target:'es2020',write:false,legalComments:'inline',define:{__CHECK__:process.env.CHECK?'true':'false'}})
const legal=fs.readdirSync('assets').filter(f=>f.endsWith('.txt')).map(f=>read('assets/'+f)).join('\n').replaceAll('--','—')
let doc=read('src/index.html').replace('/*STYLE*/',()=>read('src/ui.css')).replace('/*ASSETS*/',()=> 'window.PACK='+JSON.stringify(pack)+';').replace('/*APP*/',()=>output.outputFiles[0].text.replace(/<\/script/ig,'<\\/script'))
fs.writeFileSync('dist/index.html',doc+'\n<!--\n'+legal+'\n-->')
console.log('Offline game',Math.round(doc.length/1024),'KiB')

