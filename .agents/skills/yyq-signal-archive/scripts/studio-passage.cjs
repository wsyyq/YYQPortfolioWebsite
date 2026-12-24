const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.YYQ_BROWSER?{executablePath:process.env.YYQ_BROWSER}:process.platform==='win32'?{channel:'msedge'}:{});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(9500);
  await page.goto(process.env.YYQ_ARCHIVE_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../../../../archive/index.html')).href);
  await page.waitForFunction(()=>state.ready);
  for(const [width,size] of [[320,32],[390,42],[1366,62]]){
   await page.setViewportSize({width,height:768});const logo=await page.locator('.yyq-mark').boundingBox();assert.equal(logo.width,size);
  }
  await page.click('#eye');await page.waitForFunction(()=>state.phase==='board'&&!busy);
  await page.click('.clue:nth-child(2)');await page.waitForFunction(()=>state.focus>.998);
  await page.click('.chosen');await page.waitForFunction(()=>auto&&!busy);
  const duration=await page.evaluate(async()=>{
   const start=performance.now(),v=[];
   while(state.pos<1&&performance.now()-start<5500){await new Promise(requestAnimationFrame);v.push(state.velocity)}
   stop();return {ms:Math.round(performance.now()-start),peak:Math.max(...v),end:state.pos};
  });console.log('Auto',duration);assert(duration.ms<3900&&duration.end>=1&&duration.peak>.65);
  await page.waitForFunction(()=>state.velocity===0);assert.equal(await page.evaluate(()=>auto),false);
  await page.click('#prev');await page.waitForFunction(()=>state.velocity<-.5);await page.waitForFunction(()=>!drive&&state.pos===0);
  await page.click('#fast');await page.waitForFunction(()=>state.velocity>1);await page.waitForFunction(()=>state.phase==='summary'&&!busy);
  assert(await page.locator('body.paper #brand .yyq-mark').isVisible());
  await page.click('#collect');await page.waitForFunction(()=>state.rewinding&&state.velocity<-.4);
  const v=await page.evaluate(async()=>{const a=[];while(state.rewinding&&a.length<200){a.push(state.velocity);await new Promise(requestAnimationFrame)}return Math.min(...a)});
  console.log('Reverse',v);assert(v< -2);
  await page.waitForFunction(()=>state.phase==='board'&&!busy);assert.equal(await page.innerText('#percent'),'17%');assert.deepEqual(errors,[]);
  console.log('PASS: logo widths, auto, stop, reverse step, fast, rewind, progress');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
