import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { example, agentFile, home, prompt, posterURL, verdictText } from '../docs/judge.js'

test('one click gives a complete prompt, and the download matches agent.md',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})})
  await page.goto('./?lang=zh')
  for(const lang of ['zh','en']){
    if(lang==='en') await page.locator('#lang').click()
    await expect(page.locator('#words')).toHaveValue(prompt[lang])
    await expect(page.locator('#judgment')).toHaveAttribute('alt',verdictText(example[lang]))
    for(const [width,height] of [[320,568],[390,844],[844,700],[1366,870]]){
      await page.setViewportSize({width,height})
      const size=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('#prompt').getBoundingClientRect().bottom])
      expect(size[0]).toBe(0)
      expect(size[1]).toBeLessThan(height)
    }
    await page.locator('#prompt').click()
    await expect.poll(()=>page.evaluate(()=>window.copied)).toBe(prompt[lang])
    const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#agent').click()])
    expect(d.suggestedFilename()).toBe('agent.md')
    expect(await readFile(await d.path(),'utf8')).toBe(agentFile)
  }
})
test('a denied clipboard exposes the selected prompt and no chat input', async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.goto('./?lang=en')
  await page.locator('#prompt').click()
  const field=page.locator('#words')
  await expect(field).toBeVisible()
  expect(await field.evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd))).toBe(prompt.en)
  await expect(page.locator('.choice,#play')).toHaveCount(0)
  await expect(page.locator('#welcome')).not.toContainText(/defend|two choices/i)
})
test('a personal ruling is rendered locally and the share sheet gets a PNG and a fresh invitation',async({page})=>{
  const requests=[], errors=[]
  page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    window.sent=[]
    Object.defineProperty(navigator,'canShare',{value:({files})=>files?.[0]?.type==='image/png'})
    Object.defineProperty(navigator,'share',{value:async data=>window.sent.push([data.url,data.files[0].name])})
  })
  for(const lang of ['zh','en']){
    const card={...example[lang],result:'N',story:'LOCAL_EXHIBIT'.replace('_',' ')}
    await page.goto('./'+posterURL(card).slice(home.length))
    const image=page.locator('#judgment')
    await expect(image).toBeVisible()
    await expect(image).toHaveAttribute('alt',verdictText(card))
    expect(new URL(page.url()).hash).toBe('')
    await expect(page.locator('#words')).toBeHidden()
    expect(await page.evaluate(()=>window.sent)).toEqual([])
    await page.locator('#send').click()
    expect(await page.evaluate(()=>window.sent)).toEqual([[home+'?lang='+lang,'COURT.png']])
    const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()])
    const png=await readFile(await d.path())
    expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1350])
    await page.reload()
    await expect(page.locator('#welcome')).toBeVisible()
    await expect(image).not.toHaveAttribute('alt',/EXHIBIT/)
  }
  expect(requests.every(s=>new URL(s).origin===new URL(page.url()).origin&&!/LOCAL|EXHIBIT/.test(s))).toBe(true)
  expect(errors).toEqual([])
})
test('broken AI links explain how to recover without rendering the example as the verdict', async({page})=>{
  await page.goto('./?lang=zh#zh/G/不完整')
  await expect(page.locator('#manual')).toBeVisible()
  await expect(page.locator('#error')).toContainText('链接')
  await expect(page.locator('#receipt')).toBeHidden()
  await page.locator('#url').fill('#zh/N/1/2/3/%3Cb%3E')
  await page.locator('#make').click()
  await expect(page.locator('#manual')).toBeVisible()
  const card={...example.zh,result:'N'}
  await page.locator('#url').fill('[领取海报]('+decodeURIComponent(posterURL(card))+')')
  await page.locator('#make').click()
  await expect(page.locator('#judgment')).toHaveAttribute('alt',verdictText(card))
  await expect(page.locator('#url')).toHaveValue('')
  await expect(page.locator('#save')).toBeVisible()
})

test('a delayed font and a stalled PNG encoder do not prevent saving a verdict',async({page})=>{
  const assets=[]
  page.on('request',r=>assets.push(new URL(r.url()).pathname.split('/').at(-1)))
  await page.addInitScript(()=>{
    Object.defineProperty(document.fonts,'load',{value:()=>new Promise(()=>{})})
    HTMLCanvasElement.prototype.toBlob=()=>{}
  })
  await page.goto('./'+posterURL(example.en).slice(home.length),{waitUntil:'domcontentloaded'})
  await expect(page.locator('#save')).toBeVisible()
  await expect(page.locator('#judgment')).toHaveAttribute('alt',verdictText(example.en))
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()])
  const png=await readFile(await download.path())
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1350])
  expect(assets).not.toContain('cases.js')
  expect(assets).not.toContain('mic.js')
  expect(assets).not.toContain('law.js')
})
test('the standalone file saves the agent and renders a judgment offline',async({page,context})=>{
  const out=[],errors=[]
  page.on('request',r=>{if(/^https?:/.test(r.url())) out.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await context.setOffline(true)
  await page.goto(new URL('../dist/court.html?lang=zh',import.meta.url).href)
  await expect(page.locator('#prompt')).toBeVisible()
  await expect(page.locator('#judgment')).toHaveAttribute('alt',verdictText(example.zh))
  const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#agent').click()])
  expect(await readFile(await file.path(),'utf8')).toBe(agentFile)
  await page.locator('#recover').click()
  const card={...example.en,result:'G',line:'Try again.'}
  await page.locator('#url').fill(posterURL(card))
  await page.locator('#make').click()
  await expect(page.locator('#judgment')).toHaveAttribute('alt',verdictText(card))
  const [image]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()])
  const png=await readFile(await image.path())
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1350])
  await page.goto(new URL('../dist/court.html?lang=zh'+posterURL(card).slice(home.length),import.meta.url).href)
  await expect(page.locator('#save')).toBeVisible()
  expect(new URL(page.url()).hash).toBe('')
  expect(out).toEqual([])
  expect(errors).toEqual([])
})
