let ctx,muted=false;
export function unlock(){
 if(!window.AudioContext)return;
 ctx??=new AudioContext();
 if(ctx.state==='suspended')ctx.resume();
}
export function toggle(){
 muted=!muted;
 if(!muted){unlock();tone(700,1100,.15,.045)}
 return muted;
}
function tone(start,end,length,volume,wave='sine',delay=0){
 if(muted||!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;
 osc.type=wave;osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+length);
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+length);
}
export function sound(type,data,player){
 if(muted||!ctx)return;
 const {a,b}=data;
 if(type==='beam'&&data.first){
  const vol=a.id?.037/(1+Math.hypot(a.x-player.x,a.z-player.z)/6):.129;
  tone(a.kit?195:355,34,.2,vol,'triangle');tone(a.kit?88:133,33,.21,vol);
  tone(a.kit?800:1250,78,.084,vol*.38,'sawtooth');
 }else if(type==='hit'){
  if(!a.id)tone(data.critical?1860:1300,790,.095,.05);
  if(!b.id)tone(138,37,.25,.058,'sawtooth');
 }else if(type==='out'&&!a.id){
  [705,944,1410].forEach((n,i)=>tone(n,n,.22,.06,'sine',i*.057));
 }else if(type==='charge'){
  tone(112,880,1.2,.065,'triangle');tone(970,1280,.12,.047,'sine',1.24);
 }else if(type==='swap'||type==='jump'||type==='slide')tone(157,58,.23,.046,'triangle');
 else if(type==='spawn'&&!data.id)tone(380,920,.39,.08);
 else if(type==='finish')[392,494,587,784].forEach((n,i)=>tone(n,n,.8,.09,'triangle',i*.145));
}
