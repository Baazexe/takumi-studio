import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const examples = JSON.parse(fs.readFileSync(new URL('examples.json', import.meta.url)))
const root = fs.mkdtempSync(join(tmpdir(), 'takumi-studio-'))
const runner = fileURLToPath(new URL('studio.mjs', import.meta.url))
const lock = ['OPEN STUDIO', 'Paper folds', '12 May', 'Print Room']
let count = 0
function run(name, b, fail = null, copy) {
  const input = join(root, name + '.json'),
    out = join(root, name)
  fs.writeFileSync(input, JSON.stringify(b))
  const args = [runner, input, out]
  if (copy) {
    fs.writeFileSync(input + '.lock', JSON.stringify(copy))
    args.push(input + '.lock')
  }
  const res = spawnSync(process.execPath, args, { encoding: 'utf8' })
  if (fail) {
    assert.equal(res.status, 1, name + ' should have failed')
    assert.match(res.stderr, fail)
    assert(!fs.existsSync(out))
  } else {
    assert.equal(res.status, 0, name + ' ' + res.stderr)
    const report = JSON.parse(fs.readFileSync(join(out, 'report.json')))
    assert.equal(report.width, b.width ?? 1080)
    assert.equal(report.height, b.height ?? 1350)
    assert.equal(report.lockChecked, !!copy)
    assert.equal(fs.readFileSync(join(out, 'phone.png')).readUInt32BE(16), 360)
  }
  console.log('ok', ++count, name)
  return out
}
try {
  for (const [key, b] of Object.entries(examples)) run(key, b, null, key === 'print' ? lock : null)
  const studies = join(root, 'studies')
  const generator = fileURLToPath(new URL('studies.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [generator, studies], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(fs.readdirSync(studies).sort(), ['attention', 'repair'])
  for (const name of ['attention', 'repair']) {
    const dir = join(studies, name)
    const brief = JSON.parse(fs.readFileSync(join(dir, 'brief.json')))
    fs.copyFileSync(join(dir, 'plate.svg'), join(root, 'plate.svg'))
    const words = JSON.parse(fs.readFileSync(join(dir, 'lock.json')))
    run(name, brief, null, words)
  }
  const png = (name) => fs.readFileSync(join(root, name, 'graphic.png'))
  run('repeat', examples.print, null, lock)
  assert(png('repeat').equals(png('print')), 'Repeat render drift')
  const { custom, print, data } = examples
  run('wide-bars', { ...data, width: 1200, height: 630 })
  run('wide-list', { ...examples.tips, width: 1200, height: 630 })
  run('story', { ...print, width: 1080, height: 1920 }, null, lock)
  const mod = structuredClone(custom)
  mod.blocks.at(-1).box = [580, 30, 610, 570]
  run('unreadable-art', mod, /Contrast/)
  run('wrong-date', { ...print, footer: '13 May' }, /Missing or changed/, lock)
  run('extra-copy', { ...print, note: 'Buy now' }, /Unexpected copy/, lock)
  run('typo', { ...print, titel: 'Title' }, /Unexpected field/)
  run('low-contrast', { ...print, ink: '#fb6043' }, /Contrast/)
  run('overflow', { ...print, title: 'Too long '.repeat(14).trim() }, /Too dense/)
  run('overlap', { ...custom, blocks: [custom.blocks[0], custom.blocks[0]] }, /collision/)
  run('edge', { ...custom, blocks: [{ text: 'Test', box: [0, 0, 800, 100] }] }, /Unsafe edge/)
  run('unsupported-script', { ...print, title: 'مرحبا' }, /Unsupported character/)
  run(
    'negative',
    {
      ...data,
      data: [
        { label: 'A', value: -10 },
        { label: 'B', value: 20 },
      ],
    },
    /non-negative/,
  )
  run('aspect', { ...print, width: 490 }, /aspect/)
  fs.writeFileSync(
    join(root, 'local.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="100" fill="#119922"/></svg>',
  )
  run('svg', { ...print, art: 'local.svg' })
  fs.copyFileSync(join(root, 'print', 'phone.png'), join(root, 'image.png'))
  run('png', { ...print, art: 'image.png' })
  run('reserved', { ...print, art: 'graphic.png' }, /Rename the input/)
  run('outside', { ...custom, blocks: [{ text: 'Hi', box: [60, 30, 1400, 180] }] }, /outside canvas/)
  run('duplicate', { ...print, credit: 'OPEN STUDIO' }, /Missing or changed/, lock)
  run('tracking', { ...custom, blocks: [{ text: 'Read', box: [80, 90, 560, 250], tracking: 0.04 }] })
  run(
    'tracking-limit',
    { ...custom, blocks: [{ text: 'Read', box: [80, 90, 560, 250], tracking: -1 }] },
    /Tracking/,
  )
  run('no-arbitrary-art', { ...print, art: undefined }, /intentional art/)
  run('remote', { ...print, art: 'https://example.org/art.svg' }, /local image/)
  console.log(count + ' cases passed, including identical PNG bytes on repeat.')
} finally {
  fs.rmSync(root, { force: true, recursive: true })
}
