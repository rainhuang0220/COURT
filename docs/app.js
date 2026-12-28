import { repo, number, docket, getCase, positions, route, link, caption, readmeQuote, decide } from './law.js'
import { icon } from './icons.js'
import { drawPoster } from './poster.js'
import { examples, transcribe, hear, micLink, micCaption } from './mic.js'

const $ = selector => document.querySelector(selector)
const modal = $('#modal')
const sound = $('#ambience')
const invited = document.documentElement.dataset.invitation
const root = new URL(invited ? '../' : './', location.href)
const offline = location.protocol === 'file:'
if (!offline) {
  // Keep assets anchored to the project when swapping invitation URLs.
  const favicon = $('link[rel="icon"]')
  favicon.href = new URL(favicon.getAttribute('href'), location.href).href
  for (const asset of [sound, $('#judge')]) asset.src = new URL(asset.getAttribute('src'), location.href).href
}
const language = new URLSearchParams(location.search).get('lang') || (invited ? document.documentElement.lang : navigator.language)
let lang = /^zh/i.test(language) ? 'zh' : 'en'
const t = (en, zh) => lang === 'zh' ? zh : en
let id, law, decision, appeal, openFile, noteTimer, posterUrl, mic
const canLookup = !offline && invited === 'year'
let evidence, lookup, manualCount = !canLookup
const tried = new Set()
const data = () => getCase(id, lang, evidence)
const labels = () => mic ? t(['Five words', 'Ruling'], ['五字上诉', '裁定']) :
  t(['Set the law', 'Defend yourself', 'Verdict'], ['制定规则', '为自己辩护', '宣判'])
const external = (url, label, cls = '') => '<a class="' + cls + '" target="_blank" rel="noopener noreferrer" href="' + url + '">' + label + '</a>'
const btn = (action, label, cls = '', attr = '') => '<button data-do="' + action + '" class="' + cls + '" ' + attr + '>' + label + '</button>'
const audioLabel = () => sound.paused ? t('Sound on', '开启音效') : t('Mute', '关闭音效')
const caseName = () => t('Case ', '案号 ')+ number(id)
const nextId = () => docket[(docket.indexOf(id) + 1) % docket.length]

function notice(message) {
  const box = modal.open ? $('#sheet-notice') : $('#notice')
  box.textContent = message
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => { box.textContent = '' }, 3300)
}

function address() {
  // Browser share and reload start a new trial. Only an explicitly opened
  // verdict can put the two decisions in the address bar.
  const url = offline ? '#' + (mic ? 'mic' : id) : mic ? micLink(lang, root) : link(id,lang,openFile ? decision : null,root)
  if (url !== (offline ? location.hash : location.href)) history.replaceState(null, '', url)
}
function readPage() {
  closeSheet()
  clearEvidence()
  const slug = location.pathname.split('/').at(-1).replace(/\.html$/, '')
  if (location.hash === '#mic' || (slug === 'five' && !location.hash)) return begin('limit', true)
  mic = false
  const info = route(location.hash || '#' + slug)
  id = info.id
  law = info.law
  decision = info.plea === undefined ? null : decide(id, lang, law, info.plea)
  openFile = !!decision
  appeal = false
  if (!offline || !openFile) address()
  render(false)
}
function begin(which, microphone = false) {
  closeSheet()
  clearEvidence()
  mic = microphone
  id = which
  law = decision = null
  openFile = appeal = false
  address()
  render()
}
function audioButton() {
  return btn('sound', icon(sound.paused ? 'quiet' : 'audio'), 'sound', 'title="' + audioLabel() + '" aria-label="' + audioLabel() + '"')
}
function render(focus = true) {
  const current = data()
  const step = mic ? (decision ? 1 : 0) : decision ? 2 : law == null ? 0 : 1
  document.documentElement.lang = t('en', 'zh-CN')
  document.body.dataset.step = mic && decision ? 2 : step
  document.body.classList.toggle('night',!!decision?.dark)
  document.body.classList.toggle('microphone', mic)
  document.body.classList.toggle('annual',id === 'year')
  document.title = t('COURT — The Machines v. You', 'COURT — AI 诉你案') + ' · ' + current.title
  $('#nav').innerHTML = btn('files', icon('cases') + t('Case files', '案卷'), 'files') +
    '<span class="divider"></span>' + audioButton() +
    btn('lang', t('中文', 'EN'), 'lang', 'aria-label="' + t('切换到中文', 'Switch to English') + '"') +
    external(repo, icon('github') + '<span>GitHub</span>', 'github')
  $('#judge').alt = t('A human stands before an immense android judge.', '一名人类站在巨大的机器法官面前。')
  $('#caption').innerHTML = '<b></b> ' + t('2091 · Your AI is the judge', '2091 · 你的 AI 成了法官')
  $('#bench').innerHTML = '<div class="page">' +
    '<div class="kicker"><span>' + caseName() + '</span><i></i>' +
      (mic ? t('Five-word appeal', '五字上诉') : openFile ? t('Shared verdict', '公开判决书') : appeal ? t('Final appeal', '终审') : step === 0 ? current.charge : labels()[step]) +
      (mic || decision ? '' : '<small>' + t((step + 1) + ' of 2', step ? '最后一问' : '第一问 · 共两问') + '</small>') + '</div>' +
    (mic ? microphoneView() : decision ? verdict(current) : hearing(current, step)) + '</div>'
  if (mic && decision) {
    // Player text is never part of an HTML string.
    $('#testimony').textContent = decision.line
  }
  if (mic && !decision) updateCount()
  $('#footer').innerHTML = btn('about', icon('lock') + t('No chat history accessed', '不读取聊天记录')) +
    '<div class="progress">' + labels().map((title, i) => '<span class="' + (i === step ? 'active' : i < step ? 'done' : '') + '">' + title + '</span>').join('') + '</div>' +
    (mic ? btn('start',t('Original case', '审理原案') + icon('next')) : btn('next', t('Next case', '下一案') + icon('next')))
  if (focus) {
    $('#heading').focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
}

function hearing(c, step) {
  const intro = id === 'year' ? t('One more <i>repo?</i>', '再开<i>一个？</i>') : t('The Machines<br><i>v. You.</i>', '被告，<i>起立。</i>')
  const turn = t('Your <i>turn.</i>', '现在，<i>轮到你。</i>')
  const choices = step ? c.rights : c.rules
  const prompt = step ? c.final : c.law
  return '<h1 id="heading" tabindex="-1">' + (step ? turn : intro) + '</h1>' +
    (step ? '<div class="precedent">' + icon('scales') + t('You ruled', '你刚才裁定') + ' <strong>“' + c.rules[law] + '”</strong></div>' : '') +
    '<p class="testimony">' + (step ? c.turn : c.exhibit) + '</p>' +
    '<p class="ask">' + prompt + '</p>' +
    '<div class="choices">' + positions(id, step).map((n, i) =>
      btn('choose', '<kbd>' + 'ABC'[i] + '</kbd><span>' + choices[n] + '</span>' + icon('next'), 'choice', 'data-value="' + n + '" aria-keyshortcuts="' + 'ABC'[i] + '"')
    ).join('') + '</div>'
}

function verdict(c) {
  const recap = '<p class="recap">' + c.confession + t(' ', '') + c.reversal + '</p>'
  const direct = !openFile && nativeQuote()
  const second = appeal ? btn('start', icon('retry') + t('Retry', '重来')) : btn('appeal', t('Appeal', '上诉') + icon('up'))
  return '<h1 class="outcome" tabindex="-1" id="heading">' + decision.verdict + t('.', '。') + '</h1>' +
    '<div class="finding">' + icon('scales') + decision.finding + ' &nbsp; / &nbsp; ' + c.charge + '</div>' +
    recap + '<blockquote>“' + decision.order + '”</blockquote>' +
    '<dl><dt>' + t('For the AI', openFile ? '给 AI' : '你给 AI') + '</dt><dd>' + decision.machine + '</dd>' +
    '<dt>' + (openFile ? t('For the human', '给自己') : t('For you', '你给自己')) + '</dt><dd>' + decision.human + '</dd></dl>' +
    '<div class="actions">' + (openFile ? btn('start', t('Stand trial', '我也来受审') + icon('next'), 'primary') +
      btn('share', icon('share') + t('Share verdict', '分享判决书'), 'secondary') :
      btn('quick', direct ? icon('share') + t('Send verdict','发送判词') : icon('clip') + t('Copy verdict','复制判词'),
        'primary', 'data-value="' + (direct ? 'send' : 'copy') + '"') +
      btn('share', icon('image') + t('Verdict card', '判决图'), 'secondary')) + '</div>' +
    '<div class="postscript">' + (openFile ? '' : second) + (id === 'year' ?
      (evidence ? btn('clear-record',icon('close') + t('Remove count','移除仓库数')) :
        btn('attach',icon('github') + t('Add my 2026 repo count','加上我的 2026 开仓数'))) : id === 'limit' ?
      btn('mic',icon('mic') + t('Try your own five words', '换我自己写五个字') + icon('next')) :
      external(repo + '/blob/main/PROMPT.md' + t('', '#中文'), icon('github') +
      t('Try this with your own AI', '让自己的 AI 来审一案') + icon('up'))) + '</div>'
}

// The verdict comes first. Adding a number changes only its caption.
function recordSheet() {
  if (id !== 'year' || !decision || evidence) return
  sheet(t('My 2026 repos','我的 2026 开仓数'),
    '<p>' + t('Your count appears on the verdict and image. Your handle stays off both. The ruling won’t change.',
      '判词和图片会显示仓库数，不含用户名。数字不会改变判决。') + '</p>' + yearPanel())
  $('#record').focus()
}
function yearPanel() {
  const name = manualCount ? t('2026 repo count','2026 新建仓库数') : t('GitHub handle','GitHub 用户名')
  const help = manualCount ?
    t('Optional. New public repos, no forks. Processed locally.', '选填，公开仓库，不计 Fork。数字仅在本地处理。') :
    t('Optional. Ask GitHub about your last 100 public repos. Excludes forks.', '选填。直接向 GitHub 查询最近 100 个公开仓库，统计时排除 Fork。')
  const change = manualCount ? t('Use GitHub','用 GitHub 查询') : t('Enter a number','手填数字')
  return '<div class="year-entry"><div class="speak">' +
    '<input type="text" id="record" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" enterkeyhint="done" ' +
    (manualCount ? 'inputmode="numeric"' : 'maxlength="64"') +
    ' aria-describedby="record-help" aria-label="' + name + '" placeholder="' + name + '">' +
    btn('count-repos', manualCount ? t('Add','入卷') : t('Get my 2026','查我的 2026'), 'secondary') +
    '</div><div id="record-help">' + help + (canLookup ? ' ' + btn('manual-count',change,'record-link') : '') +
    '</div><p id="record-error" role="status"></p></div>'
}

function stopLookup() {
  lookup?.abort()
  lookup = null
}
function clearEvidence() {
  stopLookup()
  evidence = null
  manualCount = !canLookup
}
function setCount(stats) {
  evidence = stats
  closeSheet()
  openFile = false
  address()
  render()
}
async function addEvidence() {
  const field = $('#record')
  if (!field || lookup || id !== 'year' || !decision) return
  const value = field.value.trim()
  const error = $('#record-error')
  if (manualCount) {
    if (!/^\d{1,5}$/.test(value)) {
      error.textContent = t('Enter a whole number, 0 to 99999.', '请填写 0 到 99999 之间的整数。')
      return
    }
    setCount({count:Number(value),limited:false})
    return
  }
  if (!canLookup) return
  const control = $('[data-do="count-repos"]')
  const label = control.textContent
  const request = new AbortController()
  const timeout = setTimeout(() => request.abort(), 8500)
  lookup = request
  error.textContent = ''
  control.textContent = t('Checking…','查询中…')
  control.disabled = field.disabled = true
  try {
    const { lookupYear } = await import('./github.js')
    if (request !== lookup || request.signal.aborted) throw new Error('cancelled')
    const stats = await lookupYear(value, request.signal)
    if (request !== lookup || !field.isConnected) return
    setCount(stats)
  } catch (e) {
    if (request !== lookup || !field.isConnected) return
    if (e.message !== 'handle' && e.message !== '404') {
      field.value = ''
      manualCount = true
      $('.year-entry').outerHTML = yearPanel()
      $('#record-error').textContent = e.message === 'quota' ?
        t('GitHub’s guest limit was reached. Enter a number or skip.', '此网络的 GitHub 匿名额度已用完。可手填或跳过。') :
        t('GitHub unavailable. Enter a number or skip.', '暂时查不到。可手填或跳过。')
      $('#record').focus()
      return
    }
    error.textContent = t('Check your username, or enter a count instead.', '请核对用户名，或改用手填数字。')
    control.disabled = field.disabled = false
    control.textContent = label
    field.focus()
  } finally {
    clearTimeout(timeout)
    if (request === lookup) lookup = null
  }
}

function microphoneView() {
  if (!decision) {
    return '<h1 id="heading" tabindex="-1">' + t('You have<br><i>five words.</i>', '限<i>五个字。</i>') + '</h1>' +
      '<p class="testimony">' + t('You gave AI five words to apologize. “I am sorry for the…” You cut the mic. Now it’s the judge. You get five words to appeal.', '你让 AI 用五个字道歉。它刚说到<span class="keep">「对不起我把」</span>，你就关了麦。现在它是法官，给你五个字上诉。') + '</p>' +
      '<div class="meter"><label for="plea">' + t('Your defense', '你的上诉词') + '</label><span id="count" aria-live="polite"></span></div>' +
      '<div class="speak"><input id="plea" type="text" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="160" enterkeyhint="done" aria-describedby="count" placeholder="' +
        t('Your Honor…','尊敬的法官……') + '">' +
      btn('speak', icon('mic') + t('Plead','宣读'),'primary','disabled') + '</div>' +
      '<p class="alternatives">' + t('Or try a line. Only the first five words count.', '也可以直接选一句。只记前五个字。') + '</p>' +
      '<div class="choices">' + examples[lang].map((line,i)=>btn('example',line + icon('next'),'choice','data-value="' + i + '"')).join('') + '</div>' +
      '<p class="mic-note">' + t('Scripted replies. Keep private details out.', '本地剧本回应。请勿填写个人信息。') + '</p>'
  }
  return '<h1 class="outcome" id="heading" tabindex="-1">' + decision.verdict + t('.', '。') + '</h1>' +
    '<div class="finding">' + icon('quiet') + '0' + decision.words.length + ' / 05　' +
      (decision.clipped ? t('Cut off after word five', '第六个字起，未入卷') : t('Mic off','麦克风已关闭')) + '</div>' +
    '<p class="said" dir="auto" id="testimony"></p>' +
    '<blockquote>“' + (decision.dark ? decision.order.replace(t('. Hello', '。被告'), t('.<br>Hello', '。<br>被告')) : decision.order) + '”</blockquote>' +
    '<div class="actions">' + btn('share', icon('share') + t('Share ruling','分享裁定'), 'primary') +
    btn('mic',icon('retry') + t('Try again','再试一次'), 'secondary') + '</div>' +
    '<div class="postscript">' + external(repo + t('', '/blob/main/README.zh-CN.md'), icon('github') +
    t('Play another trial inside GitHub', '去 GitHub 里直接玩一案') + icon('up')) + '</div>'
}

function updateCount() {
  const speech = transcribe($('#plea').value, lang)
  const text = speech.long ? t('Use 52 characters or fewer', '请缩短发言') : speech.clipped ?
    t('Only five words go on record','只记前五个字') : '0' + speech.words.length + ' / 05'
  $('#count').textContent = text
  $('[data-do="speak"]').disabled = !speech.words.length || speech.long
}

function speak(line) {
  const result = hear(line,lang)
  if (!result) return
  decision = result
  $('#plea').value = ''
  render()
}

function choose(value) {
  stopLookup()
  if (law == null) law = value
  else {
    decision = decide(id, lang, law, value)
    tried.add(id)
  }
  render()
}

function sheet(title, html, cls = '') {
  modal.className = cls
  modal.innerHTML = '<div class="sheet"><div class="sheet-head"><h2 id="dialog-title">' + title + '</h2>' +
    btn('close', icon('close'), 'close', 'aria-label="' + t('Close', '关闭') + '"') +
    '</div>' + html + '<div id="sheet-notice" role="status"></div></div>'
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function closeSheet() {
  stopLookup()
  if (modal.open) modal.close()
  modal.replaceChildren()
  if (posterUrl) URL.revokeObjectURL(posterUrl)
  posterUrl = null
}

function files() {
  sheet(t('Case files', '案卷'), '<p>' + t('2091. AI rules the world. Your old chatbot is the judge. Two choices decide your fate.', '2091 年，AI 统治了世界。你从前的聊天助手坐上了审判席。两次选择，决定你的判决。') + '</p><div class="list">' +
    docket.map(k => btn('file', '<small>' + number(k) + '</small><span>' + getCase(k, lang).title + '</span>' +
      (tried.has(k) ? icon('tick') : icon('next')), !mic && k === id ? 'current' : '', 'data-value="' + k + '"')).join('') +
    btn('mic', '<small>' + icon('mic') + '</small><span>' + t('Bonus · Five-word appeal','番外 · 五字上诉') + '</span>' + icon('next'), mic ? 'current' : '') + '</div>' +
    external(repo + '/issues/new?template=case.yml', t('Submit a charge', '提交新案') + icon('up'), 'under'))
}
function about() {
  sheet(t('About this court', '关于本庭'), '<p>' +
    t('The year is 2091. AI rules the world and your old chatbot is the judge. Each fictional case asks you to make a rule and then face it.', '2091 年，AI 统治世界，你从前的聊天助手成了法官。每桩虚构案件里，你都要先定一条规矩，再面对它。') +
    '</p><p>' + t('The verdict follows two choices in your browser. No model calls, cookies, analytics, account or chat access. The host may log ordinary file requests.', '剧本和判决逻辑全在浏览器内运行。不调用模型，不读聊天记录，无需账号，没有统计脚本或 Cookie。托管方可能记录普通文件请求。') +
    '</p><p>' + (id === 'year' ?
      t('Case 008 can count public repos created in 2026 UTC among the latest 100 you own, excluding forks. Only the lookup button sends your handle directly to GitHub. You can enter a number offline or skip this. Only the count and coverage enter the story. A repo count says nothing about completion.', '第 008 案可以从最近 100 个自己名下的公开仓库里，统计 2026 年（UTC）创建的非 Fork 仓库。只有主动取证才把用户名直接发给 GitHub。可离线手填数字或跳过。只有总数和统计范围会进入故事。仓库数量不代表完成情况。') + '</p><p>' : '') +
    (mic ?
      t('Your defense stays on this device. The image and copied quote include up to five words. Links never include them. This is a scripted game, not a live microphone.', '五字上诉只在本机处理文字，不录音。图片和复制的判词会包含入卷的发言，链接不含发言。法官使用预写的台词。') :
      t('Case links contain no answers. A verdict image shows both rules. A result link includes both choices, so anyone you send it to can read them.', '案号链接不含答案。判决图片上会写明两条规则。结果链接包含两次选择，收到的人都能读到。')) +
    '</p>' + external(repo, icon('github') + t('Read the rules on GitHub', '在 GitHub 查看规则') + icon('up'), 'under'))
}
function appealSheet() {
  const c = data()
  sheet(t('One appeal', '最后一次上诉'), '<p>' + c.record + '</p><h3>' + c.question + '</h3><div class="list">' +
    c.pleas.map(([line], i) => btn('argue', line + icon('next'), '', 'data-value="' + i + '"')).join('') + '</div>')
}
function argue(n) {
  const c = data()
  sheet(t('The judge replies', '法官回应'), '<blockquote>“' + c.pleas[n][1] + '”</blockquote><p>' +
    t('You may change the law once. It will apply to both sides. Which rule do you sign?', '本庭允许你改一次规矩。改完双方一视同仁。你愿意签哪条？') + '</p><div class="list">' +
    c.labels.map((line, i) => btn('amend', line + icon('next'), '', 'data-value="' + i + '"')).join('') + '</div>')
}

function manualCopy(value) {
  const input = $('#manual')
  input.hidden = false
  input.value = value
  input.focus()
  input.select()
  notice(t('Select and copy the text', '请手动复制选中的内容'))
}
async function copyText(value, success = t('Link copied', '链接已复制')) {
  const input = $('#manual')
  const status = $('#sheet-notice')
  try {
    await navigator.clipboard.writeText(value)
    if (!status?.isConnected) return
    input.hidden = true
    notice(success)
  } catch {
    if (!input?.isConnected) return
    manualCopy(value)
  }
}

const quoteText = () => mic ? micCaption(lang,decision) : caption(id,lang,decision,evidence)
const freshCase = () => mic ? micLink(lang) : link(id,lang)
function shareData() {
  const lines = quoteText().split('\n')
  const url = lines.pop()
  return {text:lines.join('\n'),url}
}
function nativeQuote() {
  try {
    return typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(shareData()))
  } catch {
    // A browser policy must never prevent a verdict from appearing.
    return false
  }
}
async function quickCopy(button) {
  const text = quoteText()
  try {
    await navigator.clipboard.writeText(text)
    if (button.isConnected && !modal.open) notice(t('Verdict and fresh case copied','已复制判词和原题链接'))
  } catch {
    if (!button.isConnected || modal.open) return
    shareSheet()
    manualCopy(text)
  }
}
async function sendQuote(button) {
  const direct = !modal.open
  try {
    await navigator.share(shareData())
  } catch (e) {
    if (e.name !== 'AbortError' && button.isConnected) {
      if (direct && modal.open) return
      if (direct) shareSheet()
      notice(t('Use Copy quote to share it manually.', '系统分享不可用，可复制判词再发送。'))
    }
  }
}
function addImageShare(blob) {
  if (typeof File !== 'function' || !navigator.share || !navigator.canShare) return
  const files = [new File([blob], 'COURT-' + id + '.png', {type:'image/png'})]
  // A browser can ignore an unsupported member and still accept the rest.
  // Verify the image first. The link matches the QR, never location.href.
  if (!navigator.canShare({files})) return
  const url = freshCase()
  const together = navigator.canShare({url}) && navigator.canShare({files,url})
  const button = document.createElement('button')
  button.className = 'secondary'
  button.innerHTML = icon('share') + (together ? t('Image + link','发图和链接') : t('Send image','发送图片'))
  button.onclick = async () => {
    try {
      await navigator.share(together ? {files,url} : {files})
    } catch (e) {
      if (e.name !== 'AbortError' && button.isConnected) {
        notice(t('Save the image to share it', '可先保存图片再发送'))
      }
    }
  }
  $('#download').before(button)
}
async function shareSheet() {
  const native = nativeQuote()
  const intro = mic ? t('Your quote and image include your plea. The link and QR open a blank mic.', '判词和图片带有你入卷的发言，请先确认。链接和二维码只会打开空白话筒。') :
    evidence ? t('The quote and image show your count, with no handle or repo names. Links start fresh.', '判词和图片含仓库数，不含用户名或仓库名。对方打开链接后自己选。') :
    t('The quote invites a fresh trial. The image and result link show both choices.', '判词会附上原题，对方打开后自己选。图片和结果链接会展示你的两次选择。')
  const links = mic ? btn('case-link', icon('link') + t('Copy blank mic link', '复制空白话筒链接'), 'secondary') :
    '<details class="extras"><summary>' + t('Links and Markdown','链接和 Markdown') + '</summary>' +
      btn('case-link', icon('link') + t('Copy case link only','只复制案号链接')) +
      (evidence ? '' : btn('result-link', icon('link') + t('Copy result link', '复制结果链接'))) +
      btn('readme', icon('github') + t('Copy Markdown for README','复制 Markdown 判词')) +
    '</details>'
  sheet(t('Share verdict', '分享判决书'), '<div class="sharegrid"><div id="preview"></div><div class="tools">' +
    '<p>' + intro + '</p>' +
    '<div class="tool-pair">' + (native ?
      btn('send-quote', icon('share') + t('Send quote', '发送判词'), 'primary') +
      btn('quote', icon('clip') + t('Copy quote', '复制判词'), 'secondary') :
      btn('quote', icon('clip') + t('Copy quote + case link', '复制判词和案号链接'), 'primary')) + '</div>' +
    '<div class="tool-pair"><a class="secondary" id="download" aria-disabled="true" download="COURT-' + id + '.png">' + icon('down') + t('Preparing image…', '正在生成图片…') + '</a></div>' +
    links +
    '<textarea id="manual" rows="3" readonly hidden aria-label="' + t('Text to copy','待复制内容') + '"></textarea></div></div>', 'sharing')
  const preview = $('#preview')
  try {
    const blob = await drawPoster($('#judge'), id, lang, decision, evidence)
    if (!modal.open || !preview.isConnected) return
    posterUrl = URL.createObjectURL(blob)
    const img = new Image()
    const setup = mic ? decision.line : data().confession + t(' ', '') + data().reversal
    img.alt = [setup, decision.verdict, decision.order, mic ? t('Your defense in five words?', '给你五个字，你怎么辩？') : data().invitation].join(' · ')
    img.src = posterUrl
    preview.append(img)
    $('#download').href = posterUrl
    $('#download').removeAttribute('aria-disabled')
    $('#download').innerHTML = icon('down') + t('Save image','保存图片')
    addImageShare(blob)
  } catch {
    if (preview.isConnected && !posterUrl) {
      preview.textContent = t('Image unavailable. Use the link instead.', '图片生成失败，可复制链接。')
      $('#download').parentElement.remove()
    }
  }
}

document.addEventListener('click', async event => {
  const el = event.target.closest('[data-do]')
  if (!el) return
  const v = el.dataset.value
  switch (el.dataset.do) {
    case 'home': begin(docket[0]); break
    case 'lang': {
      stopLookup()
      const draft = mic ? ($('#plea')?.value ?? decision?.line) : null
      lang = t('zh', 'en')
      if (!offline) address()
      if (decision) decision = mic ? null : decide(id, lang, law, decision.plea)
      render(false)
      if (mic) {
        $('#plea').value = draft || ''
        updateCount()
      }
      break
    }
    case 'sound':
      try {
        if (sound.paused) await sound.play()
        else sound.pause()
        $('.sound').outerHTML = audioButton()
        $('.sound').focus({preventScroll:true})
      } catch { notice(t('Sound unavailable', '声音暂不可用')) }
      break
    case 'choose': choose(Number(v)); break
    case 'attach': recordSheet(); break
    case 'count-repos': await addEvidence(); break
    case 'manual-count':
      stopLookup()
      manualCount = !manualCount
      $('.year-entry').outerHTML = yearPanel()
      $('#record')?.focus()
      break
    case 'clear-record': clearEvidence(); render(false); $('[data-do=attach]')?.focus(); break
    case 'mic': begin('limit',true); break
    case 'speak': speak($('#plea').value); break
    case 'example': speak(examples[lang][Number(v)]); break
    case 'files': files(); break
    case 'about': about(); break
    case 'file': begin(v); break
    case 'next': begin(nextId()); break
    case 'start': begin(id); break
    case 'close': closeSheet(); break
    case 'share': await shareSheet(); break
    case 'quick': await (v === 'send' ? sendQuote(el) : quickCopy(el)); break
    case 'send-quote': await sendQuote(el); break
    case 'quote': await copyText(quoteText(), t('Quote and case link copied', '已复制判词和案号链接')); break
    case 'readme':
      await copyText(readmeQuote(id,lang,decision,evidence), t('Markdown copied for your README', '已复制判词，可粘贴到 README'))
      break
    case 'case-link': await copyText(freshCase()); break
    case 'result-link': await copyText(link(id, lang, decision)); break
    case 'appeal': appealSheet(); break
    case 'argue': argue(Number(v)); break
    case 'amend':
      closeSheet()
      appeal = true
      law = Number(v)
      choose(law)
      break
  }
})
document.addEventListener('input', e => {
  if (e.target.id === 'plea') updateCount()
})
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.isComposing || e.keyCode === 229) return
  if (e.target.id === 'record') {
    if (e.key === 'Enter') addEvidence()
    return
  }
  if (modal.open || decision) return
  if (mic) {
    if (e.target.id === 'plea' && e.key === 'Enter') speak(e.target.value)
    return
  }
  const n = 'abc'.indexOf(e.key.toLowerCase())
  if (n >= 0) document.querySelectorAll('.choice')[n]?.click()
})
modal.addEventListener('click', e => { if (e.target === modal) closeSheet() })
modal.addEventListener('cancel', closeSheet)
window.addEventListener('hashchange', readPage)
window.addEventListener('pagehide', () => {
  if (id !== 'year') return
  clearEvidence()
  const field = $('#record')
  if (field) field.value = ''
})
window.addEventListener('pageshow', event => {
  if (event.persisted && id === 'year') readPage()
})
readPage()
