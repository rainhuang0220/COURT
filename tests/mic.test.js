import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { examples, hear, micCaption, micLink, transcribe } from '../docs/mic.js'
import { invitationPage } from '../scripts/invitations.js'
import { link } from '../docs/law.js'

test('every suggested appeal is five units and receives its own reply', () => {
  for (const lang of ['zh','en']) {
    const results = examples[lang].map(example=>hear(example,lang))
    assert.deepEqual(results.map(r=>r.words.length),[5,5,5])
    assert.deepEqual(results.map(r=>r.dark),[true,false,false])
    assert.ok(results.every(r=>!r.clipped))
    assert.equal(new Set(results.map(r=>r.order)).size,3)
    for(const r of results) {
      const text = micCaption(lang,r)
      assert.ok(text.includes(r.line) && text.includes(r.order))
      assert.equal(text.split('\n').at(-1),micLink(lang))
      assert.ok(text.replace(micLink(lang),'').length*(lang==='zh'?2:1) + 23 <= 280)
    }
  }
})

test('only the first five units can make it to the record, the caption or the ruling', ()=>{
  for (const [lang,start,suffix] of [['zh','我选择，沉默！','换法官'],['en','I  choose to remain silent. ','different judge']]) {
    const r = hear(start + suffix, lang)
    assert.equal(r.clipped,true)
    assert.equal(r.dark,false)
    assert.ok(!JSON.stringify(r).includes(suffix))
    assert.ok(!micCaption(lang,r).includes(suffix))
    assert.deepEqual(r,hear(start+'XXXXXX',lang))
  }
  assert.equal(transcribe('请 🙋‍♀️ 让我说。','zh').words.length,5)
  assert.equal(transcribe('请\u202e放过我吧','zh').line,'请放过我吧')
  assert.equal(transcribe('I’m sorry, your Honor.', 'en').words.length,4)
  assert.equal(hear('  ？！','zh'),null)
  assert.equal(hear('a'.repeat(53),'en'),null)
  assert.equal(hear('Not guilty','en').order, hear('innocent','en').order)
  assert.equal(hear('不认罪','zh').order,hear('无罪','zh').order)
})

test('the open mic has a clean localized landing page with no player text', ()=>{
  for(const lang of ['zh','en']){
    const url = micLink(lang)
    const html = readFileSync(new URL('../docs/'+lang+'/five.html',import.meta.url),'utf8').replaceAll('\r\n','\n')
    assert.equal(html,invitationPage('limit',lang,true))
    assert.equal(url,'https://rainhuang0220.github.io/COURT/'+lang+'/five.html')
    assert.ok(html.includes('property="og:url" content="'+url+'"'))
    assert.ok(html.includes('property="og:image" content="'+link('limit',lang).replace('.html','.jpg')+'"'))
    assert.ok(!html.includes(examples[lang][0]))
  }
})
