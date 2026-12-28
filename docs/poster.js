import { link, number, getCase } from './law.js'
import { micLink } from './mic.js'
import { qrcode } from './vendor/qrcode.js'

const paper = '#f7f4ed', ink = '#231f1b', red = '#bb2a19'
const serif = 'News, "Songti SC", "Noto Serif CJK SC", SimSun, serif'
const sans = 'DM, "PingFang SC", "Microsoft YaHei", sans-serif'
const mono = 'Plex, "PingFang SC", sans-serif'

// Balance the shortest layout, preferring a break after a complete thought.
// Attach punctuation to its word. Do not split "4,812" or a pair of quotes.
export function wrap(ctx, text, width, zh) {
  const parts = zh ? text.match(/[“「（]*(?:\d[\d,]*|[A-Za-z]+|.)[。！、，？：」”）]*/gu) : text.split(' ')
  const space = zh ? '' : ' '
  const best = [{lines:[], cost:0}]
  for (let end = 1; end <= parts.length; end++) {
    for (let start = end - 1; start >= 0; start--) {
      const line = parts.slice(start,end).join(space)
      const length = ctx.measureText(line).width
      if (length > width && end - start > 1) break
      const prev = best[start]
      const midClause = end !== parts.length && !/[.?!,，。？！][”」]?$/.test(line)
      const cost = prev.cost + (1 - length / width) ** 2 + (midClause ? 0.045 : 0)
      const prior = best[end]
      if (!prior || prev.lines.length + 1 < prior.lines.length ||
          (prev.lines.length + 1 === prior.lines.length && cost < prior.cost)) {
        best[end] = {lines:[...prev.lines,line], cost}
      }
    }
  }
  return best.at(-1).lines
}

// The QR is always the unplayed case, even on the signed result.
function drawCode(ctx, url) {
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  const unit = Math.floor(162 / n)
  ctx.fillStyle = ink
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) ctx.fillRect(1007 - (n - x) * unit, 1228 + (y - Math.floor(n/2)) * unit, unit, unit)
    }
  }
}

export async function drawPoster(image, id, lang, result, evidence) {
  const zh = lang === 'zh'
  const speech = result.kind === 'mic'
  const url = speech ? micLink(lang) : link(id,lang)
  const c = getCase(id, lang, evidence)
  const t = (en, cn) => zh ? cn : en
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  const [art] = await Promise.allSettled([image.decode(), document.fonts.load('500 54px News'), zh ? null : document.fonts.load('italic 480 120px News'),
    document.fonts.load('500 28px Plex'), document.fonts.load('600 32px DM')])
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1080, 1350)
  const line = y => { ctx.fillStyle = '#978d80'; ctx.fillRect(64, y, 952, 2) }
  const print = (text, font, x, y, color = ink, max = 952) => {
    ctx.fillStyle = color
    ctx.font = font
    ctx.fillText(text, x, y, max)
  }
  print('COURT', '650 51px ' + serif, 62, 80)
  ctx.textAlign = 'right'
  print('2091   /   ' + t('THE MACHINES v. YOU', 'AI 诉你案') + '   /   ' + number(id), '500 24px ' + mono, 1016, 74)
  ctx.textAlign = 'left'
  if (art.status === 'fulfilled') {
    ctx.drawImage(image, 0, speech ? 0 : image.naturalHeight * .058, image.naturalWidth, image.naturalHeight * .526, 0, 118, 1080, 379)
    if (result.dark) {
      ctx.fillStyle = 'rgba(12,15,23,.55)'
      ctx.fillRect(0,118,1080,379)
      print(t('DARK MODE','深色模式'), '500 26px ' + mono,64,447,paper)
    }
  } else {
    ctx.fillStyle = ink
    ctx.fillRect(0,118,1080,379)
    if (speech) {
      print(t('The Machines', '被告，'),'600 122px '+serif,64,299,paper)
      print(t('v. You.', '起立。'),'600 122px '+serif,64,435,'#ff654d')
    } else print(t('2091 · AI High Court','2091 · AI 最高法庭'), '600 76px ' + serif, 64, 255, paper)
  }
  // Let a stranger read both sides of the story without the surrounding post.
  if (!speech) {
    const shade = ctx.createLinearGradient(0, 248, 0, 497)
    shade.addColorStop(0, 'rgba(16,12,10,0)')
    shade.addColorStop(.6, 'rgba(16,12,10,.78)')
    shade.addColorStop(1, 'rgba(16,12,10,.95)')
    ctx.fillStyle = shade
    ctx.fillRect(0,248,1080,249)
    ctx.textAlign = 'center'
    const setupFont = t('540 45px ', '600 46px ') + sans
    print(c.confession, setupFont, 540, 402, paper, 991)
    print(c.reversal, setupFont, 540, 462, paper, 991)
    ctx.textAlign = 'left'
  }
  print(result.verdict + t('.', '。'), t('italic 480 126px ', '700 92px ') + serif, 60, 626, red, 593)
  ctx.textAlign = 'right'
  print(speech ? '0' + result.words.length + ' / 05' : result.finding.toUpperCase(), '500 27px ' + mono, 1016, 580, red, 333)
  print(speech ? t('Five-word appeal', '五字上诉') : c.charge, '550 30px ' + sans, 1016, 627, ink, 352)
  ctx.textAlign = 'left'
  line(663)
  const quote = '“' + result.order + '”'
  let size = zh ? 59 : 72
  let lines
  do {
    ctx.font = (zh ? '650 ' : '480 ') + size + 'px ' + serif
    lines = wrap(ctx, quote, 950, zh)
    // In Chinese, a slightly smaller two-line quotation can keep each
    // sentence intact. Avoid splitting a word to fill a third line.
    if (zh && lines.length === 3 && size === 59) {
      for (const compact of [57,55,53]) {
        ctx.font = '650 ' + compact + 'px ' + serif
        const shorter = wrap(ctx, quote, 950, true)
        if (shorter.length === 2) {
          lines = shorter
          size = compact
          break
        }
      }
      ctx.font = '650 ' + size + 'px ' + serif
    }
    if (lines.length <= 3) break
    size -= 2
  } while (size > 32)
  const gap = zh ? size * 1.42 : size * 1.12
  const quoteFont = ctx.font
  if (speech) {
    const slots = zh ? 5 : 1
    const w = zh ? 180 : 952
    const y = 700
    for (let i = 0; i < slots; i++) {
      const x = 64 + i * 193
      ctx.fillStyle = !zh || result.words[i] ? ink : '#e6dfd3'
      ctx.fillRect(x,y,w,112)
      ctx.textAlign = 'center'
      print(zh ? result.words[i] || '' : result.line, (zh ? '650 62px ' : '570 49px ') + serif, x+w/2, y+74, paper, w-38)
    }
    ctx.textAlign = 'left'
  }
  const center = (speech ? 960 : 818) + (zh ? .34 : .28) * size
  lines.forEach((s, i) => print(s, quoteFont, 64, center + (i - (lines.length - 1) / 2) * gap))
  if (!speech) {
    line(960)
    print(t('FOR THE AI', '你给 AI'), '500 25px ' + mono, 65, 1021, '#726b60')
    print(t('FOR YOU', '你给自己'), '500 25px ' + mono, 65, 1078, '#726b60')
    print(result.machine, '570 32px ' + sans, 285, 1021, ink, 718)
    print(result.human, '570 32px ' + sans, 285, 1078, ink, 718)
  }
  line(1118)
  print(speech ? t('Your defense in five words?','给你五个字，你怎么辩？') : t('Your turn to stand trial.', '轮到你出庭了。'), '570 48px ' + serif, 64, 1212, ink, 739)
  print(url.replace('https://', ''), '500 26px ' + mono, 64, 1276, red, 724)
  drawCode(ctx, url)
  // On Chromium a modal can starve the idle PNG encoder for several seconds.
  // This fixed-size receipt is small enough to encode in one pass.
  const encoded = canvas.toDataURL('image/png').split(',')[1]
  if (!encoded) throw new Error('PNG unavailable')
  let bytes
  if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(encoded)
  else {
    const raw = atob(encoded)
    bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  }
  return new Blob([bytes], {type:'image/png'})
}
