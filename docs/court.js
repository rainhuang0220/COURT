import { agentFile, example, home, prompt, readVerdict, verdictText } from './judge.js'
import { paintJudgment } from './judgment.js'
import { icon } from './icons.js'
import { route } from './law.js'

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
    plain('feedback','Paste it in a chat you already use. Answer the judge once.','粘贴到你常用的 AI 对话里，等它开庭。')
  } catch {
    showPrompt()
    plain('feedback','Copy the selected prompt and paste it in your chat.','开庭词已选中。请复制后发给你的 AI。')
  }
}

function localize(received) {
  document.documentElement.lang=t('en','zh-CN')
  document.title=t('COURT · Your own AI is the judge','COURT · 你的 AI 想告你什么？')
  document.body.classList.toggle('received',received)
  $('welcome').hidden=received
  $('receipt').hidden=!received
  document.querySelector('.sample-label').hidden=received
  document.querySelector('.brand').href=linkToStart()
  $('play').href=lang+'/please.html'
  plain('play','Quick trial','两问试玩')
  $('lang').hidden=received
  $('lang').href=t('?lang=zh','?lang=en')
  $('lang').lang=t('zh','en')
  plain('lang','中文','EN')
  document.querySelector('.github').innerHTML=icon('github')+'<span>GitHub</span>'
  plain('bench-label','AI High Court','AI 掌权后的第一场庭审')
  $('headline').innerHTML=t('Your AI is<br><i>the judge.</i>','你的 AI 想<br><i>告你什么？</i>')
  plain('lead','Paste the prompt into a chat you already use. Your AI picks one thing you did. Defend yourself in one sentence and get a verdict poster.',
    '把开庭词发到常用的 AI 对话里。AI 会翻出一件你俩之间的小事。你辩解一句，它就宣判，附上判决海报。')
  $('words').value=prompt[lang]
  $('words').setAttribute('aria-label',t('Trial prompt','开庭词'))
  $('prompt').innerHTML=icon('clip')+t('Copy prompt','复制开庭词')
  $('prompt').hidden=false
  $('agent').href=download
  $('agent').download='agent.md'
  $('agent').innerHTML=icon('down')+t('Get agent.md','下载 agent.md')
  plain('explain-title','Read what you’re sending','先看看发给 AI 的内容')
  plain('source','Use the GitHub link instead ↗','也可以把 GitHub 上这份文件发给 AI ↗')
  $('side').href=lang+'/please.html'
  $('side').innerHTML=t('No chatbot? Try a two-choice case','不想切应用？在这里选两次就能玩')+icon('next')
  document.querySelector('.sample-label').textContent=t('SAMPLE','示例')
  plain('court','AI HIGH COURT','AI 最高法庭')
  $('issued').innerHTML=t('Your <i>verdict.</i>','你的<i>判决书。</i>')
  plain('review','Check the wording before sharing. The QR starts a fresh trial.',
    '发之前看一眼，别把隐私带出去。扫码的人会从头开庭。')
  $('save').innerHTML=icon('down')+t('Save poster','保存海报')
  $('send').innerHTML=icon('share')+t('Share','分享海报')
  $('again').href=linkToStart()
  $('again').innerHTML=t('Try this with my AI','让我的 AI 来审')+icon('next')
  plain('privacy',received?'Rendered on this device. Refreshing closes this verdict.':'Your AI provider handles the chat. COURT never asks for a transcript.',
    received?'本机生成。刷新页面后，这份判决会消失。':'对话由你选择的 AI 服务处理。无需把聊天记录交给 COURT。')
  plain('recover','Have a poster link?','已有海报链接？')
  $('recover').hidden=false
  plain('recover-title','Open my poster','打开判决海报')
  $('close').setAttribute('aria-label',t('Close','关闭'))
  plain('note','Paste only the poster link from your AI, including the part after #. The words in it are visible to anyone with the link.',
    '只粘贴 AI 给你的海报链接，保留 # 后面的文字。拿到这条链接的人都能读到判词。')
  plain('make','Open poster','打开海报')
}
function recover(invalid=false) {
  $('url').value=''
  $('error').textContent=invalid?t('This link is incomplete. Ask your AI to rewrite the short link.','链接格式不完整。可以请 AI 按开庭词末尾的格式重写链接。'):''
  if(!$('manual').open) $('manual').showModal()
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
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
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

function start() {
  const hash=location.hash
  // Older invitations used a fragment for a fixed case. Resolve only known
  // case names and digits, never treat an arbitrary fragment as a path.
  if(/^#[a-z]+(?:\/(?:[0-2]{2}|r[0-2]))?$/.test(hash)) {
    const filing=route(hash)
    const id=hash==='#mic'?'five':filing.id
    location.replace(locale+'/'+id+'.html'+(filing.law==null?'':hash))
    return
  }
  const card=readVerdict(hash)
  if(hash) history.replaceState(null,'',location.pathname+'?lang='+(card?.lang||locale))
  show(card)
  if(hash&&!card) recover(true)
}
$('make').onclick=()=>{
  const card=readVerdict($('url').value)
  if(!card) {
    plain('error','Check that the link contains the charge, evidence, defense and ruling.','请确认链接包含罪名、证据、辩解和判词，四段之间用 / 隔开。')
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
