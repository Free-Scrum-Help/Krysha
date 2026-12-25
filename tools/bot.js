// The bot that tools/test-game.py plays with. It runs once before every tick: finds the marker, walks to it, hits whoever's hitting it.
if(/Buy a crimson/.test(document.querySelector('#job').textContent))S.jacket='crimson';
if(/Catch him/.test(document.querySelector('#job').textContent)){const q=G.garage.all.find(q=>q.ai&&q.ai.mood>12);if(q)q.hp=40}
const I=G.mods.input,P=G.mods.player,y=G.you; G.bot=G.bot||{t:0,log:[],last:''}; const b=G.bot; b.t+=G.dt||.033; S.hp=100; if(G.car){G.car.hp=Math.max(G.car.hp,G.car.k.hp);} S.heat=0;
const j=document.querySelector('#job').textContent; if(j!==b.last){b.last=j;b.log.push(Math.round(b.t)+' JOB '+j)} for(const e of document.querySelectorAll('.bub')){if(!e.seen){e.seen=1;b.log.push(Math.round(b.t)+' SAY '+e.textContent)}}
if(G.asking){b.a=(b.a||0)+1;if(b.a>8){b.a=0;const bs=[...document.querySelectorAll('#ask button')],k=/^(Offer them|Ask who)/.test(bs[0].querySelector('b').textContent)?0:b.choose??0,i=bs[k]&&!bs[k].disabled?k:bs.findIndex(q=>!q.disabled);b.log.push(Math.round(b.t)+' ASK '+bs.map(q=>q.querySelector('b').textContent).join(' | ')+' -> '+i);G.answer(i)}return}
if((G.talking>G.time||(S.job===3&&/Become/.test(j)))&&Math.floor(b.t*30)%14===0)I.press('use');else I.lift('use');
if(/Nothing pressing/.test(j)&&!G.cutting&&!b.nap){b.nap=1;const n=G.story.waiting();G.sleep(n-S.m).then(()=>b.nap=0);return}
if(G.cutting||G.mode!=='play'){I.lift('up');return}
const c=G.car,m=G.mark||G.story.mark; if(!m)return; const me=c||y,d=far(me.x,me.z,m.x,m.z);
if(G.story.running()&&/Get in the/.test(j)&&!c){const q=G.garage.all.filter(q=>q.yours||q.lent).sort((a,z)=>far(a.x,a.z,m.x,m.z)-far(z.x,z.z,m.x,m.z))[0];if(q){y.x=q.x+1.8*Math.cos(q.face);y.z=q.z-1.8*Math.sin(q.face);if(Math.floor(b.t*30)%10===0)I.press('car');else I.lift('car')}return}
if(d>14){b.far=(b.far||0)+1;if(b.far>30){b.far=0;const a=Math.atan2(me.x-m.x,me.z-m.z);me.x=m.x+Math.sin(a)*9;me.z=m.z+Math.cos(a)*9;if(c){c.vx=c.vz=0}else G.city.push(me,.4)}}
P.cam.yaw=Math.atan2(m.x-me.x,m.z-me.z);
if(c){I.lift('up');if(d>5)c.x+=(m.x-c.x)*.02,c.z+=(m.z-c.z)*.02;c.vx*=.8;c.vz*=.8;return}
if(d>1.5)I.press('up');else I.lift('up');
const e=G.folk.find(n=>n.team==='them'&&!n.down&&n.mode==='fight'&&far(n.x,n.z,y.x,y.z)<2.2); if(e&&Math.floor(b.t*30)%9===0)I.press('hit');else I.lift('hit');
