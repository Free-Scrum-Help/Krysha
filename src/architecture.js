// Reusable, game-native architecture and street prefabs.
// Coordinates and dimensions are metres. Front faces +Z. Each call returns a fresh Mesher.
// Material keys are deliberately aligned with the existing game material vocabulary.
import { Mesher, hex } from './mesher.js';

const C = {
  plaster: hex('#BEB5A3'), pale: hex('#D4C9B2'), cream: hex('#CDB98F'),
  brick: hex('#8E5944'), red: hex('#874536'), concrete: hex('#85847D'),
  dark: hex('#25282A'), glass: hex('#53666B'), steel: hex('#555B5D'),
  green: hex('#536B53'), roof: hex('#555653'), wood: hex('#72563D'),
  yellow: hex('#B69A62'), blue: hex('#526C7B'), white: hex('#D9D4C7')
};
const box = (m,k,x,y,z,w,h,d,col,extra={}) => m.box(k,x,y,z,w,h,d,{col,...extra});
const win = (m,x,y,z,w=1.05,h=1.35,trim=C.pale) => {
  box(m,'glass',x,y,z,w,h,0.12,C.dark);
  box(m,'plaster',x-w/2-0.045,y,z,0.09,h+0.12,0.17,trim);
  box(m,'plaster',x+w/2+0.045,y,z,0.09,h+0.12,0.17,trim);
  box(m,'plaster',x,y+h/2+0.06,z,w+0.18,0.1,0.17,trim);
  box(m,'plaster',x,y-h/2-0.06,z,w+0.18,0.1,0.17,trim);
  box(m,'steel',x,y,z+0.075,0.045,h,0.025,C.steel);
};
const facade = (m,{w,floors,floorH=2.8,z,spacing=3.1,cols=8,colour=C.plaster,trim=C.pale,balconies=false}) => {
  const h=floors*floorH;
  box(m,'plaster',0,0,0,w,h,0.65,colour);
  box(m,'concrete',0,0.05,0,w+0.25,0.35,0.9,C.concrete);
  for(let f=0;f<floors;f++) for(let i=0;i<cols;i++){
    const x=-w/2+spacing/2+i*spacing, y=1.05+f*floorH;
    win(m,x,y,0.39,1.05,1.45,trim);
    if(balconies && f>0 && (i%3===1)){
      box(m,'concrete',x,y-0.88,0.95,1.7,0.12,1.1,C.concrete);
      box(m,'steel',x,y-0.48,1.43,1.65,0.78,0.055,C.steel);
      for(let j=-2;j<=2;j++) box(m,'steel',x+j*0.31,y-0.48,1.43,0.035,0.72,0.055,C.steel);
    }
  }
  return h;
};
function panelka(m,o={}) {
  const w=o.width||32, floors=o.floors||5, h=facade(m,{w,floors,z:0,spacing:3.2,cols:10,colour:o.colour||hex('#A8A49A'),trim:hex('#C7C1B5'),balconies:true});
  box(m,'paint',0,h,0,w+0.5,0.35,1.1,C.roof);
  box(m,'paint',0,h+0.55,0,w+0.2,0.75,0.9,C.roof);
  for(let i=0;i<5;i++) box(m,'paint',-w/2+3+i*6,h+0.9,-0.05,1.1,0.45,0.75,C.concrete);
}
function brickBlock(m,o={}) {
  const w=o.width||25, floors=o.floors||4, h=facade(m,{w,floors,z:0,spacing:3.05,cols:8,colour:o.colour||C.brick,trim:hex('#D1BDA0'),balconies:true});
  box(m,'plaster',0,h-0.22,0,w+0.6,0.24,0.9,C.pale);
  box(m,'paint',0,h,0,w+0.7,0.55,1.25,C.roof);
  box(m,'plaster',0,h+0.3,0,w+0.3,0.18,1.1,C.pale);
}
function stalinBlock(m,o={}) {
  const w=o.width||28, floors=o.floors||7, h=facade(m,{w,floors,floorH:3.25,z:0,spacing:3.3,cols:8,colour:o.colour||C.cream,trim:C.white});
  box(m,'plaster',0,h,0,w+1,0.7,1.5,C.white);
  box(m,'paint',0,h+0.35,0,w+0.4,0.8,1.25,C.roof);
  const towerW=w*0.28;
  box(m,'plaster',0,h+0.7,0,towerW,5,1.3,C.cream);
  box(m,'plaster',0,h+5.7,0,towerW+1,0.45,1.55,C.white);
  m.lathe('paint',0,h+6.15,0,[[0,towerW*.62],[1,towerW*.45],[2.5,towerW*.2],[4,towerW*.015]],{n:4,col:C.green});
  m.rod('steel',[[0,h+10.1,0],[0,h+12.2,0]],0.055,{col:C.gold||C.yellow,n:6});
}
function shopfront(m,o={}) {
  const w=o.width||13, h=o.height||4.8, col=o.colour||hex('#B9B2A2');
  box(m,'plaster',0,0,0,w,h,0.6,col);
  box(m,'concrete',0,0,0,w+0.35,0.3,0.95,C.concrete);
  const n=o.bays||3, bw=w/n;
  for(let i=0;i<n;i++){
    const x=-w/2+bw*(i+.5);
    if(i===Math.floor(n/2)) {
      box(m,'glass',x,0.35,0.39,bw*.66,2.7,0.12,C.dark);
      box(m,'steel',x,0.35,0.47,bw*.66+0.12,2.85,0.08,C.steel);
    } else {
      box(m,'glass',x,0.45,0.39,bw*.82,2.3,0.12,C.glass);
      box(m,'steel',x,0.45,0.48,bw*.86,2.42,0.08,C.steel);
    }
  }
  box(m,'paint',0,3.3,0.48,w*.88,0.65,0.15,o.signColour||C.blue);
  box(m,'paint',0,h,0,w+0.5,0.3,0.9,C.roof);
}
function factory(m,o={}) {
  const w=o.width||34,d=o.depth||22,h=o.height||9;
  box(m,'brick',0,0,0,w,h,d,o.colour||hex('#874C3B'));
  for(let x=-w/2+3;x<w/2-1;x+=5) win(m,x,5,d/2+0.08,2.2,2.2,C.pale);
  box(m,'paint',0,h,0,w+0.6,0.45,d+0.6,C.roof);
  for(let x of [-w*.28,w*.28]) {
    m.tube('brick',x,h,0,1.25,1.05,7,{n:12,col:C.red});
    m.tube('paint',x,h+7,0,1.05,1.05,0.35,{n:12,col:C.dark});
  }
  box(m,'steel',0,1.7,d/2+0.16,4.2,3.2,0.18,C.dark);
}
function garageRow(m,o={}) {
  const count=o.count||5, w=3.2, d=6.2;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*(w+0.18);
    box(m,'concrete',x,0,0,w,2.7,d,C.concrete);
    box(m,'steel',x,0.15,d/2+0.08,w*.82,2.25,0.12,C.dark);
    for(let j=0;j<4;j++) box(m,'steel',x-w*.35+j*w*.23,0.15,d/2+0.16,0.055,2.25,0.08,C.steel);
    box(m,'paint',x,2.7,0,w+0.12,0.2,d+0.15,C.roof);
  }
}
function metroEntrance(m) {
  box(m,'concrete',0,0,0,12,0.7,6,C.concrete);
  box(m,'plaster',0,0.7,0,10,3.2,4.8,C.red);
  box(m,'paint',0,3.9,0,11,0.35,5.6,C.roof);
  box(m,'glass',0,0.75,2.43,5.8,2.9,0.12,C.dark);
  for(let x=-2.7;x<=2.7;x+=0.9) box(m,'steel',x,0.75,2.52,0.07,2.9,0.08,C.steel);
  box(m,'paint',0,4.4,2.9,7.2,0.55,0.18,C.red);
  box(m,'paint',0,4.4,3.01,5.6,0.14,0.05,C.white);
  // stairwell descending behind the glazed entrance
  for(let i=0;i<8;i++) box(m,'concrete',0,-i*.17,-1.7-i*.38,5.4,0.16,0.42,C.concrete);
}
function kiosk(m,o={}) {
  const w=o.width||3.2,d=o.depth||2.4;
  box(m,'plaster',0,0,0,w,2.65,d,C.yellow);
  box(m,'glass',0,0.7,d/2+0.04,w*.78,1.2,0.12,C.dark);
  box(m,'steel',0,0.7,d/2+0.12,w*.82,1.3,0.06,C.steel);
  box(m,'paint',0,2.65,0,w+0.3,0.25,d+0.3,C.roof);
  box(m,'paint',0,2.05,d/2+0.12,w*.85,0.28,0.08,C.blue);
}
function streetLamp(m) {
  m.tube('steel',0,0,0,0.07,0.055,5.2,{n:8,col:C.steel});
  m.rod('steel',[[0,5.1,0],[0.8,5.45,0],[1.5,5.35,0]],0.055,{col:C.steel,n:6});
  box(m,'glass',1.45,5.15,0,0.72,0.24,0.3,C.pale);
  m.box('concrete',0,0,0,0.55,0.25,0.55,{col:C.concrete});
}
function bench(m) {
  for(let i=0;i<4;i++) box(m,'wood',0,0.52,0.15+i*.16,1.8,0.09,0.12,C.wood);
  for(let x of [-0.72,0.72]) {
    box(m,'steel',x,0.22,0.35,0.1,0.48,0.1,C.steel);
    box(m,'steel',x,0.65,0.35,0.1,0.72,0.1,C.steel);
  }
}
function litterBin(m) {
  box(m,'steel',0,0.1,0,0.62,0.8,0.62,C.green);
  box(m,'steel',0,0.9,0,0.72,0.1,0.72,C.steel);
  box(m,'dry',0,0.65,0.32,0.35,0.18,0.04,C.dark);
}
function fence(m,o={}) {
  const w=o.width||8,h=o.height||1.7;
  box(m,'steel',0,0,0,w,h*.12,0.14,C.steel);
  box(m,'steel',0,h*.88,0,w,h*.12,0.14,C.steel);
  const n=Math.max(3,Math.floor(w/.32));
  for(let i=0;i<=n;i++) box(m,'steel',-w/2+i*w/n,h*.12,0,0.045,h*.76,0.07,C.steel);
  for(let x of [-w/2,w/2]) box(m,'concrete',x,0,0,.2,h+.2,.22,C.concrete);
}
function busStop(m) {
  box(m,'steel',0,0,0,4.5,2.7,.09,C.steel);
  box(m,'glass',-1.3,0.1,0,1.8,2.45,.07,C.glass);
  box(m,'glass',1.3,0.1,0,1.8,2.45,.07,C.glass);
  box(m,'paint',0,2.7,0,5,.18,1.6,C.roof);
  box(m,'wood',0,.52,.45,2.3,.12,.55,C.wood);
  box(m,'paint',-2.25,1.55,.1,.7,1.8,.12,C.blue);
}
function tree(m,o={}) {
  const h=o.height||7, r=o.radius||2.4;
  m.tube('wood',0,0,0,.18,.12,h*.52,{n:7,col:C.wood});
  m.ball('paint',0,h*.67,0,r,{n:7,m:5,sy:1.15,col:o.colour||hex('#47634A')});
}

function historicBlock(m,o={}) {
  const w=o.width||24, floors=o.floors||4, h=facade(m,{w,floors,floorH:3.1,z:0,spacing:3,cols:8,colour:o.colour||hex('#BDAE91'),trim:hex('#E0D3B8')});
  for(let y=1.1;y<h;y+=3.1) {
    box(m,'plaster',0,y+1.15,0,w+0.5,.18,.95,C.white);
    for(let x=-w/2+1.5;x<w/2-1;x+=3) {
      box(m,'plaster',x,y+1.85,.45,1.35,.18,.22,C.white);
      box(m,'plaster',x,y+2.0,.48,1.15,.12,.18,C.cream);
    }
  }
  box(m,'paint',0,h,0,w+.8,.55,1.3,C.roof);
  box(m,'plaster',0,h+.3,0,w+.4,.18,1.15,C.white);
}
function governmentBlock(m,o={}) {
  const w=o.width||36, d=o.depth||15, h=o.height||15;
  box(m,'plaster',0,0,0,w,h,d,C.cream);
  box(m,'concrete',0,0,0,w+1,.7,d+1,C.concrete);
  for(let x=-w/2+3;x<=w/2-2;x+=4) {
    win(m,x,2.4,d/2+.12,1.25,2.0,C.white);
    win(m,x,6.1,d/2+.12,1.25,2.0,C.white);
    win(m,x,9.8,d/2+.12,1.25,2.0,C.white);
    m.tube('plaster',x,0,d/2-0.18,.34,.3,h,{n:10,col:C.white});
    box(m,'plaster',x,0,d/2-.18,.85,.25,.85,C.white);
    box(m,'plaster',x,h-.25,d/2-.18,.85,.25,.85,C.white);
  }
  box(m,'plaster',0,h,0,w+1,.7,d+1,C.white);
  box(m,'paint',0,h+.7,0,w*.38,3,d*.7,C.roof);
  box(m,'plaster',0,h+3,0,w*.4,.35,d*.72,C.white);
  box(m,'paint',0,h+3.4,0,w*.24,1.4,d*.5,C.roof);
}
function officeBlock(m,o={}) {
  const w=o.width||24, d=o.depth||18, floors=o.floors||8, h=floors*3.1;
  box(m,'concrete',0,0,0,w+1,.5,d+1,C.concrete);
  box(m,'plaster',0,0,0,w,h,d,hex('#7C8585'));
  for(let y=1.2;y<h-1;y+=2.25) {
    box(m,'glass',0,y,d/2+.08,w-.6,1.25,.12,C.glass);
    box(m,'steel',0,y-.68,d/2+.16,w,.09,.16,C.steel);
    for(let x=-w/2+2;x<w/2;x+=4) box(m,'steel',x,y,d/2+.16,.055,1.35,.16,C.steel);
  }
  box(m,'paint',0,h,0,w+1,.45,d+1,C.roof);
  box(m,'plaster',0,h+.45,0,w*.48,1.2,d*.6,C.concrete);
}
function cinema(m,o={}) {
  const w=o.width||30,d=o.depth||18,h=o.height||8;
  box(m,'plaster',0,0,0,w,h,d,hex('#A8A49A'));
  box(m,'concrete',0,0,0,w+.8,.6,d+.8,C.concrete);
  box(m,'glass',0,1.7,d/2+.1,w*.62,2.8,.14,C.dark);
  box(m,'paint',0,4.2,d/2+.2,w*.78,1.1,.35,C.red);
  box(m,'paint',0,5.25,d/2+.22,w*.72,.16,.38,C.yellow);
  box(m,'paint',0,h,0,w+.4,.35,d+.4,C.roof);
  for(let x of [-w*.36,w*.36]) box(m,'plaster',x,0,d/2-2,3.8,h+1,4,C.white);
}
function railStation(m,o={}) {
  const w=o.width||42,d=o.depth||18,h=o.height||10;
  box(m,'plaster',0,0,0,w,h,d,C.cream);
  box(m,'concrete',0,0,0,w+1,.65,d+1,C.concrete);
  for(let x=-w/2+4;x<w/2-2;x+=4) win(m,x,3,d/2+.1,1.5,2.3,C.white);
  box(m,'plaster',0,h,0,w+1,.5,d+1,C.white);
  box(m,'paint',0,h+.4,0,w*.28,4,d*.7,C.roof);
  m.tube('paint',0,h+4,0,3.2,2.7,1.2,{n:12,col:C.roof});
  m.tube('plaster',0,h+5.2,0,2.3,.15,3.5,{n:12,col:C.white});
  box(m,'paint',0,2.0,d/2+.2,4.2,2.8,.2,C.dark);
  // Long platform canopy, supported independently from the station shell.
  for(let x=-w/2+2;x<=w/2-2;x+=8) {
    m.tube('steel',x,0,-d/2-3,.12,.12,5.2,{n:6,col:C.steel});
    box(m,'paint',x,5.2,-d/2-3,8,.18,6,C.roof);
  }
}
function orthodoxChurch(m,o={}) {
  const w=o.width||16, d=o.depth||22;
  box(m,'plaster',0,0,0,w,10,d,C.cream);
  box(m,'concrete',0,0,0,w+1,.5,d+1,C.concrete);
  for(let x of [-w*.28,w*.28]) win(m,x,3,d/2+.08,1.1,2.2,C.white);
  box(m,'plaster',0,10,0,w+1,.5,d+1,C.white);
  m.tube('plaster',0,10.5,0,3.6,3.2,4,{n:12,col:C.cream});
  m.tube('paint',0,14.5,0,3.1,.08,4.5,{n:18,col:C.green});
  m.ball('gold',0,19,0,.35,{n:8,m:5,sy:1.6,col:C.yellow});
  for(const [x,z] of [[-w*.36,-d*.32],[w*.36,-d*.32],[-w*.36,d*.32],[w*.36,d*.32]]) {
    m.tube('plaster',x,10.5,z,1.35,1.2,2.2,{n:10,col:C.white});
    m.tube('paint',x,12.7,z,1.2,.03,2.2,{n:16,col:C.red});
    m.ball('gold',x,14.9,z,.22,{n:8,m:5,sy:1.5,col:C.yellow});
  }
  box(m,'paint',0,0,d/2+.12,3.2,4.2,.18,C.dark);
}


function hrushchyovka(m,o={}) {
  const w=o.width||20, floors=o.floors||5, h=facade(m,{w,floors,floorH:2.5,z:0,spacing:2.8,cols:7,colour:hex('#B7B0A1'),trim:hex('#C7C0B4'),balconies:true});
  box(m,'paint',0,h,0,w+.3,.3,1,C.roof);
  for(let x=-w/2+2;x<w/2;x+=5) box(m,'plaster',x,h+.15,0,1.2,.35,.85,C.concrete);
}
function nineStoreyPanel(m,o={}) {
  const w=o.width||34, floors=o.floors||9, h=facade(m,{w,floors,floorH:2.75,z:0,spacing:3.1,cols:11,colour:hex('#A3A6A1'),trim:hex('#C9C6BB'),balconies:true});
  box(m,'paint',0,h,0,w+.4,.4,1.1,C.roof);
  for(let x=-w/2+2;x<w/2;x+=6) box(m,'plaster',x,h+.2,0,1.4,.4,.85,C.concrete);
}
function towerBlock(m,o={}) {
  const w=o.width||18, floors=o.floors||16, h=facade(m,{w,floors,floorH:2.85,z:0,spacing:3,cols:6,colour:hex('#A7A49B'),trim:hex('#D1C9B9'),balconies:true});
  box(m,'paint',0,h,0,w+.4,.5,1.1,C.roof);
  box(m,'plaster',0,h+.5,0,w*.5,2,.95,C.concrete);
  for(let f=0;f<floors;f++) for(let x of [-w*.42,w*.42]) box(m,'steel',x,1.2+f*2.85,.98,.08,1.65,.08,C.steel);
}
function hotelTower(m,o={}) {
  const w=o.width||42, d=o.depth||18, floors=o.floors||12, h=facade(m,{w,floors,floorH:3.1,z:0,spacing:3.4,cols:12,colour:hex('#C6B38F'),trim:C.white});
  box(m,'plaster',0,h,0,w+1,.7,d+1,C.white);
  box(m,'plaster',0,h+.7,0,w*.32,7,d*.72,C.cream);
  box(m,'plaster',0,h+7.7,0,w*.36,.45,d*.76,C.white);
  m.lathe('paint',0,h+8.15,0,[[0,w*.2],[2,w*.15],[5,w*.06],[7,.05]],{n:4,col:C.roof});
  m.rod('gold',[[0,h+15.2,0],[0,h+17.5,0]],.045,{col:C.yellow,n:6});
}
function marketHall(m,o={}) {
  const w=o.width||28,d=o.depth||18,h=o.height||6.5;
  box(m,'plaster',0,0,0,w,h,d,hex('#B7B2A5'));
  box(m,'concrete',0,0,0,w+.8,.55,d+.8,C.concrete);
  box(m,'glass',0,1.6,d/2+.1,w*.68,2.7,.12,C.glass);
  for(let x=-w/2+2;x<w/2;x+=4) box(m,'steel',x,1.6,d/2+.18,.07,2.7,.08,C.steel);
  box(m,'paint',0,h,0,w+.8,.3,d+.8,C.roof);
  for(let x=-w/2;x<=w/2;x+=w/2) {
    m.rod('steel',[[x,h, -d/2],[x,h+2.6,0],[x,h,d/2]],.09,{col:C.steel,n:6});
  }
  box(m,'paint',0,h+2.6,0,w+.3,.18,.18,C.roof);
}


function embassyBlock(m,o={}) {
  const w=o.width||30,d=o.depth||16,floors=o.floors||5,h=floors*3.2;
  box(m,'plaster',0,0,0,w,h,d,hex('#C7B99D'));
  box(m,'concrete',0,0,0,w+1,.65,d+1,C.concrete);
  for(let x=-w/2+2.5;x<=w/2-2;x+=3.5) {
    win(m,x,2.2,d/2+.1,1.15,1.8,C.white);
    win(m,x,5.4,d/2+.1,1.15,1.8,C.white);
    if(floors>2) win(m,x,8.6,d/2+.1,1.15,1.8,C.white);
  }
  for(let x=-w*.34;x<=w*.34;x+=w*.17) {
    m.tube('plaster',x,0,d/2-.2,.28,.25,h,{n:10,col:C.white});
    box(m,'plaster',x,0,d/2-.2,.72,.24,.72,C.white);
    box(m,'plaster',x,h-.24,d/2-.2,.72,.24,.72,C.white);
  }
  box(m,'plaster',0,h,0,w+1,.55,d+1,C.white);
  box(m,'paint',0,h+.55,0,w*.35,2.5,d*.65,C.roof);
  m.rod('gold',[[0,h+3.05,0],[0,h+4.4,0]],.045,{col:C.yellow,n:6});
}
function courtyardGate(m,o={}) {
  const w=o.width||9,h=o.height||4.5;
  for(let x of [-w/2,w/2]) {
    box(m,'plaster',x,0,0,.8,h+.5,1.1,C.cream);
    box(m,'plaster',x,h+.5,0,1.2,.35,1.4,C.white);
  }
  box(m,'plaster',0,h,0,w+.8,.55,1.1,C.cream);
  box(m,'steel',0,0,0,w-.9,.18,.12,C.steel);
  box(m,'steel',0,h-.2,0,w-.9,.18,.12,C.steel);
  for(let x=-w/2+.6;x<w/2-.4;x+=.32) box(m,'steel',x,0,0,.045,h-.2,.07,C.steel);
  for(let x of [-.18,.18]) m.rod('steel',[[x,0,.08],[x,1.4,.08],[x,2.8,.08],[x,3.8,.08]],.035,{col:C.yellow,n:5});
}
function securityCheckpoint(m) {
  box(m,'concrete',0,0,0,4.2,2.7,3.2,C.concrete);
  box(m,'plaster',0,0,0,3.8,2.55,2.8,hex('#BDB7A9'));
  box(m,'glass',0,1.35,1.48,2.4,.95,.1,C.glass);
  box(m,'steel',0,1.35,1.56,2.55,1.08,.08,C.steel);
  m.tube('steel',-3.8,0,0,.09,.09,1.05,{n:8,col:C.steel});
  m.rod('steel',[[-3.8,1.05,0],[-.3,1.05,0]],.07,{col:C.red,n:6});
  box(m,'paint',0,2.8,0,4.5,.18,3.5,C.roof);
}
function telephoneBooth(m) {
  box(m,'steel',0,0,0,1.35,2.45,.12,C.red);
  box(m,'glass',0,.12,.08,1.12,2.05,.08,C.glass);
  for(let x of [-.52,.52]) box(m,'steel',x,.12,.15,.07,2.05,.12,C.steel);
  box(m,'steel',0,2.25,.15,1.25,.12,.12,C.steel);
  box(m,'paint',0,1.35,.2,.35,.65,.08,C.yellow);
  box(m,'paint',0,2.5,0,1.5,.12,.2,C.red);
}
function marketStall(m,o={}) {
  const w=o.width||3.2,d=o.depth||2.4;
  for(let x of [-w/2,w/2]) for(let z of [-d/2,d/2]) m.tube('steel',x,0,z,.045,.045,2.3,{n:6,col:C.steel});
  for(let x of [-w/2,w/2]) m.rod('steel',[[x,2.3,-d/2],[x,2.55,0],[x,2.3,d/2]],.045,{col:C.steel,n:6});
  box(m,'wood',0,.95,d/2,w, .12,.55,C.wood);
  box(m,'paint',0,2.45,0,w+.3,.18,d+.3,o.canopy||C.red);
  box(m,'wood',0,.45,0,w,.9,d*.55,C.wood);
}


function yaroslavskyStation(m,o={}) {
  const w=o.width||38,d=o.depth||13,h=o.height||11;
  const wall=hex('#D7C8A8'), trim=hex('#E8DCC2'), green=hex('#526E55');
  box(m,'plaster',0,0,0,w,h,d,wall);
  box(m,'concrete',0,0,0,w+1,.7,d+1,C.concrete);
  // Long station frontage with regularly spaced tall windows.
  for(let x=-w/2+2.6;x<=w/2-2;x+=3.1) {
    win(m,x,4.0,d/2+.12,1.35,3.0,trim);
    box(m,'plaster',x,7.0,d/2+.15,1.65,.18,.28,trim);
  }
  // Strong green horizontal bands from the reference frontage.
  box(m,'paint',0,9.3,d/2+.18,w,.42,.28,green);
  box(m,'paint',0,1.0,d/2+.18,w,.28,.28,green);
  // Central raised tower and two cylindrical corner turrets.
  box(m,'plaster',0,h+2.7,0,12,5.4,d+1,wall);
  box(m,'plaster',0,h+5.45,0,13,.35,d+1.3,trim);
  m.tube('plaster',-13,0,0,2.25,2.25,h+2.2,{n:12,col:wall});
  m.tube('plaster',13,0,0,2.25,2.25,h+2.2,{n:12,col:wall});
  m.tube('paint',-13,h+2.2,0,2.3,.04,5.0,{n:12,col:C.roof});
  m.tube('paint',13,h+2.2,0,2.3,.04,5.0,{n:12,col:C.roof});
  // Steep central pyramidal roof; four-sided low-poly silhouette.
  m.lathe('paint',0,h+5.8,0,[[0,6.8,5.8],[1,5.7,4.8],[4,3.4,2.8],[7,.08,.08]],{n:4,col:C.roof});
  // Turret caps and small finials.
  m.tube('paint',-13,h+7.2,0,2.35,.04,4.0,{n:12,col:C.roof});
  m.tube('paint',13,h+7.2,0,2.35,.04,4.0,{n:12,col:C.roof});
  m.rod('steel',[[0,h+12.8,0],[0,h+14.2,0]],.045,{col:C.yellow,n:5});
  // Entrance and blank signboard for the in-game text/texture pass.
  box(m,'glass',0,2.0,d/2+.22,5.4,3.5,.16,C.dark);
  box(m,'paint',0,8.35,d/2+.28,9.5,.8,.18,green);
  box(m,'plaster',0,8.35,d/2+.39,8.8,.46,.05,trim);
}
function leningradskyStation(m,o={}) {
  const w=o.width||34,d=o.depth||12,h=o.height||12, yellow=hex('#C7A765'), light=hex('#E0C98F');
  box(m,'plaster',0,0,0,w,h,d,yellow);
  box(m,'concrete',0,0,0,w+1,.7,d+1,C.concrete);
  for(let x=-w/2+2.2;x<=w/2-1.5;x+=3.0) {
    win(m,x,4.0,d/2+.12,1.35,3.0,light);
    box(m,'plaster',x,6.0,d/2+.22,1.7,.22,.25,light);
  }
  // Classical central entrance pavilion with pediment and shallow pilasters.
  box(m,'plaster',0,0,d/2-.2,13,h+1,1.0,light);
  for(let x of [-5,-2.5,0,2.5,5]) {
    m.tube('plaster',x,0,d/2+.35,.25,.22,9.3,{n:10,col:light});
    box(m,'plaster',x,0,d/2+.35,.62,.3,.7,light);
    box(m,'plaster',x,9.1,d/2+.35,.62,.3,.7,light);
  }
  m.lathe('plaster',0,h+0.2,d/2-.1,[[0,7,1],[2,5.2,.8],[4,.1,.1]],{n:4,col:light});
  box(m,'plaster',0,h+1.2,0,w+1,.55,d+1,light);
  box(m,'paint',0,2.0,d/2+.62,4.8,3.3,.16,C.dark);
  for(let x of [-w/2+1,w/2-1]) box(m,'plaster',x,h-.1,0,1.2,.6,d+.5,light);
}
function gumDepartmentStore(m,o={}) {
  const w=o.width||46,d=o.depth||18,h=o.height||15, stone=hex('#C8BFA9');
  box(m,'plaster',0,0,0,w,h,d,stone);
  box(m,'concrete',0,0,0,w+1,.65,d+1,C.concrete);
  // Repeated arched-bay rhythm represented with paired piers and tall glazing.
  for(let x=-w/2+2.5;x<=w/2-2;x+=3.3) {
    win(m,x,3.1,d/2+.12,1.7,3.8,C.white);
    win(m,x,8.4,d/2+.12,1.7,3.8,C.white);
    box(m,'plaster',x,5.15,d/2+.2,2.15,.22,.28,C.white);
    box(m,'plaster',x,10.45,d/2+.2,2.15,.22,.28,C.white);
  }
  box(m,'plaster',0,6.0,d/2+.08,w+1,.5,.5,C.white);
  box(m,'plaster',0,12.3,d/2+.08,w+1,.65,.55,C.white);
  box(m,'paint',0,h,0,w+1,.65,d+1,C.roof);
  // Roofline pavilions and end corner emphasis.
  for(let x of [-w/2+2,w/2-2]) {
    box(m,'plaster',x,h,0,4,2.4,d+1,C.white);
    m.tube('paint',x,h+2.4,0,2.0,.04,1.8,{n:8,col:C.roof});
  }
}
function bolshoiTheatre(m,o={}) {
  const w=o.width||38,d=o.depth||25,h=o.height||12, stone=hex('#D5C9AE');
  box(m,'plaster',0,0,0,w,h,d,stone);
  box(m,'concrete',0,0,0,w+1,.75,d+1,C.concrete);
  for(let x=-w/2+3;x<=w/2-2;x+=4.5) win(m,x,4.2,d/2+.12,1.8,2.5,C.white);
  // Deep projecting classical portico and eight-column frontage.
  box(m,'plaster',0,0,d/2+1.8,25,9.2,4.0,stone);
  for(let x=-10.5;x<=10.5;x+=3) {
    m.tube('plaster',x,0,d/2+3.45,.42,.36,8.4,{n:12,col:C.white});
    box(m,'plaster',x,0,d/2+3.45,.95,.45,.95,C.white);
    box(m,'plaster',x,8.25,d/2+3.45,.95,.35,.95,C.white);
  }
  // Pediment and shallow roof sculpture plinth.
  m.lathe('plaster',0,9.2,d/2+1.8,[[0,13,2],[3,0.1,.2]],{n:3,col:C.white});
  box(m,'plaster',0,12.2,0,26,.55,5,C.white);
  // Simplified chariot/roof sculpture silhouette.
  box(m,'paint',0,12.9,0,4,.65,1.2,C.roof);
  m.tube('gold',0,13.2,0,.25,.18,1.2,{n:8,col:C.yellow});
}
function stalinistSkyscraper(m,o={}) {
  const w=o.width||28,d=o.depth||22,floors=o.floors||18,fh=3.0,h=floors*fh;
  box(m,'plaster',0,0,0,w,h,d,hex('#B9AE98'));
  box(m,'concrete',0,0,0,w+1,.8,d+1,C.concrete);
  for(let f=0;f<floors;f++) for(let x=-w/2+2;x<=w/2-1;x+=3.2) {
    win(m,x,1.5+f*fh,d/2+.12,1.25,1.8,C.white);
  }
  // Stepped central tower, setbacks and tall pyramidal crown.
  const tw=w*.46, td=d*.62;
  box(m,'plaster',0,h+2,0,tw,h*.32,td,hex('#C8BBA0'));
  box(m,'plaster',0,h+h*.32+2,0,tw*.78,3,td*.8,C.white);
  m.lathe('paint',0,h+h*.32+5,0,[[0,tw*.48,td*.48],[2,tw*.36,td*.36],[6,tw*.12,td*.12],[9,.08,.08]],{n:4,col:C.roof});
  m.rod('gold',[[0,h+h*.32+14,0],[0,h+h*.32+17,0]],.05,{col:C.yellow,n:6});
  for(let x of [-w*.42,w*.42]) {
    box(m,'plaster',x,h*.55,0,w*.16,h*.45,d*.8,hex('#C8BBA0'));
    box(m,'plaster',x,h*.55+h*.45,0,w*.18,.55,d*.85,C.white);
  }
}
function marketSquareStall(m,o={}) {
  const w=o.width||3.6,d=o.depth||2.5,canopy=o.canopy||C.red;
  const cloth=o.cloth||hex('#303C50');
  // Four light metal legs, pitched canopy rails and fabric roof.
  for(let x of [-w/2,w/2]) for(let z of [-d/2,d/2]) {
    m.tube('steel',x,0,z,.045,.045,2.45,{n:6,col:C.steel});
    box(m,'steel',x,2.4,z,.12,.1,.12,C.steel);
  }
  for(let x of [-w/2,w/2]) m.rod('steel',[[x,2.38,-d/2],[x,2.55,0],[x,2.38,d/2]],.04,{col:C.steel,n:6});
  box(m,'paint',0,2.48,0,w+.28,.16,d+.28,canopy);
  // Front valance and hanging fabric side panels, matching the reference stalls.
  box(m,'paint',0,2.22,d/2,w+.22,.42,.12,canopy);
  box(m,'paint',-w/2,1.68,0,.55,1.05,d*.82,cloth);
  box(m,'paint',w/2,1.68,0,.55,1.05,d*.82,o.sideCloth||hex('#52634F'));
  // Timber counter and dark lower storage.
  box(m,'wood',0,.92,d/2+.12,w,.16,.72,C.wood);
  box(m,'wood',0,.42,0,w-.12,.82,d*.62,hex('#493B2E'));
  box(m,'steel',0,.12,0,w+.08,.12,d*.72,C.steel);
  // Coloured produce boxes across the counter.
  const colours=[hex('#B84E3D'),hex('#C49B43'),hex('#627E55'),hex('#D0C5A7'),hex('#526C7B')];
  for(let i=0;i<10;i++) box(m,'paint',-w*.43+i*w*.095,1.18,d/2+.14,.29,.28,.32,colours[i%colours.length]);
  // Crates stored at the stall feet.
  for(let i=0;i<3;i++) box(m,'wood',-w*.32+i*w*.32,.24,-d/2-.18,.72,.45,.55,hex('#8A6846'));
}
function marketCrate(m,o={}) {
  const w=o.width||.8,h=o.height||.48,d=o.depth||.55;
  box(m,'wood',0,0,0,w,h,d,hex('#8A6846'));
  for(let y=-.12;y<=.12;y+=.12) {
    box(m,'wood',0,h*.5+y,0,w+.02,.055,d+.02,hex('#B18A5A'));
  }
  for(let x of [-w*.42,w*.42]) box(m,'wood',x,h*.5,0,.08,h+.04,d+.03,hex('#6F5137'));
}

const FACTORIES = {
  'moscow-panelka':panelka,'moscow-brick-block':brickBlock,'moscow-stalin-block':stalinBlock,
  'moscow-shopfront':shopfront,'moscow-factory':factory,'moscow-garage-row':garageRow,
  'moscow-historic-block':historicBlock,'moscow-government-building':governmentBlock,
  'moscow-office-block':officeBlock,'moscow-cinema':cinema,'moscow-rail-station':railStation,
  'moscow-orthodox-church':orthodoxChurch,
  'moscow-khrushchyovka':hrushchyovka,'moscow-nine-storey-panel':nineStoreyPanel,
  'moscow-tower-block':towerBlock,'moscow-hotel':hotelTower,'moscow-market-hall':marketHall,
  'moscow-embassy-block':embassyBlock,'moscow-courtyard-gate':courtyardGate,
  'moscow-security-checkpoint':securityCheckpoint,'telephone-booth':telephoneBooth,'market-stall':marketStall,
  'moscow-yaroslavsky-station':yaroslavskyStation,'moscow-leningradsky-station':leningradskyStation,
  'moscow-gum':gumDepartmentStore,'moscow-bolshoi-theatre':bolshoiTheatre,
  'moscow-stalinist-skyscraper':stalinistSkyscraper,'moscow-market-square-stall':marketSquareStall,'market-crate':marketCrate,
  'moscow-metro-entrance':metroEntrance,'soviet-kiosk':kiosk,'street-lamp':streetLamp,
  'park-bench':bench,'litter-bin':litterBin,'metal-fence':fence,'bus-stop':busStop,'street-tree':tree
};
export const ARCHITECTURE_ASSETS = Object.freeze(Object.keys(FACTORIES));
export function createArchitectureAsset(id, options={}) {
  const build=FACTORIES[id]; if(!build) throw new Error('Unknown architecture asset: '+id);
  const m=new Mesher(); build(m,options); return m;
}
export function createArchitectureSet(options={}) {
  return Object.fromEntries(ARCHITECTURE_ASSETS.map(id=>[id,createArchitectureAsset(id,options[id]||{})]));
}
