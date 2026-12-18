// Usage: node studio.mjs brief.json new-output-directory
import { Renderer } from '@takumi-rs/core'
import pngjs from 'pngjs'
import fs from 'node:fs'
import { dirname, resolve, extname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { artwork, mix, rgb, rng } from './art.mjs'
const { PNG } = pngjs
const { min, max, round, ceil, floor, abs } = Math
const assert = (ok, message) => {
  if (!ok) throw Error(message)
}
const has = (o, k) => Object.hasOwn(o, k)
const keys = (o, list) => {
  assert(o && typeof o === 'object' && !Array.isArray(o), 'Expected a JSON object')
  for (const k of Object.keys(o)) assert(list.split(' ').includes(k), 'Unexpected field ' + k)
}
function color(s) {
  assert(/^#[0-9a-f]{6}$/i.test(s), 'Use six-digit hex colors, got ' + s)
  return s
}
function clean(t) {
  assert(
    typeof t === 'string' && t.length > 0 && t.length <= 150 && t === t.trim() && !/  /.test(t),
    'Supply 1–150 characters per line without edge or repeated spaces',
  )
  assert(
    /^[\x20-\x7e\u00a1-\u00ac\u00ae-\u00ff‘’“”–—…•€]+$/u.test(t),
    'Unsupported character in ' + t + '. Use Latin-1 text or extend the font coverage.',
  )
  return t
}
const lum = (v) =>
  v
    .map((x) => x / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => (max(a, b) + 0.05) / (min(a, b) + 0.05)
const fonts = {
  poster: ['anton', 400, -0.019],
  literary: ['fraunces', 600, -0.04],
  grotesk: ['space-grotesk', 500, -0.043],
  display: ['dm-serif-display', 400, -0.028],
  bold: ['inter', 800, -0.055],
  medium: ['inter', 600, -0.032],
  body: ['inter', 500, -0.019],
  mono: ['ibm-plex-mono', 500, 0.035],
  tall: ['barlow-condensed', 700, -0.015],
  serif: ['bodoni-moda', 500, -0.046],
  italic: ['bodoni-moda', 500, -0.04, 'italic'],
  black: ['inter', 900, -0.045],
  narrow: ['barlow-condensed', 400, 0],
  racing: ['barlow-condensed', 900, -0.012, 'italic'],
  book: ['fraunces', 400, -0.026],
  heavy: ['fraunces', 900, -0.032],
  cursive: ['fraunces', 600, -0.026, 'italic'],
  slanted: ['dm-serif-display', 400, -0.018, 'italic'],
  light: ['inter', 300, -0.028],
}
const renderer = new Renderer({ loadDefaultFonts: false })
for (const [name, [family, weight, , style = 'normal']] of Object.entries(fonts)) {
  const data = fs.readFileSync(
    new URL(
      './node_modules/@fontsource/' +
        family +
        '/files/' +
        family +
        '-latin-' +
        weight +
        '-' +
        style +
        '.woff2',
      import.meta.url,
    ),
  )
  const faces = await renderer.registerFont({ name: 'Studio' + name, data, weight, style })
  assert(faces.length, 'Missing font ' + name)
}
const pos = (x, y) => ({ position: 'absolute', left: round(x), top: round(y) })
const container = (width, height, children, bg) => ({
  type: 'container',
  style: { width, height, ...(bg ? { backgroundColor: bg } : {}) },
  children,
})
const raw = async (width, height, children, bg) =>
  renderer.render(container(width, height, children, bg), { width, height, format: 'raw' })
function type(t, face, size, fill, x, y, tracking) {
  assert(has(fonts, face), 'Unknown font ' + face)
  const [, weight, spacing, style = 'normal'] = fonts[face]
  return {
    type: 'text',
    text: t,
    style: {
      ...pos(x, y),
      whiteSpace: 'nowrap',
      fontFamily: 'Studio' + face,
      fontSize: size,
      letterSpacing: size * (tracking ?? spacing),
      fontWeight: weight,
      fontStyle: style,
      color: fill,
    },
  }
}
// Recover actual ink bounds, including accents, descenders and italic overshoot.
async function metrics(t, face, size, tracking) {
  const pad = ceil(0.38 * size),
    probe = type(t, face, size, '#ffffff', pad, pad, tracking)
  const m = await renderer.measure(container(16000, 1200, [probe]), { width: 16000, height: 1200 })
  const runs = m.children[0].runs
  assert(runs.length && runs.map((r) => r.text).join('') === t, 'Cannot shape ' + t)
  const width = ceil(m.children[0].width + pad * 2 + 8),
    height = ceil(size * 2.25 + 8)
  assert(width <= 16000, 'Split long line ' + t)
  const data = await raw(width, height, [probe])
  let l = width,
    r = -1,
    u = height,
    d = -1
  for (let i = 3; i < data.length; i += 4)
    if (data[i] > 3) {
      const x = (i >> 2) % width,
        y = floor((i >> 2) / width)
      l = min(l, x)
      r = max(r, x)
      u = min(u, y)
      d = max(d, y)
    }
  assert(
    l > 0 && u > 0 && r < width - 1 && d < height - 1 && r >= l,
    'Ink measurement failed for ' + t,
  )
  return { w: r - l + 1, h: d - u + 1, left: l - pad, top: u - pad }
}
// A type specimen measures one supplied phrase. It has no layout or candidate art.
async function specimen(lock, index, path) {
  assert(
    Array.isArray(lock) && lock.every((t) => typeof t === 'string'),
    'Supply a JSON list of phrases',
  )
  const n = Number(index)
  assert(Number.isInteger(n) && n > 0 && n <= lock.length, 'Select a phrase from 1 to ' + lock.length)
  const text = clean(lock[n - 1].replaceAll('\n', ' '))
  const choices = Object.keys(fonts)
  const width = 990,
    row = 119,
    height = row * Math.ceil(choices.length / 2)
  const content = []
  for (const [i, face] of choices.entries()) {
    const left = ((i % 2) * width) / 2 + 16
    const top = floor(i / 2) * row
    const sample = await metrics(text, face, 40)
    let size = max(3, floor(min(102, (40 * 458) / sample.w, (40 * 78) / sample.h)))
    let q = await metrics(text, face, size)
    while (size > 3 && (q.w > 460 || q.h > 80)) q = await metrics(text, face, --size)
    assert(q.w <= 460 && q.h <= 80, 'Choose a shorter phrase')
    content.push(type(face + '   ' + size + ' px', 'mono', 14, '#756e63', left, top + 4))
    content.push(
      type(text, face, size, '#141414', left - q.left, top + 26 + round((80 - q.h) / 2) - q.top),
    )
  }
  const data = await raw(width, height, content, '#f8f8f8')
  fs.writeFileSync(path, PNG.sync.write({ width, height, data }), { flag: 'wx' })
  console.log('Inspect the lettering in', path, 'at the intended reading size.')
}
const palettes = {
  signal: ['#ff5936', '#151411', '#fff3d5'],
  night: ['#111827', '#fff8eb', '#c6fc64'],
  linen: ['#f8eed6', '#132b30', '#f05228'],
  carbon: ['#f4f2e9', '#131419', '#244fed'],
  acid: ['#d4fb52', '#14181d', '#3843f5'],
  plum: ['#341939', '#ffe9d9', '#ff9d75'],
  marine: ['#0f3198', '#fff9ea', '#ffb532'],
}
async function render(b, dir, lock, measureOnly = false, stencilGroup = undefined) {
  keys(
    b,
    'layout width height palette paper ink accent seed grain title face kicker tag note footer credit art items data unit blocks quality',
  )
  const { layout, width: W = 1080, height: H = 1350, seed = 7, palette = 'carbon', grain = 0 } = b
  assert(
    Number.isInteger(W) &&
      Number.isInteger(H) &&
      min(W, H) >= 480 &&
      max(W, H) <= 3000 &&
      W / H >= 0.55 &&
      W / H <= 2,
    'Use integer sides 480–3000 and aspect 0.55–2',
  )
  assert(
    Number.isInteger(seed) &&
      seed >= 0 &&
      seed < 2 ** 31 &&
      Number.isFinite(grain) &&
      grain >= 0 &&
      grain <= 22,
    'Use seed 0–2147483647 and grain 0–22',
  )
  assert(has(palettes, palette), 'Unknown palette')
  const [p, i, a] = palettes[palette],
    paper = color(b.paper ?? p),
    ink = color(b.ink ?? i),
    accent = color(b.accent ?? a)
  const colors = { paper, ink, accent }
  const tone = (c) => color(has(colors, c) ? colors[c] : c)
  const bg = [],
    fg = [],
    groups = [],
    boxes = [],
    graphics = [],
    copy = []
  const scale = W / 1080,
    m = round(W * 0.059),
    cw = W - 2 * m
  const feed = b.quality === 'feed'
  assert(
    b.quality === undefined || (feed && layout === 'custom'),
    'Use quality "feed" with a custom layout',
  )
  if (feed) assert(Array.isArray(lock) && lock.length, 'Feed quality requires a copy lock')
  const textMin = ceil(W * (feed ? 0.037 : 0.022)),
    safe = round(0.037 * min(W, H))
  const box = (x, y, w, h) => [x, y, w, h].map(round)
  function shape(x, y, w, h, fill) {
    assert(
      [x, y, w, h].every(Number.isFinite) &&
        w > 0 &&
        h > 0 &&
        x >= 0 &&
        y >= 0 &&
        round(x + w) <= W + 1 &&
        round(y + h) <= H + 1,
      'Invalid rectangle',
    )
    bg.push({
      type: 'container',
      style: {
        ...pos(x, y),
        width: max(1, round(w)),
        height: max(1, round(h)),
        backgroundColor: fill,
      },
    })
  }
  function art(kind, [x, y, w, h]) {
    assert(
      [x, y, w, h].every(Number.isFinite) &&
        w > 0 &&
        h > 0 &&
        x >= 0 &&
        y >= 0 &&
        x + w <= W + 1 &&
        y + h <= H + 1,
      'Art must fit the canvas',
    )
    if (measureOnly) return
    let format = 'svg+xml',
      data
    if (typeof kind === 'string' && ['pleat', 'press', 'horizon', 'wave', 'vinyl'].includes(kind)) {
      data = Buffer.from(artwork(kind, w, h, { paper, ink, accent, seed }))
    } else {
      assert(
        typeof kind === 'string' && /^[a-zA-Z0-9_-]+\.(svg|png|jpe?g)$/.test(kind),
        'Choose an illustration or a local image filename',
      )
      assert(
        !/^(graphic|phone|artwork-preview|type-preview)\.png$/i.test(kind),
        'Rename the input asset to avoid output name collisions',
      )
      const path = resolve(dir, kind)
      assert(
        !fs.lstatSync(path).isSymbolicLink() && fs.statSync(path).size <= 12e6,
        'Use a regular image under 12 MB',
      )
      data = fs.readFileSync(path)
      if (extname(kind) === '.svg') {
        assert(
          !/<(?:script|text|foreignObject|image|use|style|!|\?)|\bhref\s*=|url\(\s*[^#]|@import/i.test(
            data.toString(),
          ),
          'Use self-contained SVG shapes only. Set words with text blocks.',
        )
      } else format = kind.endsWith('.png') ? 'png' : 'jpeg'
    }
    const src = 'data:image/' + format + ';base64,' + data.toString('base64')
    bg.push({
      type: 'image',
      src,
      style: { ...pos(x, y), width: w, height: h, objectFit: 'contain' },
    })
    graphics.push({ kind, x, y, w, h, sha256: hash(data) })
  }
  // Fit a type group at one optical size. Use actual ink edges for alignment.
  async function fit(
    content,
    [x, y, w, h],
    cap,
    face = 'bold',
    fill = ink,
    align = 'left',
    valign = 'center',
    minimum = textMin,
    gap = 0.15,
    tracking,
    texture,
  ) {
    assert(typeof content === 'string' && content.length <= 480, 'Expected a short text string')
    if (tracking !== undefined)
      assert(
        Number.isFinite(tracking) && tracking >= -0.06 && tracking <= 0.25,
        'Tracking must be between -0.06 and 0.25 em',
      )
    copy.push(content.replaceAll('\n', ' '))
    const lines = content.split('\n').map(clean)
    assert(
      lines.length <= 6 &&
        ['left', 'center', 'right'].includes(align) &&
        ['top', 'center', 'bottom'].includes(valign),
      'Check line count and alignment',
    )
    assert(
      [x, y, w, h, cap, minimum, gap].every(Number.isFinite) &&
        w > 0 &&
        h > 0 &&
        cap > 0 &&
        cap <= W * 0.6 &&
        gap >= 0 &&
        gap < 1,
      'Invalid text region ' + content,
    )
    const measure = async (s) => {
      const ms = []
      for (const t of lines) ms.push(await metrics(t, face, s, tracking))
      const step = max(...ms.map((v) => v.top + v.h)) - min(...ms.map((v) => v.top)) + round(gap * s)
      const heights = ms.map((v, j) => j * step + v.top - ms[0].top)
      return { ms, heights, iw: max(...ms.map((v) => v.w)), ih: heights.at(-1) + ms.at(-1).h }
    }
    let size = 60,
      z = await measure(size)
    size = floor(min(cap, (60 * w) / z.iw, (60 * h) / z.ih))
    const limit = ceil(max(minimum, textMin))
    for (;;) {
      assert(
        size >= limit,
        'Too dense at ' +
          size +
          'px (minimum ' +
          limit +
          '). Rebreak or enlarge the area for "' +
          content +
          '"',
      )
      z = await measure(size)
      if (z.iw <= w && z.ih <= h) break
      size--
    }
    let top = round(y + (h - z.ih) * { top: 0, center: 0.5, bottom: 1 }[valign])
    lines.forEach((t, j) => {
      const q = z.ms[j],
        l = round(x + (w - q.w) * { left: 0, center: 0.5, right: 1 }[align]),
        u = top + z.heights[j]
      assert(
        l >= safe && u >= safe && l + q.w <= W - safe && u + q.h <= H - safe,
        'Unsafe edge near ' + t,
      )
      for (const other of boxes) {
        const gutter = round(W * 0.005)
        assert(
          l + q.w + gutter <= other.x ||
            other.x + other.w + gutter <= l ||
            u + q.h + gutter <= other.y ||
            other.y + other.h + gutter <= u,
          'Text collision between ' + t + ' and ' + other.text,
        )
      }
      boxes.push({ text: t, face, size, fill, tracking, texture, x: l, y: u, w: q.w, h: q.h })
      groups.push(copy.length)
      fg.push(type(t, face, size, fill, l - q.left, u - q.top, tracking))
    })
    return { top, bottom: top + z.ih, size }
  }
  for (const label of ['kicker', 'tag', 'footer', 'credit', 'note']) {
    if (has(b, label))
      assert(typeof b[label] === 'string' && b[label].length > 0, 'Omit empty ' + label)
  }
  const hasTop = b.kicker !== undefined || b.tag !== undefined
  const hasEnd = b.footer !== undefined || b.credit !== undefined
  async function pair(l, r, y, height, cap, face = 'mono') {
    const split = l !== undefined && r !== undefined
    if (l !== undefined) await fit(l, box(m, y, cw * (split ? 0.57 : 1), height), cap, face)
    if (r !== undefined)
      await fit(
        r,
        box(m + cw * (split ? 0.46 : 0), y, cw * (split ? 0.54 : 1), height),
        cap,
        face,
        ink,
        'right',
      )
  }
  const top = hasTop ? m + W * 0.076 : m,
    end = hasEnd ? H - m - W * 0.073 : H - m
  const room = end - top
  const rule = (y) => shape(m, y, cw, max(1, scale * 2), ink)
  assert(
    ['poster', 'cover', 'vista', 'steps', 'bars', 'custom'].includes(layout),
    'Choose poster, cover, vista, steps, bars or custom',
  )
  if (layout === 'custom') {
    keys(b, 'layout width height palette paper ink accent seed grain blocks quality')
    assert(Array.isArray(b.blocks) && b.blocks.length > 0 && b.blocks.length <= 48, 'Use 1–48 blocks')
    // Place fragments independently without breaking the locked phrase into new entries.
    // A phrase occupies one index in both the copy lock and the stencil selector.
    for (const block of b.blocks) {
      if (block && has(block, 'parts')) {
        keys(block, 'parts')
        assert(
          Array.isArray(block.parts) && block.parts.length >= 2 && block.parts.length <= 6,
          'Use 2–6 text parts per phrase',
        )
        const start = copy.length,
          first = groups.length
        for (const piece of block.parts) {
          assert(piece && typeof piece.text === 'string', 'Every part needs editable text')
          await place(piece)
        }
        const phrase = copy.splice(start).join(' ')
        assert(
          phrase.length <= 480 && groups.length - first <= 6,
          'Keep a phrase within 480 characters and six lines',
        )
        copy.push(phrase)
        groups.fill(start + 1, first)
      } else await place(block)
    }
    async function place(v) {
      assert(
        Array.isArray(v.box) && v.box.length === 4 && v.box.every(Number.isFinite),
        'Supply box [x,y,width,height]',
      )
      const [left, top, width, height] = v.box
      assert(
        left >= 0 && top >= 0 && width >= 1 && height >= 1 && left + width <= W && top + height <= H,
        'Box outside canvas',
      )
      const region = box(...v.box)
      if (has(v, 'text')) {
        keys(v, 'text box cap face fill align valign gap tracking texture')
        await fit(
          v.text,
          region,
          v.cap ?? W * 0.2,
          v.face,
          tone(v.fill ?? 'ink'),
          v.align,
          v.valign,
          textMin,
          v.gap,
          v.tracking,
          v.texture,
        )
      } else if (has(v, 'art')) {
        keys(v, 'art box')
        art(v.art, region)
      } else {
        keys(v, 'fill box')
        shape(...region, tone(v.fill))
      }
    }
  } else {
    const basic =
      'layout width height palette paper ink accent seed grain title face kicker tag note footer credit '
    keys(
      b,
      basic + { poster: 'art', cover: 'art', vista: '', steps: 'items', bars: 'data unit' }[layout],
    )
    assert(typeof b.title === 'string', 'A title is required')
    if (hasTop) {
      await pair(b.kicker, b.tag, m * 0.88, 0.034 * W, 0.03 * W)
      if (layout !== 'vista') rule(top - 0.029 * W)
    }
    if (hasEnd && layout !== 'vista') {
      rule(end + 0.024 * W)
      await pair(
        b.footer,
        b.credit,
        H - m - 0.027 * W,
        0.036 * W,
        0.033 * W,
        layout === 'poster' ? 'medium' : 'mono',
      )
    }
    if (layout === 'vista') {
      assert(!hasEnd, 'Move the footer to kicker/tag on a vista')
      art('horizon', [0, 0, W, H])
      const bottom = H * 0.45,
        maxY = bottom - top
      const body = b.note ? maxY * 0.28 : 0
      const title = await fit(
        b.title,
        box(m, top, cw, maxY - body),
        0.18 * W,
        b.face ?? 'serif',
        ink,
        'center',
        'center',
        0.055 * W,
        0.08,
      )
      if (b.note)
        await fit(
          b.note,
          box(m, title.bottom + 0.026 * H, cw, bottom - title.bottom - 0.02 * H),
          0.034 * W,
          'body',
          ink,
          'center',
          'top',
        )
    } else if (layout === 'poster' || layout === 'cover') {
      const kind = b.art
      assert(kind, 'Supply intentional art for a poster or cover. Use custom for type only.')
      const side = W / H > 1.06
      const tw = side ? W * 0.43 : cw,
        th = side ? room : room * (b.title.includes('\n') ? 0.34 : 0.218)
      const body = b.note ? (side ? 0.27 * th : 0.082 * room) : 0
      const cap = layout === 'poster' ? 0.255 * W : 0.17 * W
      const title = await fit(
        b.title,
        box(m, top, tw, th - (side ? body : 0)),
        cap,
        b.face ?? 'bold',
        ink,
        'left',
        side ? 'center' : 'top',
        0.054 * W,
        0.08,
      )
      let low = title.bottom
      if (b.note) {
        const pad = W * (side ? 0.032 : 0.024)
        const note = await fit(
          b.note,
          box(m, low + pad, tw, body),
          0.035 * W,
          'body',
          ink,
          'left',
          'top',
          0.026 * W,
        )
        low = note.bottom
      }
      assert(low <= end, 'Text crosses bottom of composition')
      const edge = low + W * 0.036
      if (side) art(kind, box(W * 0.51, top, W * 0.45, room))
      else art(kind, box(W * 0.037, edge, W * 0.926, end - edge))
    } else {
      const bars = layout === 'bars'
      const entries = bars ? b.data : b.items
      if (bars && b.unit !== undefined)
        assert(
          typeof b.unit === 'string' && !b.unit.includes('\n') && b.unit.length <= 8,
          'Check unit suffix',
        )
      assert(Array.isArray(entries) && entries.length >= 2 && entries.length <= 6, 'Provide 2–6 rows')
      const split = W / H > 1.36
      const header = split ? room : room * (b.note ? 0.38 : 0.3)
      const headingWidth = split ? W * 0.333 : cw
      const rowLeft = split ? W * 0.43 : m
      const rowWidth = W - m - rowLeft
      // Balance a long single-line heading across the left column without changing its words.
      let titleText = b.title
      if (split && !titleText.includes('\n') && titleText.length > 10 && titleText.includes(' ')) {
        const spaces = Array.from(titleText.matchAll(/ /g), (m) => m.index)
        const cut = spaces.sort(
          (a, b) => abs(a - titleText.length / 2) - abs(b - titleText.length / 2),
        )[0]
        titleText = titleText.slice(0, cut) + '\n' + titleText.slice(cut + 1)
      }
      const title = await fit(
        titleText,
        box(m, top, headingWidth, header * (b.note ? 0.68 : 0.9)),
        W * 0.112,
        b.face ?? 'bold',
        ink,
        'left',
        split && !b.note ? 'center' : 'top',
        (split ? 0.043 : 0.052) * W,
        0.11,
      )
      let low = title.bottom
      if (b.note)
        low = (
          await fit(
            b.note,
            box(m, low + W * 0.02, headingWidth, header * 0.29),
            W * 0.032,
            'body',
            ink,
            'left',
            'top',
          )
        ).bottom
      const start = split ? top : low + min(W * 0.085, (end - low) * 0.14),
        rh = (end - start) / entries.length
      assert(
        rh >= W * (split ? 0.042 : bars ? 0.063 : 0.069),
        'Rows need more height. Use a taller canvas.',
      )
      const high = bars ? max(...entries.map((v) => Number(v.value))) : 0
      if (bars)
        assert(
          high > 0 && Number.isFinite(high) && typeof (b.unit ?? '') === 'string',
          'Bars need a positive maximum and optional unit string',
        )
      for (let j = 0; j < entries.length; j++) {
        const v = entries[j],
          y = start + rh * j
        if (bars) {
          keys(v, 'label value')
          clean(v.label)
          assert(
            /^(0|[1-9]\d*)(\.\d+)?$/.test(String(v.value)) &&
              ['string', 'number'].includes(typeof v.value),
            'Use non-negative decimal values',
          )
          const bh = min(0.053 * W, rh * 0.47),
            bw = (split ? 0.236 : 0.435) * W
          const bx = rowLeft + (split ? 0.158 : 0.271) * W
          const valueX = bx + bw + 0.015 * W
          const f = Number(v.value) / high
          await fit(
            v.label,
            box(rowLeft, y, (split ? 0.145 : 0.255) * W, rh * 0.95),
            (split ? 0.029 : 0.037) * W,
            'medium',
          )
          shape(bx, y + (rh - bh) / 2, bw, bh, mix(paper, ink, 0.1))
          if (f > 0) {
            assert(f * bw >= 1, 'Value smaller than one pixel. Change chart type.')
            const c = f === 1 ? accent : ink
            assert(
              contrast(lum(rgb(c)), lum(rgb(paper))) >= 3,
              'Bar contrast below 3. Change accent or paper.',
            )
            shape(bx, y + (rh - bh) / 2, bw * f, bh, c)
          }
          await fit(
            String(v.value) + (b.unit ?? ''),
            box(valueX, y, W - m - valueX, rh),
            (split ? 0.031 : 0.039) * W,
            'mono',
            ink,
            'right',
          )
        } else {
          clean(v)
          shape(rowLeft, y, rowWidth, 2 * scale, ink)
          const size = min((split ? 0.034 : 0.056) * W, 0.59 * rh)
          const indent = (split ? 0.058 : 0.123) * W
          await fit(
            String(j + 1).padStart(2, '0'),
            box(rowLeft, y, (split ? 0.046 : 0.079) * W, rh),
            max(textMin, size * 0.72),
            'mono',
            contrast(lum(rgb(accent)), lum(rgb(paper))) > 4.7 ? accent : ink,
          )
          await fit(
            v,
            box(rowLeft + indent, y, rowWidth - indent, rh),
            size,
            'medium',
            ink,
            'left',
            'center',
            (split ? 0.025 : 0.031) * W,
          )
        }
      }
    }
  }
  assert(boxes.length, 'Include a typographic focal point')
  if (lock !== undefined) {
    assert(
      Array.isArray(lock) && lock.every((t) => typeof t === 'string'),
      'Copy lock must be a JSON list of strings',
    )
    const remaining = copy.slice()
    for (const s of lock) {
      const idx = remaining.indexOf(s.replaceAll('\n', ' '))
      assert(idx !== -1, 'Missing or changed copy: ' + s)
      remaining.splice(idx, 1)
    }
    assert(!remaining.length, 'Unexpected copy: ' + remaining.join(' | '))
  }
  if (feed) {
    const copyOrder = lock.map((t) => t.replaceAll('\n', ' '))
    assert(
      copy.every((t, i) => t === copyOrder[i]),
      'Put text blocks in copy lock order',
    )
    for (const q of boxes) {
      assert(
        q.h * 360 >= 9 * W,
        'Under 9 px of ink at phone size for "' + q.text + '". Increase cap or box height.',
      )
    }
    assert(
      boxes.some((q) => q.h * 360 >= 24 * W),
      'No dominant line reaches 24 px of ink at phone size',
    )
  }
  if (stencilGroup !== undefined) {
    assert(layout === 'custom' && Array.isArray(lock), 'Stencils need a custom brief and a copy lock')
    assert(
      Number.isInteger(stencilGroup) && stencilGroup >= 1 && stencilGroup <= copy.length,
      'Select a text group from 1 to ' + copy.length,
    )
    const glyphs = fg.filter((_, idx) => groups[idx] === stencilGroup)
    const data = await raw(
      W,
      H,
      glyphs.map((v) => ({ ...v, style: { ...v.style, color: '#ffffff' } })),
    )
    return PNG.sync.write({ width: W, height: H, data })
  }
  if (measureOnly) {
    return {
      width: W,
      height: H,
      copy,
      lines: boxes.map((q) => ({ ...q, phoneInkHeight: +((q.h * 360) / W).toFixed(2) })),
    }
  }
  const base = await raw(W, H, bg, paper)
  const composite = await raw(W, H, [...bg, ...fg], paper)
  const mask = await raw(
    W,
    H,
    fg.map((v) => ({ ...v, style: { ...v.style, color: '#ffffff' } })),
  )
  // Reuse the measured glyph mask as a stencil for full-canvas ink.
  const textures = new Map()
  for (const box of boxes)
    if (box.texture !== undefined) {
      const file = box.texture
      assert(
        typeof file === 'string' &&
          /^[a-zA-Z0-9_-]+\.png$/.test(file) &&
          !/^(phone|graphic|artwork-preview|type-preview)\.png$/i.test(file),
        'Texture must be a local PNG with a unique filename',
      )
      if (!textures.has(file)) {
        const path = resolve(dir, file)
        const info = fs.lstatSync(path)
        assert(
          info.isFile() && info.size <= 12e6 && textures.size < 4,
          'Use up to four textures under 12 MB',
        )
        const buf = fs.readFileSync(path)
        assert(
          buf.readUInt32BE(16) === W && buf.readUInt32BE(20) === H,
          'Texture must match canvas size',
        )
        const tex = PNG.sync.read(buf)
        assert(tex.width === W && tex.height === H, 'Texture size mismatch')
        textures.set(file, tex.data)
      }
      const src = textures.get(file)
      for (let y = box.y; y < box.y + box.h; y++)
        for (let x = box.x; x < box.x + box.w; x++) {
          const k = 4 * (y * W + x),
            a = mask[k + 3] / 255
          if (!a) continue
          assert(src[k + 3] === 255, 'Use opaque texture inside lettering')
          for (let j = 0; j < 3; j++) composite[k + j] = round(base[k + j] * (1 - a) + src[k + j] * a)
        }
    }
  // Reject any extra glyphs, unmeasured wrapping or spill beyond the measured box.
  const occupied = new Uint8Array(W * H)
  for (const b of boxes)
    for (let y = b.y - 1; y <= b.y + b.h; y++)
      occupied.fill(1, y * W + b.x - 1, y * W + b.x + b.w + 1)
  for (let j = 0; j < occupied.length; j++)
    if (mask[j * 4 + 3] > 24 && !occupied[j])
      throw Error('Type outside measured bounds. Rebreak the line.')
  assert(composite.length === W * H * 4, 'Incorrect raster size')
  for (const g of graphics) {
    let changed = 0
    const ground = rgb(paper)
    for (let y = g.y; y < min(H, g.y + g.h); y += 3)
      for (let x = g.x; x < min(W, g.x + g.w); x += 3) {
        const k = (y * W + x) * 4
        if (ground.some((v, j) => abs(v - base[k + j]) > 8)) changed++
      }
    assert(changed >= 5, 'Empty illustration ' + g.kind)
  }
  const random = rng(seed),
    noise = () => round((random() + random() - 1) * grain)
  for (let k = 0; k < composite.length; k += 4) {
    const d = noise()
    for (let j = 0; j < 3; j++) composite[k + j] = min(255, max(0, composite[k + j] + d))
  }
  // Verify on visible glyph pixels against a second render with all type removed.
  for (const b of boxes) {
    let visible = 0,
      worst = 100
    const pixels = textures.get(b.texture)
    const fgRGB = rgb(b.fill)
    for (let y = b.y; y < b.y + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        const k = (y * W + x) * 4
        const v = [base[k], base[k + 1], base[k + 2]]
        if (mask[k + 3] > 64) {
          visible++
          worst = min(
            worst,
            contrast(lum(v), pixels ? lum([pixels[k], pixels[k + 1], pixels[k + 2]]) : lum(fgRGB)),
          )
        }
      }
    const required = !feed && b.size >= 0.046 * W ? 3 : 4.5
    assert(visible >= b.w * b.h * 0.025, 'Missing or obscured text ' + b.text)
    assert(
      worst >= required,
      'Contrast ' +
        worst.toFixed(2) +
        ' below ' +
        required +
        ' for "' +
        b.text +
        '". Change colors or position.',
    )
    b.contrast = +worst.toFixed(2)
  }
  const thumb = preview(composite, W, H)
  const artThumb = preview(base, W, H)
  // Isolate spacing and hierarchy. Keep the real outlines and placement, drop surface effects.
  const inkOnly = Buffer.alloc(mask.length, 255)
  for (let i = 0; i < mask.length; i += 4)
    inkOnly[i] = inkOnly[i + 1] = inkOnly[i + 2] = 255 - mask[i + 3]
  const typeThumb = preview(inkOnly, W, H)
  // Compare the actual 360px proof to the same art without text. A glyph that
  // measured well at full size can disappear after antialiasing and reduction.
  const phone = PNG.sync.read(thumb)
  const artOnly = PNG.sync.read(artThumb).data
  for (const box of boxes) {
    const left = floor((box.x * 360) / W),
      right = ceil(((box.x + box.w) * 360) / W)
    const top = floor((box.y * phone.height) / H),
      bottom = ceil(((box.y + box.h) * phone.height) / H)
    let strokes = 0,
      strong = 0
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) {
        const k = 4 * (x + 360 * y)
        const background = lum([artOnly[k], artOnly[k + 1], artOnly[k + 2]])
        const foreground = lum([phone.data[k], phone.data[k + 1], phone.data[k + 2]])
        const ratio = contrast(background, foreground)
        if (ratio >= 1.3) strokes++
        if (ratio >= 3) strong++
      }
    box.phoneInkHeight = +((box.h * 360) / W).toFixed(2)
    box.phoneStrongPixels = strong
    box.phoneStrongFraction = +(strong / Math.max(1, strokes)).toFixed(3)
    if (feed) {
      assert(
        strong >= Math.max(4, strokes * 0.2),
        'Weak strokes at 360 px for "' + box.text + '". Use heavier type or increase contrast.',
      )
    }
  }
  const png = PNG.sync.write({ width: W, height: H, data: composite })
  const decoded = PNG.sync.read(png)
  assert(
    decoded.width === W && decoded.height === H && decoded.data.equals(composite),
    'PNG round-trip failed',
  )
  return {
    png,
    thumb,
    artThumb,
    typeThumb,
    report: {
      engine: '@takumi-rs/core 2.23.2',
      quality: feed ? 'feed' : 'standard',
      previews: { phone: hash(thumb), art: hash(artThumb), type: hash(typeThumb) },
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      width: W,
      height: H,
      sha256: hash(png),
      colors,
      seed,
      grain,
      copy,
      lockChecked: lock !== undefined,
      boxes,
      textures: Array.from(textures.keys()),
      graphics,
    },
  }
}
function hash(data) {
  return createHash('sha256').update(data).digest('hex')
}
function preview(data, w, h) {
  const width = 360,
    height = round((h * width) / w),
    out = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const sums = [0, 0, 0],
        p = (y * width + x) * 4
      let n = 0
      for (let v = floor((y * h) / height); v < floor(((y + 1) * h) / height); v++)
        for (let u = floor((x * w) / width); u < floor(((x + 1) * w) / width); u++) {
          const k = 4 * (v * w + u)
          for (let j = 0; j < 3; j++) sums[j] += data[k + j]
          n++
        }
      for (let j = 0; j < 3; j++) out[p + j] = round(sums[j] / n)
      out[p + 3] = 255
    }
  return PNG.sync.write({ width, height, data: out })
}
async function main() {
  const [input, out, lockFile, ...extra] = process.argv.slice(2)
  if (out === '--specimen') {
    assert(
      input && lockFile && extra.length === 1 && /\.png$/i.test(extra[0]),
      'Usage: node studio.mjs lock.json --specimen 1 faces.png',
    )
    return specimen(JSON.parse(fs.readFileSync(input, 'utf8')), lockFile, extra[0])
  }
  const stencil = out === '--stencil'
  assert(
    stencil ? extra.length === 2 && lockFile && /\.png$/i.test(extra[1]) : !extra.length,
    'Usage: node studio.mjs brief.json --stencil lock.json 1 title-mask.png or node studio.mjs brief.json fresh-directory [lock.json]',
  )
  assert(input && out, 'Usage: node studio.mjs brief.json fresh-directory')
  if (!stencil && out !== '--measure')
    assert(!fs.existsSync(out), 'Choose an unused output directory')
  const brief = JSON.parse(fs.readFileSync(input, 'utf8'))
  const lock = lockFile === undefined ? undefined : JSON.parse(fs.readFileSync(lockFile, 'utf8'))
  if (stencil) {
    const [index, path] = extra
    const image = await render(brief, dirname(resolve(input)), lock, true, Number(index))
    fs.writeFileSync(path, image, { flag: 'wx' })
    return
  }
  if (out === '--measure') {
    const result = await render(brief, dirname(resolve(input)), lock, true)
    console.log(JSON.stringify(result, null, 2))
    return
  }
  const { png, thumb, artThumb, typeThumb, report } = await render(
    brief,
    dirname(resolve(input)),
    lock,
  )
  fs.mkdirSync(out)
  const write = (n, data) => fs.writeFileSync(join(out, n), data, { flag: 'wx' })
  if (lockFile) write('lock.json', JSON.stringify(lock, null, 2) + '\n')
  write('graphic.png', png)
  write('phone.png', thumb)
  write('artwork-preview.png', artThumb)
  write('type-preview.png', typeThumb)
  write('report.json', JSON.stringify(report, null, 2) + '\n')
  write('brief.json', JSON.stringify(brief, null, 2) + '\n')
  for (const file of report.textures) fs.copyFileSync(resolve(dirname(input), file), join(out, file))
  for (const g of report.graphics)
    if (g.kind.includes('.') && !fs.existsSync(join(out, g.kind)))
      fs.copyFileSync(resolve(dirname(input), g.kind), join(out, g.kind))
  console.log('PASS', report.width + 'x' + report.height, report.sha256, out)
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
