import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cases } from '../docs/cases.js'
import { caption, decide, getCase, link, number, route, positions, docket, readmeQuote, repo } from '../docs/law.js'
import { invitationPage } from '../scripts/invitations.js'
import { books, trial, playable } from '../scripts/readme.js'

test('published case IDs, numbers and the first shared verdict stay stable', () => {
  assert.deepEqual(cases.map(c => c.id), docket)
  assert.deepEqual(docket.slice(0, 6), ['retry','please','scope','credit','forget','voice'])
  assert.equal(number('retry'), '001')
  assert.deepEqual(route('#retry/r2'), {id:'retry',law:2})
  assert.deepEqual(route('#retry/02'), {id:'retry',law:0,plea:2})
  assert.equal(decide('retry','en',0,2).finding, 'Double standard')
  assert.equal(decide('retry','zh',0,2).verdict, '有罪')
})

test('unknown or malformed fragments fall back to an unplayed case', () => {
  for (const hash of ['#retry/99','#retry/-1','#voice/00extra','#test/01','#retry/1', '#__proto__', '#toString', '#%FF', '#<img>', '']) {
    assert.deepEqual(route(hash), {id:'retry'})
  }
  for (const input of [-1, 3, NaN, null, '1']) assert.throws(() => decide('retry', 'en', 0, input), RangeError)
})

test('the two choices can agree without producing identical judgments', () => {
  assert.deepEqual([0,1,2].map(rule => decide('scope','en',rule,rule).verdict), ['Guilty','Acquitted','Dismissed'])
  assert.equal(decide('scope','en',2,0).verdict, 'Pardoned')
  assert.equal(decide('scope','en',0,2).kind, 3)
})

test('the court cuts both parties off at exactly five words or characters', () => {
  for (const lang of ['zh','en']) {
    const c = getCase('limit',lang)
    for(const text of [c.exhibit,c.turn]) {
      const fragment = text.match(/[「“]([^」”]+)[」”]/)[1].replace(/…+$/, '')
      assert.equal(lang === 'zh' ? [...fragment].length : fragment.split(' ').length,5)
    }
  }
})

const expected = [[0,3,3],[4,1,3],[4,4,2]]
test('both archived Markdown hearings offer exactly nine real rulings in two clicks', ()=>{
  for (const [lang, file] of books) {
    const actual = readFileSync(new URL('../' + file, import.meta.url),'utf8').replaceAll('\r\n','\n')
    const game = trial(lang)
    assert.ok(actual.includes(game),'Run npm run readme to update the trial')
    assert.equal(game.match(/<summary>/g).length,12)
    const hrefs = new Set([...game.matchAll(/href="([^"]+)"/g)].map(m=>m[1]))
    assert.equal(hrefs.size,9)
    for (let x=0; x<3; x++) for (let y=0; y<3; y++) {
      const d = decide('please',lang,x,y)
      assert.ok(hrefs.has(link('please',lang,d)))
      assert.ok(game.includes(d.order))
    }
  }
})
test('all GitHub editions keep the same rulings and receive the correct fallback links', () => {
  for (const [lang, book] of books) {
    const read = name => readFileSync(new URL('../' + name,import.meta.url),'utf8').replaceAll('\r\n','\n')
    const readme = read(book)
    for(const id of [...docket,'five']) {
      const name='play/'+lang+'/'+id+'.md'
      const story=read(name)
      assert.equal(story,playable(lang,id))
      assert.ok(story.startsWith('<a name="play"></a>'))
      assert.ok(readme.includes(']('+lang+'/'+id+'.md#play)'))
      assert.ok(story.includes('/play/'+(lang==='en'?'zh':'en')+'/'+id+'.md#play)'))
      assert.ok(read('docs/'+lang+'/'+id+'.html').includes('href="https://github.com/rainhuang0220/COURT/blob/main/'+name+'#play"'))
      assert.doesNotMatch(story,/<(?:script|iframe|form|img)\b/i)
      if (id === 'five') {
        assert.equal(story.match(/<summary>/g).length,3)
        continue
      }
      assert.equal(story.match(/<summary>/g).length,12)
      for (let a=0;a<3;a++) for(let b=0;b<3;b++) {
        const ruling=decide(id,lang,a,b)
        assert.ok(story.includes(ruling.order))
        assert.ok(story.includes('href="'+link(id,lang,ruling)+'"'))
      }
    }
  }
})

test('each social preview shows its own case without a decision', () => {
  for (const lang of ['en', 'zh']) for (const id of docket) {
    const file = new URL('../docs/' + lang + '/' + id, import.meta.url)
    const html = readFileSync(new URL(file.href+'.html'), 'utf8').replaceAll('\r\n','\n')
    assert.equal(html, invitationPage(id,lang), 'Regenerate invitation pages with npm run cards')
    const entry = link(id,lang)
    assert.ok(html.includes('property="og:url" content="' + entry + '"'))
    assert.ok(html.includes('property="og:image" content="' + entry.replace('.html','.jpg') + '"'))
    assert.ok(html.includes(getCase(id,lang).headline.replaceAll('\n','')))
    const jpg = readFileSync(new URL(file.href+'.jpg'))
    assert.equal(jpg.readUInt16BE(0),0xffd8)
    assert.ok(jpg.length > 10000 && jpg.length < 800000)
    assert.ok(!getCase(id,lang).orders.some(order => html.includes(order)))
  }
})
for (const lang of ['en', 'zh']) {
  for (const item of cases) test(lang + ' · ' + item.id + ' · every branch, invitation and appeal', () => {
    const c = item[lang]
    for (const field of ['title','charge','exhibit','question','record','law','turn','final','confession','reversal']) assert.ok(c[field]?.length)
    assert.match(c.invitation,lang==='zh'?/？$/:/\?$/)
    assert.ok(c.invitation.length <= (lang==='zh'?15:34))
    for(const sentence of [c.confession,c.reversal]) assert.ok(sentence.length <= (lang==='zh' ? 21 : 44))
    for (const field of ['labels','rules','rights','pleas']) assert.equal(c[field].length,3)
    assert.equal(c.pleas.flat().length, 6)
    assert.equal(new Set(c.orders).size,9)
    const bare = new URL(link(item.id,lang))
    assert.equal(bare.hash,'')
    assert.equal(bare.search,'')
    assert.equal(bare.pathname,'/COURT/' + lang + '/' + item.id + '.html')
    for (const stage of [false, true]) assert.deepEqual(positions(item.id,stage).sort(),[0,1,2])
    for(let x=0;x<3;x++) for(let y=0;y<3;y++){
      const d=decide(item.id,lang,x,y)
      assert.equal(d.kind,expected[x][y])
      assert.equal(d.order,c.orders[3*x+y])
      assert.ok(d.order?.length && d.finding && d.verdict)
      const url = new URL(link(item.id,lang,d))
      assert.equal(url.origin + url.pathname,bare.href)
      assert.deepEqual(route(url.hash), {id:item.id,law:x,plea:y})
      assert.equal(d.machine,c.labels[x])
      assert.equal(d.human,c.labels[y])
      const quote = caption(item.id,lang,d)
      assert.ok(quote.includes(c.reversal))
      assert.doesNotMatch(quote,/””/)
      const md = readmeQuote(item.id,lang,d)
      assert.equal(md.split('\\\n').length,4)
      assert.ok(md.includes(c.invitation))
      assert.equal(quote.split('\n').at(-2),c.invitation+' ↓')
      assert.ok(md.includes(c.confession) && md.includes(c.reversal) && md.includes(d.order))
      const destinations = [...md.matchAll(/\]\(([^)]+)\)/g)].map(hit=>hit[1])
      assert.deepEqual(destinations,[repo,repo+'/blob/main/play/'+lang+'/'+item.id+'.md#play'])
      assert.doesNotMatch(md,/!\[|<|https?:\/\/(?!github\.com\/rainhuang0220\/COURT)/)
      assert.ok(quote.includes(c.confession) && quote.includes(d.order) && quote.includes(d.verdict))
      const target = quote.split('\n').at(-1)
      assert.equal(target,link(item.id,lang))
      assert.equal(new URL(target).hash,'')
      assert.equal(new URL(target).search,'')
      assert.ok(quote.replace(target,'').length * (lang === 'zh' ? 2 : 1) + 23 <= 280)
    }
    // All story text is local and embedded as plain text.
    assert.doesNotMatch(JSON.stringify(c),/[<>]/)
  })
}

test('the profile guide contains two exact, copyable examples',()=>{
  const guide=readFileSync('play/README.md','utf8')
  assert.ok(guide.includes(readmeQuote('voice','zh',{law:1,plea:1})))
  assert.ok(guide.includes(readmeQuote('year','en',{law:0,plea:2})))
})
