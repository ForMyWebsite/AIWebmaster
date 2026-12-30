import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const base = new URL('./public/', import.meta.url)
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.xml': 'application/xml'
}
const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (!/^\/[a-zA-Z0-9_./-]*$/.test(path) || path.includes('..')) throw Error()
    const file = new URL(path === '/' ? 'index.html' : path.slice(1), base)
    if (!file.href.startsWith(base.href) || !mime[extname(path || '')] && path !== '/') throw Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': mime[extname(file.pathname)],
      'Cache-Control': file.pathname.endsWith('.woff2') ? 'public, max-age=86400' : 'no-cache',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin'
    }).end(data)
  } catch {
    res.writeHead(404, {'Content-Type':'text/html; charset=utf-8'}).end(await readFile(new URL('404.html',base)))
  }
})
const option = name => process.argv.at(process.argv.indexOf(name) + 1)
const port = Number(process.argv.includes('--port') ? option('--port') : process.env.PORT || 4173)
const host = process.argv.includes('--host') ? option('--host') : process.env.CODESPACES ? '0.0.0.0' : '127.0.0.1'
server.listen(port, host, () => console.log('Synapse running at http://' + host + ':' + port + '/'))
