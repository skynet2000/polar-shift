import {W,D,boxes,kits,visible,duration,clamp} from './match.js';

const $=id=>document.getElementById(id),ink=$('scope').getContext('2d');
function label(id,text){
 const node=$(id);if(node.textContent!==String(text))node.textContent=text;
}
let hit=0,out=0,danger=0,source=0,critical=false,killed=false;
const cyan='#59edff',red='#ff5140',tau=Math.PI*2;
export function resetHUD(){
 hit=out=danger=0;$('feed').replaceChildren();label('event','');
}
export function feedback(type,{a,b,critical:core},m){
 const time=m.time;
 if(type==='hit'){
  if(!a.id){hit=time+.18;critical=core;killed=b.hp<=0}
  if(!b.id){danger=time+.49;source=Math.atan2(a.x-b.x,b.z-a.z)}
 }
 if(type==='out'){
  const row=document.createElement('div');
  row.innerHTML='<b class="'+(a.team?'red':'')+'">'+a.name+'</b>　'+(core?'◆':'»')+'　<b class="'+(b.team?'red':'')+'">'+b.name+'</b>';
  row.dataset.until=time+4.2;$('feed').prepend(row);
  if($('feed').childElementCount>4)$('feed').lastChild.remove();
  if(!a.id){
   out=time+1.36;
   label('event',(core?'核心击破  ':'击破  ')+b.name+(a.streak>=2?'　× '+a.streak:'')+'　+1');
  }
 }
}
function radar(m,w,h){
 const c=ink,r=Math.min(82,w*.099,h*.126),a=m.player;
 c.save();c.translate(r+w*.027,r+h*.039);
 c.fillStyle='#051a2cc4';c.lineWidth=1.5;c.strokeStyle='#c9edff9e';
 c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();c.clip();
 c.scale(r/80,r/80);
 c.fillStyle='#8ad6ff21';c.beginPath();c.moveTo(0,0);c.arc(0,0,80,-2.35,-.79);c.fill();
 c.save();c.rotate(a.yaw);c.scale(2.8,2.8);c.translate(-a.x,-a.z);
 c.strokeStyle='#bde7fa9e';c.lineWidth=.5;c.strokeRect(-W,-D,2*W,2*D);
 for(const b of boxes){
  c.fillStyle=b.h<1.5?'#bcd1d953':'#bcd1d99a';c.fillRect(b.x0,b.z0,b.w,b.d);
 }
 for(const b of m.units){
  if(!b.id||!b.hp||(b.team&&!visible(a,b)))continue;
  c.fillStyle=b.team?red:cyan;c.beginPath();c.arc(b.x,b.z,1.57,0,tau);c.fill();
 }
 c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(0,-8);c.lineTo(-5,5);c.lineTo(0,3);c.lineTo(5,5);c.fill();c.restore();
}
function drawReticle(m,view){
 const c=ink,t=m.time,a=m.player,w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
 if(c.canvas.width!==Math.round(w*d)||c.canvas.height!==Math.round(h*d)){
  c.canvas.width=Math.round(w*d);c.canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);
 }
 c.clearRect(0,0,w,h);
 for(const b of m.units){
  if(!b.id)continue;
  const point=view.project(a,b);if(!point)continue;
  const [x,y]=point;
  c.save();c.translate(x,y);
  c.shadowColor='#000b';c.shadowBlur=3;
  c.fillStyle=b.team?red:cyan;
  c.beginPath();c.moveTo(-5,-6);c.lineTo(5,-6);c.lineTo(0,0);c.fill();
  c.fillStyle='#001529ae';c.fillRect(-19,-14,38,6);
  c.fillStyle=b.team?red:cyan;c.fillRect(-18,-13,36*b.hp/100,4);
  if(Math.hypot(a.x-b.x,a.z-b.z)<19){
   c.fillStyle='#fff';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(b.name,0,-19);
  }
  c.restore();
 }
 radar(m,w,h);
 c.save();c.translate(w/2,h/2);
 if(danger>t||a.hp<35){
  const alpha=clamp((danger-t)*1.7,0,.76)+(a.hp<35?.18:0);
  const grad=c.createRadialGradient(0,0,h*.22,0,0,Math.hypot(w,h)*.51);
  grad.addColorStop(0,'#ff000000');grad.addColorStop(1,'rgba(217,12,0,'+alpha+')');
  c.fillStyle=grad;c.fillRect(-w/2,-h/2,w,h);
  if(danger>t){
   c.save();c.rotate(source+a.yaw);
   c.strokeStyle=red;c.lineWidth=6;c.beginPath();c.arc(0,0,h*.135,-1.97,-1.17);c.stroke();c.restore();
  }
 }
 if(a.hp>0){
  c.shadowColor='#000f';c.shadowBlur=3;
  c.fillStyle='#fff';c.beginPath();c.arc(0,0,2.25,0,tau);c.fill();
  const gap=(a.kit?19:7)+(a.next>t?3:0)+Math.min(5,Math.hypot(a.vx,a.vz)/2);
  if(!a.focus||a.kit){
   for(let i=0;i<4;i++){c.fillRect(a.focus?gap*.65:gap,-1,7,2);c.rotate(Math.PI/2)}
  }
  if(t<hit){
   c.rotate(Math.PI/4);c.fillStyle=killed?red:critical?'#ffac31':'#fff';
   for(let i=0;i<4;i++){c.fillRect(7,-1.2,killed?13:8,2.4);c.rotate(Math.PI/2)}
  }
 }
 c.restore();
}
export function drawHUD(m,view){
 const a=m.player,t=m.time,k=kits[a.kit],left=Math.ceil(Math.max(0,duration-t)),hp=Math.ceil(a.hp);
 drawReticle(m,view);
 label('ours',m.score[0]);label('theirs',m.score[1]);
 label('clock','0'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'));
 label('hp',hp);label('record','击破 '+a.kills+'　损毁 '+a.deaths);
 $('hpBar').style.width=hp+'%';$('hpBar').style.backgroundColor=hp<35?red:cyan;
 label('device',k.name+'  /  '+k.code);
 label('count',String(a.ammo[a.kit]).padStart(2,'0'));label('total','/ '+k.capacity);
 $('energy').style.width=100*(a.charge?1-(a.charge-t)/k.charge:a.ammo[a.kit]/k.capacity)+'%';
 $('energy').style.backgroundColor=a.kit?'#ff9f38':cyan;
 label('tip',!a.hp?'':a.charge?'正在充能　'+(a.charge-t).toFixed(1)+' s':a.spawnUntil>t?'重启保护':a.ammo[a.kit]<=3?'能量不足　充能':'');
 $('revive').hidden=a.hp>0;
 if(!a.hp)label('revive','机甲离线\n'+Math.ceil(a.revive-t)+' 秒后重启');
 if(t>=out)label('event','');
 while($('feed').lastChild?.dataset.until<t)$('feed').lastChild.remove();
}
