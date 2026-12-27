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
const FACTORIES = {
  'moscow-panelka':panelka,'moscow-brick-block':brickBlock,'moscow-stalin-block':stalinBlock,
  'moscow-shopfront':shopfront,'moscow-factory':factory,'moscow-garage-row':garageRow,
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
