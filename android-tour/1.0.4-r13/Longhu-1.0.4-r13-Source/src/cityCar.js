import * as T from 'three'
import {kit,wheels} from './transport'
import {canvas} from './render'
import {PI,sin,cos,ease,mix} from './space'
// Use the same driveline, articulated wheels and cockpit mounting points for the family.
export function cityCar(root,v,style=0){
 const paint=[0xe27232,0x156865,0x386296][style],wagon=style===1,coupe=style===2
 const roof=[0xfff1cc,0x29313a,paint][style]
 const car=new T.Group(),shell=new T.Group(),dark=0x1e2b32,silver=0xcac9c3
 const {box:b,body,add}=kit()
 b(dark,0,.355,0,1.74,.28,4.04,.116)
 const doorKit=kit(),hinge=new T.Group()
 hinge.position.set(-.884,0,-.946);shell.add(hinge)
 // Rocker, quarter panels and recessed driver sill. Leave the driver's door opening clear.
 b(paint,0,.629,-1.479,1.818,.638,1.092,.146)
 b(paint,0,.641,1.055,1.817,.664,1.945,.155)
 b(paint,.819,.647,-.418,.185,.599,1.31,.063)
 b(dark,0,.458,-.353,1.762,.191,1.51,.066)
 b(dark,0,.79,-.946,1.678,.291,.38,.088)
 b(silver,0,.794,-.746,.812,.049,.021)
 doorKit.box(paint,.043,.639,.557,.153,.571,1.119,.052)
 doorKit.box(dark,.009,.93,.559,.092,.066,1.106,.022)
 doorKit.box(silver,-.033,.819,.936,.032,.043,.174,.013)
 doorKit.box(paint,-.086,1.04,.06,.224,.117,.16,.04)
 doorKit.box(silver,-.107,1.04,.137,.143,.078,.019)
 doorKit.box(dark,.065,1.248,1.04,.053,.641,.041)
 hinge.add(doorKit.body())
 // Painted pressed shoulders follow the wheel arches; the waist tapers towards both ends.
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const arch=new T.TorusGeometry(.421,.071,8,24,PI)
   arch.scale(1,1.04,1)
   add(paint,arch,side*.831,.314,1.325*end,0,PI/2)
  }
  b(dark,side*.895,.89,.947,.031,.023,1.379)
  b(silver,side*.901,.832,.938,.026,.032,.195,.008)
 }
 for(let j=0;j<4;j++)b(0x465259,0,.558+j*.041,-2.078,.707,.019,.038)
 for(const t of [-1,1]){
  b(silver,t*.59,.69,-2.062,.397,.155,.04,.024)
  b(dark,t*.632,.405,2.054,.32,.065,.019,.01)
  b(0xed4b29,t*.628,.41,2.069,.227,.033,.01)
  b(0xf9b869,t*.768,.742,2.052,.082,.051,.042)
 }
 if(wagon){
  b(dark,0,1.747,.23,1.238,.188,1.386,.086)
  b(0x354856,0,1.824,.226,1.194,.101,1.127,.047)
 }
 if(coupe){
  b(paint,0,1.01,1.63,1.766,.178,.79,.076)
  for(const x of [-.52,.52])b(dark,x,1.145,1.845,.06,.13,.072)
  b(dark,0,1.212,1.858,1.74,.05,.217,.021)
 }
 b(paint,0,.879,-1.49,1.69,.226,1.07,.096,-.065)
 b(paint,0,.924,1.557,1.76,.249,.79,.108)
 b(dark,0,.927,1.018,1.785,.062,1.628,.026)
 b(roof,0,1.629,.29,1.647,.119,2.526,.074)
 b(dark,0,1.556,.29,1.655,.064,2.55,.032)
 b(dark,0,.626,-2.029,1.568,.268,.088,.039)
 b(dark,0,.411,2.024,1.59,.136,.071,.045)
 b(silver,0,.398,-2.068,1.474,.042,.075,.018)
 b(0xaa221b,0,.813,2.024,1.498,.079,.045,.011)
 b(0xffcd83,0,.824,-2.023,1.44,.032,.023)
 b(roof,0,1.55,1.529,1.673,.084,.268,.041)
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   add(dark,new T.TorusGeometry(.323,.041,5,22,PI),s*.899,.305,t*1.33,0,PI/2)
   if(t===-1&&s>0)b(silver,s*.906,.819,-.01,.04,.045,.187,.014)
   const x=s*.375,z=t*.53+.24
   b(dark,x,1.067,z+.25,.5,.79,.144,.064,.14)
   b(0xb66c39,x,1.399,z+.325,.28,.189,.126,.058)
   b(dark,x,.728,z,.553,.167,.65,.069)
  }
  b(dark,s*.817,1.26,-1.107,.072,.769,.077,.018,.61)
  b(dark,s*.823,1.27,.152,.087,.644,.101,.019)
  b(roof,s*.82,1.259,1.591,.108,.78,.211,.034,-.52)
  b(dark,s*.888,.43,.018,.092,.082,1.97,.021)
  if(s>0)b(paint,s*.96,1.046,-.889,.23,.133,.167,.044)
  b(0xfafff9,s*.557,.658,-2.073,.36,.097,.042,.018)
  b(0x91221c,s*.615,.762,2.021,.298,.164,.071,.031)
  if(!coupe)b(dark,s*.63,1.712,.34,.048,.064,1.958,.017)
 }
 add(dark,new T.TorusGeometry(.158,.017,6,18),-.37,1.077,-.794,-.68)
 const model=body();shell.add(model)
 const glass=new T.MeshPhongMaterial({color:0x4a8299,transparent:true,opacity:.36,side:T.DoubleSide,specular:0xbbdef8,shininess:100})
 for(const [x,z,w,h,rx,ry] of [[0,-1.116,1.592,.733,.61,0],[0,1.586,1.589,.697,-.52,0],[.811,.23,2.213,.59,0,PI/2],[-.811,.764,1.16,.59,0,PI/2]]){
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),glass);panel.position.set(x,1.244,z);panel.rotation.set(rx,ry,0);shell.add(panel)
 }
 const pane=new T.Mesh(new T.PlaneGeometry(1.037,.593),glass)
 pane.rotation.y=PI/2;pane.position.set(.063,1.245,.516);hinge.add(pane)
 const plate=canvas(256,64,c=>{c.fillStyle='#155952';c.fillRect(0,0,256,64);c.fillStyle='#fff5d9';c.font='bold 40px sans-serif';c.textAlign='center';c.fillText(['南岸 · 0721','南岸 · 0426','南岸 · 0901'][style],128,46)})
 const label=new T.Mesh(new T.PlaneGeometry(.63,.149),new T.MeshBasicMaterial({map:plate}))
 label.position.set(0,.61,2.044);shell.add(label)
 const light=new T.Mesh(new T.BoxGeometry(1.49,.059,.04),new T.MeshBasicMaterial({color:0xff3028}))
 light.position.set(0,.817,2.042);shell.add(light)
 const spin=[],tire=wheels()
 for(const s of [-1,1])for(const t of [-1,1]){
  const wh=tire.clone();wh.position.set(s*.836,.318,t*1.33);spin.push(wh);car.add(wh)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(3.39,6.26),new T.MeshBasicMaterial({map:v.table.shade.mat.map,transparent:true,depthWrite:false}))
 shade.rotation.x=-PI/2;shade.position.y=.078;car.add(shade,shell);root.add(car)
 let previous=0
 shell.scale.y=coupe?.942:wagon?1.049:1
 return (c,dt,t)=>{
  car.visible=Math.hypot(c.x-v.engine.camera.position.x,c.z-v.engine.camera.position.z)<113
  if(!car.visible){previous=c.speed;return}
  hinge.rotation.y=t?.car===c?-1.13*Math.sin(PI*t.u):0
  car.position.set(c.x,.033,c.z);car.rotation.y=-c.yaw
  light.visible=c.stop
  shell.rotation.z=mix(shell.rotation.z,.0037*c.speed*c.steer,ease(6,dt))
  shell.rotation.x=mix(shell.rotation.x,Math.max(-.054,Math.min(.046,(c.speed-previous)*.024)),ease(8,dt));previous=c.speed
  shell.position.y=.006*sin(c.travel*.67)*cos(c.travel*.24)
  for(const wh of spin)wh.rotation.set(-c.travel,wh.position.z<0?-c.steer*.39:0,0,'YXZ')
 }
}
