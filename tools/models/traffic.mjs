// Original, unbranded 1990s road and transit models. No external meshes or packages required.
// Run from the repository root: node tools/models/traffic.mjs
import fs from 'node:fs';

const specs = [
  {id:'omega',L:4.72,W:1.78,H:1.48,r:.30,wx:[1.35,-1.35],half:.72,type:'saloon'},
  {id:'pajero',L:4.65,W:1.82,H:1.90,r:.36,wx:[1.32,-1.25],half:.76,type:'suv'},
  {id:'golf',L:4.02,W:1.69,H:1.42,r:.29,wx:[1.22,-1.12],half:.67,type:'hatch'},
  {id:'gazelle',L:5.47,W:2,H:2.45,r:.36,wx:[1.55,-1.45],half:.84,type:'van'},
  {id:'militsiya',L:4.65,W:1.78,H:1.47,r:.30,wx:[1.33,-1.33],half:.72,type:'police'},
  {id:'ambulance',L:5.47,W:2,H:2.45,r:.36,wx:[1.55,-1.45],half:.84,type:'ambulance'},
  {id:'trolleybus',L:11.9,W:2.5,H:3.12,r:.42,wx:[3.75,-3.35],half:1.05,type:'trolleybus'},
  {id:'tram',L:14,W:2.5,H:3.1,r:.38,wx:[5,-5],half:1.05,type:'tram'}
];
const C={white:[255,255,255],glass:[255,255,255],black:[24,25,27],gap:[10,11,12],chrome:[190,195,198],trimc:[55,74,105],red:[176,35,30],blue:[42,76,140],lamp:[255,244,218],tail:[180,24,20],inside:[65,59,51]};
const mesh=()=>({pos:[],nor:[],col:[],tri:[]});
function box(parts,k,c,s,color){
 const m=parts[k]||(parts[k]=mesh()),[x,y,z]=c,[a,b,d]=s.map(v=>Math.max(.002,v/2));
 const F=[
 [[a,-b,-d],[a,b,-d],[a,b,d],[a,-b,d],[1,0,0]],[[-a,-b,d],[-a,b,d],[-a,b,-d],[-a,-b,-d],[-1,0,0]],
 [[-a,b,-d],[-a,b,d],[a,b,d],[a,b,-d],[0,1,0]],[[-a,-b,d],[-a,-b,-d],[a,-b,-d],[a,-b,d],[0,-1,0]],
 [[-a,-b,d],[a,-b,d],[a,b,d],[-a,b,d],[0,0,1]],[[a,-b,-d],[-a,-b,-d],[-a,b,-d],[a,b,-d],[0,0,-1]]
 ];
 for(const f of F){const n=m.pos.length/3;for(let i=0;i<4;i++){const q=f[i];m.pos.push(x+q[0],y+q[1],z+q[2]);m.nor.push(...f[4]);m.col.push(...color,255);}m.tri.push(n,n+1,n+2,n,n+2,n+3);}
}
function build(s,far=false){
 const p={},L=s.L,W=s.W,H=s.H,van=['van','ambulance','trolleybus','tram'].includes(s.type),transit=['trolleybus','tram'].includes(s.type),bh=transit?1.05:(van?Math.min(1.25,H*.48):.58);
 box(p,'body',[0,bh/2+.19,0],[W*.98,bh,L*.88],C.white);
 if(van){
  const cab=transit?L*.88:L*.29;box(p,'body',[0,bh+.55,transit?0:-L*.05],[W*.92,H-bh-.12,transit?L*.94:L*.74],C.white);
  if(!transit){box(p,'body',[0,H*.57,L*.30],[W*.94,H*.36,cab],C.white);box(p,'glass',[0,H*.72,L*.30+cab/2+.012],[W*.70,H*.22,.025],C.glass);box(p,'glass',[0,H*.72,L*.30-cab/2-.012],[W*.68,H*.20,.025],C.glass);}
  const n=far?Math.max(3,Math.floor(L/1.45)):Math.max(4,Math.floor(L/.9));
  for(let i=0;i<n;i++){const z=-L*.38+(i+.5)*L*.76/n;if(transit||s.type==='van')for(const side of [-1,1])box(p,'glass',[side*(W/2+.008),H*.69,z],[.018,H*.24,L*.76/n*.76],C.glass);}
  if(transit){box(p,'trimc',[0,.48,L*.46],[W*.98,.12,.035],s.type==='tram'?C.red:C.blue);box(p,'black',[0,H-.12,0],[.72,.12,1],C.black);
   if(s.type==='trolleybus')for(const side of [-1,1]){const x=side*.30;box(p,'chrome',[x,H+.25,-L*.10],[.045,.50,.045],C.chrome);box(p,'chrome',[x,H+.48,L*.10],[.045,.045,L*.43],C.chrome);}
   else{box(p,'black',[0,H+.12,0],[.06,.18,1.25],C.black);box(p,'chrome',[0,H+.24,0],[.045,.04,1.55],C.chrome);}
  }
 }else{
  const z=s.type==='suv'?.02:(s.type==='hatch'?-.03:-.02),cl=s.type==='suv'?L*.48:(s.type==='hatch'?L*.46:L*.43),ch=H-bh-.12;
  box(p,'body',[0,bh+ch/2,z],[W*.80,ch,cl],C.white);box(p,'body',[0,H-.07,z],[W*.78,.14,cl*.98],C.white);
  box(p,'glass',[0,bh+ch*.60,z+cl/2+.012],[W*.69,ch*.47,.025],C.glass);box(p,'glass',[0,bh+ch*.60,z-cl/2-.012],[W*.67,ch*.43,.025],C.glass);
  for(const side of [-1,1]){box(p,'glass',[side*W*.405,bh+ch*.60,z],[.018,ch*.43,cl*.67],C.glass);box(p,'black',[side*W*.405,bh+ch*.86,z],[.026,.035,cl*.71],C.black);box(p,'chrome',[side*W*.50,.72,0],[.018,.035,L*.62],C.chrome);for(const q of [L*.10,-L*.18])box(p,'black',[side*(W*.50+.012),.83,q],[.025,.035,.12],C.black);box(p,'black',[side*W*.53,.91,L*.22],[.16,.08,.22],C.black);box(p,'chrome',[side*W*.56,.92,L*.22],[.11,.035,.14],C.chrome);}
  if(s.type==='hatch'){box(p,'body',[0,.88,-L*.35],[W*.92,.22,L*.23],C.white);box(p,'glass',[0,1.13,-L*.34],[W*.58,.28,.025],C.glass);}
 }
 box(p,'black',[0,.34,L*.47],[W*.98,.13,.12],C.black);box(p,'black',[0,.34,-L*.47],[W*.98,.13,.12],C.black);
 for(const side of [-1,1]){box(p,'lampF',[side*W*.34,.68,L*.475],[W*.19,.15,.025],C.lamp);box(p,'lampR',[side*W*.34,.69,-L*.475],[W*.18,.20,.025],C.tail);}
 box(p,'black',[0,.62,L*.478],[W*.38,.20,.025],C.black);
 if(!far){
  for(let i=0;i<5;i++)box(p,'chrome',[0,.55+i*.035,L*.492],[W*.32,.012,.012],C.chrome);
  box(p,'plate',[0,.42,L*.495],[.42,.095,.012],C.white);box(p,'plate',[0,.42,-L*.495],[.42,.095,.012],C.white);
  box(p,'inside',[0,.57,-L*.03],[W*.70,.10,L*.42],C.inside);for(const side of [-1,1])box(p,'inside',[side*W*.20,.83,-.05],[.34,.48,.40],C.inside);
  box(p,'inside',[0,.90,L*.17],[W*.68,.08,.20],C.inside);box(p,'gap',[0,.31,0],[W*.80,.025,L*.78],C.gap);
  if(s.type==='police'||s.type==='ambulance'){const stripe=s.type==='police'?C.blue:C.red;for(const side of [-1,1]){box(p,'trimc',[side*W*.505,.62,0],[.025,.14,L*.66],stripe);if(s.type==='ambulance'){box(p,'trimc',[side*W*.52,1.42,0],[.028,.42,.11],C.red);box(p,'trimc',[side*W*.52,1.42,0],[.028,.11,.42],C.red);}}box(p,'beacon',[0,H+.035,0],[.58,.10,.16],C.blue);}
  if(s.type==='police')for(const side of [-1,1])for(let i=0;i<6;i++)box(p,'black',[side*W*.516,.63,-.42+i*.16],[.027,.035,.055],i%2?C.white:C.black);
  if(s.type==='suv'){box(p,'black',[0,H*.63,-L*.49],[.62,.70,.035],C.black);box(p,'chrome',[0,H*.63,-L*.515],[.42,.42,.035],C.chrome);}
  if(transit)box(p,'trimc',[0,.46,L*.44],[W*.98,.12,.04],s.type==='tram'?C.red:C.blue);
 }
 box(p,'shade',[0,.28,0],[W*.86,.08,L*.82],C.black);return p;
}
function pack(s){
 const near=build(s),far=build(s,true),all={...near};for(const [k,v] of Object.entries(far))if(['body','glass','black','lampF','lampR','trimc'].includes(k))all[k+'~']=v;
 const parts={},arrays={},chunks=[];let offset=0;
 const add=(name,a,width)=>{while(offset%4){chunks.push(0);offset++;}const at=offset,b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(const v of b)chunks.push(v);offset+=a.byteLength;arrays[name]=[a instanceof Int8Array?'int8':a instanceof Uint16Array?'uint16':a instanceof Uint32Array?'uint32':'uint8',at,a.length,width];};
 for(const [k,m] of Object.entries(all)){const n=m.pos.length/3;if(!n)continue;const pos=new Uint16Array(n*4),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<n;i++)for(let j=0;j<3;j++){const v=m.pos[i*3+j];lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],v);}const size=hi.map((v,j)=>Math.max(v-lo[j],1e-5));for(let i=0;i<n;i++)for(let j=0;j<3;j++)pos[i*4+j]=Math.round((m.pos[i*3+j]-lo[j])/size[j]*65535);
  const nor=new Int8Array(n*4);for(let i=0;i<n;i++){const l=Math.hypot(m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2])||1;for(let j=0;j<3;j++)nor[i*4+j]=Math.max(-127,Math.min(127,Math.round(m.nor[i*3+j]/l*127)));}
  const col=new Uint8Array(m.col.map(v=>Math.max(0,Math.min(255,Math.round(v))))),tri=new Uint16Array(m.tri);parts[k]={lo,size};add(k+'.pos',pos,4);add(k+'.nor',nor,4);add(k+'.tri',tri,1);if(k!=='shade')add(k+'.col',col,4);
 }
 const head={parts,kind:s.id,L:s.L,W:s.W,H:s.H,mapped:[],r:s.r,wx:s.wx,half:s.half,wheels:[]},json=JSON.stringify({...head,arrays}),h=Buffer.from(json);const pad=(4-h.length%4)%4,header=Buffer.concat([h,Buffer.alloc(pad,32)]),prefix=Buffer.alloc(4);prefix.writeUInt32LE(header.length);const body=Buffer.from(chunks);return Buffer.concat([prefix,header,body]);
}
for(const s of specs){const b=pack(s);fs.writeFileSync('models/a-'+s.id+'.bin',b);console.log(s.id,b.length+' bytes');}
