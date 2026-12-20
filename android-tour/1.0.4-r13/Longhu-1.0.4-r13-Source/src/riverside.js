// Shared bank profile. +z points towards the south square. Widths are gameplay fits.
const {abs,cos,sin,atan2,hypot,PI}=Math
export const spans=[{z:7,d:4.4},{z:61,d:5.2},{z:110,d:5.8,timber:true}]
const knots=[[1,-49,-46.6],[4,-51.36,-44.32],[7,-51.74,-43.85],[23,-50.93,-44.5],
 [31,-50.72,-44.78],[43,-51.96,-43.29],[52,-51.53,-43.68],[61,-51.81,-43.62],[69,-51.7,-43.3],
 [76,-50.85,-44.31],[84,-51.59,-44],[99,-51.99,-43.46],[110,-51.82,-43.63],[121,-51.1,-44.65],
 [135,-51.68,-43.1],[144,-50.6,-42.32]]
export function banks(z){
 let i=1
 while(i<knots.length-1&&knots[i][0]<z)i++
 const a=knots[i-1],b=knots[i]
 const u=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0]))),t=u*u*(3-2*u)
 return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}
export function channel(x,z){
 if(z<1||z>144||x< -53||x> -42)return false
 const [a,b]=banks(z)
 return x>a&&x<b
}
export function spanY(x,z){
 if(x< -53.14||x> -42)return 0
 for(const k of spans)if(abs(z-k.z)<k.d/2+.1)return .075+.205*sin((x+53.14)*PI/11.14)
 return 0
}
function crossing(v,k){
 const {z,d,timber}=k,b=v.box.bind(v),w=v.world
 const stone=0xdedbcf,cap=timber?0xad602d:0xf0ede5,post=timber?0x693819:0xc1c0b9
 const X=-53.14,L=11.14,N=timber?55:24
 for(let i=0;i<N;i++){
  const x=X+L*(i+.5)/N,y=spanY(x,z)
  b(timber?[0x8a4b2b,0x98522c,0x9f603b,0xa46635][i%4]:i%2?0xd2cbbc:0xccc4b6,x,y-.073,z,L/N+.002,.147,d,0,timber?'oak13':'grid',0)
  b(timber?0x512f20:0x74726c,x,y-.128,z,L/N+.012,.108,d+.1,0,'plain',0)
 }
 for(const s of [-1,1]){
  const t=z+s*(d/2-.117),n=timber?8:6
  w.rect(X+L/2,t,L,.222,1.51)
  for(let j=0;j<=n;j++){
   const x=X+j*L/n,y=spanY(x,z),H=timber?1.19:1.09
   b(post,x,y+H/2,t,.207,H,.211,0,'plain',0)
   b(cap,x,y+H,t,.241,.07,.245)
   b(post,x,y+.119,t,.269,.239,.27)
   if(!timber)b(stone,x,y+H+.081,t,.166,.113,.166)
   if(j===n)continue
   const m=x+L/n/2,h=spanY(m,z)
   if(timber){
    for(const a of [.31,.64,.974])for(let r=-1;r<=1;r++){
     const u=m+r*L/(3*n)
     b(cap,u,spanY(u,z)+a,t,L/n/3+.006,.09,.092,0,'oak13',0)
    }
   }else{
    b(0xb1afa7,m,h+.129,t,L/n,.225,.233)
    b(stone,m,h+.391,t,L/n,.356,.123,0,'grid',0)
    for(const r of [-1,0,1])b(stone,m+r*(L/n/2-.19),h+.664,t,.146,.254,.132)
    b(cap,m,h+.868,t,L/n,.163,.181,0,'grid',0)
   }
  }
 }
}
export function libraryStream(v){
 const b=v.box.bind(v),w=v.world
 w.crossings=spans
 const strip=(m,c,a,b,z,A,B,Z,y)=>{
  v.face(m,c,[A,y,Z],[B-A,0,0],[a-A,0,z-Z],(B-A)/3,(Z-z)/3,0)
  // Correct variable-width edges of the horizontal strips by overlapping the stone footings.
 }
 for(let z=1;z<144;z+=.5){
  const [a,b]=banks(z+.25)
  v.ground('water',0xb0ca9c,(a+b)/2,z+.25,b-a+.12,.513,.058)
  if(!spans.some(k=>abs(k.z-z-.25)<k.d*.5))w.rect((a+b)/2,z+.25,b-a,.502,.47,0,'water')
 }
 for(let z=1;z<144;z++){
  const [l,r]=banks(z),[L,R]=banks(z+1)
  strip('paver',0xe8d7c1,l-3.23,l,z,L-3.23,L,z+1,.059)
  strip('grass',0xc5dc9e,l-5.28,l-3.23,z,L-5.28,L-3.23,z+1,.048)
  strip('grass',0xc9df96,r,r+5.58,z,R,R+5.58,z+1,.048)
  strip('paver',0xe7dcca,-42.94,-39.82,z,-42.94,-39.82,z+1,.067)
  if(spans.some(k=>abs(z+.5-k.z)<k.d/2))continue
  for(const [a,c] of [[l,L],[r,R]]){
   const x=(a+c)/2,yaw=atan2(c-a,1),len=hypot(c-a,1)
   b(0x767161,x,.111,z+.5,.222,.251,len+.035,yaw,'grid',0)
   b(0xd9cebb,x,.248,z+.5,.242,.073,len+.018,yaw)
  }
 }
 b(0xbeb49d,-47.8,.162,1,2.4,.336,.18)
 for(const k of spans){
  v.ground('paver',0xefe2cd,-45.3,k.z,26,k.d,.068)
  crossing(v,k)
 }
 for(let i=0;i<100;i++){
  const z=4+i*1.363
  if(spans.some(k=>abs(k.z-z)<4.9))continue
  const [l,r]=banks(z)
  for(const x of [l-4.62,r+.44]){
   if(i%7===0&&x< -42.81)v.tree(x,z,6.75+1.37*cos(i),i%3===0?2:0,i%3===0?0xbb8064:0xebf6cc)
   v.tree(x+sin(i*4)*.34,z,1.6+.45*sin(i*.88),3,0xeaf3bd,false)
  }
 }
 for(const z of [22,37,52,78,95,122,134]){
  const x=banks(z)[0]-.35
  b(0xb4aa9d,x,.485,z,.534,.135,2.78,0,'grid',1)
  for(const s of [-1,1])b(0xcebea8,x,.241,z+s*1.14,.47,.437,.162,0,'grid',1)
  w.rect(x,z,.52,2.78,.58)
 }
}
