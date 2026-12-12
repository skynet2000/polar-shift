import {Match,clamp} from './match.js';
import {createView} from './view.js';
import {drawHUD,feedback,resetHUD} from './hud.js';
import {sound,toggle,unlock} from './audio.js';

const $=id=>document.getElementById(id),canvas=$('world');
let state='lobby',m,view,last,locked=false,animation;
const keys=new Set(),pointers=new Map(),controls={};
let touch=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('sound').onclick=()=>$('waves').setAttribute('d',toggle()?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14');
function resetInput(){
 keys.clear();pointers.clear();
 Object.assign(controls,{forward:0,right:0,jump:false,sprint:false,slide:false,duck:false,fire:false,aim:false});
 $('ads').classList.remove('on');$('stick').firstChild.style.transform='';
}
function menu(next){
 cancelAnimationFrame(animation);
 state=next;resetInput();
 const home=next==='lobby',end=next==='end',help=next==='guide';
 document.body.classList.remove('playing','unlocked');
 if(document.pointerLockElement)document.exitPointerLock();
 $('lobby').hidden=!home&&!help;$('hud').hidden=home||help;
 $('overlay').hidden=home;
 if(home)return;
 $('caption').textContent=end?'MATCH REPORT':help?'CONTROLS':'PAUSED';
 $('title').textContent=end?m.score[0]===m.score[1]?'双方平局':m.score[0]>m.score[1]?'行动胜利':'行动失利':help?'操作指南':'行动暂停';
 $('help').hidden=end;$('results').hidden=!end;
 if(end)$('results').textContent='蓝队  '+m.score[0]+'　 /　 '+m.score[1]+'  红队\n个人战绩　击破 '+m.player.kills+'　损毁 '+m.player.deaths;
 $('confirm').textContent=end?'再来一局':help?'知道了':'继续行动';
 $('back').hidden=help;
}
function pause(){if(state==='play')menu('pause')}
function event(type,data){
 if(type==='beam')view.beam(data);
 if(type==='out')view.burst(data);
 if(type==='hit'||type==='out')feedback(type,data,m);
 if(type==='finish')menu('end');
 if(type==='spawn'&&!data.id)resetInput();
 sound(type,data,m.player);
}
function play(fresh){
 unlock();resetInput();
 if(fresh){m=new Match(event);resetHUD()}
 state='play';last=performance.now();
 $('lobby').hidden=$('overlay').hidden=true;$('hud').hidden=false;
 document.body.classList.add('playing');
 if(!touch){
  document.body.classList.add('unlocked');
  $('keys').textContent='鼠标未锁定　按住右键拖动瞄准　左键发射　P 暂停';
  canvas.requestPointerLock?.()?.catch(()=>{});
 }
 animation=requestAnimationFrame(frame);
}
$('start').onclick=()=>play(true);
$('guide').onclick=()=>menu('guide');
$('back').onclick=()=>menu('lobby');
$('pauseBtn').onclick=pause;
$('confirm').onclick=()=>state==='guide'?menu('lobby'):play(state==='end');
document.addEventListener('pointerlockchange',()=>{
 const wasLocked=locked;locked=document.pointerLockElement===canvas;
 if(locked){
  document.body.classList.remove('unlocked');
  $('keys').textContent='Shift 冲刺　 C 滑铲　 Q 切换　 R 充能　 Esc 暂停';
 }
 else if(wasLocked)pause();
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>view?.resize());
window.addEventListener('contextmenu',e=>e.preventDefault());
function look(dx,dy){
 const a=m.player;
 if(!a.hp)return;
 const scale=(touch?.0043:.0022)*(controls.aim?.63:1);
 a.yaw-=dx*scale;a.pitch=clamp(a.pitch-dy*scale,-1.47,1.47);
}
document.addEventListener('mousemove',e=>{
 if(state==='play'&&!touch&&(locked||e.buttons))look(e.movementX,e.movementY);
});
function fire(){
 controls.fire=true;
 m.emit(m.player);
}
canvas.addEventListener('mousedown',e=>{
 if(state!=='play'||touch)return;
 if(e.button===0)fire();
 if(e.button===2)controls.aim=true;
});
window.addEventListener('mouseup',e=>{
 if(e.button===0)controls.fire=false;
 if(e.button===2)controls.aim=false;
});
window.addEventListener('wheel',e=>{if(state==='play'&&!touch&&e.deltaY)m.swap()});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.repeat)return;
 const k=e.code;
 if(k==='KeyM')$('sound').click();
 if(k==='Escape'&&state==='guide')menu('lobby');
 if(state!=='play')return;
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='Space'||k.startsWith('Control'))e.preventDefault();
 keys.add(k);
 if(k==='KeyQ'||k==='Digit1'&&m.player.kit===1||k==='Digit2'&&m.player.kit===0)m.swap();
 if(k==='KeyR')m.recharge();
 if(k==='Space')controls.jump=true;
 if(k==='KeyC')controls.slide=true;
});
window.addEventListener('keyup',e=>keys.delete(e.code));

function joystick(e){
 const stick=$('stick'),rect=stick.getBoundingClientRect(),r=rect.width*.36;
 const x=(e.clientX-rect.left-rect.width/2)/r,y=(e.clientY-rect.top-rect.height/2)/r;
 const f=Math.max(1,Math.hypot(x,y));
 controls.forward=-y/f;controls.right=x/f;controls.sprint=-y>.9;
 stick.firstChild.style.transform='translate('+x*r/f+'px,'+y*r/f+'px)';
}
function contact(e){
 if(state!=='play'||e.pointerType==='mouse')return;
 e.preventDefault();
 const el=e.currentTarget,id=el.id;
 el.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{id,x:e.clientX,y:e.clientY});
 if(id==='stick')joystick(e);
 if(id==='shoot')fire();
 if(id==='ads'){controls.aim=!controls.aim;el.classList.toggle('on',controls.aim)}
 if(id==='reload')m.recharge();
 if(id==='swap')m.swap();
 if(id==='jump')controls.jump=true;
 if(id==='slide')controls.slide=true;
}
for(const el of [canvas,...document.querySelectorAll('#stick,#touch button')])el.addEventListener('pointerdown',contact);
window.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 if(p.id==='stick')joystick(e);
 if(p.id==='world'||p.id==='shoot')look(e.clientX-p.x,e.clientY-p.y);
 p.x=e.clientX;p.y=e.clientY;
});
function release(e){
 const p=pointers.get(e.pointerId);if(!p)return;
 if(p.id==='stick'){controls.forward=controls.right=0;controls.sprint=false;$('stick').firstChild.style.transform=''}
 if(p.id==='shoot')controls.fire=false;
 pointers.delete(e.pointerId);
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
function frame(now){
 if(state!=='play')return;
 const dt=Math.min(.12,Math.max(0,(now-last)*.001));last=now;
 if(!touch||keys.size){
  controls.forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
  controls.right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  controls.sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');
  controls.duck=keys.has('ControlLeft')||keys.has('ControlRight');
 }
 const n=Math.ceil(dt*60);
 for(let i=0;i<n;i++)m.step(controls,dt/n);
 view.adjust(dt);view.draw(m,dt);drawHUD(m,view);
 if(!m.done)animation=requestAnimationFrame(frame);
}
async function init(){
 try{
  view=await createView(canvas);
  view.draw(new Match(),.01);
  $('start').disabled=false;$('startText').textContent='开始行动';
  $('status').textContent=touch?'已就绪　/　建议横屏游玩':'战场就绪　/　键鼠操作';
 }catch(error){
  console.error(error);$('status').textContent='加载失败，请检查网络及浏览器 WebGL 2 支持';
  $('start').disabled=false;$('startText').textContent='重新加载';$('start').onclick=()=>location.reload();
 }
}
init();
