import * as T from './vendor/three.js';
import {mech,device} from './models.js';
import {graphic} from './mesh.js';
import {buildStation} from './station.js';
import {kits,eye,clamp,visible} from './match.js';

const {lerp,damp}=T.MathUtils;
function illuminate(scene,shadows){
 const sun=new T.DirectionalLight(0xffe4c1,3.1);sun.position.set(-29,40,-24);
 scene.add(sun,new T.HemisphereLight(0xdceeff,0x8da2bd,1.29));
 if(shadows){
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-40,right:40,bottom:-39,top:39,near:.5,far:114});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.043;sun.shadow.bias=-.00016;
 }else{
  sun.position.set(-2,3,.8);
  const rim=new T.DirectionalLight(0xa4dcff,2.3);rim.position.set(2,0,-2);scene.add(rim);
 }
}
export async function createView(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 const world=new T.Scene(),hands=new T.Scene();
 const cam=new T.PerspectiveCamera(70,1,.046,220),lens=new T.PerspectiveCamera(60,1,.012,5);
 const art={},loader=new T.TextureLoader();
 await Promise.all(['sky','metal','ground'].map(async name=>{
  const map=await loader.loadAsync('./art/'+name+'.webp');
  map.colorSpace=T.SRGBColorSpace;art[name]=map;
 }));
 illuminate(world,true);illuminate(hands,false);
 const animate=buildStation(world,art);
 hands.environment=world.environment;hands.environmentIntensity=.85;
 const guns=kits.map((_,i)=>device(!!i));for(const gun of guns)hands.add(gun.root);
 const units=Array.from({length:8},(_,i)=>{
  const actor=mech(i>>2);world.add(actor.root);return actor;
 });
 const glow=graphic(64,64,(c,w,h)=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.2,'#ffffffb0');g.addColorStop(.47,'#ffffff41');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 const blob=new T.MeshBasicMaterial({map:glow,color:0x0c1620,transparent:true,depthWrite:false,opacity:.9,toneMapped:false});
 const shadows=units.map(()=>{
  const m=new T.Mesh(new T.PlaneGeometry(1.92,1.42),blob);m.rotation.x=-Math.PI/2;world.add(m);return m;
 });
 const bolt=new T.CylinderGeometry(1,1,1,5),up=new T.Vector3(0,1,0);
 const pool=Array.from({length:42},()=>{
  const mat=new T.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false});
  const laser=new T.Mesh(bolt,mat);
  const hit=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  laser.visible=hit.visible=false;world.add(laser,hit);return {laser,hit,life:0};
 });
 const flash=new T.PointLight(0x36ddff,0,.95);hands.add(flash);
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({toneMapped:false}),128);
 shards.frustumCulled=false;shards.count=0;world.add(shards);
 const spark=new T.Object3D(),particles=[];
 function burst({b}){
  const color=new T.Color(b.team?0xff6437:0x37eaff);
  for(let i=0;i<32;i++){
   const theta=Math.random()*Math.PI*2,v=1+Math.random()*3;
   particles.push({x:b.x,y:b.y+.5+Math.random()*1.36,z:b.z,vx:v*Math.sin(theta),vz:v*Math.cos(theta),
    vy:Math.random()*4,life:.3+Math.random()*.41,color:i%3?color:new T.Color(0xfff5db)});
  }
  if(particles.length>128)particles.splice(0,32);
 }
 function debris(dt){
  shards.count=0;
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.vy-=13*dt;p.life-=dt;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   if(p.life<=0||p.y<=0){particles.splice(i,1);continue}
   spark.position.set(p.x,p.y,p.z);
   spark.rotation.set(i+p.life*8,p.vx+p.life*6,p.vz);
   spark.scale.set(.086*p.life,.225*p.life,.055*p.life);spark.updateMatrix();
   shards.setMatrixAt(shards.count,spark.matrix);shards.setColorAt(shards.count++,p.color);
  }
  if(shards.count){shards.instanceMatrix.needsUpdate=shards.instanceColor.needsUpdate=true}
 }
 let index=0,zoom=0,kick=0,pace=0,phase=0,sway=0;
 function beam({a,end,first}){
  const {laser,hit}=pool[index];pool[index].life=.096;index=(index+1)%pool.length;
  const start=new T.Vector3();
  if(a.id){
   start.set(-.09,-.27,-.65).applyEuler(new T.Euler(a.pitch,a.yaw,0,'YXZ')).add(eye(a));
  }else{
   start.set(.13*(1-zoom),-.16+.044*zoom,-1).applyQuaternion(cam.quaternion).add(cam.position);
   if(first)kick=a.kit?1:.64;
  }
  const tint=a.team?0xff471e:kits[a.kit].color;
  laser.material.color.setHex(tint);hit.material.color.setHex(tint);
  hit.position.copy(end).lerp(start,.004);
  laser.position.copy(start).lerp(end,.5);
  const v=new T.Vector3().subVectors(end,start),width=a.kit?.011:.017;
  laser.scale.set(width,v.length(),width);laser.quaternion.setFromUnitVectors(up,v.normalize());
  hit.visible=laser.visible=true;
 }
 let ratio=1;
 function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2500000/(w*h)))*ratio);
  renderer.setSize(w,h,false);
  lens.aspect=cam.aspect=w/h;lens.fov=w/h<.9?72:59;
  lens.updateProjectionMatrix();cam.updateProjectionMatrix();
 }
 resize();
 let slow=0;
 function adjust(dt){
  if(dt>.034)slow++;else slow=Math.max(0,slow-2);
  if(slow>26&&ratio>.62){ratio*=.8;resize();slow=0}
 }
 function draw(m,dt){
  const a=m.player,t=m.time,alive=a.hp>0;
  debris(dt);
  for(const u of m.units){
   const actor=units[u.id],shadow=shadows[u.id];
   actor.root.visible=u.id>0&&u.hp>0;shadow.visible=actor.root.visible;
   if(!actor.root.visible)continue;
   actor.pose(u,dt);shadow.position.set(u.x,u.y+.025,u.z);
  }
  for(const f of pool)if(f.life>0){
   f.life-=dt;
   const left=Math.max(f.life/.096,0);
   f.laser.material.opacity=left;f.hit.material.opacity=left;
   f.hit.scale.setScalar(.96-left*.7);
   if(!left)f.laser.visible=f.hit.visible=false;
  }
  zoom=damp(zoom,alive&&a.focus?1:0,20,dt);
  const speed=Math.hypot(a.vx,a.vz),slide=a.slide>t;
  pace=damp(pace,a.vy||slide?0:Math.min(1,speed/8),12,dt);
  phase+=dt*(2+speed*1.5);
  sway=damp(sway,(a.vx*Math.cos(a.yaw)-a.vz*Math.sin(a.yaw))*.006,12,dt);
  const bob=pace*(1-zoom),idle=Math.sin(t*2.6)*.002*(1-zoom);
  const view=eye(a);
  cam.position.set(a.x,alive?view.y+Math.sin(phase*2)*.024*bob:Math.max(a.y+.39,view.y-(t-a.lastDamage)*2.9),a.z);
  cam.rotation.set(a.pitch,a.yaw,-sway*.21-(alive?slide?.043:0:.16),'YXZ');
  cam.fov=(cam.aspect<1?85:70)-24*zoom+4*Math.max(0,pace-.62);cam.updateProjectionMatrix();
  animate(cam,t);
  renderer.clear();renderer.render(world,cam);
  if(!alive)return;
  const gun=guns[a.kit],body=gun.root;
  for(const g of guns)g.root.visible=g===gun;
  const charge=a.charge?Math.sin(Math.PI*(a.charge-t)/kits[a.kit].charge):0;
  const swap=Math.max(0,(a.switchUntil||0)-t)/.24;
  const hip=Math.min(1,lens.aspect/.95);
  body.position.set(lerp(.217*hip,0,zoom)+Math.sin(phase)*.011*bob-sway*.19*(1-zoom)-charge*.036,
   lerp(-.199,a.kit?-.212:-.165,zoom)+idle+Math.sin(phase*2)*.007*bob-charge*.077-swap*.43-(slide?.02:0)-a.vy*.0011,
   lerp(-.706,-.649,zoom)+kick*.044+charge*.049);
  body.rotation.set(.025*(1-zoom)+kick*.065+charge*.29-swap*.55,.172*(1-zoom)+.022*bob*Math.sin(phase)+charge*.28,
   -.042*(1-zoom)-sway-charge*.81+(slide?.17:0),'YXZ');
  gun.update(dt,a.ammo[a.kit],charge,kick);
  flash.color.setHex(kits[a.kit].color);flash.intensity=kick*.25+charge*.07;flash.position.copy(body.position);flash.position.z-=.425;
  kick*=Math.exp(-dt*24);
  renderer.clearDepth();renderer.render(hands,lens);
 }
 const marker=new T.Vector3();
 function project(a,b){
  if(b.hp<=0||!visible(a,b))return;
  marker.set(b.x,b.y+2.16,b.z).project(cam);
  if(marker.z>1||marker.z<0||Math.abs(marker.x)>1||Math.abs(marker.y)>1)return;
  return [(marker.x+1)*innerWidth/2,(1-marker.y)*innerHeight/2];
 }
 return {draw,resize,beam,burst,project,adjust};
}
