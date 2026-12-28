// One trial is playable entirely on GitHub in nested disclosure elements.
// Generate every branch from the same case and decision matrix as the site.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { getCase, positions, number, decide, link } from '../docs/law.js'

const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const start = '<!-- trial:start -->'
const end = '<!-- trial:end -->'
export function trial(lang, id = 'please') {
  const t = (en, zh) => lang === 'zh' ? zh : en
  const c = getCase(id,lang)
  const body = [
    start,
    '> **' + t('Case ', '第 ') + number(id) + t(' · ', ' 案 · ') + c.charge + '**',
    '>',
    '> ' + c.exhibit,
    '',
    '**' + c.law + '** ' + t('Click twice to stand trial in this README.', '点两次，直接在这份 README 里看判决。'),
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

export const books = [['en','README.md'],['zh','README.zh-CN.md']]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [lang,name] of books) {
    const url = new URL('../'+name,import.meta.url)
    const text = readFileSync(url,'utf8')
    const from = text.indexOf(start)
    const to = text.indexOf(end)
    if (from < 0 || to < from) throw Error('Missing trial markers in ' + name)
    writeFileSync(url,text.slice(0,from) + trial(lang) + text.slice(to + end.length))
  }
}
