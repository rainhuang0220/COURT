import { test, expect } from '@playwright/test'
import { caption, decide, docket, getCase } from '../docs/law.js'
import { readFile } from 'node:fs/promises'

const action = (page, n) => page.locator('[data-do="' + n + '"]')
const pick = (page, n) => action(page,'choose').and(page.locator('[data-value="' + n + '"]')).click()
const path = (lang, id) => './?lang=' + lang + '#' + id
function blankCase(page, lang, id) {
  const url = new URL(page.url())
  expect(url.pathname.endsWith('/' + lang + '/' + id + '.html')).toBe(true)
  expect([url.search,url.hash]).toEqual(['',''])
}
const errors = new WeakMap()
test.beforeEach(async ({page}) => {
  const list = []
  errors.set(page,list)
  page.on('pageerror', e=>list.push(e.message))
  page.on('console', msg=>{if(msg.type()==='error')list.push(msg.text())})
})
test.afterEach(async ({page})=>{ expect(errors.get(page)).toEqual([]) })

for(const lang of ['en','zh']) {
  test(lang + ' · all endings take exactly two choices', async ({page})=>{
    test.setTimeout(110000)
    await page.goto(path(lang,docket[0]))
    for(const id of docket) {
      for(let x=0;x<3;x++) for(let y=0;y<3;y++){
        await action(page, 'files').click()
        await page.locator('[data-do=file][data-value=' + id + ']').click()
        await expect(page.locator('.testimony')).toHaveText(getCase(id,lang).exhibit)
        await pick(page,x)
        await expect(page.locator('.precedent')).toContainText(getCase(id,lang).rules[x])
        await pick(page,y)
        const d = decide(id,lang,x,y)
        await expect(page.locator('blockquote')).toContainText(d.order)
        await expect(page.locator('.recap')).toContainText(getCase(id,lang).reversal)
        await expect(page.locator('h1')).toContainText(d.verdict)
        blankCase(page, lang, id)
      }
    }
  })
}

test('a playable README option leads directly to the cross-examination',async({page})=>{
  await page.goto(path('zh','retry/r0'))
  await expect(page.locator('.precedent')).toContainText('我提的问')
  blankCase(page, 'zh', 'retry')
  await pick(page,2)
  await expect(page.locator('blockquote')).toContainText(getCase('retry','zh').orders[2])
})

test('the shared ruling explains both sides before the punchline, even after switching language', async ({page})=>{
  await page.goto('./zh/voice.html#voice/11')
  const recap = page.locator('.recap')
  for (const lang of ['zh','en']) {
    const item = getCase('voice',lang)
    await expect(recap).toContainText(item.confession)
    await expect(recap).toContainText(item.reversal)
    await expect(page.locator('.recap + blockquote')).toContainText(item.orders[4])
    await action(page,'share').click()
    const image = page.locator('#preview img')
    await expect(image).toBeVisible()
    const alt = await image.getAttribute('alt')
    for (const s of [item.confession,item.reversal,item.orders[4],item.invitation]) expect(alt).toContain(s)
    await action(page,'close').click()
    if (lang === 'zh') await action(page,'lang').click()
  }
  await action(page,'start').click()
  blankCase(page, 'en','voice')
  await pick(page,1)
  await pick(page,1)
  await expect(page.locator('#bench blockquote')).toContainText(getCase('voice','en').orders[4])
  await expect(recap).toContainText(getCase('voice','en').confession)
})

test('no requests or persisted choices during judgment or export', async ({page})=>{
  await page.goto(path('zh','scope'))
  await page.waitForURL('**/zh/scope.html')
  await page.evaluate(()=>document.fonts.ready)
  const calls = []
  page.on('request',r=>{ if(r.url().startsWith('http'))calls.push(r.url()) })
  await pick(page,0)
  await pick(page,2)
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  const size=await page.locator('#preview img').evaluate(i=>[i.naturalWidth,i.naturalHeight])
  expect(size).toEqual([1080,1350])
  const [download] = await Promise.all([page.waitForEvent('download'),page.locator('#download').click()])
  expect(download.suggestedFilename()).toBe('COURT-scope.png')
  expect((await readFile(await download.path())).subarray(1,4).toString()).toBe('PNG')
  expect(calls).toEqual([])
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie])).toEqual([0,0,''])
})

test('appeal signs the same rule for both parties and only once', async ({page})=>{
  await page.goto(path('en','credit'))
  await pick(page,0)
  await action(page,'lang').click()
  await expect(page.locator('.precedent')).toContainText(getCase('credit','zh').rules[0])
  await pick(page,1)
  await action(page,'appeal').click()
  await action(page,'argue').nth(1).click()
  await expect(page.locator('#modal blockquote')).toContainText(getCase('credit','zh').pleas[1][1])
  await action(page,'amend').nth(2).click()
  await expect(page.locator('#bench blockquote')).toContainText(getCase('credit','zh').orders[8])
  await expect(action(page,'appeal')).toHaveCount(0)
  await action(page,'start').click()
  await expect(action(page,'choose')).toHaveCount(3)
})

test('separate case and result links with clipboard fallback', async ({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator, 'clipboard',{value:undefined}))
  await page.goto(path('en','please'))
  await pick(page,1)
  await pick(page,2)
  await action(page,'share').click()
  await action(page,'quote').click()
  await expect(page.locator('#manual')).toHaveValue(caption('please','en',decide('please','en',1,2)))
  await expect(action(page,'readme')).toBeHidden()
  await page.locator('.extras summary').click()
  await action(page,'readme').click()
  const markdown = await page.locator('#manual').inputValue()
  expect(markdown).toContain(getCase('please','en').orders[5])
  expect(markdown).toContain('COURT/blob/main/play/en/please.md#play')
  expect(markdown).not.toContain('#please')
  await action(page,'case-link').click()
  await expect(page.locator('#manual')).toHaveValue('https://rainhuang0220.github.io/COURT/en/please.html')
  await action(page,'result-link').click()
  await expect(page.locator('#manual')).toHaveValue('https://rainhuang0220.github.io/COURT/en/please.html#please/12')
  await page.goto(path('en','please/12'))
  await expect(page.locator('#bench blockquote')).toContainText(getCase('please','en').orders[5])
  await action(page,'start').click()
  blankCase(page, 'en', 'please')
  await action(page,'next').click()
  await expect(page.locator('.testimony')).toContainText(getCase('scope','en').exhibit)
})

test('localized invitations lead to an unplayed case with one document request', async ({page})=>{
  test.setTimeout(120000)
  let documents = 0
  page.on('request',r=>{if (r.resourceType()==='document') documents++})
  let count = 0
  for(const lang of ['zh','en']) for(const id of docket) {
    // Also test project pages from a subdirectory. A root-only test hides
    // accidentally rebased URLs because "../" and "./" both resolve to "/".
    const root = process.env.COURT_URL ? './' : './COURT/'
    await page.goto(root + lang + '/' + id + '.html')
    await expect(page.locator('.testimony')).toHaveText(getCase(id,lang).exhibit)
    await expect(action(page,'choose')).toHaveCount(3)
    blankCase(page, lang, id)
    expect(documents).toBe(++count)
    await expect(page.locator('#judge')).toHaveJSProperty('naturalWidth',1536)
    const assets = await page.evaluate(()=>[document.querySelector('link[rel=icon]').href,
      document.querySelector('audio').src, document.querySelector('#judge').src])
    expect(assets).toEqual(['favicon.svg','art/chamber.mp3','art/court.webp'].map(path=>new URL('../'+path,page.url()).href))
  }
  await action(page,'sound').click()
  await expect(page.locator('audio')).toHaveJSProperty('paused',false)
  await pick(page,1)
  await pick(page,0)
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
})

test('browser share tracks language and case without exposing a private plea', async ({page})=>{
  await page.goto('./zh/limit.html')
  await pick(page,0)
  await pick(page,2)
  blankCase(page, 'zh', 'limit')
  await action(page,'lang').click()
  blankCase(page, 'en', 'limit')
  await page.reload()
  await expect(action(page,'choose')).toHaveCount(3)
  await expect(page.locator('.testimony')).toHaveText(getCase('limit','en').exhibit)
  await action(page,'next').click()
  blankCase(page, 'en', 'year')
  await expect(page.locator('#record')).toHaveCount(0)
  await pick(page,0)
  await pick(page,2)
  await action(page,'attach').click()
  await expect(page.locator('#record')).toHaveAttribute('inputmode','numeric')
  await expect(action(page,'manual-count')).toHaveCount(0)
  await action(page,'close').click()
  await action(page,'next').click()
  blankCase(page, 'en', 'retry')
  await page.goto('./en/limit.html#limit/02')
  await expect(page.locator('#bench blockquote')).toContainText(decide('limit','en',0,2).order)
  await action(page,'lang').click()
  expect(new URL(page.url()).hash).toBe('#limit/02')
  await expect(page.locator('#bench blockquote')).toContainText(decide('limit','zh',0,2).order)
  await action(page,'start').click()
  blankCase(page, 'zh', 'limit')
})

test('copying a verdict by itself includes the quote and a fresh case without any choice code', async ({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText: async text=>window.copied=text}}))
  await page.goto(path('zh','please'))
  await pick(page,0)
  await pick(page,2)
  await action(page,'share').click()
  await action(page,'quote').click()
  await expect(page.locator('#sheet-notice')).toContainText('已复制')
  expect(await page.evaluate(()=>window.copied)).toEqual(caption('please','zh',decide('please','zh',0,2)))
  await expect(page.locator('#manual')).toBeHidden()
})

test('keyboard, privacy notice, case reset, sound opt-in', async ({page})=>{
  await page.goto(path('en','retry'))
  const audio = page.locator('audio')
  await expect(audio).toHaveJSProperty('paused',true)
  await action(page,'about').click()
  await page.keyboard.press('a')
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).toHaveAttribute('data-step','0')
  await page.keyboard.press('a')
  await page.keyboard.press('b')
  await expect(page.locator('#bench blockquote')).toContainText(getCase('retry','en').orders[0])
  await action(page,'home').click()
  await action(page,'sound').click()
  await expect(audio).toHaveJSProperty('paused',false)
  await action(page,'sound').click()
  await expect(audio).toHaveJSProperty('paused',true)
})

test('no clipping or horizontal scroll on phone, tablet or laptop',async({page})=>{
  await page.goto(path('en','retry'))
  await page.waitForURL('**/en/retry.html')
  await page.evaluate(()=>document.fonts.ready)
  for(const [width,height] of [[320,568],[360,740],[375,667],[390,844],[414,896],[768,1024],[820,1180],[1024,768],[1366,768],[1520,930]]){
    await page.setViewportSize({width,height})
    for (const step of [0,1,2]) {
      if (step===0) await action(page,'home').click()
      else await pick(page,1)
      const metric=await page.evaluate(()=>({
        extra:document.documentElement.scrollWidth-window.innerWidth,
        clipped:[...document.querySelectorAll('.choice,h1,nav,.actions')].some(e=>e.scrollWidth>e.clientWidth+2),
        bottom:document.querySelector('.choices,.actions').getBoundingClientRect().bottom+window.scrollY
      }))
      expect(metric.extra, 'width ' + width).toBe(0)
      expect(metric.clipped, 'clipped at ' + width).toBe(false)
      if(width>=375) expect(metric.bottom,'last choice at '+width).toBeLessThanOrEqual(height)
    }
  }
})

test('downloaded HTML plays offline, switches cases and generates images',async({page,context})=>{
  const network = []
  page.on('request',r=>{ if(r.url().startsWith('http'))network.push(r.url()) })
  await context.setOffline(true)
  await page.goto(new URL('../dist/classic.html',import.meta.url).href)
  await action(page,'next').click({timeout:5000})
  await pick(page,2)
  await pick(page,1)
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  expect(network).toEqual([])
})

test('one tap changes the judge, and a new visitor sees a blank microphone',async({page})=>{
  await page.goto('./zh/five.html')
  await expect(page.locator('#plea')).toHaveValue('')
  await expect(action(page,'speak')).toBeDisabled()
  await action(page,'example').first().click()
  await expect(page.locator('body')).toHaveClass(/night/)
  await expect(page.locator('#testimony')).toHaveText('申请换法官')
  await expect(page.locator('#bench blockquote')).toContainText('被告，我们又见面了')
  blankCase(page,'zh','five')
  await page.reload()
  await expect(page.locator('#plea')).toHaveValue('')
  await expect(page.locator('body')).not.toHaveClass(/night/)
  await action(page,'start').click()
  blankCase(page,'zh','limit')
  await pick(page,0)
  await pick(page,2)
  await action(page,'mic').click()
  await expect(page.locator('#plea')).toHaveValue('')
  blankCase(page,'zh','five')
})

test('the transcript drops word six, stays out of requests, and cannot become markup', async ({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator, 'clipboard',{value:undefined}))
  await page.goto('./en/five.html')
  await page.evaluate(()=>document.fonts.ready)
  const requests=[]
  page.on('request',r=>{ if (r.url().startsWith('http')) requests.push(r.url()) })
  const field = page.locator('#plea')
  await field.fill('<em>abc</em> one two three four CONFIDENTIAL')
  await expect(page.locator('#count')).toContainText('Only five')
  await field.press('Enter')
  await expect(page.locator('#testimony')).toHaveText('<em>abc</em> one two three four')
  await expect(page.locator('#testimony em')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText('CONFIDENTIAL')
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  await expect(action(page,'result-link')).toHaveCount(0)
  await expect(action(page,'readme')).toHaveCount(0)
  await action(page,'quote').click()
  await expect(page.locator('#manual')).toHaveValue(/<em>abc<\/em> one two three four/)
  await expect(page.locator('#manual')).not.toHaveValue(/CONFIDENTIAL/)
  await action(page,'case-link').click()
  await expect(page.locator('#manual')).toHaveValue('https://rainhuang0220.github.io/COURT/en/five.html')
  await action(page,'close').click()
  await action(page,'mic').click()
  await expect(field).toHaveValue('')
  blankCase(page,'en','five')
  expect(requests).toEqual([])
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie])).toEqual([0,0,''])
})

test('IME confirmation does not submit a plea and typing a/b/c never picks an example',async({page})=>{
  await page.goto('./zh/five.html')
  const input=page.locator('#plea')
  await input.pressSequentially('abc')
  await expect(input).toHaveValue('abc')
  await input.fill('我选择沉默')
  await input.dispatchEvent('keydown',{key:'Enter',code:'Enter',isComposing:true})
  await expect(input).toHaveValue('我选择沉默')
  await action(page,'speak').click()
  await expect(page.locator('#bench blockquote')).toContainText('逐字记下来')
  await action(page,'lang').click()
  await expect(input).toHaveValue('我选择沉默')
  await input.fill('I request a different judge.')
  await input.press('Enter')
  await expect(page.locator('body')).toHaveClass(/night/)
  blankCase(page,'en','five')
})

test('the five-word appeal and its share image also work completely offline',async({page,context})=>{
  await context.setOffline(true)
  await page.goto(new URL('../dist/classic.html?lang=zh',import.meta.url).href)
  await action(page,'files').click()
  await page.locator('#modal [data-do="mic"]').click()
  await page.reload()
  await page.locator('#plea').fill('我还没说完')
  await action(page,'speak').click()
  await expect(page.locator('#testimony')).toHaveText('我还没说完')
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  expect(new URL(page.url()).hash).toBe('#mic')
})

test('the native sheet receives the punchline with a fresh case, only on a separate tap',async({page})=>{
  await page.addInitScript(()=>{
    window.shared = []
    Object.defineProperty(navigator,'canShare',{value:data=>!!data.text})
    Object.defineProperty(navigator,'share',{value:async data=>{window.shared.push(data)}})
  })
  await page.goto('./en/please.html#please/02')
  await action(page,'share').click()
  const payload = () => page.evaluate(()=>window.shared)
  expect(await payload()).toEqual([])
  await action(page,'send-quote').click()
  const [sent] = await payload()
  expect(sent.url).toBe('https://rainhuang0220.github.io/COURT/en/please.html')
  expect(sent.text+'\n'+sent.url).toBe(caption('please','en',decide('please','en',0,2)))
  expect(sent.text).toMatch(/^I said “please”/)
  await action(page,'close').click()
  await page.goto('./zh/five.html')
  await page.locator('#plea').fill('我选择沉默绝密')
  await action(page,'speak').click()
  await action(page,'share').click()
  await action(page,'send-quote').click()
  const [mic]=await payload()
  expect(mic.text).toContain('我选择沉默')
  expect(mic.text).not.toContain('绝密')
  expect(mic.url).toBe('https://rainhuang0220.github.io/COURT/zh/five.html')
})

test('an image can travel with a tappable fresh trial, never the sender’s URL',async({page})=>{
  await page.addInitScript(()=>{
    window.shared = []
    Object.defineProperty(navigator,'canShare',{value:()=>true})
    Object.defineProperty(navigator,'share',{value:async ({files,...rest})=>{
      window.shared.push({...rest,files:files.map(f=>({type:f.type,name:f.name,size:f.size}))})
    }})
  })
  for (const [entry,id,lang] of [
    ['en/please.html#please/02','please','en'],['zh/five.html','five','zh'],['zh/year.html','year','zh']
  ]) {
    await page.goto('./'+entry)
    if (id==='five') {
      await page.locator('#plea').fill('我选择沉默绝密')
      await action(page,'speak').click()
    } else if (id==='year') {
      await pick(page,0)
      await pick(page,2)
      await action(page,'attach').click()
      await action(page,'manual-count').click()
      await page.locator('#record').fill('214')
      await action(page,'count-repos').click()
    }
    await action(page,'share').click()
    await expect(page.locator('#preview img')).toBeVisible()
    const send = page.getByRole('button',{name:lang==='zh'?'发图和链接':'Image + link',exact:true})
    await expect(send).toBeVisible()
    expect(await page.evaluate(()=>window.shared)).toEqual([])
    await send.click()
    const sent = await page.evaluate(()=>window.shared)
    expect(sent).toEqual([{
      url:'https://rainhuang0220.github.io/COURT/'+lang+'/'+id+'.html',
      files:[{type:'image/png',name:'COURT-'+(id==='five'?'limit':id)+'.png',size:expect.any(Number)}]
    }])
    expect(sent[0].files[0].size).toBeGreaterThan(10000)
  }
})

test('image sharing checks file support separately and never retries after dismissal',async({page})=>{
  await page.addInitScript(()=>{
    window.shared=[]
    window.mode='both'
    Object.defineProperty(navigator,'canShare',{value:data=>{
      if (window.mode==='only-link') return !!data.url
      if (window.mode==='no-mixing' && data.files && data.url) return false
      return true
    }})
    Object.defineProperty(navigator,'share',{value:async data=>{
      window.shared.push(Object.keys(data).sort())
      if (window.mode==='both') throw new DOMException('Canceled','AbortError')
    }})
  })
  await page.goto('./en/voice.html#voice/11')
  await action(page,'share').click()
  const button = name=>page.getByRole('button',{name,exact:true})
  await button('Image + link').click()
  await expect(page.locator('#sheet-notice')).toHaveText('')
  expect(await page.evaluate(()=>window.shared)).toEqual([['files','url']])
  await action(page,'close').click()
  await page.evaluate(()=>{window.mode='no-mixing'})
  await action(page,'share').click()
  await button('Send image').click()
  expect(await page.evaluate(()=>window.shared)).toEqual([['files','url'],['files']])
  await action(page,'close').click()
  await page.evaluate(()=>{window.mode='only-link'})
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  await expect(button('Image + link')).toHaveCount(0)
  await expect(button('Send image')).toHaveCount(0)
  await expect(page.locator('#download')).toBeVisible()
})

test('cancel does nothing and a blocked native sheet leaves manual copying available',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator, 'clipboard',{value:undefined})
    Object.defineProperty(navigator,'canShare',{value:()=>true})
    let prompted = false
    Object.defineProperty(navigator,'share',{value:async()=>{
      const error = new DOMException('Share rejected',prompted ? 'NotAllowedError' : 'AbortError')
      prompted = true
      throw error
    }})
  })
  await page.goto('./zh/limit.html#limit/02')
  await action(page,'share').click()
  await action(page,'send-quote').click()
  await expect(page.locator('#sheet-notice')).toHaveText('')
  await expect(page.locator('#manual')).toBeHidden()
  await action(page,'send-quote').click()
  await expect(page.locator('#sheet-notice')).toContainText('复制判词')
  await action(page,'quote').click()
  await expect(page.locator('#manual')).toHaveValue(caption('limit','zh',decide('limit','zh',0,2)))
  await action(page,'close').click()
  await expect(page.locator('#manual')).toHaveCount(0)
})

test('copy-only mode stays available when a browser has no text share support',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'canShare',{value:()=>false})
    Object.defineProperty(navigator,'share',{value:async()=>{throw Error('must not be called')}})
  })
  await page.goto('./zh/five.html')
  await action(page,'example').last().click()
  await action(page,'share').click()
  await expect(action(page,'send-quote')).toHaveCount(0)
  await expect(action(page,'quote')).toBeVisible()
  await expect(page.locator('#download')).toHaveAttribute('href',/^blob:/)
})

test('a verdict still exports if the artwork and fonts fail or the browser lacks fromBase64',async({page})=>{
  await page.goto('./en/please.html#please/02')
  await page.evaluate(()=>{
    Object.defineProperty(Uint8Array,'fromBase64',{value:undefined})
    document.getElementById('judge').decode=async()=>{throw Error('Artwork missing')}
    document.fonts.load=async()=>{throw Error('Fonts unavailable')}
  })
  await action(page,'share').click()
  const preview=page.locator('#preview img')
  await expect(preview).toBeVisible()
  await expect(preview).toHaveJSProperty('naturalWidth',1080)
  await expect(preview).toHaveJSProperty('naturalHeight',1350)
  await expect(page.locator('#download')).toHaveAttribute('href',/^blob:/)
})

test('without JavaScript the invitation still points to this same playable GitHub case',async({browser,baseURL})=>{
  const context = await browser.newContext({javaScriptEnabled:false,baseURL,viewport:{width:375,height:667}})
  try{
    const plain = await context.newPage()
    for (const [lang,id] of [['zh','five'],['en','scope']]) {
      await plain.goto('./'+lang+'/'+id+'.html')
      const link = plain.locator('#bench a')
      await expect(link).toBeVisible()
      await expect(link).toHaveAttribute('href','https://github.com/rainhuang0220/COURT/blob/main/play/'+lang+'/'+id+'.md#play')
    }
  } finally {await context.close()}
})

test('no setup, two choices, one optional click for a standalone verdict', async ({page})=>{
  await page.addInitScript(()=>{
    window.writes=[]
    Object.defineProperty(navigator,'share',{value:undefined})
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async message=>window.writes.push(message)}})
  })
  await page.goto('./zh/please.html')
  await expect(page.locator('.kicker')).toContainText('共两问')
  await pick(page,0)
  await expect(page.locator('.kicker')).toContainText('最后一问')
  await pick(page,2)
  await expect(page.locator('.recap')).toContainText('4,812')
  expect(await page.evaluate(()=>window.writes)).toEqual([])
  await page.getByRole('button',{name:'复制判词',exact:true}).click()
  await expect(page.locator('#modal')).not.toBeVisible()
  await expect(page.locator('#notice')).toContainText('原题')
  expect(await page.evaluate(()=>window.writes)).toEqual([caption('please','zh',decide('please','zh',0,2))])
})

test('the first share tap opens the native sheet directly and cancel is final', async ({page})=>{
  await page.addInitScript(()=>{
    window.sends=[]
    Object.defineProperty(navigator,'canShare',{value:data=>!!data.text})
    Object.defineProperty(navigator,'share',{value:async data=>{
      window.sends.push(data)
      if (window.sends.length===1) throw new DOMException('Dismissed','AbortError')
      if (window.sends.length===2) throw new DOMException('Unavailable','NotAllowedError')
    }})
  })
  await page.goto('./en/retry.html')
  await pick(page,0)
  await pick(page,2)
  expect(await page.evaluate(()=>window.sends)).toEqual([])
  const send=page.getByRole('button',{name:'Send verdict',exact:true})
  await send.click()
  await expect(page.locator('#modal')).not.toBeVisible()
  const payload=await page.evaluate(()=>window.sends)
  expect(payload).toHaveLength(1)
  expect(payload[0].text+'\n'+payload[0].url).toBe(caption('retry','en',decide('retry','en',0,2)))
  await send.click()
  await expect(page.locator('#sheet-notice')).toContainText('Copy quote')
  expect(await page.evaluate(()=>window.sends.length)).toBe(2)
  await expect(action(page,'quote')).toBeVisible()
})

test('a blocked quick copy leaves the full story selected and ready for manual copying', async ({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:undefined})
    Object.defineProperty(navigator,'clipboard',{value:undefined})
  })
  await page.goto('./en/voice.html')
  await pick(page,1)
  await pick(page,1)
  await action(page,'quick').click()
  const field=page.locator('#manual')
  const copy=caption('voice','en',decide('voice','en',1,1))
  await expect(field).toHaveValue(copy)
  await expect(field).toBeFocused()
  expect(await field.evaluate(t=>t.value.slice(t.selectionStart,t.selectionEnd))).toBe(copy)
})

test('a compact phone keeps the whole choice and verdict actions within reach when native sharing is blocked', async ({page})=>{
  await page.setViewportSize({width:320,height:568})
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:async()=>{throw Error('blocked')}})
    Object.defineProperty(navigator,'canShare',{value:()=>{throw new DOMException('blocked','NotAllowedError')}})
  })
  await page.goto('./en/voice.html')
  const fits=async locator=>{
    const box=await locator.boundingBox()
    expect(box.y+box.height).toBeLessThanOrEqual(568)
    expect(box.x+box.width).toBeLessThanOrEqual(320)
  }
  await expect(action(page,'choose')).toHaveCount(3)
  await fits(action(page,'choose').last())
  await pick(page,1)
  await fits(action(page,'choose').last())
  await pick(page,1)
  await expect(action(page,'quick')).toHaveText('Copy verdict')
  await fits(action(page,'quick'))
  await fits(action(page,'share'))
  await action(page,'share').click()
  await expect(page.locator('#download')).toHaveAttribute('href',/^blob:/)
})
