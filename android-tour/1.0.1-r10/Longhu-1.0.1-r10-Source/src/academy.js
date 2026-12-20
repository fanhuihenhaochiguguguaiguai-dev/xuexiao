import {studio,studios} from './training'
import {frame,prototype,numberPlate,roomCode} from './campusKit'
import {sin,cos,PI,abs,clamp} from './space'
const white=0xf8f7f2,black=0x262d34,blue=0x377eba,metal=0xc5cbcb,oak=0xdbb77b,H=3.73,Z=1.54,R=10.46,K=(R-Z)/7.88
const names=['智慧教室','计算机房','阶梯教室','自习室','普通教室','实训机房','分组实训室','计算机实训室']
const lectern=0xc8a06a
const seats=(k)=>k===2?[1.07,1.66,2.25,2.84,4.06,4.65,5.24,6.43,7.02]:
 (k===1||k===5)?[1.02,1.89,3.37,4.24,5.85,6.72]:[1.05,1.71,3.45,4.11,5.99,6.65]
const rows=k=>Array.from({length:k===2?9:(k===1||k===5)?6:8},(_,j)=>-3.86+j*(k===2?.996:(k===1||k===5)?1.428:1.079))
export const style=(no,n,id)=>no>=3&&id===2&&(n===1||n===2)?n+5:no===5&&n===5&&id===1?0:id===8?3:id===4&&n%2===0?1:id===5?2:id===6&&no%2?1:id===6?5:no<5&&(id===3||id===2)?4:0
function lesson(k,q){
 if(studios[k])return studio(k,q)
 const {box:b,pole:p,wall}=frame(q,0,0),lab=(k===1||k===5),lecture=k===2
 b(white,0,3.527,3.94,14.49,.084,7.88,lecture?'baffle':'alloy13')
 for(let j=-3;j<=3;j++){
  b(black,j*2,3.475,3.94,.054,.065,7.75)
  if(!lecture)for(const z of [1.64,4.2,6.42])b(0xffffff,j*2,3.429,z,.053,.03,1.136,'glow')
 }
 for(let j=0;j<4;j++){
  b(0x535960,0,3.462,.864+2.041*j,14.42,.063,.048)
  if(!lecture)for(let i=-2;i<=2;i++)b(0xfffdf1,i*2.01,3.427,.864+2.041*j,1.055,.028,.048,'glow')
 }
 b(0xeae7dc,0,-.068,3.94,14.5,.136,7.88,lab?'tiles13':'alloy13')
 // G060…G101. Chalk panel between two screens, teacher desk by the windows.
 for(const s of [-1,1]){
  b(k===4?0xeeeae0:k===5?0xc4c9c6:s===-1||lab?blue:0xe8e6df,7.198*s,1.765,3.95,.099,3.53,7.9)
  b(black,s*7.13,.079,3.95,.05,.15,7.9)
 }
 b(black,-7.075,1.727,4.169,.125,1.704,5.657)
 for(let i=-1;i<=1;i++){
  b(k===4?0x244c41:i===0?0x252e36:k===0?0x88c7dd:0x202c36,-6.995,1.74,4.169+i*1.845,.058,1.542,1.812)
  if(k===0&&i)b(0xe0f5fd,-6.956,1.764,4.169+i*1.845,.013,.055,.389)
 }
 b(metal,-6.976,.899,4.169,.126,.046,5.632)
 b(black,-7.033,2.914,4.169,.094,.31,1.119)
 for(let j=-2;j<=2;j++)b(0xf75643,-6.98,2.91,4.169+j*.136,.03,.076,j?.057:.025,'glow')
 b(lectern,-5.627,.539,6.487,.722,1.046,1.223,'oak13')
 b(black,-5.627,1.065,6.487,.784,.079,1.305)
 b(0x4c5457,-5.63,1.122,6.487,.574,.055,.866)
 p(black,-5.824,1.142,6.997,.016,.351)
 b(black,-5.783,1.492,6.997,.124,.042,.045)
 if(lab){
  b(white,7.124,1.894,4.1,.08,1.896,5.23)
  for(let row=0;row<3;row++)for(let j=-3;j<=3;j++){
   const z=4.1+j*.611
   b(0x826139,7.056,1.36+row*.525,z,.05,.409,.545)
   b(abs(j)<2?0xe8c777:0xece8de,7.021,1.36+row*.525,z,.039,.362,.486)
  }
 }else {
  b(black,7.117,1.886,4.19,.082,1.524,4.924)
  b(white,7.05,1.886,4.19,.069,1.432,4.825)
  b(0x315878,7.065,1.908,.911,.082,1.286,.884)
  b(0xeeeadb,7.008,1.91,.911,.054,1.18,.78)
  b(0x985a46,6.974,2.222,.911,.033,.092,.624)
 }
 // Black aluminium window grid, side guard and pleated curtains.
 for(let i=0;i<4;i++){
  const x=-5.43+3.62*i
  for(let j=-1;j<=1;j++)b(black,x+1.57*j,1.786,7.732,.063,3.49,.077)
  for(let y of [.41,1.752,3.212])b(black,x,y,7.732,3.204,.07,.077)
  for(let j=0;j<7;j++)b(k===5?(j%2?0xc37935:0xdd9743):j%2?0x163d59:0x295773,x-1.752+j*.072,1.751,7.447+(j%2)*.095,.087,3.444,.117)
  b(0xe3e3e1,x,3.316,7.735,3.64,.432,.197)
 }
 b(white,0,.143,7.712,14.47,.284,.227)
 for(let y of [.48,1.062])b(metal,0,y,7.435,14.392,.041,.046)
 for(let i=-4;i<=4;i++)b(metal,i*1.748,.74,7.435,.04,.89,.046)
 if(k===3){
  b(0xe2ddd2,1.78,1.772,5.012,.684,3.542,.604)
  for(let k=0;k<4;k++)b(0xffdda1,-4.66+k*2.992,.004,6.047,1.354,.004,3.328,'plain',1,.263)
 }
 for(let x of rows(k)){
  for(const z of seats(k)){
   q.ground('shade',0xffffff,x-.088,z,1.51,lab?1.224:.976,.013)
   const chroma=k===5?0x6aafa8:k===3&&z>3?0xffdda0:oak
   const o=lecture?.54:lab?.821:.648
   if(lecture){
    b(metal,x,.397,z,.095,.78,.505)
    b(0x635441,x,.467,z,.48,.06,o)
    b(metal,x+.248,.676,z,.071,.666,o)
    b(chroma,x+.249,.773,z,.112,.419,o-.043,'oak13')
    b(chroma,x-.31,.76,z,.391,.046,o+.045,'oak13')
    b(0x565352,x-.241,.537,z,.066,.381,.052)
    b(0x868785,x,.048,z,.466,.062,.119)
   }else{
    b(0x403f38,x,.723,z,.484,.074,o)
    b(chroma,x,.769,z,.492,.043,o-.009,'oak13')
    b(lab?white:0x4c4941,x-.076,.61,z,.311,.187,o-.047)
    if(lab){
     b(0xe5e6dd,x-.142,.306,z,.461,.572,.112)
     b(0xf5f6f4,x-.092,.056,z,.732,.082,.424)
     p(white,x-.109,.791,z,.034,.343)
     b(0x141d24,x-.153,1.105,z,.075,.371,.67)
     b(0x132432,x-.109,1.102,z,.029,.326,.622)
     b(0x888f94,x-.194,1.066,z,.04,.103,.115)
     b(0x83898f,x-.21,1.196,z-.255,.04,.061,.049)
     b(black,x+.134,.805,z,.139,.019,.37)
    }else for(let s of [-1,1]){
     b(0xbac1c1,x,.306,z+s*.267,.049,.55,.038)
     b(0xa8b0b2,x,.044,z+s*.267,.47,.036,.055)
     b(black,x-.214,.033,z+s*.267,.064,.057,.071)
    }
    b(k===5?0x315a92:black,x+.357,.455,z,.39,.049,.391)
    b(metal,x+.383,.222,z,.064,.441,.132)
    b(k===5?0x315a92:black,x+.547,.611,z,.047,.318,.38)
    b(0xcd6830,x+.574,.666,z,.018,.097,.335)
    b(0x838789,x+.372,.023,z,.312,.045,.32)
   }
  }
 }
 if(k===0){
  // Five, 01:22–01:37. Two independent ceiling mounts, dark bezel, power indicator.
  for(const z of [2.24,5.815]){
   p(metal,-1.48,3.067,z,.032,.404)
   b(0x1d2226,-1.48,2.706,z,.088,.739,1.263)
   b(0x14222f,-1.43,2.706,z,.013,.681,1.201)
   b(0x95dcc8,-1.428,2.354,z-.531,.018,.011,.044,'glow')
   b(metal,-1.547,2.83,z,.065,.273,.221)
  }
  for(const x of [-4.6,3.17]){
   b(0xb7b7b4,x,3.384,4,.963,.096,.923)
   b(0x364449,x,3.318,4,.85,.044,.823)
   b(white,x,3.291,4,.659,.058,.622)
  }
 }else if(k===4){
  for(const x of [-3.52,2.28])for(const z of [2.18,5.75]){
   p(white,x,2.973,z,.036,.511);p(0xb5b8b1,x,2.882,z,.108,.139)
   for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3
    b(0xe2e3de,x+.33*Math.cos(a),2.927,z-.33*Math.sin(a),.581,.034,.103,'plain',1,a)
   }
  }
  b(0x888c82,-6.921,.938,4.13,.15,.046,5.59)
  b(white,-6.839,.979,4.912,.047,.034,.141)
 }
 if(!lecture)b(white,-1.84,3.39,4,.443,.116,.38)
}
function hallway(q){
 const {box:b}=frame(q,0,0)
 b(0xeee9dd,0,-.06,0,66.04,.12,Z*2,'tiles13')
 b(0xb58461,0,3.477,0,66,.111,Z*2,'baffle')
 for(let i=-10;i<=10;i++){
  b(white,3.16*i,3.403,0,.121,.085,3.04,'glow')
  b(0xc1aa8b,3.16*i-.141,3.43,0,.079,.101,3.028)
 }
 
}
function bay(q){
 const {box:b,wall}=frame(q,0,0)
 for(const [x,w] of [[-6.84,.82],[0,9.96],[6.84,.82]]){
  b(0xf8f5eb,x,1.753,0,w,3.508,.127)
  b(0xa0978a,x,.711,-.073,w,1.422,.041)
  for(const y of [.05,1.41])b(0x473e35,x,y,-.101,w,.062,.041)
 }
 for(let j=-1;j<=1;j++){
  b(0x343b3d,j*3.09,2.804,0,2.017,.509,.159)
  b(0x889ba2,j*3.09,2.802,0,1.887,.393,.185)
  b(0x404346,j*3.09,2.806,0,.052,.431,.205)
 }
 for(const s of [-1,1]){
  const x=5.69*s
  b(0xb88051,x,2.94,0,1.475,1.174,.23,'oak13')
  for(const t of [-1,1])b(0x965b31,x+t*.683,1.19,0,.114,2.389,.23,'oak13')

 }
 b(0x162532,-4.559,1.659,-.133,.46,.705,.063)
 wall('board13',0xffffff,-4.559,1.344,-.176,.413,.621,PI)
}

function central(q,ground=false){
 const {box:b}=frame(q,0,0)
 b(0xe9e4d7,0,-.063,5.42,8,.126,7.86,'tiles13')
 b(white,0,3.542,5.42,8,.128,7.87,'ceiling13')
 for(let s of [-1,1]){
  for(let z of [-5.434,5.434]){
   b(0xe7e5dd,s*3.94,1.775,z,.125,3.55,7.86)
   b(0xab9584,s*3.853,.751,z,.084,1.49,7.86)
   b(0x514239,s*3.788,1.502,z,.077,.062,7.86)
  }
  b(0xeeeae2,s*3.618,1.784,-1.62,.682,3.57,.203)
  b(0xeae9dd,s*2.913,1.751,9.244,2.192,3.52,.239)
  b(0x162a36,s*1.749,1.51,9.237,.085,3.048,.211)
  b(white,s*2.86,3.457,5.434,.136,.07,6.973,'glow')
 }
 b(white,0,3.251,9.236,3.458,.654,.171)
 if(!ground){
  b(white,0,.46,9.267,3.52,.92,.205)
  b(0x44585c,0,1.022,9.15,3.45,.063,.055)
 }
 b(0xf1efed,0,.626,-9.262,8,1.252,.257)
 for(let j=-3;j<=3;j++)b(0x32424b,j,2.322,-9.209,.074,3.698,.104)
 b(0xeae3d9,0,1.639,-9.213,8,.824,.263)
}
export function flight(q){
 const {box:b,pole:p}=frame(q,0,0)
 for(let s of [-1,1])for(let i=0;i<11;i++){
  const z=-1.55-(i+.5)*.32,y=(s<0?i+1:22-i)*H/22
  b(0xbdb6aa,s*1.845,y-.118,z,3.545,.246,.328)
  b(0x8b8980,s*1.845,y+.007,z+.112,3.538,.017,.041)
  p(0x7e8989,s*.097,y,z,.023,.903,6)
  for(let j=0;j<4;j++)b(0x715141,s*.097,y+.893-s*.042*(j-1.5),z-.08*(j-1.5),.078,.073,.088)
 }
 b(0xd2c7b3,0,H/2-.102,-7,7.817,.204,3.927,'tiles13')
}
export function teaching(v,plans){
 const w=v.world
 const corridor=prototype(v,hallway),entrance=prototype(v,q=>central(q,true)),landing=prototype(v,central),stair=prototype(v,flight)
 const front=prototype(v,bay)
 const types=names.map((_,i)=>prototype(v,q=>lesson(i,q)))
 const digits=Array.from({length:10},(_,i)=>prototype(v,q=>q.wall('digits13',0xffffff,0,0,0,.084,.117,0,.098,1,0,i*.1+.001,0,1)))
 w.academy=[]
 for(const [x,z,n,which,i,W,D,a] of plans){
  const no=5-i,face=no===5?-1:1,entryAngle=a+(face<0?PI:0),mask=(1<<n)-1
  const h={x,z,no,face,entryAngle,height:H,depth:R,scale:K,levels:n,rooms:[],level:y=>clamp(Math.round((y-.48)/H),0,n-1)}
  const {pt,local,hit,box:b,wall}=frame(v,x,z,a,0,h,mask)
  Object.assign(h,{pt,local,a,inside(X,Z,m=0){
   const [u,t]=local(X,Z);return abs(u)<33+m&&abs(t)<R+m||abs(u)>=33-m&&abs(u)<49+m&&abs(t)<11.5+m
  },floor(X,Z,Y=0){
    const [u,t]=local(X,Z)
    if(abs(u)>=33)return this.endFloor(u,t,Y)
    if(face*t>=R&&abs(u)<2.58&&Y<1.6)return .48*clamp(1-(face*t-R)/1.408,0,1)
    if(!this.inside(X,Z,.12))return w.apronHeight?.(X,Z)||0
    if(face*t< -1.55&&abs(u)<3.79){
     const r=.5*clamp((-face*t-1.55)/3.52,0,1),y=u*face<0?r:1-r
     return .48+H*(clamp(Math.round((Y-.48)/H-y),0,n-2)+y)
    }
    return .48+H*h.level(Y)
  },zone(X,Z,Y){
   const [u,t]=local(X,Z),L=this.level(Y)
   const room=this.rooms.find(r=>abs(u-r.u)<7.25&&t*r.s>1.54)
   return room?roomCode(no,L,room.id)+' · '+names[style(no,L,room.id)]:no+'号楼 · '+(1+L)+'层'+(t< -Z?'楼梯间':'走廊')
  }})
  w.academy.push(h)
  const B=W-29,top=n*H+.48
  w.building.push({x,z,w:B/2,d:R,a})
  const slab=w.rect(x,z,B,2*R,top+.65,a,'overhead');slab.bottom=top-.113
  for(let s of [-1,1]){
   const angle=s>0?0:PI
   for(const k of [-1,1])hit(s*32.984,k*(R+Z)/2,.169,R-Z,H)
   hit(s*3.963,6,.144,8.93,H)
   hit(s*3.893,-6,.169,8.92,H)
   hit(s*2.883,face*(R-.14),2.304,.29,H)
   for(let side of [-1,1]){
    const u=side*(B/4+1.978),L=B/2-3.952
    wall(which?'f4':'f0',0xfffdfa,u,.129,s*R,L,top-.126,angle,5/8,n/4,0)
    hit(u,s*R,L,.311,H)
    for(let j=0;j<6;j++)b(0xddd3c0,side*(4+j*L/5),top/2,s*(R+.086),.29,top,.337,'grid',0)
   }
   for(let l=1;l<=n;l++)b(0xd7d0c3,0,.48+l*H,s*R,B+.32,.18,.412,'plain',0)
  }
  {
   const {hit,box:b,wall,tag}=frame(v,x,z,entryAngle,0,h,mask)
  wall('f3',0xd1e1eb,0,.39,-R,8.04,top-.42,PI,.24,n/4,0)
  hit(0,-R,7.99,.235,H)
  hit(0,R-.128,3.559,.297,H).mask=mask-1
  hit(0,R-.128,3.559,.297,H,2.922)
  hit(0,-3.283,.167,3.571,H)
  hit(1.923,-1.645,3.756,.201,1.224).mask=1
  hit(-1.923,-1.645,3.756,.201,H).mask=1<<(n-1)
  b(0xc1b9aa,1.923,1.059,-1.645,3.756,1.17,.182)
  b(0xc1b9aa,-1.923,1.059+(n-1)*H,-1.645,3.756,1.17,.182)
  hit(0,0,66,3.072,H-.027,3.496);hit(0,6,7.951,8.84,H-.027,3.53)
  wall('f3',0xffffff,0,4.11,R,8.024,top-4.11,0,.238,(n-1)/4,0)
  for(let s of [-1,1])b(0xb15d37,2.915*s,2.172,R,2.254,4.361,.396,'brick',0)
  b(0x495761,0,3.855,R,3.693,.957,.336,'plain',0)
  for(let j=0;j<3;j++){
   b(0xbeb6aa,0,.08*(3-j),R+.244+j*.457,5.13,.16*(3-j),.52)
   b(0xede5d6,0,.16*(3-j),R+.433+j*.457,5.15,.033,.09)
  }
  b(0xf3eddd,0,4.485,R+.919,9.08,.327,2.864,'grid',0)
  tag((no>3?'砺志楼':no<3?'致能楼':'教学楼')+' '+no,0,3.856,R+.186,3.239,.603,0,'#fff3ce')
  }
  // Deep limestone reveals, projecting pilasters and a metal visor on the north elevation.
  if(no===5){
   for(let j=-3;j<=3;j++)b(0x344756,j*1.075,(top+4.53)/2,face*(R+.064),.056,top-4.53,.143)
   for(let n=0;n<6;n++)for(let d of [-1,1]){
    b(0xa79782,d*18.76,.72+n*H,face*(R+.178),28.84,.251,.357,'grid',0)
    b(0xc6b8a6,d*18.76,3.846+n*H,face*(R+.131),28.84,.158,.399,'grid',0)
   }
   b(0x354650,0,top+.685,-R-.783,69,.199,3.587,'plain',0)
   for(let j=-15;j<=15;j++)b(0x837e71,j*2.194,top+.449,-R-.868,.124,.43,3.16)
  }
  b(0xb6b1aa,0,top+.128,0,B+1.483,.326,2*R+1.282,'concrete',0)
  b(0xe6dfd3,0,top+.373,0,B+1.692,.171,2*R+1.512,'plain',0)
  for(const side of [-1,1]){
   for(const k of [-1,1])b(0xede9e1,side*32.94,top/2,k*(R+Z)/2,.15,top,R-Z,'grid',0)
   for(let m=0;m<n;m++)b(0xeeeae3,0,.413+m*H,side*(R-.58),7.8,.134,1.3,"tiles13")
  }
  v.occlude(x,z,B+10,2*R+10,a)
  for(let j=0;j<4;j++)for(let s of [1,-1]){
   const u=-21.75+14.5*j+(j<2?-4:4),id=j*2+(s>0?1:2),[X,T]=pt(u,s*Z)
   const yaw=a+(s<0?PI:0),r={u,s,id,x:X,z:T,a:yaw}
   h.rooms.push(r)
   const k=frame(v,X,T,yaw,0,h,mask)
   for(const [l,width] of [[0,9.96],[-6.844,.823],[6.844,.823]])k.hit(l,0,width,.193,3.57)
   for(const d of [-1,1]){

    k.hit(d*5.69,0,1.497,.192,H,2.369)
    k.hit(d*7.209,3.918*K,.121,7.867*K,H)
   }
   k.hit(0,3.877*K,14.451,7.735*K,H-.036,3.476)
   k.hit(-5.627,6.487*K,.784,1.305*K,1.12)
   for(let type=0;type<names.length;type++){
    let flags=0
    for(let l=0;l<n;l++)if(style(no,l,id)===type)flags|=1<<l
    if(!flags)continue
    if(type===3)k.hit(1.78,5.012*K,.684,.604*K,3.58).mask=flags
    if(studios[type]){
     for(const {u,z,w,d} of studios[type])k.hit(u+(type===7?.18:0),z*K,w,d*K,1.326).mask=flags
     continue
    }
    const ends=rows(type),zlist=seats(type)
    let start=zlist[0]
    for(let j=1;j<=zlist.length;j++)if(j===zlist.length||zlist[j]-zlist[j-1]>1.04){
     const stop=zlist[j-1]
     k.hit((ends[0]+ends.at(-1))*.5+.076,(start+stop)*.5*K,ends.at(-1)-ends[0]+.81,(stop-start+((type===1||type===5)?.806:type===2?.536:.648))*K,(type===1||type===5)?1.29:1).mask=flags
     start=zlist[j]
    }
   }
  }
  v.dynamic.push(()=>{
   const pos=v.camera.position,[u,t]=local(pos.x,pos.z)
   if(abs(u)>49||abs(t)>32||pos.y>top+1)return
   const inside=h.inside(pos.x,pos.z,.5)
   if(!inside&&!(abs(t)<3&&abs(u)>32&&pos.y<7.7)&&(face*t<R-.5||abs(u)>13||pos.y>5.5))return
   const l=h.level(pos.y-1.56),Y=.48+l*H
   corridor(x,Y,z,a)
   for(let j=Math.max(0,l-1);j<=Math.min(n-1,l+1);j++){
    if(!j)entrance(x,.48,z,entryAngle)
    else landing(x,.48+j*H,z,entryAngle)
    if(j<n-1)stair(x,.48+j*H,z,entryAngle)
   }
   for(const r of h.rooms){
    front(r.x,Y,r.z,r.a)
    if(abs(u-r.u)>16.8||t*r.s< -1.94)continue
    types[style(no,l,r.id)](r.x,Y,r.z,r.a,1,1,K)
    const str=roomCode(no,l,r.id)
    for(let j=0;j<4;j++){
     const U=-4.559+(1.5-j)*.082
     digits[+str[j]](r.x+cos(r.a)*U-sin(r.a)*.184,Y+1.387,r.z-sin(r.a)*U-cos(r.a)*.184,r.a+PI)
    }
   }
  })
 }
}

