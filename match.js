// X/Z define the deck, Y is height. Graphics and simulation share all solid footprints.
export const W=24,D=30,R=.395,goal=30,duration=240;
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export const boxes=[];
function obstacle(type,x,z,w,d,h,style=0){
 boxes.push({type,x,z,w,d,h,style,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
obstacle('hub',0,0,5.2,5.2,4.1);
for(const sign of [-1,1]){
 obstacle('hangar',sign*15.8,0,6.8,9.6,6.15,sign===1?1:2);
 obstacle('case',sign*8.7,-sign*1.8,2.35,2.35,1.23);
 obstacle('barrier',0,sign*12.9,4.8,1.15,1.1);
 obstacle('pod',sign*6.3,sign*18.6,3,6.2,3.12,1);
 obstacle('case',-sign*5.3,sign*18,2.65,2.65,1.3);
 for(const side of [-1,1]){
  obstacle('hangar',side*14,sign*16,7.4,8.2,5.65,side===sign?3:4);
  obstacle('pod',side*7.6,sign*8.2,6.3,2.75,side===sign?2.82:2.58,side===sign?0:1);
  obstacle('case',side*20.3,sign*8.6,2.45,2.45,side===sign?2.48:1.25);
  obstacle('barrier',side*12,sign*23.9,4.8,1.1,1.13);
  obstacle('case',side*21.7,sign*20.2,2.3,2.3,1.24);
 }
}
const walls=[...boxes,{x0:-W-1,x1:-W,z0:-D,z1:D,h:1.58},{x0:W,x1:W+1,z0:-D,z1:D,h:1.58},
 {z0:-D-1,z1:-D,x0:-W,x1:W,h:2.4},{z0:D,z1:D+1,x0:-W,x1:W,h:2.4}];
const overlap=(b,x,z,r)=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r;
export function floorAt(x,z,r=R){
 let y=0;for(const b of boxes)if(overlap(b,x,z,r))y=Math.max(y,b.h);return y;
}
export function move(a,dx,dz){
 const steps=Math.ceil(Math.hypot(dx,dz)/.19);
 for(let j=0;j<steps;j++){
  let x=clamp(a.x+dx/steps,-W+R,W-R),z=clamp(a.z+dz/steps,-D+R,D-R);
  for(const b of boxes)if(a.y+.001<b.h&&overlap(b,x,a.z,R))x=dx>0?b.x0-R:b.x1+R;
  for(const b of boxes)if(a.y+.001<b.h&&overlap(b,x,z,R))z=dz>0?b.z0-R:b.z1+R;
  a.x=x;a.z=z;
 }
}
function intersect(o,v,x0,x1,y0,y1,z0,z1){
 const ix=1/(v.x||1e-9),iy=1/(v.y||1e-9),iz=1/(v.z||1e-9);
 const x=(x0-o.x)*ix,X=(x1-o.x)*ix,y=(y0-o.y)*iy,Y=(y1-o.y)*iy,z=(z0-o.z)*iz,Z=(z1-o.z)*iz;
 const near=Math.max(0,Math.min(x,X),Math.min(y,Y),Math.min(z,Z));
 return near<=Math.min(Math.max(x,X),Math.max(y,Y),Math.max(z,Z))?near:Infinity;
}
export function wallDistance(o,v){
 let t=v.y<0?-o.y/v.y:Infinity;
 for(const b of walls)t=Math.min(t,intersect(o,v,b.x0,b.x1,0,b.h,b.z0,b.z1));
 return t;
}
export function eye(a){return {x:a.x,y:a.y+1.75*a.stance,z:a.z}}
export function direction(yaw,pitch=0){
 return {x:-Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)};
}
export function visible(a,b){
 const p=eye(a);
 return wallDistance(p,{x:b.x-p.x,y:b.y+b.stance*1.48-p.y,z:b.z-p.z})>=1;
}
export function trace(units,a,dir){
 const origin=eye(a);
 let distance=Math.min(86,wallDistance(origin,dir)),victim=null,critical=false;
 for(const b of units){
  if(b.team===a.team||b.hp<=0)continue;
  for(const [bottom,top,width] of [[.04,.93,.242],[.93,1.665,.334],[1.665,1.985,.173]]){
   const t=intersect(origin,dir,b.x-width,b.x+width,b.y+bottom*b.stance,b.y+top*b.stance,b.z-width,b.z+width);
   if(t<distance){distance=t;victim=b;critical=bottom>1.6}
  }
 }
 return {victim,critical,distance,end:{x:origin.x+dir.x*distance,y:origin.y+dir.y*distance,z:origin.z+dir.z*distance}};
}
// One-meter navigation grid with corner-safe, four-way connections.
const cols=W*2,rows=D*2,points=[];
for(let i=0;i<cols*rows;i++){
 const x=i%cols-W+.5,z=Math.floor(i/cols)-D+.5;
 if(!floorAt(x,z,R+.06))points[i]={x,z,id:i,links:[]};
}
for(const p of points)if(p){
 for(const i of [p.id-1,p.id+1,p.id-cols,p.id+cols]){
  const q=points[i];if(q&&Math.abs(q.x-p.x)<=1)p.links.push(i);
 }
}
function closest(a){
 const cell=points[clamp(Math.floor(a.z+D),0,rows-1)*cols+clamp(Math.floor(a.x+W),0,cols-1)];
 if(cell)return cell;
 let best,d=Infinity;
 for(const p of points)if(p){
  const f=(p.x-a.x)**2+(p.z-a.z)**2;
  if(f<d){best=p;d=f}
 }
 return best;
}
const prev=new Int32Array(cols*rows),queue=new Int32Array(cols*rows);
export function path(a,b){
 const start=closest(a).id,goal=closest(b).id;
 let head=0,end=1;queue[0]=start;prev.fill(-1);prev[start]=start;
 while(head<end&&prev[goal]===-1){
  const p=points[queue[head++]];
  for(const i of p.links)if(prev[i]===-1){prev[i]=p.id;queue[end++]=i}
 }
 const result=[];
 if(prev[goal]<0)return result;
 for(let i=goal;i!==start;i=prev[i])result.push(points[i]);
 return result.reverse();
}
export const kits=[
 {name:'霜脉',code:'FLUX 27',capacity:30,interval:.108,charge:1.32,color:0x5efbff},
 {name:'熔环',code:'ARC 09',capacity:9,interval:.56,charge:1.68,color:0xff972f}
];
const names=['你','云雀','极光','霁月','灰狼','火狐','蝰蛇','余烬'];
const startX=[0,-19.3,6.7,17.2,-6.6,13.2,-13.2];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const random=()=>Math.random()-.5;
export function aimAt(a,b){
 return {yaw:Math.atan2(a.x-b.x,a.z-b.z),pitch:Math.atan2(b.y+1.42*b.stance-eye(a).y,distance(a,b))};
}
export class Match{
 constructor(event=()=>{}){
  this.event=event;this.time=0;this.score=[0,0];this.done=false;
  this.units=names.map((name,id)=>({name,id,team:id>>2,kills:0,deaths:0,streak:0}));
  this.player=this.units[0];
  for(const a of this.units)this.spawn(a,true);
 }
 spawn(a,first=false){
  const sign=a.team?-1:1;
  let x=startX[a.id%4]*sign,z=sign*(26.9-(a.id%2)*1.1);
  if(!first){
   let best=-Infinity;
   for(const v of startX){
    const p={x:v,z};
    let score=Math.random()*2;
    for(const u of this.units)if(u!==a&&u.hp>0){
     const d=distance(u,p);
     if(d<2)score-=50;
     if(a.team!==u.team)score-=Math.max(0,22-d)+(visible(u,{...p,y:0,stance:1})?6:0);
    }
    if(score>best){best=score;x=v}
   }
  }
  Object.assign(a,{x,z,y:0,vx:0,vy:0,vz:0,stance:1,yaw:a.team?Math.PI:0,pitch:0,hp:100,
   ammo:[30,9],kit:0,next:0,charge:0,spawnUntil:first?0:this.time+1.6,lastDamage:-10,slide:0,slideReady:0,
   target:null,think:0,route:[],switchUntil:0,focus:false,strafe:a.id%2?1:-1,dodge:0,trigger:0,burst:0});
 }
 recharge(a=this.player){
  if(a.hp<=0||a.charge||a.ammo[a.kit]===kits[a.kit].capacity)return;
  a.charge=this.time+kits[a.kit].charge;
  if(!a.id)this.event('charge',a);
 }
 swap(){
  const a=this.player;if(a.hp<=0||this.time<a.switchUntil)return;
  a.kit=1-a.kit;a.charge=0;a.switchUntil=this.time+.24;a.next=Math.max(a.next,a.switchUntil);
  this.event('swap',a);
 }
 damage(a,b,value,critical){
  if(b.hp<=0||this.time<b.spawnUntil||this.done)return;
  b.hp=Math.max(0,b.hp-value);b.lastDamage=this.time;
  this.event('hit',{a,b,critical,value});
  if(b.hp>0)return;
  b.deaths++;b.streak=0;b.revive=this.time+2.75;b.charge=0;a.kills++;a.streak++;this.score[a.team]++;
  this.event('out',{a,b,critical});
  if(this.score[a.team]>=goal)this.finish();
 }
 emit(a){
  const k=kits[a.kit];
  if(a.next>this.time||a.charge||a.hp<=0||this.done)return;
  if(!a.ammo[a.kit]){this.recharge(a);return}
  a.ammo[a.kit]--;a.spawnUntil=0;a.next=this.time+(a.id?.185+Math.random()*.055:k.interval);
  if(a.id&&++a.burst>=5){a.next+=.54;a.burst=0}
  const count=a.kit?7:1;
  const spread=a.id?.077:a.focus?.055:.085;
  for(let i=0;i<count;i++){
   const r=i===0&&!a.id?0:spread*(a.id?Math.random():1);
   const angle=a.id?Math.random()*6.28:i*Math.PI/3;
   const dir=direction(a.yaw+Math.cos(angle)*r,a.pitch+Math.sin(angle)*r);
   const hit=trace(this.units,a,dir);
   this.event('beam',{a,...hit,first:i===0});
   if(hit.victim){
    const power=a.id?13:a.kit?19:27;
    this.damage(a,hit.victim,Math.round(power*(hit.critical?1.55:1)),hit.critical);
   }
  }
  if(!a.ammo[a.kit])this.recharge(a);
 }
 control(c,dt){
  const a=this.player,now=this.time;
  const grounded=a.y<=floorAt(a.x,a.z)+.001;
  a.focus=!!c.aim&&!a.charge;
  const run=c.sprint&&!a.focus&&!c.fire&&c.forward>0;
  if(c.slide&&grounded&&now>=a.slideReady){
   a.slide=now+.54;a.slideReady=now+1.4;
   a.sx=-Math.sin(a.yaw);a.sz=-Math.cos(a.yaw);this.event('slide',a);
  }
  if(c.jump&&grounded){a.vy=7.8;a.slide=0;this.event('jump',a)}
  const sliding=a.slide>now;
  a.stance+=((sliding?.54:c.duck?.61:1)-a.stance)*(1-Math.exp(-dt*20));
  const speed=(a.focus?3.7:run?9.2:c.duck?3.1:6.1)/Math.max(1,Math.hypot(c.forward,c.right));
  const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw),f=1-Math.exp(-dt*(grounded?26:7));
  a.vx+=((sliding?a.sx*(7+9*(a.slide-now)):(c.right*cos-c.forward*sin)*speed)-a.vx)*f;
  a.vz+=((sliding?a.sz*(7+9*(a.slide-now)):(-c.right*sin-c.forward*cos)*speed)-a.vz)*f;
  a.vy-=19*dt;
  a.y+=a.vy*dt;
  const ground=floorAt(a.x,a.z);
  if(a.y<=ground){a.y=ground;a.vy=0}
  move(a,a.vx*dt,a.vz*dt);
  if(c.fire)this.emit(a);
  c.jump=false;c.slide=false;
 }
 bot(a,dt){
  const now=this.time;
  if(now>=a.think||a.target?.hp<=0){
   a.think=now+.15+Math.random()*.085;
   let near=Infinity,next=null;
   for(const b of this.units)if(a.team!==b.team&&b.hp>0&&b.spawnUntil<now){
    const d=distance(a,b);
    if(d<near&&d<37&&visible(a,b)){near=d;next=b}
   }
   if(next!==a.target)a.trigger=now+.32+Math.random()*.23;
   a.target=next;
   if(!next&&(!a.route.length||now>=a.repath)){
    const foes=this.units.filter(b=>b.team!==a.team&&b.hp>0).sort((l,r)=>distance(a,l)-distance(a,r));
    let goal=foes[0]||{x:0,z:0};
    if(now<5)goal={x:[-4,-21,4,21][a.id%4]*(a.team?-1:1),z:0};
    a.route=path(a,goal);a.repath=now+1.1+Math.random()*.5;
   }
  }
  let dx=0,dz=0;
  const b=a.target;
  if(b){
   const d=distance(a,b)||1;
   const t=aimAt(a,b),delta=t.yaw-a.yaw;
   a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*10));
   a.pitch+=(t.pitch-a.pitch)*(1-Math.exp(-dt*11));
   if(now>a.dodge){a.strafe*=-1;a.dodge=now+1.1+Math.random()*1.22}
   const f=d>16?3.2:d<5?-2.2:.48;
   dx=((b.x-a.x)*f-(b.z-a.z)*a.strafe*2.1)/d;
   dz=((b.z-a.z)*f+(b.x-a.x)*a.strafe*2.1)/d;
   if(now>a.trigger&&Math.cos(delta)>.985&&visible(a,b))this.emit(a);
   a.repath=now;
  }else{
   while(a.route.length&&distance(a,a.route[0])<.37)a.route.shift();
   const p=a.route[0];
   if(p){
    const d=distance(a,p);dx=(p.x-a.x)*4.9/d;dz=(p.z-a.z)*4.9/d;
    const delta=Math.atan2(-dx,-dz)-a.yaw;
    a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14));
   }
   a.pitch*=.9;
  }
  a.vx=dx;a.vz=dz;move(a,dx*dt,dz*dt);
 }
 step(c,dt){
  if(this.done)return;
  this.time+=dt;
  for(const a of this.units){
   if(this.done)break;
   if(a.hp<=0){
    if(this.time>=a.revive){this.spawn(a);this.event('spawn',a)}
    continue;
   }
   if(a.charge&&this.time>=a.charge){a.ammo[a.kit]=kits[a.kit].capacity;a.charge=0}
   if(this.time-a.lastDamage>4)a.hp=Math.min(100,a.hp+dt*19);
   if(a.id)this.bot(a,dt);else this.control(c,dt);
  }
  for(const a of this.units)for(const b of this.units){
   if(a.id>=b.id||a.hp<=0||b.hp<=0||Math.abs(a.y-b.y)>1.2)continue;
   const d=distance(a,b);
   if(d>=R*2)continue;
   const f=(R*2-d)*.5,x=d?(b.x-a.x)/d:1,z=d?(b.z-a.z)/d:0;
   move(a,-f*x,-f*z);move(b,f*x,f*z);
  }
  if(this.time>=duration)this.finish();
 }
 finish(){if(!this.done){this.done=true;this.event('finish',this)}}
}
