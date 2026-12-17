// Run against the checkout or pass the path of a standalone offline build.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const target = process.argv[2] || path.resolve(__dirname, '../../../../index.html')
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

async function check() {
  const executablePath = process.env.YYQ_BROWSER || (fs.existsSync(edge) ? edge : undefined)
  const browser = await chromium.launch({ executablePath })
  try {
    const p = await browser.newPage({viewport:{width:1280,height:460}, reducedMotion:'reduce',offline:true})
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.on('requestfailed', r => errors.push(r.url().slice(0,120)))
    p.setDefaultTimeout(4500)
    await p.goto(pathToFileURL(path.resolve(target)).href)
    const main = p.locator('#main')
    const menu = main.locator('.menu .option')
    await main.locator('.origin').waitFor()
    assert.equal(await menu.locator('svg.medal').count(),6)
    assert.equal(await main.locator('.org img').count(),5)
    await main.locator('.org img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())))
    for (const index of [4,5]) {
      const y = await p.evaluate(() => {scrollTo(0,document.documentElement.scrollHeight);return scrollY})
      assert.ok(y > 0)
      const hash = await menu.nth(index).getAttribute('href')
      await menu.nth(index).click()
      await p.waitForURL(url => url.hash === hash)
      await main.locator('.origin').waitFor({state:'detached'})
      await p.keyboard.press('Escape')
      await main.locator('.origin').waitFor()
      assert.equal(await p.evaluate(()=>scrollY),y)
      assert.equal(await main.locator('.menu .selected').getAttribute('data-index'),String(index))
    }
    await p.setViewportSize({width:1440,height:900})
    for (const i of [1,2,0]) {
      await p.click('#symbol')
      await p.click('[data-pair="'+i+'"]')
      await p.reload()
      assert.equal(await p.getAttribute('[data-pair="'+i+'"]','aria-pressed'),'true')
    }
    await main.locator('.shanghai span').click()
    const ids = ['shanghai','hangzhou','guangzhou','shenzhen','zhuhai']
    for (const id of [...ids,ids[0]]) {
      if (new URL(p.url()).hash !== '#city/'+id)
        await main.locator('.near [href="#city/'+id+'"]').click()
      await main.locator('.pin.hot.'+id).waitFor()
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
    await main.locator('.origin').waitFor()
    for (const width of [320,390,810,1366]) {
      await p.setViewportSize({width,height:800})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow: '+width)
    }
    assert.deepEqual(errors,[])
    console.log('PASS:',target)
  } finally { await browser.close() }
}
check().catch(err=>{console.error(err);process.exitCode=1})
