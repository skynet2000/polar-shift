import * as T from './vendor/three.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

export const C={
 steel:0x626e7a, dark:0x222d38, black:0x101923, metal:0x9cabb9, white:0xe5ebed,
 orange:0xf46a18, ice:0x24dffa, red:0xff4232, blue:0x157fbd, rubber:0x15212a,
 ivory:0xf4edda, fog:0x9bbdd4
};
const cache=new Map();
function geom(key,fn){
 if(!cache.has(key))cache.set(key,fn());
 return cache.get(key);
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g;
}
export function mesh(g,geo,color,x,y,z,kind='shell'){
 const m=new T.Mesh(geo,color?.isMaterial?color:paint[kind]);
 m.position.set(x,y,z);
 if(!color?.isMaterial)m.userData.tint=color;
 g.add(m);return m;
}
export const paint={
 shell:new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.47}),
 alloy:new T.MeshStandardMaterial({vertexColors:true,metalness:.78,roughness:.29}),
 glass:new T.MeshStandardMaterial({vertexColors:true,metalness:.7,roughness:.14}),
 matte:new T.MeshStandardMaterial({vertexColors:true,metalness:.04,roughness:.83}),
 light:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
};
const cube=new T.BoxGeometry();
export function box(g,color,x,y,z,w,h,d,r=0,kind){
 const geo=r?geom('B'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r)):cube;
 const m=mesh(g,geo,color,x,y,z,kind);if(!r)m.scale.set(w,h,d);return m;
}
export function tube(g,color,x,y,z,r,l,axis='y',sides=12,kind='alloy',end=r){
 const geo=geom('T'+[sides,end/r],()=>new T.CylinderGeometry(end/r,1,1,sides));
 const m=mesh(g,geo,color,x,y,z,kind);
 m.scale.set(r,l,r);
 if(axis==='x')m.rotation.z=-Math.PI/2;
 if(axis==='z')m.rotation.x=Math.PI/2;
 return m;
}
export function beam(g,color,a,b,r,kind='alloy',n=8){
 const u=new T.Vector3(...a),v=new T.Vector3(...b);
 const p=u.clone().lerp(v,.5),m=tube(g,color,p.x,p.y,p.z,r,u.distanceTo(v),'y',n,kind);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
 return m;
}
export function ball(g,color,x,y,z,w,h,d,kind='shell',segments=16){
 const geo=geom('S'+segments,()=>new T.SphereGeometry(1,segments,Math.ceil(segments*.65)));
 const m=mesh(g,geo,color,x,y,z,kind);m.scale.set(w,h,d);return m;
}
export function ring(g,color,x,y,z,r,t,axis='z',kind='alloy',n=32){
 const mat=geom('R'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n));
 const m=mesh(g,mat,color,x,y,z,kind);
 if(axis==='y')m.rotation.x=Math.PI/2;
 if(axis==='x')m.rotation.y=Math.PI/2;
 return m;
}
// Successive octagonal sections define tapered plates and faceted shells.
export function shell(g,color,x,y,z,sections,kind='shell'){
 const pos=[],uv=[];
 const layers=sections.map(([depth,w,h,c,dy=0])=>{
  w/=2;h/=2;c=Math.min(c,w*.97,h*.97);
  return [[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c]].map(([a,b])=>[a,b+dy,depth]);
 });
 function tri(a,b,c){pos.push(...a,...b,...c);uv.push(0,0,1,0,1,1)}
 for(let i=1;i<layers.length;i++){
  const a=layers[i-1],b=layers[i];
  for(let j=0;j<8;j++){
   const k=(j+1)%8;tri(a[j],a[k],b[k]);tri(a[j],b[k],b[j]);
  }
 }
 for(let i=1;i<7;i++){
  const a=layers[0],b=layers.at(-1);tri(a[0],a[i+1],a[i]);tri(b[0],b[i],b[i+1]);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 return mesh(g,geo,color,x,y,z,kind);
}
// Merge rigid pieces by finish. Animated joints remain independent.
export function bake(g,shadow=true){
 g.updateWorldMatrix(true,true);
 const inverse=g.matrixWorld.clone().invert(),byMaterial=new Map(),parts=[];
 g.traverse(m=>{
  if(!m.isMesh||m.userData.tint===undefined)return;
  const mat=m.material;
  if(!byMaterial.has(mat))byMaterial.set(mat,{position:[],normal:[],color:[],uv:[]});
  const data=byMaterial.get(mat);
  const geo=m.geometry,transform=inverse.clone().multiply(m.matrixWorld);
  const normal=new T.Matrix3().getNormalMatrix(transform);
  const a=geo.attributes,v=new T.Vector3(),c=new T.Color(m.userData.tint);
  const count=geo.index?geo.index.count:a.position.count;
  for(let j=0;j<count;j++){
   const i=geo.index?geo.index.getX(j):j;
   v.fromBufferAttribute(a.position,i).applyMatrix4(transform);data.position.push(v.x,v.y,v.z);
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);data.normal.push(v.x,v.y,v.z);
   data.color.push(c.r,c.g,c.b);data.uv.push(a.uv.getX(i),a.uv.getY(i));
  }
  parts.push(m);
 });
 for(const m of parts)m.removeFromParent();
 for(const [mat,data] of byMaterial){
  const geo=new T.BufferGeometry();
  for(const key in data)geo.setAttribute(key,new T.Float32BufferAttribute(data[key],key==='uv'?2:3));
  geo.computeBoundingSphere();
  const m=new T.Mesh(geo,mat);m.castShadow=shadow&&mat!==paint.light;m.receiveShadow=shadow;g.add(m);
 }
 return g;
}
export function graphic(width,height,draw){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 draw(c.getContext('2d'),width,height);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function panel(parent,tex,x,y,z,w,h,rot=0,lit=false){
 const params={map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1};
 const m=new T.Mesh(new T.PlaneGeometry(w,h),lit?new T.MeshBasicMaterial({...params,toneMapped:false}):new T.MeshLambertMaterial(params));
 m.position.set(x,y,z);m.rotation.y=rot;parent.add(m);return m;
}
