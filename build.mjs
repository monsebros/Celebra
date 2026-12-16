import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const read = file => readFileSync(file, 'utf8')
const encode = data => Buffer.from(data).toString('base64')
const modules = ['app', 'events', 'menu', 'invites', 'catalog']
const rows = read('prices/rows.json').replaceAll('<', '\\u003c')
const logic = 'const priceRows=' + rows + ';\n' + modules.map(n => read('src/' + n + '.js')).join('\n')
const categories = JSON.stringify(JSON.parse(read('src/categories.json')))
const page = read('src/index.html')
  .replace('/*STYLE*/', () => read('src/style.css'))
  .replace('/*APP*/', () => logic)
  .replace('src="ART"', 'src="data:image/svg+xml;base64,' + encode(read('src/art.svg')) + '"')
  .replace('/*DATA*/', () => 'const cats=' + categories + ';const seed=null;')

writeFileSync('public/index.html', page)
const standalone = page.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g, '')
const script = [
  read('src/cloud.gs').replace('ENCODED', encode(gzipSync(standalone))),
  'const routes_=' + read('prices/routes.json') + ';',
  read('prices/sources.js'),
  read('prices/google.gs')
].join('\n')
writeFileSync('public/Activar-Google.html', read('src/setup.html').replace('SCRIPT64', encode(script)))
