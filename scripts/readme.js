// GitHub renders the two rounds as nested disclosures. Generate every
// branch from the same case and decision matrix as the site.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { getCase, positions, number, decide, link, docket, repo } from '../docs/law.js'
import { examples, hear, micLink } from '../docs/mic.js'

const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const start = '<!-- trial:start -->'
const end = '<!-- trial:end -->'
export function trial(lang, id = 'please', standalone = false) {
  const t = (en, zh) => lang === 'zh' ? zh : en
  const c = getCase(id,lang)
  const body = [
    start,
    '> **' + t('Case ', '第 ') + number(id) + t(' · ', ' 案 · ') + c.charge + '**',
    '>',
    '> ' + c.exhibit,
    '',
    '**' + c.law + '** ' + (standalone ? t('Choose twice to hear your verdict.', '选两次，当庭宣判。') :
      t('Click twice to stand trial in this README.', '点两次，直接在这份 README 里看判决。')),
    ''
  ]
  for (const [i,law] of positions(id,false).entries()) {
    body.push('<details>',
      '<summary><strong>' + 'ABC'[i] + '　' + escape(c.rules[law]) + '</strong></summary>',
      '<blockquote><p>' + escape(c.turn) + '</p></blockquote>',
      '<p><strong>' + escape(c.final) + '</strong></p>')
    for (const [j,plea] of positions(id,true).entries()) {
      const d = decide(id,lang,law,plea)
      body.push('<details>',
        '<summary>' + (j+1) + '　' + escape(c.rights[plea]) + '</summary>',
        '<blockquote><p><strong>' + d.verdict + t('. ', '。') + '</strong>' + d.finding +
        '<br>“' + escape(d.order) + '”</p></blockquote>',
        '<p><a href="' + link(id,lang,d) + '">' + t('View the ruling with both choices →','查看判决书和两次选择 →') + '</a></p>',
        '</details>')
    }
    body.push('</details>','')
  }
  body.push(end)
  return body.join('\n')
}

function five(lang) {
  const t = (en, zh) => lang === 'zh' ? zh : en
  const body = [
    '> **' + t('Bonus · Five-word appeal', '番外 · 五字上诉') + '**',
    '>',
    '> ' + getCase('limit',lang).exhibit,
    '',
    '**' + t('Now it’s your turn. Five words. What do you plead?', '现在轮到你了。给你五个字，你怎么辩？') + '**',''
  ]
  for (const line of examples[lang]) {
    const ruling=hear(line,lang)
    body.push('<details>','<summary><strong>'+escape(line)+'</strong></summary>',
      '<blockquote><p><strong>'+ruling.verdict+t('. ', '。')+'</strong>'+escape(ruling.order)+'</p></blockquote>',
      '</details>', '')
  }
  return body.join('\n')
}

// Absolute links let a reader copy one whole Markdown file into a profile.
export function playable(lang,id) {
  const t = (en, zh) => lang === 'zh' ? zh : en
  const index = docket.indexOf(id)
  const next = id === 'five' ? docket[0] : docket[index+1] || 'five'
  const entry = id === 'five' ? micLink(lang) : link(id,lang)
  const file = (language,slug) => repo + '/blob/main/play/' + language + '/' + slug + '.md'
  return [
    '**[COURT](' + repo + ') · 2091**　' + t('Your former AI assistant is now your judge.', '你从前的 AI 助手坐上了审判席。'),
    ...(id === 'year' ? ['', '[' + t('Bring your 2026 GitHub count to court', '用自己 2026 年的 GitHub 开仓数出庭') + '](' + entry + ') · ' +
      t('Or play anonymously below.', '或在下方直接匿名开庭。')] : []),
    '',
    id === 'five' ? five(lang) : trial(lang,id,true),
    '',
    '[' + (next === 'five' ? t('Bonus appeal →','番外篇 →') : t('Next case →','下一案 →')) + '](' + file(lang,next) + ') · ' +
      '[' + (id === 'five' ? t('Write your own defense', '自己写五个字') : t('Play with appeals and posters','网页版可上诉、做海报')) + '](' + entry + ') · ' +
      '[' + t('中文','English') + '](' + file(t('zh','en'),id) + ')',
    ''
  ].join('\n')
}

export const books = [['en','README.md'],['zh','README.zh-CN.md']]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [lang,name] of books) {
    const url = new URL('../'+name,import.meta.url)
    const text = readFileSync(url,'utf8')
    const from = text.indexOf(start)
    const to = text.indexOf(end)
    if (from < 0 || to < from) throw Error('Missing trial markers in ' + name)
    writeFileSync(url,text.slice(0,from) + trial(lang) + text.slice(to + end.length))
    const destination = new URL('../play/' + lang + '/',import.meta.url)
    mkdirSync(destination,{recursive:true})
    for (const id of [...docket,'five']) writeFileSync(new URL(id+'.md',destination),playable(lang,id))
  }
}
