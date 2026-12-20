import './cloud20'
import {Campus,depots,sites,dist} from '../src/space'
import {Life} from '../src/life'
import {construct} from '../src/landmarks'
import {grounds} from '../src/grounds'
import {park} from '../src/transport'
import {Visual} from '../src/render'
import assert from 'node:assert/strict'
const world=new Campus(),noop=()=>{},v={world,tri:noop,face:noop,box:noop,pole:noop,decal:noop,wall:noop,ground:noop,occlude:noop,tree:Visual.prototype.tree,rng:()=>.1,scene:{add:noop},dynamic:[],trees:[]}
construct(v);grounds(v);park(v)
for(const k of sites)world.rect(k.x,k.z,.84,.82,1.61,0,'marker')
const s=new Life(world,depots.map((_,id)=>({id})),()=>{})
s.reset()
for(const retired of [{mode:'retired'},{campus:{mode:'retired'}}]){
 const sample={...s.snapshot(),x:100,z:-50,air:97,...retired}
 assert(s.restore(sample)&&s.peace&&!s.hero.flying&&s.hero.x===-18.2&&s.hero.z===309.1)
 assert(!world.test(s.hero.x,s.hero.z,.373))
}
console.log('PASS inactive profile falls back to safe campus spawn')
s.reset();s.demo=true
console.log('门面',world.shopCount,'阶梯',world.ramps.length)
console.log('survey',world.plans.length,'dorms,',world.building.length,'building blocks,',v.trees.length,'trees and shrubs')
const go=(n,f=0,r=0,brake=false)=>{while(n--)s.step(1/60,{f,r,brake,fast:true})}
const still=()=>go(20)
let p=s.hero
for(const [x,z] of depots)assert.ok(!world.test(x,z,1.9),'car '+x+'/'+z)
const point=(x,z,d=.63)=>{
 let guard=0
 while(Math.hypot(x-p.x,z-p.z)>d&&s.running&&guard++<2400){
  s.yaw=Math.atan2(x-p.x,p.z-z)
  go(1,1)
 }
 if(guard>=2400)throw Error('stuck at '+[p.x,p.z].map(n=>n.toFixed(2))+' to '+[x,z])
 assert.ok(s.running,'lost at '+[x,z]);still()
}
assert.ok(world.test(0,300,.4));assert.ok(world.test(39,188,.4))
const wall={x:0,z:302.8};world.move(wall,0,-12,.39);assert.ok(wall.z>300)
point(-18.9,287.2);assert.equal(s.context?.key,'drive')
s.act('use');assert.ok(s.car)
go(215,1);const before=s.car.z;assert.ok(before<254,'vehicle blocked '+before)
s.act('use');go(120)
assert.equal(s.car,null);assert.ok(!world.test(p.x,p.z,.371))
console.log('PASS boarding, driving and automatic braking, travelled to',p.x,p.z)
const copy=s.snapshot()
const restored=new Life(world,depots.map((_,id)=>({id})))
assert.ok(restored.restore(copy));assert.ok(dist(p,restored.hero)<1e-4)
console.log('PASS load position, vehicle')
function beacon(id,x,z){
 point(x,z)
 assert.equal(s.context?.key,'beacon',JSON.stringify([p.x,p.z,s.context]))
 s.act('use');assert.ok(s.active&(1<<id))
 console.log('connected',id,'clock',s.clock.toFixed(1))
}
point(-21,218);point(0,218);point(0,109);beacon(0,-5.1,108)
point(-59,110);point(-59,73);point(-96,73);beacon(1,-99,70)
point(-60,73);point(-58,109);point(76,110);point(76,33);point(153,33);beacon(2,158,31)
point(120,33);point(77,33);point(76,-113);point(-43,-113);beacon(3,-43,-101)
point(-44,-113);point(-92,-113);point(-128,-126);beacon(4,-132,-134)
assert.ok(s.complete&&s.count===4);console.log('PASS continuous south gate to stadium, no teleport')
s.reset();s.peace=true;go(355)
console.log('PASS exploration profile')
p=s.hero
for(const [x,z] of [[-18,304],[-17,293],[-16,282],[-16,219],[3,218],[3,111],[3,84],[3,71],[3,39],[3,16],[3,64],[3,104]])point(x,z,.43,false)
console.log('PASS continuous library walk from gate to north atrium entrance and back to south plaza')
for(let z=95;z>=15;z-=.25)assert.ok(!world.test(3,z,.43),'library obstruction '+z)
for(let z of [33,120])for(let x=76;x<=142;x+=.25)assert.ok(!world.test(x,z,.6),'gallery obstacle '+[x,z])
console.log('PASS both gallery crossings')


// Android 1.1 scene and gameplay regressions. No synthetic screenshots for gameplay claims.
import {isSport,courts} from '../src/site'
assert.equal(world.shopCount,31)
assert.equal(courts.length,12)
assert.equal(v.trees.filter(q=>isSport(q.x,q.z)).length,0)
for(const x of [-153,-135,-115])for(let z=-184;z<=-86;z++)assert(!world.test(x,z,.25),'pitch '+[x,z])
assert(world.elevation(3,89)>1&&world.elevation(3,89)<2.75)
assert.equal(world.elevation(3,70),3.24)
assert(world.test(69,143,.34));assert(!world.test(61.8,141.7,.34))
for(let x=43;x<61.9;x+=.31)assert(!world.test(x,147.48,.39),'pier blocked '+x)
console.log('PASS sports exclusions, shop units, library rise, deck and water boundary')
s.reset();s.demo=true;s.peace=true;p=s.hero
s.act('jump');go(22);assert(p.alt>1.16);const peak=p.alt;s.act('jump');go(42);assert(!p.alt&&!p.y)
s.act('dash')
Object.assign(p,{x:3,z:186});s.yaw=0
go(540,1);assert(p.z<106&&p.dash)
go(270,1);assert(p.y>3.23&&p.z<65)
s.act('dash');assert.equal(p.dash,0);s.act('dash');assert.equal(p.dash,1)
console.log('PASS jump, no midair re-jump, held sprint without energy loss, walk up library stairs',peak)
s.reset();s.demo=true;s.peace=true;p=s.hero
const air=(frames,f=0,up=false,down=false,fast=false)=>{while(frames--)s.step(1/60,{f,r:0,up,down,fast})}
s.act('fly');air(120,0,true);const h=p.y;air(108);assert(p.flying&&h>20&&p.y===h&&s.context===null)
air(12,0,false,true);assert(p.y<h-2)
const flightSave=s.snapshot()
assert(restored.restore(flightSave)&&restored.hero.flying&&Math.abs(restored.hero.y-p.y)<1e-6)
s.act('fly');air(130);assert(!p.flying&&p.y===0,'land '+[p.x,p.y,p.z,p.flying,p.landing,s.message])
Object.assign(p,{x:3,z:52,y:3.24});s.act('fly');air(120,0,true)
assert(p.y+1.84<=3.24+23.17&&p.y+1.84>3.24+23.17-.25,'atrium ceiling '+p.y)
s.act('fly');air(120);assert(!p.flying&&p.y===3.24)
Object.assign(p,{x:3,z:165,y:0});s.act('fly');air(120,0,true,false,true)
s.yaw=0;air(153,1,false,false,true);air(40);assert(p.z>35&&p.z<70)
s.act('fly');air(240);assert(p.flying&&!p.landing&&p.y>=37,'roof stop '+[p.x,p.z,p.y])
s.yaw=Math.PI;air(117,1,false,false,true);air(34)
s.act('fly');air(220);assert(!p.flying&&p.y===0,'land '+[p.x,p.y,p.z,p.flying,p.landing,s.message])
console.log('PASS hover, saved flight, ceiling and roof obstruction, approach and auto-landing')
const old=s.snapshot();delete old.air;delete old.campus;old.x=69;old.z=143;assert(restored.restore(old));assert(!world.test(restored.hero.x,restored.hero.z,.4))
s.reset();s.demo=true;s.act('fly');assert(!s.hero.flying)
console.log('PASS old save recovery, separate campus profiles')

import {residenceRoute,clearance} from './dorm-route'
// Long lattice traversal tests only geometry. The live crowd is exercised separately below.
const schedules=world.schedules
world.schedules=null
residenceRoute(world)
clearance(world)

import {verify13} from './route13'
verify13(world)

import {route14} from './route14'
import {verify17} from './campus17'
verify17(world)
import {verify18} from './campus18'
import {verify19} from "./campus19"
verify18(world,v.trees)
world.schedules=schedules
route14(world)
verify19(world)

import {verifyWeekend,gamesTest} from './week21'
gamesTest();verifyWeekend(world)

import {run22} from './routes22'
run22(world)
