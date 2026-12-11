import {Entity,Color,Vec3,FOG_LINEAR,TONEMAP_FILMIC,ASPECT_MANUAL} from 'playcanvas';
// Shared by the webpage and the engine regression check. No browser-only APIs.
export function createCampusScene(app){
 app.scene.ambientLight.set(.50,.55,.59);
 // Engine 2 exposes a read-only FogParams object, not a string setter.
 app.scene.fog.type=FOG_LINEAR;app.scene.fog.color.set(.66,.78,.85);app.scene.fog.start=500;app.scene.fog.end=2000;
 const camera=new Entity('CampusCamera');camera.addComponent('camera',{clearColor:new Color(.66,.79,.88),fov:55,nearClip:.25,farClip:6000,toneMapping:TONEMAP_FILMIC});app.root.addChild(camera);
 const sun=new Entity('CampusSun');sun.addComponent('light',{type:'directional',color:new Color(1,.94,.82),intensity:1.8,castShadows:true,shadowDistance:450,shadowResolution:1024,shadowBias:.035,normalOffsetBias:.15});sun.setEulerAngles(48,135,0);app.root.addChild(sun);return {camera,sun};
}
export function collectBounds(world,prefix=''){
 let result=null;for(const component of world.findComponents('render')){if(prefix&&!component.entity.name.startsWith(prefix))continue;for(const instance of component.meshInstances){if(result)result.add(instance.aabb);else result=instance.aabb.clone();}}
 if(!result)throw new Error('No campus meshes attached');return result;
}
export function preset(data,name,bounds,photoBounds,aspect){
 const b=data.buildings.find(b=>b.kind===name);if(name==='overview'||!b){const radius=bounds.halfExtents.length(),v=55*Math.PI/180,h=2*Math.atan(Math.tan(v/2)*aspect);return {target:bounds.center.clone(),yaw:38,pitch:49,distance:radius/Math.sin(Math.min(v,h)/2)*1.06};}
 const library=data.buildings.find(x=>x.kind==='library'),admin=data.buildings.find(x=>x.kind==='admin');let dx=library.center[0]-b.center[0],dz=-(library.center[1]-b.center[1]);let target=new Vec3(b.center[0],b.height*.38,-b.center[1]);
 if(name==='library'){dx=admin.center[0]-b.center[0];dz=-(admin.center[1]-b.center[1]);if(photoBounds)target=photoBounds.center.clone();}
 const horizontal=2*Math.atan(Math.tan(55*Math.PI/360)*aspect),width=name==='library'?84:130,base=name==='library'?74:180,distance=Math.max(base,width/(2*Math.tan(horizontal/2))*1.18);return {target,yaw:Math.atan2(dx,dz)*180/Math.PI,pitch:name==='library'?Math.asin(Math.max(-.7,(2-target.y)/distance))*180/Math.PI:25,distance};
}
export function applyOrbit(camera,state){const a=state.yaw*Math.PI/180,p=state.pitch*Math.PI/180;camera.setPosition(state.target.x+state.distance*Math.cos(p)*Math.sin(a),Math.max(1.75,state.target.y+state.distance*Math.sin(p)),state.target.z+state.distance*Math.cos(p)*Math.cos(a));camera.lookAt(state.target);}
export function applyAspect(camera,width,height){camera.camera.aspectRatioMode=ASPECT_MANUAL;camera.camera.aspectRatio=Math.max(1,width)/Math.max(1,height);}
