// Bundle the static site into a single HTML file. No registry, CDN or remote fonts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const load = name => readFileSync(new URL('../docs/' + name, import.meta.url))
const asText = name => load(name).toString('utf8').replaceAll('\r\n', '\n')
const dataURI = (name, mime) => 'data:' + mime + ';base64,' + load(name).toString('base64')
const integrity = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'"
function unpack(name) {
  return asText(name).replace(/^import .*? from .*$/gm, '').replace(/^export default .*$/gm, '').replace(/^export /gm, '')
}
const script = ['"use strict";', 'const qrcode = (() => {', unpack('vendor/qrcode.js'), 'return qrcode;})();',
  ...['cases.js','law.js','icons.js','mic.js','poster.js','app.js'].map(unpack)].join('\n')
if (/<\/script/i.test(script)) throw Error('Inline script contains a closing tag')
const css = asText('style.css').replace(/url\("(fonts\/[\w-]+\.woff2)"\)/g, (_, file) => 'url("' + dataURI(file, 'font/woff2') + '")')
const licenses = [asText('../LICENSE'), 'QR encoder © 2009 Kazuhiko Arase, MIT License', ...['newsreader', 'dm-sans', 'mono'].map(f => asText('fonts/' + f + '-LICENSE.txt'))].join('\n')
const html = asText('../scripts/trial.html')
  .replace(/<link rel="(?:module)?preload".*\n/g, '')
  .replace('href="favicon.svg"', 'href="' + dataURI('favicon.svg', 'image/svg+xml') + '"')
  .replace('src="art/court.webp"', 'src="' + dataURI('art/court.webp', 'image/webp') + '"')
  .replace('src="art/chamber.mp3"', 'src="' + dataURI('art/chamber.mp3', 'audio/mpeg') + '"')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="app.js"></script>', () => '<script>' + script + '</script>')
  .replace("script-src 'self'", 'script-src ' + integrity(script))
  .replace("style-src 'self'", 'style-src ' + integrity(css))
  .replace('</body>', () => '<template id="licenses">' + licenses.replaceAll('&', '&amp;').replaceAll('<','&lt;') + '</template>\n</body>')
const dest = new URL('../dist/', import.meta.url)
mkdirSync(dest, {recursive:true})
writeFileSync(new URL('court.html', dest), html)
writeFileSync(new URL('SHA256SUMS', dest), createHash('sha256').update(html).digest('hex') + '  court.html\n')
console.log('dist/court.html · ' + Buffer.byteLength(html) + ' bytes')
