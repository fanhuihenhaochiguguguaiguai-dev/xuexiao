import {frame,prototype} from './campusKit'
import {cos,sin,PI,abs} from './space'
import {inWater} from './site'
import {edgeOf,outline} from './survey'

export function amenities(v){
 const w=v.world,steel=0x808a92,black=0x343b40,items=[]
 const seat=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  for(let j=0;j<5;j++){
   b(0x93583c,0,.452,-.196+j*.103,1.788,.047,.09)
   if(j<3)b(0xa1623c,0,.587+j*.109,-.23-j*.018,1.787,.092,.043)
  }
  for(const x of [-.678,.678]){
   b(black,x,.38,-.003,.084,.095,.513)
   b(black,x,.616,-.298,.076,.498,.061)
   for(const t of [-.177,.177])b(black,x,.21,t,.088,.399,.084)
  }
 },false)
 const lakeside=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  for(let i=0;i<5;i++){
   b(0x613c32,0,.467,-.206+i*.103,2.07,.053,.093)
   b(i%2?0x512e23:0x60362a,0,.568+i*.085,-.241-i*.019,2.07,.072,.043)
  }
  for(const x of [-.896,.896]){
   b(0x26211f,x,.415,0,.061,.077,.573)
   b(0x26211f,x,.717,-.33,.048,.549,.063)
   b(0x26211f,x,.686,.012,.057,.05,.516)
   for(let j=0;j<5;j++){
    b(0x26211f,x,.467+j*.048,.215+.051*sin(j*.78),.049,.068,.065)
    for(const side of [-1,1])b(0x26211f,x,.093+j*.072,side*(.265-.063*sin(j*.67)),.058,.095,.072)
   }
   for(const side of [-1,1])b(0x211b18,x,.067,side*.264,.094,.084,.135)
  }
 },false)
 const bin=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  b(black,0,.106,0,1.147,.184,.49)
  for(const s of [-1,1]){
   const x=s*.267
   b(black,x,.517,0,.499,.686,.451)
   b(s<0?0xa64f38:0x547780,x,.52,.23,.434,.546,.015)
   b(0xcecdc0,x,.574,.244,.145,.085,.009)
   b(black,s*.553,.624,0,.05,1.18,.518)
  }
  b(black,0,1.183,0,1.249,.088,.598)
  b(steel,0,1.231,0,1.262,.037,.597)
 },false)
 const carts=prototype(v,q=>{
  const {box:b}=frame(q,0,0)
  for(let k=-2;k<=2;k++){
   const x=k*.695
   b(0x275f43,x,.521,0,.567,.828,.647)
   b(0x407856,x,.968,.014,.637,.082,.728)
   b(0x234739,x,1.01,-.316,.672,.057,.069)
   b(0xccd5c2,x,.699,.331,.193,.107,.024)
   for(const side of [-1,1])b(0x2c3031,x+side*.26,.104,-.251,.083,.191,.204)
  }
 },false)
 w.benches=[]
 const rack=prototype(v,q=>{
  const {box:b,pole}=frame(q,0,0)
  for(let s of [-1,1]){
   b(0xa3a4a0,s*1.498,.092,0,.232,.184,.329)
   pole(steel,s*1.498,.121,0,.047,1.758,7)
   b(steel,s*1.498,1.841,0,.083,.064,.932)
   b(0xb4b5b6,0,1.896,s*.36,3.244,.049,.049)
  }
 },false)
 function place(obj,x,z,a,L,H,D){
  for(let j=-1;j<=1;j++){
   const X=x+cos(a)*j*(L/2-.2),Z=z-sin(a)*j*(L/2-.2)
   if(inWater(X,Z)||w.test(X,Z,.54))return
  }
  items.push({obj,x,z,a})
  if(obj===seat||obj===lakeside)w.benches.push({x,z,a,lake:obj===lakeside})
  w.rect(x,z,L,D,H,a,'amenity')
  if(obj!==rack)v.occlude(x,z,L+1.25,D+1.39,a,.074)
  return true
 }
 // East lake, shop-side path. Sample the same bend as the street.
 const bank=[[108.8,136],[109,153.1],[102.6,174.8],[92.2,194.1],[87.3,202.9]]
 for(let i=1;i<bank.length;i++){
  const [a,z]=bank[i-1],[b,Z]=bank[i]
  v.face('paver',0xe4d6c5,[b-13,.042,Z],[7.45,0,0],[a-b,0,z-Z],2,(Z-z)/4)
 }
 for(const z of [137.3,141.2,148.3,154.7,160.8,166.1,171.8,177.2,183.4,189.1,193.6]){
  const k=bank.findIndex(a=>a[1]>z),[a,u]=bank[k-1],[b,d]=bank[k]
  const slope=(b-a)/(d-u),yaw=PI/2-Math.atan(-slope)
  const x=a+slope*(z-u)-8.54
  place(lakeside,x,z,yaw,2.08,.98,.558)
 }
 for(const [x,z] of [[-55.43,29],[-55.84,49],[-55.31,82],[-55.86,103],[-55.26,122]])
  place(seat,x,z,PI/2,1.79,.857,.581)
 // A single instanced rail assembly, parallel to the actual dorm wall normals.
 for(const h of w.houses){
  const ring=outline[h.id]
  for(const i of [2,4,6,9,11,12]){
   const e=edgeOf(ring[i+1],ring[i])
   const n=Math.min(3,Math.floor(e.width/3.59))
   for(let k=0;k<n;k++){
    const d=3.43*(k-(n-1)*.5)
    const x=e.x+2.83*sin(e.a)+d*cos(e.a),z=e.z+2.83*cos(e.a)-d*sin(e.a)
    if([33,120].some(Z=>abs(z-Z)<5)||h.gates.some(g=>abs(x-g.x)<3.8&&abs(z-g.z)<6.1))continue
    place(rack,x,z,e.a,3.145,1.925,.377)
   }
  }
  const edge=edgeOf(ring[5],ring[4])
  place(carts,edge.x+4.8*sin(edge.a),edge.z+4.8*cos(edge.a),edge.a,3.45,1.04,.72)
  const e=edgeOf(ring[1],ring[0])
  for(let dir of [1,-1])for(const t of [4.116,2.96,5.54])if(place(seat,e.x+1.48*sin(e.a)+dir*t*cos(e.a),e.z+1.48*cos(e.a)-dir*t*sin(e.a),e.a,1.787,.84,.54))break
  const g=h.front
  place(seat,g.x+3.1,g.z+1.63+3.1*g.slope,g.a,1.787,.84,.54)
  place(bin,h.x-3.49,h.z-5.27,-PI/2,1.144,1.21,.482)
  place(seat,h.x-3.32,h.z+4.89,-PI/2,1.787,.84,.54)
 }
 for(const [x,z,a] of [[32,104,0],[-28,107,0],[36,168,PI/2],[-15,188,-PI/2],[-39,-54,PI/2],[-39,-80,PI/2],[-5,-48,-PI/2],[23,-190,PI/2],[68,-190,-PI/2],[18,-43,0],[48,-24,PI],[11,187,0],[-15,179,PI],[-51,130,PI/2],[-51,165,PI/2],[-67,95,-PI/2]]){
  place(seat,x,z,a,1.787,.84,.54)
  place(bin,x+cos(a)*2.149,z-sin(a)*2.149,a,1.149,1.228,.484)
 }
 v.dynamic.push(()=>{
  const {x,z}=v.camera.position
  for(const i of items)if((i.x-x)**2+(i.z-z)**2<79**2)i.obj(i.x,.015,i.z,i.a)
 })
 v.ground('paver',0xfff8e8,186.32,293.61,11.9,35,.029)
}
