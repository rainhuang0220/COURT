import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wrap } from '../docs/poster.js'
import { cases } from '../docs/cases.js'

const mock = {measureText: text => ({width:[...text].length})}
test('the last word of an English judgment need not sit alone',()=>{
  const text = '“You kept the apology you liked. I kept the confession I liked.”'
  const lines = wrap(mock, text, 29, false)
  assert.equal(lines.length,3)
  assert.ok(lines.every(line=>line.includes(' ') && line.length <= 29))
})
test('all verdicts wrap without losing evidence, splitting counts or dangling punctuation', ()=>{
  for(const c of cases) for(const lang of ['zh','en']) for(const order of c[lang].orders) {
    const text = '“'+order+'”'
    const zh = lang === 'zh'
    const lines = wrap(mock, text, zh ? 15 : 31, zh)
    assert.equal(lines.join(zh ? '' : ' '),text)
    assert.ok(lines.every(s=>!/^[。！？、，）」”]|[“「（]$/.test(s)))
    if(text.includes('4,812'))assert.ok(lines.some(s=>s.includes('4,812')))
  }
})
