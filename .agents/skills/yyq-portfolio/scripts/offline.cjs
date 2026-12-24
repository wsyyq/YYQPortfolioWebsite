// Usage: node scripts/offline.cjs <new-file.html>  (path relative to the caller)
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../../../..')
const target = process.argv[2]
if (!target || !/\.html?$/i.test(target)) throw Error('Specify an output .html file')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
function embed(file) {
  const data = fs.readFileSync(path.join(root, file))
  if (data.subarray(0, 7).toString() === 'version') throw Error('Unexpected LFS pointer: '+file)
  const mime = {'.ogg':'audio/ogg','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'}[path.extname(file)]
  return 'data:'+mime+';base64,'+data.toString('base64')
}

const gallery = Object.fromEntries(fs.readdirSync(path.join(root, 'art'))
  .filter(name => /^\d+\.webp$/.test(name))
  .map(name => [path.parse(name).name, embed('art/'+name)]))
const code = [
  read('content.js'),
  read('atlas.js'), read('effects.js'),
  'const pageData='+JSON.stringify(gallery),
  read('app.js').replace("location.replace('archive/index.html')","location.replace('https://wsyyq.github.io/YYQPortfolioWebsite/archive/')").replace(/art\/marks\/[\w-]+\.(?:png|jpg)/g,embed).replace('art/${item.page}.webp','${pageData[item.page]}')
    .replace("'art/'+page+'.webp'",'pageData[page]'),
  read('water.js')
].join('\n')
const style = read('style.css').replace(/fonts\/[\w-]+\.woff2/g, embed)
const licenses = ['noto','allura'].map(n=>read('fonts/'+n+'-OFL.txt')).join('\n')
const html = read('portfolio.html')
  .replace(/<script defer src="desk\/bridge\.js[^"]*"><\/script>/,'')
  .replace('href="archive/index.html"', 'href="https://wsyyq.github.io/YYQPortfolioWebsite/archive/"')
  .replace(/data-file="([\w-]+\.ogg)"/g,(_,file)=> 'data-file="'+embed(file)+'"')
  .replace(/<link rel="stylesheet" href="style\.css[^"]*">/,()=>'<style>'+style+'</style>\n<!--\n'+licenses+'\n-->')
  .replace(/<script(?: defer)? src="(?:atlas|content|effects|app|water)\.js[^"]*"><\/script>/g,'')
  .replace('</body>',()=>'<script>'+code+'</script></body>')
// Ignore base64 payloads: encoded music can itself contain "art/".
const markup = html.replace(/data:[\w/-]+;base64,[A-Za-z0-9+/=]+/g,'data:')
if (/art\/|fonts\/[\w-]+\.woff2|data-file="(?!data:)|<(?:link|script)\b[^>]*(?:src|href)=/.test(markup) || !html.includes('<style>'+style)) {
  throw Error('Unbundled dependency; check HTML, font and gallery references')
}
fs.writeFileSync(target, html, {flag:'wx'})
console.log('Created',target,Buffer.byteLength(html),'bytes')
