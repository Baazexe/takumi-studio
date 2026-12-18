// An optional OCR experiment. Never use its score as a design quality rating.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import pngjs from 'pngjs'
const { PNG } = pngjs
const hash = (data) => createHash('sha256').update(data).digest('hex')
const words = (text) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .match(/[a-z0-9]+/g) ?? []
export const widths = [270, 360, 450]
export function recognize(expected, scans) {
  const requests = expected.map(words)
  assert(requests.length && requests.every((s) => s.length), 'Use nonempty English phrases')
  const found = new Array(expected.length).fill(false)
  // Consume matched words in both runs so a duplicate on the lock needs a second occurrence.
  for (const raw of scans) {
    const text = words(raw)
    for (const [i, line] of Array.from(requests.entries()).sort(
      (a, b) => b[1].length - a[1].length,
    )) {
      const index = text.findIndex((w, j) => w === line[0] && line.every((v, k) => text[j + k] === v))
      if (index < 0) continue
      text.fill(null, index, index + line.length)
      found[i] = true
    }
  }
  return found
}
export function phone(image, width) {
  const { data, width: w, height: h } = image
  assert(w >= width, 'Input is smaller than the test size')
  const height = Math.round((width * h) / w),
    res = new PNG({ width: width * 2, height: height * 2 })
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const rgb = [0, 0, 0]
      let n = 0
      for (let v = Math.floor((y * h) / height); v < Math.floor(((y + 1) * h) / height); v++)
        for (let u = Math.floor((x * w) / width); u < Math.floor(((x + 1) * w) / width); u++) {
          for (let c = 0; c < 3; c++) rgb[c] += data[4 * (v * w + u) + c]
          n++
        }
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const k = 4 * ((2 * y + j) * res.width + 2 * x + i)
          for (let c = 0; c < 3; c++) res.data[k + c] = Math.round(rgb[c] / n)
          res.data[k + 3] = 255
        }
    }
  return res
}
function run(args, input) {
  const result = spawnSync('tesseract', args, {
    input,
    encoding: 'utf8',
    timeout: 60000,
    env: { ...process.env, OMP_THREAD_LIMIT: '1' },
  })
  if (result.error?.code === 'ENOENT')
    throw Error('This optional test needs Tesseract and eng language data on PATH')
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(result.stderr)
  return result.stdout
}
export function trial(lines, files) {
  assert(
    Array.isArray(lines) &&
      lines.length &&
      lines.every((t) => typeof t === 'string' && words(t).length),
    'Provide an English copy lock',
  )
  const version = run(['--version']).split('\n')[0]
  let geometry
  const results = files.map((filename) => {
    if (filename === '-') return { filename, absent: true, missed: widths.length * lines.length }
    const bytes = readFileSync(filename)
    assert(
      bytes.length >= 24 && bytes.readUInt32BE(16) <= 3000 && bytes.readUInt32BE(20) <= 3000,
      'Use a PNG up to 3000 px on each side',
    )
    const image = PNG.sync.read(bytes)
    assert(
      image.data.every((v, i) => i % 4 !== 3 || v === 255),
      'Use opaque PNGs',
    )
    geometry ??= [image.width, image.height]
    assert.deepEqual(geometry, [image.width, image.height], 'Canvas sizes differ')
    const proofs = widths.map((width) => {
      const p = phone(image, width)
      const scans = []
      for (let pass = 0; pass < 2; pass++) {
        if (pass === 1)
          for (let i = 0; i < p.data.length; i++) if (i % 4 !== 3) p.data[i] = 255 - p.data[i]
        scans.push(run(['stdin', 'stdout', '-l', 'eng', '--psm', '11'], PNG.sync.write(p)))
      }
      const recovered = recognize(lines, scans)
      return { width, recovered, missed: recovered.filter((x) => !x).length, scans }
    })
    return {
      filename,
      sha256: hash(bytes),
      proofs,
      missed: proofs.reduce((sum, p) => sum + p.missed, 0),
    }
  })
  return { version, lines, geometry, widths, perWorkflow: lines.length * widths.length, results }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [lock, first, second, output, ...rest] = process.argv.slice(2)
  assert(
    lock && first && second && output && !rest.length,
    'Usage: node readback.mjs lock.json first.png second.png result.json',
  )
  assert(!existsSync(output), 'Choose an unused report name')
  const r = trial(JSON.parse(readFileSync(lock, 'utf8')), [first, second])
  writeFileSync(output, JSON.stringify(r, null, 2) + '\n', { flag: 'wx' })
  for (const v of r.results)
    console.log(v.filename, v.missed, 'of', r.perWorkflow, 'line observations missed')
}
