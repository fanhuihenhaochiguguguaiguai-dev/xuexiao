// One velocity response and a distance clock. Unloaded pedestrians don't need a mixer.
const {min,max,exp,hypot,sin,cos,atan2,PI}=Math
const blend=(v,a,b)=>{const u=min(1,max(0,(v-a)/(b-a)));return u*u*(3-2*u)}
export function stride(a,dt,distance,heading,scale=1){
 const speed=distance/max(.0001,dt)
 if(!a.gait)Object.defineProperty(a,'gait',{value:{phase:(a.phase||0)/(2*PI)%1,v:0,yaw:a.yaw||0}})
 const g=a.gait
 g.v+=(speed-g.v)*(1-exp(-dt*(speed>g.v?14:19)))
 const turn=atan2(sin(heading-g.yaw),cos(heading-g.yaw))
 g.yaw+=turn*(1-exp(-dt*(speed>4?17:12)))
 g.walk=blend(g.v,0,1.28);g.run=blend(g.v,1.84,3.82)
 const length=(1.67+1.64*g.run+.21*max(0,g.v-4.4))*scale
 g.phase=(g.phase+distance/length)%1
 a.phase=g.phase*PI*2
 return g
}
export function response(current,wanted,dt,active=!!wanted){
 return current+(wanted-current)*(1-exp(-dt*(active?15:24)))
}
export function stepNPC(a,dt,speed,d){
 a.cruise=response(a.cruise||0,speed,dt)
 return min(d,a.cruise*dt)
}
export function moved(a,dt,dx=0,dz=0){
 const length=hypot(dx,dz)
 a.speed=length/dt
 const g=stride(a,dt,length,length>.00001?atan2(dx,-dz):a.yaw,.94+(a.id*7%15)*.009)
 a.yaw=g.yaw
 return g
}
