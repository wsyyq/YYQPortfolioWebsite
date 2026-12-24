const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.YYQ_BROWSER?{executablePath:process.env.YYQ_BROWSER}:process.platform==='win32'?{channel:'msedge'}:{});
 try{
  const p=await browser.newPage({viewport:{width:1200,height:760}}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});p.setDefaultTimeout(10500);
  await p.addInitScript(()=>{
   window.radii=[];window.routes=[];
   const arc=CanvasRenderingContext2D.prototype.arc;
   CanvasRenderingContext2D.prototype.arc=function(x,y,r,...rest){if(this.canvas.id==='scene'&&x===innerWidth/2&&y===innerHeight*.477&&r>10&&document.body.dataset.travel==='iris')radii.push(r);return arc.call(this,x,y,r,...rest)}
  });
  await p.goto(process.env.YYQ_ARCHIVE_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../../../../archive/index.html')).href);
  const wait=fn=>p.waitForFunction(fn);const click=async sel=>{await wait(()=>!busy);await p.click(sel)};
  await wait(()=>state.ready);await click('#eye');await wait(()=>state.phase==='board'&&!busy);
  const check=async dir=>{let radii=await p.evaluate(()=>window.radii.splice(0));console.log('iris',dir,radii.length,Math.round(radii[0]),Math.round(radii.at(-1)));assert(radii.length>=6);assert(Math.max(...radii)>Math.hypot(600,400));assert(radii.every((r,i)=>!i||dir*(r-radii[i-1])>=-.01))};await check(1);
  await click('.clue:nth-child(2)');await wait(()=>state.pulse?.dir===1);await click('#closeup');await wait(()=>state.pulse?.dir===-1);
  await click('.clue:nth-child(2)');await wait(()=>state.focus>.999);await click('.chosen');await wait(()=>state.phase==='flight'&&!busy);await click('#play');
  await click('.record.active');await wait(()=>state.pulse?.kind==='panel'&&state.pulse.dir===1);await p.keyboard.press('Escape');await wait(()=>state.pulse?.dir===-1);await wait(()=>!document.querySelector('#panel').open);
  await click('#fast');await wait(()=>state.route?.kind==='sheet');
  const samples=await p.evaluate(async()=>{let a=[];const c=document.querySelector('canvas'),g=c.getContext('2d');while(state.route&&a.length<75){let data=g.getImageData(0,0,c.width,c.height).data,total=0,n=0;for(let i=0;i<data.length;i+=397*4){total+=data[i];n++}a.push([state.route.p,Math.round(total/n)]);await new Promise(requestAnimationFrame)}return a});console.log('exposure',samples.map(a=>a[1]).filter((_,i)=>i%4===0));assert(samples.length>=5&&samples.at(-1)[1]>230&&samples[0][1]<170);await wait(()=>!busy&&state.phase==='summary');
  await click('#conclusion .row');await wait(()=>document.querySelector('#panel').open);await click('#closePanel');await wait(()=>!document.querySelector('#panel').open);
  await click('#collect');await wait(()=>state.route?.dir===-1);await wait(()=>state.rewinding&&state.velocity<0);await wait(()=>state.phase==='board'&&!busy);assert.equal(await p.innerText('#percent'),'17%');
  await click('#back');await wait(()=>state.phase==='gate'&&!busy);await check(-1);
  await p.emulateMedia({reducedMotion:'reduce'});await p.setViewportSize({width:390,height:844});await click('#eye');await wait(()=>state.phase==='board'&&!busy);assert.equal(await p.innerText('#percent'),'0%');
  for(let i=1;i<=6;i++){await click('.clue:nth-child('+i+')');await click('.chosen');await wait(()=>state.phase==='flight'&&!busy);await click('#fast');await wait(()=>state.phase==='summary'&&!busy);await click('#collect');await wait(()=>!busy)}
  assert.equal(await p.innerText('#percent'),'100%');assert(await p.isVisible('#reward'));
  await p.emulateMedia({reducedMotion:'no-preference'});await click('#again');await wait(()=>state.route?.reward&&state.route.dir===-1);await wait(()=>!busy);await click('#seal');await wait(()=>state.route?.reward&&state.route.dir===1);await wait(()=>!busy&&state.phase==='reward');assert.deepEqual(errors,[]);console.log('PASS: iris, focus, details, paper, rewind, six records, reward/replay, reduced motion');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
