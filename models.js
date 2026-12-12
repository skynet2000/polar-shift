import * as T from './vendor/three.js';
import {C,group,box,tube,beam,shell,ball,ring,bake,graphic,panel} from './mesh.js';

const {black,white,steel,metal,dark,orange,rubber}=C;
const sides=[-1,1],pi=Math.PI;
function vertical(g,c,x,y,z,sections,kind){
 const part=shell(g,c,x,y,z,sections,kind);part.rotation.x=-pi/2;return part;
}
function suit(team){
 const root=group(),frame=group(root),torso=group(frame,0,1.12,0);
 frame.name='frame';torso.name='torso';
 const band=team?0xe5381f:0x128ccf,glow=team?0xff5636:0x36faff,armor=team?0x454c5d:0xe0e8e9;
 // Flexible waist, segmented abdominal and clavicle plates.
 vertical(torso,black,0,.09,0,[[-.23,.37,.295,.07],[-.03,.332,.24,.062],[.25,.48,.27,.08]]);
 for(let i=0;i<3;i++)box(torso,i===0?steel:dark,0,.015+i*.068,-.132,.28+i*.03,.056,.073,.014);
 vertical(torso,dark,0,0,0,[[.16,.408,.31,.065],[.36,.562,.365,.1],[.505,.47,.285,.07]]);
 box(torso,black,0,.36,.212,.39,.38,.14,.04);
 box(torso,armor,0,.35,.268,.282,.325,.052,.022);
 for(let j=0;j<4;j++)box(torso,black,0,.4-j*.038,.3,.18,.018,.01);
 box(torso,glow,0,.2,.293,.18,.019,.015,0,'light');
 for(const s of sides){
  const p=group(torso,s*.129,.34,-.166);p.rotation.z=s*.22;
  shell(p,armor,0,0,0,[[-.063,.2,.17,.04],[-.049,.242,.203,.041],[.042,.249,.236,.05]]);
  box(p,band,0,.038,-.066,.2,.047,.01);
  box(p,black,s*.08,-.028,-.067,.023,.056,.014);
  tube(torso,steel,s*.25,.43,.015,.114,.104,'x');
  box(torso,band,s*.215,.345,.193,.085,.4,.103,.018);
  for(let k=0;k<3;k++)box(torso,black,s*.215,.45-k*.05,.252,.061,.024,.022);
  beam(torso,metal,[s*.235,.22,.133],[s*.201,.063,.02],.028);
  box(torso,black,s*.188,-.065,-.04,.102,.15,.19,.022);
  box(torso,armor,s*.214,-.043,-.053,.075,.086,.158,.012);
 }
 box(torso,black,0,.355,-.224,.075,.118,.021,.009);
 box(torso,glow,0,.357,-.237,.042,.074,.011,0,'light');
 tube(torso,black,0,.53,0,.13,.135);
 ring(torso,steel,0,.523,0,.146,.032,'y');
 // The helmet has a continuous visor inset into a faceted outer crown.
 const head=group(torso,0,.695,-.027);
 vertical(head,armor,0,0,0,[[-.144,.175,.22,.056],[-.071,.265,.292,.07],[.06,.304,.325,.08],[.13,.254,.273,.05],[.157,.164,.165,.04]]);
 shell(head,0x0b1d2b,0,0,0,[[-.189,.159,.073,.018],[-.152,.275,.111,.027],[-.042,.313,.114,.027]],'glass');
 shell(head,glow,0,.006,0,[[-.193,.168,.014,.003],[-.157,.272,.023,.006],[-.099,.319,.012,.003]],'light');
 shell(head,band,0,.085,0,[[-.173,.221,.031,.01],[-.099,.306,.05,.01],[.111,.276,.048,.01]]);
 box(head,armor,0,.115,-.035,.115,.075,.231,.024);
 shell(head,steel,0,-.093,-.017,[[-.155,.09,.07,.018],[-.105,.213,.091,.026],[.023,.235,.097,.02]]);
 for(const s of sides){
  tube(head,black,s*.143,0,.028,.08,.041,'x',10);
  tube(head,armor,s*.164,0,.028,.062,.025,'x',8);
  tube(head,band,s*.18,0,.028,.03,.009,'x',8);
  box(head,armor,s*.107,-.082,-.106,.054,.109,.077,.012).rotation.z=-s*.44;
 }
 // Linked shoulders and elbows hold the same glowing relay as the player.
 for(const s of sides){
  const ax=s*.327;
  const elbow=[s*.343,.166,s>0?-.118:-.196],hand=[s>0?.104:-.035,.253,s>0?-.39:-.585];
  beam(torso,rubber,[ax,.43,0],elbow,.09);
  ball(torso,steel,...elbow,.093,.09,.09);
  beam(torso,armor,elbow,hand,.081,'shell');
  beam(torso,band,elbow,elbow.map((v,i)=>v*.66+hand[i]*.34),.088,'shell');
  box(torso,black,...hand,.131,.127,.14,.03);
  const cap=group(torso,ax,.416,-.028);cap.rotation.z=-s*.26;
  vertical(cap,band,0,0,0,[[-.104,.212,.249,.049],[.048,.233,.265,.06],[.128,.155,.199,.048]]);
  box(cap,armor,0,.105,0,.166,.071,.223,.02);
  box(cap,glow,s*.115,.028,0,.01,.03,.146,0,'light');
 }
 const relay=group(torso,.055,.328,-.507);relay.rotation.y=.21;
 box(relay,black,0,0,0,.153,.154,.599,.03);
 box(relay,steel,0,.074,-.025,.12,.067,.472,.009);
 for(const s of sides){
  box(relay,armor,.075*s,.016,-.08,.052,.102,.343,.009);
  box(relay,glow,.104*s,.016,-.08,.01,.022,.276,0,'light');
 }
 tube(relay,glow,0,.01,-.302,.053,.02,'z',12,'light');
 bake(torso);
 for(const s of sides){
  const hip=group(frame,s*.117,.982,0);hip.name='hip'+s;
  vertical(hip,rubber,0,-.217,0,[[-.224,.142,.16,.042],[.154,.205,.24,.061],[.23,.173,.205,.051]]);
  box(hip,armor,s*.018,-.207,-.063,.176,.255,.145,.032).rotation.x=-.09;
  box(hip,band,s*.087,-.175,-.069,.054,.141,.164,.012);
  tube(hip,steel,0,-.42,0,.095,.185,'x');
  bake(hip);
  const knee=group(hip,0,-.434,0);knee.name='knee'+s;
  vertical(knee,black,0,0,0,[[-.43,.131,.168,.032],[-.136,.183,.22,.041],[0,.166,.144,.032]]);
  box(knee,armor,0,-.224,-.062,.161,.278,.125,.024).rotation.x=-.15;
  box(knee,band,0,-.032,-.099,.179,.174,.094,.033);
  box(knee,steel,0,-.034,-.146,.113,.1,.025,.012);
  box(knee,dark,0,-.45,-.056,.186,.151,.315,.035);
  box(knee,black,0,-.519,-.063,.198,.054,.34,.012);
  box(knee,armor,0,-.468,-.167,.191,.091,.158,.017);
  bake(knee);
 }
 return root;
}
const prototypes=[];
export function mech(team){
 prototypes[team]??=suit(team);
 const root=prototypes[team].clone(),part=n=>root.getObjectByName(n);
 const joints=sides.map(s=>({hip:part('hip'+s),knee:part('knee'+s),s}));
 const torso=part('torso'),frame=part('frame');
 let phase=0,pace=0;
 function pose(a,dt){
  const speed=Math.hypot(a.vx,a.vz);
  pace=T.MathUtils.damp(pace,Math.min(1,speed/4),14,dt);
  phase+=dt*(4.3+speed*1.65);
  const duck=1-a.stance;
  for(const {hip,knee,s} of joints){
   const angle=phase+(s>0?0:pi);
   hip.rotation.x=(.19+Math.sin(angle)*.53)*pace+.08+duck*1.1;
   hip.rotation.z=s*(.088+.18*duck);
   knee.rotation.x=-.14-(.15+Math.max(0,Math.cos(angle))*.86)*pace-duck*2;
  }
  frame.position.y=-Math.abs(Math.sin(phase))*.059*pace-duck*1.1;
  torso.rotation.x=a.pitch*.63-.08*pace;
  torso.rotation.y=Math.sin(phase)*.07*pace-.105;
  root.position.set(a.x,a.y,a.z);root.rotation.y=a.yaw;
 }
 return {root,pose};
}

function gauntlet(g){
 const elbow=[-.34,-.31,.28],wrist=[-.135,-.107,-.155];
 beam(g,black,elbow,wrist,.063,'matte',20);
 const cuff=group(g,...wrist);
 cuff.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...elbow).sub(new T.Vector3(...wrist)).normalize());
 shell(cuff,white,0,0,0,[[.016,.128,.116,.034],[.045,.145,.158,.044],[.2,.175,.17,.045],[.238,.14,.149,.041]]);
 for(const f of [.032,.201,.217])ring(cuff,f===.032?black:orange,0,0,f,.08,.009);
 for(let i=0;i<4;i++)box(cuff,dark,0,.08,.075+.025*i,.077,.011,.012,.002);
 box(cuff,steel,-.073,.01,.126,.022,.078,.142,.005);
 for(let j=0;j<4;j++)ring(cuff,black,0,0,-.012*j,.059,.008);
 ball(g,rubber,-.09,-.088,-.214,.071,.061,.105,'matte');
 for(let j=0;j<4;j++){
  const z=-.159-j*.036;
  box(g,black,-.085,-.124,z,.129,.039,.033,.011);
  box(g,steel,-.135,-.106,z,.035,.045,.031,.008).rotation.z=.42;
  box(g,white,-.143,-.082,z,.035,.032,.03,.007).rotation.z=.42;
 }
 beam(g,black,[-.129,-.079,-.143],[-.137,-.005,-.196],.026);
 beam(g,white,[-.141,-.061,-.154],[-.147,-.016,-.19],.022,'shell');
 ball(g,black,-.137,-.008,-.202,.025,.026,.037);
 beam(g,rubber,[.155,-.27,.46],[.026,-.127,.148],.073);
 box(g,black,.018,-.133,.125,.11,.142,.137,.029);
 for(let j=0;j<4;j++)box(g,steel,-.037,-.095-j*.027,.105,.033,.025,.064,.006);
}

export function device(heavy){
 const root=group(),body=group(root),rotor=group(root,0,0,-.278),hands=group(root);
 const glow=heavy?0xff9932:0x56fbff,base=heavy?0x384155:0xe5e9e7,trim=heavy?0xff661e:0xff721d;
 gauntlet(hands);bake(hands,false);
 shell(body,black,0,0,0,[[-.42,.12,.106,.029],[-.29,.15,.135,.028],[-.08,.17,.162,.031],[.18,.17,.158,.033],[.258,.116,.106,.023]]);
 shell(body,base,0,.013,0,[[-.19,.136,.131,.03],[-.118,.189,.164,.037],[.096,.187,.155,.028],[.184,.165,.124,.027],[.212,.123,.096,.024]]);
 shell(body,black,0,.012,0,[[.164,.167,.133,.027],[.181,.174,.136,.03],[.248,.125,.097,.025],[.258,.113,.083,.024]],'matte');
 shell(body,steel,0,-.074,0,[[-.31,.123,.059,.016],[-.24,.19,.074,.021],[-.073,.169,.072,.014],[.128,.146,.069,.019]]);
 box(body,black,0,.092,-.015,.085,.023,.286,.007);
 box(body,steel,0,.099,-.038,.059,.018,.224,.004,'alloy');
 for(let j=0;j<11;j++)box(body,j===0?orange:dark,0,.111,-.115+j*.016,.065,.014,.009,.002);
 for(const s of sides){
  shell(body,base,s*.088,.015,0,[[-.386,.022,.075,.01],[-.33,.052,.123,.016],[-.123,.045,.139,.018],[-.044,.026,.11,.012]]);
  box(body,black,s*.111,.02,-.215,.012,.063,.249,.005);
  box(body,glow,s*.118,.018,-.218,.004,.012,.212,.001,'light');
  for(let j=0;j<7;j++)box(body,steel,s*.117,.019,-.32+j*.034,.012,.079,.012,.002).rotation.x=-.29;
  box(body,trim,s*.099,.016,-.08,.024,.145,.039,.004).rotation.x=-.35;
  box(body,steel,s*.094,-.006,.037,.023,.111,.151,.006,'alloy');
  box(body,black,s*.107,-.005,.033,.006,.084,.131,.003);
  for(let j=0;j<5;j++)box(body,j===0?glow:metal,s*.112,.003,j*.02-.018,.009,.058,.009,.002,j===0?'light':'shell').rotation.x=-.3;
  for(const z of [-.348,-.125,.121,.156]){
   tube(body,steel,s*(z<0?.108:.085),.038,z,.011,.011,'x',8);
   tube(body,black,s*(z<0?.115:.091),.038,z,.005,.009,'x',6);
  }
  box(body,trim,s*.059,.061,.139,.028,.018,.074,.004).rotation.x=.16;
  box(body,glow,s*.068,.03,.229,.005,.029,.012,0,'light');
 }
 // Open, levitating flux coupler and its orbiting fins.
 tube(body,dark,0,0,-.336,.078,.244,'z',24);
 for(let j=0;j<5;j++)ring(body,j===2?glow:steel,0,0,-.433+.022*j,.083,.009,'z',j===2?'light':'alloy');
 const rad=heavy?.141:.106;
 ring(rotor,steel,0,0,0,rad,.011,'z','alloy',48);
 ring(rotor,glow,0,0,.009,rad-.006,.004,'z','light',48);
 for(let j=0;j<(heavy?8:4);j++){
  const blade=group(rotor);blade.rotation.z=2*pi*j/(heavy?8:4);
  box(blade,base,rad+.007,0,0,.038,.067,.12,.008);
  box(blade,trim,rad+.009,0,.047,.04,.073,.015,.003);
  box(blade,glow,rad+.009,0,.063,.017,.041,.004,0,'light');
 }
 if(heavy){
  for(const s of sides){
   tube(body,steel,s*.121,-.015,-.025,.047,.194,'z',12);
   tube(body,trim,s*.121,-.015,.081,.052,.032,'z',12);
   tube(body,black,s*.121,-.015,.098,.042,.015,'z');
   tube(body,glow,s*.121,-.015,.108,.028,.007,'z',8,'light');
  }
 }
 for(const s of sides){
  box(body,dark,s*.057,.123,.046,.021,.066,.053,.006).rotation.z=-s*.22;
  box(body,metal,s*.068,.165,.04,.013,.046,.038,.003,'alloy').rotation.z=s*.13;
  box(body,glow,s*.067,.17,.062,.008,.022,.003,0,'light');
 }
 box(body,black,0,.107,.07,.105,.015,.076,.005);
 const display=graphic(256,128,()=>{});
 const screen=panel(body,display,0,.006,.26,.087,.047,0,true);
 const label=graphic(512,144,(c,w,h)=>{
  c.fillStyle='#152231';c.fillRect(0,0,w,h);c.fillStyle='#ff7f1d';c.fillRect(0,0,22,h);
  c.fillStyle='#e8eff2';c.font='bold 84px Arial';c.fillText(heavy?'ARC  //  09':'FLUX  /  27',34,103);
 });
 panel(body,label,-.095,.042,.028,.126,.035,-pi/2,true).position.x=-.115;
 bake(body,false);bake(rotor,false);
 let last='';
 function update(dt,count,charge,pulse){
  rotor.rotation.z+=dt*((heavy?1:1.8)+charge*11+pulse*7);
  rotor.position.z=-.278+charge*.068;
  hands.position.y=-charge*.052;hands.position.z=charge*.12;
  const value=charge>.05?'//':String(count).padStart(2,'0');
  if(last===value)return;last=value;
  const c=display.image.getContext('2d');
  c.fillStyle='#03131f';c.fillRect(0,0,256,128);
  c.fillStyle=count<=4?'#ff5526':heavy?'#ffbf42':'#5effff';
  c.font='bold 99px monospace';c.textAlign='center';c.fillText(value,128,96);
  for(let j=0;j<Math.round(count/(heavy?9:30)*16);j++)c.fillRect(8+j*15,110,11,8);
  display.needsUpdate=true;
 }
 return {root,update};
}
