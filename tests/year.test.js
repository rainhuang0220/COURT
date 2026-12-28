import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { countRepos, publicHandle } from '../docs/github.js'
import { getCase, link, caption, decide, docket } from '../docs/law.js'

const example = (year=2026,fork=false) => ({
  name:'test-project', owner:{ login:'absent-from-output' }, fork, private:false,
  created_at:year+'-01-01T00:00:00Z',pushed_at:'2026-12-28T00:00:00Z'
})
test('a public lookup accepts just a handle, never a URL, email or path',()=>{
  assert.equal(publicHandle(' @example-dev '),'example-dev')
  for (const value of ['','@','@-name','foo/bar','name?token=42','person@example.com','https://github.com/owner','A'.repeat(40),'two words']) {
    assert.throws(()=>publicHandle(value))
  }
})

test('count only non-forks created during 2026 UTC and discard every identifier',()=>{
  assert.deepEqual(countRepos([]),{count:0,limited:false})
  assert.deepEqual(countRepos([example(2027),{...example(),created_at:'2026-12-31T23:59:59Z'},example(),example(2026,true),example(2025)]),{count:2,limited:false})
  const hundred=Array.from({length:100},()=>example())
  assert.deepEqual(countRepos(hundred),{count:100,limited:true})
  assert.deepEqual(countRepos([...hundred.slice(0,99),example(2025)]),{count:99,limited:false})
  assert.deepEqual(countRepos(hundred.map(()=>example(2027))),{count:0,limited:true})
  for (const unexpected of [[...hundred,example()],{},[null],[{...example(),private:true}],[{...example(),created_at:null}]]) {
    assert.throws(()=>countRepos(unexpected),/data/)
  }
})

test('only the annual web invitations permit requests for public GitHub data',()=>{
  for(const lang of ['en','zh']) for(const slug of ['',...docket,'five']){
    const path=slug?lang+'/'+slug:'index'
    const html=readFileSync(new URL('../docs/'+path+'.html',import.meta.url),'utf8')
    const csp=html.match(/Content-Security-Policy" content="([^"]+)"/)[1]
    assert.ok(csp.includes("default-src 'none'"))
    assert.equal(csp.includes('connect-src'),slug==='year')
    if(slug==='year') assert.ok(csp.includes('connect-src https://api.github.com/users/;'))
    assert.doesNotMatch(html,/href="[^"]*github\.js"/)
  }
})

test('only the count and its scope enter the story. Every invitation remains blank',()=>{
  for(const lang of ['zh','en']) {
    for(const count of [0,1,99,100,99999]) for(const limited of count===100?[true,false]:[false]){
      const evidence={count,limited,login:'absent-from-output'}
      const c=getCase('year',lang,evidence)
      assert.ok(c.confession.includes(String(count)))
      if(limited) assert.match(c.confession,/100/)
      if(count===1 && lang==='en') assert.match(c.confession,/1 public repo in/)
      assert.doesNotMatch(JSON.stringify(c),/absent-from-output/)
      assert.equal(getCase('voice',lang,evidence),getCase('voice',lang))
      for (let law=0; law<3; law++) for(let plea=0; plea<3; plea++){
        const d=decide('year',lang,law,plea)
        const quoted=caption('year',lang,d,evidence)
        const entry=quoted.split('\n').at(-1)
        assert.equal(entry,link('year',lang))
        assert.equal(new URL(entry).hash,'')
        assert.equal(new URL(entry).search,'')
        assert.ok(quoted.includes(c.confession)&&quoted.includes(c.reversal)&&quoted.includes(d.order))
        assert.ok(quoted.replace(entry,'').length*(lang==='zh'?2:1)+23<=280)
        assert.doesNotMatch(quoted,/absent-from-output/)
      }
    }
  }
  for(const count of [-1,100000,NaN,'<b>']) assert.throws(()=>getCase('year','en',{count}),RangeError)
})
