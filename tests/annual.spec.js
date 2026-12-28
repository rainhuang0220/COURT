import { test, expect } from '@playwright/test'
import { getCase } from '../docs/law.js'

const api = 'https://api.github.com/**'
const action = (p,name)=>p.locator('[data-do="'+name+'"]')
const pick = (p,idx)=>p.locator('[data-do=choose][data-value="'+idx+'"]').click()
const row = {created_at:'2026-01-01T12:00:00Z',fork:false,private:false,name:'not-on-the-receipt'}
const handle = 'court-example'
const annual = './zh/year.html'
const stats = {count:21,limited:false}
const rows = [...Array(21).fill(row),{...row,fork:true},{...row,created_at:'2025-12-31T23:59:59Z'}]

test('anonymous choices and typing a handle make no API calls',async({page})=>{
  const requests=[]
  await page.route(api,r=>{requests.push(r.request().url());return r.abort()})
  await page.goto(annual+'?query=ignored')
  await page.locator('#record').pressSequentially('abc')
  await expect(action(page,'choose')).toHaveCount(3)
  await page.locator('#record').fill('@not/a/name')
  await action(page,'count-repos').click()
  await expect(page.locator('#record-error')).toContainText('核对')
  await page.locator('#record').fill(handle)
  await pick(page,0)
  await pick(page,2)
  await expect(page.locator('.recap')).toHaveCount(0)
  await action(page,'share').click()
  await page.locator('.extras summary').press('Enter')
  await expect(action(page,'result-link')).toBeVisible()
  await expect(page.locator('#preview img')).toBeVisible()
  expect(requests).toEqual([])
})

test('one explicit public lookup personalizes both languages and leaves share links clean',async({page})=>{
  const requests=[]
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.route(api,async r=>{
    const req=r.request()
    requests.push({method:req.method(),url:req.url(),headers:await req.allHeaders()})
    await r.fulfill({json:rows})
  })
  await page.goto(annual)
  await page.locator('#record').fill('@'+handle)
  expect(requests.length).toBe(0)
  await page.locator('#record').press('Enter')
  await expect(page.locator('.tally')).toContainText('21')
  expect(requests).toHaveLength(1)
  expect(requests[0].method).toBe('GET')
  expect(requests[0].url).toBe('https://api.github.com/users/'+handle+'/repos?type=owner&sort=created&direction=desc&per_page=100')
  for(const name of ['authorization','cookie','referer'])expect(requests[0].headers[name]).toBeUndefined()
  await expect(page.locator('#record')).toHaveCount(0)
  await pick(page,0)
  await expect(page.locator('.tally')).toContainText('21')
  await action(page,'lang').click()
  await expect(page.locator('.tally')).toContainText('21 new public repos')
  await pick(page,2)
  const c=getCase('year','en',stats)
  await expect(page.locator('.recap')).toContainText(c.confession)
  await expect(page.locator('blockquote')).toContainText(c.orders[2])
  await action(page,'share').click()
  await expect(action(page,'result-link')).toHaveCount(0)
  const preview=page.locator('#preview img')
  await expect(preview).toBeVisible()
  expect(await preview.getAttribute('alt')).toContain(c.confession)
  await action(page,'quote').click()
  const quote=await page.locator('#manual').inputValue()
  expect(quote).toContain(c.confession)
  expect(quote.split('\n').at(-1)).toBe('https://rainhuang0220.github.io/COURT/en/year.html')
  expect(quote).not.toContain(handle)
  expect(quote).not.toContain(row.name)
  await expect(action(page,'readme')).toBeHidden()
  await page.locator('.extras summary').click()
  await action(page,'readme').click()
  const markdown=await page.locator('#manual').inputValue()
  expect(markdown).toContain(c.confession)
  expect(markdown).toContain('COURT/blob/main/play/en/year.md')
  expect(markdown).not.toContain(handle)
  expect(markdown).not.toContain(row.name)
  expect(markdown).not.toContain('#year')
  await action(page,'case-link').click()
  await expect(page.locator('#manual')).toHaveValue('https://rainhuang0220.github.io/COURT/en/year.html')
  await action(page,'close').click()
  await action(page,'appeal').click()
  await action(page,'argue').first().click()
  await action(page,'amend').nth(1).click()
  await expect(page.locator('.recap')).toContainText(c.confession)
  await action(page,'start').click()
  await expect(page.locator('#record')).toHaveValue('')
  await expect(page.locator('.tally')).toHaveCount(0)
  await expect(page).toHaveURL(/\/en\/year\.html$/)
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie])).toEqual([0,0,''])
  expect(requests).toHaveLength(1)
})

test('a delayed result cannot attach itself to a different hearing',async({page})=>{
  let release
  const gate=new Promise(resolve=>{release=resolve})
  await page.route(api,async r=>{await gate;await r.fulfill({json:rows}).catch(()=>{})})
  await page.goto(annual)
  await page.locator('#record').fill(handle)
  const started=page.waitForRequest(api)
  await action(page,'count-repos').click()
  await started
  try {
    await expect(action(page,'count-repos')).toBeDisabled()
    await pick(page,0)
    await expect(page.locator('.precedent')).toBeVisible()
  } finally {release()}
  await pick(page,2)
  await expect(page.locator('blockquote')).toContainText(getCase('year','zh').orders[2])
  await expect(page.locator('.recap,.tally')).toHaveCount(0)
})

test('rate limits offer a local count and do not trigger retries',async({page})=>{
  let n=0
  await page.route(api,async r=>{
    n++
    await r.fulfill({status:403,headers:{'access-control-allow-origin':'*','access-control-expose-headers':'x-ratelimit-remaining','x-ratelimit-remaining':'0'},json:{}})
  })
  await page.goto(annual)
  await page.locator('#record').fill(handle)
  await action(page,'count-repos').click()
  await expect(page.locator('#record-error')).toContainText('额度')
  await expect(page.locator('#record')).toHaveValue('')
  await page.locator('#record').fill('-1')
  await action(page,'count-repos').click()
  await expect(page.locator('#record-error')).toContainText('整数')
  await page.locator('#record').fill('0')
  await action(page,'count-repos').click()
  await expect(page.locator('.tally')).toContainText('0 个')
  await action(page,'clear-record').click()
  await expect(page.locator('.tally')).toHaveCount(0)
  await expect(action(page,'count-repos')).toHaveText('查我的 2026')
  expect(n).toBe(1)
})

test('the annual trial and personalized image work with no connection at all',async({page,context})=>{
  const urls=[]
  page.on('request',r=>{if(r.url().startsWith('http'))urls.push(r.url())})
  await context.setOffline(true)
  await page.goto(new URL('../dist/court.html?lang=en#year',import.meta.url).href)
  await expect(action(page,'manual-count')).toHaveCount(0)
  await page.locator('#record').fill('21')
  await action(page,'count-repos').click()
  await pick(page,0)
  await pick(page,2)
  await action(page,'share').click()
  await expect(page.locator('#preview img')).toBeVisible()
  expect(await page.locator('#preview img').getAttribute('alt')).toContain('21 public repos')
  expect(urls).toEqual([])
})
