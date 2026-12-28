import { agentFile, example, home, prompt, readVerdict, verdictText } from './judge.js'
import { paintJudgment } from './judgment.js'
import { icon } from './icons.js'

const $ = id => document.getElementById(id)
const download=URL.createObjectURL(new Blob([agentFile],{type:'text/markdown;charset=utf-8'}))
const preferred = new URLSearchParams(location.search).get('lang') || navigator.language
const locale = /^zh/i.test(preferred) ? 'zh' : 'en'
let lang = locale, file, picture, generation = 0
const t = (en,cn) => lang==='zh' ? cn : en
const plain = (id,en,cn) => { $(id).textContent=t(en,cn) }
const linkToStart = () => '?lang='+lang

function showPrompt() {
  $('explain').open=true
  $('words').focus()
  $('words').select()
}
async function copy() {
  try {
    await navigator.clipboard.writeText(prompt[lang])
    $('prompt').innerHTML=icon('tick')+t('Copied','已复制')
    plain('feedback','Paste it into your AI chat. That’s it.','发给自己的 AI 就行了。')
  } catch {
    showPrompt()
    plain('feedback','Copy the selected prompt and paste it in your chat.','开庭词已选中。请复制后发给你的 AI。')
  }
}

function localize(received) {
  document.documentElement.lang=t('en','zh-CN')
  document.title=t('COURT · Your own AI is the judge','COURT · 2091 年，轮到你受审了。')
  document.body.classList.toggle('received',received)
  $('welcome').hidden=received
  $('receipt').hidden=!received
  document.querySelector('.sample-label').hidden=received
  document.querySelector('.brand').href=linkToStart()
  $('lang').hidden=received
  $('lang').href=t('?lang=zh','?lang=en')
  $('lang').lang=t('zh','en')
  plain('lang','中文','EN')
  document.querySelector('.github').innerHTML=icon('github')+'<span>GitHub</span>'
  plain('bench-label','AI rules the world','AI 统治了世界')
  $('headline').innerHTML=t('Your AI is<br><i>the judge.</i>','今天，轮到你<br><i>受审了。</i>')
  plain('lead','Send the link and instructions to your AI. It looks back at your past conversations and gives you a single judgment. Guilty or not guilty?',
    '把下面这段话发给你的 AI。它会翻翻你们以前的聊天，判你有罪还是无罪。')
  $('words').value=prompt[lang]
  $('words').setAttribute('aria-label',t('Message for my AI','发给 AI 的内容'))
  $('prompt').innerHTML=icon('clip')+t('Copy for my AI','复制链接和开庭词')
  $('prompt').hidden=false
  $('agent').href=download
  $('agent').download='agent.md'
  $('agent').innerHTML=icon('down')+t('Get agent.md','下载 agent.md')
  plain('explain-title','Read what you’re sending','先看看发给 AI 的内容')
  plain('source','Read agent.md on GitHub ↗','在 GitHub 上查看 agent.md ↗')
  document.querySelector('.sample-label').textContent=t('SAMPLE','示例')
  plain('court','AI HIGH COURT','AI 最高法庭')
  $('issued').innerHTML=t('Your <i>verdict.</i>','你的<i>判决书。</i>')
  plain('review','Check the wording before sharing. The QR starts a fresh trial.',
    '分享前记得检查隐私。二维码只打开首页。')
  $('save').innerHTML=icon('down')+t('Save judgment','保存判决书')
  $('send').innerHTML=icon('share')+t('Share','分享')
  $('again').href=linkToStart()
  $('again').innerHTML=t('Try this with my AI','让我的 AI 来审')+icon('next')
  plain('privacy',received?'Rendered on this device. Refreshing closes this verdict.':'Your AI can only read the history it has access to.',
    received?'本机生成。刷新页面后，这份判决会消失。':'AI 只能看到它有权读取的聊天。无需向 COURT 上传记录。')
  plain('recover','Have a poster link?','已有图片链接？')
  $('recover').hidden=false
  plain('recover-title','Open my poster','打开判决书')
  $('close').setAttribute('aria-label',t('Close','关闭'))
  plain('note','Paste only the poster link from your AI, including the part after #. The words in it are visible to anyone with the link.',
    '只粘贴 AI 给你的图片链接，保留 # 后面的文字。拿到这条链接的人都能读到判词。')
  plain('make','Open poster','查看判决书')
}
function recover(invalid=false) {
  $('url').value=''
  $('error').textContent=invalid?t('This link is incomplete. Ask your AI to rewrite the short link.','链接格式不完整。可以请 AI 按开庭词末尾的格式重写链接。'):''
  if(!$('manual').open) $('manual').showModal()
}
// Chrome sometimes defers the async PNG encoder for several seconds after
// closing a dialog. Use a synchronous snapshot only when that happens.
function encodePNG(canvas) {
  return new Promise((resolve,reject)=>{
    function snapshot() {
      try {
        const data=canvas.toDataURL('image/png').split(',')[1]
        const raw=atob(data)
        const bytes=new Uint8Array(raw.length)
        for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i)
        resolve(new Blob([bytes],{type:'image/png'}))
      } catch(e){ reject(e) }
    }
    if(!canvas.toBlob) return snapshot()
    const timer=setTimeout(snapshot,650)
    canvas.toBlob(blob=>{
      clearTimeout(timer)
      if(blob) resolve(blob)
      else snapshot()
    },'image/png')
  })
}
async function show(card) {
  const version=++generation
  const received=!!card
  lang=card?.lang||locale
  localize(received)
  $('send').hidden=true
  $('save').hidden=true
  $('save').removeAttribute('href')
  for(const id of ['shared','feedback']) $(id).textContent=''
  if(picture) URL.revokeObjectURL(picture)
  picture=file=null
  const img=$('judgment'), info=card||example[lang]
  img.hidden=true
  img.removeAttribute('src')
  $('art').hidden=false
  img.alt=verdictText(info)
  try {
    const canvas=await paintJudgment(document.createElement('canvas'),$('art'),info)
    if(version!==generation) return
    const blob=await encodePNG(canvas)
    if(version!==generation) return
    if(!blob) throw Error('Could not render image')
    picture=URL.createObjectURL(blob)
    img.src=picture
    img.hidden=false
    $('art').hidden=true
    if(received) {
      $('save').href=picture
      $('save').hidden=false
      if(typeof File!=='undefined'&&navigator.share&&navigator.canShare){
        file=new File([blob],'COURT.png',{type:'image/png'})
        try {$('send').hidden=!navigator.canShare({files:[file]})}catch{ /* Save works independently. */ }
      }
    }
  } catch {
    if(received && version===generation) $('shared').textContent=verdictText(info)
  }
}

async function start() {
  const hash=location.hash
  // Older invitations used a fragment for a fixed case. Resolve only known
  // case names and digits, never treat an arbitrary fragment as a path.
  if(location.protocol!=='file:' && /^#[a-z]+(?:\/(?:[0-2]{2}|r[0-2]))?$/.test(hash)) {
    const {route}=await import('./law.js')
    if(location.hash!==hash) return
    const filing=route(hash)
    const id=hash==='#mic'?'five':filing.id
    location.replace(locale+'/'+id+'.html'+(filing.law==null?'':hash))
    return
  }
  const card=readVerdict(hash)
  if(hash) history.replaceState(null,'',location.protocol==='file:' ? location.href.split('#')[0] : location.pathname+'?lang='+(card?.lang||locale))
  show(card)
  if(hash&&!card) recover(true)
}
$('make').onclick=()=>{
  const card=readVerdict($('url').value)
  if(!card) {
    plain('error','Check that the link includes a story and a ruling.','请确认 # 后面有案情和判词，两段之间用 / 隔开。')
    return
  }
  $('manual').close()
  show(card)
}
$('prompt').onclick=copy
$('recover').onclick=()=>recover()
$('close').onclick=()=>$('manual').close()
$('manual').onclose=()=>{$('url').value=''}
$('send').onclick=async()=>{
  if(!file) return
  try {
    const data={files:[file],url:home+linkToStart()}
    await navigator.share(navigator.canShare(data)?data:{files:[file]})
  } catch(e) {
    if(e.name!=='AbortError') plain('shared','Save the image first, then share it.','可以先保存海报，再从相册分享。')
  }
}
window.addEventListener('hashchange',start)
start()
