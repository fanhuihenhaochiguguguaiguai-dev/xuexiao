const run=require('./shots.cjs')
run(async({p,capture,act})=>{
 await act('confirm')
 const names=process.argv.slice(2)
 for(const k of names){
  await p.evaluate(k=>{
   const g=testGame,s=g.sim,c=g.camera,w=g.world
   const views={
    center:[-121,2.2,24,-127,6,10,66],front:[-132,2.3,-33,-127,6,-7,56],
    core:[-126,2.6,25.6,-159,8,27,60],back:[-191,2.4,23,-172,6,25,60],
    field:[-130,105,-184,-137,0,-227,54],tennis:[-136,2,-228,-169,2,-250,65],
    tier:[-146,3,-185,-190,5,-145,53],north:[-178,3,-232,-142,3,-261,51],
    door:[195,1.87,72.7,195,1.92,65,68],crowd:[-15,1.73,300,-15,1.7,269,55],
    atrium:[-38,3.1,28,-85,10,6,60]
   }
   const r=w.houses[3].rooms[20],h=w.academy[0],q=h.rooms[0]
   views.room=[r.x,11.76,r.z+1.69,r.x,11.48,r.z+6.2,75]
   views.class=[q.x+5.59,2.18,q.z+2.1,q.x-4,1.94,q.z+5.41,69]
   views.lesson=[q.x-5.56,2.11,q.z+1.44,q.x+2.84,1.91,q.z+4.72,66]
   const gate=w.houses[3].front
   views.access=[gate.x,2.21,gate.z-4.07,gate.x-.57,1.45,gate.z-1.56,68]
   views.river=[-21,85,63,-46,0,61,70]
   views.bridge=[-35,1.86,114,-58,1,108,63]
   views.bank=[92,1.84,189,66,1.55,139,62]
   views.stone=[-40,1.88,65,-52,1.2,63,60]
   for(const [name,j] of [['basin',18],['bath',17]]){
    const room=w.houses[3].rooms[j]
    views[name]=[room.x,11.77,room.z-3.1,room.x,11.38,room.z-7.1,72]
   }
   views.foyer=[-147,2.04,26.36,-161,2.73,26.55,65]
   views.inside=[-166,2.09,30.6,-157,1.93,22.3,72]
   views.lake=[105,1.756,161,83,1.754,143,54]
   views.ripple=[-47.52,1.968,110.33,-47.281,1.335,86.2,60]
   views.quay=[-48,1.801,39,-50,1.766,10,55]
   views.plaza=[23,1.787,121,-80,8.864,121,39]
   for(const [name,n] of [['group',1],['lab',2]]){
    const room=w.academy[0].rooms[1],ca=Math.cos(room.a),sa=Math.sin(room.a),y=.48+n*3.73
    const eye=(u,t,d)=>[room.x+ca*u+sa*t,y+d,room.z-sa*u+ca*t]
    views[name]=[...eye(5.91,6.82,1.695),...eye(-2.94,3.11,1.352),72]
   }
   views.admin=[-40,2,267,-43,4,246,58]
   views.offices=[43,2.345,248.06,43,1.885,236.6,74]
   views.officeb=[-43,2.345,248.06,-43,1.885,236.6,74]
   views.window=[43,2.345,240.5,43,2.23,252,75]
   views.officehall=[47.3,2.206,242.23,62,2.159,242.22,66]
   const l=w.links.find(o=>o.from===5&&o.porch)
   const at=(u,y,t)=>{const [x,z]=l.pt(u,t);return [x,y,z]}
   const pair=w.links.find(o=>o.from===2&&o.side<0)
   const apt=(u,y,t)=>{const [x,z]=pair.pt(u,t);return [x,y,z]}
   views.wings=[-117,122,101,-122,0,99,54]
   views.first=[...apt(44,3,0),...apt(12,9,0),61]
   views.side12=[...apt(14,1.98,-12.13),...apt(14,2.01,-9),74]
   const [hx,hz]=w.academy[4].pt(-20.16,-4.84),[tx,tz]=w.academy[4].pt(-29,-5.2)
   views.lab12=[hx,5.9,hz,tx,5.48,tz,71]
   views.side=[...at(22,1.86,-11.16),...at(12,2.33,-12.2),68]
   views.joint=[...at(14,2.16,-12.13),...at(4,2.27,-11.86),62]
   views.wide=[...at(37.4,4.73,-3.05),...at(16,5.84,0),76]
   const school=w.academy[0]
   const schoolPoint=(u,y,t)=>{const [x,z]=school.pt(u,t);return [x,y,z]}
   views.trees=[...schoolPoint(35,2.17,3.31),...schoolPoint(45,1.87,4.95),70]
   const side=l.porch[0],u=l.W/2+side.d
   views.returnDoor=[...at(u+.32,1.95,side.t-2.71),...at(u,2.101,side.t+.24),79]
   views.counter=[-.46,5.21,74.16,-5,4.954,68.43,66]
   views.aisle=[8.24,4.895,73.55,10.09,4.416,69.39,64]
   views.gates=[3,5.06,45,3,6.38,29,67]
   views.foyer=[...at(25,2.23,0),...at(14,4.83,0),71]
   views.stacks=[8.66,5.03,72,24,4.89,61,67]
   views.atrium=[3,5.02,35.23,3,11,67,77]
   views.hall=[3,5.07,60.2,3,5.56,75,61]
   views.read=[-10,4.93,61,-18,5.3,44,69]
   views.stadium=[59,2.25,-209,56,5.4,-241,67]
   views.court=[49,2.3,-225,69,7.39,-235,74]
   views.mascot=[4.9,1.25,111.9,3,.857,110,41]
   if(k==='mascot'){s.campus.skin=4;Object.assign(s.hero,{x:3,z:110,y:0,yaw:Math.PI})}
   const a=views[k];s.peace=true;s.paused=false;if(k==='crowd')for(let j=0;j<215;j++)s.step(.035,{f:0,r:0})
   c.position.set(...a);c.lookAt(...a.slice(3));c.fov=a[6];c.updateProjectionMatrix()
   g.cast.show(s,.05,c.position);g.cast.player.node.visible=false
   document.getElementById('playHUD').hidden=true
   g.events.tick(s,.04,4,c.position)
   g.visual.update(c.position,0,4);g.engine.shade(c.position.x,c.position.z,true)
   g.engine.renderer.render(g.engine.scene,c)
  },k)
  await capture(k)
 }
}).catch(e=>{console.error(e.message?.slice(0,480));process.exitCode=1})
