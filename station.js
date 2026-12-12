import * as T from './vendor/three.js';
import {C,group,box,tube,beam,ring,ball,bake,graphic,panel,paint} from './mesh.js';
import {W,D,boxes} from './match.js';
const {white,orange,steel,metal,black,dark,ice,blue}=C;
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const signs=new Map();
function stencil(text,color='#f1f4fa',small='POLAR RESEARCH  /  71° N'){
 const id=text+color+small;
 if(!signs.has(id))signs.set(id,graphic(512,256,(c,w,h)=>{
  c.fillStyle=color;c.font='900 183px Arial';c.fillText(text,14,173,474);
  c.fillRect(16,190,468,5);c.font='bold 25px monospace';c.fillText(small,17,229,468);
 }));
 return signs.get(id);
}
const warning=graphic(512,64,c=>{
 c.fillStyle='#101924';c.fillRect(0,0,512,64);c.fillStyle='#f5a42b';
 c.transform(1,0,-.55,1,0,0);
 for(let i=0;i<590;i+=59)c.fillRect(i,0,29,64);
});
function hangar(g,b){
 const {w,d,h,style}=b,primary=style%2?orange:blue;
 box(g,steel,0,h/2,0,w-.2,h,d-.2,.11);
 box(g,black,0,.39,0,w,.78,d,.07);
 box(g,white,0,h-.09,0,w+.08,.19,d+.08,.08,'matte');
 for(const sx of sides)for(const sz of sides){
  const x=sx*(w*.5-.19),z=sz*(d*.5-.19);
  box(g,dark,x,h*.5,z,.4,h-.15,.4,.04);
  box(g,primary,x,h-.98,z,.42,1.39,.42,.03);
  box(g,metal,x,.92,z,.435,.28,.435);
 }
 for(let face=0;face<4;face++){
  const side=group(g);side.rotation.y=face*pi*.5;
  const width=face%2?d:w,z=(face%2?w:d)*.5;
  for(const s of sides){
   box(side,white,s*(width*.25-.04),h*.514,z-.13,width*.5-.46,h-.99,.23,.04);
   box(side,primary,s*(width*.25-.04),h-1.18,z-.006,width*.5-.46,1.1,.044);
  }
  box(side,black,0,h-.395,z-.013,width-.62,.4,.039);
  box(side,metal,0,1,z-.027,width-.81,.065,.052);
  if(face%2===0){
   box(side,dark,-.65,1.98,z,3.89,3.96,.23,.055);
   box(side,steel,-.65,1.79,z+.08,3.41,3.51,.18);
   for(let k=1;k<12;k++)box(side,dark,-.65,k*.294,z+.175,3.41,.021,.018);
   for(const s of sides){
    box(side,primary,s*1.78-.65,1.94,z+.151,.105,3.8,.075);
    box(side,ice,s*1.77-.65,2.95,z+.196,.05,.47,.014,0,'light');
   }
   box(side,black,-.65,4.02,z+.16,2.01,.19,.39,.045);
   box(side,0xf1ffff,-.65,3.97,z+.353,1.83,.073,.012,0,'light');
   panel(side,stencil('0'+style,'#1c3341','FROST  /  '+(32+style)),width*.29,2.94,z+.063,1.57,1.14);
   panel(side,warning,-.65,.38,z+.19,3.32,.175);
   box(side,black,width*.27,1.46,z+.014,.46,.59,.091,.033);
   box(side,ice,width*.27,1.52,z+.07,.29,.18,.026,0,'light');
  }else{
   const length=width*.56;
   box(side,black,-.33,h-2.21,z+.015,length+.29,1.33,.12,.065);
   for(let i=0;i<4;i++){
    const x=-.33+(i-1.5)*length/4;
    box(side,0x244353,x,h-2.2,z+.077,length/4-.063,1.11,.033,0,'glass');
    box(side,0x92bdcf,x,h-1.68,z+.101,length/4-.1,.035,.012);
   }
   for(let k=0;k<3;k++){
    tube(side,k===1?primary:metal,0,.85+k*.257,z+.04,.096,width-.68,'x');
    for(const s of sides)box(side,dark,s*(width*.35),.85+k*.257,z+.064,.14,.25,.22);
   }
   panel(side,stencil('N '+style,'#152b3a','ELEVATION   /    4880'),1,2.15,z+.074,2.39,1.07);
  }
  for(let k=0;k<7;k++)box(side,dark,(k-3)*.21,h-.39,z+.015,.102,.18,.036);
 }
 box(g,dark,0,h+.43,0,w*.45,.83,d*.35,.06);
 for(let i=-2;i<=2;i++)box(g,metal,0,h+.45+i*.12,d*.176,w*.41,.046,.053);
 for(const s of sides){
  tube(g,black,s*(w*.5-.5),h+.35,0,.034,.74);
  tube(g,0xff5c29,s*(w*.5-.5),h+.77,0,.075,.14,'y',10,'light');
 }
}
function container(g,b){
 let {w,d,h,type,style}=b;
 if(w<d){g.rotation.y=pi*.5;[w,d]=[d,w]}
 const color=type==='case'?0x465664:style?0xc35b22:0x2d6a84;
 box(g,color,0,h*.5,0,w-.095,h-.095,d-.095,.075);
 for(const s of sides)for(const y of [.095,h-.095]){
  box(g,dark,0,y,s*(d*.5-.064),w,.195,.14,.021);
  box(g,dark,s*(w*.5-.064),y,0,.14,.195,d,.021);
 }
 for(const a of sides)for(const s of sides){
  const x=s*(w*.5-.103),z=a*(d*.5-.103);
  box(g,dark,x,h*.5,z,.204,h,.204,.027);
  for(const y of [.18,h-.18])box(g,metal,x,y,z,.228,.27,.227,.015);
 }
 for(const s of sides){
  const side=group(g);side.rotation.y=s===1?0:pi;
  if(type==='pod'){
   for(let i=0;i<14;i++)box(side,color,(i-6.5)*.39,h*.5,d*.5-.052,.216,h-.48,.101,.018);
   box(side,0x243442,-1.12,h*.58,d*.5,2.87,1.16,.048);
   panel(side,stencil(style?'GRID':'VALE'),-1.12,h*.58,d*.5+.027,2.38,.97);
   for(const f of sides){
    box(side,steel,w*.5-.038,h*.5,f*d*.223,.048,h-.42,d*.423);
    tube(side,metal,w*.5,h*.5,f*d*.147,.041,h-.33);
   }
  }else{
   for(let i=0;i<2;i++){
    const p=group(side);p.rotation.y=i*pi/2;const width=i?d:w,z=(i?w:d)*.5;
    box(p,black,0,h/2,z-.017,width-.48,h-.48,.056,.033);
    box(p,color,0,h/2,z+.006,width-.57,h-.56,.056,.029);
    for(const f of sides)box(p,metal,f*width*.25,h/2,z+.038,.103,h*.79,.07).rotation.z=f*.38;
    box(p,orange,0,h*.58,z+.057,.43,.175,.067,.02);
    box(p,black,0,h*.58,z+.093,.29,.067,.025);
   }
  }
 }
 box(g,0xc5d3dd,0,h-.038,0,w-.215,.076,d-.19,.03,'matte');
}
function mast(g,x,y,z,h){
 const m=group(g,x,y,z),count=8;
 for(let k=0;k<count;k++){
  const low=h*k/count,high=low+h/count,w=.74-k*.07,color=k%3===1?white:orange;
  for(const s of sides)for(const t of sides){
   beam(m,color,[s*w,low,t*w],[s*(w-.07),high,t*(w-.07)],.063);
   beam(m,steel,[s*w,low,t*w],[-s*w,low,t*w],.044);
   beam(m,color,[s*w,low,t*w],[-s*(w-.07),high,t*(w-.07)],.033);
  }
 }
 tube(m,black,0,h+1,0,.036,2);
 ball(m,0xff5122,0,h+2,0,.11,.15,.11,'light');
}
function radar(g,x,y,z,angle){
 const ringBase=group(g,x,y,z);ringBase.rotation.y=angle;
 tube(ringBase,steel,0,.7,0,.62,1.4,'y',12,'alloy',.41);
 box(ringBase,orange,0,1.7,0,1.35,.69,.75,.06);
 const dish=group(ringBase,0,2.44,0);dish.rotation.x=-.69;
 const p=[];
 for(let j=0;j<=9;j++){const r=j*.32;p.push(new T.Vector2(r,.144*r*r))}
 const surface=new T.LatheGeometry(p,32);
 for(const f of [0,1]){
  const part=new T.Mesh(surface,new T.MeshStandardMaterial({color:f?0x8396a1:0xdde8ee,side:f?T.FrontSide:T.BackSide}));
  part.rotation.x=pi/2;part.castShadow=true;dish.add(part);
 }
 ring(dish,metal,0,0,1.2,2.88,.065);
 for(let i=0;i<16;i++){
  const t=i*pi/8,dx=Math.cos(t),dy=Math.sin(t);
  if(i%4===0)beam(dish,steel,[2.78*dx,2.78*dy,1.13],[0,0,3.02],.042);
  for(let j=0;j<5;j++){
   const u=j*.574,v=u+.574;
   beam(dish,steel,[u*dx,u*dy,.144*u*u-.04],[v*dx,v*dy,.144*v*v-.04],.028);
  }
 }
 tube(dish,orange,0,0,2.99,.22,.58,'z');
}
function hub(g){
 box(g,dark,0,2.04,0,5.03,4.08,5.03,.21);
 for(let i=0;i<4;i++){
  const s=group(g);s.rotation.y=i*pi/2;
  box(s,steel,0,2,2.5,4.2,3.24,.14);
  for(const f of sides){
   box(s,white,f*1.92,2,2.51,.42,3.97,.245,.055);
   box(s,ice,f*1.92,2.47,2.64,.059,1.56,.02,0,'light');
   box(s,orange,f*2.35,2,2.33,.47,4.13,.47,.061);
  }
  box(s,black,0,2.3,2.579,3.3,1.75,.04);
  panel(s,stencil('P / 0','#e7ebee','CENTRAL   //   RELAY'),0,2.3,2.609,2.84,1.32);
  for(let j=0;j<5;j++)box(s,black,0,.36+j*.142,2.57,3.12,.081,.05);
 }
 tube(g,black,0,4.29,0,2.38,.41,'y',24);
 tube(g,ice,0,4.58,0,1.66,.35,'y',24,'light');
 tube(g,metal,0,4.84,0,2.06,.25,'y',24);
 for(let i=0;i<12;i++){
  const t=i*tau/12;
  box(g,steel,Math.sin(t)*1.81,4.65,Math.cos(t)*1.81,.196,.71,.35).rotation.y=t;
 }
}
function barricade(g,b){
 box(g,steel,0,.565,0,b.w,1.06,1.02,.075);
 box(g,white,0,1.03,0,b.w,.14,1.13,.044);
 for(const s of sides){
  box(g,dark,s*1.87,.55,0,.31,1.1,1.16,.021);
  panel(g,warning,0,.68,s*.52,3.26,.215,s===1?0:pi);
 }
}
function deck(scene,ground){
 ground.wrapS=ground.wrapT=T.RepeatWrapping;
 ground.repeat.set(9,11);ground.anisotropy=8;
 const floor=new T.Mesh(new T.PlaneGeometry(2*W,2*D),new T.MeshStandardMaterial({map:ground,roughness:.78,metalness:.12}));
 floor.rotation.x=-pi/2;floor.receiveShadow=true;scene.add(floor);
 const g=group(scene);
 const stripe=(x,z,w,d,c=0xffa520,angle=0)=>box(g,c,x,.006,z,w,.012,d,0,'matte').rotation.y=angle;
 for(const s of sides){
  for(const x of [3.58,20]){
   stripe(x*s,0,.115,59);
   stripe(x*s+s*.26,0,.046,59,white);
  }
  for(const z of [5.73,10.49,21.98,28.9]){
   stripe(0,z*s,39.87,.108,z===28.9?orange:white);
   for(const t of sides)for(let j=0;j<7;j++)stripe(t*(16+.51*j),z*s-s*.53,.22,.78,white,-.55);
  }
  for(let j=-9;j<10;j++)stripe(2.79*s,3*j,.14,1.45,white);
  for(const z of [7.2,15.4,16.1,22.45,23.1]){
   stripe(s*.69,z,.28,1.7,white,s*.99);
   stripe(-s*.69,-z,.28,1.7,white,s*.99);
  }
 }
 bake(g);for(const p of g.children)p.castShadow=false;
 const shade=graphic(128,128,(c,w,h)=>{
  for(let i=0;i<19;i++){c.fillStyle='rgba(6,16,32,.055)';c.fillRect(i,i,w-i*2,h-i*2)}
 });
 for(const b of boxes){
  const m=panel(scene,shade,b.x,.018,b.z,b.w+1.21,b.d+1.21,0,true);
  m.rotation.x=-pi/2;
 }
}
function perimeter(scene){
 for(let i=0;i<4;i++){
  const g=group(scene);g.rotation.y=pi*.5*i;
  const z=i%2?W:D,half=i%2?D:W,h=i%2?1.58:2.4;
  box(g,dark,0,h*.5,z+.5,half*2+1,h,1);
  box(g,white,0,h-.036,z+.45,half*2+1,.095,1.06,0,'matte');
  for(let x=-half+2;x<=half;x+=4){
   box(g,steel,x,h*.51,z,3.76,h-.46,.06);
   box(g,orange,x,h-.37,z-.048,3.8,.159,.07);
   box(g,white,x-1.88,h*.47,z-.04,.128,h*.89,.119);
   for(let k=0;k<3;k++)box(g,dark,x+.92+k*.245,.58,z-.045,.102,.4,.044).rotation.z=.37;
   if((x+half)%12===2){
    tube(g,black,x,2.85,z+.55,.084,5.7);
    box(g,dark,x,5.73,z+.4,1.28,.45,.31,.05);
    box(g,0xfff3d9,x,5.74,z+.232,1.12,.32,.03,0,'light');
    tube(g,orange,x,4.9,z+.55,.09,.57);
   }
  }
  for(const s of sides){
   const x=s*half*.53;
   tube(g,steel,x,0,z+12,5.2,8,'y',32);
   ball(g,white,x,4,z+12,5.3,5.3,5.3,'matte',24);
   for(let j=0;j<4;j++)tube(g,j===1?orange:metal,x,4-.36*j,z+12,5.43,.235,'y',32);
   if(s===1){
    mast(g,x-8,-1,z+6,17);
    for(let j=-1;j<=1;j+=2)beam(g,dark,[x-8,13,z+6],[x-8+j*6,.3,z+4],.026);
   }
  }
  bake(g,false);
 }
}
export function buildStation(scene,{sky,ground,metal:plate}){
 paint.shell.map=plate;
 const env=sky.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 scene.environment=env;scene.environmentIntensity=.69;
 sky.wrapS=T.MirroredRepeatWrapping;sky.repeat.x=2;sky.offset.x=.49;
 const mountain=new T.Mesh(new T.SphereGeometry(125,72,36),new T.MeshBasicMaterial({
  map:sky,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false
 }));
 mountain.renderOrder=-10;mountain.scale.y=.56;mountain.rotation.y=pi*1.57;scene.add(mountain);
 scene.fog=new T.FogExp2(0xbcd1e4,.012);
 deck(scene,ground);perimeter(scene);
 for(const b of boxes){
  const g=group(scene,b.x,0,b.z);
  if(b.type==='hangar'){
   hangar(g,b);
   if(b.style<=2)radar(g,0,b.h+.84,0,b.x>0?-1.1:1.97);
   if(b.style===3)mast(g,1.6,b.h,1.6,7);
  }else if(b.type==='hub')hub(g);
  else if(b.type==='barrier')barricade(g,b);
  else container(g,b);
  bake(g);
 }
 const tower=group(scene,0,4.93,0);radar(tower,0,0,0,-1.16);bake(tower);
 const flakes=new T.BufferGeometry();
 const pos=Float32Array.from({length:1900*3},(_,i)=>Math.random()*[58,24,62][i%3]-[29,8,31][i%3]);
 flakes.setAttribute('position',new T.BufferAttribute(pos,3));
 const snow=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.028,opacity:.75,transparent:true,depthWrite:false}));
 scene.add(snow);
 return (camera,t)=>{
  mountain.position.set(camera.position.x,27,camera.position.z);
  tower.rotation.y=.23*t;
  snow.position.set(Math.sin(.4*t)*2,3*Math.sin(.27*t),Math.sin(.33*t));
 };
}
