import { pack, count as countVotes } from './ballot.mjs'
import { recognize, phone } from './readback.mjs'
import pngjs from 'pngjs'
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
  const review = (first, second, output, ...options) =>
    spawnSync(
      process.execPath,
      [compare, join(root, first), join(root, second), join(root, output + '.png'), ...options],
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
  const thumb = (name) => {
    const img = pngjs.PNG.sync.read(fs.readFileSync(join(root, name + '.png')))
    const colors = new Set()
    for (let y = 12; y < 162; y++)
      for (let x = 66; x < 186; x++) colors.add(img.data.readUInt32BE((y * img.width + x) * 4))
    return colors
  }
  const withType = review('print', 'alternate-ink', 'with-type', '--type')
  assert.equal(withType.status, 0, withType.stderr)
  assert.notDeepEqual(thumb('pair'), thumb('with-type'))
  console.log('ok', ++count, 'preview-type-over-art')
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
  const live = {
    layout: 'custom',
    quality: 'feed',
    width: 1080,
    height: 1350,
    paper: '#14141b',
    ink: '#fff0ed',
    blocks: [
      { text: 'Undertow', box: [60, 98, 960, 305], face: 'poster', cap: 216 },
      { text: 'Ocean research', box: [65, 440, 865, 88], face: 'medium', cap: 54 },
    ],
  }
  const exact = ['Undertow', 'Ocean research']
  const liveProof = run('feed', live, null, exact)
  const liveReport = JSON.parse(fs.readFileSync(join(liveProof, 'report.json')))
  assert.equal(liveReport.quality, 'feed')
  assert(liveReport.boxes.every((v) => v.phoneInkHeight >= 9 && v.phoneStrongFraction >= 0.2))
  run('feed-second', { ...live, ink: '#c7ddfb' }, null, exact)
  const small = review('feed', 'feed-second', 'type-thumbnail')
  assert.equal(small.status, 0, small.stderr)
  assert(thumb('type-thumbnail').size > 10, 'Pure type disappeared at thumbnail size')
  console.log('ok', ++count, 'preview-type-only')
  const typeExample = (name) => JSON.parse(fs.readFileSync(new URL(name, import.meta.url)))
  const typeProof = run(
    'type-only',
    typeExample('type-only.json'),
    null,
    typeExample('type-only.lock.json'),
  )
  const report = JSON.parse(fs.readFileSync(join(typeProof, 'report.json')))
  assert.equal(report.graphics.length, 0)
  const stencil = (group, name) =>
    spawnSync(
      process.execPath,
      [
        runner,
        join(typeProof, 'brief.json'),
        '--stencil',
        join(typeProof, 'lock.json'),
        String(group),
        join(root, name + '.png'),
      ],
      { encoding: 'utf8' },
    )
  const madeMask = stencil(1, 'letters')
  assert.equal(madeMask.status, 0, madeMask.stderr)
  const maskPath = join(root, 'letters.png')
  const bytes = fs.readFileSync(maskPath)
  const mask = pngjs.PNG.sync.read(bytes)
  assert.deepEqual([mask.width, mask.height], [report.width, report.height])
  const lines = report.boxes.slice(0, 2)
  const hits = [0, 0]
  for (let y = 0; y < mask.height; y++)
    for (let x = 0; x < mask.width; x++) {
      const i = (y * mask.width + x) * 4
      if (mask.data[i + 3] < 128) continue
      const line = lines.findIndex((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)
      assert(line >= 0, 'Mask escaped the two title lines')
      assert.equal(mask.data[i], 255)
      hits[line]++
    }
  assert(
    hits.every((n) => n > 1000),
    'The mask must contain both lines',
  )
  console.log('ok', ++count, 'stencil-multiline')
  for (const bad of [0, 1.5, 'unknown', 5]) {
    assert.match(stencil(bad, 'invalid-mask').stderr, /Select a text group/)
    assert(!fs.existsSync(join(root, 'invalid-mask.png')))
  }
  assert.match(stencil(2, 'letters').stderr, /EEXIST/)
  assert.deepEqual(fs.readFileSync(maskPath), bytes)
  console.log('ok', ++count, 'stencil-guardrails')
  // Two separately typeset words are still one public phrase and stencil.
  const split = {
    ...live,
    blocks: [
      {
        parts: [
          { text: 'Ocean', face: 'heavy', cap: 230, box: [50, 60, 970, 260] },
          { text: 'research', face: 'narrow', cap: 157, align: 'right', box: [50, 355, 970, 180] },
        ],
      },
      { text: 'Undertow', face: 'black', cap: 80, box: [50, 690, 970, 120] },
    ],
  }
  const splitLock = [...exact].reverse()
  const splitDir = run('phrase', split, null, splitLock)
  const outcome = JSON.parse(fs.readFileSync(join(splitDir, 'report.json')))
  assert.deepEqual(outcome.copy, splitLock)
  assert.equal(outcome.boxes.length, 3)
  const select = (n) => {
    const path = join(root, 'select-' + n + '.png')
    const res = spawnSync(
      process.execPath,
      [
        runner,
        join(splitDir, 'brief.json'),
        '--stencil',
        join(splitDir, 'lock.json'),
        String(n),
        path,
      ],
      { encoding: 'utf8' },
    )
    assert.equal(res.status, 0, res.stderr)
    const data = pngjs.PNG.sync.read(fs.readFileSync(path)).data
    return outcome.boxes.map((b) => {
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++) if (data[(y * 1080 + x) * 4 + 3] > 128) return true
      return false
    })
  }
  assert.deepEqual(select(1), [true, true, false])
  assert.deepEqual(select(2), [false, false, true])
  console.log('ok', ++count, 'preserve-phrase-selection')
  run('wrong-split', split, /Missing or changed/, ['research Ocean', 'Undertow'])
  run('missing-piece', { ...live, blocks: [{ parts: [] }] }, /2–6 text parts/, exact)
  run(
    'art-piece',
    { ...live, blocks: [{ parts: [live.blocks[0], { art: 'wave' }] }] },
    /editable text/,
    exact,
  )
  run('reserved-type', { ...print, art: 'type-preview.png' }, /Rename the input/)
  const specimenPath = join(root, 'faces.png')
  const audition = (n) =>
    spawnSync(
      process.execPath,
      [runner, join(splitDir, 'lock.json'), '--specimen', n, specimenPath],
      { encoding: 'utf8' },
    )
  assert.match(audition('0').stderr, /Select a phrase/)
  const types = audition('1')
  assert.equal(types.status, 0, types.stderr)
  const faces = pngjs.PNG.sync.read(fs.readFileSync(specimenPath))
  assert.equal(faces.height, 1190)
  assert.equal(faces.width, 990)
  for (let i = 0; i < 19; i++) {
    let count = 0
    for (let y = 0; y < 86; y++)
      for (let x = 0; x < 470; x++) {
        const k = (Math.floor(i / 2) * 119 + 24 + y) * 990 + (i % 2) * 495 + 12 + x
        if (faces.data[k * 4] < 100) count++
      }
    assert(count > 50, 'Empty specimen ' + i)
  }
  assert.match(audition('1').stderr, /EEXIST/)
  console.log('ok', ++count, 'specimen')
  const edited = review('feed', 'feed-second', 'edit', '--edit')
  assert.equal(edited.status, 0, edited.stderr)
  const sheet = pngjs.PNG.sync.read(fs.readFileSync(join(root, 'edit.png')))
  const column = (x) => sheet.data.readUInt32BE((13 * sheet.width + x) * 4)
  assert.equal(column(134), 0xffffffff)
  assert.notEqual(column(14), column(134))
  const typeFile = join(root, 'feed-second', 'type-preview.png')
  const originalType = fs.readFileSync(typeFile)
  fs.writeFileSync(typeFile, fs.readFileSync(join(root, 'feed-second', 'phone.png')))
  assert.match(review('feed', 'feed-second', 'bad-edit', '--edit').stderr, /Type proof changed/)
  fs.writeFileSync(typeFile, originalType)
  console.log('ok', ++count, 'check-separated-layers')
  run('feed-missing-lock', live, /requires a copy lock/)
  run('feed-order', live, /copy lock order/, [...exact].reverse())
  run(
    'feed-light-headline',
    { ...live, blocks: [{ ...live.blocks[0], fill: '#737373' }, live.blocks[1]] },
    /Contrast/,
    exact,
  )
  run(
    'feed-hierarchy',
    { ...live, blocks: live.blocks.map((v) => ({ ...v, cap: 50 })) },
    /dominant line/,
    exact,
  )
  run(
    'feed-fineprint',
    { ...live, blocks: [live.blocks[0], { ...live.blocks[1], cap: 26 }] },
    /Too dense/,
    exact,
  )
  const dummySource = join(root, 'draft.json')
  fs.writeFileSync(
    dummySource,
    JSON.stringify({
      ...live,
      blocks: [{ art: 'missing.png', box: [0, 0, 1080, 1350] }, ...live.blocks],
    }),
  )
  const measurement = spawnSync(
    process.execPath,
    [runner, dummySource, '--measure', join(liveProof, 'lock.json')],
    { encoding: 'utf8', cwd: root },
  )
  assert.equal(measurement.status, 0, measurement.stderr)
  assert.deepEqual(
    JSON.parse(measurement.stdout).lines.map((q) => q.phoneInkHeight),
    liveReport.boxes.map((v) => v.phoneInkHeight),
  )
  assert(!fs.existsSync(join(root, '--measure')))
  console.log('ok', ++count, 'measure-in-advance')
  const pairManifest = join(root, 'pairs.json')
  fs.writeFileSync(
    pairManifest,
    JSON.stringify([
      {
        brief: 'Read </script><i>this</i>',
        direct: 'print/graphic.png',
        studio: 'alternate-ink/graphic.png',
      },
    ]),
  )
  const key = pack(pairManifest, join(root, 'blind'))
  const html = fs.readFileSync(join(root, 'blind', 'Poster-Study.html'), 'utf8')
  assert(!html.includes('</script><i>'))
  assert(!html.includes('alternate-ink'))
  assert(!html.includes('"studio"'))
  assert(!html.includes('"direct"'))
  const row = key.rounds[0]
  const response = {
    batch: key.batch,
    round: row.id,
    token: '0'.repeat(32),
    order: row.answers.map((v) => v.id).reverse(),
    selection: row.answers[1].id,
  }
  const tie = { ...response, token: '1'.repeat(32), selection: 'tie' }
  assert.deepEqual(countVotes(key, [response, tie]).totals, { direct: 0, studio: 1, tie: 1 })
  assert.throws(() => countVotes(key, [response, response]), /Duplicate/)
  assert.throws(() => countVotes(key, [{ ...response, batch: 'unknown' }]), /Wrong study/)
  assert.throws(() => countVotes(key, [{ ...response, selection: 'invalid' }]), /Unknown choice/)
  console.log('ok', ++count, 'offline-ballot')
  assert.deepEqual(
    recognize(['This', 'This', 'Blue moon', 'Three'], ['this!', 'BLUE, Moon. This!']),
    [true, false, true, false],
  )
  assert.deepEqual(recognize(['car', '7 PM'], ['scarf', '7 pm']), [false, true])
  const probe = phone({ width: 480, height: 480, data: Buffer.alloc(480 * 480 * 4, 255) }, 360)
  assert.equal(probe.width, 720)
  assert(probe.data.every((v) => v === 255))
  console.log('ok', ++count, 'readback-matching')
  fs.copyFileSync(join(root, 'alternate-ink', 'phone.png'), join(root, 'print', 'phone.png'))
  const changed = review('print', 'alternate-ink', 'swapped')
  assert.match(changed.stderr, /Phone proof changed/)
  assert(!fs.existsSync(join(root, 'swapped.png')))
  console.log('ok', ++count, 'detect-preview-swap')
  console.log(count + ' cases passed, including identical PNG bytes on repeat.')
} finally {
  fs.rmSync(root, { force: true, recursive: true })
}
