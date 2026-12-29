// The bot that the tests play with. It runs once before every tick: finds out what it's been asked to do, and does it badly but quickly.
const I=G.mods.input,P=G.mods.player,y=G.you,N=G.mods.stage.now,b=(G.bot=G.bot||{t:0,log:[],last:'',stuck:0}),dt=G.dt||.033; b.t+=dt; S.hp=100; if(G.car&&N.doing!=='wreck')G.car.hp=Math.max(G.car.hp,G.car.k.hp); S.heat=0; S.drunk=Math.min(S.drunk,.2);
const J=document.querySelector('#job p').textContent.replace(/\s*\d:\d\d$/,''),every=(n)=>Math.floor(b.t*30)%n===0,tap=(k,n=10)=>every(n)?I.press(k):I.lift(k); if(J!==b.last){b.last=J;b.stuck=0;if(J)b.log.push(Math.round(b.t)+' JOB '+J)}
for(const e of document.querySelectorAll('.bub,#subs.on')){const t=e.textContent;if(e.seen!==t&&t){e.seen=t;b.log.push(Math.round(b.t)+' SAY '+t)}} if(/Buy a crimson/.test(J))S.jacket='crimson';
if(G.asking){b.a=(b.a||0)+1;if(b.a>8){b.a=0;const bs=[...document.querySelectorAll('#ask button')],T=bs.map(q=>q.querySelector('b').textContent),k=/^(Offer them|Ask who|I’ll do it)/.test(T[0])||(b.first&&!b.began)?0:b.choose??0,i=bs[k]&&!bs[k].disabled?k:bs.findIndex(q=>!q.disabled);if(b.first)b.began=true;b.log.push(Math.round(b.t)+' ASK '+T.join(' | ')+' -> '+i);G.answer(i)}return}
if(G.talking>G.time||N.chat||(/Become the roof/.test(J)&&!G.cutting))tap('use',14);else I.lift('use');
if(G.mode==='pause')return G.resume(); // the browser let go of the mouse
if(G.cutting||G.mode!=='play'){I.lift('up');return}
if(!N.job&&!b.idle&&G.story.flag()&&!G.story.chosen())G.story.pickNext(true); // Krysha 2: the next mission waits until it's chosen
const c=G.car,m=G.halls.toward(G.mark||G.story.marking()),W=N.doing,T=N.target,me=c||y; if(!m&&!N.job)return;
const getIn=(q)=>{y.x=q.x+(q.s.w+.8)*Math.cos(q.face);y.z=q.z-(q.s.w+.8)*Math.sin(q.face);y.speed=0;tap('car',10)}, own=()=>{let q=G.garage.all.find(q=>q.yours&&!q.gone);if(!q||far(q.x,q.z,y.x,y.z)>30){if(G.city.data){const n=G.city.street(y);return G.bring(S.car,n.x,n.z,0)}const n=G.mods.stage.node(y),s=G.mods.stage.spotOf(n);q=G.bring(S.car,s.x,s.z,0)}return q};
if(W==='lose'&&T){T.hp=0;return} if(W==='ram'&&T){T.hp=Math.min(T.hp,T.k.hp*.3);return} if(W==='wreck'&&T){T.hp=0;return}
if(W==='chase'&&T&&!c){y.x=T.x+1;y.z=T.z;return}
if(/^Get in|Get in(to)? (a|the|something)|^Get the bus|^Pick up the voters|Stop the van|Come up behind/.test(J)&&!c){const q=m&&G.garage.all.filter(q=>far(q.x,q.z,m.x,m.z)<4&&q.hp>0&&!q.ai)[0]||own();return getIn(q)}
if((W==='getin')&&!c&&T)return getIn(T);
if(W==='getin'&&T&&c&&c!==T&&!T.gone){c.vx=c.vz=0;if(far(c.x,c.z,T.x,T.z)<9&&!c.lent)G.garage.remove?.call(G.garage,(G.leave(true),c));else tap('car',10);return}
if(c&&/^Get in(to)? the/.test(J)&&m){const q=(W==='getin'&&T)||G.garage.all.find(q=>q.lent&&q.hp>0&&!q.ai&&far(q.x,q.z,m.x,m.z)<2);if(q&&q!==c){c.vx=c.vz=0;tap('car',10);return}} // that's the wrong one
if(['drive','tail'].includes(W)&&!c&&N.job)return getIn(G.garage.all.find(q=>q.lent&&!q.ai&&!q.gone&&far(q.x,q.z,y.x,y.z)<12)||own());
if(!m)return;
if(W==='follow'&&T){if(c)G.leave(true);const P=T;y.x=T.x-Math.sin(T.face)*13;y.z=T.z-Math.cos(T.face)*13;y.speed=0;y.vx=y.vz=0;return}
if(W==='tail'&&T&&c){const a=T.ai?.a,bb=T.ai?.b;c.x=T.x-Math.sin(T.face)*32;c.z=T.z-Math.cos(T.face)*32;c.vx=T.vx;c.vz=T.vz;c.face=T.face;return}
if(/Get up to a hundred/.test(J)){if(!c)return getIn(own());c.x=m.x-20;c.z=m.z;c.face=1.57;c.vx=24;c.vz=0;return}
if(/horn/.test(J)&&c)tap('horn',9);
const d=far(me.x,me.z,m.x,m.z);
if(m.door&&d<3&&!c){tap('use',12);if(d>.4)I.press('up');else I.lift('up');P.cam.yaw=Math.atan2(m.x-me.x,m.z-me.z);return} // through a door
if(m.door&&c&&d<12){c.vx=c.vz=0;tap('car',10);return}
if(W==='foot'&&c&&d<30&&!/lose the/i.test(J)){c.vx=c.vz=0;tap('car',10);return}
if(W==='lead'&&T&&!T.inCar&&far(T.x,T.z,me.x,me.z)>6){T.x=me.x+1.5;T.z=me.z}
if(W==='ask'&&T&&!c){y.x=T.x+1.2;y.z=T.z;tap('use',12);return}
if(d>14){b.far=(b.far||0)+1;if(b.far>16){b.far=0;const a=Math.atan2(me.x-m.x,me.z-m.z);me.x=m.x+Math.sin(a)*9;me.z=m.z+Math.cos(a)*9;if(W==='lead'&&T&&!T.inCar){T.x=me.x+1;T.z=me.z}if(c){c.vx=c.vz=0}else G.city.push(me,.4)}}
P.cam.yaw=Math.atan2(m.x-me.x,m.z-me.z);
if(c){I.lift('up');if(d>4)c.x+=(m.x-c.x)*.03,c.z+=(m.z-c.z)*.03;c.vx*=.8;c.vz*=.8;b.stuck+=dt;if(b.stuck>12){b.stuck=0;tap('car',1)}return}
b.stuck+=dt;if(b.stuck>7&&d<16&&d>1){b.stuck=0;y.x=m.x+.5;y.z=m.z+.5}
if(d>1.2)I.press('up');else I.lift('up');
const e=G.folk.find(n=>n.team==='them'&&!n.down&&n.mode==='fight'&&far(n.x,n.z,y.x,y.z)<2.2);if(e&&every(9))I.press('hit');else I.lift('hit');
if(b.first&&!N.job&&d<2.2)tap('use',10);
