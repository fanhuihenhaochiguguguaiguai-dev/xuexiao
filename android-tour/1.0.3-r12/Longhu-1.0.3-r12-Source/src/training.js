import {frame} from './campusKit'
const {PI,cos,sin}=Math
const island=[],aisles=[]
// Tour 46 & 47. Shared transforms for the table, the seat, the switched display and the interaction.
export const studios={6:island,7:aisles}
for(const u of [-3.09,.03,3.15])for(const z of [2.04,5.77]){
 const places=[]
 for(let i=0;i<4;i++){
  const a=i*PI/2
  places.push({x:u+.48*cos(a),z:z-.48*sin(a),a})
 }
 island.push({u,z,w:1.81,d:1.81,places})
}
for(const u of [-3.86,-2.37,-.88,.61,2.1,3.59])for(const z of [1.84,5.98]){
 const places=[-.933,0,.933].map(d=>({x:u,z:z+d,a:0}))
 aisles.push({u,z,w:1.29,d:2.864,places})
}
export function stations(type){
 return studios[type].flatMap(g=>g.places)
}
export function studio(k,q){
 const pod=k===6,{box:b}=frame(q,0,0),steel=0x828c90,green=0x87b745
 b(0xf0ede3,0,-.059,3.94,14.449,.118,7.88,'tiles13')
 b(pod?0x2b3434:0xe7e6dd,0,3.52,3.95,14.42,.08,7.9,pod?'baffle':'ceiling13')
 for(let i=-7;i<=7;i++)b(pod?0x586266:0x969696,i,3.445,3.937,.022,.042,7.88)
 for(let i=0;i<=8;i++)b(pod?0x586266:0x969696,0,3.445,i*.979,14.45,.047,.023)
 for(const x of [-5.5,-2.5,.5,3.5,5.5])for(const z of [1.48,3.44,6.376]){
  b(0xe2e4e5,x,3.392,z,.747,.063,.764)
  b(0xfffff3,x,3.345,z,pod?.281:.684,.037,pod?.296:.689,'glow')
 }
 for(const side of [-1,1]){
  b(0xf5f3eb,7.173*side,1.756,3.95,.184,3.484,7.815)
  b(0x464d4c,7.062*side,.096,3.95,.081,.191,7.796)
 }
 b(0x41474c,-7.053,1.648,3.961,.078,1.522,5.933)
 b(0x315342,-6.998,1.645,3.961,.042,1.449,5.861)
 b(0x1b2226,-6.796,1.993,4.155,.052,2.17,3.184)
 b(0xd4dee5,-6.754,1.995,4.155,.052,2.055,3.094)
 b(steel,-6.801,3.098,4.155,.166,.125,3.323)
 b(0xf8f6ef,-5.64,.544,6.49,.783,1.072,1.301)
 b(0x444c4b,-5.64,1.104,6.49,.791,.064,1.34)
 b(0x475255,-2.97,3.288,4.155,.069,.432,.069)
 b(0xe0e0d9,-2.97,3.085,4.155,.392,.16,.457)
 for(let j=0;j<4;j++){
  const x=-5.403+3.61*j
  for(const d of [-1,0,1])b(0x38474e,x+1.661*d,1.84,7.746,.07,3.27,.11)
  for(const y of [.83,2.133,3.319])b(0x364856,x,y,7.743,3.56,.072,.142)
  b(0xd4d4ce,x,.4,7.714,3.602,.801,.166)
  for(let i=0;i<8;i++)b(pod?i%2?0x50729b:0x739cc4:i%2?0xb7a080:0xd4c5ae,x-1.759+i*.085,1.77,7.384+.067*(i%2),.101,3.347,.127)
 }
 for(const {u,z,places} of studios[k]){
  b(0xedede6,u,.759,z,pod?1.546:.683,.061,pod?1.546:2.828)
  b(0xdddcd1,u,.398,z,pod?.911:.271,.72,pod?.911:2.773)
  if(pod)b(green,u,.389,z,.921,.571,.921)
  else b(0xc4c9c5,u,.997,z+1.378,.692,.589,.045)
  for(const {x,z:t,a} of places){
   const {box:d,pole:p}=frame(q,x,t,a)
   d(0x242c2c,-.014,.818,0,.18,.054,.285)
   d(0x495253,-.038,.932,0,.049,.225,.059)
   d(0x25333b,-.061,1.115,0,.056,.373,.618)
   d(0x141e24,-.029,1.113,0,.017,.314,.572)
   d(0x363b3b,.177,.801,0,.145,.019,.366)
   d(0x3f4646,.167,.804,-.256,.073,.032,.048)
   const seat=pod?0x384356:green
   d(seat,.435,.444,0,.42,.053,.441)
   d(seat,.631,.733,0,.047,.289,.458)
   for(const side of [-1,1]){
    d(steel,.434,.036,.2*side,.467,.036,.031)
    p(steel,.258,.036,.2*side,.019,.412,6)
    p(steel,.616,.036,.2*side,.019,.802,6)
   }
  }
 }
}
