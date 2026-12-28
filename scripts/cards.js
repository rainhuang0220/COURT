// Render editorial link previews from the same local fonts and art as the game.
// Run "npm run cards" after changing a case headline and inspect both languages.
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { docket, number, getCase } from '../docs/law.js'
const dir = new URL('../docs/', import.meta.url)
const load = file => readFileSync(new URL(file, dir))
const selected = process.argv.slice(2)
if (selected.some(id=>!docket.includes(id))) throw Error('Use one or more published case IDs')
const dataURI = (file, mime) => 'data:' + mime + ';base64,' + load(file).toString('base64')
const css = load('style.css').toString().split('*{box-sizing')[0]
  .replace(/url\("(fonts\/[\w-]+\.woff2)"\)/g, (_, f) => 'url("' + dataURI(f,'font/woff2') + '")')
const browser = await chromium.launch({ channel:process.env.COURT_CHROME || undefined })
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}})
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}
    *{box-sizing:border-box}
    body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:640px 1fr}
    section{display:flex;flex-direction:column;justify-content:space-between;padding:48px 40px 50px 59px}
    header,footer,label{display:flex;align-items:center}
    header{gap:12px;font:680 33px var(--serif);letter-spacing:2px}
    header img{width:37px;transform:translateY(-4px)}
    label{color:var(--red);font:500 18px var(--mono);letter-spacing:1.3px;gap:14px}
    label:before{content:"";width:42px;height:2px;background:currentColor}
    h1{font:510 62px/1.07 var(--serif);letter-spacing:-.035em;margin:24px 0 0;text-wrap:balance}
    :lang(zh) h1{font:650 55px/1.36 var(--serif);white-space:pre;letter-spacing:-.02em;margin-top:15px}
    footer{font:600 24px var(--sans);justify-content:space-between;border-top:1.5px solid;padding-top:17px;width:506px}
    footer b{font-size:33px;color:var(--red);line-height:1}
    #judge{width:560px;height:630px;object-fit:cover}
    </style><section><header><img src="${dataURI('favicon.svg','image/svg+xml')}" alt="">COURT</header>
    <main><label></label><h1></h1></main><footer><span></span><b>→</b></footer></section>
    <img id="judge" src="${dataURI('art/court.webp','image/webp')}" alt="">`)
  for (const lang of ['en','zh']) for(const id of selected.length ? selected : docket) {
    const c = getCase(id,lang)
    await page.evaluate(async ({lang, headline, n})=>{
      const zh = lang === 'zh'
      document.documentElement.lang = zh ? 'zh-CN' : 'en'
      document.querySelector('label').textContent = (zh ? '2091  /  AI 法庭  /  案号 ' : 'AI COURT  /  2091  /  CASE ') + n
      document.querySelector('span').textContent = zh ? '两次选择，等候宣判' : 'Stand trial in two choices'
      const title = document.querySelector('h1')
      title.textContent = headline
      title.style.fontSize = ''
      await Promise.all([...document.images].map(img=>img.decode()))
      await document.fonts.ready
      let size = parseFloat(getComputedStyle(title).fontSize)
      while ((title.offsetHeight > 301 || title.scrollWidth > title.clientWidth) && size > 42) title.style.fontSize = (--size) + 'px'
      if (title.offsetHeight > 301 || title.scrollWidth > title.clientWidth) throw Error(headline)
    },{lang,headline:c.headline,n:number(id)})
    await page.screenshot({type:'jpeg',quality:90,path:fileURLToPath(new URL(lang+'/'+id+'.jpg',dir))})
  }
} finally { await browser.close() }
