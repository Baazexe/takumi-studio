import { Plate } from './plates.mjs'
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
  const editions = join(root, 'editions')
  const script = fileURLToPath(new URL('editions.mjs', import.meta.url))
  const made = spawnSync(process.execPath, [script, editions], { encoding: 'utf8' })
  assert.equal(made.status, 0, made.stderr)
  for (const name of ['continuum', 'drift']) {
    const dir = join(editions, name)
    const read = (file) => JSON.parse(fs.readFileSync(join(dir, file)))
    const brief = read('brief.json')
    for (const file of fs.readdirSync(dir).filter((x) => x.endsWith('.png')))
      fs.copyFileSync(join(dir, file), join(root, file))
    const out = run(name, brief, null, read('lock.json'))
    if (name !== 'continuum') continue
    const rerender = spawnSync(
      process.execPath,
      [runner, join(out, 'brief.json'), join(root, 'replay'), join(out, 'lock.json')],
      { encoding: 'utf8' },
    )
    assert.equal(rerender.status, 0, rerender.stderr)
    assert(png('replay').equals(png(name)), 'Saved proof replay drift')
    console.log('ok', ++count, 'replay-textured-type')
    const invalid = structuredClone(brief)
    const title = invalid.blocks[1]
    title.texture = '../foil.png'
    run('texture-path', invalid, /Texture must be a local PNG/)
    title.texture = 'art.png'
    run('texture-contrast', invalid, /Contrast/)
    title.texture = 'small.png'
    fs.copyFileSync(join(out, 'phone.png'), join(root, 'small.png'))
    run('texture-dimensions', invalid, /match canvas size/)
  }
  const ink = new Plate(64, 64, '#777777', 31)
  ink.screen({ mask: (x, y) => (x >= 32 ? 1 : 0) })
  assert.equal(ink.data[0], 119)
  assert(ink.data.slice(96, 192).some((x) => x !== 119))
  assert.throws(() => ink.screen({ pitch: 0 }), /two pixels/)
  console.log('ok', ++count, 'local-screen')
  const surface = () =>
    new Plate(64, 64, '#241145', 29)
      .scatter(172)
      .bloom(4, 120, 0.7)
      .develop()
      .refract((x, y) => [x / 4, 0])
      .grain(3)
  const original = surface()
  assert.deepEqual(original.data, surface().data)
  assert(original.data.every(Number.isFinite))
  assert.throws(() => original.develop(255), /highlight knee/)
  console.log('ok', ++count, 'seeded-light')
  for (const face of ['poster', 'display'])
    run(
      'face-' + face,
      {
        layout: 'custom',
        paper: '#131518',
        ink: '#ffeebc',
        blocks: [{ text: 'Tidal', face, box: [60, 80, 949, 276], cap: 243 }],
      },
      null,
      ['Tidal'],
    )
  run('repeat', examples.print, null, lock)
  assert(png('repeat').equals(png('print')), 'Repeat render drift')
  const compare = fileURLToPath(new URL('compare.mjs', import.meta.url))
  const review = (first, second, output) =>
    spawnSync(
      process.execPath,
      [compare, join(root, first), join(root, second), join(root, output + '.png')],
      { encoding: 'utf8' },
    )
  const identical = review('print', 'repeat', 'same')
  assert.match(identical.stderr, /same poster/)
  assert(!fs.existsSync(join(root, 'same.png')))
  const mixed = review('drift', 'continuum', 'mixed')
  assert.match(mixed.stderr, /Copy locks differ/)
  console.log('ok', ++count, 'reject-invalid-pairs')
  run('alternate-ink', { ...examples.print, ink: '#18244b' }, null, lock)
  const pair = review('print', 'alternate-ink', 'pair')
  assert.equal(pair.status, 0, pair.stderr)
  assert.equal(fs.readFileSync(join(root, 'pair.png')).readUInt32BE(16), 756)
  console.log('ok', ++count, 'review-sheet')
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
  run('reserved-preview', { ...print, art: 'artwork-preview.png' }, /Rename the input/)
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
