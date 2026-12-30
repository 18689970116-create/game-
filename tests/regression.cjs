const { chromium } = require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const assert=require('node:assert/strict');
const raw=fs.readFileSync('game.html','utf8');
const srv=http.createServer((req,res)=>{if(req.url==='/game.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(raw)}else if(req.url==='/index.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('index.html'))} else {res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));let url='http://127.0.0.1:'+srv.address().port+'/game.html';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
async function page(mobile=false,viewport){let ctx=await browser.newContext({viewport:viewport|| (mobile?{width:390,height:844}:{width:1280,height:720}),isMobile:mobile,hasTouch:mobile});let p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())});await p.addInitScript(()=>{let cb;window.requestAnimationFrame=f=>(cb=f,1);window.__step=(n=1,delta=16.6667)=>{for(let k=0;k<n;k++){window.__now=(window.__now??performance.now())+delta;cb(window.__now)}}});await p.goto(url);await p.waitForFunction(()=>!!window.__game);await p.evaluate(()=>__step());return {p,ctx,errors}}
async function get(p,f){return p.evaluate(f)}
const tests=[];async function run(name,f,opts={}){let {p,ctx,errors}=await page(opts.mobile,opts.viewport);try{let data=await f(p);tests.push({name,data,errors});console.log(JSON.stringify(tests.at(-1)))}catch(e){tests.push({name,error:e.message,errors});console.log(JSON.stringify(tests.at(-1)))}finally{await ctx.close()}}
const start=async p=>{await p.evaluate(()=>{__game.meta.tutorialDone=true;__game.start();__step();Object.assign(__game.g,{spawnT:1e8,boatSpawn:1e8,pickupSpawn:1e8,folkSpawn:1e8,objs:[],boats:[],folk:[],pickups:[]})})}
await run('Desktop start/pause/resume, movement and fire',async p=>{await start(p);await p.keyboard.press('ArrowRight');await p.keyboard.press('f');await p.keyboard.press('p');let paused=await get(p,()=>({state:__game.state,lane:__game.g.lane,projectiles:__game.g.projectiles.length,dist:__game.g.dist}));await get(p,()=>__step(5));let still=await get(p,()=>__game.g.dist);await p.keyboard.press('p');await get(p,()=>__step(5));return {paused,still,after:await get(p,()=>({state:__game.state,dist:__game.g.dist})),ok:paused.state==='paused'&&paused.lane===2&&paused.projectiles===5&&paused.dist===still}});
await run('Boat checks itself as obstruction',async p=>{await start(p);return get(p,()=>{let g=__game.g;let f={type:'friend',lane:1,x:480,y:100,speed:1,phase:0,bob:0,gone:false};g.boats=[f];let lanes=[f.lane];for(let k=0;k<12;k++){__step();lanes.push(f.lane)}return {lanes,switches:lanes.filter((v,k)=>k&&v!==lanes[k-1]).length,boatCount:g.boats.length}})});
await run('Story reward double after reload',async p=>{await start(p);await get(p,()=>{__game.g.dist=__game.CHOICE_DISTS[0]-1;__game.g.node=999;__game.saveRun();__game.saveMetaNow();__game.openChoice(0)});await p.keyboard.press('1');await p.waitForTimeout(80);let first=await get(p,()=>({coins:__game.meta.coins,run:JSON.parse(localStorage.yuexia_save_v2).run.dist,choice:__game.g.choices[0]}));await p.reload();await p.waitForFunction(()=>!!window.__game);await get(p,()=>{__game.continueRun();__game.openChoice(0);__step()});await p.keyboard.press('1');await p.waitForTimeout(80);return {first,second:await get(p,()=>({coins:__game.meta.coins,choice:__game.g.choices[0],savedChoice:JSON.parse(localStorage.yuexia_save_v2).run.choices[0]}))}});
await run('Nonfatal health and coin loss inconsistent after reload',async p=>{await start(p);await get(p,()=>{__game.meta.coins=20;__game.g.coinGain=20;__game.saveMetaNow();__game.g.inv=0;__game.saveRun();let g=__game.g;g.objs=[{type:'rock',lane:g.lane,x:g.x,y:g.y-10,hit:false}];__step()});await p.waitForTimeout(60);let hit=await get(p,()=>({hearts:__game.g.hearts,coins:__game.meta.coins,savedHearts:JSON.parse(localStorage.yuexia_save_v2).run.hearts}));await p.reload();await p.waitForFunction(()=>!!window.__game);return {hit,restored:await get(p,()=>{__game.continueRun();return {hearts:__game.g.hearts,coins:__game.meta.coins}})}});
await run('Magnet near-center collection',async p=>{await start(p);return get(p,()=>{let g=__game.g;g.magnet=5;__step();let last=g.speed;let f={type:'lantern',lane:g.lane,x:g.x,y:g.y-last*.0166667,phase:0}; g.objs=[f];__step();return {x:String(f.x),y:String(f.y),got:f.got,lanterns:g.lanterns,dist:g.dist}})});
await run('Win and death smoke',async p=>{await start(p);let win=await get(p,()=>{let game=__game,g=game.g;g.choices=game.CHOICES.map(c=>c.opts[0].key);g.dist=game.GOAL-.01;__step();return {state:game.state,wins:game.meta.wins,runs:game.meta.runs,dist:g.dist,score:g.score,save:JSON.parse(localStorage.yuexia_save_v2).run}});await start(p);let loss=await get(p,()=>{let game=__game,g=game.g;g.hearts=1;g.inv=0;g.objs=[{type:'rock',x:g.x,y:g.y-4,lane:g.lane}];__step();return {state:game.state,hearts:g.hearts,runs:game.meta.runs,save:JSON.parse(localStorage.yuexia_save_v2).run}});return {win,loss}});
await run('All seven choices lead to all valid endings',async p=>{await start(p);return get(p,()=>{let g=__game.g,choices=__game.CHOICES,counts={},count=0;for(let j=0;j<3**choices.length;j++){let n=j;g.choices=choices.map(c=>{let k=n%3;n=Math.floor(n/3);return c.opts[k].key});g.flags.letter=g.choices[4]==='carry'?'sealed':g.choices[4]==='read'?'read':'none';let e=__game.pickEnding();counts[e]=(counts[e]||0)+1;count++}return {count,counts,valid:Object.keys(counts).every(k=>__game.ENDINGS[k])}})});
await run('Desktop Enter on end CG',async p=>{await start(p);await get(p,()=>{__game.beginCG('reunion');__step()});for(let k=0;k<12 && await get(p,()=>__game.state==='cg');k++)await p.keyboard.press('Enter');let a=await get(p,()=>({state:__game.state,phase:__game.cg?.phase,i:__game.cg?.i}));await p.keyboard.press('Escape');return {afterEnter:a,afterEscape:await get(p,()=>__game.state)}});
await run('Mobile viewport buttons and tap',async p=>{await start(p);let q=await get(p,()=>({touch:__game.touch, lane:__game.g.lane}));let b=q.touch.buttons.find(b=>b.id==='lane-right');await p.touchscreen.tap(b.x+b.w/2,b.y+b.h/2);await get(p,()=>__step());let d=await get(p,()=>({lane:__game.g.lane,buttons:__game.touch.buttons}));let bounds=d.buttons.filter(b=>b.x<0||b.y<0||b.x+b.w>390.1||b.y+b.h>844.1);return {lane:d.lane,bounds,buttons:d.buttons.map(b=>b.id)}},{mobile:true});
await run('Small landscape buttons during choice',async p=>{await start(p);return get(p,()=>{__game.openChoice(0);__step();return {buttons:__game.touch.buttons,view:[innerWidth,innerHeight]}})},{mobile:true,viewport:{width:667,height:375}});
await run('Public helper duplicate stock',async p=>{await start(p);await get(p,()=>{__game.meta.coins=100;__game.meta.boatLevel=4;__game.meta.inv.wave=1;__game.setState('shop');__step()});return get(p,()=>({a:__game.addToCarry('wave'),b:__game.addToCarry('wave'),stock:__game.meta.inv.wave,carry:__game.meta.carry.slice()}))});
await run('Combo timer lost when reloading',async p=>{await start(p);await get(p,()=>{Object.assign(__game.g,{combo:6,comboT:2});__game.saveRun()});await p.reload();await p.waitForFunction(()=>!!window.__game);return get(p,()=>{__game.continueRun();Object.assign(__game.g,{spawnT:1e8,boatSpawn:1e8,folkSpawn:1e8,pickupSpawn:1e8,objs:[]});__step(240);return {combo:__game.g.combo,comboT:__game.g.comboT,elapsed:4}})});
await run('Dock visit and upgrade inconsistent after reload',async p=>{await start(p);await get(p,()=>{__game.meta.coins=200;__game.saveMetaNow();__game.g.dist=__game.RIVER_STOPS.find(s=>s.type==='yard').d;__game.saveRun();__game.tryEnterStop();__game.finishStopCg();__game.upgradeBoat()});await p.waitForTimeout(100);let before=await get(p,()=>({level:__game.meta.boatLevel,done:__game.g.stopsDone,saved:JSON.parse(localStorage.yuexia_save_v2).run.stopsDone}));await p.reload();await p.waitForFunction(()=>!!window.__game);return {before,after:await get(p,()=>{__game.continueRun();return {level:__game.meta.boatLevel,done:__game.g.stopsDone,state:__game.state}})}});
await run('Zero lantern gift',async p=>{await start(p);await get(p,()=>{__game.g.lanterns=0;__game.openChoice(2)});await p.keyboard.press('1');return get(p,()=>({lanterns:__game.g.lanterns,choices:__game.g.choices[2],flag:__game.g.flags.gave,result:__game.g.choiceResult.line}))});
await run('Mobile shop prevents duplicate equip via UI',async p=>{await start(p);await get(p,()=>{__game.meta.boatLevel=4;__game.meta.inv.wave=1;__game.setState('shop');__step()});let b=await get(p,()=>__game.touch.buttons.find(b=>b.id==='equip-wave'));let tap=async()=>{await p.touchscreen.tap(b.x+b.w/2,b.y+b.h/2);await get(p,()=>__step())};await tap();await tap();return get(p,()=>({carry:__game.meta.carry.slice(),stock:__game.meta.inv.wave}))},{mobile:true});
await run('Low fps clock clamp',async p=>{await start(p);return get(p,()=>{let g=__game.g,begin=g.t;__step(100,100);return {virtualWallSeconds:10,gameSeconds:g.t-begin,dist:g.dist}})});
await run('Mobile 320x568 small display and 568x320 landscape',async p=>{await start(p);let a=await get(p,()=>({buttons:__game.touch.buttons.filter(b=>b.id!=='banner'),view:[innerWidth,innerHeight]}));await p.setViewportSize({width:568,height:320});await get(p,()=>__step());let b=await get(p,()=>({buttons:__game.touch.buttons.filter(b=>b.id!=='banner'),view:[innerWidth,innerHeight]}));return {a,b}},{mobile:true,viewport:{width:320,height:568}});
await run('Seven natural checkpoint transitions with accelerated distance setup',async p=>{await start(p);let rows=[];for(let j=0;j<7;j++){const r=await get(p,()=>0);let entered=await p.evaluate(j=>{let game=__game,g=game.g,d=game.CHOICES[j].d;Object.assign(g,{dist:d-27,inv:999,objs:[],boats:[],speedBlend:1,slow:0,routeMod:null,spawnT:1e8,boatSpawn:1e8,pickupSpawn:1e8});for(let k=0;k<300&&game.state==='playing';k++)__step(1,50);return {state:game.state,position:g.dist,index:g.choiceIdx,target:d}},j);await p.keyboard.press('1');await p.keyboard.press('Enter');await p.keyboard.press('Enter');await get(p,()=>__step());rows.push({...entered,selected:await p.evaluate(j=>({choice:__game.g.choices[j],state:__game.state}),j)})}let end=await get(p,()=>{__game.g.dist=__game.GOAL-.1;for(let n=0;n<120&&__game.state==="playing";n++)__step(1,50);return {state:__game.state,ending:__game.g.endingId,wins:__game.meta.wins}});return {rows,end}});
await run('Ammo capacity mismatch',async p=>{return get(p,()=>{let a=__game;a.meta.boatLevel=4;a.meta.inv.wave=5;a.meta.carry=Array(5).fill("wave");a.start();return {waves:a.g.waves,documentedFormulaCapacity:3+2*a.g.runCarry.filter(x=>x==="wave").length}})});

await run('Legacy 1.2.1 migration and menu shop preservation',async p=>{
 await start(p);
 const legacy=await get(p,()=>{Object.assign(__game.g,{dist:3702,combo:6,comboT:2});__game.meta.coins=100;__game.saveRun();let v=JSON.parse(localStorage.yuexia_save_v2);v.run.v='1.2.1';delete v.run.comboT;return v});
 await p.addInitScript(v=>{if(!sessionStorage.migrationInjected){sessionStorage.migrationInjected='1';localStorage.yuexia_run=JSON.stringify(v.run);localStorage.yuexia_meta=JSON.stringify(v.meta);localStorage.removeItem('yuexia_save_v2')}},legacy);
 await p.reload();await p.waitForFunction(()=>!!window.__game);
 let first=await get(p,()=>{__game.continueRun();return {dist:__game.g.dist,combo:__game.g.combo,coins:__game.meta.coins}});
 await get(p,()=>{__game.toMenu();__game.setState('shop');__game.meta.coins=99;__game.saveMetaNow()});
 await p.reload();await p.waitForFunction(()=>!!window.__game);
 return {first,after:await get(p,()=>{__game.continueRun();return {dist:__game.g.dist,combo:__game.g.combo,coins:__game.meta.coins}})};
});
await run('Ammo removal in dock',async p=>{await get(p,()=>{let a=__game;a.meta.boatLevel=4;a.meta.inv.wave=5;a.meta.carry=Array(5).fill('wave');a.start();a.g.dist=a.RIVER_STOPS.find(s=>s.type==='yard').d;a.tryEnterStop();a.finishStopCg();for(let k=4;k>=0;k--)a.removeFromCarry(k);a.leaveStopUI()});return get(p,()=>({waves:__game.g.waves,carry:__game.g.runCarry,state:__game.state}))});
await run('Shield collision survives reload',async p=>{await start(p);await get(p,()=>{let g=__game.g;g.shield=true;g.inv=0;__game.saveRun();g.objs=[{type:'rock',lane:g.lane,x:g.x,y:g.y-10,hit:false}];__step()});await p.reload();await p.waitForFunction(()=>!!window.__game);return get(p,()=>{__game.continueRun();return {shield:__game.g.shield,hearts:__game.g.hearts}})});
await run('Difficulty and cycle balance matrix',async p=>{await start(p);return get(p,()=>{let a=__game,rows=[];for(let wins of [0,3,10,100])for(let diff of ['easy','normal','hard']){a.meta.wins=wins;a.setDiff(diff);a.start();a.g.dist=a.GOAL-100;rows.push({wins,diff,hearts:a.g.hearts,recharge:a.waveRecharge(),hp:a.rivalStats().hp,touch:a.rivalStats().touch,speed:a.cycleScale().speed,gap:a.cycleScale().gap,itemHeart:a.cycleScale().itemHeart})}return rows})});
await run('Gear improves damage without increasing rival HP',async p=>{await start(p);return get(p,()=>{let a=__game;a.g.dist=a.STAGES[4].from;let r={type:'rival',hp:20,x:480,y:200};let hp0=a.rivalStats().hp;a.applyDamageToRival(r,1);let damage0=20-r.hp;a.meta.boatLevel=4;a.meta.carry=Array(5).fill('wave');a.start();a.g.dist=a.STAGES[4].from;let hp1=a.rivalStats().hp;r.hp=20;a.applyDamageToRival(r,1);let damage1=20-r.hp;return {hp0,hp1,damage0,damage1,touch:a.rivalStats().touch}})});
await run('Overkill payout bounded and one kill bonus',async p=>{await start(p);return get(p,()=>{let a=__game;a.meta.boatLevel=4;a.g.runCarry=Array(5).fill('wave');let r={type:'rival',hp:1,x:480,y:200};a.applyDamageToRival(r,1);let coins=a.meta.coins;a.applyDamageToRival(r,1);return {coins,after:a.meta.coins,down:a.g.rivalDown,gone:r.gone}})});
await run('Rapid firing cooldown and automatic recharge',async p=>{await start(p);return get(p,()=>{let a=__game,g=a.g;g.node=999;let initial=g.waves;a.fireWave();a.fireWave();let rapid=g.waves;__step(24);a.fireWave();let second=g.waves;__step(500);return {initial,rapid,second,recharged:g.waves}})});
await run('Collision protects banked coins',async p=>{await start(p);return get(p,()=>{let a=__game,g=a.g;a.meta.coins=100;g.coinGain=0;g.inv=0;g.objs=[{type:'rock',x:g.x,y:g.y-4,lane:g.lane}];__step();return {coins:a.meta.coins,hearts:g.hearts,loss:g.coinLoss||0}})});
await run('Shipyard heals once and charm swap cannot farm hearts',async p=>{await start(p);return get(p,()=>{let a=__game;a.meta.boatLevel=1;a.meta.inv.charm=1;a.meta.carry=['charm'];a.start();let g=a.g;g.hearts=1;const yard=a.RIVER_STOPS.find(s=>s.type==='yard');g.dist=yard.d;a.tryEnterStop();a.finishStopCg();let healed=g.hearts;a.removeFromCarry(0);a.leaveStopUI();let shop=a.RIVER_STOPS.find(s=>s.type==='shop'&&s.d>yard.d);g.dist=shop.d;g.nearStop=null;a.tryEnterStop();a.finishStopCg();a.addToCarry('charm');a.leaveStopUI();let after=g.hearts;g.dist=yard.d;g.nearStop=null;a.tryEnterStop();a.finishStopCg();return {healed,after,max:g.maxHearts,state:a.state,afterReturn:g.hearts}})});
await run('Save v1.2.2 migration keeps inventory and old run',async p=>{await start(p);const legacy=await get(p,()=>{let a=__game;a.meta.coins=207;a.meta.inv.charm=1;a.meta.carry=['charm'];a.start();a.g.dist=3702;a.g.hearts=2;a.saveRun();let s=JSON.parse(localStorage.yuexia_save_v2);s.run.v='1.2.2';delete s.run.itemGrants;return s});await p.addInitScript(v=>{if(!sessionStorage.v122){sessionStorage.v122='1';localStorage.yuexia_save_v2=JSON.stringify(v)}},legacy);await p.reload();await p.waitForFunction(()=>!!window.__game);return get(p,()=>{let a=__game;a.continueRun();return {dist:a.g.dist,coins:a.meta.coins,hearts:a.g.hearts,grants:a.g.itemGrants,v:JSON.parse(localStorage.yuexia_save_v2).run.v}})});
await run('Completion reward capped independently of score',async p=>{await start(p);return get(p,()=>{let a=__game,g=a.g;g.node=999;g.lanterns=9999;g.lanternScore=1e8;g.choices=a.CHOICES.map(c=>c.opts[0].key);g.dist=a.GOAL-.01;__step();return {coins:a.meta.coins,earned:g.earned,wins:a.meta.wins}})});
await run('Drifting log stays inside its assigned lane',async p=>{await start(p);return get(p,()=>{let a=__game,g=a.g;g.node=999;g.inv=100;let log={type:'log',lane:0,x:a.lanes[0],y:-100,drift:1,phase:0};g.objs=[log];let max=0;for(let k=0;k<120;k++){__step();max=Math.max(max,Math.abs(log.x-a.lanes[0]));}return {max}})});
await run('Spent run coins cannot expose banked coins to damage',async p=>{await get(p,()=>{let a=__game;a.meta.coins=100;a.start();let g=a.g;a.meta.coins=170;g.coinGain=70;g.dist=a.RIVER_STOPS.find(s=>s.type==='yard').d;a.tryEnterStop();a.finishStopCg();a.upgradeBoat();a.leaveStopUI();g.inv=0;g.node=999;g.objs=[{type:'rock',lane:g.lane,x:g.x,y:g.y-4,hit:false}];__step();return true});return get(p,()=>({coins:__game.meta.coins,loss:__game.g.coinLoss,level:__game.meta.boatLevel,floor:__game.g.bankFloor,remainingRisk:__game.collisionCost(false,0)}))});
await run('NPC heading follows travel and attack direction',async p=>{await start(p);return get(p,()=>{const a=__game,g=a.g;g.inv=100;const friend={type:'friend',lane:0,x:a.lanes[1],y:100,phase:0,speed:.7,hp:0,gone:false};g.boats=[friend];__step(12);const left=Math.sin(friend.heading)<0;friend.lane=2;__step(30);const right=Math.sin(friend.heading)>0;const rival={type:'rival',lane:1,x:a.lanes[1],y:g.y-200,phase:1,speed:.75,hp:5,maxHp:5,touch:1,gone:false,ai:'warn',attack:'ram',timer:2,targetX:a.lanes[2],targetY:g.y,turns:0};g.boats=[rival];__step(30);const aim=Math.sin(rival.heading)>0&&Math.cos(rival.heading)<0;rival.ai='ram';rival.timer=1.6;__step(12);const charge=Math.sin(rival.heading)>0;rival.ai='recover';rival.timer=2;rival.y=g.y-70;__step(30);return {left,right,aim,charge,retreat:Math.cos(rival.heading)>.8}})});
await run('Saved-run menu remains tappable in compact landscape',async p=>{
  await start(p);
  const buttons=await get(p,()=>{
    const root=document.documentElement.style;
    root.setProperty('--sat-l','40px');
    root.setProperty('--sat-r','24px');
    root.setProperty('--sat-b','16px');
    __game.fit();
    __game.toMenu();
    __step(2);
    return __game.touch.buttons;
  });
  for(const button of buttons){
    assert(button.x>=48 && button.y>=0 && button.x+button.w<=536.01 && button.y+button.h<=296.01);
    assert(button.w>=48 && button.h>=48);
  }
  for(const [i,first] of buttons.entries()){
    for(const second of buttons.slice(i+1)){
      assert(first.x+first.w<=second.x || second.x+second.w<=first.x ||
        first.y+first.h<=second.y || second.y+second.h<=first.y, `${first.id} overlaps ${second.id}`);
    }
  }
  const tap=async id=>{
    const button=buttons.find(button=>button.id===id);
    assert(button, `missing ${id}`);
    await p.touchscreen.tap(button.x+button.w/2,button.y+button.h/2);
    await get(p,()=>__step());
  };
  await tap('diff-hard');
  assert.equal(await get(p,()=>__game.diff),'hard');
  await tap('continue');
  assert.equal(await get(p,()=>__game.state),'playing');
  return {ok:true};
},{mobile:true,viewport:{width:568,height:320}});

await run('Second finger can fire without interrupting a river swipe',async p=>{
  await start(p);
  return get(p,()=>{
    const game=__game;
    const canvas=document.querySelector('canvas');
    const {play,buttons}=game.touch;
    const fire=buttons.find(button=>button.id==='fire');
    const startX=play.x+play.w/2;
    const startY=play.y+play.h/2;
    const send=(type,id,x,y)=>canvas.dispatchEvent(new PointerEvent(type,{
      pointerType:'touch',pointerId:id,clientX:x,clientY:y,bubbles:true
    }));
    const before={waves:game.g.waves,lane:game.g.lane};
    send('pointerdown',1,startX,startY);
    send('pointerdown',2,fire.x+fire.w/2,fire.y+fire.h/2);
    send('pointercancel',2,fire.x+fire.w/2,fire.y+fire.h/2);
    send('pointermove',1,startX+20,startY);
    const jitter=game.g.lane;
    send('pointermove',1,startX+35,startY);
    send('pointerup',1,startX+35,startY);
    return {before,jitter,lane:game.g.lane,waves:game.g.waves};
  });
},{mobile:true,viewport:{width:568,height:320}});

await run('Desktop keeps mouse and keyboard controls in a narrow window with touchscreen hardware',async p=>{
  await start(p);
  const layout=()=>get(p,()=>({touch:__game.touchLayout,buttons:__game.touch.buttons.length}));
  assert(await get(p,()=>matchMedia('(pointer: fine)').matches));
  assert.deepEqual(await layout(),{touch:false,buttons:0});
  await get(p,()=>{
    Object.defineProperty(navigator,'maxTouchPoints',{value:10,configurable:true});
    __game.fit();
    __step(2);
  });
  assert.deepEqual(await layout(),{touch:false,buttons:0});
  await p.setViewportSize({width:390,height:844});
  await get(p,()=>__step(2));
  assert.deepEqual(await layout(),{touch:false,buttons:0});
  await p.keyboard.press('ArrowRight');
  assert.equal(await get(p,()=>__game.g.lane),2);
  return {ok:true};
},{viewport:{width:700,height:420}});

await run('Mouse steering keeps the pointer visible',async p=>{
  await start(p);
  await p.mouse.move(700,350);
  await get(p,()=>__step());
  return get(p,()=>__game.mouse);
});

await run('Rival patrols spawn more often and combat keeps existing rocks',async p=>{
  await start(p);
  return get(p,()=>{
    const a=__game,g=a.g,random=Math.random;
    try{
      g.boatSpawn=0;
      Math.random=()=>0.14;
      __step(2);
    } finally { Math.random=random; }
    const rival=g.boats.find(b=>b.type==='rival');
    const interval=g.boatSpawn;
    if(!rival) return {rival:false,interval};
    rival.y=g.y-230;
    const rock={type:'rock',lane:0,x:a.lanes[0],y:g.y-120,phase:0};
    g.objs=[rock];
    const rockY=rock.y;
    __step(2);
    const kept=g.inCombat&&g.objs.includes(rock)&&rock.y>rockY;
    g.boats=[];
    g.dist=a.CHOICE_DISTS[0]-70;
    __step(2);
    const fading=g.objs.includes(rock)&&rock.fade>0&&rock.fade<1;
    __step(40);
    return {rival:true,interval,kept,fading,removed:!g.objs.includes(rock)};
  });
});

await run('River stops alternate every two thousand meters',async p=>{
  await start(p);
  return get(p,()=>{
    const a=__game;
    const visits=a.RIVER_STOPS.map(stop=>{
      a.g.dist=stop.d;
      a.tryEnterStop();
      a.finishStopCg();
      const entered=a.state===stop.type;
      a.leaveStopUI();
      a.tryEnterStop();
      return {d:stop.d,type:stop.type,entered,visited:a.g.stopsDone[stop.id],reopened:a.state!=='playing'};
    });
    return {visits,ids:new Set(a.RIVER_STOPS.map(stop=>stop.id)).size};
  });
});

for(const mobile of [false,true]){
  await run(`${mobile?'Touch':'Desktop'} shop renders purchase and insufficient funds notices`,async p=>{
    await start(p);
    const button=await get(p,()=>{
      const a=__game;
      const canvas=document.querySelector('canvas');
      const ctx=canvas.getContext('2d');
      const fillText=ctx.fillText;
      window.__shopText=[];
      ctx.fillText=function(text,...args){ window.__shopText.push(text); return fillText.call(this,text,...args); };
      a.meta.coins=50;
      a.setState('shop');
      __step(2);
      if(a.touchLayout){
        const buy=a.touch.buttons.find(b=>b.id==='buy-charm');
        return {x:buy.x+buy.w/2,y:buy.y+buy.h/2};
      }
      const {x,y,s}=a.field;
      const rect=canvas.getBoundingClientRect();
      const viewScale=Math.min(rect.width/a.SW,rect.height/a.SH);
      return {x:rect.left+(rect.width-a.SW*viewScale)/2+(x+605*s)*viewScale,
              y:rect.top+(rect.height-a.SH*viewScale)/2+(y+214*s)*viewScale};
    });
    const click=()=>mobile?p.touchscreen.tap(button.x,button.y):p.mouse.click(button.x,button.y);
    await click();
    await get(p,()=>__step(2));
    await click();
    return get(p,()=>{
      __step(2);
      const a=__game;
      return {coins:a.meta.coins,stock:a.meta.inv.charm,
        bought:__shopText.includes('已购买护心符，可装入携带槽'),
        denied:__shopText.includes('购买护心符还差 40 灯钱')};
    });
  },{mobile});
}

await run('A late 30 km save resumes on the 10 km route without scaling twice',async p=>{
  await start(p);
  const legacy=await get(p,()=>{
    const save=JSON.parse(localStorage.yuexia_save_v2);
    Object.assign(save.run,{
      v:'1.3.2',dist:24000,dock:'yard',ambushI:3,
      choices:__game.CHOICES.map((choice,index)=>index<6?choice.opts[0].key:null),
      routeMod:{until:24600,kind:'mist',speed:1.14},pendingAmbush:{d:24300,n:3},
      stopsDone:{'yard-wusuo':true}
    });
    return save;
  });
  await p.addInitScript(save=>{
    if(sessionStorage.shortRouteMigrationInjected) return;
    sessionStorage.shortRouteMigrationInjected='1';
    localStorage.yuexia_save_v2=JSON.stringify(save);
  },legacy);
  const resume=async()=>{
    await p.reload();
    await p.waitForFunction(()=>!!window.__game);
    return get(p,()=>{
      const a=__game;
      a.continueRun();
      const save=JSON.parse(localStorage.yuexia_save_v2).run;
      return {dist:a.g.dist,stage:a.stageAt(a.g.dist).id,dock:a.state,
        until:a.g.routeMod.until,ambush:a.g.pendingAmbush.d,ambushI:a.g.ambushI,
        visited:a.g.stopsDone['yard-wusuo'],choices:a.g.choices.filter(Boolean).length,v:save.v};
    });
  };
  const first=await resume(), second=await resume();
  assert.deepEqual(second,first);
  return first;
});

await run('Desktop HUD does not draw or register touch-style navigation pads',async p=>{
  await start(p);
  return get(p,()=>{
    const game=__game;
    const canvas=document.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    const arc=ctx.arc;
    let touchCircles=0;
    ctx.arc=function(x,y,r,...angles){
      if((y===576&&r===36&&(x===64||x===896))||(x===480&&y===584&&r===30)) touchCircles++;
      return arc.call(this,x,y,r,...angles);
    };
    try { __step(2); } finally { ctx.arc=arc; }

    const lane=game.g.lane, waves=game.g.waves;
    const field=game.field, rect=canvas.getBoundingClientRect();
    const scale=Math.min(rect.width/game.SW,rect.height/game.SH);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{
      pointerType:'mouse',button:0,
      clientX:rect.left+(rect.width-game.SW*scale)/2+(field.x+64*field.s)*scale,
      clientY:rect.top+(rect.height-game.SH*scale)/2+(field.y+576*field.s)*scale
    }));
    return {touchCircles,laneUnchanged:game.g.lane===lane,fired:game.g.waves===waves-1};
  });
});

await browser.close();srv.close();fs.writeFileSync('test-results.json',JSON.stringify(tests,null,2));
const expect=[
 d=>d.ok && d.after.state==='playing' && d.after.dist>d.still,
 d=>d.switches===0 && d.boatCount===1,
 d=>d.first.coins===3 && d.second.coins===3 && d.second.savedChoice==='help',
 d=>d.hit.hearts===2 && d.hit.savedHearts===2 && d.restored.hearts===2 && d.restored.coins===16,
 d=>d.got && d.lanterns===1 && Number.isFinite(Number(d.x)) && Number.isFinite(Number(d.y)),
 d=>d.win.dist===10000 && d.win.wins===1 && d.win.save===null && d.loss.hearts===0 && d.loss.save===null,
 d=>d.valid && d.count===2187 && Object.keys(d.counts).length===11,
 d=>d.afterEnter.state==='win' && d.afterEscape==='menu',
 d=>d.lane===2 && d.bounds.length===0,
 d=>d.buttons.filter(b=>b.id.startsWith('choice-')&&b.id!=='choice-catch').every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=d.view[0]&&b.y+b.h<=d.view[1]),
 d=>d.a && !d.b && d.carry.length===1,
 d=>d.combo===0 && d.comboT<=0,
 d=>d.before.level===1 && d.after.level===1 && d.after.state==='yard' && d.after.done['yard-luhua'],
 d=>d.lanterns===0 && d.choices==='give' && d.flag && d.result.includes('备用灯'),
 d=>d.carry.length===1 && d.stock===1,
 d=>Math.abs(d.gameSeconds-10)<.01,
 d=>[d.a,d.b].every(v=>v.buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=v.view[0]&&b.y+b.h<=v.view[1])),
 d=>d.rows.length===7 && d.rows.every((r,k)=>r.index===k&&r.state==='choice'&&r.position===r.target&&r.selected.state==='playing'&&r.selected.choice) && d.end.wins===1,
 d=>d.waves===13 && d.waves===d.documentedFormulaCapacity,
 d=>d.first.dist===1234&&d.first.combo===0&&d.first.coins===100&&d.after.dist===1234&&d.after.combo===0&&d.after.coins===99,
 d=>d.waves===3 && d.carry.length===0 && d.state==='playing',
 d=>!d.shield && d.hearts===3,
 d=>d.length===12 && d.every(r=>r.touch===1&&r.speed<=1.18&&r.gap>=.82&&r.itemHeart===1) && [0,3,6,9].every(k=>d[k].hp<d[k+1].hp&&d[k+1].hp<d[k+2].hp&&d[k].recharge<d[k+1].recharge&&d[k+1].recharge<d[k+2].recharge),
 d=>d.hp0===d.hp1&&d.damage1>d.damage0&&d.touch===1,
 d=>d.coins===4&&d.after===4&&d.down===1&&d.gone,
 d=>d.initial===3&&d.rapid===2&&d.second===1&&d.recharged===2,
 d=>d.coins===100&&d.hearts===2&&d.loss===0,
 d=>d.healed===2&&d.after===2&&d.max===4&&d.state==='playing'&&d.afterReturn===2,
 d=>d.dist===1234&&d.coins===207&&d.hearts===2&&d.grants.charm===1&&d.v==='1.3.3',
 d=>d.coins===220&&d.earned===220&&d.wins===1,
 d=>d.max<=25.001,
 d=>d.coins===101&&d.loss===4&&d.level===1&&d.floor===100&&d.remainingRisk===1,
 d=>d.left&&d.right&&d.aim&&d.charge&&d.retreat,
 d=>d.ok,
 d=>d.jitter===d.before.lane&&d.lane===d.before.lane+1&&d.waves===d.before.waves-1,
 d=>d.ok,
 d=>d.play&&d.steer&&d.cursor==='pointer',
 d=>d.rival&&d.interval<2.1&&d.kept&&d.fading&&d.removed,
 d=>d.ids===4&&d.visits.length===4&&d.visits.every((s,i)=>s.d===(i+1)*2000&&s.type===(i%2?'yard':'shop')&&s.entered&&s.visited&&!s.reopened),
 d=>d.coins===5&&d.stock===1&&d.bought&&d.denied,
 d=>d.coins===5&&d.stock===1&&d.bought&&d.denied,
 d=>d.dist===8000&&d.stage==='wusuo'&&d.dock==='yard'&&d.until===8200&&d.ambush===8100&&d.ambushI===3&&d.visited&&d.choices===6&&d.v==='1.3.3',
 d=>d.touchCircles===0&&d.laneUnchanged&&d.fired
];
let failures=0;
tests.forEach((t,i)=>{let pass=false;try{pass=!t.error&&!t.errors.length&&expect[i](t.data)}catch{};console.log((pass?'PASS ':'FAIL ')+t.name);if(!pass)failures++});
assert.equal(tests.length,expect.length);
assert.equal(failures,0,'Regression failures');})().catch(e=>{console.error(e);srv.close();process.exit(1)});
