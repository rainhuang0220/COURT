// Standalone judgment renderer and archived game. No registry, CDN or remote fonts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const load = name => readFileSync(new URL('../docs/' + name, import.meta.url))
const asText = name => load(name).toString('utf8').replaceAll('\r\n', '\n')
const dataURI = (name, mime) => 'data:' + mime + ';base64,' + load(name).toString('base64')
const integrity = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'"
function unpack(name) {
  return asText(name).replace(/^import .*? from .*$/gm, '').replace(/^export default .*$/gm, '').replace(/^export /gm, '')
}
const licenses = [asText('../LICENSE'), 'QR encoder © 2009 Kazuhiko Arase, MIT License',
  ...['newsreader','dm-sans','mono'].map(f => asText('fonts/' + f + '-LICENSE.txt'))].join('\n')
function bundle(template, modules, styles) {
  const script = ['"use strict";','(() => {','const qrcode = (() => {', unpack('vendor/qrcode.js'), 'return qrcode;})();',
    ...['paper.js','icons.js',...modules].map(unpack),'})();'].join('\n')
  const css = styles.map(asText).join('\n').replace(/url\("(fonts\/[\w-]+\.woff2)"\)/g,
    (_, file) => 'url("' + dataURI(file, 'font/woff2') + '")')
  if (/<\/script/i.test(script) || /<\/style/i.test(css)) throw Error('Unexpected closing tag')
  return asText(template)
    .replace(/<link rel="(?:module)?preload".*\n/g, '')
    .replaceAll('="favicon.svg"', '="' + dataURI('favicon.svg', 'image/svg+xml') + '"')
    .replace('src="art/court.webp"', 'src="' + dataURI('art/court.webp', 'image/webp') + '"')
    .replace('src="art/chamber.mp3"', () => 'src="' + dataURI('art/chamber.mp3', 'audio/mpeg') + '"')
    .replace(/<link rel="stylesheet" href="court.css">\n/g, '')
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
    .replace(/<script type="module" src="(?:app|court).js"><\/script>/, () => '<script>' + script + '</script>')
    .replace("font-src 'self';", 'font-src data:;')
    .replace("script-src 'self'", 'script-src ' + integrity(script))
    .replace("style-src 'self'", 'style-src ' + integrity(css))
    .replace('</body>', () => '<template id="licenses">' + licenses.replaceAll('&', '&amp;').replaceAll('<','&lt;') + '</template>\n</body>')
}
const dest = new URL('../dist/', import.meta.url)
mkdirSync(dest, {recursive:true})
const release = {
  'agent.md':asText('../agent.md'),
  'court.html':bundle('index.html',['judge.js','judgment.js','court.js'],['style.css','court.css'])
}
let sums = ''
for (const [name,data] of Object.entries(release)) {
  writeFileSync(new URL(name,dest),data)
  sums += createHash('sha256').update(data).digest('hex') + '  ' + name + '\n'
  console.log('dist/' + name + ' · ' + Buffer.byteLength(data) + ' bytes')
}
writeFileSync(new URL('SHA256SUMS',dest),sums)
writeFileSync(new URL('classic.html',dest),bundle('../scripts/trial.html',
  ['cases.js','law.js','mic.js','poster.js','app.js'],['style.css']))
