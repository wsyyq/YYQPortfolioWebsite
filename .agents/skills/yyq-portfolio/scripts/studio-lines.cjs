const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||process.env.YYQ_DESK_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../../../../index.html')).href;
async function run(browser,width,height,reduce){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'});
 page.setDefaultTimeout(8500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);
 const f=page.frames().find(frame=>frame.url().includes('/archive/'));
 assert(f,'Archive iframe missing');
 await f.waitForFunction(()=>state.ready&&last>0);
 const ticks=(count)=>f.evaluate(n=>new Promise(resolve=>{function next(){if(--n<=0)resolve();else requestAnimationFrame(next)}requestAnimationFrame(next)}),count);
 async function verify(label){
  await f.waitForFunction(()=>{const c=document.querySelector('#scene');return c.width===Math.round(innerWidth*Math.min(devicePixelRatio,1.65))&&c.height===Math.round(innerHeight*Math.min(devicePixelRatio,1.65))});
  const sample=()=>f.evaluate(()=>{const c=document.querySelector('#scene'),ctx=c.getContext('2d'),d=ctx.getImageData(0,0,c.width,c.height).data;let n=0,signature=0;for(let k=0;k<d.length;k+=4){if(d[k]>32)n++;if(k%104===0)signature+=d[k]*(k%13+1)}return {n,signature,last,opacity:getComputedStyle(c).opacity}});
  const a=await sample();await f.waitForFunction(t=>last>t+125,a.last);const b=await sample();
  assert(b.n>500&&b.opacity==='1',`${label}: canvas is empty or hidden: ${JSON.stringify(b)}`);
  if(!reduce)assert.notEqual(a.signature,b.signature,label+' stalled');
  console.log(width,label,b.n,reduce?'reduced':'moving');
 }
 async function collapse(){
  for(const [axis,size] of [['height',8],['width',1],['height',0]]){
   await page.evaluate(([a,s])=>document.querySelector('iframe').style[a]=s+'px',[axis,size]);
   await f.waitForFunction(([a,s])=>(a==='height'?innerHeight:innerWidth)===s,[axis,size]);await ticks(8);
   await page.evaluate(a=>document.querySelector('iframe').style[a]='',axis);
   await f.waitForFunction(()=>innerWidth>80&&innerHeight>80);await ticks(4);
  }
 }
 await collapse();await verify('desk');
 await page.click('#openScreen');await page.waitForSelector('body[data-view=site]');await verify('eye');
 await f.click('#eye');await f.waitForFunction(()=>state.phase==='board'&&!busy);await collapse();await verify('clues');
 await f.click('.clue:nth-child(2)');await f.waitForFunction(()=>state.focus>.999&&document.querySelector('.chosen strong').style.opacity==='');await verify('focus');
 await f.click('.chosen');await f.waitForFunction(()=>state.phase==='flight'&&!busy);await verify('flight');
 await page.click('#showDesk');await page.waitForSelector('body[data-view=desk]');await page.click('#openScreen');await page.waitForSelector('body[data-view=site]');await verify('resume');
 assert.deepEqual(errors,[]);await page.close();
}
(async()=>{const b=await chromium.launch(process.env.YYQ_BROWSER?{executablePath:process.env.YYQ_BROWSER}:process.platform==='win32'?{channel:'msedge'}:{});try{await run(b,1366,768,false);await run(b,390,844,true)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
