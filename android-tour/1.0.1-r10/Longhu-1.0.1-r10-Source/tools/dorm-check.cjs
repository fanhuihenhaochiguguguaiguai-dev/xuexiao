const run=require('./shots.cjs')
run(async({p,capture,act})=>{
 await act('confirm')
 for(const k of process.argv.slice(2)){
  await p.evaluate(k=>{
   const g=testGame,s=g.sim,c=g.camera,h=g.world.houses[6]
   let {x,z,height}=h,r=h.rooms[2],up=height+.48
   const h5=g.world.academy[0]
   const roomView=(id,n,u=5.97,v=1.01,tx=-4,tz=4.16,fov=61)=>{
    const {x,z,a}=h5.rooms[id-1],y=.48+3.73*(n-1)
    const pt=(u,h,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y+h,z-u*Math.sin(a)+v*Math.cos(a)]
    return [...pt(u,1.58,v),...pt(tx,1.26,tz),fov]
   }
   const can=g.world.canteens[0], [fx,fz]=can.pt(0,-3.25),[tx,tz]=can.pt(-1.35,-11)
   const gallery=(u,Y,d,U,H,D)=>{
    const {pt}=g.world.galleryStair
    const [a,b]=pt(u,d),[c,e]=pt(U,D)
    return [a,Y,b,c,H,e,60]
   }
   const views={
    upper14:[...can.pt(-11.42,5*-1).slice(0,1),6.45,can.pt(-11.42,-5)[1],tx,6.19,tz,66],
    overhead14:[-83.65,5.88,100,-81.06,5.84,140,70],
    spring:[-7,2.1,191,-7,6,108,60],autumn:[-7,2.1,191,-7,6,108,60],sunset:[-7,2.1,191,-7,6,108,60],
    atrium14:[3,5.05,63,2.5,15.5,42,75],
    bridges:[-35,52,139,-131,3,100,59],gym14:[56,2.4,-208,56,3.31,-244,73],
    winter:[-7,3,112,2,11,59,62],lift:[x+17.5,1.98,z-.6,x+17.5,2,z+3,68],
    route14:[-66,2,115,-86,2,110,61],parcel14:[-201,1.74,-74,-209,1.71,-75,61],
    exterior:[x-11,1.81,z-.3,x+1,2.14,z,51],
    storeystairs:gallery(-10,2.6,14,3.42,3,8.97),
    gallery2:gallery(7.86,6.47,5.36,-10,6.15,4.661),
    rack13:[214,1.69,-48,228,1.61,-59,53],dining13:[-1,8,-56,21,5,-59,55],
    gymfront:[52,20,-139,56,8,-231,35],fanli:[-25,3,-76,-11,1.87,-76,42],kong:[37,2,106,37,2.5,96,34],lake13:[-92,66,-93,-13,0,-62,48],
    teach:roomView(1,6),lab:roomView(4,1,5.91,1.92),lecture:roomView(5,3,5.9,6.8,-5,3.1),study:roomView(8,1,5.64,.83,-3.4,6.9),
    sign:roomView(1,6,-4.59,-1.85,-4.54,0,54),
    hall:roomView(1,6,-7,-1.53,4,-1.48,60),
    entry:[h5.x,1.87,h5.z+18,h5.x,3.45,h5.z,67],
    doorno:[r.x-.63,up+1.61,r.z-.34,r.x-.57,up+1.616,r.z+1.2,59],
    gym:[14,8,-172,55,10,-228,48],northpark:[85,76,-230,68,0,-136,55],
    park:[-14,3,-72,-24,2,-36,60],plaza:[3,62,235,11,0,148,60],street:[76,4,62,102,4,26,60],
    dininginside:[39.9,1.66,-53.11,31.6,1.476,-66,63],dininghall:[fx,1.66,fz,tx,1.46,tz,62],south:[180,2,322,184,3.4,298,60],
    west:[-223.8,1.73,-42.8,-215,2.9,-42,65],
    parcel:[-201.2,1.64,-52,-211,2.5,-66,58],
    gate:[0,3.7,326,0,5,254,47],
    library:[1,4,144,3,19,64,45],
    dining:[10,2,-18,42,9,-47,54],
    canal:[-46,2.1,96,-46,.76,41,56],
    door:[x-8,1.65,z+.56,x,2.5,z,57],
    lobby:[x+1,2.06,z,x+12,1.85,z,65],
    stair:[x+11.6,2.08,z-.61,x+12.19,2.36,z+5.5,65],
    corridor:[x+17.82,up+1.58,z,x+33,up+1.28,z,64],
    room:[r.x,up+1.58,r.z+1.61,r.x,up+1.33,r.z+6.09,68],
    laundry:[x+11.737,2.06,z-1.59,x+11.737,1.61,z-7.04,65],
    bath:[r.x-.33,up+1.6,r.z+6.41,r.x+1.6,up+1.01,r.z+7.98,67],
    desk:[r.x-.465,up+1.627,r.z+3.38,r.x+1.38,up+1.15,r.z+4.022,68],
    passage:[13,1.67,-15,45,5,-52,60]
   }
   s.peace=true;s.paused=false
   g.cast.show(s,.05,c.position);g.cast.player.node.visible=false
   document.getElementById('playHUD').hidden=true
   g.events.tick(s,.04,4,c.position)
   const a=views[k]
   c.position.set(...a);c.lookAt(...a.slice(3));c.fov=a[6];c.updateProjectionMatrix()
   if(k==='spring'||k==='autumn'||k==='sunset')Object.assign(s.campus,{season:k==='spring'?0:2,time:k==='sunset'?1:0,weather:0,snow:0})
   if(k==='winter'&&s.campus){s.peace=true;Object.assign(s.campus,{season:3,time:2,weather:1,snow:1})}g.visual.update(c.position,0,4);g.engine.renderer.render(g.engine.scene,c)
  },k)
  await capture(k)
 }
}).catch(e=>{console.error(e.message?.slice(0,420));process.exitCode=1})
