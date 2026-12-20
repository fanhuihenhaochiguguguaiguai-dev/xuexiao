import {PI,cos,sin,abs,max} from './space'
import {canvas} from './render'
import {edgeOf,middle,outline,gates} from './survey'
// Shop adjacency within each group from the photographic index. The full order across gaps is approximate.
// Top and lower fascia, two colours, evidence number. Empty fields represent unconfirmed units.
const shops=[
 ['0090 汉堡工厂','大拇指多多','bf2e16','799b46','01'],
 ['惠多多超市','超市入口','208569','ecb41f','03/12'],
 ['','学子校园超市','c8c6bb','18735e','09'],
 ['益禾堂','','3e9c81','66665a','04'],
 ['卷心肉串','卷心肉串','9e3840','942025','04'],
 ['丽康大药房','','2568ab','32639c','05'],
 ['加斌热干面','加斌热干面','cf2317','cc291a','18'],
 ['铁板炒饭系列','鸡蛋灌饼','e64c29','d33622','02/18'],
 ['汉堡','常来义展','303136','f2eadb','19'],
 ['','山西刀削面','eab333','b13125','19'],
 ['迷你串串','迷你串串','b3834c','bf844a','24'],
 ['螺螺的粉','','ca3824','29282a','24'],
 ['幸运咖','幸运咖','c41e19','bf1a13','06'],
 ['水果干果','水果鲜果屋','eeb620','67a393','06/28'],
 ['瑞幸咖啡','','304895','34498c','28'],
 ['螺蛳粉','螺蛳粉','eebc20','f6bb0c','07'],
 ['精修手机之家','手机维修','ce262a','eee9e2','07'],
 ['妙妙零食屋','','df4942','e67134','10'],
 ['2 元面包','萌气包   2元面包','f29a15','e3941c','11'],
 ['酸奶吧','酸奶吧','b04e94','c24e79','11'],
 ['课间补给仓','','e3ad2c','e0e2db','15'],
 ['六六鲜肉馄饨','','408466','428955','15'],
 ['校园一卡通','校园网办理处','b9262c','b92f30','16'],
 ['','奶茶   炸串   汉堡','2998cc','9b5031','20'],
 ['挑饭','中式自选快餐','c13923','b83729','22'],
 ['','小新鲜品','efede2','e4dec7','23'],
 ['','早安匠心','d9944c','f3efe3','25'],
 ['临榆炸鸡腿','','d33225','c82118','26'],
 ['美事堡','','2b4b92','26477e','27'],
 ['','三江包包','e8b322','ecd339','27'],
 ['抹茶凉皮','盖浇饭   重庆小面','368459','b2191b','29']
]
function labels(v){
 if(!v.table)return
 const map=canvas(2048,1024,c=>{
  for(let i=0;i<shops.length;i++)for(let row=0;row<2;row++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*128+row*64)
   const name=shops[i][row],col=shops[i][2+row]
   c.fillStyle='#'+col;c.fillRect(0,0,512,64)
   if(name){
    const light=['eee9e2','e4dec7','f3efe3','f6bb0c','ecb41f','ecd339'].includes(col)
    c.fillStyle=light?'#a11d16':'#fff7e3'
    c.textAlign='center';c.textBaseline='middle';c.font='900 '+(row?42:48)+'px sans-serif'
    c.shadowOffsetY=2;c.shadowColor='#20151194';c.shadowBlur=2
    c.fillText(name,258,32,458)
    c.fillRect(11,9,4,46);c.fillRect(497,9,4,46)
   }
   c.restore()
  }
 })
 v.material('shops',map)
 const ads=canvas(512,256,c=>{
  c.fillStyle='#194d63';c.fillRect(0,0,512,256)
  for(let j=0;j<2;j++){
   c.fillStyle=j?'#2f7a60':'#e99327';c.fillRect(j*256,0,256,256)
   for(let k=0;k<4;k++){
    c.fillStyle=['#ffd782','#f59532','#c95e21','#fcbe5c'][k]
    c.beginPath();c.arc(66+32*k+256*j,125+27*Math.cos(k*2),57-k*6,0,Math.PI*2);c.fill()
   }
   c.fillStyle='#ffffe3';c.font='bold 41px sans-serif';c.fillText(j?'超市入口':'新鲜到店',44+j*256,238)
  }
 })
 v.material('posters',ads)
 v.material('balustrade')
 Object.assign(v.table.balustrade.mat,{transparent:true,opacity:.39,depthWrite:false})
}
export function shopsOnArc(v){
 const w=v.world,p=outline[30],b=v.box.bind(v)
 const pairs=[[30,0],[29,1],[28,2],[27,3],[26,4],[25,5],[24,6],[23,7],[21,9],[20,10],[19,11],[18,12],[17,13],[16,14],[16,15]]
 const nodes=pairs.map(([a,c])=>middle(p[a],p[c]))
 labels(v)
 // The kerb, storefront approach, row of tree wells and road share the same line of bends.
 const lane=[ [76,-113],...nodes.map(([x,z])=>[x-16.7,z]),[76,222] ]
 for(let i=1;i<lane.length;i++){
  const [x,z]=lane[i-1],[X,Z]=lane[i],len=Z-z
  if(len<=0)continue
  const strip=(m,c,offset,width,y)=>v.face(m,c,[X+offset,y,Z],[width,0,0],[x-X,0,-len],width/5,len/6)
  strip('paver',0xf7eee6,-9.22,19.2,.022)
  strip('road',0xb9c2c6,-5.42,10.84,.031)
  for(let k of [-1,1]){
   strip('plain',0xccc4b9,k*5.51-.105,.21,.047)
   strip('plain',0xe5dfc9,k*4.91-.046,.092,.045)
  }
  w.roads.push({x:(x+X)*.5,z:(z+Z)*.5,w:10.8,d:Math.hypot(len,X-x),a:Math.atan2(X-x,len)})
  const total=Math.max(1,Math.round(len/8.6))
  for(let k=0;k<total;k++){
   const t=(k+.48)/total,sz=z+t*len
   if(gates.some(g=>abs(sz-g)<8.9)||sz< -103||sz>199)continue
   for(const side of [1,-1]){
    const sx=x+t*(X-x)+side*6.93
    if(side>0&&sz>=67&&sz<89||w.test(sx,sz,1)||sx<82.6&&sz>97||abs(sx-76)<1.9)continue
    b(0xa5a196,sx,.074,sz,1.87,.148,1.89,0,'grid',1)
    b(0x594c38,sx,.154,sz,1.53,.035,1.61,0,'plain',1)
    v.tree(sx,sz,8.36+1.44*sin(sz),0,0xdcf1af)
   }
  }
 }
 w.galleries=[]
 let id=0,slot=0
 for(let j=0;j<nodes.length-1;j++){
  const {x,z,width:L,a}=edgeOf(nodes[j],nodes[j+1]),n=max(1,Math.round(L/7.16)),W=L/n
  const px=(u,d)=>x+cos(a)*u+sin(a)*d,pz=(u,d)=>z-sin(a)*u+cos(a)*d
  const add=(c,u,y,d,W,H,D,mat='plain',lod=0)=>b(c,px(u,d),y,pz(u,d),W,H,D,a,mat,lod)
  const at=(m,u,y,d,W,H,du,dv,detail=0,U=0,V=0)=>v.wall(m,0xffffff,px(u,d),y,pz(u,d),W,H,a,du,dv,detail,U,V,.96)
  v.ground('paver',0xfff4e5,x,z,L+1.9,18,.013,a)
  const section={x,z,c:cos(a),s:sin(a),half:L/2,pt:(u,d)=>[px(u,d),pz(u,d)]}
  w.galleries.push(section)
  if(j===7){
   // Stair position is a circulation allowance. The photos confirm the gallery but not the riser count.
   w.galleryStair=section
   for(let i=0;i<24;i++){
    const u=-5.75+i*.5,h=.2*(i+1)
    add(0xbdb6a7,u,h/2,8.92,.508,h,2.34)
    add(0xece7dc,u-.224,h,8.92,.076,.026,2.33,'plain',1)
    w.rect(px(u,8.92),pz(u,8.92),.502,2.34,h,a,'stair').bottom=.01
    for(const d of [7.79,10.05]){
     add(0x696f74,u,h+1.01,d,.52,.076,.079)
     if(i%2===0)add(0x777d7f,u,h+.51,d,.06,1.05,.071)
    }
   }
   add(0xe9e4db,7.5,4.622,8.5,3.04,.356,3.22)
   add(0x9fabae,7.5,5.32,10.063,3,1.04,.069,'balustrade')
   add(0x9fabae,8.98,5.32,8.55,.073,1.04,3.1,'balustrade')
   add(0x595f63,7.5,5.88,10.063,3.14,.081,.089)
   add(0x595f63,8.98,5.88,8.55,.08,.081,3.08)
   w.rect(px(7.5,8.5),pz(7.5,8.5),3,3.2,4.8,a,'stair').bottom=.01
  }
  // Recessed second storey, glazed street gallery, open pergola above.
  add(0xcfcabc,0,4.61,0,L+2.18,.38,14.6)
  w.rect(x,z,L+2.15,14.6,4.82,a,'overhead').bottom=4.39
  add(0x465b61,0,6.44,-2.13,L+1.88,3.3,9.8)
  w.rect(px(0,-2.13),pz(0,-2.13),L+1.9,9.8,8.31,a,'overhead').bottom=4.73
  add(0x6f7f7b,0,8.2,-2.13,L+2.78,.28,10.23)
  at('f3',0,4.78,2.79,L+1.13,3.16,L/36,.25)
  for(let s of [-1,1])add(0xe7e3da,0,8.86,6.94*s,L+3,.34,.36)
  for(let k=0;k<n;k++){
   const u=(k+.5)*W-L*.5,Z=pz(u,0),X=px(u,0)
   const opening=gates.some(g=>abs(Z-g)<W*.55+6.25)
   add(0xf4efe3,u-W/2,8.84,0,.25,.26,14.3)
   add(0xb66846,u-W/2,6.64,3.31,.67,3.7,.82,'brick')
   const landing=j===7&&k===3
   const edges=landing?[[u-W/2,6],[9,u+W/2]]:[[u-W/2,u+W/2]]
   for(const [lo,hi] of edges){
    const span=hi-lo,m=(lo+hi)*.5,count=Math.ceil(span/1.58)
    add(0x97bdc2,m,5.33,7.01,span,1.12,.078,'balustrade',1)
    add(0x717b7a,m,5.94,7.01,span+.036,.105,.11)
    for(let q=0;q<=count;q++)add(0xb3b6ad,lo+q*span/count,5.38,7.04,.058,1.14,.11,'plain',1)
   }
   for(const t of [-1,0,1])add(0x31393e,u+t*1.074,6.12,2.867,.069,2.62,.151,'plain',1)
   add(0x31393e,u,7.43,2.872,W,.079,.162,'plain',1)
   for(const t of [-1,1])add(0xc6c2b9,u+.129*t,5.964,3,.051,.62,.05,'plain',2)
   if(opening)continue
   const sid=slot++%8!==4&&id<shops.length?id++:-1
   const shutter=sid<0,shop=shops[sid]
   add(0xd2cbbe,u-W/2,2.19,6.17,.47,4.4,.62,'grid')
   w.rect(px(u-W/2,6.17),pz(u-W/2,6.17),.48,.6,4.42,a)
   add(0x374244,u,2.25,-1.47,W+.31,4.5,10.15)
   w.rect(px(u,-1.42),pz(u,-1.42),W+.15,10.27,4.47,a,'building')
   add(0xb5aa9f,u,2.28,3.58,W+.14,4.28,.21,'grid')
   const height=shutter?.54:sid%3===0?.72:.57,levels=height>.6?5:4
   add(0xc5b8a5,u,height/2,4.99,W,height,2.61)
   for(let i=0;i<levels;i++){
    const h=height*(1-i/levels)
    add(0xb8afa4,u,h/2,6.39+i*.32,W+.022,h,.329)
    add(0xe4ddd2,u,h,6.41+i*.32,W+.04,.036,.342,'plain',1)
   }
   w.ramps.push({x:X,z:Z,c:cos(a),s:sin(a),u:W/2,h:height,depth:6.24+levels*.32})
   const width=W-.94
   if(shutter){
    add(0x928f85,u,2.06,3.73,width,3,.16)
    for(let k=0;k<19;k++)add(0x676861,u,.71+.145*k,3.83,width,.021,.05,'plain',2)
    continue
   }
   at('f3',u,height,3.73,width,3.34-height,.129,.25,0,(sid%8)/8)
   for(let offset of [-width*.5,-1.18,0,1.18,width*.5]){
    add(0x242e32,u+offset,1.97,3.75,.095,2.73,.15,'plain',1)
   }
   for(let k of [-1,1]){
    add(0xc3b9ab,u+k*.116,1.61,3.96,.052,.68,.056,'plain',2)
    add(0x272e2b,u,1.86+k*1.16,3.78,width,.102,.128,'plain',1)
   }
   add(0xad2822,u-width*.5-.19,1.83,3.83,.36,.61,.21,'plain',1)
   if([1,2,12,13,14,26,25].includes(sid))for(const k of [-1,1])at('posters',u+k*(width/4+.59),1.26,3.85,width/2-1.29,1.29,.5,1,1,k>0?.5:0)
   for(let row=0;row<2;row++){
    const Y=row?3.39:4.12,D=row?3.94:7.27,H=row?.83:1.24
    if(!shop[row]||landing&&!row)continue
    add(parseInt(shop[row+2],16),u,Y+H/2,D,W-.08,H,.24)
    at('shops',u,Y,D+.14,W-.118,H,.249,.059,0,(sid%4)*.25+.0005,1-(Math.floor(sid/4)*2+row+1)/16+.0017)
   }
   for(let m of [-1,1])add(0xeee3c8,u+m*1.85,4.37,5.41,.29,.076,.22,'glow',1)
  }
  v.occlude(x,z,L+5,22,a)
 }
 w.shopCount=id
 // The blue drum at the southern terminal visible in B049 and B271.
 const [x,z]=nodes[nodes.length-1]
 v.pole(0xb36a43,x,0,z,6.87,8.3,6.87,0,28)
 w.rect(x,z,13.74,13.74,12.17,0,'building').radius=6.87
 for(let i=0;i<7;i++){
  const a=i*PI/14,t=(i+1)*PI/14
  v.pole(0x257b9f,x,8.3+3.87*sin(a),z,7.08*cos(a),3.87*(sin(t)-sin(a)),7.08*cos(t),0,28)
 }
 for(let i=0;i<20;i++){
  const a=i*PI/10
  v.wall('f3',0xffffff,x+sin(a)*6.89,4.91,z+cos(a)*6.89,1.63,2.17,a,.066,.25)
 }
}
