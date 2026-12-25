'use strict';

const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const path=require('node:path');
const {chromium}=require('playwright');

const port=Number(process.env.YYQ_TEST_PORT||4178);
const hosted=process.env.YYQ_DESK_URL;
const server=hosted?null:spawn(process.execPath,[path.resolve(__dirname,'../../../../desk/serve.cjs'),String(port)],{windowsHide:true});
const entry=hosted||`http://127.0.0.1:${port}/YYQPortfolioWebsite/`;
const screenCorners=[[198,599],[613,598],[602,837],[214,841]];
const faceButtons=[[291,1048],[306,1037],[311,1058],[325,1046]];
const tabletCorners=[[207,402],[614,387],[621,625],[231,650]];

async function check(){
  if(server)await new Promise((resolve,reject)=>{
    server.stdout.once('data',resolve);
    server.once('error',reject);
    server.once('exit',code=>reject(new Error(`Preview server exited with ${code}`)));
  });
  const browser=await chromium.launch({executablePath:process.env.YYQ_BROWSER||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  try{
    const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    phone.on('pageerror',error=>errors.push(error.message));
    const room=phone.locator('#room');
    phone.setDefaultTimeout(8000);
    const display=phone.locator('#display');
    const plate=phone.locator('.compactPlate[data-format=phone]');
    const prop=name=>plate.locator('[data-prop='+name+']');
    const current=()=>plate.evaluate(el=>getComputedStyle(el).transform);
    const snap=name=>process.env.PREVIEW&&phone.screenshot({path:path.join(process.env.PREVIEW,name+'.png')});
    const transform=points=>plate.evaluate((el,points)=>{
      const matrix=new DOMMatrix(getComputedStyle(el).transform);
      return points.map(([x,y])=>{
        const point=matrix.transformPoint(new DOMPoint(x,y));
        return [point.x/point.w,point.y/point.w];
      });
    },points);
    const fit=async(width,height)=>{
      for(const name of ['cup','pad','keyboard','mouse','book']){
        const box=await prop(name).boundingBox();
        assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,`${name} should fit ${width}x${height}: ${JSON.stringify(box)}`);
      }
      const box=await display.boundingBox();
      assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,'Screen should fit');
      const points=await transform(screenCorners);
      assert(Math.abs(box.x-Math.min(...points.map(p=>p[0])))<.3,'Screen tracks the calibrated corners');
      assert(Math.abs(box.y-Math.min(...points.map(p=>p[1])))<.3,'Screen tracks the vertical camera');
      assert.deepEqual(await room.evaluate(el=>[el.scrollLeft,el.scrollTop]),[0,0]);
    };
    const launch=()=>phone.waitForSelector('body[data-view=site]',{state:'attached'});
    const back=async()=>{
      await phone.locator('#showDesk').tap();
      await phone.waitForSelector('body[data-view=desk]',{state:'attached'});
    };
    await phone.addInitScript(()=>{
      window.studioPlays=[];
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(this.src.includes('/art/studio-audio/'))window.studioPlays.push(this);
        return play.apply(this,arguments);
      };
    });
    await phone.goto(entry);
    await display.locator('iframe').waitFor();
    await phone.waitForSelector('#display[data-frame=ready]');
    await phone.waitForFunction(()=>document.querySelector('[data-format=phone] .compactPhoto').naturalWidth===842);
    assert.equal(await room.getAttribute('data-layout'),'phone');
    const box=await display.boundingBox();
    assert(Math.abs(box.width/390-.618)<.002);
    const book=await prop('book').boundingBox();
    assert(book.x>13&&390-book.x-book.width>13);
    await fit(390,844);
    await snap('B01-B-mobile-preview');
    for(const [width,height] of [[320,568],[375,667],[430,932]]){
      await phone.setViewportSize({width,height});
      await phone.waitForFunction(size=>innerWidth===size[0]&&innerHeight===size[1],[width,height]);
      await phone.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await fit(width,height);
    }
    await phone.setViewportSize({width:390,height:844});
    await phone.waitForTimeout(120);
    const cdp=await phone.context().newCDPSession(phone);
    async function swipe(x,y,dx,dy){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=6;i++)
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/6,y:y+dy*i/6}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await phone.waitForTimeout(460);
    }
    const before=await current();
    await swipe(185,284,-105,-125);
    const left=await current();
    assert.notEqual(left,before);
    assert.equal(await phone.locator('body').getAttribute('data-view'),'desk');
    await fit(390,844);
    await swipe(185,284,195,220);
    assert.notEqual(await current(),left);
    await fit(390,844);
    assert.equal(await phone.locator('body').getAttribute('data-view'),'desk');

    for(const [index,[x,y]] of (await transform(faceButtons)).entries()){
      await phone.touchscreen.tap(x,y);
      await phone.waitForSelector('#room[data-pad-key='+('XYAB'[index])+']',{timeout:1700});
    }
    for(let i=0;i<4;i++)await prop('cup').tap();
    await phone.waitForSelector('#room[data-sips="3"]');
    await prop('book').tap();
    await phone.waitForFunction(()=>Number(document.querySelector('#room').dataset.bookFrame)>1);
    await phone.waitForSelector('#room[data-page=zachary]');
    await fit(390,844);
    await snap('B01-B-mobile-book');
    await prop('book').tap();
    await phone.waitForSelector('#room[data-page=gamedesign]');
    await prop('keyboard').tap();
    await phone.locator('#screenSleep').waitFor();
    await prop('mouse').tap();
    await phone.locator('#screenSleep').waitFor({state:'hidden'});
    assert.equal(await phone.locator('body').getAttribute('data-view'),'desk');
    await prop('mouse').tap();
    await launch();
    await phone.waitForFunction(()=>['cup','pad','book','keyboard','mouse','rain'].every(name=>
      studioPlays.some(audio=>new URL(audio.src).pathname.endsWith('/'+name+'.wav')&&audio.duration>0&&!audio.error)));
    const frame=phone.frameLocator('iframe');
    await frame.locator('#signature:enabled').tap();
    await frame.locator('#board:not([hidden])').waitFor();
    await frame.locator('.clue').first().tap();
    const selected=frame.locator('.clue.chosen');
    const title=await selected.locator('strong').textContent();
    const iframe=await phone.locator('iframe').elementHandle();
    await back();
    assert(await iframe.evaluate(el=>el.isConnected));
    assert.equal(await selected.locator('strong').textContent(),title);
    await phone.locator('#openScreen').tap();
    await launch();
    assert.equal(await selected.locator('strong').textContent(),title);
    await frame.locator('#classic').tap();
    await phone.waitForSelector('iframe[title=水面作品集]');
    await frame.locator('#gate:enabled').tap();
    await frame.locator('#gate').waitFor({state:'detached'});
    const classic=await phone.locator('iframe').elementHandle();
    assert.equal(await classic.getAttribute('title'),'水面作品集');
    await frame.locator('body').evaluate(()=>{location.hash='projects/2';});
    await frame.locator('.detail h1').waitFor();
    const scroll=await frame.locator('body').evaluate(()=>{
      window.scrollTo(0,160);
      return scrollY;
    });
    assert(scroll>0);
    await back();
    const panel=await display.boundingBox();
    const previewAspect=await frame.locator('body').evaluate(()=>innerWidth/innerHeight);
    assert(Math.abs(previewAspect-panel.width/panel.height)<.1,'Classic preview uses the laptop panel aspect');
    assert.equal(await frame.locator('body').evaluate(()=>location.hash),'#projects/2');
    await snap('B01-B-classic-preview');
    assert(await classic.evaluate(el=>el.isConnected));
    await phone.emulateMedia({reducedMotion:'reduce'});
    await phone.locator('#openScreen').tap();
    await launch();
    assert.equal(await frame.locator('#gate').count(),0);
    const classicFrame=await classic.contentFrame();
    await classicFrame.waitForFunction(expected=>scrollY===expected,scroll);
    assert.deepEqual(errors,[]);
    await phone.close();

    const tablet=await browser.newPage({viewport:{width:768,height:1024},isMobile:true,hasTouch:true});
    tablet.setDefaultTimeout(8000);
    const tabletErrors=[];
    tablet.on('pageerror',error=>tabletErrors.push(error.message));
    await tablet.goto(entry);
    await tablet.waitForSelector('#display[data-frame=ready]');
    await tablet.waitForFunction(()=>document.querySelector('[data-format=tablet] .compactPhoto').naturalWidth===1086);
    const tabletPlate=tablet.locator('.compactPlate[data-format=tablet]');
    const tabletProp=name=>tabletPlate.locator('[data-prop='+name+']');
    const tabletDisplay=tablet.locator('#display');
    const verifyTablet=async(width,height)=>{
      assert.equal(await tablet.locator('#room').getAttribute('data-layout'),'tablet');
      for(const name of ['cup','pad','keyboard','mouse','book']){
        const box=await tabletProp(name).boundingBox();
        const {x,y,width:w,height:h}=box;
        assert(x>0&&y>0&&x+w<width&&y+h<height,`B02 ${name} at ${width}×${height}: ${JSON.stringify(box)}`);
      }
      const {x,y,width:w,height:h}=await tabletDisplay.boundingBox();
      assert(x>0&&y>0&&x+w<width&&y+h<height,'B02 screen should fit');
      const topLeft=await tabletPlate.evaluate((el,[x,y])=>{
        const point=new DOMMatrix(getComputedStyle(el).transform).transformPoint(new DOMPoint(x,y));
        return [point.x/point.w,point.y/point.w];
      },tabletCorners[0]);
      assert(Math.abs(x-topLeft[0])<.4,'Projected screen tracks B02 artwork');
    };
    for(const [width,height] of [[768,1024],[820,1180],[540,720],[720,800],[1024,1024],[1024,768],[1366,1024]]){
      await tablet.setViewportSize({width,height});
      await tablet.waitForFunction(size=>innerWidth===size[0]&&innerHeight===size[1],[width,height]);
      await tablet.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await verifyTablet(width,height);
      if(process.env.PREVIEW&&[768,720,1366].includes(width))
        await tablet.screenshot({path:path.join(process.env.PREVIEW,`B02-${width}x${height}.png`)});
    }
    await tablet.setViewportSize({width:768,height:1024});
    await tablet.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const tabletTouch=await tablet.context().newCDPSession(tablet);
    const startPan=await tabletPlate.evaluate(el=>el.style.transform);
    const sendTouch=(type,x,y)=>tabletTouch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
    await sendTouch('touchStart',350,390);
    await sendTouch('touchMove',302,341);
    await sendTouch('touchMove',246,287);
    await sendTouch('touchEnd');
    await tablet.waitForTimeout(500);
    assert.notEqual(await tabletPlate.evaluate(el=>el.style.transform),startPan);
    await verifyTablet(768,1024);
    assert.equal(await tablet.locator('body').getAttribute('data-view'),'desk');
    await tabletProp('pad').tap();
    await tablet.waitForSelector('#room[data-pad-key]');
    await tabletProp('cup').tap();
    await tablet.waitForSelector('#room[data-sips="1"]');
    await tabletProp('book').tap();
    await tablet.waitForSelector('#room[data-page=zachary]');
    await tabletProp('keyboard').tap();
    await tablet.locator('#screenSleep').waitFor();
    await tabletProp('mouse').tap();
    await tablet.locator('#screenSleep').waitFor({state:'hidden'});
    assert.equal(await tablet.locator('body').getAttribute('data-view'),'desk');
    await tablet.locator('#openScreen').tap();
    await tablet.waitForSelector('body[data-view=site]',{state:'attached'});
    const tabletFrame=await tablet.locator('iframe').elementHandle();
    await tablet.frameLocator('iframe').locator('#signature:enabled').tap();
    await tablet.frameLocator('iframe').locator('#board:not([hidden])').waitFor();
    await tablet.locator('#showDesk').tap();
    await tablet.waitForSelector('body[data-view=desk]',{state:'attached'});
    await verifyTablet(768,1024);
    assert(await tabletFrame.evaluate(el=>el.isConnected));
    assert.equal(await tablet.locator('#room').getAttribute('data-page'),'zachary');
    assert.deepEqual(tabletErrors,[]);
    await tablet.close();

    const desktop=await browser.newPage({viewport:{width:1440,height:900}});
    await desktop.goto(entry);
    await desktop.waitForSelector('#display[data-frame=ready]');
    assert.equal(await desktop.locator('#room').getAttribute('data-layout'),'desktop');
    assert.equal(await desktop.locator('.compactPhoto[src]').count(),0);
    const desktopScreen=await desktop.locator('#display').boundingBox();
    assert(desktopScreen.width/1440>.38&&desktopScreen.width/1440<.42);
    await desktop.locator('#propTargets [data-prop=keyboard]').click();
    await desktop.locator('#screenSleep').waitFor();
    await desktop.close();
    console.log('PASS | B01-B and B02, 11 viewports, screen registration, touch pan, all props, audio, both iframe states and desktop');
  }finally{
    await browser.close();
  }
}
check().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server?.kill());
