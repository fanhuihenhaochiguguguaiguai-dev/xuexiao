import {entranceZ} from './west'
// Projected OSM outlines (© OpenStreetMap contributors, ODbL 1.0).
// Local positive Z is south, and positive X points to the dormitories.
import {houses,section,plantExclusion,installHousing} from './housing'
import data from './footprints.json'
import {sin,cos,PI,min,max,abs,random} from './space'
export const outline=data
export const edgeOf=([x,z],[u,w])=>({x:(x+u)/2,z:(z+w)/2,width:Math.hypot(u-x,w-z),a:Math.atan2(z-w,u-x)})
export const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
export function block(id){
 const p=data[id],q=p.slice(0,-1)
 const A=edgeOf(p[0],p[1]),B=edgeOf(p[1],p[2])
 const long=A.width>B.width?A:B,short=long===A?B:A
 return {x:q.reduce((n,v)=>n+v[0]/4,0),z:q.reduce((n,v)=>n+v[1]/4,0),w:long.width,d:short.width,a:Math.atan(Math.tan(long.a))}
}
export const boundary=data[0]
export const gates=[33,120]
const facade=0xe1d7c1,orange=0xc16d42,steel=0x525756
export function residences(v,door){
 const w=v.world,b=v.box.bind(v),rnd=random(12268)
 w.noTrees=(x,z)=>x> -42.72&&x< -40.3&&z>0&&z<145||x> -55.25&&x< -52.31&&z>1&&z<144||x< -81&&x> -202&&z< -224&&z> -263||w.cores?.some(h=>h.inside(x,z,1.6))||plantExclusion(x,z)||houses.some(h=>h.gates.some(g=>abs(g.x-x)<2.25&&abs(g.z-z)<5.8))||w.academy?.some(h=>abs(x-h.x)<36&&abs(z-h.z)<14&&h.inside(x,z,2.62))
 installHousing(v)
 for(let i=0;i<7;i++){
  const home=houses[i],p=data[home.id],H=6*home.height,top=H+.54
  w.plans.push(p)
  // Preserve every outer kink. Units follow their own wall normals, including both end returns.
  for(let j=0;j<p.length-1;j++){
   const P=p[j],Q=p[j+1],{x,z,width:L,a}=edgeOf(Q,P)
   const ux=cos(a),uz=-sin(a),dx=-uz,dz=ux
   const add=(col,u,y,t,W,h,d,mat='plain',lod=1)=>b(col,x+ux*u+dx*t,y,z+uz*u+dz*t,W,h,d,a,mat,lod)
   const end=j===0||j===7, bays=max(1,Math.round(L/(end?7.4:5.19))),span=L/bays
   const style=end?0:j<7?5:6
   const portal=home.gates.find(g=>g.section===j)
   const gateAxis=portal?(portal.x-x)*ux+(portal.z-z)*uz:0
   if(portal){
    // Cut both the facade and collider. Local +Z is the exterior normal.
    const pt=(t,y,d)=>[x+t*ux+dx*d,y,z+uz*t+dz*d]
    const off=gateAxis,W=2.12,Y=.48+home.height
    for(const [l,r] of [[-L/2,off-W/2],[off+W/2,L/2]]){
     const u=(l+r)*.5
     w.rect(...[x+u*ux-dx*.13,z+u*uz-dz*.13],r-l+.018,.34,top,a,'shell')
     add(0xefe7da,u,1.782,-.043,r-l,3.56,.103,'grid',0)
     add(0x8b8276,u,.296,.038,r-l,.587,.197,'grid')
     const n=Math.floor((r-l)/2.89)
     for(let q=0;q<n;q++){
      const t=l+(q+.5)*(r-l)/n
      if(abs(t-off)<2)continue
      add(0x3f5057,t,1.849,.054,1.721,1.779,.058)
      for(const m of [-1,0,1])add(0xe6e3d7,t+m*.842,1.845,.108,.058,1.809,.081)
      add(0xdbdcd7,t,2.306,.097,1.75,.052,.078)
      add(0xafa79c,t,.944,.164,1.917,.093,.275)
     }
    }
    v.wall('f'+style,0xffffff,x,Y-.12,z,L,top-Y+.12,a,bays/8,1.25,0,(i+j)%8/8,0,.69)
    w.rect(portal.x,portal.z,W,.31,top,a,'shell').bottom=2.83
    add(0xe1d9c8,off,3.276,0,2.15,.878,.191,'grid')
    for(const k of [-1,1]){
     add(0x393736,off+k*1.123,1.634,.08,.147,2.352,.331)
     add(0xa59c91,off+k*1.548,.291,.774,.144,.58,1.55)
    }
    for(let k=0;k<3;k++){
     const y=(3-k)*.16,d=.256+.54*k
     add(0xa29e9a,off,y*.5,d,2.979,y,.57,'grid',0)
     add(0xd9d1c7,off,y,d+.225,2.993,.021,.118)
    }
    add(0x474342,off,3.013,.153,2.432,.402,.521)
    add(0xfff2ce,off,2.792,.244,.451,.045,.175,'glow')
    v.decal(home.no+'号楼',...pt(off-1.621,1.99,.183),.82,.454,a,'#fff','#183758','sans-serif')
    v.decal('入口',...pt(off+1.604,1.66,.181),.646,.461,a,'#fff','#0e81b0','sans-serif')
    const [X,,Z]=pt(off,0,3.12)
    v.ground('paver',0xebe2d3,X,Z,4.76,6.261,.059,a)
   }else{
    w.rect(x-dx*.15,z-dz*.15,L+.26,.44,top,a,'shell')
    v.wall('f'+style,0xffffff,x,.54,z,L,H,a,bays/8,1.5,0,(i+j)%8/8,0,.69)
    add(0x938675,0,.272,0,L+.28,.55,.36,'grid',0)
    if(end){
     add(0x304562,0,3.589,.101,3.24,1.08,.179)
     v.decal(home.no+' 号楼',x+dx*.211,3.589,z+dz*.211,2.644,.773,a,'#fff','#304562','sans-serif')
    }
   }
   add(0x6d5f59,0,top+.13,0,L+.38,.27,1.08,'plain',0)
   add(facade,0,top+.36,0,L+.54,.21,1.25,'plain',0)
   for(let k=0;k<bays;k++){
    const off=(k+.5)*span-L/2
    if(!end&&(!portal||abs((k+.5)*span-L/2-((portal.x-x)*ux+(portal.z-z)*uz))>2.33)){
     const base=portal&&abs(off-span/2-gateAxis)<2.22?home.height:0
     add(orange,off-span/2,(H+base)*.5+.55,.034,.41,H-base,.235,'brick',0)
     // The orange frame encloses either two or three storeys. Smaller end windows face the paths.
     for(let level=i%2?2:1;level<6;level+=3)add(orange,off,.61+level*H/6,.06,span,.43,.26,'brick',1)
     if(j>=8&&(k+j)%3===1)for(let floor=1;floor<6;floor++){
      const y=.58+floor*H/6
      add(0xb5a89b,off,y,.51,span-.2,.183,1.24)
      add(0x636262,off,y+.62,1.05,span-.37,.72,.095)
      add(steel,off,y+.99,1.05,span-.26,.074,.14)
     }
     if((k+j)%2===0)for(let f=0;f<3;f++){
      let u=off+span*.29
      if(!f&&portal&&abs(u-gateAxis)<2.42)continue
      add(0xd7d4c4,u,1.26+f*H/6,.24,.92,.61,.45)
      add(0x68665c,u-.156,1.26+f*H/6,.477,.38,.38,.04)
     }
    }
   }
   // P17. Glazed corner unit and a short flight at the west return.
   if(i===3&&j===7){
    const u=5.486,W=6.35
    add(0x1e6b58,u,3.75,.36,W,1.04,.69)
    v.decal('便 利 店',x+ux*u+dx*.73,3.76,z+uz*u+dz*.73,4.55,.94,a,'#fff6dc','','sans-serif')
    v.wall('f3',0xd1e4d8,x+ux*u+dx*.29,.51,z+uz*u+dz*.29,W,2.73,a,.35,.25)
    for(let m=-2;m<=2;m++)add(0x363a37,u+m*W/4,1.78,.37,.074,2.86,.18)
    for(let m=0;m<4;m++)add(0xdad2c0,u,(4-m)*.082,1+m*.36,W*.64,(4-m)*.164,.42)
    w.rect(x+ux*u+dx*1.17,z+uz*u+dz*1.17,W*.64,2.21,.66,a)
   }
   v.occlude(x,z,L+6,6.6,a)
  }
  // Pitched roofs interpolate paired edges rather than stamping the same rooftop at each bend.
  const roof=[0xe0dad1,0x9c5151,0xb55c59,0xd4ad80,0xe2bd90,0xe1d7c9,0xd9d4c8][i]
  const pairs=[[8,7],[9,6],[10,5],[11,3],[12,2],[0,1]]
  const ridge=pairs.map(([u,l])=>middle(p[u],p[l]))
  const pt=(p,y)=>[p[0],y,p[1]]
  for(let j=1;j<pairs.length;j++){
    const A=ridge[j-1],D=ridge[j],{x,z,width,a}=edgeOf(A,D)
    w.rect(x,z,width+.36,16.9,top+.49,a,'overhead').bottom=top-.21
    b(0x77544c,x,top+.37,z,width+.5,.28,16.37,a)
    b(0x795b56,x,top+2.22,z,width+.34,.23,.73,a)
    for(let s of [0,1]){
     const U=p[pairs[j-1][s]],T=p[pairs[j][s]],c=roof
     v.tri(c,pt(U,top+.47),pt(T,top+.47),pt(A,top+2.2))
     v.tri(c,pt(T,top+.47),pt(D,top+2.2),pt(A,top+2.2))
    }
    if(rnd()<.6)b(0xbeb1a2,x,top+2.26,z,1.41,1.19,1.52,a,'grid',1)
  }
  for(let j of [0,5])v.tri(0xceb5a3,pt(p[pairs[j][0]],top+.39),pt(p[pairs[j][1]],top+.39),pt(ridge[j],top+2.23))
 }
}
export function perimeter(v){
 const b=v.box.bind(v)
 for(let i=0;i+1<boundary.length;i++){
  if(i===6||i===7)continue
  const A=boundary[i],B=boundary[i+1]
  const point=z=>[A[0]+(B[0]-A[0])*(z-A[1])/(B[1]-A[1]),z]
  const spans=i===4?[[A,point(entranceZ-5)],[point(entranceZ+5),B]]:[[A,B]]
  for(const span of spans){
  const {x,z,width,a}=edgeOf(...span)
  const H=i===2?4.6:2.02
  b(0x9f9684,x,H/2,z,width+.41,H,.44,a,'grid')
  b(0x767369,x,H+.04,z,width+.52,.17,.64,a)
  v.world.rect(x,z,width+.4,.53,H+.17,a)
  for(let k=0;k<width;k+=7.8){
   b(0xb7a790,x+cos(a)*(k-width/2),H/2+.22,z-sin(a)*(k-width/2),.66,H+.44,.72,a,'grid',1)
  }
 }
 }
 for(let [x,z,L] of [[231,301.9,75.3],[-194,300,4.7]]){
  b(0xb3a088,x,1.28,z,L,2.56,.58,.05,'grid');v.world.rect(x,z,L,.62,2.56,.05)
 }
}

