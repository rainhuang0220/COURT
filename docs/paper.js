import { qrcode } from './vendor/qrcode.js'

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

// Only the blank invitation belongs in the QR.
export function drawCode(ctx, url) {
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  const unit = Math.floor(162 / n)
  ctx.fillStyle = '#231f1b'
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) ctx.fillRect(1007 - (n - x) * unit, 1228 + (y - Math.floor(n/2)) * unit, unit, unit)
    }
  }
}
