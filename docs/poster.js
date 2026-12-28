import { link, number, getCase } from './law.js'
import { qrcode } from './vendor/qrcode.js'

const paper = '#f7f4ed', ink = '#231f1b', red = '#bb2a19'
const serif = 'News, "Songti SC", "Noto Serif CJK SC", SimSun, serif'
const sans = 'DM, "PingFang SC", "Microsoft YaHei", sans-serif'
const mono = 'Plex, "PingFang SC", sans-serif'

function wrap(ctx, text, width, zh) {
  const parts = zh ? Array.from(text) : text.split(' ')
  const lines = []
  let line = ''
  for (const part of parts) {
    const combined = line + (line && !zh ? ' ' : '') + part
    if (line && ctx.measureText(combined).width > width && !/^[。！？、，。）」”]/.test(part)) {
      lines.push(line)
      line = part
    } else line = combined
  }
  return [...lines, line]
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

export async function drawPoster(image, id, lang, result) {
  const zh = lang === 'zh'
  const c = getCase(id, lang)
  const t = (en, cn) => zh ? cn : en
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  await Promise.all([image.decode(), document.fonts.load('500 54px News'), zh ? null : document.fonts.load('italic 480 120px News'),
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
  ctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight * .526, 0, 118, 1080, 379)
  print(result.verdict + t('.', '。'), t('italic 480 126px ', '700 92px ') + serif, 60, 626, red, 593)
  ctx.textAlign = 'right'
  print(result.finding.toUpperCase(), '500 27px ' + mono, 1016, 580, red, 333)
  print(c.charge, '550 30px ' + sans, 1016, 627, ink, 352)
  ctx.textAlign = 'left'
  line(663)
  const quote = '“' + result.order + '”'
  let size = zh ? 59 : 72
  let lines
  do {
    ctx.font = (zh ? '650 ' : '480 ') + size + 'px ' + serif
    lines = wrap(ctx, quote, zh ? 899 : 950, zh)
    if (lines.length <= 3) break
    size -= 2
  } while (size > 32)
  const gap = zh ? size * 1.42 : size * 1.12
  const center = 818 + (zh ? .34 : .28) * size
  lines.forEach((s, i) => print(s, ctx.font, 64, center + (i - (lines.length - 1) / 2) * gap))
  line(960)
  print(t('FOR THE AI', '你给 AI'), '500 25px ' + mono, 65, 1021, '#726b60')
  print(t('FOR YOU', '你给自己'), '500 25px ' + mono, 65, 1078, '#726b60')
  print(result.machine, '570 32px ' + sans, 285, 1021, ink, 718)
  print(result.human, '570 32px ' + sans, 285, 1078, ink, 718)
  line(1118)
  print(t('Your turn to stand trial.', '轮到你出庭了。'), '570 48px ' + serif, 64, 1212)
  print('rainhuang0220.github.io/COURT/#' + id, '500 26px ' + mono, 64, 1276, red, 724)
  drawCode(ctx, link(id, lang))
  return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG unavailable')), 'image/png'))
}
