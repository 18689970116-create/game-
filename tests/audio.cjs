const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const raw=fs.readFileSync(path.resolve(__dirname,'../game.html'),'utf8');
const html=raw;
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>!!window.__game);
  const clips=await p.evaluate(async()=>{
   const s=__game.audioEngine, result=[];
   for(const name of ['collect','golden','pearl','magnet','shield','wave','rivalHit','defeat','hit','block','move','click','deny','pickup','dock','choice','checkpoint','purchase','upgrade','win','lose']){
    const ctx=new OfflineAudioContext(1,44100*3,44100);
    Object.assign(s,{ac:ctx,muted:false,active:0,last:{}});s._mix();s._buildBuffers();s[name](1);
    const x=(await ctx.startRendering()).getChannelData(0);
    let peak=0,energy=0,weighted=0;for(let j=0;j<x.length;j++){peak=Math.max(peak,Math.abs(x[j]));energy+=x[j]**2;weighted+=Math.abs(x[j])*(j%419+1)}
    result.push({name,peak:+peak.toFixed(5),rms:+Math.sqrt(energy/x.length).toFixed(6),fingerprint:weighted.toFixed(4)});
   }
   const ctx=new OfflineAudioContext(1,44100*2,44100);Object.assign(s,{ac:ctx,muted:false,active:0,last:{}});s._mix();s._buildBuffers();s.ambient();const x=(await ctx.startRendering()).getChannelData(0);let energy=0;for(const v of x)energy+=v*v;
   return {result,ambientRms:Math.sqrt(energy/x.length)};
  });
  assert.equal(clips.result.length,21);assert.equal(new Set(clips.result.map(r=>r.fingerprint)).size,21);
  for(const r of clips.result){assert(r.peak>.004&&r.peak<.85,JSON.stringify(r));assert(r.rms>.0003,JSON.stringify(r))}
  assert(clips.ambientRms>.0001);console.log(JSON.stringify(clips));
  await p.reload();await p.waitForFunction(()=>!!window.__game);await p.keyboard.press('Enter');await p.waitForFunction(()=>__game.audioEngine.ac?.state==='running');
  const stress=await p.evaluate(()=>{const s=__game.audioEngine;for(let j=0;j<500;j++){s.collect(j);s.rivalHit();s.wave();s.hit();s.tone(500,.13,'sine',.1)}return {active:s.active,timer:s.bgmTimer!==null}});
  assert(stress.active<=36&&stress.timer);await p.waitForTimeout(900);assert(await p.evaluate(()=>__game.audioEngine.active<36));
  await p.keyboard.press('m');await p.waitForTimeout(200);assert(await p.evaluate(()=>__game.audioEngine.muted&&localStorage.yuexia_audio_muted==='1'&&__game.audioEngine.master.gain.value<.005));
  await p.reload();await p.waitForFunction(()=>!!window.__game);assert(await p.evaluate(()=>__game.audioEngine.muted));await p.keyboard.press('m');await p.waitForFunction(()=>__game.audioEngine.ac?.state==='running');
  assert(await p.evaluate(()=>!__game.audioEngine.muted&&localStorage.yuexia_audio_muted==='0'));
  await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));await p.waitForFunction(()=>__game.audioEngine.ac.state==='suspended'&&__game.audioEngine.bgmTimer===null);
  await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow')));await p.waitForFunction(()=>__game.audioEngine.ac.state==='running'&&__game.audioEngine.bgmTimer!==null);
  assert.deepEqual(errors,[]);await p.close();
  const q=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});const mobileErrors=[];q.on('pageerror',e=>mobileErrors.push(e.message));await q.goto(url);await q.waitForFunction(()=>!!window.__game);await q.touchscreen.tap(180,300);await q.waitForFunction(()=>__game.audioEngine.ac?.state==='running');assert.deepEqual(mobileErrors,[]);await q.close();
  const silent=await browser.newPage();await silent.addInitScript(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined});const silentErrors=[];silent.on('pageerror',e=>silentErrors.push(e.message));await silent.goto(url);await silent.waitForFunction(()=>!!window.__game);await silent.keyboard.press('Enter');assert(await silent.evaluate(()=>!__game.audioEngine.ac));assert.deepEqual(silentErrors,[]);await silent.close();
  console.log('PASS: 21 distinct cues, river ambience, voice cap, desktop/mobile activation, persistent mute, suspend/resume, no-audio fallback.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
