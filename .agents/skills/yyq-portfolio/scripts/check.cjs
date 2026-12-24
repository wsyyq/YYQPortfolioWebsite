// Run against the checkout or pass the path of a standalone offline build.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const target = process.argv[2] || path.resolve(__dirname, '../../../../portfolio.html')
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

async function check() {
  const executablePath = process.env.YYQ_BROWSER || (fs.existsSync(edge) ? edge : undefined)
  const browser = await chromium.launch({ executablePath })
  try {
    const p = await browser.newPage({viewport:{width:1280,height:460}, reducedMotion:'reduce',offline:true})
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.on('requestfailed', r => {
      // Switching tracks cancels buffered range requests. Verify playback below.
      if (r.resourceType()==='media' && r.failure()?.errorText==='net::ERR_ABORTED') return
      errors.push(r.url().slice(0,120))
    })
    p.setDefaultTimeout(7500)
    await p.goto(pathToFileURL(path.resolve(target)).href)
    assert.equal(await p.locator('#switchPage span').textContent(),'切换新网站')
    const gate=p.locator('#gate:enabled')
    await gate.waitFor()
    assert.equal((await gate.innerText()).trim(),'100')
    const digits=await gate.locator('.liquidCount path').evaluateAll(paths=>paths.map(p=>p.getTotalLength()>0&&p.getAttribute('d')))
    assert.equal(digits.length,3)
    assert.ok(digits.every(Boolean)&&digits[0]!==digits[1]&&digits[1]===digits[2])
    assert.equal(await p.locator('#shell').evaluate(el=>el.inert),true)
    assert.equal(await p.locator('#bgm').evaluate(el=>el.paused),true)
    await p.keyboard.press('ArrowDown')
    assert.equal(await p.locator('.menu .selected').getAttribute('data-index'),'0')
    await gate.click()
    await p.locator('#gate').waitFor({state:'detached'})
    assert.equal(await p.locator('#shell').evaluate(el=>el.inert),false)
    const main = p.locator('#main')
    const menu = main.locator('.menu .option')
    await main.locator('.home:not(.byCity)').waitFor()
    assert.equal(await menu.locator('svg.icon:first-child').count(),6)
    assert.equal(await p.locator('#marks, button#symbol, .spotlight, .origin, .menu small').count(),0)
    assert.doesNotMatch(await p.locator('body').innerText(),/战斗 · 关卡 · 系统|居住地|祖籍|腾讯|网易|炎魂/)
    async function visitArchive() {
      if(process.argv[2]) return
      await p.click('#switchPage')
      await p.locator('#eye:enabled').waitFor()
      assert.equal(await p.locator('#classic').innerText(),'切换旧网站')
      await p.click('#classic')
      await gate.waitFor()
      assert.equal((await gate.innerText()).trim(),'100')
      assert.equal(await p.locator('#shell').evaluate(el=>el.inert),true)
      await gate.click()
      await p.waitForSelector('#shell:not([inert])')
    }
    await visitArchive()
    await menu.first().waitFor()
    assert.equal(await main.locator('.org img').count(),6)
    assert.ok(await main.locator('.org').evaluateAll(list=>list.every(el=>el.offsetWidth>0)))
    await p.click('#music')
    const tracks = p.locator('#tracks button')
    assert.equal(await tracks.count(),4)
    assert.equal(await tracks.first().getAttribute('data-file').then(s=>s.startsWith('data:')||s==='prelude.ogg'),true)
    for(const track of await tracks.all()){
      await track.click()
      await p.waitForFunction(()=>{
        const audio=document.querySelector('#bgm')
        return !audio.paused && !audio.error && audio.currentTime>0 && audio.duration>0
      })
      assert.equal(await track.getAttribute('aria-pressed'),'true')
    }
    await p.click('#musicToggle')
    assert.ok(await p.locator('#bgm').evaluate(a=>a.paused))
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'true')
    await p.keyboard.press('Escape')
    await p.reload()
    await gate.waitFor()
    await p.keyboard.press('Enter')
    await p.locator('#gate').waitFor({state:'detached'})
    assert.equal(await p.getAttribute('#musicToggle','aria-checked'),'false')
    assert.equal(await tracks.first().getAttribute('aria-pressed'),'true')
    await main.locator('.org img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())))
    for (const index of [4,5]) {
      const y = await p.evaluate(() => {scrollTo(0,document.documentElement.scrollHeight);return scrollY})
      assert.ok(y > 0)
      const hash = await menu.nth(index).getAttribute('href')
      await menu.nth(index).click()
      await p.waitForURL(url => url.hash === hash)
      await main.locator('.home:not(.byCity)').waitFor({state:'detached'})
      await p.keyboard.press('Escape')
      await main.locator('.home:not(.byCity)').waitFor()
      assert.equal(await p.evaluate(()=>scrollY),y)
      assert.equal(await main.locator('.menu .selected').getAttribute('data-index'),String(index))
    }
    await p.setViewportSize({width:1440,height:900})
    assert.deepEqual(await main.locator('.longName:visible').allTextContents(),[
      '游戏设计专业学生','游戏策划实习生','战斗策划实习生','历史学本科生','游戏策划培训生','历史专业实习教师'
    ])
    // Read back the actual rendered SVG. Each projected city cell must have a dot.
    const coverage=await p.evaluate(async()=>{
      const img=new Image()
      img.src=getComputedStyle(document.querySelector('.relief'),'::before').backgroundImage.slice(5,-2)
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=2000
      canvas.height=1200
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(img,0,0,2000,1200)
      return places.map(c=>{
        const [x,y]=project(c)
        const dx=Math.floor(x*20/16)*16,dy=Math.floor(y*12/16)*16
        return [c.id,ctx.getImageData(dx+8,dy+8,1,1).data[3],ctx.getImageData(dx,dy,1,1).data[3]]
      })
    })
    for(const [id,dot,gap] of coverage)assert.ok(dot===255&&gap===0,id+' outside dot grid')
    await main.locator('[data-employer="1"]').click()
    await main.locator('.cityMenu .selected[data-index="1"]').waitFor()
    await main.locator('[data-employer="0"]').click()
    await main.locator('.cityMenu .selected[data-index="0"]').waitFor()
    assert.equal(await main.locator('.cityMenu').evaluate(m=>getComputedStyle(m).overflow),'visible')
    await p.click('#goHome')
    await main.locator('.home:not(.byCity)').waitFor()
    await p.mouse.move(0,0)
    await p.keyboard.press('Home')
    await main.locator('.menu [data-index="0"]').hover()
    await main.locator('.path path').first().waitFor({state:'attached'})
    await p.emulateMedia({reducedMotion:'no-preference'})
    for (const entering of [true,false]){
      if(entering)await main.locator('.shanghai span').click()
      else await p.click('#goHome')
      await main.locator(entering?'.coast.focused':'.coast:not(.focused)').waitFor()
      const samples=await main.evaluate(async (root,expected)=>{
        const path=root.querySelector('.path path')
        const points=[path.getPointAtLength(0),path.getPointAtLength(path.getTotalLength())]
        const pins=['shanghai','guangzhou'].map(id=>root.querySelector('.pin.'+id))
        const readings=[]
        const start=performance.now()
        do{
          await new Promise(requestAnimationFrame)
          const alpha=Number(getComputedStyle(path.parentNode).opacity)
          const drift=points.map((pt,i)=>{
            const {x,y}=pt.matrixTransform(path.getScreenCTM())
            const r=pins[i].getBoundingClientRect()
            return Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)
          })
          readings.push({alpha,drift:Math.max(...drift)})
        }while(performance.now()-start<960||(readings.at(-1).alpha!==expected&&performance.now()-start<1800))
        return readings
      },entering?0:1)
      const maxDrift=Math.max(...samples.map(s=>s.drift))
      console.log(entering?'zoom in':'zoom out',samples.length,'frames, drift',maxDrift.toFixed(2),'px')
      assert.ok(maxDrift<1.5)
      assert.ok(samples.some(s=>s.alpha>0&&s.alpha<1))
      assert.equal(samples.at(-1).alpha,entering?0:1)
    }
    await p.emulateMedia({reducedMotion:'reduce'})
    await main.locator('.shanghai span').click()
    const ids = ['shanghai','hangzhou','guangzhou','shenzhen','zhuhai']
    for (const id of [...ids,ids[0]]) {
      if (new URL(p.url()).hash !== '#city/'+id)
        await main.locator('.near [href="#city/'+id+'"]').click()
      await main.locator('.byCity .pin.hot.'+id).waitFor()
      const tags = await main.locator('.near a').evaluateAll(as=>as.map(a=>a.hash.split('/')[1]))
      assert.deepEqual(tags,ids.filter(x=>x!==id))
      assert.equal(await main.locator('.near span').innerText(),'其他城市')
      assert.ok(await main.locator('.coast.focused').evaluate(el=>el.style.getPropertyValue('--camera').includes('scale(2.65)')))
      assert.ok(await main.locator('.pin.hot').evaluate(el=>[el.style.left,el.style.top].every(n=>Math.abs(parseFloat(n)-50)<0.01)))
    }
    assert.equal(await menu.count(),2)
    await main.locator('.cityMenu [href="#projects"]').click()
    await main.locator('.cityMenu').waitFor({state:'detached'})
    assert.equal(new URL(p.url()).hash,'#projects')
    await p.keyboard.press('Escape')
    await main.locator('.home:not(.byCity)').waitFor()
    await p.click('a[href="#games"]')
    await p.fill('#find','最终幻想VII')
    await main.locator('.result').first().waitFor()
    await p.fill('#find','zzzzzzzz')
    await main.getByText(/没有找到相关游戏/).waitFor()
    await p.click('#goHome')
    await p.click('a[href="#projects"]')
    await main.locator('.library .option').first().click()
    await main.locator('.illustration').click()
    await p.click('#zoom')
    await p.locator('#pagewrap.large').waitFor()
    await p.keyboard.press('Escape')
    await p.click('[data-step="1"]')
    await p.waitForURL(url=>url.hash==='#projects/2')
    await visitArchive()
    await main.locator('.detail').waitFor()
    assert.equal(new URL(p.url()).hash,'#projects/2')
    await p.click('#goHome')
    await menu.first().waitFor()
    for (const width of [320,390,740,741,810,1024,1366]) {
      await p.setViewportSize({width,height:800})
      assert.ok(await p.evaluate(()=>document.querySelector('#switchPage').getBoundingClientRect().right<=document.querySelector('.contact').getBoundingClientRect().left), 'header overlap at '+width)
      assert.equal(await main.locator('.org:visible').count(),6)
      assert.deepEqual(await main.locator('.abbr:visible').allTextContents(),['学生','策划','策划','学生','策划','老师'])
      for(const pin of await main.locator('.pin').all()){
        const hit=await pin.evaluate(el=>{
          const r=el.getBoundingClientRect()
          return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.pin')===el
        })
        assert.ok(hit,'Blocked city at '+width+': '+await pin.getAttribute('data-city'))
      }
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow: '+width)
    }
    // Normal motion: do not auto-enter, even when an anchor requests a modal.
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.setViewportSize({width:1280,height:800})
    await p.reload()
    await p.evaluate(()=>location.hash='#contact')
    assert.ok(await p.locator('#gate').isDisabled())
    await p.mouse.click(100,125)
    const readings=await p.evaluate(async()=>{
      const values=[]
      const gate=document.querySelector('#gate')
      while(gate.disabled&&values.length<500){
        values.push(gate.innerText.trim())
        await new Promise(requestAnimationFrame)
      }
      return values
    })
    assert.ok(readings.length>2&&readings.every((v,i)=>/^\d{3}$/.test(v)&&Number(v)>0&&Number(v)<100&&(!i||Number(v)>=Number(readings[i-1]))))
    assert.equal((await gate.innerText()).trim(),'100')
    await gate.waitFor()
    assert.equal(await p.locator('dialog[open]').count(),0)
    assert.equal(await p.locator('#shell').evaluate(el=>el.inert),true)
    await p.mouse.click(610,440)
    await p.locator('#mail[open]').waitFor()
    await p.keyboard.press('Escape')
    await p.waitForTimeout(1050)
    await p.locator('.relief.refracting canvas').waitFor()
    const landFrame=()=>p.locator('.relief canvas').evaluate(c=>c.toDataURL().slice(-2500))
    const positions=selector=>p.locator(selector).evaluateAll(nodes=>nodes.map(node=>{
      const r=node.getBoundingClientRect()
      return [r.x,r.y]
    }))
    const pins='.pin,.pin span'
    const homeMotion=['#symbol','.inscription','.identity h1','.identity p','#hint','#keys']
    const beforeDrift=await p.evaluate(list=>list.map(sel=>document.querySelector(sel).style.translate),homeMotion)
    const routeD=await main.locator('.path path').first().getAttribute('d')
    const anchors=await positions(pins)
    assert.equal(anchors.length,10)
    const first=await landFrame()
    await p.waitForTimeout(180)
    assert.notEqual(await landFrame(),first,'Dot field must move')
    assert.notEqual(await main.locator('.path path').first().getAttribute('d'),routeD)
    assert.ok(await p.evaluate(([list,before])=>list.every((sel,i)=>{
      const el=document.querySelector(sel)
      return !el.getBoundingClientRect().width||el.style.translate!==before[i]
    }),[homeMotion,beforeDrift]))
    const hasWaves=()=>p.evaluate(()=>{
      const layer=document.querySelector('#ripples')
      const x=layer.width/2,y=layer.height/2
      return layer.getContext('2d').getImageData(x-65,y-65,130,130).data.some(v=>v!==0)
    })
    assert.equal(await hasWaves(),false)
    await p.mouse.move(380,320)
    await p.mouse.move(640,400,{steps:8})
    await p.waitForTimeout(60)
    assert.equal(await hasWaves(),true)
    // Hover leaves a narrow wake, with no expanding wave in front of it.
    assert.equal(await p.evaluate(()=>document.querySelector('#ripples').getContext('2d')
      .getImageData(710,340,130,120).data.some(v=>v!==0)),false)
    await p.waitForTimeout(720)
    assert.equal(await hasWaves(),false)
    await p.mouse.click(640,400)
    await p.waitForFunction(()=>{
      const ctx=document.querySelector('#ripples').getContext('2d')
      return ctx.getImageData(3,3,60,60).data.some(v=>v!==0)
    })
    const shifted=await positions(pins)
    for(let i=0;i<anchors.length;i+=2){
      const delta=j=>shifted[j].map((v,k)=>v-anchors[j][k])
      const [x,y]=delta(i),[a,b]=delta(i+1)
      assert.ok(Math.hypot(x,y)>.005,'Pin did not follow the water')
      assert.ok(Math.hypot(x-a,y-b)<.1,'Caption separated from pin')
    }
    await p.waitForTimeout(950)
    assert.equal(await hasWaves(),false)
    // The painted background bends while the same link remains clickable.
    const firstRow=menu.first()
    const before=await firstRow.boundingBox()
    await firstRow.hover({position:{x:82,y:22}})
    await p.waitForFunction(()=>document.querySelector('.menu .immersed')&&
      Number(document.querySelector('#meniscus feDisplacementMap').getAttribute('scale'))>6)
    assert.ok((await firstRow.evaluate(el=>getComputedStyle(el,'::before').filter)).includes('meniscus'))
    assert.deepEqual(await firstRow.boundingBox(),before)
    assert.ok(await firstRow.evaluate(el=>el.style.getPropertyValue('--drift')&&getComputedStyle(el,'::before').translate!=='none'))
    await p.mouse.move(3,3)
    await p.locator('.immersed').waitFor({state:'detached'})
    async function checkTilt(stage,art){
      const el=p.locator(stage)
      await el.scrollIntoViewIfNeeded()
      const r=await el.boundingBox()
      for(const f of [.25,.75]){
        await p.mouse.move(r.x+f*r.width,r.y+f*r.height,{steps:4})
        await p.waitForFunction(([sel,sign])=>{
          const node=document.querySelector(sel)
          const matrix=new DOMMatrix(getComputedStyle(node).transform)
          return matrix.m13*sign>.002&&matrix.m23*sign>.002
        },[art,f<.5?1:-1])
      }
      await p.mouse.move(1,1)
      await p.waitForFunction(sel=>!document.querySelector(sel).style.transform,art)
    }
    await p.evaluate(()=>location.hash='#projects')
    await p.waitForSelector('#preview .artPlane')
    await p.waitForTimeout(820)
    await checkTilt('#preview .illustration','#preview .artPlane')
    await p.evaluate(()=>location.hash='#projects/1')
    await p.waitForSelector('.detail .media')
    await p.waitForTimeout(1050)
    const blocks='.detail h1,.detail>p,.detail .media,.detail dl>div:first-child'
    const previous=await positions(blocks)
    assert.equal(previous.length,4)
    await p.locator('.detail>p').dispatchEvent('click',{detail:1,button:0,clientX:255,clientY:310})
    await p.waitForTimeout(385)
    const current=await positions(blocks)
    assert.ok(current.every(([x,y],i)=>Math.hypot(x-previous[i][0],y-previous[i][1])>.005))
    assert.ok(await p.locator(blocks).evaluateAll(nodes=>nodes.every(n=>{
      const [x,y=0]=n.style.translate.split(' ').map(parseFloat)
      return Math.hypot(x,y)<=2.51
    })))
    await checkTilt('.detail .illustration','.detail .artPlane')
    await p.click('.detail .illustration')
    await p.waitForSelector('#viewer[open] #sheet')
    await checkTilt('#sheetStage','#sheet')
    await p.keyboard.press('Escape')
    await p.click('#music')
    await p.waitForFunction(()=>document.querySelector('#tracks button').style.translate&&
      document.querySelector('#jukebox').style.getPropertyValue('--bob-x'))
    await p.keyboard.press('Escape')
    await p.emulateMedia({reducedMotion:'reduce'})
    await p.waitForFunction(()=>!document.querySelector('.detail h1').style.translate)
    assert.equal(await p.locator('.artPlane').evaluate(el=>el.style.transform),'')
    assert.equal(await p.locator('body.surfaceRules').count(),0)
    await p.evaluate(()=>location.hash='#experience/1')
    await p.waitForFunction(()=>document.querySelector('.detail')?.innerText.includes('进攻型 AI'))
    const job=await p.innerText('.detail')
    for(const token of ['行为树','COD23','DMZ','剧情 AI 动画'])assert.ok(job.includes(token),token)
    assert.doesNotMatch(job,/宣传片/)
    await p.close()

    // Real touch input. Native page panning must survive pointer cancellation.
    const phone=await browser.newPage({viewport:{width:390,height:710},offline:true,hasTouch:true,isMobile:true})
    phone.on('pageerror',e=>errors.push(e.message))
    phone.setDefaultTimeout(8500)
    await phone.goto(pathToFileURL(path.resolve(target)).href)
    await phone.locator('#gate:enabled').tap()
    await phone.locator('#gate').waitFor({state:'detached'})
    await phone.waitForTimeout(1050)
    const client=await phone.context().newCDPSession(phone)
    const send=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    const row=phone.locator('.menu .option').first()
    const box=await row.boundingBox()
    const y=box.y+box.height/2
    await send('touchStart',95,y)
    await phone.waitForSelector('.menu .option.immersed')
    for(let i=1;i<=12;i++)await send('touchMove',95+12*i,y)
    await send('touchEnd')
    await phone.locator('.immersed').waitFor({state:'detached'})
    assert.equal(new URL(phone.url()).hash,'')
    assert.equal(await phone.evaluate(()=>scrollY),0)
    await send('touchStart',252,420)
    for(let i=1;i<=14;i++)await send('touchMove',252-i*7,420-i*12)
    await send('touchEnd')
    await phone.waitForFunction(()=>scrollY>20)
    assert.equal(new URL(phone.url()).hash,'')
    await phone.emulateMedia({reducedMotion:'reduce'})
    await phone.waitForSelector('.relief:not(.refracting)')
    await row.tap()
    await phone.waitForSelector('.library')
    await phone.evaluate(()=>location.hash='#projects/1')
    const picture=phone.locator('.detail .illustration')
    await picture.scrollIntoViewIfNeeded()
    await phone.emulateMedia({reducedMotion:'no-preference'})
    const art=await picture.boundingBox()
    await send('touchStart',art.x+art.width*.2,art.y+art.height*.45)
    for(let i=1;i<=9;i++)await send('touchMove',art.x+art.width*(.2+i*.07),art.y+art.height*.45)
    await phone.waitForFunction(()=>document.querySelector('.artPlane').style.transform.includes('perspective'))
    await send('touchEnd')
    await phone.waitForFunction(()=>!document.querySelector('.artPlane').style.transform)
    assert.equal(await phone.locator('#viewer[open]').count(),0)
    assert.deepEqual(errors,[])
    console.log('PASS:',target)
  } finally { await browser.close() }
}
check().catch(err=>{console.error(err);process.exitCode=1})
