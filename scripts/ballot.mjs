// Offline preference test. The public HTML contains opaque IDs, a brief and
// two identically processed previews per brief. Keep the answer key separate.
import { randomBytes, randomInt, createHash } from 'node:crypto'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import pngjs from 'pngjs'
import assert from 'node:assert/strict'
const { PNG } = pngjs
const id = () => randomBytes(16).toString('hex')
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const asJSON = (data) => JSON.stringify(data, null, 2) + '\n'
function image(path) {
  const bytes = readFileSync(path)
  assert(
    bytes.length >= 24 && bytes.readUInt32BE(16) <= 3000 && bytes.readUInt32BE(20) <= 3000,
    'Use PNGs with sides up to 3000 pixels',
  )
  const { data, width: w, height: h } = PNG.sync.read(bytes)
  assert(
    w >= 360 && h >= 240 && data.every((v, i) => i % 4 !== 3 || v === 255),
    'Use opaque poster PNGs, width 360+ and height 240+',
  )
  const width = Math.min(w, 720),
    height = Math.round((h * width) / w)
  const buf = Buffer.alloc(width * height * 4, 255)
  // Exact area sampling at up to twice phone display resolution.
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const x0 = (x * w) / width,
        x1 = ((x + 1) * w) / width,
        y0 = (y * h) / height,
        y1 = ((y + 1) * h) / height
      const rgb = [0, 0, 0]
      for (let j = Math.floor(y0); j < y1; j++)
        for (let i = Math.floor(x0); i < x1; i++) {
          const a = (Math.min(x1, i + 1) - Math.max(x0, i)) * (Math.min(y1, j + 1) - Math.max(y0, j))
          for (let c = 0; c < 3; c++) rgb[c] += a * data[(w * j + i) * 4 + c]
        }
      for (let c = 0; c < 3; c++)
        buf[4 * (width * y + x) + c] = Math.round(rgb[c] / ((x1 - x0) * (y1 - y0)))
    }
  return {
    size: [w, h],
    hash: createHash('sha256').update(bytes).digest('hex'),
    image: PNG.sync.write({ data: buf, width, height }).toString('base64'),
  }
}
function page(batch, pairs) {
  const embedded = JSON.stringify({ batch, pairs }).replaceAll('<', '\\u003c')
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>Poster study</title><style>
*{box-sizing:border-box}body{background:#f2f1ec;color:#191916;font:16px/1.4 system-ui,sans-serif;margin:0}main{max-width:800px;margin:auto;padding:20px}
header,footer,.pair{display:flex;align-items:center;justify-content:space-between;gap:16px}
header{border-bottom:1px solid #aaa99e;padding:0 0 12px;font-weight:650;font-size:13px}
h1{font-size:clamp(25px,4.8vw,38px);letter-spacing:-.045em;margin:20px 0 4px;line-height:1.1}
p{max-width:680px;margin:8px 0 20px}button{font:inherit;background:white;color:inherit;border:1px solid #b7b5ae;border-radius:6px;cursor:pointer;font-weight:600;padding:11px 20px}
.pair{align-items:flex-start;justify-content:center}.pair button{padding:0;border:0;max-width:360px;min-width:0;flex:1 1 0;overflow:hidden;border-radius:3px}.pair span{display:block;padding:12px}
img{width:100%;display:block}.pair button:hover,button:focus-visible,button[aria-pressed=true]{outline:3px solid #175bf1;outline-offset:2px}
button[aria-pressed=true],#save{background:#1647bd;color:white;border-color:#1647bd}button:disabled{opacity:.42;cursor:default}footer{margin:18px 0}
small{color:#53534e;display:block;font-size:13px}#save{margin:0}#done{overflow-wrap:anywhere}#done:empty{display:none}
@media(max-width:620px){.pair{flex-direction:column;align-items:center}.pair button{flex:auto;width:100%}main{padding:16px}footer{gap:10px}button{padding:10px 14px}}
</style>
<main><header><span>Poster study</span><span>One anonymous choice</span></header>
<h1>Which poster would you publish?</h1>
<p id="prompt"></p>
<div class="pair" id="pair"></div>
<footer><button type="button" id="tie">No preference</button><button type="button" id="save" disabled>Save response</button></footer>
<p id="done" role="status"></p>
<small>See both posters before choosing. One person, one response. This page works offline. Send the saved JSON to the organizer yourself. No personal details are requested.</small></main>
<script>
const dataset=${embedded}
const by=id=>document.getElementById(id)
const rand=n=>{let a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=Math.floor(4294967296/n)*n);return a[0]%n}
const round=dataset.pairs[rand(dataset.pairs.length)]
const order=round.choices.slice()
if(rand(2))order.reverse()
const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
by('prompt').textContent=round.brief
let selected=null, ready=0, locked=false
const buttons=[by('tie')]
function mark(btn,value){
 if(locked||ready<2)return
 for(const b of buttons)b.setAttribute('aria-pressed',String(btn===b))
 selected=value;by('save').disabled=false
}
by('tie').disabled=true
by('tie').onclick=()=>mark(by('tie'),'tie')
for(const [i,entry] of order.entries()){
 const el=document.createElement('button'),image=document.createElement('img'),label=document.createElement('span')
 el.disabled=true;buttons.push(el);label.textContent='Poster '+(i+1)
 image.alt='Poster '+(i+1);image.onload=()=>{if(++ready===2)buttons.forEach(b=>b.disabled=false)}
 image.src='data:image/png;base64,'+entry.image
 el.onclick=()=>mark(el,entry.id)
 el.append(image,label); by('pair').append(el)
}
by('save').onclick=()=>{
 if(!selected)return
 locked=true;buttons.forEach(b=>b.disabled=true)
 const response={batch:dataset.batch,token,round:round.id,order:order.map(p=>p.id),selection:selected}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(response)],{type:'application/json'}))
 link.download='poster-vote-'+token+'.json'
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 by('done').textContent='Response file prepared. If the download was blocked, you can try again.'
 by('save').textContent='Save again'
}
</script></html>`
}
export function pack(manifest, folder) {
  const rows = read(manifest)
  assert(Array.isArray(rows) && rows.length && rows.length <= 30, 'Use 1 to 30 poster pairs')
  const key = { batch: id(), rounds: [] }
  const list = rows.map(({ brief, direct, studio }) => {
    assert(typeof brief === 'string' && brief.trim(), 'Supply the brief without method labels')
    const round = { id: id(), brief, answers: [] }
    key.rounds.push(round)
    const images = [direct, studio].map((p) => image(resolve(dirname(manifest), p)))
    assert.deepEqual(images[0].size, images[1].size, 'Canvas sizes differ')
    assert(images[0].image !== images[1].image, 'Duplicate previews')
    const choices = images.map(({ image, hash }, i) => {
      const token = id()
      round.answers.push({ id: token, method: i ? 'studio' : 'direct', sha256: hash })
      return { id: token, image }
    })
    if (randomInt(2)) choices.reverse()
    return { id: round.id, brief, choices }
  })
  mkdirSync(folder)
  writeFileSync(join(folder, 'Key.json'), asJSON(key), { flag: 'wx' })
  writeFileSync(join(folder, 'Poster-Study.html'), page(key.batch, list), { flag: 'wx' })
  return key
}
export function count(key, votes) {
  const tally = () => ({ direct: 0, studio: 0, tie: 0 })
  const totals = tally(),
    seen = new Set(),
    byBrief = key.rounds.map((r) => ({ brief: r.brief, ...tally() }))
  for (const v of votes) {
    assert(v.batch === key.batch && /^[0-9a-f]{32}$/.test(v.token), 'Wrong study or response token')
    assert(!seen.has(v.token), 'Duplicate response')
    seen.add(v.token)
    const i = key.rounds.findIndex((r) => r.id === v.round)
    assert(i >= 0, 'Unknown round')
    const choices = key.rounds[i].answers
    assert.deepEqual(v.order.slice().sort(), choices.map((x) => x.id).sort(), 'Invalid pair')
    const winner = v.selection === 'tie' ? 'tie' : choices.find((x) => x.id === v.selection)?.method
    assert(winner, 'Unknown choice')
    totals[winner]++
    byBrief[i][winner]++
  }
  return { responses: seen.size, totals, byBrief }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [mode, file, ...args] = process.argv.slice(2)
  if (mode === 'pack' && args.length === 1) {
    pack(file, args[0])
    console.log('Share only Poster-Study.html. Keep Key.json private.')
  } else if (mode === 'count' && file) console.log(asJSON(count(read(file), args.map(read))))
  else
    throw Error(
      'Usage: node ballot.mjs pack pairs.json fresh-folder | count Key.json [vote1.json ...]',
    )
}
