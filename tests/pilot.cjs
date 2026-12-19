const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
// Physics-only pilot: canvas is a stub; the game file itself is never changed.
const createCanvas=(width,height)=>({width,height});
let src;let results=[];
function env(opts={},oldStorage){
 const {w=1280,h=720,mobile=false,render=false}=opts;
 const storage=oldStorage||new Map(),errors=[],timers=new Map(),handlers={},canHandlers={};let timer=0,now=0,cb;
 function canvas(main=false){let c=createCanvas(main?w:960,main?h:640);if(!render){const grad={addColorStop(){}};let ctx=new Proxy({canvas:c,createLinearGradient:()=>grad,createRadialGradient:()=>grad,createPattern:()=>({}),measureText:s=>({width:String(s).length*10}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),isPointInPath:()=>false},{get(t,p){return p in t?t[p]:()=>{}},set(t,p,v){t[p]=v;return true}});c.getContext=()=>ctx}
 c.style={};c.getBoundingClientRect=()=>({left:0,top:0,width:w,height:h});c.setPointerCapture=()=>{};c.addEventListener=(key,fn)=>(canHandlers[key]??=[]).push(fn);return c}
 const main=canvas(true),context={console:{log:console.log,warn(){},error:(...v)=>errors.push(v.map(x=>x?.stack||String(x)).join(' '))},Math:Object.create(Math),innerWidth:w,innerHeight:h,devicePixelRatio:1,screen:{width:w,height:h,orientation:{addEventListener(){}}},navigator:{maxTouchPoints:mobile?1:0},matchMedia:()=>({matches:mobile}),getComputedStyle:()=>({getPropertyValue:()=>0}),performance:{now:()=>now},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},setTimeout:(f)=>{timers.set(++timer,f);return timer},clearTimeout:id=>timers.delete(id),requestAnimationFrame:f=>(cb=f,1),addEventListener:(k,f)=>(handlers[k]??=[]).push(f),queueMicrotask:f=>{timers.set(++timer,f)},document:{hidden:false,getElementById:()=>main,createElement:()=>canvas(),documentElement:{},addEventListener(){},fullscreenElement:null}};
 let seed=opts.seed||12345;context.Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};context.window=context;vm.createContext(context);vm.runInContext(src,context,{timeout:15000});const a=context.__game;
 function flush(){const t=[...timers];timers.clear();for(let [,f] of t)f()}
 function step(n=1,dt=1/30){for(let k=0;k<n;k++){now+=dt*1000;a.physicsStep(dt);flush()}}
 function event(k,key,props={}){const ev={key,repeat:false,preventDefault(){},...props};for(let f of (handlers[k]??[]))f(ev)}
 function tap(b){for(let key of ['pointerdown','pointerup'])for(let f of canHandlers[key]??[])f({clientX:b.x+b.w/2,clientY:b.y+b.h/2,pointerType:'touch',pointerId:1,button:0,preventDefault(){}})}
 function start(){a.meta.tutorialDone=true;a.start();step();Object.assign(a.g,{spawnT:1e8,boatSpawn:1e8,pickupSpawn:1e8,folkSpawn:1e8,objs:[],boats:[],folk:[],pickups:[]})}
 return {a,step,flush,key:k=>event('keydown',k),tap,errors,storage,start,context}
}

const sources=[{version:'current',html:fs.readFileSync('源码/月下灯舟.html','utf8')}];
const base=process.argv.find(x=>x.startsWith('--baseline='));
if(base) sources.unshift({version:base.slice(11),html:execFileSync('git',['show',base.slice(11)+':game.html'],{encoding:'utf8'})});
const careful=process.argv.includes('--careful');
for(const {version,html} of sources) {
 const hooks=version==='current'?'physicsStep:update,choose:pickChoice,leaveChoice:closeChoice,':'physicsStep:un,choose:ft,leaveChoice:Ll,';
 src=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')).replace(/window\.__game\s*=\s*\{/,'window.__game={'+hooks);
 if(!src.includes('physicsStep:'))throw new Error('injection failed')
 for(const diff of (careful?['hard']:['easy','normal','hard'])) for(const seed of [12345,54321]){
  let {a,step,errors}=env({seed});a.meta.tutorialDone=true;a.setDiff(diff);a.start();
  for(let k=0;k<100000;k++){
   let g=a.g;
   if(a.state==='choice'){if(g.choiceStage==='ask')a.choose(careful&&g.choiceIdx===3?2:0);else a.leaveChoice();}
   if(a.state==='stopCg')a.finishStopCg();
   if(a.state==='shop'||a.state==='yard'){if(a.state==='yard')a.upgradeBoat();a.leaveStopUI();}
   if(a.state!=='playing'){if(a.state==='over'||a.state==='cg'||a.state==='win')break;continue;}
   if(k%(careful?6:9)===0){
    let scores=a.lanes.map((x,lane)=>{
     let c=Math.abs(lane-g.lane)*.3;
     for(const o of g.objs){if(o.got||o.hit)continue;let d=g.y-o.y;if(d < -40||d>260)continue;if(['rock','log','whirl'].includes(o.type)&&Math.abs(o.x-x)<80)c+=9*(1-d/300);else if(['lantern','gold','shield','lotus','pearl'].includes(o.type)&&Math.abs(o.x-x)<50)c-=.35*(1-d/300);}
     for(const o of g.boats){if(o.gone||o.type!=='rival')continue;let d=g.y-o.y;if(d> -50&&d<200&&Math.abs(o.x-x)<85)c+=5*(1-d/250);}
     return c;
    });
    let best=scores.indexOf(Math.min(...scores));g.lane+=Math.sign(best-g.lane);
    if(g.waves>0&&g.boats.some(o=>!o.gone&&o.type==='rival'&&o.y<g.y-40&&o.y>g.y-450)&&g.projectiles.length===0)a.fireWave();
    if(a.nearestPickup())a.tryPickup();
    if(g.nearStop)a.tryEnterStop();
   }
   step();
  }
  let row={version,diff,seed,state:a.state,distance:Math.round(a.g.dist),seconds:Math.round(a.g.t),hearts:a.g.hearts,coins:a.meta.coins,down:a.g.rivalDown,lanterns:a.g.lanterns,errors:errors.length};console.log(JSON.stringify(row));results.push(row);
 }
}
fs.writeFileSync('pilot-results.json',JSON.stringify(results,null,2));
assert(results.every(r=>r.errors===0 && ['over','cg','win'].includes(r.state)), 'Physics simulation failed');
