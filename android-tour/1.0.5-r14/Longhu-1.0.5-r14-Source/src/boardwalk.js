import {roofs,roofPlan} from './roof'
import * as T from 'three'
import {canvas} from './render'
import {games} from './games'
import {shops} from './weekend'
import {PI,random} from './space'
const cream=0xf2e8ce,wall=0xcebc9d,ink=0x27353a,wood=0xad6439,leaf=0x39745b
const palette=[0xe09644,0x788b85,0xbb492a,0xf8eac6,0x26526a]
function lines(g,i){
 return canvas(768,1024,(c,w,h)=>{
  const a=g.w+1,b=g.l+1
  c.scale(w/(a*2),h/(b*2));c.translate(a,b)
  c.fillStyle=['#457b88','#368266','#1b837b','#437c8d'][i];c.fillRect(-a,-b,2*a,2*b)
  c.fillStyle=i===1?'#479369':i===2?'#279677':'#4a93a3'
  c.fillRect(-g.w,-g.l,g.w*2,g.l*2)
  c.lineWidth=.092;c.strokeStyle='#fff5d7'
  const rect=(x,z,w,d)=>c.strokeRect(x,z,w,d)
  const circle=(z,r)=>{c.beginPath();c.arc(0,z,r,0,2*PI);c.stroke()}
  const line=(x,z,u,v)=>{c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()}
  const X=g.w,Z=g.l
  rect(-X,-Z,2*X,2*Z);line(-X,0,X,0)
  if(i<2)circle(0,i?3:1.8)
  for(const s of [-1,1]){
   if(!i){
    c.fillStyle='#c17a52';c.fillRect(-2.45,Z*s,4.9,-5.8*s)
    rect(-2.45,Z*s,4.9,-5.8*s);circle((Z-5.8)*s,1.8)
    c.beginPath();c.arc(0,(Z-1.25)*s,6.75,s>0?PI:0,s>0?2*PI:PI);c.stroke()
   }else if(i===1){
    rect(-6.4,Z*s,12.8,-5*s);rect(-3,Z*s,6,-1.74*s);circle((Z-4)*s,.14)
   }else{
    const t=i===2?1.98:6.4
    line(-X,s*t,X,s*t);line(0,i===2?s*t:0,0,(i===2?Z:t)*s)
    line(s*(X-(i===2?.45:1.37)),-Z,s*(X-(i===2?.45:1.37)),Z)
    if(i===2)line(-X,s*(Z-.76),X,s*(Z-.76))
   }
  }
 })
}
export function boardwalk(v){
 const root=new T.Group(),rng=random(62012)
 v.scene.add(root)
 const orb=new T.SphereGeometry(.5,14,10),cup=new T.CylinderGeometry(.5,.428,1,14)
 const stage=(x,z)=>{
  const group=new T.Group(),boxes=[],glass=[],round=[],pots=[]
  group.position.set(x,0,z);root.add(group)
  const put=(c,...p)=>boxes.push([c,...p])
  const txt=(str,x,y,z,w,h,c,flip=true)=>{
   const map=canvas(512,96,(ctx,W,H)=>{
    ctx.fillStyle='#'+c.toString(16).padStart(6,'0');ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#fff3ce';ctx.textAlign='center';ctx.font='bold 64px sans-serif';ctx.fillText(str,256,70,490)
   })
   const t=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
   t.position.set(x,y,z);t.rotation.y=flip?PI:0;group.add(t)
  }
  const plane=(texture,x,z,w,d,y,color=0xffffff,tile=0)=>{
   const map=tile?texture.clone():texture
   if(tile){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/tile,d/tile);map.needsUpdate=true}
   const t=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map,color}))
   t.rotation.x=-PI/2;t.position.set(x,y,z);t.receiveShadow=true;group.add(t)
   return t
  }
  function bake(){
   for(const items of [boxes,glass,round,pots]){
    if(!items.length)continue
    const m=new T.InstancedMesh(items===round?orb:items===pots?cup:new T.BoxGeometry(),new T.MeshPhongMaterial(items===glass?
     {transparent:true,opacity:.22,depthWrite:false,shininess:110,specular:0x7cc3df}:{shininess:9,specular:0x171612}),items.length)
    const o=new T.Object3D()
    items.forEach(([c,x,y,z,w,h,d,rz=0,rx=0,ry=0],j)=>{
     o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
     o.updateMatrix();m.setMatrixAt(j,o.matrix);m.setColorAt(j,new T.Color(c))
    })
    m.castShadow=items!==glass;m.receiveShadow=true;group.add(m)
   }
  }
  return {group,put,glass,txt,plane,bake,round,pots}
 }
 const {put:b,plane,bake}=stage(0,0)
 plane(v.tex.paver,0,388,180,114,.013,0xfffbeb,4)
 for(const s of [-1,1]){
  const x=s*19
  plane(v.tex.road,x,385,11,110,.024,0xd1d7df,5)
  for(const q of [-1,1])b(cream,x+5.24*q,.033,385,.1,.01,110)
  for(let z=334;z<440;z+=5)if(Math.abs(z-398)>7)b(0xefbd6d,x,.034,z,.11,.012,2.55)
  for(let j=-5;j<=5;j++)b(cream,x+j*.87,.038,340,.49,.012,3.8)
  for(const z of [340,361,378,396,416,434])for(const X of [10,61]){
   b(wall,s*X,.16,z,2.1,.32,2.1);b(leaf,s*X,.33,z,1.93,.08,1.93)
   const i=rng()>.73?2:0
   v.forest[i].all.push({x:s*X,z,h:7+rng()*2.7,base:.26,type:i,tint:new T.Color(0xfffcc1),a:rng()*PI,day:true})
   if(X!==10)continue
   b(ink,s*X+.91,2.4,z,.105,4.8,.105);b(ink,s*X+.91,4.8,z,1.3,.11,.34)
   b(0xffefae,s*X+.91,4.72,z,1.21,.081,.32)
  }
  for(let i=0;i<8;i++){
   const z=345+i*13,h=9+Math.floor(rng()*5)*3.12
   b(i%3?wall:0xb67250,s*96,h/2,z,13,h,12.65)
   b(ink,s*96,h+.17,z,13.38,.32,12.72)
   b(i%2?cream:ink,s*96,h+1.29,z-2,4,2.21,4.8)
   for(let k=0;k<h/3-1;k++){
    if(i%3!==1){
     b(cream,s*88.74,k*3+.98,z,1.62,.178,10)
     b(ink,s*88.04,k*3+1.96,z,.074,.061,10)
     for(let j=-5;j<=5;j++)b(ink,s*88.04,k*3+1.45,z+j,.046,1,.052)
    }
    b(0x415a69,s*89.45,k*3+2,z,.17,1.72,11.91)
    for(let j=-5;j<=5;j+=2)b(cream,s*89.29,k*3+2,z+j,.38,2.21,.27)
   }
  }
 }
 for(const z of [398,436]){
  plane(v.tex.road,0,z,144,7,.04,0xd4dbe0,5)
  for(let x=-70;x<=70;x+=6)b(0xf0d69b,x,.052,z,3,.014,.105)
 }
 for(let j=-6;j<=6;j++){
  const h=4.2+Math.floor(4*rng())*3.05
  b(j%3?0xad785a:0xa8ab9f,j*15,h/2,456,14.9,h,14)
  b(cream,j*15,h,456,15,.29,14.7)
  for(let y=2;y<h;y+=3.05){
   b(ink,j*15,y,448.86,12,1.91,.19)
   for(let k=-3;k<=3;k++)b(cream,j*15+k*1.97,y,448.67,.15,2.05,.41)
  }
 }
 for(let i=-2;i<=2;i++)b(leaf,i*13,.6,443,12.9,1.2,1.2)
 bake()
 for(const [i,a] of shops.entries()){
  const {put:b,glass,txt,plane,bake,round,pots}=stage(a.x,a.z),accent=a.color
  if(roofs.includes(a.x))roofPlan(a.x,null,{put:(c,x,y,z,...args)=>b(c,x,y,z-a.z,...args),txt:(t,x,y,z,...args)=>txt(t,x,y,z-a.z,...args)})
  plane(v.tex.walk,0,0,15,12,.055,0xfff3d8,2.2)
  b(cream,0,2,6,15,4,.2);b(accent,0,1.9,5.87,9,3.22,.09)
  b(0xe6d8c1,0,3.96,0,15.3,.22,12.21)
  b(i%2?0xb7734d:0xd6c7ab,0,7.37,0,15,6.7,12)
  b(cream,0,10.74,0,15.36,.33,12.38)
  // Shared high street construction, distinct silhouettes and window rhythms.
  if(i===0){
   for(let step=0;step<4;step++)b(accent,0,10.94+step*.26,-5.86,12-step*2.39,.285,.41)
  }else if(i===1){
   for(const side of [-1,1])b(leaf,3.91*side,11.66,0,8.39,.25,12.64,-side*.225)
  }else if(i===2){
   b(ink,0,11,-5.56,15.74,.42,2.8)
   for(let j=0;j<5;j++)b(accent,6.75-j*.5,7.55,-6.52,.24,6.62,.36,.12)
  }else{
   for(const x of [-6,6])b(wood,x,11.33,-5.61,2.62,1.17,2)
   for(let j=-4;j<=4;j++)b(ink,j*1.18,11.13,-6,.064,1.38,.08)
   b(ink,0,11.8,-6,9.65,.084,.1)
  }
  const boards=['毕业照   证件照','青柠茶   桂花乌龙','穿线   租拍','本周新书   诗集']
  for(const side of [-1,1]){
   const x=side*5.98
   b(ink,x,1.53,-6.14,1.84,1.27,.132)
   b(accent,x,1.53,-6.23,1.73,1.13,.09)
   txt(boards[i].split('   ')[side>0?0:1],x,1.51,-6.287,1.59,.469,accent)
   for(const dx of [-.52,.52])b(0xadaba8,side*1.2,.98+dx*.45,-6.11,.04,.43,.055)
   b(ink,side*1.14,1.63,-6.09,.15,3.31,.21)
   b(cream,side*7.23,7.43,-6.04,.456,6.37,.46)
   for(const k of [4.56,7.65]){
    if(i===1||i===3){
     b(wall,x*.745,k,-6.51,4.88,.127,1.16)
     b(ink,x*.745,k+.92,-7.03,4.86,.072,.083)
     for(let j=-7;j<=7;j++)b(ink,x*.745+j*.335,k+.47,-7.03,.028,.91,.035)
     for(let j=-2;j<=2;j++){
      const px=x*.745+j*.54
      pots.push([wood,px,k+.273,-6.64,.47,.43,.43])
      round.push([j%2?leaf:0x658044,px,k+.59,-6.64,.64,.4+rng()*.27,.59])
     }
    }
   }
  }
  for(const X of [-4.79,4.79]){
   b(wood,X,.16,5.03,2.74,.32,.76)
   for(let j=0;j<9;j++)round.push([j%2?leaf:0x537751,X+rng()*2.5-1.25,.62,5,.16,.46+rng()*.57,.25,rng()-.5])
  }
  for(let k=-2;k<=2;k++){
   const X=k*.73
   b(ink,X,3.35,2.83,.022,1.1,.022)
   pots.push([0xffd58a,X,2.768,2.83,.32,.216,.32])
   round.push([0xfff0c4,X,2.646,2.83,.137,.16,.137])
  }
  b(ink,0,.069,-5.23,2.17,.014,1.32)
  b(0x505350,0,.077,-5.23,2.08,.012,1.21)
  for(const s of [-1,1]){
   b(cream,s*7.5,2,0,.24,4,12)
   b(ink,s*4.34,.23,-6,6.31,.46,.18)
   glass.push([0x53aace,s*4.34,1.83,-6,6.22,2.84,.06])
   for(let j=0;j<4;j++)b(ink,s*(1.18+j*2.068),1.75,-6,.09,3.5,.17)
   b(ink,s*4.34,2.82,-6,6.31,.08,.17)
   b(wood,s*6.72,1.19,0,1.06,2.38,8)
   for(let k=0;k<4;k++){
    b(cream,s*6.72,k*.49+.43,0,1.24,.086,8)
    for(let j=0;j<17;j++)b(palette[Math.floor(rng()*5)],s*6.21,.634+k*.49,j*.455-3.65,.27,i===3?.37:.22+rng()*.14,i===3?.31:.38)
   }
   b(ink,s*3.79,.45,-1.1,.21,.9,.81);b(wood,s*3.79,.91,-1.1,2.2,.102,1.62)
   for(let j=-1;j<=1;j++){
    const xx=s*3.79+.67*j
    if(i===0){
     b(ink,xx,1.282,-1.07,.549,.583,.05,0,.129)
     b(cream,xx,1.294,-1.102,.512,.544,.022,0,.129)
     b(j?0x538ba2:0xbd7f49,xx,1.32,-1.135,.467,.412,.014,0,.129)
     round.push([0xffce70,xx+.07,1.42,-1.14,.14,.14,.024])
     for(let r=0;r<4;r++)b(0x44535f,xx-.173+r*.12,1.197,-1.173,.113,r%2?.136:.204,.046)
    }else if(i===1){
     for(const z of [-.867,-1.36]){
      pots.push([j?0xd69945:0x99ac4e,xx,1.129,z,.207,.313,.207],[cream,xx,1.296,z,.225,.035,.225],[leaf,xx,1.413,z,.024,.24,.024,.113])
     }
    }else if(i===2){
     round.push([j?0xbd5420:cream,xx,1.183,-1.1,.432,.432,.432])
     b(ink,xx,1.184,-1.1,.439,.021,.371)
     pots.push([ink,xx,.991,-1.1,.38,.066,.38])
    }else for(let k=0;k<4+j;k++){
     b(palette[(j+k+1)%5],xx,1.009+k*.087,-1,.411,.086,.581,0,0,.2*Math.sin(k))
     b(cream,xx,1.009+k*.087,-1,.409,.06,.59,0,0,.2*Math.sin(k))
    }
   }
  }
  for(let j=-3;j<=3;j++){
   for(const k of [5.58,8.69]){
    b(ink,j*1.99,k,-6.08,1.76,2.26,.19)
    b(0x3c5c71,j*1.99,k,-6.19,1.63,2.11,.05)
    b(cream,j*1.99,k,-6.23,.062,2.14,.081)
    b(cream,j*1.99,k-.2,-6.23,1.69,.065,.081)
    b(cream,j*1.99,k-1.14,-6.27,1.91,.105,.46)
   }
   for(const z of [-3,1.71]){
    b(ink,j*1.85,3.59,z,.031,.63,.031)
    b(0xffebad,j*1.85,3.21,z,.51,.18,.51)
   }
  }
  b(accent,0,3.76,-6.37,15.21,1.12,.47)
  txt([...a.name].join(' '),0,3.76,-6.63,5.82,1.04,accent)
  for(let j=-10;j<=10;j++)if(Math.abs(j)>1){
   const color=i===2?ink:i===3?wood:j%2?accent:cream
   b(color,.71*j,3.02,-6.88,.713,.075,1.79,0,-.28)
   b(color,.71*j,2.67,-7.72,.713,.23,.078)
  }
  b(wood,0,.51,2.83,6,1.02,1);b(cream,0,1.05,2.83,6.18,.094,1.09)
  for(let j=-23;j<=23;j++)b(j%2?0xd3975d:wood,j*.121,.54,2.318,.092,.93,.053)
  b(ink,1.91,1.38,2.84,.83,.48,.1);b(ink,1.91,1.23,2.86,.077,.34,.069)
  txt(['照片冲印   ·   海报','鲜果   ·   冷萃','球拍   ·   队服','诗歌   ·   随笔'][i],0,2.67,5.76,4.7,.94,accent)
  bake()
 }
 for(const [i,g] of games.entries()){
  const {put:b,txt,group,plane,bake}=stage(g.x,g.z)
  const X=g.w+1.14,Z=g.l+1.12
  plane(lines(g,i),0,0,2*g.w+2,2*g.l+2,.061)
  for(const s of [-1,1]){
   for(let j=0;j<=12;j++)b(ink,X*(j/6-1),1.47,s*Z,.058,2.94,.058)
   for(let j=-9;j<=9;j++)if(j)b(ink,s*X,1.47,j*Z/9,.067,2.94,.067)
   for(let k=0;k<=13;k++){
    const y=.23+k*.205
    b(leaf,0,y,s*Z,2*X,.022,.022)
    for(const f of [-1,1])b(leaf,X*s,y,f*(Z/2+.54),.027,.027,Z-1.08)
   }
   if(!i){
    const z=s*(g.l-1.25)
    b(ink,0,1.76,s*(g.l+.32),.171,3.51,.171);b(ink,0,3.51,z+1.05*s,.146,.126,1.26)
    b(cream,0,3.45,z+.48*s,1.84,1.14,.085)
    const rim=new T.Mesh(new T.TorusGeometry(.335,.035,6,24),new T.MeshBasicMaterial({color:0xe2440f}))
    rim.position.set(0,3.05,z);rim.rotation.x=PI/2;group.add(rim)
    for(let j=0;j<12;j++)b(cream,.25*Math.cos(PI*j/6),2.86,z+.25*Math.sin(PI*j/6),.013,.38,.013)
   }else if(i===1){
    for(const t of [-1,1])b(cream,t*3,1.18,g.l*s,.13,2.36,.13)
    b(cream,0,2.33,g.l*s,6.19,.13,.13)
    for(let j=-12;j<=12;j++)b(cream,j*.25,1.16,(g.l+.53)*s,.021,2.47,.021,0,-s*.4)
    for(let j=1;j<10;j++)b(cream,0,j*.23,(g.l+1-j*.1)*s,6,.022,.022)
   }else b(ink,(g.w+.12)*s,g.net*.5,0,.085,g.net,.085)
  }
  if(g.net){
   b(cream,0,g.net,0,g.w*2,.061,.05)
   for(let j=0;j<8;j++)b(ink,0,g.net-.084*j,0,g.w*2,.017,.018)
   for(let j=-32;j<=32;j++)b(ink,g.w*j/32,g.net-.31,0,.012,.63,.012)
  }
  txt(g.name+'场',0,2.65,-Z-.08,4,.83,0x1c4e52)
  bake()
 }
 return root
}
