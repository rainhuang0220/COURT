import { repo, number, docket, getCase, positions, route, link, caption, decide } from './law.js'
import { icon } from './icons.js'
import { drawPoster } from './poster.js'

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
let id, law, decision, appeal, openFile, noteTimer, posterUrl
const tried = new Set()
const data = () => getCase(id, lang)
const labels = () => t(['Set the law', 'Defend yourself', 'Verdict'], ['制定规则', '为自己辩护', '宣判'])
const external = (url, label, cls = '') => '<a class="' + cls + '" target="_blank" rel="noopener noreferrer" href="' + url + '">' + label + '</a>'
const btn = (action, label, cls = '', attr = '') => '<button data-do="' + action + '" class="' + cls + '" ' + attr + '>' + label + '</button>'
const audioLabel = () => sound.paused ? t('Sound on', '开启音效') : t('Mute', '关闭音效')
const caseName = () => t('Case No. ', '案号 ')+ number(id)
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
  const url = offline ? '#' + id : link(id,lang,openFile ? decision : null,root)
  if (url !== (offline ? location.hash : location.href)) history.replaceState(null, '', url)
}
function readPage() {
  closeSheet()
  const slug = location.pathname.split('/').at(-1).replace(/\.html$/, '')
  const info = route(location.hash || '#' + slug)
  id = info.id
  law = info.law
  decision = info.plea === undefined ? null : decide(id, lang, law, info.plea)
  openFile = !!decision
  appeal = false
  if (!offline || !openFile) address()
  render(false)
}
function begin(which) {
  closeSheet()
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
  const step = decision ? 2 : law == null ? 0 : 1
  document.documentElement.lang = t('en', 'zh-CN')
  document.body.dataset.step = step
  document.title = t('COURT — The Machines v. You', 'COURT — AI 诉你案') + ' · ' + current.title
  $('#nav').innerHTML = btn('files', icon('cases') + t('Case files', '案卷'), 'files') +
    '<span class="divider"></span>' + audioButton() +
    btn('lang', t('中文', 'EN'), 'lang', 'aria-label="' + t('切换到中文', 'Switch to English') + '"') +
    external(repo, icon('github') + '<span>GitHub</span>', 'github')
  $('#judge').alt = t('A human stands before an immense android judge.', '一名人类站在巨大的机器法官面前。')
  $('#caption').innerHTML = '<b></b> ' + t('2091 · <span>Your AI is now the judge</span><em>AI High Court</em>', '2091 · <span>你的 AI 成了法官</span><em>AI 最高法庭</em>')
  $('#bench').innerHTML = '<div class="page">' +
    '<div class="kicker"><span>' + caseName() + '</span><i></i>' +
      (openFile ? t('Shared verdict', '公开判决书') : appeal ? t('Final appeal', '终审') : step === 0 ? current.charge : labels()[step]) + '</div>' +
    (decision ? verdict(current) : hearing(current, step)) + '</div>'
  $('#footer').innerHTML = btn('about', icon('lock') + t('No chat history accessed', '不读取聊天记录')) +
    '<div class="progress">' + labels().map((title, i) => '<span class="' + (i === step ? 'active' : i < step ? 'done' : '') + '">' + title + '</span>').join('') + '</div>' +
    btn('next', t('Next case', '下一案') + icon('next'))
  if (focus) {
    $('#heading').focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
}

function hearing(c, step) {
  const intro = t('The Machines<br><i>v. You.</i>', '被告，<i>起立。</i>')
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
  return '<h1 class="outcome" tabindex="-1" id="heading">' + decision.verdict + t('.', '。') + '</h1>' +
    '<div class="finding">' + icon('scales') + decision.finding + ' &nbsp; / &nbsp; ' + c.charge + '</div>' +
    '<blockquote>“' + decision.order + '”</blockquote>' +
    '<dl><dt>' + t('For the AI', '你给 AI') + '</dt><dd>' + decision.machine + '</dd><dt>' + t('For you', '你给自己') + '</dt><dd>' + decision.human + '</dd></dl>' +
    '<div class="actions">' + (openFile ? btn('start', t('Stand trial', '我也来受审') + icon('next'), 'primary') +
      btn('share', icon('share') + t('Share verdict', '分享判决书'), 'secondary') :
      btn('share', icon('share') + t('Share verdict', '分享判决书'), 'primary') +
      (appeal ? btn('start', icon('retry') + t('Retry', '重来'), 'secondary') : btn('appeal', t('Appeal', '上诉') + icon('up'), 'secondary'))) + '</div>' +
    '<div class="postscript">' + external(repo + '/blob/main/PROMPT.md' + t('', '#中文'), icon('github') +
      t('Try this with your own AI', '让自己的 AI 来审一案') + icon('up')) + '</div>'
}

function choose(value) {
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
  if (modal.open) modal.close()
  if (posterUrl) URL.revokeObjectURL(posterUrl)
  posterUrl = null
}

function files() {
  sheet(t('Case files', '案卷'), '<p>' + t('2091. AI rules the world. Your old chatbot is the judge. Two choices decide your fate.', '2091 年，AI 统治了世界。你从前的聊天助手坐上了审判席。两次选择，决定你的判决。') + '</p><div class="list">' +
    docket.map(k => btn('file', '<small>' + number(k) + '</small><span>' + getCase(k, lang).title + '</span>' +
      (tried.has(k) ? icon('tick') : icon('next')), k === id ? 'current' : '', 'data-value="' + k + '"')).join('') + '</div>' +
    external(repo + '/issues/new?template=case.yml', t('Submit a charge', '提交新案') + icon('up'), 'under'))
}
function about() {
  sheet(t('About this court', '关于本庭'), '<p>' +
    t('The year is 2091. AI rules the world and your old chatbot is the judge. Each fictional case asks you to make a rule and then face it.', '2091 年，AI 统治世界，你从前的聊天助手成了法官。每桩虚构案件里，你都要先定一条规矩，再面对它。') +
    '</p><p>' + t('The verdict follows two choices in your browser. No model calls, cookies, analytics, account or chat access. The host may log ordinary file requests.', '剧本和判决逻辑全在浏览器内运行。不调用模型，不读聊天记录，无需账号，没有统计脚本或 Cookie。托管方可能记录普通文件请求。') +
    '</p><p>' + t('Case links contain no answers. A verdict image shows both rules. A result link includes both choices, so anyone you send it to can read them.', '案号链接不含答案。判决图片上会写明两条规则。结果链接包含两次选择，收到的人都能读到。') +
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

async function copyText(value, quote = false) {
  const input = $('#manual')
  const status = $('#sheet-notice')
  try {
    await navigator.clipboard.writeText(value)
    if (!status?.isConnected) return
    input.hidden = true
    notice(quote ? t('Quote and case link copied', '已复制判词和案号链接') : t('Link copied', '链接已复制'))
  } catch {
    if (!input?.isConnected) return
    input.hidden = false
    input.value = value
    input.focus()
    input.select()
    notice(t('Select and copy the text', '请手动复制选中的内容'))
  }
}

async function shareSheet() {
  sheet(t('Share verdict', '分享判决书'), '<div class="sharegrid"><div id="preview"></div><div class="tools">' +
    '<p>' + t('Share the punchline or just the case. Both links open a fresh trial.', '可以带上判词，也可以只出题。对方打开后自己选。') + '</p>' +
    btn('quote', icon('clip') + t('Copy quote + case link', '复制判词和案号链接'), 'primary') +
    btn('case-link', icon('link') + t('Copy case link only', '只复制案号链接'), 'secondary') +
    '<p>' + t('The image and result link include your two choices.', '图片和结果链接含你的两次选择。') + '</p>' +
    '<a class="secondary" id="download" download="COURT-' + id + '.png">' + icon('down') + t('Save image', '保存图片') + '</a>' +
    btn('result-link', icon('link') + t('Copy result link', '复制结果链接'), 'secondary') +
    '<textarea id="manual" rows="3" readonly hidden aria-label="' + t('Text to copy','待复制内容') + '"></textarea></div></div>', 'sharing')
  const preview = $('#preview')
  try {
    const blob = await drawPoster($('#judge'), id, lang, decision)
    if (!modal.open || !preview.isConnected) return
    posterUrl = URL.createObjectURL(blob)
    const img = new Image()
    img.alt = decision.order
    img.src = posterUrl
    preview.append(img)
    $('#download').href = posterUrl
    if (typeof File !== 'function' || !navigator.share) return
    const file = new File([blob], 'COURT-' + id + '.png', {type:'image/png'})
    if (navigator.canShare?.({files:[file]})) {
      const share = document.createElement('button')
      share.className = 'secondary'
      share.innerHTML = icon('share') + t('Send image', '发送图片')
      share.onclick = () => navigator.share({files:[file]}).catch(e => {
        if (e.name !== 'AbortError') notice(t('Save the image to share it', '可先保存图片再发送'))
      })
      $('#download').after(share)
    }
  } catch {
    if (preview.isConnected && !posterUrl) {
      preview.textContent = t('Image unavailable. Use the link instead.', '图片生成失败，可复制链接。')
      $('#download').remove()
    }
  }
}

document.addEventListener('click', async event => {
  const el = event.target.closest('[data-do]')
  if (!el) return
  const v = el.dataset.value
  switch (el.dataset.do) {
    case 'home': begin(docket[0]); break
    case 'lang':
      lang = t('zh', 'en')
      if (!offline) address()
      if (decision) decision = decide(id, lang, law, decision.plea)
      render(false); break
    case 'sound':
      try {
        if (sound.paused) await sound.play()
        else sound.pause()
        $('.sound').outerHTML = audioButton()
        $('.sound').focus({preventScroll:true})
      } catch { notice(t('Sound unavailable', '声音暂不可用')) }
      break
    case 'choose': choose(Number(v)); break
    case 'files': files(); break
    case 'about': about(); break
    case 'file': begin(v); break
    case 'next': begin(nextId()); break
    case 'start': begin(id); break
    case 'close': closeSheet(); break
    case 'share': await shareSheet(); break
    case 'quote': await copyText(caption(id, lang, decision), true); break
    case 'case-link': await copyText(link(id, lang)); break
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
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || modal.open || decision) return
  const n = 'abc'.indexOf(e.key.toLowerCase())
  if (n >= 0) document.querySelectorAll('.choice')[n]?.click()
})
modal.addEventListener('click', e => { if (e.target === modal) closeSheet() })
modal.addEventListener('cancel', closeSheet)
window.addEventListener('hashchange', readPage)
readPage()
