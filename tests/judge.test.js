import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {agentFile, example, home, posterURL, prompt, readVerdict, verdictName} from '../docs/judge.js'
import {prompts,skill} from '../scripts/agent.js'

test('the prompt, single attachment and installable skill stay in sync',()=>{
  for(const [path,expected] of [['agent.md',agentFile],['PROMPT.md',prompts],['skills/court/SKILL.md',skill]]){
    const text=readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r\n','\n')
    assert.equal(text,expected,'Regenerate with node scripts/agent.js')
    if(path==='PROMPT.md')for(const p of Object.values(prompt))assert.ok(text.includes(p))
    else {
      assert.match(text,/过往聊天/)
      assert.match(text,/past chats/)
      assert.doesNotMatch(text,/等我辩解|wait for my defense|multiple choice/i)
    }
  }
})
test('an AI can write a link in plain Chinese or English without a URL encoder',()=>{
  for(const lang of ['zh','en']) for (const result of ['G','N']){
    const card={...example[lang],result}
    const raw=decodeURIComponent(posterURL(card))
    const url=new URL(raw)
    assert.equal(url.origin+url.pathname,home)
    assert.equal(url.search,'')
    for(const s of [raw, url.hash, url.href, '[Open poster]('+raw+')']){
      assert.deepEqual(readVerdict(s),card)
    }
    assert.ok(verdictName(card))
  }
})
test('mistyped or sensitive links fail closed instead of inventing a personal ruling',()=>{
  for(const value of [undefined,'','#retry/02','#zh/G/往事/最后一句','#en/G/memory/last_line','#zh/N/故事/百分号%/','#en/Z/charge/exhibit/no/no','#zh/G/罪名/证据/辩解/判词',
    '#en/G/charge/exhibit/defense/punchline','#zh/G/只有罪名','#zh/G/n/a/b/','x'.repeat(6600),
    '#en/G/test/evidence/ok/'+('x'.repeat(200)),'#zh/R/一/二/三/四/五',
    '#en/N/name/abc@host.com/ok/test','#zh/G/a/b/c/%E0','#zh/N/1/2/3/%0Atext',
    '#en/R/one/%3Cimg%3E/three/yes','#en/R/a/b/c/%E2%80%AEline']) assert.equal(readVerdict(value),null)
})
