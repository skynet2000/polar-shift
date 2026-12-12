import test from 'node:test';
import assert from 'node:assert/strict';
import {Match, W, D, R, direction, move, trace, floorAt, visible, path, goal, duration} from './match.js';

const idle=()=>({forward:0,right:0});
function practice(){
 const match=new Match();
 match.units=[match.player];
 return match;
}
test('墙体可以阻挡高速移动，机甲沿墙滑动且无法离开地图',()=>{
 const a={x:0,y:0,z:10};
 move(a,0,-30);
 assert.equal(a.z,2.6+R);
 move(a,1,-1);assert.ok(a.x>.99&&a.z>=2.6+R);
 a.z=26;move(a,0,100);assert.equal(a.z,D-R);
 move(a,100,0);assert.equal(a.x,W-R);
});
test('站立能越过低墙看到对手，蹲下时低墙遮挡，跃起能落在墙顶',()=>{
 const m=practice(),a=m.player,b={...a,z:5,team:1};
 a.z=13.9;
 assert.ok(visible(a,b));
 for(let i=0;i<20;i++)m.step({...idle(),duck:true},1/60);
 assert.ok(!visible(a,b));
 const c={forward:1,right:0,jump:true};
 for(let i=0;i<46;i++){
  if(i===18)c.forward=0;
  m.step(c,1/60);
 }
 assert.equal(a.y,1.1);assert.equal(floorAt(a.x,a.z),1.1);
});
test('中央建筑阻断视线和能量束，电脑可以绕行',()=>{
 const m=new Match(),a=m.player,b=m.units[4];
 a.z=6;b.z=-6;
 assert.ok(!visible(a,b));
 assert.equal(trace([a,b],a,direction(0)).victim,null);
 const route=path(a,b);
 assert.ok(route.length>12);
 for(const p of route)assert.equal(floorAt(p.x,p.z),0);
});
test('准星、队友过滤、间隔、充能和切换装置',()=>{
 const m=new Match(),a=m.player,b=m.units[4];
 a.z=22;b.z=16;
 const friend={...a,z:20};
 assert.equal(trace([a,friend,b],a,direction(0)).victim,b);
 m.emit(a);m.emit(a);
 assert.equal(a.ammo[0],29);assert.equal(b.hp,58);
 m.units=[a];m.recharge();
 for(let i=0;i<81;i++)m.step(idle(),1/60);
 assert.equal(a.ammo[0],30);assert.equal(a.charge,0);
 m.swap();m.emit(a);assert.equal(a.ammo[1],9);
 for(let i=0;i<16;i++)m.step(idle(),1/60);
 m.emit(a);assert.equal(a.ammo[1],8);
});
test('击破只计分一次，重启后短暂保护，满分立即结算',()=>{
 let finishes=0;
 const m=new Match(type=>{if(type==='finish')finishes++}),a=m.player,b=m.units[4];
 m.damage(a,b,100,false);m.damage(a,b,100,false);
 assert.equal(a.kills,1);assert.equal(b.deaths,1);
 m.time=b.revive;m.step(idle(),1/60);assert.equal(b.hp,100);
 m.damage(a,b,100,false);assert.equal(b.hp,100);
 m.time+=2;m.score[0]=goal-1;m.damage(a,b,100,false);m.step(idle(),1);
 assert.equal(m.score[0],goal);assert.ok(m.done);assert.equal(finishes,1);
});
test('时间耗尽自动结算，新局清空计分',()=>{
 const m=new Match();m.time=duration-.01;m.score[1]=10;
 m.step(idle(),1/60);assert.ok(m.done);assert.deepEqual(new Match().score,[0,0]);
});
