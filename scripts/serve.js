import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.mp3':'audio/mpeg', '.mp4':'video/mp4',
  '.woff2':'font/woff2', '.txt':'text/plain' }
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname.replace(/^\/(COURT\/)?/, '') || 'index.html'
  if (Object.hasOwn(types, extname(path)) && /^[a-zA-Z0-9_./-]+$/.test(path) && !path.includes('..')) {
    try {
      const root = path === 'court.html' ? 'dist' : 'docs'
      const body = await readFile(new URL('../' + root + '/' + path, import.meta.url))
      res.writeHead(200, {'Content-Type':types[extname(path)],'Cache-Control':'no-store'})
      res.end(body)
      return
    } catch { /* Return the same 404 for missing and invalid paths. */ }
  }
  res.writeHead(404)
  res.end('Not found')
})
server.listen(Number(process.env.PORT || 4176), '127.0.0.1', () => console.log('COURT at http://127.0.0.1:' + server.address().port + '/'))
