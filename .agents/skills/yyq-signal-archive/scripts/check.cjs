const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(6000)
 const wait=()=>p.waitForFunction(()=>!busy)
 const click=async selector=>{await wait();await p.locator(selector).click();await wait()}
 const capture=async title=>{if(!process.env.PREVIEW)return;await p.waitForTimeout(650);await p.screenshot({path:path.join(process.env.PREVIEW,'线流-'+title+'.jpg'),quality:93})}
 await p.context().setOffline(true)
 if(process.argv[2])p.on('request',req=>{
   if(req.url().startsWith('file:')&&!req.isNavigationRequest())errors.push(req.url())
 })
 await p.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../../../../archive/index.html')).href)
 // An existing visitor may have completed the previous build.
 const legacy=await p.evaluate(()=>{
   const data=JSON.stringify(sections.map(s=>s.id))
   localStorage.setItem('yyq.archive.v1',data)
   return data
 })
 const fresh=async()=>{
   assert.equal(await p.innerText('#percent'),'0%')
   assert.equal(await p.locator('.clue.done, #pips .on').count(),0)
   assert.deepEqual(await p.locator('.clue i').allTextContents(),Array(6).fill('?'))
   assert(await p.isHidden('#seal'))
 }
 await p.reload();await p.waitForFunction(()=>state.ready)
 await p.waitForTimeout(250);await capture('入口')
 for(const width of [320,390,740,1024,1366]){
   await p.setViewportSize({width,height:768})
   assert.ok(await p.evaluate(()=>document.querySelector('#classic').getBoundingClientRect().right<document.querySelector('nav').getBoundingClientRect().left))
 }
 await click('#eye');await p.waitForTimeout(500);await capture('线索场')
 await fresh()
 await click('.clue:nth-child(1)');await p.waitForTimeout(800)
 await click('.clue:nth-child(2)');await p.waitForTimeout(800);await capture('聚焦')
 await click('.chosen');await p.waitForTimeout(500);assert(await p.evaluate(()=>state.pos>0&&auto));await click('#play');await capture('隧穿')
 await p.mouse.move(650,430);await p.mouse.down();await p.mouse.move(657,320,{steps:7})
 assert(await p.evaluate(()=>state.pos>0&&state.pos<1))
 await p.mouse.up()
 const pos=await p.evaluate(()=>state.pos)
 await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>state.pos),pos)
 await p.mouse.wheel(0,245);await p.waitForTimeout(650)
 assert(await p.evaluate(()=>state.pos>.5&&state.pos<1.45))
 const bar=await p.locator('#scrub').boundingBox()
 await p.mouse.move(bar.x+bar.width*.33,bar.y+bar.height/2);await p.mouse.down()
 await p.mouse.move(bar.x+bar.width*.46,bar.y+bar.height/2,{steps:6});await p.mouse.up()
 await p.waitForTimeout(760);assert(await p.evaluate(()=>state.pos>1.3&&state.pos<1.45))
 await click('#stations button:nth-child(2)');await p.waitForFunction(()=>!drive)
  assert.equal(await p.innerText('.record.active strong'),'杭州炎魂')
 await click('.record.active');await capture('详情')
 await click('#closePanel');await click('#back')
 assert.equal(await p.innerText('#percent'),'0%')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(850)
 assert.ok(await p.evaluate(()=>document.querySelector('#classic').getBoundingClientRect().right<document.querySelector('#meter').getBoundingClientRect().left))
 await capture('手机')
 for(let i of [3,1,2,4,5,6]){
   await click('.clue:nth-child('+i+')');await p.waitForTimeout(180);if(i===3)await capture('手机聚焦')
   await click('.chosen');await p.waitForTimeout(180);await capture('手机'+i)
   if(i===3){
     await click('.record.active');await p.waitForFunction(()=>document.querySelector('#body img').naturalWidth>0)
     await capture('作品');await click('#closePanel')
   }
   if(i===5)await p.emulateMedia({reducedMotion:'no-preference'})
   await click('#fast');await p.waitForFunction(()=>state.phase==='summary'&&!busy)
   if(i===5)await capture('总结')
   const start=Date.now()
   await click('#collect')
   if(i===3)assert.equal(await p.innerText('#percent'),'17%')
   if(i===5)console.log('11-stop return:',Date.now()-start,'ms')
 }
 assert.equal(await p.innerText('#percent'),'100%')
 assert(await p.isVisible('#reward'));await capture('身份')
 await click('#again');await p.waitForTimeout(330);await capture('集齐')
 await click('#audio');await click('#bg');assert(await p.evaluate(()=>sound.active&&!sound.settings.music))
 await click('#bg');await click('#closePanel')
 assert.equal(await p.innerText('#percent'),'100%')
 assert.equal(await p.evaluate(()=>localStorage.getItem('yyq.archive.v1')),legacy)
 await click('#back');await click('#start');await fresh()
 await p.reload();await p.waitForFunction(()=>state.ready);await capture('手机入口');await click('#start');await fresh()
 assert.deepEqual(errors,[])
 console.log('PASS: six trails, switching, project, audio, early return, reward, legacy save ignored, restart and reload at zero')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
