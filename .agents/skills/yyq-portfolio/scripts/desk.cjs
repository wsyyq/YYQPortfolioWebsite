const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

async function check(){
  const browser=await chromium.launch({executablePath:process.env.YYQ_BROWSER||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const entry=process.env.YYQ_DESK_URL||pathToFileURL(path.resolve(__dirname,'../../../../index.html')).href;
  try{
    const start=await browser.newPage({viewport:{width:1440,height:900},offline:entry.startsWith('file:')});
    await start.goto(entry);
    await start.waitForSelector('#display[data-frame="ready"]');
    assert.equal(await start.locator('iframe').getAttribute('title'),'回溯档案');
    const home=start.frameLocator('iframe').locator('#eye:enabled');
    await start.locator('#room[data-art="photo"] .studioPhoto').waitFor();
    assert.equal(await start.locator('.studioPhoto').evaluate(el=>el.naturalWidth),1672);
    const ratio=(await start.locator('#display').boundingBox()).width/1440;
    assert(ratio>.38&&ratio<.42,'Desktop projection should occupy approximately 40%');
    await home.waitFor();
    await start.locator('#openScreen').click();
    await start.locator('#showDesk').waitFor();
    await home.waitFor();
    await start.close();
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      const page=await browser.newPage({viewport,offline:entry.startsWith('file:')});
      page.setDefaultTimeout(9000);
      const errors=[];
      page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
      const classic=new URL(entry);classic.searchParams.set('site','portfolio');classic.hash='projects/2';
      await page.goto(classic.href);
      assert.equal(await page.locator('#propShortcuts').count(),0);
      const display=page.locator('#display');
      const dock=page.locator('#showDesk');
      const screen=page.frameLocator('iframe');
      const enterOldSite=async()=>{
        const gate=screen.locator('#gate');
        await gate.waitFor();
        assert.equal(await screen.locator('#shell').evaluate(el=>el.inert),true);
        const child=page.frames().find(f=>new URL(f.url()).pathname.endsWith('/portfolio.html'));
        await child.waitForFunction(()=>{
          const count=Number(document.querySelector('#entryState')?.textContent);
          return count>1&&count<100;
        });
        await screen.locator('#gate:enabled').waitFor();
        assert.equal((await gate.innerText()).trim(),'100');
        await gate.click();
        await gate.waitFor({state:'detached'});
      };
      const desk=()=>page.waitForSelector('body[data-view="desk"]',{state:'attached'});
      const inside=()=>page.waitForSelector('body[data-view="site"]',{state:'attached'});
      const snapshot=async name=>{
        if(process.env.PREVIEW)await page.screenshot({path:path.join(process.env.PREVIEW,name+viewport.width+'.png')});
      };
      await screen.locator('.detail').waitFor({state:'attached'});
      await page.waitForSelector('#display[data-frame="ready"]');
      await page.waitForTimeout(350);
      assert.equal((await screen.locator('#entryState').textContent()).trim(),'001');
      assert.equal((await display.innerText()).trim(),'');
      await page.waitForTimeout(230);
      const before=await display.evaluate(el=>getComputedStyle(el).transform);
      await page.mouse.move(8,viewport.height/2);
      await page.waitForFunction(previous=>getComputedStyle(document.querySelector('#display')).transform!==previous,before);
      await page.mouse.move(viewport.width-8,viewport.height/2);
      await page.waitForTimeout(400);
      await snapshot('studio-');
      await page.locator('#openScreen').click();
      await inside();
      const fullscreen=await display.boundingBox();
      assert.equal(fullscreen.width,viewport.width);
      assert.equal(fullscreen.height,viewport.height);
      await enterOldSite();
      assert.equal(await screen.locator('.detail h1').textContent(),'灵单猎人');
      const scrollPosition=await screen.locator('body').evaluate(()=>{
        window.deskProbe='portfolio state';
        window.scrollTo(0,160);
        return scrollY;
      });
      if(viewport.width===390)assert.ok(scrollPosition>0,'Mobile test must scroll before returning');
      await dock.click();
      await desk();
      assert.equal(await screen.locator('body').evaluate(()=>window.deskProbe),'portfolio state');
      if(viewport.width===390)assert((await screen.locator('body').evaluate(()=>innerWidth))>390);
      else assert.equal(await screen.locator('body').evaluate(()=>scrollY),scrollPosition);
      await page.locator('#openScreen').click();
      await inside();
      await page.frames().find(f=>new URL(f.url()).pathname.endsWith('/portfolio.html'))
        .waitForFunction(expected=>scrollY===expected,scrollPosition);
      assert.equal(await screen.locator('#gate').count(),0,'Reopening the same screen does not replay the gate');
      await screen.locator('#switchPage').click();
      await screen.locator('#eye:enabled').waitFor();
      const settleArchive=()=>screen.locator('body').evaluate(async()=>{
        const deadline=performance.now()+6000;
        while(busy&&performance.now()<deadline)await new Promise(requestAnimationFrame);
        if(busy)throw Error('Archive transition timed out');
      });
      await screen.locator('#signature').click();
      await screen.locator('#board:not([hidden])').waitFor();
      await settleArchive();
      await screen.locator('.clue').first().click();
      await screen.locator('.clue.chosen').waitFor();
      await settleArchive();
      await screen.locator('.clue.chosen').click();
      await screen.locator('#flight:not([hidden])').waitFor();
      await settleArchive();
      await screen.locator('#fast').click();
      await screen.locator('#summary:not([hidden])').waitFor();
      await settleArchive();
      await screen.locator('#collect').click();
      await screen.locator('.clue.done').waitFor();
      await settleArchive();
      assert.equal(await screen.locator('#percent').textContent(),'17%');
      await screen.locator('.clue').nth(1).click();
      await screen.locator('.clue.chosen').waitFor();
      await settleArchive();
      const title=await screen.locator('.clue.chosen strong').textContent();
      await dock.click();
      await desk();
      assert.equal(await page.locator('iframe').getAttribute('title'),'回溯档案');
      assert.equal(await screen.locator('.clue.chosen strong').textContent(),title);
      assert.equal(await screen.locator('#percent').textContent(),'17%');
      await snapshot('studio-archive-');
      await page.locator('#openScreen').click();
      await inside();
      assert.equal(await screen.locator('.clue.chosen strong').textContent(),title);
      await screen.locator('#classic').click();
      await enterOldSite();
      await screen.locator('.detail').waitFor();
      assert.equal(await screen.locator('.detail h1').textContent(),'灵单猎人');
      await page.emulateMedia({reducedMotion:'reduce'});
      await dock.click();
      await desk();
      await page.locator('#openScreen').focus();
      await page.keyboard.press('Enter');
      await inside();
      assert.deepEqual(errors,[]);
      await page.close();
    }
    const fallback=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',offline:entry.startsWith('file:')});
    await fallback.addInitScript(()=>{
      window.studioPlays=[];
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(this.src.includes('/art/studio-audio/'))window.studioPlays.push(this);
        return play.apply(this,arguments);
      };
    });
    await fallback.route('**/art/studio-full.webp*',route=>route.abort());
    await fallback.goto(entry);
    await fallback.locator('#room[data-art="preview"] .studioPhoto').waitFor();
    assert.equal(await fallback.locator('.studioPhoto').evaluate(el=>el.naturalWidth),688);
    assert.equal(await fallback.locator('.studioDraft').count(),0);
    await fallback.frameLocator('iframe').locator('#eye:enabled').waitFor();
    await fallback.waitForSelector('#room[data-presses=ready][data-book=ready]');
    assert.equal(await fallback.locator('#propStatus').count(),0);
    const prop=name=>fallback.locator('#propTargets [data-prop="'+name+'"]');
    for(let i=0;i<4;i++)await prop('cup').click();
    assert.equal(await fallback.locator('#room').getAttribute('data-sips'),'3');
    assert.equal(await fallback.evaluate(()=>studioPlays.filter(audio=>new URL(audio.src).pathname.endsWith('/cup.wav')).length),3);
    for(const key of ['X','Y','A','B','X']){
      await prop('pad').click();
      assert.equal(await fallback.locator('#room').getAttribute('data-pad-key'),key);
    }
    await fallback.emulateMedia({reducedMotion:'no-preference'});
    await prop('book').click();
    await fallback.waitForFunction(()=>{
      const n=Number(document.querySelector('#room').dataset.bookFrame);
      return n>=3&&n<=10;
    });
    await fallback.waitForSelector('#room[data-page=zachary]');
    await fallback.emulateMedia({reducedMotion:'reduce'});
    await prop('book').click();
    await fallback.waitForSelector('#room[data-page=gamedesign]');
    await prop('keyboard').click();
    await fallback.locator('#screenSleep').waitFor();
    assert(await fallback.locator('#openScreen').isDisabled());
    await prop('keyboard').click();
    await fallback.locator('#screenSleep').waitFor({state:'hidden'});
    await prop('keyboard').click();
    await prop('mouse').click();
    assert.equal(await fallback.locator('body').getAttribute('data-view'),'desk');
    await fallback.locator('#screenSleep').waitFor({state:'hidden'});
    await prop('mouse').click();
    await fallback.locator('#showDesk').waitFor();
    await fallback.waitForFunction(()=>{
      const expected=['cup','pad','book','keyboard','mouse','rain'];
      return expected.every(name=>studioPlays.some(a=>new URL(a.src).pathname.endsWith('/'+name+'.wav')&&a.duration>0&&!a.error));
    });
    await fallback.waitForFunction(()=>studioPlays.find(a=>new URL(a.src).pathname.endsWith('/rain.wav'))?.paused);
    await fallback.locator('#showDesk').click();
    await fallback.locator('#openScreen:enabled').waitFor();
    const mousePlays=await fallback.evaluate(()=>studioPlays.filter(a=>a.src.endsWith('/mouse.wav')).length);
    await fallback.locator('#openScreen').click();
    await fallback.locator('#showDesk').waitFor();
    assert.equal(await fallback.evaluate(()=>studioPlays.filter(a=>a.src.endsWith('/mouse.wav')).length),mousePlays);
    await fallback.close();
    if(entry.startsWith('http:')){
      const restricted=await browser.newPage();
      const filter='**/archive/index.html*';
      await restricted.route(filter,async route=>{
        const response=await route.fetch();
        await route.fulfill({response,headers:{...response.headers(),'x-frame-options':'DENY'}});
      });
      await restricted.goto(entry);
      const direct=restricted.locator('#openDirect');
      await direct.waitFor();
      assert.equal(await direct.getAttribute('target'),'_blank');
      const [popup]=await Promise.all([restricted.waitForEvent('popup'),direct.click()]);
      await popup.locator('#gate').waitFor();
      await popup.close();
      await restricted.close();
      console.log('PASS: frame denied by browser, direct local page opens');
    }
    console.log('PASS: low-resolution original, studio props, live laptop screen, camera, numeric entry, route restoration, keyboard and reduced motion');
  }finally{await browser.close();}
}
check().catch(error=>{console.error(error);process.exitCode=1;});
