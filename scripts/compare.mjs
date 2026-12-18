// Inspect the page at two sizes, keeping the type visible where it carries the design.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import pngjs from 'pngjs'
const { PNG } = pngjs
const [left, right, path, mode, ...extra] = process.argv.slice(2)
assert(
  left &&
    right &&
    path?.endsWith('.png') &&
    (!mode || mode === '--type' || mode === '--edit') &&
    !extra.length,
  'Usage: node compare.mjs first-proof second-proof review.png [--type | --edit]',
)
function inspect(dir) {
  const read = (name) => fs.readFileSync(join(dir, name))
  const report = JSON.parse(read('report.json'))
  assert(report.lockChecked, 'Use the same copy lock for each proof')
  const lock = JSON.parse(read('lock.json'))
  const bytes = read('graphic.png')
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    report.sha256,
    'Graphic changed after review',
  )
  const full = PNG.sync.read(bytes)
  const proof = read('phone.png'),
    plate = read('artwork-preview.png')
  if (report.previews) {
    assert.equal(
      createHash('sha256').update(proof).digest('hex'),
      report.previews.phone,
      'Phone proof changed after render',
    )
    assert.equal(
      createHash('sha256').update(plate).digest('hex'),
      report.previews.art,
      'Art proof changed after render',
    )
  }
  assert.deepEqual(
    lock.map((t) => t.replaceAll('\n', ' ')).sort(),
    [...report.copy].sort(),
    'Lock changed after render',
  )
  const art = PNG.sync.read(plate),
    phone = PNG.sync.read(proof)
  assert.equal(full.width, report.width)
  assert.equal(full.height, report.height)
  for (const p of [art, phone]) {
    assert.equal(p.width, 360)
    assert.equal(p.height, Math.round((360 * report.height) / report.width))
  }
  let type
  if (mode === '--edit') {
    assert(report.previews?.type, 'Re-render for a type preview, or use --type with an older proof')
    const bytes = read('type-preview.png')
    assert.equal(
      createHash('sha256').update(bytes).digest('hex'),
      report.previews.type,
      'Type proof changed after render',
    )
    type = PNG.sync.read(bytes)
    assert(type.width === phone.width && type.height === phone.height, 'Invalid type preview')
  }
  return { report, art, phone, lock, type }
}
const a = inspect(left),
  b = inspect(right)
assert.deepEqual(a.lock, b.lock, 'Copy locks differ')
for (const field of ['width', 'height'])
  assert.equal(a.report[field], b.report[field], 'Canvas sizes differ')
assert.notEqual(a.report.sha256, b.report.sha256, 'The same poster was submitted twice')
const h = a.phone.height,
  small = Math.round(h / 3),
  width = 756,
  height = small + 36 + h
const data = Buffer.alloc(width * height * 4, 255)
for (let i = 0; i < data.length; i += 4) data[i] = data[i + 1] = data[i + 2] = 30
// Keep the same comparison in both columns when one candidate is entirely type.
const useType = mode === '--type' || [a, b].some((p) => p.report.graphics.length === 0)
for (const [n, proof] of [a, b].entries()) {
  const { phone } = proof
  const x = 12 + 372 * n
  const layers = mode === '--edit' ? [phone, proof.type, proof.art] : [useType ? phone : proof.art]
  for (const [j, layer] of layers.entries()) {
    const offset = mode === '--edit' ? x + j * 120 : x + 54
    for (let y = 0; y < small; y++)
      for (let u = 0; u < 120; u++) {
        const color = [0, 0, 0]
        let count = 0
        for (let v = Math.floor((y * h) / small); v < Math.floor(((y + 1) * h) / small); v++) {
          for (let t = 0; t < 3; t++) {
            for (let c = 0; c < 3; c++) color[c] += layer.data[(v * 360 + u * 3 + t) * 4 + c]
            count++
          }
        }
        const k = ((12 + y) * width + offset + u) * 4
        const grey = Math.round((0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]) / count)
        for (let c = 0; c < 3; c++) {
          data[k + c] = Math.round(color[c] / count)
          if (mode !== '--edit') data[k + 132 * 4 + c] = grey
        }
      }
  }
  for (let y = 0; y < h; y++)
    phone.data.copy(data, 4 * ((24 + small + y) * width + x), y * 1440, (y + 1) * 1440)
}
fs.writeFileSync(path, PNG.sync.write({ data, width, height }), { flag: 'wx' })
if (mode === '--edit')
  console.log('Each group shows the complete page, isolated type and background.')
console.log('View', path, 'from top to bottom. The columns follow the supplied order.')
